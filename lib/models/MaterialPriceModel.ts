import { ObjectId } from "mongodb";
import {
  buildSeedMaterialPrices,
  inferOriginalCompany,
  PRICING_CATEGORIES,
  type MaterialPriceRecord,
  type PricingCategory,
  type PriceQuoteStatus,
} from "@/lib/pricingData";
import { getCollection } from "@/lib/server/mongodb";
import { sanitizeSegment } from "@/lib/server/r2";
import {
  checkEnum,
  checkNullableNumber,
  checkOptionalString,
  checkRequiredString,
  ModelValidationError,
  sanitizeMongoPayload,
} from "./validators";

export const MATERIAL_PRICE_COLLECTION = "material_prices" as const;

const QUOTE_STATUSES: ReadonlyArray<PriceQuoteStatus> = [
  "Quoted / Invoiced",
  "Pending Quote",
];

export const MATERIAL_PRICE_SCHEMA_SPEC = {
  collection: MATERIAL_PRICE_COLLECTION,
  uniqueIndexes: ["slug"],
  secondaryIndexes: ["category + code"],
  requiredOnCreate: ["code", "name", "category"] as const,
  enums: {
    category: PRICING_CATEGORIES,
    quoteStatus: QUOTE_STATUSES,
  },
  numericBounds: {
    baseRatePerKg: "0 – 1,000,000 ₹/kg",
    gstPct: "0 – 28 %",
    packSizeKg: "0.01 – 50,000 kg",
  },
} as const;

function resolveIdFilter(id: string): Record<string, unknown> {
  if (ObjectId.isValid(id)) {
    return { _id: new ObjectId(id) };
  }
  return { slug: id };
}

export function validateMaterialPriceCreate(
  rawBody: unknown
): Omit<MaterialPriceRecord, "_id" | "slug" | "createdAt" | "updatedAt"> {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    throw new ModelValidationError(["Request body must be a JSON object"]);
  }
  const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
  const issues: string[] = [];

  const code = checkRequiredString(body.code, "code", issues, 80);
  const name = checkRequiredString(body.name, "name", issues, 220);
  const category = checkEnum(body.category, PRICING_CATEGORIES, "category", issues);
  const baseRatePerKg = checkNullableNumber(
    body.baseRatePerKg,
    "baseRatePerKg",
    issues,
    0,
    1000000
  );
  const gstPct =
    checkNullableNumber(body.gstPct, "gstPct", issues, 0, 28) ?? 18;
  const packSizeKg = checkNullableNumber(
    body.packSizeKg,
    "packSizeKg",
    issues,
    0.01,
    50000
  );

  const defaultStatus: PriceQuoteStatus =
    baseRatePerKg !== null && baseRatePerKg > 0 ? "Quoted / Invoiced" : "Pending Quote";
  const quoteStatus: PriceQuoteStatus = body.quoteStatus
    ? checkEnum(body.quoteStatus, QUOTE_STATUSES, "quoteStatus", issues)
    : defaultStatus;

  const pigmentOrSpec = checkOptionalString(body.pigmentOrSpec, "pigmentOrSpec", issues, "").trim();
  const supplier = checkOptionalString(body.supplier, "supplier", issues, "").trim();
  const rawOriginalCompany = checkOptionalString(
    body.originalCompany,
    "originalCompany",
    issues,
    "",
    120
  ).trim();
  const originalCompany = rawOriginalCompany || inferOriginalCompany({
    code,
    name,
    category,
    supplier,
  });
  const packNote = checkOptionalString(body.packNote, "packNote", issues, "").trim();
  const invoiceOrRef = checkOptionalString(body.invoiceOrRef, "invoiceOrRef", issues, "").trim();
  const quotedDate = checkOptionalString(body.quotedDate, "quotedDate", issues, "", 40).trim();
  const sourceDocPath = checkOptionalString(body.sourceDocPath, "sourceDocPath", issues, "").trim();
  const notes = checkOptionalString(body.notes, "notes", issues, "").trim();

  if (issues.length > 0) {
    throw new ModelValidationError(issues);
  }

  return {
    code,
    name,
    category,
    originalCompany,
    pigmentOrSpec,
    supplier,
    packSizeKg,
    packNote,
    baseRatePerKg,
    gstPct,
    quoteStatus,
    invoiceOrRef,
    quotedDate,
    sourceDocPath,
    notes,
  };
}

export function validateMaterialPriceUpdate(
  rawBody: unknown,
  existing: MaterialPriceRecord
): Partial<MaterialPriceRecord> {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    throw new ModelValidationError(["Request body must be a JSON object"]);
  }
  const body = sanitizeMongoPayload(rawBody as Record<string, unknown>);
  const issues: string[] = [];
  const updateDoc: Partial<MaterialPriceRecord> = {
    updatedAt: new Date().toISOString(),
  };

  if (body.code !== undefined) {
    updateDoc.code = checkRequiredString(body.code, "code", issues, 80);
  }
  if (body.name !== undefined) {
    updateDoc.name = checkRequiredString(body.name, "name", issues, 220);
  }
  if (body.category !== undefined) {
    updateDoc.category = checkEnum(body.category, PRICING_CATEGORIES, "category", issues);
  }
  if (body.baseRatePerKg !== undefined) {
    const rate = checkNullableNumber(
      body.baseRatePerKg,
      "baseRatePerKg",
      issues,
      0,
      1000000
    );
    updateDoc.baseRatePerKg = rate;
    if (body.quoteStatus === undefined) {
      updateDoc.quoteStatus =
        rate !== null && rate > 0 ? "Quoted / Invoiced" : "Pending Quote";
    }
  }
  if (body.gstPct !== undefined) {
    updateDoc.gstPct =
      checkNullableNumber(body.gstPct, "gstPct", issues, 0, 28) ?? existing.gstPct;
  }
  if (body.packSizeKg !== undefined) {
    updateDoc.packSizeKg = checkNullableNumber(
      body.packSizeKg,
      "packSizeKg",
      issues,
      0.01,
      50000
    );
  }
  if (body.quoteStatus !== undefined) {
    updateDoc.quoteStatus = checkEnum(
      body.quoteStatus,
      QUOTE_STATUSES,
      "quoteStatus",
      issues
    );
  }
  if (body.pigmentOrSpec !== undefined) {
    updateDoc.pigmentOrSpec = checkOptionalString(body.pigmentOrSpec, "pigmentOrSpec", issues, "");
  }
  if (body.supplier !== undefined) {
    updateDoc.supplier = checkOptionalString(body.supplier, "supplier", issues, "");
  }
  if (body.originalCompany !== undefined) {
    const val = checkOptionalString(body.originalCompany, "originalCompany", issues, "", 120).trim();
    updateDoc.originalCompany =
      val ||
      inferOriginalCompany({
        code: updateDoc.code ?? existing.code,
        name: updateDoc.name ?? existing.name,
        category: updateDoc.category ?? existing.category,
        supplier: updateDoc.supplier ?? existing.supplier,
      });
  }
  if (body.packNote !== undefined) {
    updateDoc.packNote = checkOptionalString(body.packNote, "packNote", issues, "");
  }
  if (body.invoiceOrRef !== undefined) {
    updateDoc.invoiceOrRef = checkOptionalString(body.invoiceOrRef, "invoiceOrRef", issues, "");
  }
  if (body.quotedDate !== undefined) {
    updateDoc.quotedDate = checkOptionalString(body.quotedDate, "quotedDate", issues, "", 40);
  }
  if (body.sourceDocPath !== undefined) {
    updateDoc.sourceDocPath = checkOptionalString(body.sourceDocPath, "sourceDocPath", issues, "");
  }
  if (body.notes !== undefined) {
    updateDoc.notes = checkOptionalString(body.notes, "notes", issues, "");
  }

  if (issues.length > 0) {
    throw new ModelValidationError(issues);
  }
  return updateDoc;
}

export const MaterialPriceModel = {
  schema: MATERIAL_PRICE_SCHEMA_SPEC,

  async ensureSeeds(): Promise<void> {
    const col = await getCollection<MaterialPriceRecord>(MATERIAL_PRICE_COLLECTION);
    const seeds = buildSeedMaterialPrices();
    const existing = await col
      .find({}, { projection: { slug: 1, baseRatePerKg: 1, sourceDocPath: 1, originalCompany: 1 } })
      .toArray();
    const existingBySlug = new Map(existing.map((d) => [d.slug, d]));
    const missing = seeds.filter((s) => !existingBySlug.has(s.slug));
    if (missing.length > 0) {
      await col.insertMany(missing, { ordered: false }).catch(() => undefined);
    }

    // Backfill newly quoted seed rates, originalCompany, and refreshed /PDFs/surfactants/ paths safely
    const now = new Date().toISOString();
    const seedOps: Promise<unknown>[] = [];
    for (const s of seeds) {
      const ex = existingBySlug.get(s.slug);
      if (!ex) continue;
      if (ex.baseRatePerKg === null && s.baseRatePerKg !== null) {
        seedOps.push(
          col.updateOne(
            { slug: s.slug, baseRatePerKg: null },
            {
              $set: {
                code: s.code,
                name: s.name,
                originalCompany: s.originalCompany,
                pigmentOrSpec: s.pigmentOrSpec,
                packNote: s.packNote,
                baseRatePerKg: s.baseRatePerKg,
                gstPct: s.gstPct,
                quoteStatus: s.quoteStatus,
                invoiceOrRef: s.invoiceOrRef,
                quotedDate: s.quotedDate,
                sourceDocPath: s.sourceDocPath,
                notes: s.notes,
                updatedAt: now,
              },
            }
          )
        );
      } else if (!ex.originalCompany) {
        seedOps.push(
          col.updateOne(
            { slug: s.slug },
            { $set: { originalCompany: s.originalCompany, updatedAt: now } }
          )
        );
      } else if (
        typeof ex.sourceDocPath === "string" &&
        ex.sourceDocPath.includes("surfactants,wetting ,dispersing agents") &&
        s.sourceDocPath
      ) {
        seedOps.push(
          col.updateOne(
            { slug: s.slug },
            { $set: { sourceDocPath: s.sourceDocPath, updatedAt: now } }
          )
        );
      }
    }
    if (seedOps.length > 0) {
      await Promise.all(seedOps);
    }
  },

  async list(category?: string | null): Promise<MaterialPriceRecord[]> {
    await MaterialPriceModel.ensureSeeds();
    const col = await getCollection<MaterialPriceRecord>(MATERIAL_PRICE_COLLECTION);
    const filter: Record<string, unknown> = {};
    if (category && category !== "ALL") {
      if (!PRICING_CATEGORIES.includes(category as PricingCategory)) {
        throw new ModelValidationError([`Invalid pricing category filter "${category}"`]);
      }
      filter.category = category;
    }
    const rows = await col
      .find(filter)
      .sort({ category: 1, code: 1 })
      .toArray();
    return rows.map((d) => ({
      ...d,
      originalCompany: inferOriginalCompany(d),
      _id: d._id ? String(d._id) : undefined,
    }));
  },

  async findById(id: string): Promise<MaterialPriceRecord | null> {
    const col = await getCollection<MaterialPriceRecord>(MATERIAL_PRICE_COLLECTION);
    const doc = await col.findOne(resolveIdFilter(id));
    if (!doc) return null;
    return {
      ...doc,
      originalCompany: inferOriginalCompany(doc),
      _id: doc._id ? String(doc._id) : undefined,
    };
  },

  async create(rawBody: unknown): Promise<MaterialPriceRecord> {
    const validated = validateMaterialPriceCreate(rawBody);
    const col = await getCollection<MaterialPriceRecord>(MATERIAL_PRICE_COLLECTION);

    const baseSlug = sanitizeSegment(`${validated.code}-${validated.name}`).toLowerCase();
    const existing = await col.findOne({ slug: baseSlug });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const now = new Date().toISOString();
    const doc: MaterialPriceRecord = {
      ...validated,
      slug,
      createdAt: now,
      updatedAt: now,
    };
    const res = await col.insertOne(doc);
    return { ...doc, _id: String(res.insertedId) };
  },

  async updateById(id: string, rawBody: unknown): Promise<MaterialPriceRecord | null> {
    const col = await getCollection<MaterialPriceRecord>(MATERIAL_PRICE_COLLECTION);
    const existing = await col.findOne(resolveIdFilter(id));
    if (!existing) return null;

    const updateDoc = validateMaterialPriceUpdate(rawBody, existing);
    await col.updateOne({ _id: existing._id }, { $set: updateDoc });
    const updated = await col.findOne({ _id: existing._id });
    if (!updated) return null;
    return {
      ...updated,
      originalCompany: inferOriginalCompany(updated),
      _id: updated._id ? String(updated._id) : undefined,
    };
  },

  async deleteById(id: string): Promise<boolean> {
    const col = await getCollection<MaterialPriceRecord>(MATERIAL_PRICE_COLLECTION);
    const existing = await col.findOne(resolveIdFilter(id));
    if (!existing) return false;
    await col.deleteOne({ _id: existing._id });
    return true;
  },
};
