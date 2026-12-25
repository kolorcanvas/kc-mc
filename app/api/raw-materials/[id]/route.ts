import { NextRequest, NextResponse } from "next/server";
import { modelErrorResponse, RawMaterialModel } from "@/lib/models";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const item = await RawMaterialModel.findById(id);
    if (!item) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    return modelErrorResponse(err, "Failed to fetch raw material");
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await RawMaterialModel.updateById(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    return modelErrorResponse(err, "Failed to update raw material");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deletedId = await RawMaterialModel.deleteById(id);
    if (!deletedId) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 });
    }
    return NextResponse.json({ deletedId });
  } catch (err) {
    return modelErrorResponse(err, "Failed to delete raw material");
  }
}
