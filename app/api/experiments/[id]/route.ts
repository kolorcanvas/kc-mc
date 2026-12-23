import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import type { ExperimentRecord } from "@/lib/experimentTypes";
import { computeRatio10to100 } from "@/lib/experimentTypes";
import { getCollection } from "@/lib/server/mongodb";
import { deleteR2Prefix, putR2JsonMirror } from "@/lib/server/r2";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid experiment ID" }, { status: 400 });
    }
    const col = await getCollection<ExperimentRecord>("experiments");
    const doc = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!doc) {
      return NextResponse.json({ error: "Experiment not found" }, { status: 404 });
    }
    return NextResponse.json({ item: { ...doc, _id: String(doc._id) } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch experiment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid experiment ID" }, { status: 400 });
    }
    const col = await getCollection<ExperimentRecord>("experiments");
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) {
      return NextResponse.json({ error: "Experiment not found" }, { status: 404 });
    }

    const body = (await req.json()) as Partial<ExperimentRecord>;
    const now = new Date().toISOString();

    const outputs = body.outputs ?? existing.outputs;
    if (outputs?.visco0h) {
      outputs.visco0h.ratio10to100 = computeRatio10to100(outputs.visco0h);
    }
    if (outputs?.visco24h) {
      outputs.visco24h.ratio10to100 = computeRatio10to100(outputs.visco24h);
    }

    const updateDoc: Partial<ExperimentRecord> = {
      title: body.title !== undefined ? String(body.title).trim() : existing.title,
      targetScope: body.targetScope ?? existing.targetScope,
      commercialBrand:
        body.commercialBrand !== undefined
          ? String(body.commercialBrand).trim()
          : existing.commercialBrand,
      commercialProductName:
        body.commercialProductName !== undefined
          ? String(body.commercialProductName).trim()
          : existing.commercialProductName,
      verdict: body.verdict ?? existing.verdict,
      operatorName: body.operatorName ?? existing.operatorName,
      experimentDate: body.experimentDate ?? existing.experimentDate,
      pasteId: body.pasteId ?? existing.pasteId,
      pasteCode: body.pasteCode ?? existing.pasteCode,
      pasteName: body.pasteName ?? existing.pasteName,
      pigmentCode: body.pigmentCode ?? existing.pigmentCode,
      extenderBase: body.extenderBase ?? existing.extenderBase,
      blend: body.blend ?? existing.blend,
      batchSizeG: body.batchSizeG ?? existing.batchSizeG,
      talcGrade: body.talcGrade ?? existing.talcGrade,
      coHumectantType: body.coHumectantType ?? existing.coHumectantType,
      paintSystem: body.paintSystem ?? existing.paintSystem,
      preGelConcPct: body.preGelConcPct ?? existing.preGelConcPct,
      usePreGel: body.usePreGel !== undefined ? body.usePreGel : existing.usePreGel,
      expandedWeights: body.expandedWeights ?? existing.expandedWeights,
      rawMaterialLots: body.rawMaterialLots ?? existing.rawMaterialLots,
      hsdRpm: body.hsdRpm !== undefined ? body.hsdRpm : existing.hsdRpm,
      hsdMinutes: body.hsdMinutes !== undefined ? body.hsdMinutes : existing.hsdMinutes,
      maxBatchTempC:
        body.maxBatchTempC !== undefined ? body.maxBatchTempC : existing.maxBatchTempC,
      wbsPreGelAgeHours:
        body.wbsPreGelAgeHours !== undefined ? body.wbsPreGelAgeHours : existing.wbsPreGelAgeHours,
      processNotes: body.processNotes ?? existing.processNotes,
      outputs,
      observations: body.observations ?? existing.observations,
      nextAction: body.nextAction ?? existing.nextAction,
      attachments: Array.isArray(body.attachments) ? body.attachments : existing.attachments,
      updatedAt: now,
    };

    await col.updateOne(
      { _id: new ObjectId(id) as unknown as string },
      { $set: updateDoc }
    );

    const updated: ExperimentRecord = {
      ...existing,
      ...updateDoc,
      _id: String(existing._id),
    };

    const jsonKey = updated.r2JsonKey || `${updated.r2Prefix}record.json`;
    await putR2JsonMirror(jsonKey, updated);

    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update experiment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid experiment ID" }, { status: 400 });
    }
    const col = await getCollection<ExperimentRecord>("experiments");
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) {
      return NextResponse.json({ error: "Experiment not found" }, { status: 404 });
    }

    if (existing.r2Prefix) {
      await deleteR2Prefix(existing.r2Prefix);
    }
    await col.deleteOne({ _id: new ObjectId(id) as unknown as string });

    return NextResponse.json({ deletedId: id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete experiment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
