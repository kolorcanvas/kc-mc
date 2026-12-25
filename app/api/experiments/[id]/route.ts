import { NextRequest, NextResponse } from "next/server";
import { ExperimentModel, modelErrorResponse } from "@/lib/models";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const item = await ExperimentModel.findById(id);
    if (!item) {
      return NextResponse.json({ error: "Experiment not found" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    return modelErrorResponse(err, "Failed to fetch experiment");
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await ExperimentModel.updateById(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Experiment not found" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    return modelErrorResponse(err, "Failed to update experiment");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deletedId = await ExperimentModel.deleteById(id);
    if (!deletedId) {
      return NextResponse.json({ error: "Experiment not found" }, { status: 404 });
    }
    return NextResponse.json({ deletedId });
  } catch (err) {
    return modelErrorResponse(err, "Failed to delete experiment");
  }
}
