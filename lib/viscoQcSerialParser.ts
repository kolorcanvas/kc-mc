import {
  computeRatio10to100,
  normalizeViscoQcScan,
  STANDARD_VISCOQC_RPMS,
  type ThermalCalibrationProfile,
  type ViscoQcCustomPoint,
  type ViscoQcDerivatives,
  type ViscoQcScan,
} from "./experimentTypes";

// IBM / DOS CP850 mapping (0x80..0xFF) verified against ViscoQC 300 USB stream:
// 0xFA = '·' (mPa·s), 0xF8 = '°' (°C), 0xFD = '²' (mm²/s, N/m²), 0xFC = '³' (g/cm³)
const CP850_HIGH_CHARS = [
  "\u00C7", "\u00FC", "\u00E9", "\u00E2", "\u00E4", "\u00E0", "\u00E5", "\u00E7",
  "\u00EA", "\u00EB", "\u00E8", "\u00EF", "\u00EE", "\u00EC", "\u00C4", "\u00C5",
  "\u00C9", "\u00E6", "\u00C6", "\u00F4", "\u00F6", "\u00F2", "\u00FB", "\u00F9",
  "\u00FF", "\u00D6", "\u00DC", "\u00F8", "\u00A3", "\u00D8", "\u00D7", "\u0192",
  "\u00E1", "\u00ED", "\u00F3", "\u00FA", "\u00F1", "\u00D1", "\u00AA", "\u00BA",
  "\u00BF", "\u00AE", "\u00AC", "\u00BD", "\u00BC", "\u00A1", "\u00AB", "\u00BB",
  "\u2591", "\u2592", "\u2593", "\u2502", "\u2524", "\u00C1", "\u00C2", "\u00C0",
  "\u00A9", "\u2563", "\u2551", "\u2557", "\u255D", "\u00A2", "\u00A5", "\u2510",
  "\u2514", "\u2534", "\u252C", "\u251C", "\u2500", "\u253C", "\u00E3", "\u00C3",
  "\u255A", "\u2554", "\u2569", "\u2566", "\u2560", "\u2550", "\u256C", "\u00A4",
  "\u00F0", "\u00D0", "\u00CA", "\u00CB", "\u00C8", "\u0131", "\u00CD", "\u00CE",
  "\u00CF", "\u2518", "\u250C", "\u2588", "\u2584", "\u00A6", "\u00CC", "\u2580",
  "\u00D3", "\u00DF", "\u00D4", "\u00D2", "\u00F5", "\u00D5", "\u00B5", "\u00FE",
  "\u00DE", "\u00DA", "\u00DB", "\u00D9", "\u00FD", "\u00DD", "\u00AF", "\u00B4",
  "\u00AD", "\u00B1", "\u2017", "\u00BE", "\u00B6", "\u00A7", "\u00F7", "\u00B8",
  "\u00B0", "\u00A8", "\u00B7", "\u00B9", "\u00B3", "\u00B2", "\u25A0", "\u00A0",
] as const;

export const VISCOQC_SERIAL_CONFIG = {
  baudRate: 19200,
  dataBits: 8 as const,
  parity: "none" as const,
  stopBits: 1 as const,
  ftdiVendorId: 0x0403,
  ftdiProductId: 0x6015,
  delimiter: "----------------------------------------",
};

export function decodeCp850(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b < 0x80) {
      out += String.fromCharCode(b);
    } else {
      out += CP850_HIGH_CHARS[b - 0x80] || "?";
    }
  }
  return out;
}

function parseNumAndUnit(raw?: string | null): { value: number | null; unit: string } {
  if (!raw) return { value: null, unit: "" };
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("---")) {
    return { value: null, unit: trimmed.replace(/^---+\s*/, "") };
  }
  const m = trimmed.match(/^([+-]?\d+(?:\.\d+)?)\s*(.*)$/);
  if (!m) return { value: null, unit: trimmed };
  const num = Number(m[1]);
  return {
    value: Number.isFinite(num) ? num : null,
    unit: (m[2] || "").trim(),
  };
}

function normalizeViscToMpas(raw?: string | null): number | null {
  const { value, unit } = parseNumAndUnit(raw);
  if (value == null) return null;
  const u = unit.toLowerCase();
  if (u === "pa·s" || u === "pa*s" || u === "pas") return Number((value * 1000).toFixed(2));
  if (u === "p" || u === "poise") return Number((value * 100).toFixed(2));
  return Number(value.toFixed(2)); // mPa·s or cP (1 cP === 1 mPa·s)
}

function normalizeSpindle(raw?: string | null, smc?: number | null): ViscoQcScan["spindle"] {
  const upper = String(raw || "").trim().toUpperCase();
  const allowed: ViscoQcScan["spindle"][] = ["RH2", "RH3", "RH4", "RH5", "RH6", "RH7"];
  const found = allowed.find((s) => upper.includes(s));
  if (found) return found;
  if (smc != null) {
    if (Math.abs(smc - 10) < 0.5) return "RH3";
    if (Math.abs(smc - 20) < 0.5) return "RH4";
    if (Math.abs(smc - 40) < 0.5) return "RH5";
    if (Math.abs(smc - 100) < 1) return "RH6";
    if (Math.abs(smc - 400) < 2) return "RH7";
  }
  return "RH4";
}

export function extractTempHintFromSampleName(sampleName?: string | null): number | null {
  if (!sampleName) return null;
  // Matches "(30deg)", "30.5 deg", "(25.5°C)", "25.5C", "@ 30C"
  const m = sampleName.match(/(\d+(?:\.\d+)?)\s*(?:°\s*c|deg\b|c\b)/i);
  if (!m) return null;
  const val = Number(m[1]);
  return Number.isFinite(val) && val >= 0 && val <= 120 ? val : null;
}

export interface ViscoQcParsedRun {
  runKey: string;
  deviceType: string;
  deviceSerial: string;
  swVersion: string;
  sampleUid: string;
  sampleName: string;
  dateTime: string;
  user: string;
  methodName: string;
  measMode: string;
  batchNo: string;
  spindle: ViscoQcScan["spindle"];
  msUid: string;
  smc: number | null;
  scf: number | null;
  src: number | null;
  ymc: number | null;
  density: number | null;
  probeTempC: number | null;
  suggestedTempC: number | null;
  expectedPoints: number | null;
  totalRuntimeSec: number | null;
  points: ViscoQcCustomPoint[];
  nonEmptyFields: Record<string, string>;
  emptyFieldKeys: string[];
  totalFieldsPerBlock: number;
  rawRunText: string;
}

export interface ViscoQcSpindleSpec {
  spindle: ViscoQcScan["spindle"];
  smc: number;
  matNo: string;
  discDiamMm: number;
  minRpm100Mpas: number; // Official Anton Paar ViscoQC 300-R 10% Tq @ 100 rpm floor (mPa·s)
  maxRpm100Mpas: number; // Official ViscoQC 300-R 100% Tq @ 100 rpm ceiling (mPa·s)
  maxRpm05Pas: number; // Official ViscoQC 300-R max @ 0.5 rpm (Pa·s)
  brookfieldEq: string;
}

export const SPINDLE_SMC_TABLE: ReadonlyArray<ViscoQcSpindleSpec> = [
  { spindle: "RH2", smc: 4, matNo: "190053", discDiamMm: 46.93, minRpm100Mpas: 100, maxRpm100Mpas: 400, maxRpm05Pas: 80, brookfieldEq: "RV-2" },
  { spindle: "RH3", smc: 10, matNo: "190054", discDiamMm: 34.69, minRpm100Mpas: 100, maxRpm100Mpas: 1000, maxRpm05Pas: 200, brookfieldEq: "RV-3" },
  { spindle: "RH4", smc: 20, matNo: "190055", discDiamMm: 27.3, minRpm100Mpas: 200, maxRpm100Mpas: 2000, maxRpm05Pas: 400, brookfieldEq: "RV-4" },
  { spindle: "RH5", smc: 40, matNo: "190056", discDiamMm: 21.14, minRpm100Mpas: 400, maxRpm100Mpas: 4000, maxRpm05Pas: 800, brookfieldEq: "RV-5" },
  { spindle: "RH6", smc: 100, matNo: "190057", discDiamMm: 14.62, minRpm100Mpas: 1000, maxRpm100Mpas: 10000, maxRpm05Pas: 2000, brookfieldEq: "RV-6" },
  { spindle: "RH7", smc: 400, matNo: "190248", discDiamMm: 3.176, minRpm100Mpas: 4000, maxRpm100Mpas: 40000, maxRpm05Pas: 8000, brookfieldEq: "RV-7" },
];

export function getDefaultSmcForSpindle(spindle?: string | null): number {
  const found = SPINDLE_SMC_TABLE.find((s) => s.spindle === spindle);
  return found ? found.smc : 20;
}

function parseRuntimeSeconds(runtimeStr?: string | null): number | null {
  if (!runtimeStr) return null;
  const clean = runtimeStr.replace(/\s*hh:mm:ss/i, "").trim();
  const m = clean.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
  if (!m) return null;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

export function formatDurationCompact(totalSec?: number | null): string {
  if (totalSec == null || !Number.isFinite(totalSec) || totalSec <= 0) return "—";
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = Math.round(totalSec % 60);
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function computeViscoQcDerivatives(
  points: Array<{ rpm: number | null; viscMpas: number | null; torquePct: number | null }>,
  options: {
    densityGcm3?: number | null;
    tempC?: number | null;
    spindle?: string | null;
    smc?: number | null;
    scf?: number | null;
  } = {}
): ViscoQcDerivatives {
  const rho =
    options.densityGcm3 != null && Number.isFinite(options.densityGcm3) && options.densityGcm3 > 0
      ? options.densityGcm3
      : null;
  const smcVal = options.smc ?? getDefaultSmcForSpindle(options.spindle);
  const scfVal = options.scf != null && options.scf > 0 ? options.scf : 1.0;

  const validVisc = points
    .filter((p) => p.rpm != null && p.rpm > 0 && p.viscMpas != null && p.viscMpas > 0)
    .map((p) => ({
      rpm: Number(p.rpm),
      visc: Number(p.viscMpas),
      tq: p.torquePct != null ? Number(p.torquePct) : null,
    }))
    .sort((a, b) => a.rpm - b.rpm);

  const findNearest = (targetRpm: number) =>
    validVisc.find((p) => Math.abs(p.rpm - targetRpm) <= 1.5)?.visc ?? null;

  const v10 = findNearest(10);
  const v30 = findNearest(30);
  const v50 = findNearest(50);
  const v100 = findNearest(100);

  // Log-log Power Law: eta = K * rpm^(n - 1)
  let powerLawK: number | null = null;
  let powerLawN: number | null = null;
  let powerLawR2: number | null = null;
  let pred200RpmMpas: number | null = null;
  let pred250RpmMpas: number | null = null;
  let pred300RpmMpas: number | null = null;

  if (validVisc.length >= 2) {
    const xs = validVisc.map((p) => Math.log(p.rpm));
    const ys = validVisc.map((p) => Math.log(p.visc));
    const nPts = xs.length;
    const meanX = xs.reduce((a, b) => a + b, 0) / nPts;
    const meanY = ys.reduce((a, b) => a + b, 0) / nPts;
    let num = 0;
    let den = 0;
    for (let i = 0; i < nPts; i++) {
      num += (xs[i] - meanX) * (ys[i] - meanY);
      den += (xs[i] - meanX) ** 2;
    }
    if (den > 1e-9) {
      const slope = num / den;
      const intercept = meanY - slope * meanX;
      powerLawN = Number((slope + 1).toFixed(3));
      powerLawK = Number(Math.exp(intercept).toFixed(1));
      const ssRes = ys.reduce((acc, y, i) => acc + (y - (intercept + slope * xs[i])) ** 2, 0);
      const ssTot = ys.reduce((acc, y) => acc + (y - meanY) ** 2, 0);
      powerLawR2 = ssTot > 1e-9 ? Number(Math.max(0, 1 - ssRes / ssTot).toFixed(4)) : 1.0;
      pred200RpmMpas = Number(Math.exp(intercept + slope * Math.log(200)).toFixed(1));
      pred250RpmMpas = Number(Math.exp(intercept + slope * Math.log(250)).toFixed(1));
      pred300RpmMpas = Number(Math.exp(intercept + slope * Math.log(300)).toFixed(1));
    }
  }

  // Bingham zero-speed Torque intercept: T(rpm) = T0 + m * rpm
  const validTq = validVisc.filter((p) => p.tq != null) as Array<{ rpm: number; visc: number; tq: number }>;
  let zeroRpmTorqueInterceptPct: number | null = null;
  let torqueSlopePctPer100Rpm: number | null = null;
  if (validTq.length >= 2) {
    const mx = validTq.reduce((a, b) => a + b.rpm, 0) / validTq.length;
    const my = validTq.reduce((a, b) => a + b.tq, 0) / validTq.length;
    let num = 0;
    let den = 0;
    for (const p of validTq) {
      num += (p.rpm - mx) * (p.tq - my);
      den += (p.rpm - mx) ** 2;
    }
    if (den > 1e-9) {
      const m = num / den;
      const t0 = my - m * mx;
      zeroRpmTorqueInterceptPct = Number(t0.toFixed(2));
      torqueSlopePctPer100Rpm = Number((m * 100).toFixed(2));
    }
  }

  const tqVals = validTq.map((p) => p.tq);
  const minTorquePct = tqVals.length ? Math.min(...tqVals) : null;
  const maxTorquePct = tqVals.length ? Math.max(...tqVals) : null;

  let hasDilatancy = false;
  for (let i = 1; i < validVisc.length; i++) {
    if (validVisc[i].visc > validVisc[i - 1].visc * 1.02) {
      hasDilatancy = true;
      break;
    }
  }

  const vis10At25C =
    v10 != null && options.tempC != null
      ? projectViscoMpasToTemp(v10, options.tempC, 25, 10, { powerLawN }).value
      : v10;
  const vis100At25C =
    v100 != null && options.tempC != null
      ? projectViscoMpasToTemp(v100, options.tempC, 25, 100, { powerLawN }).value
      : v100;

  const vis30ForKu =
    v30 ??
    (powerLawK != null && powerLawN != null
      ? Math.exp(Math.log(powerLawK) + (powerLawN - 1) * Math.log(30))
      : null);
  const estStormerKu =
    vis30ForKu != null
      ? Math.min(141, Math.max(40, Math.round(38 + 41 * Math.log10(Math.max(60, vis30ForKu) / 140))))
      : null;

  // Spindle recommendation using Anton Paar PDL 10–100% torque & RH2 >40 rpm turbulent floor
  let recommendedSpindle: string | null = null;
  const curSpec = SPINDLE_SMC_TABLE.find((s) => s.spindle === options.spindle);
  const rh2TurbulentRisk =
    options.spindle === "RH2" &&
    validVisc.some((p) => p.rpm > 40 && p.visc < 100);

  if (rh2TurbulentRisk) {
    recommendedSpindle = "RH2 < 100 mPa·s @ > 40 rpm (Turbulent flow limit — PDL p. 71)";
  } else if (minTorquePct != null && maxTorquePct != null) {
    if (minTorquePct >= 15 && maxTorquePct <= 88) {
      recommendedSpindle = `${options.spindle || `SMC ${smcVal}`} (${
        curSpec ? curSpec.brookfieldEq : "RV eq."
      }) Optimal (15–88% Tq)`;
    } else if (v10 != null && v100 != null) {
      const best = SPINDLE_SMC_TABLE.find((cand) => {
        const t10 = (v10 * 10) / (100 * cand.smc * scfVal);
        const t100 = (v100 * 100) / (100 * cand.smc * scfVal);
        return t10 >= 12 && t100 <= 90;
      });
      recommendedSpindle = best
        ? `Switch to ${best.spindle} (${best.brookfieldEq}, SMC ${best.smc})`
        : maxTorquePct > 88
        ? "Needs larger SMC spindle (e.g. RH6/RH7)"
        : "Needs smaller SMC spindle (e.g. RH2/RH3)";
    }
  }

  return {
    sampleDensityUsedGcm3: rho != null ? Number(rho.toFixed(3)) : null,
    kinVisc10Mm2s: rho != null && v10 != null ? Number((v10 / rho).toFixed(1)) : null,
    kinVisc100Mm2s: rho != null && v100 != null ? Number((v100 / rho).toFixed(1)) : null,
    powerLawK,
    powerLawN,
    powerLawR2,
    zeroRpmTorqueInterceptPct,
    torqueSlopePctPer100Rpm,
    ratio10to30: v10 != null && v30 != null && v30 > 0 ? Number((v10 / v30).toFixed(2)) : null,
    ratio10to50: v10 != null && v50 != null && v50 > 0 ? Number((v10 / v50).toFixed(2)) : null,
    ratio50to100: v50 != null && v100 != null && v100 > 0 ? Number((v50 / v100).toFixed(2)) : null,
    vis10At25C: vis10At25C != null ? Number(vis10At25C.toFixed(1)) : null,
    vis100At25C: vis100At25C != null ? Number(vis100At25C.toFixed(1)) : null,
    pred200RpmMpas,
    pred250RpmMpas,
    pred300RpmMpas,
    estStormerKu,
    minTorquePct,
    maxTorquePct,
    fullScale10RpmMpas: Math.round((100 * smcVal * scfVal * 100) / 10),
    fullScale100RpmMpas: Math.round((100 * smcVal * scfVal * 100) / 100),
    recommendedSpindle,
    hasDilatancy,
  };
}

/**
 * Rheology-aware Arrhenius temperature sensitivity beta (1/°C) per RPM.
 * - High shear (100 rpm) reflects aqueous/glycol carrier (~0.024 /°C ≈ 2.4%/°C).
 * - Low shear (10 rpm) reflects Bentone WBS clay yield structure (~0.013–0.018 /°C for low-n pastes).
 */
export function estimateBetaPerC(rpm: number, powerLawN?: number | null): number {
  const nVal =
    powerLawN != null && Number.isFinite(powerLawN)
      ? Math.max(0.02, Math.min(1.0, powerLawN))
      : 0.45;
  // Blend 10 rpm sensitivity between clay network (~0.013 /°C at n<=0.1) and liquid (~0.024 /°C at n=1.0)
  const beta10 = 0.012 + 0.012 * Math.min(1, nVal / 0.9);
  const beta100 = 0.024;
  const frac = Math.max(0, Math.min(1, (rpm - 10) / 90));
  return Number((beta10 + (beta100 - beta10) * frac).toFixed(5));
}

export type ThermalProjectionMode = "measured" | "calibrated" | "estimated" | "unprojected";

export function projectViscoMpasToTemp(
  viscMpas: number,
  measuredTempC: number | null | undefined,
  targetTempC: number,
  rpm: number,
  options: {
    powerLawN?: number | null;
    calibratedProfile?: ThermalCalibrationProfile | null;
  } = {}
): { value: number; mode: ThermalProjectionMode; betaPerC: number } {
  if (measuredTempC == null || !Number.isFinite(measuredTempC)) {
    return { value: viscMpas, mode: "unprojected", betaPerC: 0 };
  }
  if (Math.abs(measuredTempC - targetTempC) < 0.25) {
    return { value: viscMpas, mode: "measured", betaPerC: 0 };
  }

  const calBetaRaw = options.calibratedProfile?.betaByRpm?.[rpm];
  const hasCal = calBetaRaw != null && Number.isFinite(calBetaRaw) && calBetaRaw > 0.001 && calBetaRaw < 0.08;
  const betaPerC = hasCal ? calBetaRaw! : estimateBetaPerC(rpm, options.powerLawN);
  const factor = Math.exp(betaPerC * (measuredTempC - targetTempC));
  return {
    value: Math.round(viscMpas * factor),
    mode: hasCal ? "calibrated" : "estimated",
    betaPerC,
  };
}

export function estimateScanPowerLawN(scan: ViscoQcScan): number | null {
  if (scan.derivatives?.powerLawN != null) return scan.derivatives.powerLawN;
  const valid = (scan.points || []).filter(
    (p) => p.viscMpas != null && p.viscMpas > 0 && p.rpm > 0
  );
  if (valid.length < 3) return null;
  const xs = valid.map((p) => Math.log(p.rpm));
  const ys = valid.map((p) => Math.log(p.viscMpas!));
  const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
  const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0;
  let den = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    den += (xs[i] - meanX) ** 2;
  }
  if (den <= 0) return null;
  return Number((1 + num / den).toFixed(3));
}

export function projectScanPointsToTemp(
  scan: ViscoQcScan,
  targetTempC: number | null,
  options: { calibratedProfile?: ThermalCalibrationProfile | null } = {}
): {
  scan: ViscoQcScan;
  mode: ThermalProjectionMode;
  measuredTempC: number | null;
  powerLawN: number | null;
} {
  const measuredTempC = scan.tempC ?? null;
  const powerLawN = estimateScanPowerLawN(scan);
  if (targetTempC == null) {
    return { scan, mode: "measured", measuredTempC, powerLawN };
  }
  if (measuredTempC == null || !Number.isFinite(measuredTempC)) {
    return { scan, mode: "unprojected", measuredTempC: null, powerLawN };
  }
  if (Math.abs(measuredTempC - targetTempC) < 0.25) {
    return { scan, mode: "measured", measuredTempC, powerLawN };
  }

  let overallMode: ThermalProjectionMode = "estimated";
  const projectedPoints = (scan.points || []).map((pt) => {
    if (pt.viscMpas == null || pt.viscMpas <= 0) return pt;
    const res = projectViscoMpasToTemp(pt.viscMpas, measuredTempC, targetTempC, pt.rpm, {
      powerLawN,
      calibratedProfile: options.calibratedProfile,
    });
    if (res.mode === "calibrated") overallMode = "calibrated";
    return {
      ...pt,
      viscMpas: res.value,
    };
  });

  return {
    scan: {
      ...scan,
      tempC: targetTempC,
      points: projectedPoints,
    },
    mode: overallMode,
    measuredTempC,
    powerLawN,
  };
}

export function computeTwoTempCalibration(
  scanA: ViscoQcScan,
  scanB: ViscoQcScan,
  sourceNote?: string
): ThermalCalibrationProfile | null {
  if (
    scanA.tempC == null ||
    scanB.tempC == null ||
    !Number.isFinite(scanA.tempC) ||
    !Number.isFinite(scanB.tempC)
  ) {
    return null;
  }
  const cold = scanA.tempC <= scanB.tempC ? scanA : scanB;
  const warm = scanA.tempC <= scanB.tempC ? scanB : scanA;
  const dT = warm.tempC! - cold.tempC!;
  if (dT < 2) return null;

  const rawBeta: Record<number, number> = {};
  for (const rpm of STANDARD_VISCOQC_RPMS) {
    const vCold = cold.points?.find((p) => p.rpm === rpm)?.viscMpas;
    const vWarm = warm.points?.find((p) => p.rpm === rpm)?.viscMpas;
    if (vCold != null && vWarm != null && vCold > 0 && vWarm > 0) {
      // Arrhenius: ln(vCold / vWarm) / (Twarm - Tcold)
      const b = Math.log(vCold / vWarm) / dT;
      if (Number.isFinite(b) && b > 0 && b < 0.08) {
        rawBeta[rpm] = Number(b.toFixed(5));
      }
    }
  }

  const keys = Object.keys(rawBeta).map(Number);
  if (keys.length === 0) return null;
  const mean = keys.reduce((acc, k) => acc + rawBeta[k], 0) / keys.length;

  // Fill any skipped RPM speeds linearly or with mean
  const betaByRpm: Record<number, number> = {};
  for (const rpm of STANDARD_VISCOQC_RPMS) {
    betaByRpm[rpm] = rawBeta[rpm] ?? Number(mean.toFixed(5));
  }

  const b10 = betaByRpm[10];
  const b100 = betaByRpm[100];

  return {
    refTemp1C: cold.tempC!,
    refTemp2C: warm.tempC!,
    betaByRpm,
    meanBetaPerC: Number(mean.toFixed(5)),
    pctPerCAt10: b10 != null ? Number(((Math.exp(b10) - 1) * 100).toFixed(2)) : null,
    pctPerCAt100: b100 != null ? Number(((Math.exp(b100) - 1) * 100).toFixed(2)) : null,
    calibratedAt: new Date().toISOString(),
    sourceNote: sourceNote || `${cold.tempC}°C vs ${warm.tempC}°C calibration pair`,
  };
}

export interface ThermalSafetyZoneInfo {
  zone: "raw" | "safe" | "hot-extender";
  badge: string;
  headline: string;
  detail: string;
}

export function getThermalSafetyZone(targetTempC: number | null): ThermalSafetyZoneInfo {
  if (targetTempC == null) {
    return {
      zone: "raw",
      badge: "As-Is (Raw Measured)",
      headline: "Showing exact unadjusted ViscoQC 300 readings at each test's measured room temperature.",
      detail: "",
    };
  }
  if (targetTempC <= 35) {
    return {
      zone: "safe",
      badge: `Safe Core Zone (${targetTempC} °C · 15–35 °C)`,
      headline: `All curves equated to ${targetTempC} °C within the reversible liquid & Bentone WBS gel range (15–35 °C).`,
      detail:
        targetTempC === 15
          ? "15 °C is the lower limit for accurate equation prediction (below 15 °C tinting only stalls if actual cold 100 rpm viscosity gets too high to prime/dose accurately)."
          : "Reversible aqueous/glycol viscosity window — ideal for side-by-side shop & lab batch comparisons.",
    };
  }
  return {
    zone: "hot-extender",
    badge: `⚠️ Hot Extender (${targetTempC} °C · 36–50 °C Summer Floor)`,
    headline: `Instant Hydrodynamic Thinning Floor at ${targetTempC} °C — estimates immediate carrier drop when shop/truck heat hits.`,
    detail:
      "Use as an early warning for lost yield support on SG 5.1 oxides. Formulas cannot predict time-dependent PPG 725 oil bleed, clay collapse, or water syneresis — confirm with 50–55 °C sealed jar oven aging.",
  };
}

export type TempViewSelection = "AS_IS" | number;

export const STANDARD_TEMP_PRESETS = [15, 20, 25, 30, 35, 45, 50] as const;

export function sortTempViewSelections(list: TempViewSelection[]): TempViewSelection[] {
  const hasAsIs = list.includes("AS_IS");
  const nums = Array.from(
    new Set(list.filter((t): t is number => typeof t === "number" && Number.isFinite(t)))
  ).sort((a, b) => a - b);
  return hasAsIs ? ["AS_IS", ...nums] : nums;
}

export function toggleTempViewSelection(
  prev: TempViewSelection[],
  target: TempViewSelection
): TempViewSelection[] {
  if (prev.includes(target)) {
    return prev.length > 1 ? prev.filter((x) => x !== target) : prev;
  }
  return sortTempViewSelections([...prev, target]);
}

export function addCustomTempSelection(
  prev: TempViewSelection[],
  rawInput: string
): { next: TempViewSelection[]; clamped: number | null } {
  const trimmed = rawInput.trim();
  if (!trimmed) return { next: prev, clamped: null };
  const num = Number(trimmed);
  if (!Number.isFinite(num)) return { next: prev, clamped: null };
  const clamped = Math.max(15, Math.min(50, Math.round(num)));
  return {
    next: sortTempViewSelections([...prev, clamped]),
    clamped,
  };
}

export interface ExpandedTempScan {
  tempSel: TempViewSelection;
  targetTempC: number | null;
  scan: ViscoQcScan;
  measuredTempC: number | null;
  mode: ThermalProjectionMode;
  tempTagShort: string;
  isProjected: boolean;
}

export function expandScanForSelectedTemps(
  rawScan: ViscoQcScan,
  selectedTemps: TempViewSelection[],
  calibratedProfile?: ThermalCalibrationProfile | null
): ExpandedTempScan[] {
  const active = selectedTemps.length > 0 ? selectedTemps : (["AS_IS"] as TempViewSelection[]);
  const hasAsIs = active.includes("AS_IS");
  const measured = rawScan.tempC ?? null;
  const out: ExpandedTempScan[] = [];

  for (const sel of active) {
    if (sel === "AS_IS") {
      out.push({
        tempSel: "AS_IS",
        targetTempC: null,
        scan: rawScan,
        measuredTempC: measured,
        mode: "measured",
        tempTagShort: measured != null ? `As-Is (${measured}°C)` : "As-Is",
        isProjected: false,
      });
      continue;
    }

    // If As-Is is also active AND this temperature matches the measured temp, avoid duplicate overlapping line
    if (hasAsIs && measured != null && Math.abs(measured - sel) < 0.25) {
      continue;
    }

    const proj = projectScanPointsToTemp(rawScan, sel, { calibratedProfile });
    const isProj = proj.measuredTempC != null && proj.mode !== "measured";
    const tempTagShort = isProj
      ? `${proj.measuredTempC}→@${sel}°C (${proj.mode === "calibrated" ? "Cal" : "Est"})`
      : `@${sel}°C (Measured)`;

    out.push({
      tempSel: sel,
      targetTempC: sel,
      scan: proj.scan,
      measuredTempC: proj.measuredTempC,
      mode: proj.mode,
      tempTagShort,
      isProjected: isProj,
    });
  }

  return out;
}

export interface ViscoQcStreamParseResult {
  isVerifiedAntonPaar: boolean;
  verificationReason: string;
  totalBlocksParsed: number;
  runs: ViscoQcParsedRun[];
}

export function parseViscoQcStream(rawText: string): ViscoQcStreamParseResult {
  const blocks = rawText
    .split(VISCOQC_SERIAL_CONFIG.delimiter)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    return {
      isVerifiedAntonPaar: false,
      verificationReason: "No complete ViscoQC measurement blocks received yet.",
      totalBlocksParsed: 0,
      runs: [],
    };
  }

  const runMap = new Map<string, ViscoQcParsedRun>();
  let verifiedBlocks = 0;

  for (const block of blocks) {
    const kv: Record<string, string> = {};
    const orderedKeys: string[] = [];
    for (const line of block.split(/\r?\n/)) {
      const colonIdx = line.indexOf(":");
      if (colonIdx <= 0) continue;
      const k = line.slice(0, colonIdx).trim();
      const v = line.slice(colonIdx + 1).trim();
      if (k) {
        if (!(k in kv)) orderedKeys.push(k);
        kv[k] = v;
      }
    }

    const deviceType = kv["Device Type"] || "";
    const serial = kv["S/N"] || "";
    if (!/viscoqc/i.test(deviceType) || !serial) {
      continue;
    }
    verifiedBlocks++;

    const sampleUid = kv["Sample UID"] || "";
    const sampleName = kv["Sample Name"] || "";
    const dateTime = kv["Date/Time"] || "";
    const runKey = `${sampleUid}::${sampleName}::${dateTime}::${serial}`;

    const speedParsed = parseNumAndUnit(kv["Speed"]);
    const viscMpas = normalizeViscToMpas(kv["Dyn. Visc."]);
    const torqueParsed = parseNumAndUnit(kv["Torque"]);
    const tempParsed = parseNumAndUnit(kv["Temp."]);
    const shearRateParsed = parseNumAndUnit(kv["Shear Rate"]);
    const shearStressParsed = parseNumAndUnit(kv["Shear Stress"]);
    const torqueRedParsed = parseNumAndUnit(kv["Torque Red."]);
    const smcParsed = parseNumAndUnit(kv["SMC"]);
    const scfParsed = parseNumAndUnit(kv["SCF"]);
    const srcParsed = parseNumAndUnit(kv["SRC"]);
    const ymcParsed = parseNumAndUnit(kv["YMC"]);
    const densityParsed = parseNumAndUnit(kv["Density"]);
    const stepParsed = parseNumAndUnit(kv["Step"]);
    const ptsParsed = parseNumAndUnit(kv["Points"]);
    const runtimeSec = parseRuntimeSeconds(kv["Runtime"]);

    let run = runMap.get(runKey);
    if (!run) {
      run = {
        runKey,
        deviceType,
        deviceSerial: serial,
        swVersion: kv["SW Vers."] || "",
        sampleUid,
        sampleName,
        dateTime,
        user: kv["User"] || "",
        methodName: kv["Method Name"] || "",
        measMode: kv["Meas. Mode"] || "",
        batchNo: (kv["BatchNo"] && !kv["BatchNo"].startsWith("---") ? kv["BatchNo"] : "") || "",
        spindle: normalizeSpindle(kv["MS Type"], smcParsed.value),
        msUid: kv["MS UID"] || "",
        smc: smcParsed.value,
        scf: scfParsed.value,
        src: srcParsed.value,
        ymc: ymcParsed.value,
        density: densityParsed.value,
        probeTempC: tempParsed.value,
        suggestedTempC: tempParsed.value ?? extractTempHintFromSampleName(sampleName),
        expectedPoints: ptsParsed.value,
        totalRuntimeSec: 0,
        points: [],
        nonEmptyFields: {},
        emptyFieldKeys: [],
        totalFieldsPerBlock: orderedKeys.length,
        rawRunText: "",
      };
      runMap.set(runKey, run);
    }

    if (runtimeSec != null) {
      run.totalRuntimeSec = (run.totalRuntimeSec ?? 0) + runtimeSec;
    }

    run.totalFieldsPerBlock = Math.max(run.totalFieldsPerBlock, orderedKeys.length);
    run.rawRunText = run.rawRunText
      ? `${run.rawRunText}\n${VISCOQC_SERIAL_CONFIG.delimiter}\n${block}`
      : block;

    if (tempParsed.value != null && run.probeTempC == null) {
      run.probeTempC = tempParsed.value;
      run.suggestedTempC = tempParsed.value;
    }

    // Separate live non-empty values vs placeholder "---" keys so nothing sent by ViscoQC is hidden
    const pointRawFields: Record<string, string> = {};
    const emptySet = new Set(run.emptyFieldKeys);
    for (const k of orderedKeys) {
      const v = kv[k];
      if (v && !v.startsWith("---")) {
        run.nonEmptyFields[k] = v;
        pointRawFields[k] = v;
        emptySet.delete(k);
      } else if (!(k in run.nonEmptyFields)) {
        emptySet.add(k);
      }
    }
    run.emptyFieldKeys = Array.from(emptySet);

    run.points.push({
      pointIndex: run.points.length + 1,
      step: stepParsed.value,
      rpm: speedParsed.value,
      viscMpas,
      torquePct: torqueParsed.value,
      shearRate: shearRateParsed.value,
      shearStress: shearStressParsed.value,
      strain: kv["Strain"] && !kv["Strain"].startsWith("---") ? kv["Strain"] : undefined,
      torqueRedPct: torqueRedParsed.value,
      runtime: (kv["Runtime"] || "").replace(/\s*hh:mm:ss/i, "").trim(),
      status: kv["Status"] || "OK",
      rawPointFields: pointRawFields,
    });
  }

  const runs = Array.from(runMap.values());
  if (verifiedBlocks === 0 || runs.length === 0) {
    return {
      isVerifiedAntonPaar: false,
      verificationReason:
        "Connected port data does not contain Anton Paar ViscoQC signature (Device Type: ViscoQC + S/N).",
      totalBlocksParsed: blocks.length,
      runs: [],
    };
  }

  return {
    isVerifiedAntonPaar: true,
    verificationReason: `Verified ${runs[0].deviceType} (S/N ${runs[0].deviceSerial}${
      runs[0].swVersion ? ` · SW ${runs[0].swVersion}` : ""
    })`,
    totalBlocksParsed: verifiedBlocks,
    runs,
  };
}

export function buildViscoQcScanFromRun(
  run: ViscoQcParsedRun,
  options: {
    manualTempC: number | null;
    cup?: string;
    measuredAt?: string;
    rawStreamText?: string;
    sampleDensityGcm3?: number | null;
  }
): ViscoQcScan {
  const stdSet = new Set<number>(STANDARD_VISCOQC_RPMS);
  const stdPointsMap = new Map<number, { rpm: number; viscMpas: number | null; torquePct: number | null }>();
  // Strictly compute kinematic viscosity from lab-entered/known SG — never trust Anton Paar's default Density=1.0000
  const effectiveRho =
    options.sampleDensityGcm3 != null && Number.isFinite(options.sampleDensityGcm3) && options.sampleDensityGcm3 > 0
      ? options.sampleDensityGcm3
      : null;

  const enrichedPoints: ViscoQcCustomPoint[] = run.points.map((pt) => ({
    ...pt,
    kinViscCorrected:
      effectiveRho != null && pt.viscMpas != null
        ? Number((pt.viscMpas / effectiveRho).toFixed(1))
        : null,
  }));

  for (const pt of enrichedPoints) {
    if (pt.rpm != null && stdSet.has(Math.round(pt.rpm)) && Math.abs(pt.rpm - Math.round(pt.rpm)) < 0.05) {
      const r = Math.round(pt.rpm);
      stdPointsMap.set(r, {
        rpm: r,
        viscMpas: pt.viscMpas,
        torquePct: pt.torquePct,
      });
    }
  }

  const derivatives = computeViscoQcDerivatives(enrichedPoints, {
    densityGcm3: effectiveRho,
    tempC: options.manualTempC,
    spindle: run.spindle,
    smc: run.smc,
    scf: run.scf,
  });

  const scan = normalizeViscoQcScan(
    {
      measuredAt: options.measuredAt || "24h baseline",
      spindle: run.spindle,
      cup: options.cup || "200 mL (70 mm groove)",
      tempC: options.manualTempC,
      points: STANDARD_VISCOQC_RPMS.map((rpm) => ({
        rpm,
        viscMpas: stdPointsMap.get(rpm)?.viscMpas ?? null,
        torquePct: stdPointsMap.get(rpm)?.torquePct ?? null,
      })),
      deviceType: run.deviceType,
      deviceSerial: run.deviceSerial,
      swVersion: run.swVersion,
      sampleUid: run.sampleUid,
      sampleName: run.sampleName,
      batchNo: run.batchNo || undefined,
      capturedAt: run.dateTime,
      operatorUser: run.user,
      methodName: run.methodName,
      measMode: run.measMode,
      msUid: run.msUid,
      smc: run.smc,
      scf: run.scf,
      src: run.src,
      ymc: run.ymc,
      instrumentDensity: run.density,
      sampleDensityGcm3: effectiveRho != null ? Number(effectiveRho.toFixed(3)) : null,
      totalRuntimeSec: run.totalRuntimeSec,
      derivatives,
      extraPoints: enrichedPoints,
      extraFields: run.nonEmptyFields,
      emptyFieldKeys: run.emptyFieldKeys,
      totalFieldsPerBlock: run.totalFieldsPerBlock,
      rawStreamText: options.rawStreamText || run.rawRunText,
    },
    run.spindle,
    options.measuredAt || "24h baseline"
  );

  scan.ratio10to100 = computeRatio10to100(scan);
  return scan;
}
