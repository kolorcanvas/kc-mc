import { NextRequest, NextResponse } from "next/server";
import type { ExperimentRecord, RawMaterialRecord } from "@/lib/experimentTypes";
import { computeRatio10to100 } from "@/lib/experimentTypes";
import { buildSeedCommercialBenchmarks, buildSeedMasterBaseExperiments } from "@/lib/experimentSeeds";
import { getCollection } from "@/lib/server/mongodb";
import { putR2JsonMirror, R2_ROOT_PREFIX, sanitizeSegment } from "@/lib/server/r2";

export async function GET(req: NextRequest) {
  try {
    const col = await getCollection<ExperimentRecord>("experiments");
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

    // Backfill 10-speed ViscoQC scans (10..100 rpm) on pre-seeded benchmark docs if they only have 5 points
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

    const studioPage = req.nextUrl.searchParams.get("studioPage");
    const pasteId = req.nextUrl.searchParams.get("pasteId");
    const verdict = req.nextUrl.searchParams.get("verdict");
    const qText = req.nextUrl.searchParams.get("q");

    const filter: Record<string, unknown> = {};
    if (studioPage && studioPage !== "ALL") filter.studioPage = studioPage;
    if (pasteId && pasteId !== "ALL") filter.pasteId = pasteId;
    if (verdict && verdict !== "ALL") filter.verdict = verdict;
    if (qText && qText.trim()) {
      const rx = new RegExp(qText.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { batchCode: rx },
        { title: rx },
        { pasteCode: rx },
        { pigmentCode: rx },
        { observations: rx },
      ];
    }

    const items = await col.find(filter).sort({ updatedAt: -1 }).toArray();
    return NextResponse.json({
      items: items.map((doc) => ({ ...doc, _id: String(doc._id) })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch experiments";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<ExperimentRecord>;
    if (!body.batchCode || !body.title || !body.studioPage) {
      return NextResponse.json(
        { error: "batchCode, title, and studioPage are required." },
        { status: 400 }
      );
    }

    const col = await getCollection<ExperimentRecord>("experiments");
    const rawBatchCode = sanitizeSegment(body.batchCode).toUpperCase();
    const existing = await col.findOne({ batchCode: rawBatchCode });
    const batchCode = existing
      ? `${rawBatchCode}-${Date.now().toString().slice(-4)}`
      : rawBatchCode;

    // Snapshot active raw materials from DB for in-house trials (not for commercial competitor benchmarks)
    let lotsSnapshot = Array.isArray(body.rawMaterialLots) ? body.rawMaterialLots : [];
    if (lotsSnapshot.length === 0 && body.targetScope !== "commercial-benchmark") {
      const rawCol = await getCollection<RawMaterialRecord>("raw_materials");
      const rawDocs = await rawCol
        .find({
          $or: [
            { code: body.pasteCode },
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

    const now = new Date().toISOString();
    const outputs = body.outputs;
    if (outputs?.visco0h) {
      outputs.visco0h.ratio10to100 = computeRatio10to100(outputs.visco0h);
    }
    if (outputs?.visco24h) {
      outputs.visco24h.ratio10to100 = computeRatio10to100(outputs.visco24h);
    }

    const r2Prefix = `${R2_ROOT_PREFIX}experiments/${batchCode}/`;
    const r2JsonKey = `${r2Prefix}record.json`;

    const doc: ExperimentRecord = {
      batchCode,
      title: String(body.title).trim(),
      studioPage: body.studioPage,
      targetScope: body.targetScope || "finished-colorant",
      commercialBrand: body.commercialBrand ? String(body.commercialBrand).trim() : "",
      commercialProductName: body.commercialProductName
        ? String(body.commercialProductName).trim()
        : "",
      verdict: body.verdict || "In Progress",
      operatorName: String(body.operatorName || "").trim(),
      experimentDate: String(body.experimentDate || now.slice(0, 10)),
      pasteId: String(body.pasteId || ""),
      pasteCode: String(body.pasteCode || ""),
      pasteName: String(body.pasteName || ""),
      pigmentCode: String(body.pigmentCode || ""),
      extenderBase: body.extenderBase!,
      blend: body.blend!,
      batchSizeG: Number(body.batchSizeG || 100),
      talcGrade: body.talcGrade || "2um",
      coHumectantType: body.coHumectantType || "PPG 725",
      paintSystem: body.paintSystem || "water",
      preGelConcPct: Number(body.preGelConcPct || 8),
      usePreGel: Boolean(body.usePreGel),
      expandedWeights: body.expandedWeights!,
      rawMaterialLots: lotsSnapshot,
      hsdRpm: body.hsdRpm ?? null,
      hsdMinutes: body.hsdMinutes ?? null,
      maxBatchTempC: body.maxBatchTempC ?? null,
      wbsPreGelAgeHours: body.wbsPreGelAgeHours ?? null,
      processNotes: String(body.processNotes || ""),
      outputs: outputs!,
      observations: String(body.observations || ""),
      nextAction: String(body.nextAction || ""),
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
    const message = err instanceof Error ? err.message : "Failed to create experiment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
