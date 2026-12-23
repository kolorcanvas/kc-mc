import { NextRequest, NextResponse } from "next/server";
import { assertMachineColorantsKey, getR2Object } from "@/lib/server/r2";

export async function GET(req: NextRequest) {
  try {
    const keyParam = req.nextUrl.searchParams.get("key") || "";
    const safeKey = assertMachineColorantsKey(keyParam);
    const obj = await getR2Object(safeKey);

    if (!obj.Body) {
      return NextResponse.json({ error: "File body not found" }, { status: 404 });
    }

    const bytes = await obj.Body.transformToByteArray();
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": obj.ContentType || "application/octet-stream",
        "Cache-Control": "private, max-age=300",
        "Content-Disposition": `inline; filename="${safeKey.split("/").pop() || "file"}"`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch file from R2";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
