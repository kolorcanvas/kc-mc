import { NextRequest, NextResponse } from "next/server";
import { modelErrorResponse, ViscoQcRunModel } from "@/lib/models";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const item = await ViscoQcRunModel.findById(id);
    if (!item) {
      return NextResponse.json({ error: "ViscoQC run not found" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    return modelErrorResponse(err, "Failed to fetch ViscoQC run");
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await ViscoQcRunModel.updateById(id, body);
    if (!updated) {
      return NextResponse.json({ error: "ViscoQC run not found" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    return modelErrorResponse(err, "Failed to update ViscoQC run");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const ok = await ViscoQcRunModel.deleteById(id);
    if (!ok) {
      return NextResponse.json({ error: "ViscoQC run not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return modelErrorResponse(err, "Failed to delete ViscoQC run");
  }
}
