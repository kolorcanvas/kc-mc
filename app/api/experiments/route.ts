import { NextRequest, NextResponse } from "next/server";
import { ExperimentModel, modelErrorResponse } from "@/lib/models";

export async function GET(req: NextRequest) {
  try {
    const items = await ExperimentModel.list({
      studioPage: req.nextUrl.searchParams.get("studioPage"),
      pasteId: req.nextUrl.searchParams.get("pasteId"),
      verdict: req.nextUrl.searchParams.get("verdict"),
      q: req.nextUrl.searchParams.get("q"),
    });
    return NextResponse.json({ items });
  } catch (err) {
    return modelErrorResponse(err, "Failed to fetch experiments");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = await ExperimentModel.create(body);
    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (err) {
    return modelErrorResponse(err, "Failed to create experiment");
  }
}
