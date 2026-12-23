import crypto from "crypto";
import fs from "fs";
import path from "path";

const BRIDGE_CONTEXT_LABEL = "kolorcanvas-mc-spectro-bridge-v1";
const DEFAULT_KC_SPECTRO_URL = "https://kc-spectro.vercel.app";

export function getKcSpectroBaseUrl(): string {
  const raw = process.env.KC_SPECTRO_URL || DEFAULT_KC_SPECTRO_URL;
  return raw.replace(/\/+$/, "");
}

function readUnexpandedEnvVar(varName: string): string {
  try {
    const cwd = process.cwd();
    for (const file of [".env.local", ".env.prod", ".env"]) {
      const fullPath = path.join(/*turbopackIgnore: true*/ cwd, file);
      if (!fs.existsSync(/*turbopackIgnore: true*/ fullPath)) continue;
      const raw = fs.readFileSync(/*turbopackIgnore: true*/ fullPath, "utf8");
      const m = raw.match(new RegExp(`^${varName}=(.*)$`, "m"));
      if (m && m[1]) {
        return m[1].trim().replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // ignore file read errors in serverless/read-only runtimes
  }
  return "";
}

function getRootBridgeSecret(): string {
  const explicitBridge = process.env.MC_BRIDGE_SECRET;
  if (explicitBridge) return explicitBridge;

  // Next.js @next/env runs dotenv-expand on local .env* files, which silently
  // expands "$xx" substrings inside ACCESS_TOKEN_SECRET whereas Vercel passes the literal string.
  const literalAccess = readUnexpandedEnvVar("ACCESS_TOKEN_SECRET");
  const secret = literalAccess || process.env.ACCESS_TOKEN_SECRET || "";
  if (!secret) {
    throw new Error(
      "Missing ACCESS_TOKEN_SECRET / MC_BRIDGE_SECRET for signing Kc-spectro bridge requests."
    );
  }
  return secret;
}

function deriveBridgeHmacKey(): Buffer {
  return crypto
    .createHmac("sha256", getRootBridgeSecret())
    .update(BRIDGE_CONTEXT_LABEL)
    .digest();
}

export function buildSignedBridgeHeaders(
  method: string,
  pathname: string,
  rawBody: string | Buffer = ""
): Record<string, string> {
  const timestamp = String(Date.now());
  const nonce = crypto.randomBytes(16).toString("hex");
  const bodyBuf = typeof rawBody === "string" ? Buffer.from(rawBody, "utf8") : rawBody;
  const bodySha256 = crypto.createHash("sha256").update(bodyBuf).digest("hex");

  const canonical = [
    method.toUpperCase(),
    pathname,
    timestamp,
    nonce,
    bodySha256,
  ].join(":");

  const signature = crypto
    .createHmac("sha256", deriveBridgeHmacKey())
    .update(canonical)
    .digest("hex");

  return {
    "x-kc-bridge-timestamp": timestamp,
    "x-kc-bridge-nonce": nonce,
    "x-kc-bridge-body-sha256": bodySha256,
    "x-kc-bridge-signature": signature,
    "x-kc-bridge-client": "machine-colorants-formulator",
  };
}

export async function callKcSpectroBridge<T = unknown>({
  method = "GET",
  action,
  query = {},
  body,
  timeoutMs = 15000,
}: {
  method?: "GET" | "POST";
  action?: string;
  query?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
}): Promise<{ ok: boolean; status: number; data: T; targetUrl: string }> {
  const baseUrl = getKcSpectroBaseUrl();
  const pathname = "/api/internal/mc-bridge";
  const url = new URL(`${baseUrl}${pathname}`);
  if (action) url.searchParams.set("action", action);
  for (const [k, v] of Object.entries(query)) {
    if (v) url.searchParams.set(k, v);
  }

  const rawBody = method === "POST" && body !== undefined ? JSON.stringify(body) : "";
  const signedHeaders = buildSignedBridgeHeaders(method, pathname, rawBody);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url.toString(), {
      method,
      headers: {
        ...signedHeaders,
        ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
      },
      body: method === "POST" ? rawBody : undefined,
      signal: controller.signal,
      cache: "no-store",
    });

    let data: unknown = null;
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { success: false, err: text.slice(0, 300) };
    }

    return {
      ok: res.ok,
      status: res.status,
      data: data as T,
      targetUrl: baseUrl,
    };
  } finally {
    clearTimeout(timer);
  }
}
