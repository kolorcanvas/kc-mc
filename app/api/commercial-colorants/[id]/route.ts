import { NextRequest, NextResponse } from "next/server";
import { CommercialColorantModel, modelErrorResponse } from "@/lib/models";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const item = await CommercialColorantModel.findById(id);
    if (!item) {
      return NextResponse.json({ error: "Commercial colorant not found" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    return modelErrorResponse(err, "Failed to fetch commercial colorant");
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await CommercialColorantModel.updateById(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Commercial colorant not found" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    return modelErrorResponse(err, "Failed to update commercial colorant");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deletedId = await CommercialColorantModel.deleteById(id);
    if (!deletedId) {
      return NextResponse.json({ error: "Commercial colorant not found" }, { status: 404 });
    }
    return NextResponse.json({ deletedId });
  } catch (err) {
    return modelErrorResponse(err, "Failed to delete commercial colorant");
  }
}
