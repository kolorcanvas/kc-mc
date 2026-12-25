import { ObjectId } from "mongodb";
import type {
  ExperimentOutputs,
  ExperimentRecord,
  ExperimentVerdict,
  QcCheckpointLog,
  RawMaterialRecord,
  StudioPageType,
  TargetScopeType,
} from "@/lib/experimentTypes";
import { buildSeedCommercialBenchmarks, buildSeedMasterBaseExperiments } from "@/lib/experimentSeeds";
import { getCollection } from "@/lib/server/mongodb";
import {
  deleteR2Prefix,
  putR2JsonMirror,
  R2_ROOT_PREFIX,
  sanitizeSegment,
} from "@/lib/server/r2";
import {
  checkEnum,
  checkNullableNumber,
  checkOptionalString,
  checkRequiredString,
  ModelValidationError,
  sanitizeAttachmentsInput,
  sanitizeMongoPayload,
  sanitizeViscoQcScanInput,
} from "./validators";

export const EXPERIMENT_COLLECTION = "experiments" as const;

export const VALID_STUDIO_PAGES: ReadonlyArray<StudioPageType> = [
  "pidifine-extender",
  "pidifine-1pct",
];

export const VALID_TARGET_SCOPES: ReadonlyArray<TargetScopeType> = [
  "master-extender-base",
  "finished-colorant",
  "commercial-benchmark",
];

export const VALID_VERDICTS: ReadonlyArray<ExperimentVerdict> = [
  "In Progress",
  "Pass",
  "Needs Trim",
  "Fail",
  "Benchmark",
];

const VALID_TALC_GRADES = ["2um", "2050n"] as const;
const VALID_CO_HUMECTANTS = ["PPG 725", "Glycerol"] as const;
const VALID_PAINT_SYSTEMS = ["water", "universal"] as const;
const VALID_SYNERESIS = [
  "None",
  "Clear Water Puddle",
  "Amber/Yellow Oil (PPG Bleed)",
  "Skin / Crust",
] as const;

/**
 * Human-readable MongoDB document schema specification for `experiments`.
 * Enforced at runtime on create/update before persisting to MongoDB & R2 record.json.
 */
export const EXPERIMENT_SCHEMA_SPEC = {
  collection: EXPERIMENT_COLLECTION,
  uniqueIndexes: ["batchCode"],
  secondaryIndexes: ["studioPage + updatedAt"],
  requiredOnCreate: ["batchCode", "title", "studioPage"] as const,
  enums: {
    studioPage: VALID_STUDIO_PAGES,
    targetScope: VALID_TARGET_SCOPES,
    verdict: VALID_VERDICTS,
  },
  numericBounds: {
    batchSizeG: "1 – 1,000,000 g",
    preGelConcPct: "0 – 100 %",
    hsdRpm: "0 – 25,000 rpm",
    hsdMinutes: "0 – 1,440 min",
    maxBatchTempC: "-10 – 150 °C",
    "outputs.measuredSg": "0.4 – 8.5 g/cm³",
    "outputs.measuredPh": "0 – 14",
    "outputs.hegmanUnits": "0 – 8",
    "outputs.stormerRoomKu": "30 – 150 KU",
  },
} as const;

function sanitizeCheckpoints(
  raw: unknown,
  field: string,
  issues: string[]
): QcCheckpointLog[] {
  if (!Array.isArray(raw)) {
    if (raw !== undefined) issues.push(`${field} must be an array`);
    return [];
  }
  return raw.map((item, idx) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      issues.push(`${field}[${idx}] must be an object`);
      return {} as QcCheckpointLog;
    }
    const c = item as Record<string, unknown>;
    return {
      ...(c as unknown as QcCheckpointLog),
      id: checkOptionalString(c.id, `${field}[${idx}].id`, issues, `cp-${idx}`, 120),
      stageLabel: checkOptionalString(c.stageLabel, `${field}[${idx}].stageLabel`, issues, "Check", 120),
      testedAt: checkOptionalString(c.testedAt, `${field}[${idx}].testedAt`, issues, "", 60),
      tempC: checkNullableNumber(c.tempC, `${field}[${idx}].tempC`, issues, -10, 120),
      stormerKu: checkNullableNumber(c.stormerKu, `${field}[${idx}].stormerKu`, issues, 30, 150),
      measuredPh: checkNullableNumber(c.measuredPh, `${field}[${idx}].measuredPh`, issues, 0, 14),
      hegmanUnits: checkNullableNumber(c.hegmanUnits, `${field}[${idx}].hegmanUnits`, issues, 0, 8),
      hegmanUm: checkNullableNumber(c.hegmanUm, `${field}[${idx}].hegmanUm`, issues, 0, 150),
      syneresisObserved: checkEnum(
        c.syneresisObserved,
        VALID_SYNERESIS,
        `${field}[${idx}].syneresisObserved`,
        issues,
        "None"
      ),
      viscoQc: sanitizeViscoQcScanInput(c.viscoQc, `${field}[${idx}].viscoQc`, issues),
      notes: checkOptionalString(c.notes, `${field}[${idx}].notes`, issues, ""),
    };
  });
}

function sanitizeOutputs(
  raw: unknown,
  field: string,
  issues: string[]
): ExperimentOutputs {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    issues.push(`${field} must be an object`);
    return {} as ExperimentOutputs;
  }
  const o = raw as Record<string, unknown>;
  const visco0h = sanitizeViscoQcScanInput(o.visco0h, `${field}.visco0h`, issues);
  const visco24h = sanitizeViscoQcScanInput(o.visco24h, `${field}.visco24h`, issues);
  const customCheckpoints =
    o.customCheckpoints !== undefined
      ? sanitizeCheckpoints(o.customCheckpoints, `${field}.customCheckpoints`, issues)
      : undefined;

  return {
    ...(o as unknown as ExperimentOutputs),
    measuredSg: checkNullableNumber(o.measuredSg, `${field}.measuredSg`, issues, 0.4, 8.5),
    measuredPh: checkNullableNumber(o.measuredPh, `${field}.measuredPh`, issues, 0, 14),
    hegmanUm: checkNullableNumber(o.hegmanUm, `${field}.hegmanUm`, issues, 0, 150),
    hegmanUnits: checkNullableNumber(o.hegmanUnits, `${field}.hegmanUnits`, issues, 0, 8),
    stormerRoomKu: checkNullableNumber(o.stormerRoomKu, `${field}.stormerRoomKu`, issues, 30, 150),
    stormerRoomTempC: checkNullableNumber(o.stormerRoomTempC, `${field}.stormerRoomTempC`, issues, -10, 120),
    stormerColdKu: checkNullableNumber(o.stormerColdKu, `${field}.stormerColdKu`, issues, 30, 150),
    stormerColdTempC: checkNullableNumber(o.stormerColdTempC, `${field}.stormerColdTempC`, issues, -10, 120),
    stormerHotKu: checkNullableNumber(o.stormerHotKu, `${field}.stormerHotKu`, issues, 30, 150),
    stormerHotTempC: checkNullableNumber(o.stormerHotTempC, `${field}.stormerHotTempC`, issues, -10, 120),
    visco0h,
    visco24h,
    customCheckpoints,
    idle48hTop10Rpm: checkNullableNumber(o.idle48hTop10Rpm, `${field}.idle48hTop10Rpm`, issues, 0, 500000),
    idle72hTop10Rpm: checkNullableNumber(o.idle72hTop10Rpm, `${field}.idle72hTop10Rpm`, issues, 0, 500000),
    syneresisObserved: checkEnum(
      o.syneresisObserved,
      VALID_SYNERESIS,
      `${field}.syneresisObserved`,
      issues,
      "None"
    ),
    ovenDays: checkNullableNumber(o.ovenDays, `${field}.ovenDays`, issues, 0, 365),
    ovenTempC: checkNullableNumber(o.ovenTempC, `${field}.ovenTempC`, issues, 20, 120),
    ovenWeightLossG: checkNullableNumber(o.ovenWeightLossG, `${field}.ovenWeightLossG`, issues, 0, 5000),
    ovenTop10Rpm: checkNullableNumber(o.ovenTop10Rpm, `${field}.ovenTop10Rpm`, issues, 0, 500000),
    ovenBottom30Decant10Rpm: checkNullableNumber(
      o.ovenBottom30Decant10Rpm,
      `${field}.ovenBottom30Decant10Rpm`,
      issues,
      0,
      500000
    ),
    ovenRecovery30sStir10Rpm: checkNullableNumber(
      o.ovenRecovery30sStir10Rpm,
      `${field}.ovenRecovery30sStir10Rpm`,
      issues,
      0,
      500000
    ),
    openTip18hScore: checkNullableNumber(o.openTip18hScore, `${field}.openTip18hScore`, issues, 0, 5),
    openCup24hShiftPct: checkNullableNumber(
      o.openCup24hShiftPct,
      `${field}.openCup24hShiftPct`,
      issues,
      -100,
      500
    ),
    basePaintKuBefore: checkNullableNumber(o.basePaintKuBefore, `${field}.basePaintKuBefore`, issues, 30, 150),
    basePaintKuAfter: checkNullableNumber(o.basePaintKuAfter, `${field}.basePaintKuAfter`, issues, 30, 150),
    basePaintKuDrop: checkNullableNumber(o.basePaintKuDrop, `${field}.basePaintKuDrop`, issues, -50, 100),
  };
}

export const ExperimentModel = {
  schema: EXPERIMENT_SCHEMA_SPEC,

  async ensureSeeds(): Promise<void> {
    const col = await getCollection<ExperimentRecord>(EXPERIMENT_COLLECTION);
    const desiredSeeds = [
      ...buildSeedMasterBaseExperiments(),
      ...buildSeedCommercialBenchmarks(),
    ];
    const existingDocs = await col
      .find({}, { projection: { batchCode: 1, "outputs.visco24h.points": 1 } })
      .toArray();
    const existingByCode = new Map(existingDocs.map((d) => [d.batchCode, d]));

    const missingSeeds = desiredSeeds.filter((s) => !existingByCode.has(s.batchCode));
    if (missingSeeds.length > 0) {
      await col.insertMany(missingSeeds, { ordered: false }).catch(() => undefined);
      await Promise.allSettled(
        missingSeeds.map((s) =>
          putR2JsonMirror(s.r2JsonKey || `${s.r2Prefix}record.json`, s)
        )
      );
    }

    const seedUpgradeOps = desiredSeeds.flatMap((s) => {
      const cur = existingByCode.get(s.batchCode);
      if (!cur) return [];
      const curLen = cur.outputs?.visco24h?.points?.length || 0;
      if (curLen >= 10) return [];
      return [
        col.updateOne(
          { batchCode: s.batchCode },
          { $set: { "outputs.visco24h": s.outputs.visco24h } }
        ),
      ];
    });
    if (seedUpgradeOps.length > 0) {
      await Promise.all(seedUpgradeOps);
    }
  },

  async list(params: {
    studioPage?: string | null;
    pasteId?: string | null;
    verdict?: string | null;
    q?: string | null;
  } = {}): Promise<ExperimentRecord[]> {
    await this.ensureSeeds();
    const col = await getCollection<ExperimentRecord>(EXPERIMENT_COLLECTION);

    const filter: Record<string, unknown> = {};
    if (params.studioPage && params.studioPage !== "ALL") filter.studioPage = params.studioPage;
    if (params.pasteId && params.pasteId !== "ALL") filter.pasteId = params.pasteId;
    if (params.verdict && params.verdict !== "ALL") filter.verdict = params.verdict;
    if (params.q && params.q.trim()) {
      const rx = new RegExp(params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { batchCode: rx },
        { title: rx },
        { pasteCode: rx },
        { pigmentCode: rx },
        { observations: rx },
      ];
    }

    const items = await col.find(filter).sort({ updatedAt: -1 }).toArray();
    return items.map((doc) => ({ ...doc, _id: String(doc._id) }));
  },

  async findById(id: string): Promise<ExperimentRecord | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid experiment ObjectId"]);
    }
    const col = await getCollection<ExperimentRecord>(EXPERIMENT_COLLECTION);
    const doc = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    return doc ? { ...doc, _id: String(doc._id) } : null;
  },

  async create(rawBody: unknown): Promise<ExperimentRecord> {
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      throw new ModelValidationError(["Request body must be a JSON object"]);
    }
    const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
    const issues: string[] = [];

    const reqBatchCode = checkRequiredString(body.batchCode, "batchCode", issues, 120);
    const title = checkRequiredString(body.title, "title", issues, 250);
    const studioPage = checkEnum(body.studioPage, VALID_STUDIO_PAGES, "studioPage", issues);
    const targetScope = checkEnum(
      body.targetScope,
      VALID_TARGET_SCOPES,
      "targetScope",
      issues,
      "finished-colorant"
    );
    const verdict = checkEnum(body.verdict, VALID_VERDICTS, "verdict", issues, "In Progress");
    const talcGrade = checkEnum(body.talcGrade, VALID_TALC_GRADES, "talcGrade", issues, "2um");
    const coHumectantType = checkEnum(
      body.coHumectantType,
      VALID_CO_HUMECTANTS,
      "coHumectantType",
      issues,
      "PPG 725"
    );
    const paintSystem = checkEnum(
      body.paintSystem,
      VALID_PAINT_SYSTEMS,
      "paintSystem",
      issues,
      "water"
    );

    const batchSizeG = checkNullableNumber(body.batchSizeG ?? 100, "batchSizeG", issues, 1, 1000000) ?? 100;
    const preGelConcPct =
      checkNullableNumber(body.preGelConcPct ?? 8, "preGelConcPct", issues, 0, 100) ?? 8;
    const hsdRpm = checkNullableNumber(body.hsdRpm, "hsdRpm", issues, 0, 25000);
    const hsdMinutes = checkNullableNumber(body.hsdMinutes, "hsdMinutes", issues, 0, 1440);
    const maxBatchTempC = checkNullableNumber(body.maxBatchTempC, "maxBatchTempC", issues, -10, 150);
    const wbsPreGelAgeHours = checkNullableNumber(
      body.wbsPreGelAgeHours,
      "wbsPreGelAgeHours",
      issues,
      0,
      50000
    );

    const outputs = sanitizeOutputs(body.outputs, "outputs", issues);
    const attachments = sanitizeAttachmentsInput(body.attachments, "attachments", issues);

    const now = new Date().toISOString();
    const commercialBrand = checkOptionalString(
      body.commercialBrand,
      "commercialBrand",
      issues,
      "",
      160
    ).trim();
    const commercialProductName = checkOptionalString(
      body.commercialProductName,
      "commercialProductName",
      issues,
      "",
      160
    ).trim();
    const operatorName = checkOptionalString(body.operatorName, "operatorName", issues, "", 120).trim();
    const experimentDate = checkOptionalString(
      body.experimentDate,
      "experimentDate",
      issues,
      now.slice(0, 10),
      40
    );
    const pasteId = checkOptionalString(body.pasteId, "pasteId", issues, "", 60);
    const pasteCode = checkOptionalString(body.pasteCode, "pasteCode", issues, "", 80);
    const pasteName = checkOptionalString(body.pasteName, "pasteName", issues, "", 200);
    const pigmentCode = checkOptionalString(body.pigmentCode, "pigmentCode", issues, "", 80);
    const processNotes = checkOptionalString(body.processNotes, "processNotes", issues, "");
    const observations = checkOptionalString(body.observations, "observations", issues, "");
    const nextAction = checkOptionalString(body.nextAction, "nextAction", issues, "");

    if (issues.length > 0) {
      throw new ModelValidationError(issues);
    }

    const col = await getCollection<ExperimentRecord>(EXPERIMENT_COLLECTION);
    const cleanBatch = sanitizeSegment(reqBatchCode).toUpperCase();
    const existing = await col.findOne({ batchCode: cleanBatch });
    const batchCode = existing ? `${cleanBatch}-${Date.now().toString().slice(-4)}` : cleanBatch;

    let lotsSnapshot = Array.isArray(body.rawMaterialLots)
      ? (body.rawMaterialLots as ExperimentRecord["rawMaterialLots"])
      : [];
    if (lotsSnapshot.length === 0 && targetScope !== "commercial-benchmark") {
      const rawCol = await getCollection<RawMaterialRecord>("raw_materials");
      const rawDocs = await rawCol
        .find({
          $or: [
            { code: pasteCode },
            { category: { $ne: "Pidifine Paste" } },
          ],
        })
        .toArray();
      lotsSnapshot = rawDocs.map((m) => ({
        materialId: String(m._id),
        slug: m.slug,
        code: m.code,
        name: m.name,
        category: m.category,
        lotNumber: m.lotNumber,
        measuredSg: m.measuredSg,
        measuredSolidsPct: m.measuredSolidsPct,
        measuredPh: m.measuredPh,
      }));
    }

    const r2Prefix = `${R2_ROOT_PREFIX}experiments/${batchCode}/`;
    const r2JsonKey = `${r2Prefix}record.json`;

    const doc: ExperimentRecord = {
      batchCode,
      title,
      studioPage,
      targetScope,
      commercialBrand,
      commercialProductName,
      verdict,
      operatorName,
      experimentDate,
      pasteId,
      pasteCode,
      pasteName,
      pigmentCode,
      extenderBase: body.extenderBase as ExperimentRecord["extenderBase"],
      blend: body.blend as ExperimentRecord["blend"],
      batchSizeG,
      talcGrade,
      coHumectantType,
      paintSystem,
      preGelConcPct,
      usePreGel: Boolean(body.usePreGel),
      expandedWeights: body.expandedWeights as ExperimentRecord["expandedWeights"],
      rawMaterialLots: lotsSnapshot,
      hsdRpm,
      hsdMinutes,
      maxBatchTempC,
      wbsPreGelAgeHours,
      processNotes,
      outputs,
      observations,
      nextAction,
      attachments,
      r2Prefix,
      r2JsonKey,
      createdAt: now,
      updatedAt: now,
    };

    const insertRes = await col.insertOne(doc);
    const saved: ExperimentRecord = { ...doc, _id: String(insertRes.insertedId) };
    await putR2JsonMirror(r2JsonKey, saved);
    return saved;
  },

  async updateById(id: string, rawBody: unknown): Promise<ExperimentRecord | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid experiment ObjectId"]);
    }
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      throw new ModelValidationError(["Request body must be a JSON object"]);
    }

    const col = await getCollection<ExperimentRecord>(EXPERIMENT_COLLECTION);
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) return null;

    const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
    const issues: string[] = [];

    const updateDoc: Partial<ExperimentRecord> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.title !== undefined) updateDoc.title = checkRequiredString(body.title, "title", issues, 250);
    if (body.targetScope !== undefined) {
      updateDoc.targetScope = checkEnum(body.targetScope, VALID_TARGET_SCOPES, "targetScope", issues);
    }
    if (body.commercialBrand !== undefined) {
      updateDoc.commercialBrand = checkOptionalString(body.commercialBrand, "commercialBrand", issues, "", 160).trim();
    }
    if (body.commercialProductName !== undefined) {
      updateDoc.commercialProductName = checkOptionalString(
        body.commercialProductName,
        "commercialProductName",
        issues,
        "",
        160
      ).trim();
    }
    if (body.verdict !== undefined) {
      updateDoc.verdict = checkEnum(body.verdict, VALID_VERDICTS, "verdict", issues);
    }
    if (body.operatorName !== undefined) {
      updateDoc.operatorName = checkOptionalString(body.operatorName, "operatorName", issues, "", 120);
    }
    if (body.experimentDate !== undefined) {
      updateDoc.experimentDate = checkOptionalString(body.experimentDate, "experimentDate", issues, existing.experimentDate, 40);
    }
    if (body.pasteId !== undefined) updateDoc.pasteId = checkOptionalString(body.pasteId, "pasteId", issues, "", 60);
    if (body.pasteCode !== undefined) updateDoc.pasteCode = checkOptionalString(body.pasteCode, "pasteCode", issues, "", 80);
    if (body.pasteName !== undefined) updateDoc.pasteName = checkOptionalString(body.pasteName, "pasteName", issues, "", 200);
    if (body.pigmentCode !== undefined) updateDoc.pigmentCode = checkOptionalString(body.pigmentCode, "pigmentCode", issues, "", 80);
    if (body.extenderBase !== undefined) updateDoc.extenderBase = body.extenderBase as ExperimentRecord["extenderBase"];
    if (body.blend !== undefined) updateDoc.blend = body.blend as ExperimentRecord["blend"];
    if (body.batchSizeG !== undefined) {
      updateDoc.batchSizeG = checkNullableNumber(body.batchSizeG, "batchSizeG", issues, 1, 1000000) ?? existing.batchSizeG;
    }
    if (body.talcGrade !== undefined) {
      updateDoc.talcGrade = checkEnum(body.talcGrade, VALID_TALC_GRADES, "talcGrade", issues);
    }
    if (body.coHumectantType !== undefined) {
      updateDoc.coHumectantType = checkEnum(body.coHumectantType, VALID_CO_HUMECTANTS, "coHumectantType", issues);
    }
    if (body.paintSystem !== undefined) {
      updateDoc.paintSystem = checkEnum(body.paintSystem, VALID_PAINT_SYSTEMS, "paintSystem", issues);
    }
    if (body.preGelConcPct !== undefined) {
      updateDoc.preGelConcPct = checkNullableNumber(body.preGelConcPct, "preGelConcPct", issues, 0, 100) ?? existing.preGelConcPct;
    }
    if (body.usePreGel !== undefined) updateDoc.usePreGel = Boolean(body.usePreGel);
    if (body.expandedWeights !== undefined) {
      updateDoc.expandedWeights = body.expandedWeights as ExperimentRecord["expandedWeights"];
    }
    if (body.rawMaterialLots !== undefined && Array.isArray(body.rawMaterialLots)) {
      updateDoc.rawMaterialLots = body.rawMaterialLots as ExperimentRecord["rawMaterialLots"];
    }
    if (body.hsdRpm !== undefined) updateDoc.hsdRpm = checkNullableNumber(body.hsdRpm, "hsdRpm", issues, 0, 25000);
    if (body.hsdMinutes !== undefined) {
      updateDoc.hsdMinutes = checkNullableNumber(body.hsdMinutes, "hsdMinutes", issues, 0, 1440);
    }
    if (body.maxBatchTempC !== undefined) {
      updateDoc.maxBatchTempC = checkNullableNumber(body.maxBatchTempC, "maxBatchTempC", issues, -10, 150);
    }
    if (body.wbsPreGelAgeHours !== undefined) {
      updateDoc.wbsPreGelAgeHours = checkNullableNumber(
        body.wbsPreGelAgeHours,
        "wbsPreGelAgeHours",
        issues,
        0,
        50000
      );
    }
    if (body.processNotes !== undefined) {
      updateDoc.processNotes = checkOptionalString(body.processNotes, "processNotes", issues, "");
    }
    if (body.outputs !== undefined) {
      updateDoc.outputs = sanitizeOutputs(body.outputs, "outputs", issues);
    }
    if (body.observations !== undefined) {
      updateDoc.observations = checkOptionalString(body.observations, "observations", issues, "");
    }
    if (body.nextAction !== undefined) {
      updateDoc.nextAction = checkOptionalString(body.nextAction, "nextAction", issues, "");
    }
    if (body.attachments !== undefined) {
      updateDoc.attachments = sanitizeAttachmentsInput(body.attachments, "attachments", issues);
    }

    if (issues.length > 0) {
      throw new ModelValidationError(issues);
    }

    await col.updateOne({ _id: new ObjectId(id) as unknown as string }, { $set: updateDoc });

    const updated: ExperimentRecord = {
      ...existing,
      ...updateDoc,
      _id: String(existing._id),
    };
    const jsonKey = updated.r2JsonKey || `${updated.r2Prefix}record.json`;
    await putR2JsonMirror(jsonKey, updated);
    return updated;
  },

  async deleteById(id: string): Promise<string | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid experiment ObjectId"]);
    }
    const col = await getCollection<ExperimentRecord>(EXPERIMENT_COLLECTION);
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) return null;

    if (existing.r2Prefix) {
      await deleteR2Prefix(existing.r2Prefix);
    }
    await col.deleteOne({ _id: new ObjectId(id) as unknown as string });
    return id;
  },
};
