import {
  computeRatio10to100,
  type R2Attachment,
  type ThermalCalibrationProfile,
  type ViscoQcScan,
} from "@/lib/experimentTypes";

export class ModelValidationError extends Error {
  public readonly status = 400;
  public readonly issues: string[];

  constructor(issues: string[], message?: string) {
    super(message || `Validation failed: ${issues.join("; ")}`);
    this.name = "ModelValidationError";
    this.issues = issues;
  }
}

export const VALID_SPINDLES: ReadonlyArray<ViscoQcScan["spindle"]> = [
  "RH2",
  "RH3",
  "RH4",
  "RH5",
  "RH6",
  "RH7",
];

export const VALID_ATTACHMENT_TAGS: ReadonlyArray<R2Attachment["tag"]> = [
  "ViscoQC",
  "Hegman",
  "Jar Aging",
  "CSV",
  "TDS",
  "COA",
  "SDS",
  "Other",
];

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Recursively blocks prototype pollution and MongoDB `$` operator keys in JSON bodies.
 */
export function sanitizeMongoPayload<T>(value: T): T {
  if (value === null || value === undefined || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeMongoPayload(item)) as unknown as T;
  }
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (DANGEROUS_KEYS.has(key) || key.startsWith("$")) {
      continue;
    }
    clean[key] = sanitizeMongoPayload(val);
  }
  return clean as T;
}

export function checkRequiredString(
  val: unknown,
  field: string,
  issues: string[],
  maxLen = 400
): string {
  if (typeof val !== "string" || !val.trim()) {
    issues.push(`${field} must be a non-empty string`);
    return "";
  }
  return val.trim().slice(0, maxLen);
}

export function checkOptionalString(
  val: unknown,
  field: string,
  issues: string[],
  fallback = "",
  maxLen = 8000
): string {
  if (val === undefined || val === null) return fallback;
  if (typeof val !== "string") {
    issues.push(`${field} must be a string`);
    return fallback;
  }
  return val.slice(0, maxLen);
}

export function checkNullableNumber(
  val: unknown,
  field: string,
  issues: string[],
  min: number,
  max: number
): number | null {
  if (val === undefined || val === null || val === "") return null;
  if (typeof val !== "number" || !Number.isFinite(val)) {
    issues.push(`${field} must be a finite number or null`);
    return null;
  }
  if (val < min || val > max) {
    issues.push(`${field} must be between ${min} and ${max} (got ${val})`);
    return null;
  }
  return val;
}

export function checkEnum<T extends string>(
  val: unknown,
  allowed: ReadonlyArray<T>,
  field: string,
  issues: string[],
  fallback?: T
): T {
  if (typeof val === "string" && (allowed as ReadonlyArray<string>).includes(val)) {
    return val as T;
  }
  if (val === undefined && fallback !== undefined) {
    return fallback;
  }
  issues.push(`${field} must be one of [${allowed.join(", ")}]`);
  return (fallback ?? allowed[0]) as T;
}

export function sanitizeViscoQcScanInput(
  raw: unknown,
  field: string,
  issues: string[]
): ViscoQcScan | null {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== "object" || Array.isArray(raw)) {
    issues.push(`${field} must be an object or null`);
    return null;
  }

  const obj = raw as Record<string, unknown>;
  const spindle = checkEnum(obj.spindle, VALID_SPINDLES, `${field}.spindle`, issues, "RH4");
  const tempC = checkNullableNumber(obj.tempC, `${field}.tempC`, issues, -10, 120);
  const sampleDensityGcm3 = checkNullableNumber(
    obj.sampleDensityGcm3,
    `${field}.sampleDensityGcm3`,
    issues,
    0.4,
    8.5
  );

  const rawPoints = Array.isArray(obj.points) ? obj.points : [];
  const points = rawPoints.map((pt, idx) => {
    if (!pt || typeof pt !== "object" || Array.isArray(pt)) {
      issues.push(`${field}.points[${idx}] must be an object`);
      return { rpm: 10, viscMpas: null, torquePct: null };
    }
    const p = pt as Record<string, unknown>;
    const rpm = checkNullableNumber(p.rpm, `${field}.points[${idx}].rpm`, issues, 0.1, 1000);
    const viscMpas = checkNullableNumber(
      p.viscMpas,
      `${field}.points[${idx}].viscMpas`,
      issues,
      0,
      5000000
    );
    const torquePct = checkNullableNumber(
      p.torquePct,
      `${field}.points[${idx}].torquePct`,
      issues,
      0,
      120
    );
    return {
      rpm: rpm ?? 10,
      viscMpas,
      torquePct,
    };
  });

  const scan: ViscoQcScan = {
    ...(obj as unknown as ViscoQcScan),
    spindle,
    cup: typeof obj.cup === "string" ? obj.cup : "200 mL (70 mm groove)",
    tempC,
    sampleDensityGcm3,
    points,
  };
  scan.ratio10to100 = computeRatio10to100(scan);
  return scan;
}

export function sanitizeThermalProfileInput(
  raw: unknown,
  field: string,
  issues: string[]
): ThermalCalibrationProfile | null {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== "object" || Array.isArray(raw)) {
    issues.push(`${field} must be an object or null`);
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const refTemp1C = checkNullableNumber(obj.refTemp1C, `${field}.refTemp1C`, issues, 5, 65);
  const refTemp2C = checkNullableNumber(obj.refTemp2C, `${field}.refTemp2C`, issues, 5, 65);
  const meanBetaPerC = checkNullableNumber(
    obj.meanBetaPerC,
    `${field}.meanBetaPerC`,
    issues,
    0.0005,
    0.1
  );

  if (refTemp1C == null || refTemp2C == null || meanBetaPerC == null) {
    return null;
  }

  const rawBetaMap =
    obj.betaByRpm && typeof obj.betaByRpm === "object" && !Array.isArray(obj.betaByRpm)
      ? (obj.betaByRpm as Record<string, unknown>)
      : {};
  const betaByRpm: Record<number, number> = {};
  for (const [k, v] of Object.entries(rawBetaMap)) {
    const rpmNum = Number(k);
    if (Number.isFinite(rpmNum) && typeof v === "number" && Number.isFinite(v) && v > 0 && v < 0.1) {
      betaByRpm[rpmNum] = Number(v.toFixed(5));
    }
  }

  return {
    refTemp1C,
    refTemp2C,
    betaByRpm,
    meanBetaPerC,
    pctPerCAt10: checkNullableNumber(obj.pctPerCAt10, `${field}.pctPerCAt10`, issues, 0, 15),
    pctPerCAt100: checkNullableNumber(obj.pctPerCAt100, `${field}.pctPerCAt100`, issues, 0, 15),
    calibratedAt:
      typeof obj.calibratedAt === "string" && obj.calibratedAt
        ? obj.calibratedAt
        : new Date().toISOString(),
    sourceNote: typeof obj.sourceNote === "string" ? obj.sourceNote.slice(0, 300) : undefined,
  };
}

export function sanitizeAttachmentsInput(
  raw: unknown,
  field: string,
  issues: string[]
): R2Attachment[] {
  if (!Array.isArray(raw)) {
    if (raw !== undefined) issues.push(`${field} must be an array`);
    return [];
  }
  const out: R2Attachment[] = [];
  raw.forEach((item, idx) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      issues.push(`${field}[${idx}] must be an attachment object`);
      return;
    }
    const a = item as Record<string, unknown>;
    const key = checkRequiredString(a.key, `${field}[${idx}].key`, issues, 500);
    const url = checkRequiredString(a.url, `${field}[${idx}].url`, issues, 600);
    const name = checkRequiredString(a.name, `${field}[${idx}].name`, issues, 300);
    const tag = checkEnum(a.tag, VALID_ATTACHMENT_TAGS, `${field}[${idx}].tag`, issues, "Other");
    out.push({
      key,
      url,
      name,
      sizeBytes: typeof a.sizeBytes === "number" && a.sizeBytes >= 0 ? a.sizeBytes : 0,
      contentType:
        typeof a.contentType === "string" ? a.contentType : "application/octet-stream",
      tag,
      uploadedAt:
        typeof a.uploadedAt === "string" && a.uploadedAt
          ? a.uploadedAt
          : new Date().toISOString(),
    });
  });
  return out;
}
