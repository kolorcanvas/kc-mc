import { NextRequest, NextResponse } from "next/server";
import { MaterialPriceModel, modelErrorResponse } from "@/lib/models";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category");
    const items = await MaterialPriceModel.list(category);
    return NextResponse.json({ items });
  } catch (err) {
    return modelErrorResponse(err, "Failed to load material prices");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = await MaterialPriceModel.create(body);
    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (err) {
    return modelErrorResponse(err, "Failed to save material price");
  }
}
