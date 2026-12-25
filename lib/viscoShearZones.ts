import type {
  CommercialColorantRecord,
  ExperimentRecord,
  ThermalCalibrationProfile,
  ViscoQcScan,
} from "@/lib/experimentTypes";
import { projectScanPointsToTemp } from "@/lib/viscoQcSerialParser";

export type ShearBandProfileId =
  | "off"
  | "standard"
  | "oxide"
  | "extender40"
  | "marketLive";

export type ZoneSeverity = "PASS" | "WARN" | "FAIL" | "N/A";
export type DriftSeverity = "PASS" | "WATCH" | "DRIFT" | "BASE" | "N/A";

export interface ShearBandBounds {
  prefMin: number;
  prefMax: number;
  hardMin: number;
  hardMax: number;
}

export interface ShearBandSpec {
  id: ShearBandProfileId;
  label: string;
  shortTag: string;
  basisNote: string;
  lsv: ShearBandBounds; // 10 rpm
  msv: ShearBandBounds; // 30–50 rpm
  hsv: ShearBandBounds; // 100 rpm
  marketScanCount?: number;
}

export const STATIC_SHEAR_BANDS: Record<
  Exclude<ShearBandProfileId, "off" | "marketLive">,
  ShearBandSpec
> = {
  standard: {
    id: "standard",
    label: "Standard Colorant",
    shortTag: "Std Colorant Spec",
    basisNote:
      "AkzoNobel EP2716721A1 + Soujanya Smartint + AP 63 Deep Blue proxy (10 / 30–50 / 100 rpm).",
    lsv: { prefMin: 1200, prefMax: 3500, hardMin: 650, hardMax: 6000 },
    msv: { prefMin: 500, prefMax: 1850, hardMin: 350, hardMax: 2200 },
    hsv: { prefMin: 300, prefMax: 950, hardMin: 200, hardMax: 1200 },
  },
  oxide: {
    id: "oxide",
    label: "Dense Oxide / TiO₂",
    shortTag: "Oxide / TiO₂ Spec",
    basisNote:
      "Higher LSV hold for SG 4.0–5.1 PR101/PY42/PW6 while staying pumpable ≤ 1,100 mPa·s @ 100 rpm.",
    lsv: { prefMin: 2000, prefMax: 4500, hardMin: 1200, hardMax: 6000 },
    msv: { prefMin: 500, prefMax: 1850, hardMin: 350, hardMax: 2200 },
    hsv: { prefMin: 300, prefMax: 1100, hardMin: 200, hardMax: 1200 },
  },
  extender40: {
    id: "extender40",
    label: "40% Extender Base",
    shortTag: "40% Base Spec",
    basisNote:
      "Colanyl MS 531 & 2 µm 40% Talc Universal Base corridor (10 rpm 2,500–5,000 · 100 rpm 1,000–2,000).",
    lsv: { prefMin: 2500, prefMax: 5000, hardMin: 1500, hardMax: 6000 },
    msv: { prefMin: 1100, prefMax: 2200, hardMin: 900, hardMax: 2800 },
    hsv: { prefMin: 1000, prefMax: 2000, hardMin: 750, hardMax: 2500 },
  },
};

export function resolveShearBandSpec(
  profileId: ShearBandProfileId,
  allExperiments: ExperimentRecord[] = [],
  commercialColorants: CommercialColorantRecord[] = []
): ShearBandSpec | null {
  if (profileId === "off") return null;
  if (profileId !== "marketLive") {
    return STATIC_SHEAR_BANDS[profileId];
  }

  // Collect scans primarily from CommercialColorantModel, plus legacy benchmark experiments (deduped by batch key)
  const scanSources: Array<{
    key: string;
    label: string;
    scan: ViscoQcScan;
    thermalProfile?: ThermalCalibrationProfile | null;
  }> = [];
  const seenKeys = new Set<string>();

  commercialColorants.forEach((cc) => {
    if (cc.colorFamily === "Extender / Other") return;
    const valid = (cc.viscoScans || []).filter((s) =>
      s.points?.some((p) => p.viscMpas != null)
    );
    if (valid.length === 0) return;
    // Prefer scan closest to 25 °C (or latest) so multi-temp scans of 1 color don't double-weight
    const best = [...valid].sort(
      (a, b) => Math.abs((a.tempC ?? 25) - 25) - Math.abs((b.tempC ?? 25) - 25)
    )[0];
    const k = (best.batchNo || cc.batchNumber || cc.code).toUpperCase();
    seenKeys.add(k);
    scanSources.push({
      key: cc.slug,
      label: `${cc.brand} ${cc.code}`,
      scan: best,
      thermalProfile: cc.thermalProfile,
    });
  });

  allExperiments.forEach((r) => {
    if (
      r.targetScope !== "commercial-benchmark" ||
      !r.outputs?.visco24h?.points?.some((p) => p.viscMpas != null)
    ) {
      return;
    }
    const k = (r.outputs.visco24h.batchNo || r.batchCode).toUpperCase();
    if (seenKeys.has(k)) return;
    seenKeys.add(k);
    scanSources.push({
      key: r.batchCode,
      label: r.batchCode,
      scan: r.outputs.visco24h,
    });
  });

  if (scanSources.length === 0) {
    return {
      ...STATIC_SHEAR_BANDS.standard,
      id: "marketLive",
      label: "Live Market Avg (0 scans)",
      shortTag: "Market Live (Fallback)",
      basisNote:
        "No commercial scans saved yet — showing Standard Colorant spec until market benchmarks are scanned.",
      marketScanCount: 0,
    };
  }

  const v10s: number[] = [];
  const vMids: number[] = [];
  const v100s: number[] = [];

  scanSources.forEach((src) => {
    const norm = projectScanPointsToTemp(src.scan, 25, {
      calibratedProfile: src.thermalProfile,
    }).scan;
    const p10 = norm.points.find((p) => p.rpm === 10)?.viscMpas;
    const p30 = norm.points.find((p) => p.rpm === 30)?.viscMpas;
    const p50 = norm.points.find((p) => p.rpm === 50)?.viscMpas;
    const p100 = norm.points.find((p) => p.rpm === 100)?.viscMpas;
    if (p10 != null && p10 > 0) v10s.push(p10);
    const mid = p30 ?? p50;
    if (mid != null && mid > 0) vMids.push(mid);
    if (p100 != null && p100 > 0) v100s.push(p100);
  });

  const bandFromVals = (
    vals: number[],
    fallback: ShearBandBounds
  ): ShearBandBounds => {
    if (vals.length === 0) return fallback;
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    if (vals.length === 1) {
      return {
        prefMin: Math.round(minV * 0.85),
        prefMax: Math.round(maxV * 1.15),
        hardMin: Math.round(minV * 0.72),
        hardMax: Math.round(maxV * 1.28),
      };
    }
    return {
      prefMin: Math.round(minV * 0.92),
      prefMax: Math.round(maxV * 1.08),
      hardMin: Math.round(minV * 0.78),
      hardMax: Math.round(maxV * 1.18),
    };
  };

  return {
    id: "marketLive",
    label: `Live Market (${scanSources.length})`,
    shortTag: `Live Market (${scanSources.length} colors)`,
    basisNote:
      scanSources.length === 1
        ? `Auto-envelope (±15%) around ${scanSources[0].label} @ 25 °C — self-refines strictly from saved Commercial POS Colorants as you add PR101, PY42, PW6, PG7, PBk7, etc.`
        : `Computed strictly from ${scanSources.length} saved Commercial POS Colorants normalized to 25 °C — updates automatically whenever new commercial benchmarks are added.`,
    lsv: bandFromVals(v10s, STATIC_SHEAR_BANDS.standard.lsv),
    msv: bandFromVals(vMids, STATIC_SHEAR_BANDS.standard.msv),
    hsv: bandFromVals(v100s, STATIC_SHEAR_BANDS.standard.hsv),
    marketScanCount: scanSources.length,
  };
}

function judgeValue(val: number | null, b: ShearBandBounds): ZoneSeverity {
  if (val == null) return "N/A";
  if (val < b.hardMin || val > b.hardMax) return "FAIL";
  if (val < b.prefMin || val > b.prefMax) return "WARN";
  return "PASS";
}

export interface ThreeZoneEvaluation {
  overall: ZoneSeverity;
  lsv: { val: number | null; status: ZoneSeverity; targetText: string };
  msv: { val: number | null; status: ZoneSeverity; targetText: string };
  hsv: { val: number | null; status: ZoneSeverity; targetText: string };
}

export function evaluateCurveShearZones(
  scan: ViscoQcScan,
  spec: ShearBandSpec
): ThreeZoneEvaluation {
  const v10 = scan.points?.find((p) => p.rpm === 10)?.viscMpas ?? null;
  const v30 = scan.points?.find((p) => p.rpm === 30)?.viscMpas ?? null;
  const v50 = scan.points?.find((p) => p.rpm === 50)?.viscMpas ?? null;
  const v100 = scan.points?.find((p) => p.rpm === 100)?.viscMpas ?? null;
  const vMid = v30 ?? v50;

  const sL = judgeValue(v10, spec.lsv);
  const sM = judgeValue(vMid, spec.msv);
  const sH = judgeValue(v100, spec.hsv);

  const list = [sL, sM, sH].filter((s) => s !== "N/A");
  const overall: ZoneSeverity = list.includes("FAIL")
    ? "FAIL"
    : list.includes("WARN")
    ? "WARN"
    : list.length > 0
    ? "PASS"
    : "N/A";

  return {
    overall,
    lsv: {
      val: v10,
      status: sL,
      targetText: `${spec.lsv.prefMin.toLocaleString()}–${spec.lsv.prefMax.toLocaleString()}`,
    },
    msv: {
      val: vMid,
      status: sM,
      targetText: `${spec.msv.prefMin.toLocaleString()}–${spec.msv.prefMax.toLocaleString()}`,
    },
    hsv: {
      val: v100,
      status: sH,
      targetText: `${spec.hsv.prefMin.toLocaleString()}–${spec.hsv.prefMax.toLocaleString()}`,
    },
  };
}

function judgeDriftPct(pct: number | null): DriftSeverity {
  if (pct == null) return "N/A";
  const a = Math.abs(pct);
  if (a <= 10) return "PASS";
  if (a <= 20) return "WATCH";
  return "DRIFT";
}

export interface ThreeZoneDriftResult {
  pct10: number | null;
  pctMid: number | null;
  pct100: number | null;
  status10: DriftSeverity;
  statusMid: DriftSeverity;
  status100: DriftSeverity;
  worstStatus: DriftSeverity;
}

export function evaluateThreeZoneBaselineDrift(
  scan: ViscoQcScan,
  baselineScan: ViscoQcScan | null | undefined,
  isBaseline: boolean
): ThreeZoneDriftResult {
  if (isBaseline || !baselineScan) {
    return {
      pct10: 0,
      pctMid: 0,
      pct100: 0,
      status10: "BASE",
      statusMid: "BASE",
      status100: "BASE",
      worstStatus: "BASE",
    };
  }

  const calcPct = (rpmList: number[]): number | null => {
    for (const r of rpmList) {
      const cur = scan.points?.find((p) => p.rpm === r)?.viscMpas;
      const base = baselineScan.points?.find((p) => p.rpm === r)?.viscMpas;
      if (cur != null && base != null && base > 0) {
        return Number((((cur - base) / base) * 100).toFixed(1));
      }
    }
    return null;
  };

  const pct10 = calcPct([10]);
  const pctMid = calcPct([30, 50]);
  const pct100 = calcPct([100]);

  const status10 = judgeDriftPct(pct10);
  const statusMid = judgeDriftPct(pctMid);
  const status100 = judgeDriftPct(pct100);

  const list = [status10, statusMid, status100].filter((x) => x !== "N/A");
  const worstStatus: DriftSeverity = list.includes("DRIFT")
    ? "DRIFT"
    : list.includes("WATCH")
    ? "WATCH"
    : list.length > 0
    ? "PASS"
    : "N/A";

  return { pct10, pctMid, pct100, status10, statusMid, status100, worstStatus };
}
