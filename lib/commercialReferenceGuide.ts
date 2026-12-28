import type {
  CommercialColorantRecord,
  CommercialColorFamily,
  ViscoQcScan,
} from "@/lib/experimentTypes";
import { computeViscoQcDerivatives, projectScanPointsToTemp } from "@/lib/viscoQcSerialParser";

export interface PosTargetSummaryRow {
  groupKey: string;
  title: string;
  sampleCount: number;
  brandsSummary: string;
  pigmentIndexes: string;
  avgSg: number | null;
  avgPh: number | null;
  avgSolidsPct: number | null;
  refTempC: number;
  r10: { min: number; max: number; median: number; isProjected: boolean } | null;
  r30: { min: number; max: number; median: number; isProjected: boolean } | null;
  r50: { min: number; max: number; median: number; isProjected: boolean } | null;
  r100: { min: number; max: number; median: number; isProjected: boolean } | null;
  ratioRange: string;
  estKuRange: string;
}

const FAMILY_ORDER: CommercialColorFamily[] = [
  "Reds",
  "Yellows",
  "Blues & Violets",
  "Greens",
  "Blacks",
  "Whites (TiO2)",
  "Extender / Other",
];

function summarizeRange(
  pairs: Array<{ v: number; projected: boolean }>
): { min: number; max: number; median: number; isProjected: boolean } | null {
  if (pairs.length === 0) return null;
  const sorted = [...pairs].sort((a, b) => a.v - b.v);
  const mid = sorted[Math.floor(sorted.length / 2)].v;
  return {
    min: Math.round(sorted[0].v),
    max: Math.round(sorted[sorted.length - 1].v),
    median: Math.round(mid),
    isProjected: pairs.some((p) => p.projected),
  };
}

function scoreScanQuality(scan: ViscoQcScan): {
  hasFullCurve: number;
  has100: number;
  validCount: number;
  inSafeTorque: number;
  idealTorqueDist: number;
} {
  const validPts = (scan.points || []).filter((p) => p.viscMpas != null);
  const v10 = scan.points?.find((p) => p.rpm === 10)?.viscMpas;
  const v50 = scan.points?.find((p) => p.rpm === 50)?.viscMpas;
  const v100 = scan.points?.find((p) => p.rpm === 100)?.viscMpas;
  const tqs = validPts.map((p) => p.torquePct).filter((t): t is number => t != null);
  const minTq = tqs.length ? Math.min(...tqs) : 0;
  const maxTq = tqs.length ? Math.max(...tqs) : 100;
  const avgTq = tqs.length ? tqs.reduce((a, b) => a + b, 0) / tqs.length : 0;

  return {
    hasFullCurve: v10 != null && v50 != null && v100 != null ? 1 : 0,
    has100: v100 != null ? 1 : 0,
    validCount: validPts.length,
    inSafeTorque: tqs.length > 0 && minTq >= 10 && maxTq <= 98.5 ? 1 : 0,
    // Prefer spindles centered nicely inside 10–98% torque (~50% midpoint)
    idealTorqueDist: Math.abs(avgTq - 50),
  };
}

/**
 * Picks the highest-quality complete scan (never picking an overloaded partial run when a full
 * 10-point run exists), then picks the measured temperature closest to `refTempC` (default 25 °C).
 */
export function pickBestCompleteCommercialScan(
  scans: ViscoQcScan[],
  refTempC = 25
): ViscoQcScan | null {
  const valid = (scans || []).filter((s) => s.points?.some((p) => p.viscMpas != null));
  if (valid.length === 0) return null;

  const sorted = [...valid].sort((a, b) => {
    const qa = scoreScanQuality(a);
    const qb = scoreScanQuality(b);
    if (qa.hasFullCurve !== qb.hasFullCurve) return qb.hasFullCurve - qa.hasFullCurve;
    if (qa.has100 !== qb.has100) return qb.has100 - qa.has100;
    if (Math.abs(qa.validCount - qb.validCount) >= 2) return qb.validCount - qa.validCount;

    const dtA = Math.abs((a.tempC ?? 25) - refTempC);
    const dtB = Math.abs((b.tempC ?? 25) - refTempC);
    if (Math.abs(dtA - dtB) > 0.01) return dtA - dtB;

    if (qa.inSafeTorque !== qb.inSafeTorque) return qb.inSafeTorque - qa.inSafeTorque;
    return qa.idealTorqueDist - qb.idealTorqueDist;
  });
  return sorted[0] ?? null;
}

/**
 * Picks the best complete scan on a commercial colorant whose measured temperature is closest to `refTempC`,
 * preferring an exact measured scan (`<= 0.5 °C` diff) before projecting cleanly with calibration/dual-slope.
 */
export function resolveCommercialScanAtTemp(
  rec: CommercialColorantRecord,
  refTempC: number
): { scan: ViscoQcScan; isProjected: boolean; modeLabel: string } | null {
  const chosen = pickBestCompleteCommercialScan(rec.viscoScans || [], refTempC);
  if (!chosen) return null;
  const proj = projectScanPointsToTemp(chosen, refTempC, {
    calibratedProfile: rec.thermalProfile,
  });
  const isProj = proj.mode !== "measured" && proj.measuredTempC != null;
  const modeLabel = isProj
    ? `${proj.measuredTempC}→@${refTempC}°C (${proj.mode === "calibrated" ? "Cal" : "Est"})`
    : `${chosen.tempC ?? refTempC}°C (Measured)`;
  return { scan: proj.scan, isProjected: isProj, modeLabel };
}

export function buildCommercialReferenceMatrix(
  items: CommercialColorantRecord[],
  refTempC: number
): PosTargetSummaryRow[] {
  const withScans = items.filter((c) =>
    (c.viscoScans || []).some((s) => s.points?.some((p) => p.viscMpas != null))
  );

  const buildRow = (groupKey: string, title: string, subset: CommercialColorantRecord[]): PosTargetSummaryRow => {
    const r10Vals: Array<{ v: number; projected: boolean }> = [];
    const r30Vals: Array<{ v: number; projected: boolean }> = [];
    const r50Vals: Array<{ v: number; projected: boolean }> = [];
    const r100Vals: Array<{ v: number; projected: boolean }> = [];
    const ratios: number[] = [];
    const kus: number[] = [];
    const sgs: number[] = [];
    const phs: number[] = [];
    const solids: number[] = [];

    subset.forEach((cc) => {
      if (cc.measuredSg != null) sgs.push(cc.measuredSg);
      if (cc.measuredPh != null) phs.push(cc.measuredPh);
      if (cc.measuredSolidsPct != null) solids.push(cc.measuredSolidsPct);

      const resolved = resolveCommercialScanAtTemp(cc, refTempC);
      if (!resolved) return;
      const sc = resolved.scan;
      const v10 = sc.points.find((p) => p.rpm === 10)?.viscMpas;
      const v30 = sc.points.find((p) => p.rpm === 30)?.viscMpas;
      const v50 = sc.points.find((p) => p.rpm === 50)?.viscMpas;
      const v100 = sc.points.find((p) => p.rpm === 100)?.viscMpas;
      if (v10 != null && v10 > 0) r10Vals.push({ v: v10, projected: resolved.isProjected });
      if (v30 != null && v30 > 0) r30Vals.push({ v: v30, projected: resolved.isProjected });
      if (v50 != null && v50 > 0) r50Vals.push({ v: v50, projected: resolved.isProjected });
      if (v100 != null && v100 > 0) r100Vals.push({ v: v100, projected: resolved.isProjected });
      if (v10 && v100 && v100 > 0) ratios.push(Number((v10 / v100).toFixed(2)));

      const deriv = computeViscoQcDerivatives(sc.points, {
        densityGcm3: cc.measuredSg,
        tempC: refTempC,
        spindle: sc.spindle,
        smc: sc.smc,
        scf: sc.scf,
      });
      if (deriv.estStormerKu != null) kus.push(deriv.estStormerKu);
    });

    const brands = Array.from(new Set(subset.map((c) => c.brand).filter(Boolean))).join(", ");
    const indexes = Array.from(new Set(subset.map((c) => c.pigmentIndex).filter(Boolean))).join(", ");
    const avg = (arr: number[]) =>
      arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null;

    return {
      groupKey,
      title,
      sampleCount: subset.length,
      brandsSummary: brands || "—",
      pigmentIndexes: indexes || "—",
      avgSg: avg(sgs),
      avgPh: avg(phs),
      avgSolidsPct: avg(solids),
      refTempC,
      r10: summarizeRange(r10Vals),
      r30: summarizeRange(r30Vals),
      r50: summarizeRange(r50Vals),
      r100: summarizeRange(r100Vals),
      ratioRange:
        ratios.length === 0
          ? "—"
          : ratios.length === 1
          ? `${ratios[0]}:1`
          : `${Math.min(...ratios)}–${Math.max(...ratios)}:1`,
      estKuRange:
        kus.length === 0
          ? "—"
          : kus.length === 1
          ? `${kus[0]} KU`
          : `${Math.min(...kus)}–${Math.max(...kus)} KU`,
    };
  };

  const rows: PosTargetSummaryRow[] = [];
  FAMILY_ORDER.forEach((fam) => {
    const sub = withScans.filter((c) => c.colorFamily === fam);
    if (sub.length > 0) {
      rows.push(buildRow(fam, fam, sub));
    }
  });
  if (withScans.length > 1) {
    rows.push(buildRow("ALL", "ALL Commercial POS Colors Combined", withScans));
  }
  return rows;
}
