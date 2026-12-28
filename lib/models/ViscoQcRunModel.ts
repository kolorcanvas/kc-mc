import { ObjectId } from "mongodb";
import type { ViscoQcCustomPoint, ViscoQcScan } from "@/lib/experimentTypes";
import { getCollection } from "@/lib/server/mongodb";
import {
  parseViscoQcStream,
  type ViscoQcParsedRun,
} from "@/lib/viscoQcSerialParser";
import {
  checkEnum,
  checkNullableNumber,
  checkOptionalString,
  checkRequiredString,
  ModelValidationError,
  sanitizeMongoPayload,
  VALID_SPINDLES,
} from "./validators";

export const VISCOQC_RUN_COLLECTION = "viscoqc_runs" as const;

export type ViscoQcCaptureSource = "usb-bulk" | "usb-single" | "file-import";

export interface ViscoQcAssignedLink {
  targetType: "raw-material" | "experiment" | "commercial" | "studio";
  targetName: string;
  targetSlot: string;
  assignedAt: string;
}

export interface ViscoQcStoredRun extends ViscoQcParsedRun {
  _id?: string;
  manualTempC: number | null;
  captureSource: ViscoQcCaptureSource;
  notes: string;
  assignedLinks: ViscoQcAssignedLink[];
  createdAt: string;
  updatedAt: string;
}

const CAPTURE_SOURCES: ReadonlyArray<ViscoQcCaptureSource> = [
  "usb-bulk",
  "usb-single",
  "file-import",
];

const TARGET_TYPES: ReadonlyArray<ViscoQcAssignedLink["targetType"]> = [
  "raw-material",
  "experiment",
  "commercial",
  "studio",
];

export const VISCOQC_RUN_SCHEMA_SPEC = {
  collection: VISCOQC_RUN_COLLECTION,
  uniqueIndexes: ["runKey"],
  secondaryIndexes: ["createdAt"],
  requiredOnCreate: ["runKey", "deviceSerial", "spindle"] as const,
  enums: {
    spindle: VALID_SPINDLES,
    captureSource: CAPTURE_SOURCES,
    targetType: TARGET_TYPES,
  },
} as const;

function resolveIdFilter(id: string): Record<string, unknown> {
  if (ObjectId.isValid(id)) {
    return { _id: new ObjectId(id) };
  }
  return { runKey: id };
}

function sanitizeCustomPoints(
  raw: unknown,
  issues: string[]
): ViscoQcCustomPoint[] {
  if (!Array.isArray(raw)) {
    issues.push("points must be an array");
    return [];
  }
  return raw
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
    .map((p, idx) => ({
      pointIndex: typeof p.pointIndex === "number" ? p.pointIndex : idx + 1,
      step: checkNullableNumber(p.step, `points[${idx}].step`, issues, 0, 1000),
      rpm: checkNullableNumber(p.rpm, `points[${idx}].rpm`, issues, 0, 5000),
      viscMpas: checkNullableNumber(p.viscMpas, `points[${idx}].viscMpas`, issues, 0, 5000000),
      torquePct: checkNullableNumber(p.torquePct, `points[${idx}].torquePct`, issues, 0, 200),
      shearRate: checkNullableNumber(p.shearRate, `points[${idx}].shearRate`, issues, 0, 100000),
      shearStress: checkNullableNumber(p.shearStress, `points[${idx}].shearStress`, issues, 0, 100000),
      strain: typeof p.strain === "string" ? p.strain : undefined,
      torqueRedPct: checkNullableNumber(p.torqueRedPct, `points[${idx}].torqueRedPct`, issues, 0, 200),
      runtime: typeof p.runtime === "string" ? p.runtime : undefined,
      status: typeof p.status === "string" ? p.status : "OK",
      rawPointFields:
        p.rawPointFields && typeof p.rawPointFields === "object" && !Array.isArray(p.rawPointFields)
          ? (p.rawPointFields as Record<string, string>)
          : undefined,
    }));
}

function sanitizeSingleParsedRun(
  rawRun: unknown,
  captureSource: ViscoQcCaptureSource,
  issues: string[]
): Omit<ViscoQcStoredRun, "_id" | "createdAt" | "updatedAt"> {
  if (!rawRun || typeof rawRun !== "object" || Array.isArray(rawRun)) {
    throw new ModelValidationError(["Each ViscoQC run must be an object"]);
  }
  const r = sanitizeMongoPayload(rawRun as Record<string, unknown>);
  const runKey = checkRequiredString(r.runKey, "runKey", issues, 300);
  const deviceType = checkOptionalString(r.deviceType, "deviceType", issues, "ViscoQC 300", 120);
  const deviceSerial = checkOptionalString(r.deviceSerial, "deviceSerial", issues, "", 80);
  const swVersion = checkOptionalString(r.swVersion, "swVersion", issues, "", 80);
  const sampleUid = checkOptionalString(r.sampleUid, "sampleUid", issues, "", 80);
  const sampleName = checkOptionalString(r.sampleName, "sampleName", issues, "Unnamed Sample", 240);
  const dateTime = checkOptionalString(r.dateTime, "dateTime", issues, "", 120);
  const user = checkOptionalString(r.user, "user", issues, "", 120);
  const methodName = checkOptionalString(r.methodName, "methodName", issues, "", 200);
  const measMode = checkOptionalString(r.measMode, "measMode", issues, "", 120);
  const batchNo = checkOptionalString(r.batchNo, "batchNo", issues, "", 120);
  const spindle = checkEnum(
    r.spindle,
    VALID_SPINDLES,
    "spindle",
    issues,
    "RH4"
  ) as ViscoQcScan["spindle"];
  const msUid = checkOptionalString(r.msUid, "msUid", issues, "", 80);

  const smc = checkNullableNumber(r.smc, "smc", issues, 0, 5000);
  const scf = checkNullableNumber(r.scf, "scf", issues, 0, 100);
  const src = checkNullableNumber(r.src, "src", issues, 0, 1000);
  const ymc = checkNullableNumber(r.ymc, "ymc", issues, 0, 5000);
  const density = checkNullableNumber(r.density, "density", issues, 0, 20);
  const probeTempC = checkNullableNumber(r.probeTempC, "probeTempC", issues, -20, 150);
  const suggestedTempC = checkNullableNumber(
    r.suggestedTempC,
    "suggestedTempC",
    issues,
    -20,
    150
  );
  const manualTempC =
    r.manualTempC !== undefined
      ? checkNullableNumber(r.manualTempC, "manualTempC", issues, -20, 150)
      : probeTempC ?? suggestedTempC;
  const expectedPoints = checkNullableNumber(
    r.expectedPoints,
    "expectedPoints",
    issues,
    0,
    500
  );
  const totalRuntimeSec = checkNullableNumber(
    r.totalRuntimeSec,
    "totalRuntimeSec",
    issues,
    0,
    500000
  );
  const points = sanitizeCustomPoints(r.points, issues);
  const totalFieldsPerBlock =
    typeof r.totalFieldsPerBlock === "number" && Number.isFinite(r.totalFieldsPerBlock)
      ? r.totalFieldsPerBlock
      : 0;

  const nonEmptyFields =
    r.nonEmptyFields && typeof r.nonEmptyFields === "object" && !Array.isArray(r.nonEmptyFields)
      ? (r.nonEmptyFields as Record<string, string>)
      : {};
  const emptyFieldKeys = Array.isArray(r.emptyFieldKeys)
    ? r.emptyFieldKeys.filter((k): k is string => typeof k === "string")
    : [];
  const rawRunText = checkOptionalString(r.rawRunText, "rawRunText", issues, "", 500000);
  const notes = checkOptionalString(r.notes, "notes", issues, "", 2000);

  return {
    runKey,
    deviceType,
    deviceSerial,
    swVersion,
    sampleUid,
    sampleName,
    dateTime,
    user,
    methodName,
    measMode,
    batchNo,
    spindle,
    msUid,
    smc,
    scf,
    src,
    ymc,
    density,
    probeTempC,
    suggestedTempC,
    manualTempC,
    expectedPoints,
    totalRuntimeSec,
    points,
    nonEmptyFields,
    emptyFieldKeys,
    totalFieldsPerBlock,
    rawRunText,
    captureSource,
    notes,
    assignedLinks: [],
  };
}

function parseNumericUid(uid?: string | null): number {
  if (!uid) return Number.MAX_SAFE_INTEGER;
  const m = String(uid).match(/\d+/);
  return m ? Number(m[0]) : Number.MAX_SAFE_INTEGER;
}

export const ViscoQcRunModel = {
  schema: VISCOQC_RUN_SCHEMA_SPEC,

  async list(filterMode?: string | null): Promise<ViscoQcStoredRun[]> {
    const col = await getCollection<ViscoQcStoredRun>(VISCOQC_RUN_COLLECTION);
    const filter: Record<string, unknown> = {};
    if (filterMode === "unassigned") {
      filter.$or = [
        { assignedLinks: { $size: 0 } },
        { assignedLinks: { $exists: false } },
      ];
    } else if (filterMode === "assigned") {
      filter["assignedLinks.0"] = { $exists: true };
    }
    const rows = await col.find(filter).toArray();
    rows.sort((a, b) => {
      const ua = parseNumericUid(a.sampleUid);
      const ub = parseNumericUid(b.sampleUid);
      if (ua !== ub) return ua - ub;
      return String(a.dateTime || a.createdAt || "").localeCompare(
        String(b.dateTime || b.createdAt || "")
      );
    });
    return rows.map((d) => ({ ...d, _id: d._id ? String(d._id) : undefined }));
  },

  async findById(id: string): Promise<ViscoQcStoredRun | null> {
    const col = await getCollection<ViscoQcStoredRun>(VISCOQC_RUN_COLLECTION);
    const doc = await col.findOne(resolveIdFilter(id));
    if (!doc) return null;
    return { ...doc, _id: doc._id ? String(doc._id) : undefined };
  },

  async bulkUpsert(rawBody: unknown): Promise<{
    inserted: number;
    upgraded: number;
    skipped: number;
    items: ViscoQcStoredRun[];
  }> {
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      throw new ModelValidationError(["Request body must be a JSON object"]);
    }
    const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
    const issues: string[] = [];
    const captureSource = checkEnum(
      body.captureSource,
      CAPTURE_SOURCES,
      "captureSource",
      issues,
      "usb-bulk"
    );

    let candidateRuns: unknown[] = [];
    if (typeof body.rawText === "string" && body.rawText.trim()) {
      const parsed = parseViscoQcStream(body.rawText);
      if (!parsed.isVerifiedAntonPaar) {
        throw new ModelValidationError([parsed.verificationReason]);
      }
      candidateRuns = parsed.runs;
    } else if (Array.isArray(body.runs)) {
      candidateRuns = body.runs;
    } else {
      throw new ModelValidationError(["Provide either non-empty runs[] array or rawText string"]);
    }

    const sanitizedRuns = candidateRuns.map((r) =>
      sanitizeSingleParsedRun(r, captureSource, issues)
    );
    if (issues.length > 0) {
      throw new ModelValidationError(issues);
    }

    const col = await getCollection<ViscoQcStoredRun>(VISCOQC_RUN_COLLECTION);
    const keys = sanitizedRuns.map((r) => r.runKey);
    const existingList = await col.find({ runKey: { $in: keys } }).toArray();
    const existingByKey = new Map(existingList.map((d) => [d.runKey, d]));

    const now = new Date().toISOString();
    let inserted = 0;
    let upgraded = 0;
    let skipped = 0;
    const savedDocs: ViscoQcStoredRun[] = [];

    for (const run of sanitizedRuns) {
      const existing = existingByKey.get(run.runKey);
      if (!existing) {
        const doc: ViscoQcStoredRun = {
          ...run,
          createdAt: now,
          updatedAt: now,
        };
        const res = await col.insertOne(doc);
        inserted++;
        savedDocs.push({ ...doc, _id: String(res.insertedId) });
      } else if (run.points.length > (existing.points?.length ?? 0)) {
        await col.updateOne(
          { _id: existing._id },
          {
            $set: {
              points: run.points,
              expectedPoints: run.expectedPoints ?? existing.expectedPoints,
              totalRuntimeSec: run.totalRuntimeSec ?? existing.totalRuntimeSec,
              nonEmptyFields: run.nonEmptyFields,
              emptyFieldKeys: run.emptyFieldKeys,
              totalFieldsPerBlock: run.totalFieldsPerBlock,
              rawRunText: run.rawRunText,
              probeTempC: run.probeTempC ?? existing.probeTempC,
              suggestedTempC: run.suggestedTempC ?? existing.suggestedTempC,
              manualTempC: existing.manualTempC ?? run.manualTempC,
              updatedAt: now,
            },
          }
        );
        upgraded++;
        const fresh = await col.findOne({ _id: existing._id });
        if (fresh) savedDocs.push({ ...fresh, _id: String(fresh._id) });
      } else {
        skipped++;
        savedDocs.push({ ...existing, _id: existing._id ? String(existing._id) : undefined });
      }
    }

    return { inserted, upgraded, skipped, items: savedDocs };
  },

  async updateById(id: string, rawBody: unknown): Promise<ViscoQcStoredRun | null> {
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      throw new ModelValidationError(["Request body must be a JSON object"]);
    }
    const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
    const col = await getCollection<ViscoQcStoredRun>(VISCOQC_RUN_COLLECTION);
    const existing = await col.findOne(resolveIdFilter(id));
    if (!existing) return null;

    const issues: string[] = [];
    const setDoc: Partial<ViscoQcStoredRun> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.manualTempC !== undefined) {
      setDoc.manualTempC = checkNullableNumber(
        body.manualTempC,
        "manualTempC",
        issues,
        -20,
        150
      );
    }
    if (body.notes !== undefined) {
      setDoc.notes = checkOptionalString(body.notes, "notes", issues, "", 2000);
    }
    if (body.sampleName !== undefined) {
      setDoc.sampleName = checkRequiredString(body.sampleName, "sampleName", issues, 240);
    }

    let pushLink: ViscoQcAssignedLink | null = null;
    if (body.addLink && typeof body.addLink === "object" && !Array.isArray(body.addLink)) {
      const l = body.addLink as Record<string, unknown>;
      const targetType = checkEnum(
        l.targetType,
        TARGET_TYPES,
        "addLink.targetType",
        issues,
        "raw-material"
      );
      const targetName = checkRequiredString(
        l.targetName,
        "addLink.targetName",
        issues,
        240
      );
      const targetSlot = checkOptionalString(
        l.targetSlot,
        "addLink.targetSlot",
        issues,
        "ViscoQC",
        120
      );
      pushLink = {
        targetType,
        targetName,
        targetSlot,
        assignedAt: new Date().toISOString(),
      };
    }

    if (issues.length > 0) {
      throw new ModelValidationError(issues);
    }

    const updateOp: Record<string, unknown> = { $set: setDoc };
    if (pushLink) {
      updateOp.$push = { assignedLinks: pushLink };
    }

    await col.updateOne({ _id: existing._id }, updateOp);
    const updated = await col.findOne({ _id: existing._id });
    if (!updated) return null;
    return { ...updated, _id: updated._id ? String(updated._id) : undefined };
  },

  async deleteById(id: string): Promise<boolean> {
    const col = await getCollection<ViscoQcStoredRun>(VISCOQC_RUN_COLLECTION);
    const existing = await col.findOne(resolveIdFilter(id));
    if (!existing) return false;
    await col.deleteOne({ _id: existing._id });
    return true;
  },
};
