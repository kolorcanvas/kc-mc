import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

export const R2_ROOT_PREFIX = "Machine Colorants/";

declare global {
  var _mcR2Client: S3Client | undefined;
}

function getBucketName(): string {
  return process.env.MC_R2_BUCKET_NAME || "kolor-canvas";
}

export function getR2Client(): S3Client {
  if (!globalThis._mcR2Client) {
    const endpoint = process.env.R2_END_POINT;
    const accessKeyId = process.env.R2_ACCESS_KEY;
    const secretAccessKey = process.env.R2_SECRET_KEY;

    if (!endpoint || !accessKeyId || !secretAccessKey) {
      throw new Error("Cloudflare R2 credentials (R2_END_POINT, R2_ACCESS_KEY, R2_SECRET_KEY) are missing.");
    }

    globalThis._mcR2Client = new S3Client({
      region: "auto",
      endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }
  return globalThis._mcR2Client;
}

export function sanitizeSegment(input: string): string {
  return input
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

export function assertMachineColorantsKey(key: string): string {
  const clean = key.replace(/^\/+/, "");
  if (!clean.startsWith(R2_ROOT_PREFIX) || clean.includes("..")) {
    throw new Error(`Invalid R2 key: all objects must stay inside "${R2_ROOT_PREFIX}".`);
  }
  return clean;
}

export function toProxyUrl(key: string): string {
  return `/api/r2-file?key=${encodeURIComponent(assertMachineColorantsKey(key))}`;
}

export async function putR2File(
  key: string,
  body: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const safeKey = assertMachineColorantsKey(key);
  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: getBucketName(),
      Key: safeKey,
      Body: body,
      ContentType: contentType,
    })
  );
  return { key: safeKey, url: toProxyUrl(safeKey) };
}

export async function putR2JsonMirror(
  key: string,
  payload: unknown
): Promise<{ key: string; url: string }> {
  const jsonText = JSON.stringify(payload, null, 2);
  return putR2File(key, jsonText, "application/json; charset=utf-8");
}

export async function getR2Object(key: string) {
  const safeKey = assertMachineColorantsKey(key);
  const client = getR2Client();
  return client.send(
    new GetObjectCommand({
      Bucket: getBucketName(),
      Key: safeKey,
    })
  );
}

export async function deleteR2Object(key: string): Promise<void> {
  const safeKey = assertMachineColorantsKey(key);
  const client = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: getBucketName(),
      Key: safeKey,
    })
  );
}

export async function deleteR2Prefix(prefix: string): Promise<number> {
  const safePrefix = assertMachineColorantsKey(prefix);
  const client = getR2Client();
  const bucket = getBucketName();
  let deletedCount = 0;
  let continuationToken: string | undefined;

  do {
    const listed = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: safePrefix,
        ContinuationToken: continuationToken,
      })
    );
    const contents = listed.Contents ?? [];
    if (contents.length > 0) {
      await client.send(
        new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: {
            Objects: contents
              .map((obj) => obj.Key)
              .filter((k): k is string => Boolean(k))
              .map((Key) => ({ Key })),
          },
        })
      );
      deletedCount += contents.length;
    }
    continuationToken = listed.IsTruncated ? listed.NextContinuationToken : undefined;
  } while (continuationToken);

  return deletedCount;
}
