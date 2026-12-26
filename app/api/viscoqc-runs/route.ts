import { NextRequest, NextResponse } from "next/server";
import { modelErrorResponse, ViscoQcRunModel } from "@/lib/models";

export async function GET(req: NextRequest) {
  try {
    const status = req.nextUrl.searchParams.get("status");
    const items = await ViscoQcRunModel.list(status);
    return NextResponse.json({ items });
  } catch (err) {
    return modelErrorResponse(err, "Failed to load saved ViscoQC runs");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await ViscoQcRunModel.bulkUpsert(body);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return modelErrorResponse(err, "Failed to store ViscoQC runs");
  }
}
