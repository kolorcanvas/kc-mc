import { ObjectId } from "mongodb";
import type { RawMaterialCategory, RawMaterialRecord } from "@/lib/experimentTypes";
import { buildSeedRawMaterials } from "@/lib/rawMaterialSeeds";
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
  sanitizeThermalProfileInput,
  sanitizeViscoQcScanInput,
} from "./validators";

export const RAW_MATERIAL_COLLECTION = "raw_materials" as const;

export const RAW_MATERIAL_CATEGORIES: ReadonlyArray<RawMaterialCategory> = [
  "Pidifine Paste",
  "Extender",
  "Rheology Clay",
  "Dispersant",
  "Alkali",
  "Humectant",
  "Defoamer",
  "Biocide",
  "Solvent / Water",
];

/**
 * Human-readable MongoDB document schema specification for `raw_materials`.
 * Enforced at runtime on create/update before persisting to MongoDB & R2 spec.json.
 */
export const RAW_MATERIAL_SCHEMA_SPEC = {
  collection: RAW_MATERIAL_COLLECTION,
  uniqueIndexes: ["slug"],
  secondaryIndexes: ["category + code"],
  requiredOnCreate: ["code", "name", "category"] as const,
  enums: { category: RAW_MATERIAL_CATEGORIES },
  numericBounds: {
    measuredSg: "0.4 – 8.5 g/cm³",
    measuredSolidsPct: "0 – 100 %",
    measuredPh: "0 – 14",
    measuredMoisturePct: "0 – 100 %",
    preGelAgeHours: "0 – 50,000 h",
  },
} as const;

function sanitizeLinkedDocs(raw: unknown): RawMaterialRecord["linkedDocs"] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === "object"))
    .map((d) => ({
      label: typeof d.label === "string" ? d.label : "Document",
      docType: (["TDS", "COA", "SDS", "Brochure", "Other"].includes(String(d.docType))
        ? d.docType
        : "Other") as NonNullable<RawMaterialRecord["linkedDocs"]>[number]["docType"],
      path: typeof d.path === "string" ? d.path : "",
    }));
}

export function validateRawMaterialCreate(rawBody: unknown): Omit<RawMaterialRecord, "_id" | "slug" | "r2Prefix" | "r2JsonKey" | "createdAt" | "updatedAt"> {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    throw new ModelValidationError(["Request body must be a JSON object"]);
  }
  const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
  const issues: string[] = [];

  const code = checkRequiredString(body.code, "code", issues, 80);
  const name = checkRequiredString(body.name, "name", issues, 200);
  const category = checkEnum(body.category, RAW_MATERIAL_CATEGORIES, "category", issues);

  const measuredSg = checkNullableNumber(body.measuredSg, "measuredSg", issues, 0.4, 8.5);
  const measuredSolidsPct = checkNullableNumber(
    body.measuredSolidsPct,
    "measuredSolidsPct",
    issues,
    0,
    100
  );
  const measuredPh = checkNullableNumber(body.measuredPh, "measuredPh", issues, 0, 14);
  const measuredMoisturePct = checkNullableNumber(
    body.measuredMoisturePct,
    "measuredMoisturePct",
    issues,
    0,
    100
  );
  const preGelAgeHours = checkNullableNumber(
    body.preGelAgeHours,
    "preGelAgeHours",
    issues,
    0,
    50000
  );

  const supplier = checkOptionalString(body.supplier, "supplier", issues, "", 200).trim();
  const lotNumber =
    checkOptionalString(body.lotNumber, "lotNumber", issues, "LOT-001", 120).trim() || "LOT-001";
  const receivedDate = checkOptionalString(
    body.receivedDate,
    "receivedDate",
    issues,
    new Date().toISOString().slice(0, 10),
    40
  );
  const tdsPigmentPct = checkOptionalString(body.tdsPigmentPct, "tdsPigmentPct", issues, "");
  const tdsSolidsPct = checkOptionalString(body.tdsSolidsPct, "tdsSolidsPct", issues, "");
  const tdsDensityRange = checkOptionalString(body.tdsDensityRange, "tdsDensityRange", issues, "");
  const tdsPhRange = checkOptionalString(body.tdsPhRange, "tdsPhRange", issues, "");
  const tdsParticleSize = checkOptionalString(body.tdsParticleSize, "tdsParticleSize", issues, "");
  const tdsOilAbsorption = checkOptionalString(body.tdsOilAbsorption, "tdsOilAbsorption", issues, "");
  const tdsViscositySpec = checkOptionalString(body.tdsViscositySpec, "tdsViscositySpec", issues, "");
  const tdsLightfastness = checkOptionalString(body.tdsLightfastness, "tdsLightfastness", issues, "");
  const tdsWeatherfastness = checkOptionalString(
    body.tdsWeatherfastness,
    "tdsWeatherfastness",
    issues,
    ""
  );
  const sdsHighlights = checkOptionalString(body.sdsHighlights, "sdsHighlights", issues, "");
  const existingPdfPath = checkOptionalString(body.existingPdfPath, "existingPdfPath", issues, "");
  const safetyAndHandlingNotes = checkOptionalString(
    body.safetyAndHandlingNotes,
    "safetyAndHandlingNotes",
    issues,
    ""
  );
  const preGelMadeDate = checkOptionalString(body.preGelMadeDate, "preGelMadeDate", issues, "", 40);

  const incomingViscoQc = sanitizeViscoQcScanInput(body.incomingViscoQc, "incomingViscoQc", issues);
  const viscoHistoryRaw = Array.isArray(body.viscoHistory) ? body.viscoHistory : [];
  const viscoHistory = viscoHistoryRaw
    .map((h, i) => sanitizeViscoQcScanInput(h, `viscoHistory[${i}]`, issues))
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const thermalProfile = sanitizeThermalProfileInput(body.thermalProfile, "thermalProfile", issues);
  const attachments = sanitizeAttachmentsInput(body.attachments, "attachments", issues);

  if (issues.length > 0) {
    throw new ModelValidationError(issues);
  }

  return {
    code,
    name,
    category,
    supplier,
    lotNumber,
    receivedDate,
    tdsPigmentPct,
    tdsSolidsPct,
    tdsDensityRange,
    tdsPhRange,
    tdsParticleSize,
    tdsOilAbsorption,
    tdsViscositySpec,
    tdsLightfastness,
    tdsWeatherfastness,
    sdsHighlights,
    existingPdfPath,
    linkedDocs: sanitizeLinkedDocs(body.linkedDocs),
    safetyAndHandlingNotes,
    measuredSg,
    measuredSolidsPct,
    measuredPh,
    measuredMoisturePct,
    preGelMadeDate,
    preGelAgeHours,
    incomingViscoQc,
    viscoHistory,
    thermalProfile,
    attachments,
  };
}

export function validateRawMaterialUpdate(
  rawBody: unknown,
  existing: RawMaterialRecord
): Partial<RawMaterialRecord> {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    throw new ModelValidationError(["Request body must be a JSON object"]);
  }
  const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
  const issues: string[] = [];

  const updateDoc: Partial<RawMaterialRecord> = {
    updatedAt: new Date().toISOString(),
  };

  if (body.code !== undefined) updateDoc.code = checkRequiredString(body.code, "code", issues, 80);
  if (body.name !== undefined) updateDoc.name = checkRequiredString(body.name, "name", issues, 200);
  if (body.category !== undefined) {
    updateDoc.category = checkEnum(body.category, RAW_MATERIAL_CATEGORIES, "category", issues);
  }
  if (body.supplier !== undefined) {
    updateDoc.supplier = checkOptionalString(body.supplier, "supplier", issues, existing.supplier, 200).trim();
  }
  if (body.lotNumber !== undefined) {
    updateDoc.lotNumber = checkOptionalString(body.lotNumber, "lotNumber", issues, existing.lotNumber, 120).trim();
  }
  if (body.receivedDate !== undefined) {
    updateDoc.receivedDate = checkOptionalString(body.receivedDate, "receivedDate", issues, existing.receivedDate, 40);
  }
  if (body.tdsPigmentPct !== undefined) updateDoc.tdsPigmentPct = checkOptionalString(body.tdsPigmentPct, "tdsPigmentPct", issues, "");
  if (body.tdsSolidsPct !== undefined) updateDoc.tdsSolidsPct = checkOptionalString(body.tdsSolidsPct, "tdsSolidsPct", issues, "");
  if (body.tdsDensityRange !== undefined) updateDoc.tdsDensityRange = checkOptionalString(body.tdsDensityRange, "tdsDensityRange", issues, "");
  if (body.tdsPhRange !== undefined) updateDoc.tdsPhRange = checkOptionalString(body.tdsPhRange, "tdsPhRange", issues, "");
  if (body.tdsParticleSize !== undefined) updateDoc.tdsParticleSize = checkOptionalString(body.tdsParticleSize, "tdsParticleSize", issues, "");
  if (body.tdsOilAbsorption !== undefined) updateDoc.tdsOilAbsorption = checkOptionalString(body.tdsOilAbsorption, "tdsOilAbsorption", issues, "");
  if (body.tdsViscositySpec !== undefined) updateDoc.tdsViscositySpec = checkOptionalString(body.tdsViscositySpec, "tdsViscositySpec", issues, "");
  if (body.tdsLightfastness !== undefined) updateDoc.tdsLightfastness = checkOptionalString(body.tdsLightfastness, "tdsLightfastness", issues, "");
  if (body.tdsWeatherfastness !== undefined) updateDoc.tdsWeatherfastness = checkOptionalString(body.tdsWeatherfastness, "tdsWeatherfastness", issues, "");
  if (body.sdsHighlights !== undefined) updateDoc.sdsHighlights = checkOptionalString(body.sdsHighlights, "sdsHighlights", issues, "");
  if (body.existingPdfPath !== undefined) updateDoc.existingPdfPath = checkOptionalString(body.existingPdfPath, "existingPdfPath", issues, "");
  if (body.linkedDocs !== undefined) updateDoc.linkedDocs = sanitizeLinkedDocs(body.linkedDocs);
  if (body.safetyAndHandlingNotes !== undefined) {
    updateDoc.safetyAndHandlingNotes = checkOptionalString(body.safetyAndHandlingNotes, "safetyAndHandlingNotes", issues, "");
  }

  if (body.measuredSg !== undefined) {
    updateDoc.measuredSg = checkNullableNumber(body.measuredSg, "measuredSg", issues, 0.4, 8.5);
  }
  if (body.measuredSolidsPct !== undefined) {
    updateDoc.measuredSolidsPct = checkNullableNumber(body.measuredSolidsPct, "measuredSolidsPct", issues, 0, 100);
  }
  if (body.measuredPh !== undefined) {
    updateDoc.measuredPh = checkNullableNumber(body.measuredPh, "measuredPh", issues, 0, 14);
  }
  if (body.measuredMoisturePct !== undefined) {
    updateDoc.measuredMoisturePct = checkNullableNumber(body.measuredMoisturePct, "measuredMoisturePct", issues, 0, 100);
  }
  if (body.preGelMadeDate !== undefined) {
    updateDoc.preGelMadeDate = checkOptionalString(body.preGelMadeDate, "preGelMadeDate", issues, "", 40);
  }
  if (body.preGelAgeHours !== undefined) {
    updateDoc.preGelAgeHours = checkNullableNumber(body.preGelAgeHours, "preGelAgeHours", issues, 0, 50000);
  }
  if (body.incomingViscoQc !== undefined) {
    updateDoc.incomingViscoQc = sanitizeViscoQcScanInput(body.incomingViscoQc, "incomingViscoQc", issues);
  }
  if (body.viscoHistory !== undefined) {
    if (!Array.isArray(body.viscoHistory)) {
      issues.push("viscoHistory must be an array");
    } else {
      updateDoc.viscoHistory = body.viscoHistory
        .map((h, i) => sanitizeViscoQcScanInput(h, `viscoHistory[${i}]`, issues))
        .filter((x): x is NonNullable<typeof x> => x !== null);
    }
  }
  if (body.thermalProfile !== undefined) {
    updateDoc.thermalProfile = sanitizeThermalProfileInput(body.thermalProfile, "thermalProfile", issues);
  }
  if (body.attachments !== undefined) {
    updateDoc.attachments = sanitizeAttachmentsInput(body.attachments, "attachments", issues);
  }

  if (issues.length > 0) {
    throw new ModelValidationError(issues);
  }

  return updateDoc;
}

export const RawMaterialModel = {
  schema: RAW_MATERIAL_SCHEMA_SPEC,

  async ensureSeeds(): Promise<void> {
    const col = await getCollection<RawMaterialRecord>(RAW_MATERIAL_COLLECTION);
    // Remove commercial Colanyl MS 531 benchmark from Raw Materials (now stored in commercial_colorants)
    await col.deleteOne({ slug: "colanyl-extender-ms-531" }).catch(() => undefined);
    const seeds = buildSeedRawMaterials();
    const existingDocs = await col
      .find(
        {},
        {
          projection: {
            slug: 1,
            name: 1,
            existingPdfPath: 1,
            linkedDocs: 1,
            sdsHighlights: 1,
            tdsViscositySpec: 1,
            tdsOilAbsorption: 1,
            tdsParticleSize: 1,
          },
        }
      )
      .toArray();
    const existingBySlug = new Map(existingDocs.map((d) => [d.slug, d]));

    const missingSeeds = seeds.filter((s) => !existingBySlug.has(s.slug));
    if (missingSeeds.length > 0) {
      await col.insertMany(missingSeeds, { ordered: false }).catch(() => undefined);
      await Promise.allSettled(
        missingSeeds.map((s) =>
          putR2JsonMirror(s.r2JsonKey || `${s.r2Prefix}spec.json`, s)
        )
      );
    }

    const stalePaths = new Set([
      "/PDFs/COA/Talc_2um_COA.pdf",
      "/PDFs/hegman  of 40% talc extender/",
      "/PDFs/Bentone_WBS.pdf",
      "/PDFs/DELTA-S_5225.pdf",
    ]);
    const syncOps = seeds.flatMap((s) => {
      const cur = existingBySlug.get(s.slug);
      if (!cur) return [];
      const patch: Partial<RawMaterialRecord> = {};
      if (
        s.existingPdfPath &&
        cur.existingPdfPath !== s.existingPdfPath &&
        stalePaths.has(cur.existingPdfPath || "")
      ) {
        patch.existingPdfPath = s.existingPdfPath;
      }
      if ((s.linkedDocs?.length || 0) > (cur.linkedDocs?.length || 0)) {
        patch.linkedDocs = s.linkedDocs;
      }
      if (s.sdsHighlights && !cur.sdsHighlights) {
        patch.sdsHighlights = s.sdsHighlights;
      }
      if (s.category === "Pidifine Paste" && cur.tdsViscositySpec?.startsWith("Scan raw incoming drum")) {
        patch.tdsViscositySpec = s.tdsViscositySpec;
      }
      if (s.category === "Pidifine Paste" && cur.tdsOilAbsorption === "Pre-dispersed aqueous paste") {
        patch.tdsOilAbsorption = s.tdsOilAbsorption;
      }
      if (
        s.slug === "bentone-wbs-clay" &&
        (cur.name?.includes("Hectorite") || cur.tdsParticleSize === "Colloidal Nano-Platelet")
      ) {
        patch.name = s.name;
        patch.tdsPigmentPct = s.tdsPigmentPct;
        patch.tdsSolidsPct = s.tdsSolidsPct;
        patch.tdsDensityRange = s.tdsDensityRange;
        patch.tdsParticleSize = s.tdsParticleSize;
        patch.tdsOilAbsorption = s.tdsOilAbsorption;
      }
      if (s.slug === "bentone-wbs-8pct-pregel" && cur.tdsParticleSize?.includes("Hectorite")) {
        patch.name = s.name;
        patch.supplier = s.supplier;
        patch.tdsPigmentPct = s.tdsPigmentPct;
        patch.tdsParticleSize = s.tdsParticleSize;
      }
      if (s.slug === "attogel-50-clay" && cur.tdsParticleSize === "Needle-like < 0.1 µm avg fiber") {
        patch.tdsParticleSize = s.tdsParticleSize;
        patch.tdsOilAbsorption = s.tdsOilAbsorption;
        patch.tdsViscositySpec = s.tdsViscositySpec;
        patch.tdsPhRange = s.tdsPhRange;
        patch.tdsSolidsPct = s.tdsSolidsPct;
        patch.measuredPh = s.measuredPh;
        patch.measuredSolidsPct = s.measuredSolidsPct;
        patch.measuredMoisturePct = s.measuredMoisturePct;
        patch.safetyAndHandlingNotes = s.safetyAndHandlingNotes;
      }
      return Object.keys(patch).length > 0
        ? [col.updateOne({ slug: s.slug }, { $set: patch })]
        : [];
    });
    if (syncOps.length > 0) {
      await Promise.all(syncOps);
    }
  },

  async list(category?: string | null): Promise<RawMaterialRecord[]> {
    await this.ensureSeeds();
    const col = await getCollection<RawMaterialRecord>(RAW_MATERIAL_COLLECTION);
    const query: Record<string, unknown> = {};
    if (category && category !== "ALL") {
      query.category = category;
    }
    const docs = await col.find(query).sort({ category: 1, code: 1, updatedAt: -1 }).toArray();
    return docs.map((d) => ({ ...d, _id: String(d._id) }));
  },

  async findById(id: string): Promise<RawMaterialRecord | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid raw material ObjectId"]);
    }
    const col = await getCollection<RawMaterialRecord>(RAW_MATERIAL_COLLECTION);
    const doc = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    return doc ? { ...doc, _id: String(doc._id) } : null;
  },

  async create(rawBody: unknown): Promise<RawMaterialRecord> {
    const validated = validateRawMaterialCreate(rawBody);
    const rawSlugInput =
      rawBody && typeof rawBody === "object" && typeof (rawBody as Record<string, unknown>).slug === "string"
        ? ((rawBody as Record<string, unknown>).slug as string)
        : undefined;

    const col = await getCollection<RawMaterialRecord>(RAW_MATERIAL_COLLECTION);
    const baseSlug = sanitizeSegment(
      (rawSlugInput || `${validated.code}-${validated.lotNumber || "lot"}`).toLowerCase()
    );
    const duplicate = await col.findOne({ slug: baseSlug });
    const slug = duplicate ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;

    const r2Prefix = `${R2_ROOT_PREFIX}raw-materials/${slug}/`;
    const r2JsonKey = `${r2Prefix}spec.json`;
    const now = new Date().toISOString();

    const doc: RawMaterialRecord = {
      ...validated,
      slug,
      r2Prefix,
      r2JsonKey,
      createdAt: now,
      updatedAt: now,
    };

    const insertRes = await col.insertOne(doc);
    const saved: RawMaterialRecord = { ...doc, _id: String(insertRes.insertedId) };
    await putR2JsonMirror(r2JsonKey, saved);
    return saved;
  },

  async updateById(id: string, rawBody: unknown): Promise<RawMaterialRecord | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid raw material ObjectId"]);
    }
    const col = await getCollection<RawMaterialRecord>(RAW_MATERIAL_COLLECTION);
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) return null;

    const updateDoc = validateRawMaterialUpdate(rawBody, existing);
    await col.updateOne({ _id: new ObjectId(id) as unknown as string }, { $set: updateDoc });

    const updated: RawMaterialRecord = {
      ...existing,
      ...updateDoc,
      _id: String(existing._id),
    };
    const jsonKey = updated.r2JsonKey || `${updated.r2Prefix}spec.json`;
    await putR2JsonMirror(jsonKey, updated);
    return updated;
  },

  async deleteById(id: string): Promise<string | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid raw material ObjectId"]);
    }
    const col = await getCollection<RawMaterialRecord>(RAW_MATERIAL_COLLECTION);
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) return null;

    if (existing.r2Prefix) {
      await deleteR2Prefix(existing.r2Prefix);
    }
    await col.deleteOne({ _id: new ObjectId(id) as unknown as string });
    return id;
  },
};
