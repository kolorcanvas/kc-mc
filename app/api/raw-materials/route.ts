import { NextRequest, NextResponse } from "next/server";
import { modelErrorResponse, RawMaterialModel } from "@/lib/models";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category");
    const items = await RawMaterialModel.list(category);
    return NextResponse.json({ items });
  } catch (err) {
    return modelErrorResponse(err, "Failed to load raw materials");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = await RawMaterialModel.create(body);
    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (err) {
    return modelErrorResponse(err, "Failed to save raw material");
  }
}
