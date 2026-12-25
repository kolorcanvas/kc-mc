import { NextRequest, NextResponse } from "next/server";
import { CommercialColorantModel, modelErrorResponse } from "@/lib/models";

export async function GET(req: NextRequest) {
  try {
    const items = await CommercialColorantModel.list({
      colorFamily: req.nextUrl.searchParams.get("colorFamily"),
      brand: req.nextUrl.searchParams.get("brand"),
      q: req.nextUrl.searchParams.get("q"),
    });
    return NextResponse.json({ items });
  } catch (err) {
    return modelErrorResponse(err, "Failed to load commercial colorants");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = await CommercialColorantModel.create(body);
    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (err) {
    return modelErrorResponse(err, "Failed to save commercial colorant");
  }
}
