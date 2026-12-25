import type { ExperimentRecord, RawMaterialRecord, ViscoQcScan } from "./experimentTypes";

export function hasViscoPoints(scan?: ViscoQcScan | null): scan is ViscoQcScan {
  return Boolean(scan?.points?.some((p) => p.viscMpas != null));
}

export interface CollectedBatchScan {
  keySuffix: string;
  stageTag: string;
  rawDate?: string | null;
  scan: ViscoQcScan;
  isHistorical: boolean;
  order: number;
}

export function collectRawMaterialBatchScans(item: RawMaterialRecord): CollectedBatchScan[] {
  const rawScans: CollectedBatchScan[] = [];
  (item.viscoHistory || []).forEach((hs, idx) => {
    if (hasViscoPoints(hs)) {
      rawScans.push({
        keySuffix: `hist-${idx}`,
        stageTag: hs.sampleUid ? `UID ${hs.sampleUid}` : `Day #${idx + 1}`,
        rawDate: hs.capturedAt || item.receivedDate,
        scan: hs,
        isHistorical: true,
        order: idx,
      });
    }
  });
  if (hasViscoPoints(item.incomingViscoQc)) {
    rawScans.push({
      keySuffix: "current",
      stageTag: item.incomingViscoQc.sampleUid
        ? `UID ${item.incomingViscoQc.sampleUid}`
        : item.incomingViscoQc.measuredAt || "Latest",
      rawDate: item.incomingViscoQc.capturedAt || item.receivedDate,
      scan: item.incomingViscoQc,
      isHistorical: false,
      order: 9999,
    });
  }
  rawScans.sort(
    (a, b) =>
      extractScanSortMs(a.scan, a.rawDate, a.order) -
      extractScanSortMs(b.scan, b.rawDate, b.order)
  );
  return rawScans;
}

export function collectExperimentBatchScans(
  rec: ExperimentRecord,
  timing: "all" | "24h" | "0h"
): CollectedBatchScan[] {
  const out: CollectedBatchScan[] = [];

  if (timing === "0h") {
    const sc = hasViscoPoints(rec.outputs?.visco0h)
      ? rec.outputs.visco0h
      : hasViscoPoints(rec.outputs?.visco24h)
      ? rec.outputs.visco24h
      : null;
    if (sc) {
      out.push({
        keySuffix: "0h",
        stageTag: hasViscoPoints(rec.outputs?.visco0h) ? "0h Fresh" : "24h Day-1",
        rawDate: sc.capturedAt || rec.experimentDate,
        scan: sc,
        isHistorical: false,
        order: 0,
      });
    }
    return out;
  }

  if (timing === "24h") {
    const sc = hasViscoPoints(rec.outputs?.visco24h)
      ? rec.outputs.visco24h
      : hasViscoPoints(rec.outputs?.visco0h)
      ? rec.outputs.visco0h
      : null;
    if (sc) {
      out.push({
        keySuffix: "24h",
        stageTag: hasViscoPoints(rec.outputs?.visco24h) ? "24h Day-1" : "0h Fresh",
        rawDate: sc.capturedAt || rec.experimentDate,
        scan: sc,
        isHistorical: false,
        order: 1,
      });
    }
    return out;
  }

  if (hasViscoPoints(rec.outputs?.visco0h)) {
    out.push({
      keySuffix: "0h",
      stageTag: "0h Fresh",
      rawDate: rec.outputs.visco0h.capturedAt || rec.experimentDate,
      scan: rec.outputs.visco0h,
      isHistorical: true,
      order: 0,
    });
  }
  if (hasViscoPoints(rec.outputs?.visco24h)) {
    out.push({
      keySuffix: "24h",
      stageTag: "24h Day-1",
      rawDate: rec.outputs.visco24h.capturedAt || rec.experimentDate,
      scan: rec.outputs.visco24h,
      isHistorical: false,
      order: 1,
    });
  }
  (rec.outputs?.customCheckpoints || []).forEach((cp, idx) => {
    if (hasViscoPoints(cp.viscoQc)) {
      out.push({
        keySuffix: `cp-${cp.id || idx}`,
        stageTag: cp.stageLabel || `Check #${idx + 1}`,
        rawDate: cp.testedAt || cp.viscoQc.capturedAt || rec.experimentDate,
        scan: cp.viscoQc,
        isHistorical: false,
        order: 2 + idx,
      });
    }
  });

  out.sort(
    (a, b) =>
      extractScanSortMs(a.scan, a.rawDate, a.order) -
      extractScanSortMs(b.scan, b.rawDate, b.order)
  );
  return out;
}

export interface BatchHueFamily {
  name: string;
  hue: number;
  sat: number;
}

export const BATCH_HUE_FAMILIES: BatchHueFamily[] = [
  { name: "Indigo", hue: 238, sat: 76 },
  { name: "Teal", hue: 173, sat: 78 },
  { name: "Rose", hue: 344, sat: 78 },
  { name: "Emerald", hue: 152, sat: 76 },
  { name: "Sky", hue: 202, sat: 82 },
  { name: "Violet", hue: 270, sat: 70 },
  { name: "Amber", hue: 32, sat: 88 },
  { name: "Crimson", hue: 2, sat: 78 },
  { name: "Cyan", hue: 190, sat: 82 },
  { name: "Magenta", hue: 306, sat: 66 },
];

export const COMMERCIAL_HUE_FAMILY: BatchHueFamily = {
  name: "Amber-Orange",
  hue: 26,
  sat: 90,
};

/**
 * Returns a deterministic shade within a single batch's color family:
 * earliest reading (idx = 0) = lightest tint (L=64%), latest reading = deepest tone (L=30%).
 */
export function getBatchGradientShade(
  family: BatchHueFamily,
  readingIdx: number,
  totalReadings: number
): {
  baseColor: string;
  shadeColor: string;
  lightShade: string;
  darkShade: string;
  strokeWidth: number;
} {
  const baseColor = `hsl(${family.hue}, ${family.sat}%, 42%)`;
  const lightShade = `hsl(${family.hue}, ${family.sat}%, 64%)`;
  const darkShade = `hsl(${family.hue}, ${Math.min(92, family.sat + 6)}%, 30%)`;

  if (totalReadings <= 1) {
    return { baseColor, shadeColor: baseColor, lightShade, darkShade, strokeWidth: 2.6 };
  }
  const t = Math.max(0, Math.min(1, readingIdx / (totalReadings - 1)));
  // Light (64%) -> Rich Dark (30%) across chronological days
  const lightness = Math.round(64 - t * 34);
  const sat = Math.min(94, Math.round(family.sat - 4 + t * 10));
  return {
    baseColor,
    shadeColor: `hsl(${family.hue}, ${sat}%, ${lightness}%)`,
    lightShade,
    darkShade,
    strokeWidth: Number((2.0 + t * 1.1).toFixed(2)),
  };
}

export function formatCompactScanDate(
  rawDate?: string | null,
  fallbackDate?: string | null,
  fallbackLabel = "Baseline"
): string {
  const candidate = (rawDate && rawDate.trim()) || (fallbackDate && fallbackDate.trim()) || "";
  if (candidate) {
    const normalized =
      candidate.length === 10 && /^\d{4}-\d{2}-\d{2}$/.test(candidate)
        ? `${candidate}T09:00:00`
        : candidate;
    const ms = Date.parse(normalized);
    if (Number.isFinite(ms)) {
      return new Date(ms).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
    return candidate.slice(0, 16);
  }
  return fallbackLabel;
}

export function formatCompactScanTime(rawDate?: string | null): string | null {
  if (!rawDate || !rawDate.trim()) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())) return null;
  const ms = Date.parse(rawDate);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function extractScanSortMs(
  scan?: ViscoQcScan | null,
  fallbackDate?: string | null,
  fallbackOrder = 0
): number {
  const raw = scan?.capturedAt || fallbackDate || "";
  if (raw) {
    const normalized =
      raw.trim().length === 10 && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())
        ? `${raw.trim()}T09:00:00`
        : raw;
    const ms = Date.parse(normalized);
    if (Number.isFinite(ms)) return ms;
  }
  return fallbackOrder;
}
