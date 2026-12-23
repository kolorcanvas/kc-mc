import {
  computeRatio10to100,
  normalizeViscoQcScan,
  STANDARD_VISCOQC_RPMS,
  type ViscoQcCustomPoint,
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

function normalizeSpindle(raw?: string | null): ViscoQcScan["spindle"] {
  const upper = String(raw || "").trim().toUpperCase();
  const allowed: ViscoQcScan["spindle"][] = ["RH2", "RH3", "RH4", "RH5", "RH6", "RH7"];
  const found = allowed.find((s) => upper.includes(s));
  return found || "RH4";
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
  spindle: ViscoQcScan["spindle"];
  msUid: string;
  smc: number | null;
  density: number | null;
  probeTempC: number | null;
  suggestedTempC: number | null;
  expectedPoints: number | null;
  points: ViscoQcCustomPoint[];
  nonEmptyFields: Record<string, string>;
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
    for (const line of block.split(/\r?\n/)) {
      const colonIdx = line.indexOf(":");
      if (colonIdx <= 0) continue;
      const k = line.slice(0, colonIdx).trim();
      const v = line.slice(colonIdx + 1).trim();
      if (k) kv[k] = v;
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
    const smcParsed = parseNumAndUnit(kv["SMC"]);
    const densityParsed = parseNumAndUnit(kv["Density"]);
    const stepParsed = parseNumAndUnit(kv["Step"]);
    const ptsParsed = parseNumAndUnit(kv["Points"]);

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
        spindle: normalizeSpindle(kv["MS Type"]),
        msUid: kv["MS UID"] || "",
        smc: smcParsed.value,
        density: densityParsed.value,
        probeTempC: tempParsed.value,
        suggestedTempC: tempParsed.value ?? extractTempHintFromSampleName(sampleName),
        expectedPoints: ptsParsed.value,
        points: [],
        nonEmptyFields: {},
      };
      runMap.set(runKey, run);
    }

    if (tempParsed.value != null && run.probeTempC == null) {
      run.probeTempC = tempParsed.value;
      run.suggestedTempC = tempParsed.value;
    }

    // Store non-empty fields beyond "---" so future custom methods capture Yield Stress, Math Model, BatchNo, etc.
    for (const [k, v] of Object.entries(kv)) {
      if (v && !v.startsWith("---")) {
        run.nonEmptyFields[k] = v;
      }
    }

    run.points.push({
      pointIndex: run.points.length + 1,
      step: stepParsed.value,
      rpm: speedParsed.value,
      viscMpas,
      torquePct: torqueParsed.value,
      shearRate: shearRateParsed.value,
      shearStress: shearStressParsed.value,
      runtime: (kv["Runtime"] || "").replace(/\s*hh:mm:ss/i, "").trim(),
      status: kv["Status"] || "OK",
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
  }
): ViscoQcScan {
  const stdSet = new Set<number>(STANDARD_VISCOQC_RPMS);
  const stdPointsMap = new Map<number, { rpm: number; viscMpas: number | null; torquePct: number | null }>();
  const extraPoints: ViscoQcCustomPoint[] = [];

  for (const pt of run.points) {
    if (pt.rpm != null && stdSet.has(Math.round(pt.rpm)) && Math.abs(pt.rpm - Math.round(pt.rpm)) < 0.05) {
      const r = Math.round(pt.rpm);
      stdPointsMap.set(r, {
        rpm: r,
        viscMpas: pt.viscMpas,
        torquePct: pt.torquePct,
      });
    } else {
      extraPoints.push(pt);
    }
  }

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
      capturedAt: run.dateTime,
      smc: run.smc,
      extraPoints: extraPoints.length > 0 ? extraPoints : run.points.length !== stdPointsMap.size ? run.points : undefined,
      extraFields: run.nonEmptyFields,
    },
    run.spindle,
    options.measuredAt || "24h baseline"
  );

  scan.ratio10to100 = computeRatio10to100(scan);
  return scan;
}
