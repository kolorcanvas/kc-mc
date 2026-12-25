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

/**
 * Picks the scan on a commercial colorant whose measured temperature is closest to `refTempC`,
 * preferring an exact measured scan (`<= 0.5 °C` diff) before projecting cleanly with calibration/dual-slope.
 */
export function resolveCommercialScanAtTemp(
  rec: CommercialColorantRecord,
  refTempC: number
): { scan: ViscoQcScan; isProjected: boolean; modeLabel: string } | null {
  const valid = (rec.viscoScans || []).filter((s) =>
    s.points?.some((p) => p.viscMpas != null)
  );
  if (valid.length === 0) return null;

  const sorted = [...valid].sort(
    (a, b) => Math.abs((a.tempC ?? 25) - refTempC) - Math.abs((b.tempC ?? 25) - refTempC)
  );
  const chosen = sorted[0];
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
