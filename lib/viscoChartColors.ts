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
  minL?: number;
  maxL?: number;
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

export const EXTENDER_SLATE_FAMILY: BatchHueFamily = {
  name: "Extender Slate",
  hue: 208,
  sat: 30,
  minL: 34,
  maxL: 58,
};

export interface PigmentHueHint {
  code?: string | null;
  name?: string | null;
  pigmentIndex?: string | null;
  colorFamily?: string | null;
  category?: string | null;
  isExtender?: boolean;
}

/**
 * Resolves a true pigment / extender chart color family so PR112 is Red, PB15:3 is Blue,
 * PY74/PY42/PY83/PY154 are Gold-Yellow, PG7 is Green, PV23 is Violet, PBk7 is Carbon Black,
 * and White/Talc/WBS Extenders use the signature neutral Cool Steel-Slate (`EXTENDER_SLATE_FAMILY`).
 */
export function resolvePigmentHueFamily(
  hint: PigmentHueHint,
  fallbackIdx = 0,
  usedFamilyCounts?: Map<string, number>
): BatchHueFamily {
  const hay = `${hint.code || ""} ${hint.name || ""} ${hint.pigmentIndex || ""} ${
    hint.colorFamily || ""
  } ${hint.category || ""}`.toLowerCase();

  let base: BatchHueFamily | null = null;

  // 1. White / Talc / Clay / Commercial Extenders -> single recognizable Cool Steel-Slate
  if (
    hint.isExtender ||
    /\bextender\b|\bmaster-base\b|mc-base|\btalc\b|\bwbs\b|attagel|bentone|colanyl|colourfal|\bpw6\b|pw\s*6|\btio2\b|rheology clay/i.test(
      hay
    ) ||
    hint.colorFamily === "Extender / Other" ||
    hint.colorFamily === "Whites (TiO2)" ||
    hint.category === "Extender" ||
    hint.category === "Rheology Clay"
  ) {
    base = EXTENDER_SLATE_FAMILY;
  } else if (/pink|\bp\s*722\b|pr\s*122|quinacridone|magenta/i.test(hay)) {
    base = { name: "Pink Magenta", hue: 332, sat: 80, minL: 34, maxL: 58 };
  } else if (
    /\bpr\s*101\b|\bp\s*721\b|red\s*oxide/i.test(hay)
  ) {
    base = { name: "Red Oxide", hue: 10, sat: 78, minL: 30, maxL: 54 };
  } else if (
    /\bpr\s*112\b|\bpr\s*254\b|\bpr\s*8\b|\bp\s*748\b|\bp\s*751\b|\bp\s*705\b|\breds?\b/i.test(
      hay
    )
  ) {
    base = { name: "Pigment Red", hue: 2, sat: 86, minL: 34, maxL: 58 };
  } else if (
    /\bpy\s*42\b|\bpy\s*74\b|\bpy\s*83\b|\bpy\s*154\b|\bpy\s*138\b|\bpy\s*65\b|\bp\s*701\b|\bp\s*709\b|\bp\s*755\b|\bp\s*783\b|yellow|ochre/i.test(
      hay
    )
  ) {
    base = { name: "Pigment Yellow", hue: 43, sat: 94, minL: 32, maxL: 49 };
  } else if (
    /\bpv\s*23\b|\bp\s*791\b|violet/i.test(hay)
  ) {
    base = { name: "Carbazole Violet", hue: 274, sat: 76, minL: 34, maxL: 60 };
  } else if (
    /\bpbk\s*7\b|\bp\s*768\b|\bblacks?\b|carbon\s*black/i.test(hay)
  ) {
    base = { name: "Carbon Black", hue: 220, sat: 6, minL: 12, maxL: 38 };
  } else if (
    /\bpg\s*7\b|\bpg\s*36\b|\bp\s*731\b|\bgreens?\b/i.test(hay)
  ) {
    base = { name: "Phthalo Green", hue: 146, sat: 78, minL: 28, maxL: 54 };
  } else if (
    /\bpb\s*15(?::[13])?\b|\bp\s*765\b|ap-63|\bblues?\b/i.test(hay)
  ) {
    base = { name: "Phthalo Blue", hue: 224, sat: 86, minL: 32, maxL: 58 };
  }

  if (!base) {
    base = BATCH_HUE_FAMILIES[fallbackIdx % BATCH_HUE_FAMILIES.length];
  }

  if (!usedFamilyCounts) return base;
  const seenCount = usedFamilyCounts.get(base.name) ?? 0;
  usedFamilyCounts.set(base.name, seenCount + 1);
  if (seenCount === 0) return base;

  // Keep multiple batches of the same pigment in the same true color family while making each line separable
  const hueOffset = base.name === "Carbon Black" ? 0 : seenCount % 2 === 1 ? -10 : 10;
  return {
    ...base,
    hue: (base.hue + hueOffset + 360) % 360,
    minL: base.minL != null ? Math.min(44, base.minL + seenCount * 6) : undefined,
  };
}

/**
 * Returns a deterministic shade within a single batch's color family:
 * earliest reading (idx = 0) = lightest tint (maxL, default 64%), latest reading = deepest tone (minL, default 30%).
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
  const minL = family.minL ?? 30;
  const maxL = family.maxL ?? 64;
  const midL = Math.round((minL + maxL) / 2);
  const baseColor = `hsl(${family.hue}, ${family.sat}%, ${midL}%)`;
  const lightShade = `hsl(${family.hue}, ${family.sat}%, ${maxL}%)`;
  const darkShade = `hsl(${family.hue}, ${Math.min(96, family.sat + 6)}%, ${minL}%)`;

  if (totalReadings <= 1) {
    return { baseColor, shadeColor: baseColor, lightShade, darkShade, strokeWidth: 2.6 };
  }
  const t = Math.max(0, Math.min(1, readingIdx / (totalReadings - 1)));
  const lightness = Math.round(maxL - t * (maxL - minL));
  const sat =
    family.sat <= 12
      ? family.sat
      : Math.min(96, Math.round(family.sat - 4 + t * 10));
  return {
    baseColor,
    shadeColor: `hsl(${family.hue}, ${sat}%, ${lightness}%)`,
    lightShade,
    darkShade,
    strokeWidth: Number((2.0 + t * 1.1).toFixed(2)),
  };
}

export interface CalloutInputItem {
  rawX: number;
  rawY: number;
  isCompact?: boolean;
}

export interface CalloutLayoutResult {
  labelY: number;
  pointsAttr: string;
  textX: number;
  anchorX: number;
}

/**
 * Computes spacious, non-overlapping right-side callout Y positions plus clean
 * biology-diagram orthogonal elbow leader lines (curve end -> elbow -> label).
 */
export function computeCalloutLayouts(
  items: CalloutInputItem[],
  options: {
    minY: number;
    maxY: number;
    plotRight: number;
    gutterWidth?: number;
  }
): CalloutLayoutResult[] {
  const n = items.length;
  if (n === 0) return [];
  const { minY, maxY, plotRight, gutterWidth = 48 } = options;
  const textX = plotRight + gutterWidth;
  const anchorX = textX - 5;

  // Sort top-to-bottom by curve endpoint Y (preserve original index)
  const indexed = items.map((item, idx) => ({ ...item, idx }));
  indexed.sort((a, b) => a.rawY - b.rawY || a.idx - b.idx);

  // Target gap: generous ~36-46px per 2-line label if vertical space permits, else scaled cleanly
  const availH = Math.max(40, maxY - minY);
  const compactCount = indexed.filter((x) => x.isCompact).length;
  const standardCount = n - compactCount;
  const idealTotal = standardCount * 42 + compactCount * 20;
  const scale = idealTotal > availH ? availH / idealTotal : 1;
  const gapFor = (isCompact?: boolean) => Math.max(isCompact ? 15 : 29, Math.round((isCompact ? 20 : 42) * scale));

  // Center the spread around the cluster's midpoint, then clamp cleanly into [minY, maxY]
  const ys = indexed.map((x) => x.rawY);
  if (n > 1) {
    const clusterCenter = ys.reduce((a, b) => a + b, 0) / n;
    let totalNeeded = 0;
    for (let i = 1; i < n; i++) totalNeeded += gapFor(indexed[i - 1].isCompact);

    // Check if natural gaps already exceed needed spacing; otherwise center-spread cleanly
    let curNeedsSpread = false;
    for (let i = 1; i < n; i++) {
      if (ys[i] - ys[i - 1] < gapFor(indexed[i - 1].isCompact)) {
        curNeedsSpread = true;
        break;
      }
    }
    if (curNeedsSpread) {
      let startY = clusterCenter - totalNeeded / 2;
      if (startY < minY) startY = minY;
      if (startY + totalNeeded > maxY) startY = Math.max(minY, maxY - totalNeeded);
      ys[0] = startY;
      for (let i = 1; i < n; i++) {
        ys[i] = ys[i - 1] + gapFor(indexed[i - 1].isCompact);
      }
    } else {
      ys[0] = Math.max(minY, Math.min(maxY, ys[0]));
      for (let i = 1; i < n; i++) {
        ys[i] = Math.max(ys[i], ys[i - 1] + gapFor(indexed[i - 1].isCompact));
      }
      if (ys[n - 1] > maxY) {
        ys[n - 1] = maxY;
        for (let i = n - 2; i >= 0; i--) {
          ys[i] = Math.min(ys[i], ys[i + 1] - gapFor(indexed[i].isCompact));
        }
      }
    }
  } else {
    ys[0] = Math.max(minY, Math.min(maxY, ys[0]));
  }

  // Assign non-crossing staggered elbow X columns inside [plotRight + 10 .. textX - 10]
  const minGutterX = plotRight + 12;
  const maxGutterX = textX - 10;
  const spanX = Math.max(8, maxGutterX - minGutterX);

  const results: CalloutLayoutResult[] = new Array(n);
  indexed.forEach((entry, rank) => {
    const labelY = ys[rank];
    const goingUp = labelY < entry.rawY - 1;
    // Crossing-free elbow channel ordering: items going UP turn further right for earlier ranks;
    // items going DOWN turn further left for earlier ranks
    const frac =
      n === 1
        ? 0.5
        : goingUp
          ? 0.85 - (rank / Math.max(1, n - 1)) * 0.65
          : 0.2 + (rank / Math.max(1, n - 1)) * 0.65;
    const elbowX = Math.round(minGutterX + frac * spanX);
    const startX = Math.round(entry.rawX + 4);
    const pts = [
      `${startX},${entry.rawY.toFixed(1)}`,
      `${elbowX},${entry.rawY.toFixed(1)}`,
      `${elbowX},${labelY.toFixed(1)}`,
      `${anchorX},${labelY.toFixed(1)}`,
    ].join(" ");
    results[entry.idx] = {
      labelY,
      pointsAttr: pts,
      textX,
      anchorX,
    };
  });

  return results;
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

const PIDIFINE_CODE_TO_PIGMENT_INDEX: Record<string, string> = {
  P701: "PY42",
  P705: "PR254",
  P709: "PY74",
  P721: "PR101",
  P722: "Pink (P722)",
  P731: "PG7",
  P748: "PR112",
  P751: "PR8",
  P755: "PY154",
  P765: "PB15:3",
  P768: "PBk7",
  P783: "PY83",
  P791: "PV23",
};

export function normalizePigmentIndex(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const m = trimmed.match(/\b(P(?:R|Y|B|G|V|W|Bk|Br)\s*\d+(?::\d+)?)\b/i);
  if (!m) return null;
  const token = m[1].replace(/\s+/g, "");
  if (/^pbk/i.test(token)) return `PBk${token.slice(3)}`;
  if (/^pbr/i.test(token)) return `PBr${token.slice(3)}`;
  return token.slice(0, 2).toUpperCase() + token.slice(2);
}

/**
 * Resolves a human-friendly chart display code that puts the Color Index pigment
 * directly (e.g. "PG7", "PR254", "PR112", "PB15:3") instead of numeric factory
 * codes like "P 731" or "P 705". Non-pigment bases/clays keep their own code.
 */
export function formatPigmentDisplayCode(hint: {
  code?: string | null;
  name?: string | null;
  pigmentIndex?: string | null;
  pasteCode?: string | null;
}): string {
  const rawCode = (hint.code || "").trim();
  const normRawKey = rawCode.toUpperCase().replace(/\s+/g, "");
  const isPidifineCode = /^P\d{3}$/.test(normRawKey);

  const explicitIdx = normalizePigmentIndex(hint.pigmentIndex);
  if (explicitIdx && (isPidifineCode || !rawCode || /^PIDIFINE/i.test(hint.name || ""))) {
    return explicitIdx;
  }

  if (isPidifineCode) {
    if (PIDIFINE_CODE_TO_PIGMENT_INDEX[normRawKey]) {
      return PIDIFINE_CODE_TO_PIGMENT_INDEX[normRawKey];
    }
    const fromName = normalizePigmentIndex(hint.name);
    if (fromName) return fromName;
  }

  if (hint.pasteCode) {
    const pasteKey = hint.pasteCode.trim().toUpperCase().replace(/\s+/g, "");
    const mapped =
      PIDIFINE_CODE_TO_PIGMENT_INDEX[pasteKey] || normalizePigmentIndex(hint.pasteCode);
    if (mapped) {
      return rawCode ? `${rawCode} (${mapped})` : mapped;
    }
  }

  return rawCode || explicitIdx || "UNKNOWN";
}

export interface ScanTorqueQuality {
  level: "best" | "ok" | "warn";
  validCount: number;
  hasOverload: boolean;
  minTq: number | null;
  maxTq: number | null;
  tqRangeLabel: string;
  badgeText: string;
  svgTag: string;
  reason: string;
  score: number;
}

function scoreSingleTorqueScan(scan: ViscoQcScan): {
  validCount: number;
  hasOverload: boolean;
  minTq: number | null;
  maxTq: number | null;
  score: number;
  inIdealWindow: boolean;
} {
  const pts = scan.points || [];
  const validPts = pts.filter((p) => p.viscMpas != null);
  const validCount = validPts.length;
  const hasOverload =
    validCount < 10 ||
    (scan.extraPoints || []).some((ep) => /overload|>>>|over/i.test(ep.status || "")) ||
    pts.some((p) => p.viscMpas == null && p.rpm != null);
  const tqs = validPts
    .map((p) => p.torquePct)
    .filter((t): t is number => typeof t === "number" && Number.isFinite(t));
  const minTq = tqs.length ? Math.min(...tqs) : null;
  const maxTq = tqs.length ? Math.max(...tqs) : null;
  const inIdealWindow =
    validCount >= 10 &&
    minTq != null &&
    maxTq != null &&
    minTq >= 15 &&
    maxTq <= 85;

  let score = validCount * 10;
  if (minTq != null) {
    if (minTq >= 15) score += 45;
    else if (minTq >= 12) score += 15;
  }
  if (maxTq != null) {
    if (maxTq <= 85) score += 35;
    else if (maxTq <= 98.5) score += 18;
  }
  if (minTq != null && maxTq != null) {
    const mid = (minTq + maxTq) / 2;
    score += Math.max(0, 20 - Math.abs(mid - 50) * 0.3);
  }
  if (/RH7/i.test(scan.spindle || "")) {
    score -= 6; // rod geometry less accurate than disc when a disc peer also succeeds
  }
  return { validCount, hasOverload, minTq, maxTq, score, inIdealWindow };
}

function fmtTq(val: number | null): string {
  if (val == null || !Number.isFinite(val)) return "?";
  return val < 10 ? val.toFixed(1) : String(Math.round(val));
}

/**
 * Classifies a ViscoQC 300 sweep into:
 * - "best": Complete 10/10 sweep cleanly inside 15–85% torque (or best complete multi-spindle winner)
 * - "ok":   Valid complete sweep with minor high-end torque (>85% without overload) or valid secondary peer
 * - "warn": Red "?" warning — incomplete/overload (<10/10), low torque (<15%), or eclipsed >85% peer
 */
export function assessScanTorqueQuality(
  scan: ViscoQcScan,
  sameConditionPeers: ViscoQcScan[] = []
): ScanTorqueQuality {
  const cur = scoreSingleTorqueScan(scan);
  const tqRangeLabel =
    cur.minTq != null && cur.maxTq != null
      ? `${fmtTq(cur.minTq)}–${fmtTq(cur.maxTq)}%`
      : "—";

  const peerStats = sameConditionPeers.map((p) => ({
    scan: p,
    ...scoreSingleTorqueScan(p),
  }));
  const maxPeerScore = peerStats.length
    ? Math.max(cur.score, ...peerStats.map((p) => p.score))
    : cur.score;
  const hasDifferentSpindlePeer = peerStats.some(
    (p) => (p.scan.spindle || "") !== (scan.spindle || "")
  );
  const isTopPeer = cur.score >= maxPeerScore - 0.05;
  const anyPeerInIdeal = peerStats.some((p) => p.inIdealWindow);

  // 1. Incomplete / Overload
  if (cur.validCount < 10 || cur.hasOverload) {
    return {
      ...cur,
      level: "warn",
      tqRangeLabel,
      badgeText: cur.validCount < 10 ? `Incomplete (${cur.validCount}/10)` : "Overload >>>",
      svgTag: `? Overload ${cur.validCount}/10`,
      reason: `Torque hit limit / incomplete sweep (${cur.validCount}/10 speeds · Tq ${tqRangeLabel}). Switch 1 spindle step higher for full 10→100 rpm accuracy.`,
    };
  }

  // 2. Low Torque (< 15% anywhere in sweep)
  if (cur.minTq != null && cur.minTq < 15) {
    const isVeryLow = cur.minTq < 10;
    return {
      ...cur,
      level: "warn",
      tqRangeLabel,
      badgeText: isVeryLow ? `Very Low Tq (${tqRangeLabel})` : `Low Tq (${tqRangeLabel})`,
      svgTag: isVeryLow ? `? Very Low Tq ${tqRangeLabel}` : `? Low Tq ${tqRangeLabel}`,
      reason: `Torque drops to ${cur.minTq}% (<15% ViscoQC accuracy floor; range ${tqRangeLabel}). Step 1 spindle lower (or rely on the Best Torque Window peer) for tighter precision.`,
    };
  }

  // 3. Ideal 15–85% full sweep
  if (cur.inIdealWindow) {
    if (!hasDifferentSpindlePeer || isTopPeer) {
      return {
        ...cur,
        level: "best",
        tqRangeLabel,
        badgeText: `Best Tq (${tqRangeLabel})`,
        svgTag: `✓ Best Tq ${tqRangeLabel}`,
        reason: `Best Torque Window: all 10 speeds sit inside the ideal 15–85% ViscoQC range (${tqRangeLabel} on ${scan.spindle}).`,
      };
    }
    return {
      ...cur,
      level: "ok",
      tqRangeLabel,
      badgeText: `Valid Alt (${tqRangeLabel})`,
      svgTag: `Tq ${tqRangeLabel}`,
      reason: `Valid 15–85% sweep (${tqRangeLabel} on ${scan.spindle}), though a same-batch peer spindle sits closer to the 30–70% sweet spot.`,
    };
  }

  // 4. High Torque (> 85% at top speed, complete 10/10)
  if (cur.maxTq != null && cur.maxTq > 85) {
    if (hasDifferentSpindlePeer && anyPeerInIdeal) {
      return {
        ...cur,
        level: "warn",
        tqRangeLabel,
        badgeText: `High Tq (${tqRangeLabel})`,
        svgTag: `? High Tq ${tqRangeLabel}`,
        reason: `Torque climbs to ${cur.maxTq}% (>85%) while a same-batch peer stays inside 15–85%. Prefer the Best Torque Window spindle.`,
      };
    }
    if (hasDifferentSpindlePeer && isTopPeer) {
      return {
        ...cur,
        level: "best",
        tqRangeLabel,
        badgeText: `Best Complete (${tqRangeLabel})`,
        svgTag: `✓ Best Tq ${tqRangeLabel}`,
        reason: `Best Complete 10/10 sweep (${tqRangeLabel} on ${scan.spindle}; peers overloaded or under-torqued). Note top RPM reaches ${cur.maxTq}%.`,
      };
    }
    return {
      ...cur,
      level: "ok",
      tqRangeLabel,
      badgeText: `High-End Tq (${tqRangeLabel})`,
      svgTag: `Tq ${tqRangeLabel}`,
      reason: `Complete 10/10 sweep (${tqRangeLabel}) with top speed >85% torque (${cur.maxTq}%); low/mid shear remains inside 15–85%.`,
    };
  }

  return {
    ...cur,
    level: "ok",
    tqRangeLabel,
    badgeText: `Tq ${tqRangeLabel}`,
    svgTag: `Tq ${tqRangeLabel}`,
    reason: `Complete sweep (${tqRangeLabel} on ${scan.spindle}).`,
  };
}


