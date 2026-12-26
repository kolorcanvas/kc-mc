import { NextRequest, NextResponse } from "next/server";
import { MaterialPriceModel, modelErrorResponse } from "@/lib/models";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const item = await MaterialPriceModel.findById(id);
    if (!item) {
      return NextResponse.json({ error: "Price record not found" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    return modelErrorResponse(err, "Failed to fetch price record");
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await MaterialPriceModel.updateById(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Price record not found" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    return modelErrorResponse(err, "Failed to update price record");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const ok = await MaterialPriceModel.deleteById(id);
    if (!ok) {
      return NextResponse.json({ error: "Price record not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return modelErrorResponse(err, "Failed to delete price record");
  }
}
