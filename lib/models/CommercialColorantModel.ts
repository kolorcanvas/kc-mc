import { ObjectId } from "mongodb";
import type {
  CommercialColorantRecord,
  CommercialColorFamily,
  OpticalStabilityReport,
} from "@/lib/experimentTypes";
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

export const COMMERCIAL_COLORANT_COLLECTION = "commercial_colorants" as const;

export const COMMERCIAL_COLOR_FAMILIES: ReadonlyArray<CommercialColorFamily> = [
  "Reds",
  "Yellows",
  "Blues & Violets",
  "Greens",
  "Blacks",
  "Whites (TiO2)",
  "Extender / Other",
];

/**
 * Formal MongoDB document schema specification for `commercial_colorants`.
 * Ready-to-dispense POS market colorants (ViscoQC multi-temp/batch + Spectrophotometer Reflectance & K/S).
 */
export const COMMERCIAL_COLORANT_SCHEMA_SPEC = {
  collection: COMMERCIAL_COLORANT_COLLECTION,
  uniqueIndexes: ["slug"],
  secondaryIndexes: ["colorFamily + brand + code"],
  requiredOnCreate: ["code", "brand", "productName", "colorFamily"] as const,
  enums: {
    colorFamily: COMMERCIAL_COLOR_FAMILIES,
  },
  numericBounds: {
    measuredSg: "0.4 – 8.5 g/cm³",
    measuredPh: "0 – 14",
    measuredSolidsPct: "0 – 100 %",
    measuredPigmentPct: "0 – 100 %",
    hegmanUnits: "0 – 8",
    hegmanUm: "0 – 150 µm",
  },
} as const;

function buildSeedCommercialColorants(): CommercialColorantRecord[] {
  const now = new Date().toISOString();
  return [
    {
      slug: "ap-63-deep-blue-pb15-3",
      code: "AP-63-DB",
      brand: "Asian Paints",
      productName: "63 ap Deep Blue (Commercial POS Canister Colorant)",
      colorFamily: "Blues & Violets",
      pigmentIndex: "PB15:3",
      batchNumber: "AP-63-DEEPBLUE-255C",
      mfgDate: "",
      acquiredDate: "2026-12-19",
      tdsPigmentPct: "Est. ~40–48% Phthalo Blue",
      tdsSolidsPct: "N/A (Scan / Verify)",
      tdsDensityRange: "~1.14–1.20 g/cm³",
      tdsPhRange: "8.0–9.0",
      tdsViscositySpec: "Ready-to-dispense POS Blue benchmark",
      sdsHighlights: "Water-miscible universal POS machine colorant.",
      safetyAndHandlingNotes:
        "Golden market benchmark for PB15:3 / Pidifine P 765 matching: 10 rpm 3,480 · 30 rpm 1,726 · 100 rpm 913.6 mPa·s @ 25.5 °C (Ratio 3.81:1).",
      measuredSg: 1.16,
      measuredPh: null,
      measuredSolidsPct: null,
      measuredPigmentPct: null,
      hegmanUnits: null,
      hegmanUm: null,
      viscoScans: [
        {
          measuredAt: "Lab Scan @ 25.5 °C",
          capturedAt: "2026-12-19T12:00",
          batchNo: "AP-63-DEEPBLUE-255C",
          spindle: "RH4",
          cup: "200 mL (70 mm groove)",
          tempC: 25.5,
          points: [
            { rpm: 10, viscMpas: 3480, torquePct: 17.4 },
            { rpm: 20, viscMpas: 2230, torquePct: 22.3 },
            { rpm: 30, viscMpas: 1726, torquePct: 25.9 },
            { rpm: 40, viscMpas: 1490, torquePct: 29.8 },
            { rpm: 50, viscMpas: 1316, torquePct: 32.9 },
            { rpm: 60, viscMpas: 1194, torquePct: 35.8 },
            { rpm: 70, viscMpas: 1100, torquePct: 38.5 },
            { rpm: 80, viscMpas: 1025, torquePct: 41.0 },
            { rpm: 90, viscMpas: 964.6, torquePct: 43.4 },
            { rpm: 100, viscMpas: 913.6, torquePct: 45.7 },
          ],
          ratio10to100: 3.81,
          notes: "Commercial POS canister sample @ 25.5 °C (RH4, 17.4–45.7% Tq).",
        },
      ],
      thermalProfile: null,
      opticalReport: null,
      attachments: [],
      r2Prefix: `${R2_ROOT_PREFIX}commercial-colorants/ap-63-deep-blue-pb15-3/`,
      r2JsonKey: `${R2_ROOT_PREFIX}commercial-colorants/ap-63-deep-blue-pb15-3/benchmark.json`,
      createdAt: now,
      updatedAt: now,
    },
    {
      slug: "colanyl-extender-ms-531",
      code: "COLANYL-MS531",
      brand: "Heubach / Sudarshan / Clariant",
      productName: "Colanyl® Extender MS 531 (Commercial 60% Talc POS Extender)",
      colorFamily: "Extender / Other",
      pigmentIndex: "Talc Extender (0% Pigment)",
      batchNumber: "MS531-TDS-REF",
      mfgDate: "",
      acquiredDate: "2026-12-01",
      tdsPigmentPct: "0% Pigment · 60 wt% Colorless Talc Extender",
      tdsSolidsPct: "78 wt% Total Solids (60% Extender + 18% Non-Volatile Humectant/Dispersant · 22% Water)",
      tdsDensityRange: "1.68 g/cm³ (Heubach) · 1.30–1.40 g/cm³ (Sudarshan TDS)",
      tdsPhRange: "~9.5",
      tdsViscositySpec: "1.0–2.0 Pa·s (1,000–2,000 mPa·s / cPs)",
      sdsHighlights:
        "Binder-free, APEO-free (~800 ppm VOC). Compare also Hostatint MS 532 (55% extender / 78% solids / 22% water / 1.59 g/cm³).",
      existingPdfPath:
        "/PDFs/colonyl extender/Colanyl Extender MS 531 - Sudarshan Chemical Industries Limited_.pdf",
      linkedDocs: [
        {
          label: "Sudarshan MS 531 TDS PDF",
          docType: "TDS",
          path: "/PDFs/colonyl extender/Colanyl Extender MS 531 - Sudarshan Chemical Industries Limited_.pdf",
        },
        {
          label: "Heubach Talc Extender Brochure",
          docType: "Brochure",
          path: "/PDFs/Heubach - talc exteneder.pdf",
        },
      ],
      safetyAndHandlingNotes:
        "Commercial reference benchmark for our 40% Talc 2 µm Master Extender Base (83 MCB 7.0: 1,074 mPa·s @ 100 rpm @ 30 °C stays strictly inside MS 531's 1,000–2,000 mPa·s band). Adjusts tinting strength without changing rheology or stability.",
      measuredSg: 1.68,
      measuredPh: 9.5,
      measuredSolidsPct: 78.0,
      measuredPigmentPct: 0,
      hegmanUnits: null,
      hegmanUm: null,
      viscoScans: [],
      thermalProfile: null,
      opticalReport: null,
      attachments: [],
      r2Prefix: `${R2_ROOT_PREFIX}commercial-colorants/colanyl-extender-ms-531/`,
      r2JsonKey: `${R2_ROOT_PREFIX}commercial-colorants/colanyl-extender-ms-531/benchmark.json`,
      createdAt: now,
      updatedAt: now,
    },
    {
      slug: "colourfal-zero-900-000-ext",
      code: "EXT 900-000",
      brand: "Lorama ColourFal Zerø®",
      productName: "ColourFal Zerø® 900-000 EXT (60% Talc POS Canister Extender)",
      colorFamily: "Extender / Other",
      pigmentIndex: "Talc (0% Pigment)",
      batchNumber: "CFZ-900-000-REF",
      mfgDate: "",
      acquiredDate: "2026-12-01",
      tdsPigmentPct: "0% Pigment · 60 wt% Talc Solids",
      tdsSolidsPct: "60.0 wt% Mineral Solids (Talc) — Blend 15–25% into Strong Bases",
      tdsDensityRange: "1.78 g/cm³ (SG 1.78)",
      tdsPhRange: "8.0–9.0 (target ≤ 9.0)",
      tdsViscositySpec: "POS Canister Extender (matches 60% Talc paste class)",
      sdsHighlights: "Lightfastness 8/8 · Weatherfastness 5/5 · Zero-VOC / APEO-free Canister EXT.",
      existingPdfPath:
        "/PDFs/hints of other companies/ColourFal-Zero-Brochure-Standard-Digital-2025.pdf",
      linkedDocs: [
        {
          label: "ColourFal Zerø® Brochure (p. 8)",
          docType: "Brochure",
          path: "/PDFs/hints of other companies/ColourFal-Zero-Brochure-Standard-Digital-2025.pdf",
        },
      ],
      safetyAndHandlingNotes:
        "Lorama Brochure p. 8 spec: 900-000 EXT (Canister EXT, CI: Talc, 60 wt% solids, SG 1.78). Matches Valspar US 8,822,580 B2 (60.5 wt% Talc) for diluting Strong Bases cleanly without upsetting dry-paint film balance.",
      measuredSg: 1.78,
      measuredPh: null,
      measuredSolidsPct: 60.0,
      measuredPigmentPct: 0,
      hegmanUnits: null,
      hegmanUm: null,
      viscoScans: [],
      thermalProfile: null,
      opticalReport: null,
      attachments: [],
      r2Prefix: `${R2_ROOT_PREFIX}commercial-colorants/colourfal-zero-900-000-ext/`,
      r2JsonKey: `${R2_ROOT_PREFIX}commercial-colorants/colourfal-zero-900-000-ext/benchmark.json`,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function sanitizeViscoScansArray(
  raw: unknown,
  field: string,
  issues: string[]
): CommercialColorantRecord["viscoScans"] {
  if (!Array.isArray(raw)) {
    if (raw !== undefined) issues.push(`${field} must be an array`);
    return [];
  }
  return raw
    .map((s, idx) => sanitizeViscoQcScanInput(s, `${field}[${idx}]`, issues))
    .filter((x): x is NonNullable<typeof x> => x !== null);
}

export const CommercialColorantModel = {
  schema: COMMERCIAL_COLORANT_SCHEMA_SPEC,

  async ensureSeeds(): Promise<void> {
    const col = await getCollection<CommercialColorantRecord>(COMMERCIAL_COLORANT_COLLECTION);
    const seeds = buildSeedCommercialColorants();
    const existing = await col.find({}, { projection: { slug: 1 } }).toArray();
    const slugSet = new Set(existing.map((d) => d.slug));
    const missing = seeds.filter((s) => !slugSet.has(s.slug));
    if (missing.length > 0) {
      await col.insertMany(missing, { ordered: false }).catch(() => undefined);
      await Promise.allSettled(
        missing.map((s) =>
          putR2JsonMirror(s.r2JsonKey || `${s.r2Prefix}benchmark.json`, s)
        )
      );
    }
  },

  async list(params: {
    colorFamily?: string | null;
    brand?: string | null;
    q?: string | null;
  } = {}): Promise<CommercialColorantRecord[]> {
    await this.ensureSeeds();
    const col = await getCollection<CommercialColorantRecord>(COMMERCIAL_COLORANT_COLLECTION);
    const filter: Record<string, unknown> = {};
    if (params.colorFamily && params.colorFamily !== "ALL") {
      filter.colorFamily = params.colorFamily;
    }
    if (params.brand && params.brand !== "ALL") {
      filter.brand = params.brand;
    }
    if (params.q && params.q.trim()) {
      const rx = new RegExp(params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { code: rx },
        { brand: rx },
        { productName: rx },
        { pigmentIndex: rx },
        { batchNumber: rx },
      ];
    }
    const docs = await col
      .find(filter)
      .sort({ colorFamily: 1, brand: 1, code: 1, updatedAt: -1 })
      .toArray();
    return docs.map((d) => ({ ...d, _id: String(d._id) }));
  },

  async findById(id: string): Promise<CommercialColorantRecord | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid commercial colorant ObjectId"]);
    }
    const col = await getCollection<CommercialColorantRecord>(COMMERCIAL_COLORANT_COLLECTION);
    const doc = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    return doc ? { ...doc, _id: String(doc._id) } : null;
  },

  async create(rawBody: unknown): Promise<CommercialColorantRecord> {
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      throw new ModelValidationError(["Request body must be a JSON object"]);
    }
    const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
    const issues: string[] = [];

    const code = checkRequiredString(body.code, "code", issues, 80);
    const brand = checkRequiredString(body.brand, "brand", issues, 120);
    const productName = checkRequiredString(body.productName, "productName", issues, 220);
    const colorFamily = checkEnum(
      body.colorFamily,
      COMMERCIAL_COLOR_FAMILIES,
      "colorFamily",
      issues
    );
    const pigmentIndex = checkOptionalString(body.pigmentIndex, "pigmentIndex", issues, "", 60).trim();
    const batchNumber =
      checkOptionalString(body.batchNumber, "batchNumber", issues, "MKT-001", 120).trim() ||
      "MKT-001";
    const mfgDate = checkOptionalString(body.mfgDate, "mfgDate", issues, "", 40);
    const now = new Date().toISOString();
    const acquiredDate = checkOptionalString(
      body.acquiredDate,
      "acquiredDate",
      issues,
      now.slice(0, 10),
      40
    );

    const existingPdfPath = checkOptionalString(body.existingPdfPath, "existingPdfPath", issues, "");
    const linkedDocs = Array.isArray(body.linkedDocs)
      ? (body.linkedDocs as CommercialColorantRecord["linkedDocs"])
      : [];
    const tdsSolidsPct = checkOptionalString(body.tdsSolidsPct, "tdsSolidsPct", issues, "");
    const tdsDensityRange = checkOptionalString(body.tdsDensityRange, "tdsDensityRange", issues, "");
    const tdsPhRange = checkOptionalString(body.tdsPhRange, "tdsPhRange", issues, "");
    const tdsViscositySpec = checkOptionalString(body.tdsViscositySpec, "tdsViscositySpec", issues, "");
    const sdsHighlights = checkOptionalString(body.sdsHighlights, "sdsHighlights", issues, "");
    const safetyAndHandlingNotes = checkOptionalString(
      body.safetyAndHandlingNotes,
      "safetyAndHandlingNotes",
      issues,
      ""
    );

    const measuredSg = checkNullableNumber(body.measuredSg, "measuredSg", issues, 0.4, 8.5);
    const measuredPh = checkNullableNumber(body.measuredPh, "measuredPh", issues, 0, 14);
    const measuredSolidsPct = checkNullableNumber(
      body.measuredSolidsPct,
      "measuredSolidsPct",
      issues,
      0,
      100
    );
    const measuredPigmentPct = checkNullableNumber(
      body.measuredPigmentPct,
      "measuredPigmentPct",
      issues,
      0,
      100
    );
    const hegmanUnits = checkNullableNumber(body.hegmanUnits, "hegmanUnits", issues, 0, 8);
    const hegmanUm = checkNullableNumber(body.hegmanUm, "hegmanUm", issues, 0, 150);

    const viscoScans = sanitizeViscoScansArray(body.viscoScans, "viscoScans", issues);
    const thermalProfile = sanitizeThermalProfileInput(body.thermalProfile, "thermalProfile", issues);
    const attachments = sanitizeAttachmentsInput(body.attachments, "attachments", issues);

    if (issues.length > 0) {
      throw new ModelValidationError(issues);
    }

    const col = await getCollection<CommercialColorantRecord>(COMMERCIAL_COLORANT_COLLECTION);
    const rawSlugInput = typeof body.slug === "string" ? body.slug : undefined;
    const baseSlug = sanitizeSegment(
      (rawSlugInput || `${brand}-${code}-${pigmentIndex || batchNumber}`).toLowerCase()
    );
    const duplicate = await col.findOne({ slug: baseSlug });
    const slug = duplicate ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;

    const r2Prefix = `${R2_ROOT_PREFIX}commercial-colorants/${slug}/`;
    const r2JsonKey = `${r2Prefix}benchmark.json`;

    const doc: CommercialColorantRecord = {
      slug,
      code,
      brand,
      productName,
      colorFamily,
      pigmentIndex,
      batchNumber,
      mfgDate,
      acquiredDate,
      tdsPigmentPct: checkOptionalString(body.tdsPigmentPct, "tdsPigmentPct", issues, ""),
      tdsSolidsPct,
      tdsDensityRange,
      tdsPhRange,
      tdsViscositySpec,
      sdsHighlights,
      existingPdfPath,
      linkedDocs,
      safetyAndHandlingNotes,
      measuredSg,
      measuredPh,
      measuredSolidsPct,
      measuredPigmentPct,
      hegmanUnits,
      hegmanUm,
      viscoScans,
      thermalProfile,
      opticalReport: (body.opticalReport as OpticalStabilityReport | null | undefined) ?? null,
      attachments,
      r2Prefix,
      r2JsonKey,
      createdAt: now,
      updatedAt: now,
    };

    const insertRes = await col.insertOne(doc);
    const saved: CommercialColorantRecord = { ...doc, _id: String(insertRes.insertedId) };
    await putR2JsonMirror(r2JsonKey, saved);
    return saved;
  },

  async updateById(id: string, rawBody: unknown): Promise<CommercialColorantRecord | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid commercial colorant ObjectId"]);
    }
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      throw new ModelValidationError(["Request body must be a JSON object"]);
    }

    const col = await getCollection<CommercialColorantRecord>(COMMERCIAL_COLORANT_COLLECTION);
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) return null;

    const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
    const issues: string[] = [];

    const updateDoc: Partial<CommercialColorantRecord> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.code !== undefined) updateDoc.code = checkRequiredString(body.code, "code", issues, 80);
    if (body.brand !== undefined) updateDoc.brand = checkRequiredString(body.brand, "brand", issues, 120);
    if (body.productName !== undefined) {
      updateDoc.productName = checkRequiredString(body.productName, "productName", issues, 220);
    }
    if (body.colorFamily !== undefined) {
      updateDoc.colorFamily = checkEnum(
        body.colorFamily,
        COMMERCIAL_COLOR_FAMILIES,
        "colorFamily",
        issues
      );
    }
    if (body.pigmentIndex !== undefined) {
      updateDoc.pigmentIndex = checkOptionalString(body.pigmentIndex, "pigmentIndex", issues, "", 60).trim();
    }
    if (body.batchNumber !== undefined) {
      updateDoc.batchNumber = checkOptionalString(body.batchNumber, "batchNumber", issues, "", 120).trim();
    }
    if (body.mfgDate !== undefined) {
      updateDoc.mfgDate = checkOptionalString(body.mfgDate, "mfgDate", issues, "", 40);
    }
    if (body.acquiredDate !== undefined) {
      updateDoc.acquiredDate = checkOptionalString(body.acquiredDate, "acquiredDate", issues, "", 40);
    }
    if (body.tdsPigmentPct !== undefined) {
      updateDoc.tdsPigmentPct = checkOptionalString(body.tdsPigmentPct, "tdsPigmentPct", issues, "");
    }
    if (body.tdsSolidsPct !== undefined) {
      updateDoc.tdsSolidsPct = checkOptionalString(body.tdsSolidsPct, "tdsSolidsPct", issues, "");
    }
    if (body.tdsDensityRange !== undefined) {
      updateDoc.tdsDensityRange = checkOptionalString(body.tdsDensityRange, "tdsDensityRange", issues, "");
    }
    if (body.tdsPhRange !== undefined) {
      updateDoc.tdsPhRange = checkOptionalString(body.tdsPhRange, "tdsPhRange", issues, "");
    }
    if (body.tdsViscositySpec !== undefined) {
      updateDoc.tdsViscositySpec = checkOptionalString(body.tdsViscositySpec, "tdsViscositySpec", issues, "");
    }
    if (body.sdsHighlights !== undefined) {
      updateDoc.sdsHighlights = checkOptionalString(body.sdsHighlights, "sdsHighlights", issues, "");
    }
    if (body.existingPdfPath !== undefined) {
      updateDoc.existingPdfPath = checkOptionalString(body.existingPdfPath, "existingPdfPath", issues, "");
    }
    if (body.linkedDocs !== undefined && Array.isArray(body.linkedDocs)) {
      updateDoc.linkedDocs = body.linkedDocs as CommercialColorantRecord["linkedDocs"];
    }
    if (body.safetyAndHandlingNotes !== undefined) {
      updateDoc.safetyAndHandlingNotes = checkOptionalString(
        body.safetyAndHandlingNotes,
        "safetyAndHandlingNotes",
        issues,
        ""
      );
    }
    if (body.measuredSg !== undefined) {
      updateDoc.measuredSg = checkNullableNumber(body.measuredSg, "measuredSg", issues, 0.4, 8.5);
    }
    if (body.measuredPh !== undefined) {
      updateDoc.measuredPh = checkNullableNumber(body.measuredPh, "measuredPh", issues, 0, 14);
    }
    if (body.measuredSolidsPct !== undefined) {
      updateDoc.measuredSolidsPct = checkNullableNumber(
        body.measuredSolidsPct,
        "measuredSolidsPct",
        issues,
        0,
        100
      );
    }
    if (body.measuredPigmentPct !== undefined) {
      updateDoc.measuredPigmentPct = checkNullableNumber(
        body.measuredPigmentPct,
        "measuredPigmentPct",
        issues,
        0,
        100
      );
    }
    if (body.hegmanUnits !== undefined) {
      updateDoc.hegmanUnits = checkNullableNumber(body.hegmanUnits, "hegmanUnits", issues, 0, 8);
    }
    if (body.hegmanUm !== undefined) {
      updateDoc.hegmanUm = checkNullableNumber(body.hegmanUm, "hegmanUm", issues, 0, 150);
    }
    if (body.viscoScans !== undefined) {
      updateDoc.viscoScans = sanitizeViscoScansArray(body.viscoScans, "viscoScans", issues);
    }
    if (body.thermalProfile !== undefined) {
      updateDoc.thermalProfile = sanitizeThermalProfileInput(
        body.thermalProfile,
        "thermalProfile",
        issues
      );
    }
    if (body.opticalReport !== undefined) {
      updateDoc.opticalReport = body.opticalReport as OpticalStabilityReport | null;
    }
    if (body.attachments !== undefined) {
      updateDoc.attachments = sanitizeAttachmentsInput(body.attachments, "attachments", issues);
    }

    if (issues.length > 0) {
      throw new ModelValidationError(issues);
    }

    await col.updateOne({ _id: new ObjectId(id) as unknown as string }, { $set: updateDoc });

    const updated: CommercialColorantRecord = {
      ...existing,
      ...updateDoc,
      _id: String(existing._id),
    };
    const jsonKey = updated.r2JsonKey || `${updated.r2Prefix}benchmark.json`;
    await putR2JsonMirror(jsonKey, updated);
    return updated;
  },

  async deleteById(id: string): Promise<string | null> {
    if (!ObjectId.isValid(id)) {
      throw new ModelValidationError(["Invalid commercial colorant ObjectId"]);
    }
    const col = await getCollection<CommercialColorantRecord>(COMMERCIAL_COLORANT_COLLECTION);
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) return null;

    if (existing.r2Prefix) {
      await deleteR2Prefix(existing.r2Prefix);
    }
    await col.deleteOne({ _id: new ObjectId(id) as unknown as string });
    return id;
  },
};
