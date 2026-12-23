import { NextRequest, NextResponse } from "next/server";
import { callKcSpectroBridge, getKcSpectroBaseUrl } from "@/lib/server/spectroBridge";

export async function GET(req: NextRequest) {
  const action = req.nextUrl.searchParams.get("action") || "ping";
  const q = req.nextUrl.searchParams.get("q") || "";
  const targetUrl = getKcSpectroBaseUrl();

  try {
    const bridgeRes = await callKcSpectroBridge<Record<string, unknown>>({
      method: "GET",
      action,
      query: q ? { q } : {},
      timeoutMs: 12000,
    });

    if (bridgeRes.ok && bridgeRes.data?.success) {
      return NextResponse.json({
        ...bridgeRes.data,
        bridgeMode: "live-hmac",
        targetUrl,
      });
    }

    return NextResponse.json(
      {
        success: false,
        bridgeMode: bridgeRes.status === 404 ? "deploy-pending" : "error",
        status: bridgeRes.status,
        targetUrl,
        error:
          (bridgeRes.data?.err as string) ||
          (bridgeRes.status === 404
            ? `${targetUrl}/api/internal/mc-bridge returned HTTP 404. Deploy the updated Kc-spectro build to Vercel (or set KC_SPECTRO_URL=http://localhost:3001 for local testing).`
            : `Kc-spectro bridge returned HTTP ${bridgeRes.status}.`),
      },
      { status: bridgeRes.status === 404 ? 502 : bridgeRes.status || 502 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        bridgeMode: "unreachable",
        targetUrl,
        error: err instanceof Error ? err.message : "Failed to reach Kc-spectro bridge.",
      },
      { status: 502 }
    );
  }
}

export async function POST(req: NextRequest) {
  const targetUrl = getKcSpectroBaseUrl();
  const contentType = req.headers.get("content-type") || "";

  try {
    let payload: Record<string, unknown>;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!file || !(file instanceof File)) {
        return NextResponse.json(
          { success: false, error: "Please select a .sqcx, .xlsx, .xls, or .csv spectro file." },
          { status: 400 }
        );
      }
      if (file.size > 4 * 1024 * 1024) {
        return NextResponse.json(
          { success: false, error: "Spectro file exceeds 4 MB bridge limit." },
          { status: 413 }
        );
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      payload = {
        action: "inspect_file",
        fileName: file.name,
        base64: buffer.toString("base64"),
      };
    } else {
      payload = (await req.json()) as Record<string, unknown>;
    }

    const bridgeRes = await callKcSpectroBridge<Record<string, unknown>>({
      method: "POST",
      body: payload,
      timeoutMs: 20000,
    });

    if (!bridgeRes.ok || !bridgeRes.data?.success) {
      return NextResponse.json(
        {
          success: false,
          bridgeMode: bridgeRes.status === 404 ? "deploy-pending" : "error",
          status: bridgeRes.status,
          targetUrl,
          error:
            (bridgeRes.data?.err as string) ||
            (bridgeRes.status === 404
              ? `${targetUrl}/api/internal/mc-bridge is not deployed on Vercel yet (HTTP 404). Push your Kc-spectro update to Vercel so it can run Kubelka-Munk / CIE ΔE2000 calculations.`
              : `Kc-spectro returned HTTP ${bridgeRes.status}.`),
        },
        { status: bridgeRes.status === 404 ? 502 : bridgeRes.status || 502 }
      );
    }

    return NextResponse.json({
      ...bridgeRes.data,
      bridgeMode: "live-hmac",
      targetUrl,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        bridgeMode: "error",
        targetUrl,
        error: err instanceof Error ? err.message : "Spectro bridge execution failed.",
      },
      { status: 500 }
    );
  }
}
