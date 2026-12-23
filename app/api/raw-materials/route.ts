import { NextRequest, NextResponse } from "next/server";
import type { RawMaterialRecord } from "@/lib/experimentTypes";
import { buildSeedRawMaterials } from "@/lib/rawMaterialSeeds";
import { getCollection } from "@/lib/server/mongodb";
import { putR2JsonMirror, R2_ROOT_PREFIX, sanitizeSegment } from "@/lib/server/r2";

export async function GET(req: NextRequest) {
  try {
    const col = await getCollection<RawMaterialRecord>("raw_materials");
    const seeds = buildSeedRawMaterials();
    const existingDocs = await col
      .find({}, { projection: { slug: 1, existingPdfPath: 1, linkedDocs: 1, sdsHighlights: 1, tdsViscositySpec: 1, tdsOilAbsorption: 1 } })
      .toArray();
    const existingBySlug = new Map(existingDocs.map((d) => [d.slug, d]));

    // Insert any missing seed items (including newly added TDS items)
    const missingSeeds = seeds.filter((s) => !existingBySlug.has(s.slug));
    if (missingSeeds.length > 0) {
      await col.insertMany(missingSeeds, { ordered: false }).catch(() => undefined);
      await Promise.allSettled(
        missingSeeds.map((s) =>
          putR2JsonMirror(s.r2JsonKey || `${s.r2Prefix}spec.json`, s)
        )
      );
    }

    // Backfill linkedDocs, sdsHighlights, and SDS viscosity specs onto existing seed records when missing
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
      if (s.existingPdfPath && cur.existingPdfPath !== s.existingPdfPath && stalePaths.has(cur.existingPdfPath || "")) {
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
      if (s.slug === "bentone-wbs-clay" && cur.tdsParticleSize === "Colloidal Nano-Platelet") {
        patch.tdsParticleSize = s.tdsParticleSize;
        patch.tdsOilAbsorption = s.tdsOilAbsorption;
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

    const category = req.nextUrl.searchParams.get("category");
    const query: Record<string, unknown> = {};
    if (category && category !== "ALL") {
      query.category = category;
    }

    const docs = await col
      .find(query)
      .sort({ category: 1, code: 1, updatedAt: -1 })
      .toArray();

    const serialized = docs.map((d) => ({
      ...d,
      _id: String(d._id),
    }));

    return NextResponse.json({ items: serialized });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load raw materials";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<RawMaterialRecord>;
    if (!body.code || !body.name || !body.category) {
      return NextResponse.json(
        { error: "code, name, and category are required." },
        { status: 400 }
      );
    }

    const col = await getCollection<RawMaterialRecord>("raw_materials");
    const baseSlug = sanitizeSegment(
      (body.slug || `${body.code}-${body.lotNumber || "lot"}`).toLowerCase()
    );
    const duplicate = await col.findOne({ slug: baseSlug });
    const slug = duplicate ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;

    const r2Prefix = `${R2_ROOT_PREFIX}raw-materials/${slug}/`;
    const r2JsonKey = `${r2Prefix}spec.json`;
    const now = new Date().toISOString();

    const doc: RawMaterialRecord = {
      slug,
      code: String(body.code).trim(),
      name: String(body.name).trim(),
      category: body.category,
      supplier: String(body.supplier || "").trim(),
      lotNumber: String(body.lotNumber || "LOT-001").trim(),
      receivedDate: String(body.receivedDate || now.slice(0, 10)),
      tdsPigmentPct: String(body.tdsPigmentPct || ""),
      tdsSolidsPct: String(body.tdsSolidsPct || ""),
      tdsDensityRange: String(body.tdsDensityRange || ""),
      tdsPhRange: String(body.tdsPhRange || ""),
      tdsParticleSize: String(body.tdsParticleSize || ""),
      tdsOilAbsorption: String(body.tdsOilAbsorption || ""),
      tdsViscositySpec: String(body.tdsViscositySpec || ""),
      tdsLightfastness: String(body.tdsLightfastness || ""),
      tdsWeatherfastness: String(body.tdsWeatherfastness || ""),
      sdsHighlights: String(body.sdsHighlights || ""),
      existingPdfPath: String(body.existingPdfPath || ""),
      linkedDocs: Array.isArray(body.linkedDocs) ? body.linkedDocs : [],
      safetyAndHandlingNotes: String(body.safetyAndHandlingNotes || ""),
      measuredSg: body.measuredSg ?? null,
      measuredSolidsPct: body.measuredSolidsPct ?? null,
      measuredPh: body.measuredPh ?? null,
      measuredMoisturePct: body.measuredMoisturePct ?? null,
      preGelAgeHours: body.preGelAgeHours ?? null,
      incomingViscoQc: body.incomingViscoQc ?? null,
      attachments: Array.isArray(body.attachments) ? body.attachments : [],
      r2Prefix,
      r2JsonKey,
      createdAt: now,
      updatedAt: now,
    };

    const insertRes = await col.insertOne(doc);
    const saved = { ...doc, _id: String(insertRes.insertedId) };

    await putR2JsonMirror(r2JsonKey, saved);

    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save raw material";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
