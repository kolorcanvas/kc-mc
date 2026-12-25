import { NextRequest, NextResponse } from "next/server";
import type { R2Attachment } from "@/lib/experimentTypes";
import {
  assertMachineColorantsKey,
  deleteR2Object,
  putR2File,
  R2_ROOT_PREFIX,
  sanitizeSegment,
} from "@/lib/server/r2";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolderType = String(formData.get("folderType") || "experiments");
    const folderType =
      rawFolderType === "raw-materials"
        ? "raw-materials"
        : rawFolderType === "commercial-colorants"
        ? "commercial-colorants"
        : "experiments";
    const entitySlug = sanitizeSegment(String(formData.get("entitySlug") || "misc"));
    const tag = String(formData.get("tag") || "Other") as R2Attachment["tag"];

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json({ error: "File exceeds 25 MB limit" }, { status: 400 });
    }

    const safeFileName = sanitizeSegment(file.name);
    const stamp = Date.now();
    const key = `${R2_ROOT_PREFIX}${folderType}/${entitySlug}/${stamp}-${safeFileName}`;

    const bytes = new Uint8Array(await file.arrayBuffer());
    const uploaded = await putR2File(
      key,
      bytes,
      file.type || "application/octet-stream"
    );

    const attachment: R2Attachment = {
      key: uploaded.key,
      url: uploaded.url,
      name: file.name,
      sizeBytes: file.size,
      contentType: file.type || "application/octet-stream",
      tag,
      uploadedAt: new Date().toISOString(),
    };

    return NextResponse.json({ attachment }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to upload file to R2";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const keyParam = req.nextUrl.searchParams.get("key") || "";
    const safeKey = assertMachineColorantsKey(keyParam);
    await deleteR2Object(safeKey);
    return NextResponse.json({ deletedKey: safeKey });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete file from R2";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
