import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import type { RawMaterialRecord } from "@/lib/experimentTypes";
import { getCollection } from "@/lib/server/mongodb";
import { deleteR2Prefix, putR2JsonMirror } from "@/lib/server/r2";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid raw material ID" }, { status: 400 });
    }
    const col = await getCollection<RawMaterialRecord>("raw_materials");
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 });
    }

    const body = (await req.json()) as Partial<RawMaterialRecord>;
    const now = new Date().toISOString();

    const updateDoc: Partial<RawMaterialRecord> = {
      code: body.code !== undefined ? String(body.code).trim() : existing.code,
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      category: body.category ?? existing.category,
      supplier: body.supplier !== undefined ? String(body.supplier).trim() : existing.supplier,
      lotNumber: body.lotNumber !== undefined ? String(body.lotNumber).trim() : existing.lotNumber,
      receivedDate: body.receivedDate ?? existing.receivedDate,
      tdsPigmentPct: body.tdsPigmentPct ?? existing.tdsPigmentPct,
      tdsSolidsPct: body.tdsSolidsPct ?? existing.tdsSolidsPct,
      tdsDensityRange: body.tdsDensityRange ?? existing.tdsDensityRange,
      tdsPhRange: body.tdsPhRange ?? existing.tdsPhRange,
      tdsParticleSize: body.tdsParticleSize ?? existing.tdsParticleSize,
      tdsOilAbsorption: body.tdsOilAbsorption ?? existing.tdsOilAbsorption,
      tdsViscositySpec: body.tdsViscositySpec ?? existing.tdsViscositySpec,
      tdsLightfastness: body.tdsLightfastness ?? existing.tdsLightfastness,
      tdsWeatherfastness: body.tdsWeatherfastness ?? existing.tdsWeatherfastness,
      sdsHighlights: body.sdsHighlights ?? existing.sdsHighlights,
      existingPdfPath: body.existingPdfPath ?? existing.existingPdfPath,
      linkedDocs: Array.isArray(body.linkedDocs) ? body.linkedDocs : existing.linkedDocs,
      safetyAndHandlingNotes: body.safetyAndHandlingNotes ?? existing.safetyAndHandlingNotes,
      measuredSg: body.measuredSg !== undefined ? body.measuredSg : existing.measuredSg,
      measuredSolidsPct:
        body.measuredSolidsPct !== undefined ? body.measuredSolidsPct : existing.measuredSolidsPct,
      measuredPh: body.measuredPh !== undefined ? body.measuredPh : existing.measuredPh,
      measuredMoisturePct:
        body.measuredMoisturePct !== undefined
          ? body.measuredMoisturePct
          : existing.measuredMoisturePct,
      preGelAgeHours:
        body.preGelAgeHours !== undefined ? body.preGelAgeHours : existing.preGelAgeHours,
      incomingViscoQc:
        body.incomingViscoQc !== undefined ? body.incomingViscoQc : existing.incomingViscoQc,
      attachments: Array.isArray(body.attachments) ? body.attachments : existing.attachments,
      updatedAt: now,
    };

    await col.updateOne(
      { _id: new ObjectId(id) as unknown as string },
      { $set: updateDoc }
    );

    const updated = {
      ...existing,
      ...updateDoc,
      _id: String(existing._id),
    };

    const jsonKey = updated.r2JsonKey || `${updated.r2Prefix}spec.json`;
    await putR2JsonMirror(jsonKey, updated);

    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update raw material";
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
      return NextResponse.json({ error: "Invalid raw material ID" }, { status: 400 });
    }
    const col = await getCollection<RawMaterialRecord>("raw_materials");
    const existing = await col.findOne({ _id: new ObjectId(id) as unknown as string });
    if (!existing) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 });
    }

    if (existing.r2Prefix) {
      await deleteR2Prefix(existing.r2Prefix);
    }
    await col.deleteOne({ _id: new ObjectId(id) as unknown as string });

    return NextResponse.json({ deletedId: id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete raw material";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
