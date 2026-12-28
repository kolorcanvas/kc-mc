"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BarChart3, Check, Plus, X } from "lucide-react";
import {
  STANDARD_VISCOQC_RPMS,
  type CommercialColorantRecord,
  type ExperimentRecord,
  type RawMaterialRecord,
  type ViscoQcScan,
} from "@/lib/experimentTypes";
import {
  addCustomTempSelection,
  computeViscoQcDerivatives,
  expandScanForSelectedTemps,
  getThermalSafetyZone,
  STANDARD_TEMP_PRESETS,
  toggleTempViewSelection,
  type TempViewSelection,
  type ThermalProjectionMode,
} from "@/lib/viscoQcSerialParser";
import {
  BATCH_HUE_FAMILIES,
  COMMERCIAL_HUE_FAMILY,
  collectExperimentBatchScans,
  collectRawMaterialBatchScans,
  extractScanSortMs,
  formatCompactScanDate,
  formatCompactScanTime,
  getBatchGradientShade,
  type BatchHueFamily,
} from "@/lib/viscoChartColors";
import { resolveShearBandSpec, type ShearBandProfileId } from "@/lib/viscoShearZones";
import {
  ShearBandInfoBanner,
  ShearBandSelector,
  ShearBandSvgBoxes,
  ShearZoneStatusBadges,
  ThreeZoneDriftCell,
} from "@/components/ShearBandWidgets";
import {
  RheologyInfoButton,
  RheologyMetricsInfoModal,
  type RheologyHelpTopic,
} from "@/components/RheologyMetricsInfoModal";

interface RawMaterialViscoComparePanelProps {
  items: RawMaterialRecord[];
  experiments?: ExperimentRecord[];
  focusMaterialId?: string;
}

interface CurveEntry {
  id: string;
  batchKey: string;
  materialId: string;
  overlayKey?: string;
  batchTitle: string;
  code: string;
  lotNumber: string;
  category: string;
  dateTag: string;
  timeTag: string | null;
  conditionTag: string | null;
  label: string;
  subLabel: string;
  isHistorical: boolean;
  isProjectedTemp: boolean;
  tempTagShort: string;
  isOverlay: boolean;
  scan: ViscoQcScan;
  measuredTempC: number | null;
  thermalMode: ThermalProjectionMode;
  measuredSg: number | null;
  color: string;
  baseColor: string;
  lightShade: string;
  darkShade: string;
  strokeWidth: number;
  family: BatchHueFamily;
  sortMs: number;
}

const RPMS = STANDARD_VISCOQC_RPMS;

function extractScanConditionTag(scan: ViscoQcScan): string | null {
  const m = (scan.measuredAt || "").trim();
  const s = (scan.sampleName || "").trim();
  const combined = `${m} ${s}`.toLowerCase();

  if (/\bunstirred\b|_unstirred|-unstirred/i.test(combined)) {
    if (/7[\s-]?d(?:ay)?/i.test(combined)) return "7d Unstirred";
    if (/48[\s-]?h/i.test(combined)) return "48h Unstirred";
    if (/24[\s-]?h/i.test(combined)) return "24h Unstirred";
    return "Unstirred";
  }
  if (/\bstirred\b|_stirred|-stirred/i.test(combined)) {
    if (/7[\s-]?d(?:ay)?/i.test(combined)) return "7d Stirred";
    if (/recovery/i.test(combined)) return "Stirred Recovery";
    return "Stirred";
  }
  if (/day[\s-]?0|initial/i.test(m)) {
    return "Day 0 Baseline";
  }

  const cleanedM = m
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s*@\s*\d+(?:\.\d+)?\s*°?C/gi, "")
    .trim();
  if (
    cleanedM &&
    !/^(current|baseline scan|24h baseline|incoming drum|saved|follow-up)$/i.test(cleanedM)
  ) {
    return cleanedM.length > 26 ? `${cleanedM.slice(0, 24)}…` : cleanedM;
  }

  const testMatch = s.match(/[-_](test\d+|oven[^\s]*|aged[^\s]*)$/i);
  if (testMatch) return testMatch[1];

  return null;
}

function getScanValue(
  scan: ViscoQcScan,
  rpm: number,
  metric: "dynVisc" | "kinVisc" | "torque" | "deviation",
  sg: number | null,
  baselineScan?: ViscoQcScan | null
): number | null {
  const pt = scan.points?.find((p) => p.rpm === rpm);
  if (!pt) return null;
  if (metric === "torque") return pt.torquePct ?? null;
  if (metric === "kinVisc") {
    const rho =
      sg && sg > 0
        ? sg
        : scan.sampleDensityGcm3 && scan.sampleDensityGcm3 > 0
        ? scan.sampleDensityGcm3
        : null;
    if (!rho || pt.viscMpas == null) return null;
    return Number((pt.viscMpas / rho).toFixed(1));
  }
  if (metric === "deviation") {
    const basePt = baselineScan?.points?.find((p) => p.rpm === rpm);
    if (pt.viscMpas == null || !basePt?.viscMpas || basePt.viscMpas <= 0) return null;
    return Number((((pt.viscMpas - basePt.viscMpas) / basePt.viscMpas) * 100).toFixed(1));
  }
  return pt.viscMpas ?? null;
}

export default function RawMaterialViscoComparePanel({
  items,
  experiments: experimentsProp,
  focusMaterialId,
}: RawMaterialViscoComparePanelProps) {
  const [groupFilter, setGroupFilter] = useState<"ALL" | "CLAYS" | "EXTENDERS" | "PASTES">("ALL");
  const [metric, setMetric] = useState<"dynVisc" | "kinVisc" | "torque" | "deviation">("dynVisc");
  const [scaleMode, setScaleMode] = useState<"linear" | "log">("log");
  const [selectedTemps, setSelectedTemps] = useState<TempViewSelection[]>(["AS_IS"]);
  const [tempDraft, setTempDraft] = useState<string>("");
  const [showAllValues, setShowAllValues] = useState<boolean>(false);
  const [hoverRpm, setHoverRpm] = useState<number | null>(null);
  const [helpTopic, setHelpTopic] = useState<RheologyHelpTopic | null>(null);

  const focusedCategory = useMemo(() => {
    if (!focusMaterialId) return null;
    return items.find((m) => (m._id || m.slug) === focusMaterialId)?.category ?? null;
  }, [items, focusMaterialId]);

  const [bandProfile, setBandProfile] = useState<ShearBandProfileId>(() =>
    focusedCategory === "Extender" ? "extender40" : "off"
  );

  useEffect(() => {
    setBandProfile(focusedCategory === "Extender" ? "extender40" : "off");
  }, [focusMaterialId, focusedCategory]);

  const [fetchedExperiments, setFetchedExperiments] = useState<ExperimentRecord[]>([]);
  const [fetchedCommercials, setFetchedCommercials] = useState<CommercialColorantRecord[]>([]);
  const [pinnedOverlays, setPinnedOverlays] = useState<string[]>([]);
  const [overlaySelect, setOverlaySelect] = useState<string>("");

  useEffect(() => {
    setPinnedOverlays([]);
    setOverlaySelect("");
  }, [focusMaterialId]);

  useEffect(() => {
    if (experimentsProp) return;
    let cancelled = false;
    fetch("/api/experiments", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.items)) {
          setFetchedExperiments(data.items);
        }
      })
      .catch(() => undefined);
    fetch("/api/commercial-colorants", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.items)) {
          setFetchedCommercials(data.items);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [experimentsProp]);

  const allExperiments = experimentsProp ?? fetchedExperiments;

  const activeBandSpec = useMemo(
    () => resolveShearBandSpec(bandProfile, allExperiments, fetchedCommercials),
    [bandProfile, allExperiments, fetchedCommercials]
  );

  const marketScanCount = useMemo(
    () => resolveShearBandSpec("marketLive", allExperiments, fetchedCommercials)?.marketScanCount ?? 0,
    [allExperiments, fetchedCommercials]
  );

  const availableOverlayOptions = useMemo(() => {
    const rmOpts = items
      .filter((item) => {
        const matKey = item._id || item.slug;
        if (focusMaterialId && (matKey === focusMaterialId || item.slug === focusMaterialId)) {
          return false;
        }
        return collectRawMaterialBatchScans(item).length > 0;
      })
      .map((item) => {
        const key = `rm:${item._id || item.slug}`;
        const scanCount = collectRawMaterialBatchScans(item).length;
        return {
          key,
          label: `[Raw Material] ${item.code} — ${item.name} (${scanCount} ${scanCount === 1 ? "scan" : "scans"})`,
        };
      });

    const commOpts = fetchedCommercials
      .filter((cc) => cc.viscoScans?.some((s) => s.points?.some((p) => p.viscMpas != null)))
      .map((cc) => ({
        key: `mkt:${cc._id || cc.slug}`,
        label: `[Market POS] ${cc.brand} ${cc.code} (${cc.pigmentIndex || cc.colorFamily}) · ${cc.viscoScans.length} scans`,
      }));

    const expOpts = allExperiments
      .filter((rec) => collectExperimentBatchScans(rec, "all").length > 0)
      .map((rec) => {
        const key = `exp:${rec.batchCode}`;
        const scanCount = collectExperimentBatchScans(rec, "all").length;
        const prefix = rec.targetScope === "commercial-benchmark" ? "[Market Ref]" : "[Lab Exp]";
        return {
          key,
          label: `${prefix} ${rec.batchCode} — ${rec.title} (${scanCount} ${scanCount === 1 ? "scan" : "scans"})`,
        };
      });

    return {
      rmOpts: rmOpts.filter((o) => !pinnedOverlays.includes(o.key)),
      commOpts: commOpts.filter((o) => !pinnedOverlays.includes(o.key)),
      expOpts: expOpts.filter((o) => !pinnedOverlays.includes(o.key)),
    };
  }, [items, allExperiments, fetchedCommercials, focusMaterialId, pinnedOverlays]);

  // Build curves grouped by unique Batch # / Active Lot, expanded across all selected temperatures
  const allCurves = useMemo<CurveEntry[]>(() => {
    const entries: CurveEntry[] = [];
    let batchIdx = 0;

    const pushRawMaterial = (item: RawMaterialRecord, overlayKey?: string) => {
      const matKey = item._id || item.slug;
      const rawScans = collectRawMaterialBatchScans(item);
      if (rawScans.length === 0) return;

      const sg = item.measuredSg ?? item.incomingViscoQc?.sampleDensityGcm3 ?? null;

      // Sub-group scans by unique Batch # / Active Lot / Drum # so distinct batches get their own batch button & color
      const scansByBatch = new Map<string, { resolvedBatchNo: string; list: typeof rawScans }>();
      rawScans.forEach((entry) => {
        const sc = entry.scan;
        const resolvedBatchNo =
          sc.batchNo ||
          (sc.extraFields?.["BatchNo"] && !sc.extraFields["BatchNo"].startsWith("---")
            ? sc.extraFields["BatchNo"]
            : "") ||
          item.lotNumber ||
          item.code;
        const bKey = `${overlayKey ? `${overlayKey}::` : ""}${matKey}::batch:${resolvedBatchNo}`;
        const bucket = scansByBatch.get(bKey);
        if (bucket) {
          bucket.list.push(entry);
        } else {
          scansByBatch.set(bKey, { resolvedBatchNo, list: [entry] });
        }
      });

      scansByBatch.forEach(({ resolvedBatchNo, list }, batchKey) => {
        const family = BATCH_HUE_FAMILIES[batchIdx++ % BATCH_HUE_FAMILIES.length];
        const expandedItems: Array<{
          entry: (typeof rawScans)[number];
          exp: ReturnType<typeof expandScanForSelectedTemps>[number];
          rIdx: number;
        }> = [];
        list.forEach((entry, rIdx) => {
          expandScanForSelectedTemps(entry.scan, selectedTemps, item.thermalProfile).forEach((exp) => {
            expandedItems.push({ entry, exp, rIdx });
          });
        });

        expandedItems.forEach(({ entry, exp }, variantIdx) => {
          const sc = exp.scan;
          const dateTag = formatCompactScanDate(sc.capturedAt, item.receivedDate, sc.measuredAt || "Current");
          const timeTag = formatCompactScanTime(sc.capturedAt);
          const conditionTag = extractScanConditionTag(sc);
          const shade = getBatchGradientShade(family, variantIdx, expandedItems.length);
          const stageHint = sc.sampleUid ? `UID ${sc.sampleUid}` : entry.isHistorical ? `Day` : null;
          const tSuffix = exp.tempSel === "AS_IS" ? "asis" : `${exp.tempSel}c`;

          entries.push({
            id: `${batchKey}::${entry.keySuffix}::${tSuffix}`,
            batchKey,
            materialId: overlayKey || matKey,
            overlayKey,
            batchTitle: resolvedBatchNo && resolvedBatchNo !== item.code
              ? `${item.code} · Batch ${resolvedBatchNo}`
              : item.code,
            code: item.code,
            lotNumber: resolvedBatchNo,
            category: item.category,
            dateTag,
            timeTag,
            conditionTag,
            label: exp.isProjected
              ? `${resolvedBatchNo || item.code}${conditionTag ? ` · ${conditionTag}` : ""} · ${exp.targetTempC}°C (${exp.mode === "calibrated" ? "Cal" : "Est"})`
              : `${item.code} (${dateTag}${conditionTag ? ` · ${conditionTag}` : ""}${stageHint ? ` · ${stageHint}` : ""} · ${exp.tempTagShort})`,
            subLabel: exp.isProjected
              ? `${resolvedBatchNo || item.code}${conditionTag ? ` · ${conditionTag}` : ""} · @${exp.targetTempC}°C (${exp.mode === "calibrated" ? "Calibrated" : "Est."} from ${exp.measuredTempC}°C)`
              : `${conditionTag ? `${conditionTag} · ` : ""}${sc.sampleName ? `"${sc.sampleName}" · ` : ""}${sc.spindle} · ${exp.tempTagShort}${resolvedBatchNo ? ` · Batch ${resolvedBatchNo}` : ""} · ${sc.capturedAt || sc.measuredAt || dateTag}`,
            isHistorical: entry.isHistorical,
            isProjectedTemp: exp.isProjected,
            tempTagShort: exp.tempTagShort,
            isOverlay: Boolean(overlayKey),
            scan: sc,
            measuredTempC: exp.measuredTempC,
            thermalMode: exp.mode,
            measuredSg: item.measuredSg ?? sc.sampleDensityGcm3 ?? sg,
            color: shade.shadeColor,
            baseColor: shade.baseColor,
            lightShade: shade.lightShade,
            darkShade: shade.darkShade,
            strokeWidth: !entry.isHistorical && !exp.isProjected ? 2.6 : shade.strokeWidth,
            family,
            sortMs: extractScanSortMs(sc, item.receivedDate, entry.order),
          });
        });
      });
    };

    // 1. Primary Raw Material(s)
    const primaryMatIds = new Set<string>();
    items.forEach((item) => {
      const matKey = item._id || item.slug;
      if (focusMaterialId) {
        if (matKey !== focusMaterialId && item.slug !== focusMaterialId) return;
      } else {
        if (groupFilter === "CLAYS" && item.category !== "Rheology Clay") return;
        if (groupFilter === "EXTENDERS" && item.category !== "Extender") return;
        if (groupFilter === "PASTES" && item.category !== "Pidifine Paste") return;
      }
      primaryMatIds.add(matKey);
      pushRawMaterial(item);
    });

    // 2. Temporarily Pinned Overlays (Other Raw Materials OR Finished Lab Experiments)
    pinnedOverlays.forEach((ovKey) => {
      if (ovKey.startsWith("rm:")) {
        const targetId = ovKey.slice(3);
        const found = items.find((m) => (m._id || m.slug) === targetId);
        if (found && !primaryMatIds.has(found._id || found.slug)) {
          pushRawMaterial(found, ovKey);
        }
      } else if (ovKey.startsWith("exp:")) {
        const batchCode = ovKey.slice(4);
        const rec = allExperiments.find((e) => e.batchCode === batchCode);
        if (!rec) return;
        const expScans = collectExperimentBatchScans(rec, "all");
        if (expScans.length === 0) return;

        const isCommercial = rec.targetScope === "commercial-benchmark";
        const family = isCommercial
          ? COMMERCIAL_HUE_FAMILY
          : BATCH_HUE_FAMILIES[batchIdx++ % BATCH_HUE_FAMILIES.length];
        const expSg = rec.outputs?.measuredSg ?? rec.expandedWeights?.theoreticalSg ?? null;
        const bKey = `${ovKey}::batch:${rec.batchCode}`;

        const expandedItems: Array<{
          entry: (typeof expScans)[number];
          exp: ReturnType<typeof expandScanForSelectedTemps>[number];
        }> = [];
        expScans.forEach((entry) => {
          expandScanForSelectedTemps(entry.scan, selectedTemps).forEach((exp) => {
            expandedItems.push({ entry, exp });
          });
        });

        expandedItems.forEach(({ entry, exp }, variantIdx) => {
          const sc = exp.scan;
          const dateTag = formatCompactScanDate(entry.rawDate, rec.experimentDate, entry.stageTag);
          const timeTag = formatCompactScanTime(entry.rawDate);
          const shade = getBatchGradientShade(family, variantIdx, expandedItems.length);
          const resolvedBatchNo =
            sc.batchNo ||
            (sc.extraFields?.["BatchNo"] && !sc.extraFields["BatchNo"].startsWith("---")
              ? sc.extraFields["BatchNo"]
              : "") ||
            rec.batchCode;
          const tSuffix = exp.tempSel === "AS_IS" ? "asis" : `${exp.tempSel}c`;

          entries.push({
            id: `${bKey}::${entry.keySuffix}::${tSuffix}`,
            batchKey: bKey,
            materialId: ovKey,
            overlayKey: ovKey,
            batchTitle: `${rec.batchCode} (${rec.pasteCode})`,
            code: rec.batchCode,
            lotNumber: resolvedBatchNo,
            category: isCommercial ? "Commercial Ref" : "Lab Experiment",
            dateTag,
            timeTag,
            conditionTag: entry.stageTag || null,
            label: exp.isProjected
              ? `${rec.batchCode} · ${exp.targetTempC}°C (${exp.mode === "calibrated" ? "Cal" : "Est"})`
              : `${rec.batchCode} (${dateTag} · ${entry.stageTag} · ${exp.tempTagShort})`,
            subLabel: exp.isProjected
              ? `${rec.batchCode} · @${exp.targetTempC}°C (Est. from ${exp.measuredTempC}°C)`
              : `${sc.spindle} · ${exp.tempTagShort} · ${entry.stageTag} · ${sc.capturedAt || rec.experimentDate}`,
            isHistorical: entry.isHistorical,
            isProjectedTemp: exp.isProjected,
            tempTagShort: exp.tempTagShort,
            isOverlay: true,
            scan: sc,
            measuredTempC: exp.measuredTempC,
            thermalMode: exp.mode,
            measuredSg: sc.sampleDensityGcm3 ?? expSg,
            color: shade.shadeColor,
            baseColor: shade.baseColor,
            lightShade: shade.lightShade,
            darkShade: shade.darkShade,
            strokeWidth: !entry.isHistorical && !exp.isProjected ? 2.6 : shade.strokeWidth,
            family,
            sortMs: extractScanSortMs(sc, entry.rawDate, entry.order),
          });
        });
      } else if (ovKey.startsWith("mkt:")) {
        const mktKey = ovKey.slice(4);
        const cc = fetchedCommercials.find((c) => (c._id || c.slug) === mktKey);
        if (!cc) return;
        const mScans = (cc.viscoScans || []).filter((s) =>
          s.points?.some((p) => p.viscMpas != null)
        );
        if (mScans.length === 0) return;

        const family = COMMERCIAL_HUE_FAMILY;
        const bKey = `${ovKey}::batch:${cc.batchNumber || cc.code}`;
        const expandedItems: Array<{ sc: ViscoQcScan; sIdx: number; exp: ReturnType<typeof expandScanForSelectedTemps>[number] }> = [];
        mScans.forEach((sc, sIdx) => {
          expandScanForSelectedTemps(sc, selectedTemps, cc.thermalProfile).forEach((exp) => {
            expandedItems.push({ sc, sIdx, exp });
          });
        });

        expandedItems.forEach(({ sc, sIdx, exp }, variantIdx) => {
          const outSc = exp.scan;
          const dateTag = formatCompactScanDate(outSc.capturedAt, cc.acquiredDate, outSc.measuredAt || `Scan ${sIdx + 1}`);
          const timeTag = formatCompactScanTime(outSc.capturedAt);
          const shade = getBatchGradientShade(family, variantIdx, expandedItems.length);
          const resolvedBatchNo = outSc.batchNo || cc.batchNumber || cc.code;
          const tSuffix = exp.tempSel === "AS_IS" ? "asis" : `${exp.tempSel}c`;

          entries.push({
            id: `${bKey}::s${sIdx}::${tSuffix}`,
            batchKey: bKey,
            materialId: ovKey,
            overlayKey: ovKey,
            batchTitle: `${cc.brand} ${cc.code}`,
            code: cc.code,
            lotNumber: resolvedBatchNo,
            category: "Commercial POS",
            dateTag,
            timeTag,
            conditionTag: extractScanConditionTag(outSc),
            label: exp.isProjected
              ? `${resolvedBatchNo} · ${exp.targetTempC}°C (${exp.mode === "calibrated" ? "Cal" : "Est"})`
              : `${cc.code} (${dateTag} · ${exp.tempTagShort})`,
            subLabel: `${cc.brand} ${cc.productName} · ${outSc.spindle} · ${exp.tempTagShort}`,
            isHistorical: sIdx < mScans.length - 1,
            isProjectedTemp: exp.isProjected,
            tempTagShort: exp.tempTagShort,
            isOverlay: true,
            scan: outSc,
            measuredTempC: exp.measuredTempC,
            thermalMode: exp.mode,
            measuredSg: cc.measuredSg ?? outSc.sampleDensityGcm3 ?? null,
            color: shade.shadeColor,
            baseColor: shade.baseColor,
            lightShade: shade.lightShade,
            darkShade: shade.darkShade,
            strokeWidth: !exp.isProjected && sIdx === mScans.length - 1 ? 2.6 : shade.strokeWidth,
            family,
            sortMs: extractScanSortMs(outSc, cc.acquiredDate, sIdx),
          });
        });
      }
    });

    return entries;
  }, [items, allExperiments, fetchedCommercials, groupFilter, focusMaterialId, pinnedOverlays, selectedTemps]);

  const uniqueBatchButtons = useMemo(() => {
    const map = new Map<
      string,
      {
        batchKey: string;
        overlayKey?: string;
        code: string;
        lotNumber: string;
        batchTitle: string;
        baseColor: string;
        lightShade: string;
        darkShade: string;
        count: number;
      }
    >();
    allCurves.forEach((c) => {
      const existing = map.get(c.batchKey);
      if (!existing) {
        map.set(c.batchKey, {
          batchKey: c.batchKey,
          overlayKey: c.overlayKey,
          code: c.code,
          lotNumber: c.lotNumber,
          batchTitle: c.batchTitle,
          baseColor: c.baseColor,
          lightShade: c.lightShade,
          darkShade: c.darkShade,
          count: 1,
        });
      } else {
        existing.count += 1;
      }
    });
    return Array.from(map.values());
  }, [allCurves]);

  const [selectedBatchKeys, setSelectedBatchKeys] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [baselineId, setBaselineId] = useState<string>("");

  useEffect(() => {
    setSelectedBatchKeys((prev) => {
      const valid = prev.filter((bk) => uniqueBatchButtons.some((u) => u.batchKey === bk));
      const newOverlays = uniqueBatchButtons.filter((u) => u.overlayKey).map((u) => u.batchKey);
      if (focusMaterialId) {
        return uniqueBatchButtons.map((u) => u.batchKey);
      }
      if (valid.length > 0) {
        return Array.from(new Set([...valid, ...newOverlays]));
      }
      return uniqueBatchButtons.slice(0, 6).map((u) => u.batchKey);
    });
  }, [uniqueBatchButtons, focusMaterialId]);

  useEffect(() => {
    setSelectedIds(
      allCurves.filter((c) => selectedBatchKeys.includes(c.batchKey)).map((c) => c.id)
    );
    setBaselineId((prev) => {
      if (prev && allCurves.some((c) => c.id === prev)) return prev;
      const firstAsIs = allCurves.find((c) => !c.isProjectedTemp);
      return firstAsIs?.id || allCurves[0]?.id || "";
    });
  }, [allCurves, selectedBatchKeys]);

  const activeCurves = useMemo(
    () => allCurves.filter((c) => selectedIds.includes(c.id)),
    [allCurves, selectedIds]
  );

  const baselineCurve = useMemo(
    () => allCurves.find((c) => c.id === baselineId) || activeCurves[0] || null,
    [allCurves, baselineId, activeCurves]
  );

  const toggleBatchButton = (batchKey: string) => {
    setSelectedBatchKeys((prev) =>
      prev.includes(batchKey)
        ? prev.length > 1
          ? prev.filter((k) => k !== batchKey)
          : prev
        : [...prev, batchKey]
    );
  };

  const toggleCurve = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const addOverlay = () => {
    if (!overlaySelect || pinnedOverlays.includes(overlaySelect)) return;
    setPinnedOverlays((prev) => [...prev, overlaySelect]);
    setOverlaySelect("");
  };

  const removeOverlay = (ovKey: string) => {
    setPinnedOverlays((prev) => prev.filter((k) => k !== ovKey));
  };

  if (allCurves.length === 0) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 text-xs text-slate-600">
        No ViscoQC 300 curves recorded yet. Pull or enter ViscoQC data to plot curves with reading dates and gradient
        day tracking.
      </div>
    );
  }

  // SVG Geometry with extra wide right margin so full Date + Spindle + Temp + Batch # + Time fits cleanly
  const W = 1080;
  const H = 335;
  const PAD_L = 66;
  const PAD_R = 355;
  const PAD_T = 24;
  const PAD_B = 40;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const effectiveScale = metric === "deviation" || metric === "torque" ? "linear" : scaleMode;

  const allVals: number[] = [];
  activeCurves.forEach((c) => {
    RPMS.forEach((rpm) => {
      const v = getScanValue(c.scan, rpm, metric, c.measuredSg, baselineCurve?.scan);
      if (v != null && Number.isFinite(v)) allVals.push(v);
    });
  });

  const rawMax = allVals.length ? Math.max(...allVals) : 5000;
  const rawMin = allVals.length ? Math.min(...allVals) : 0;

  let minY = 0;
  let maxY = 5000;
  if (metric === "deviation") {
    const absMax = Math.max(15, Math.ceil(Math.max(Math.abs(rawMax), Math.abs(rawMin), 20) / 10) * 10);
    minY = -absMax;
    maxY = absMax;
  } else if (metric === "torque") {
    minY = 0;
    maxY = 100;
  } else if (effectiveScale === "log") {
    const positives = allVals.filter((v) => v > 0);
    const pMin = positives.length ? Math.min(...positives) : 100;
    const pMax = positives.length ? Math.max(...positives) : 35000;
    minY = Math.max(10, Math.floor(pMin * 0.7));
    maxY = Math.ceil((pMax * 1.15) / 500) * 500;
  } else {
    minY = 0;
    maxY = Math.max(500, Math.ceil((rawMax * 1.12) / 500) * 500);
  }

  const xPos = (idx: number) => PAD_L + (idx / (RPMS.length - 1)) * plotW;

  const yPos = (val: number) => {
    if (effectiveScale === "log") {
      const lo = Math.log10(Math.max(10, minY));
      const hi = Math.log10(Math.max(minY + 10, maxY));
      const clamped = Math.max(minY, Math.min(maxY, val));
      const frac = (Math.log10(clamped) - lo) / (hi - lo);
      return PAD_T + plotH - frac * plotH;
    }
    const span = Math.max(1e-6, maxY - minY);
    const frac = Math.max(0, Math.min(1, (val - minY) / span));
    return PAD_T + plotH - frac * plotH;
  };

  const yTicks =
    metric === "deviation"
      ? [minY, Math.round(minY / 2), -10, 0, 10, Math.round(maxY / 2), maxY].filter(
          (v, i, arr) => arr.indexOf(v) === i && v >= minY && v <= maxY
        )
      : metric === "torque"
      ? [0, 15, 25, 50, 75, 90, 100]
      : effectiveScale === "log"
      ? [50, 100, 250, 500, 1000, 2500, 5000, 10000, 20000, 40000].filter(
          (t) => t >= minY && t <= maxY
        )
      : [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round((f * maxY) / 100) * 100);

  const unitSuffix =
    metric === "deviation"
      ? "%"
      : metric === "torque"
      ? "%"
      : metric === "kinVisc"
      ? " mm²/s"
      : " mPa·s";

  const hasAnyOverlayOption =
    availableOverlayOptions.rmOpts.length > 0 ||
    availableOverlayOptions.commOpts.length > 0 ||
    availableOverlayOptions.expOpts.length > 0;

  return (
    <div className="bg-white border border-indigo-200 rounded-xl shadow-xs overflow-hidden text-xs">
      {/* Toolbar */}
      <div className="px-4 py-2.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold">
          <BarChart3 className="w-4 h-4 text-indigo-300" />
          <span>
            {focusMaterialId && allCurves[0]
              ? `${allCurves[0].code} — Viscosity Curve & Multi-Day Gradient Deviation (10 → 100 rpm)`
              : "Raw Materials Viscosity & Multi-Day Gradient Comparator (1 Batch = 1 Color Family)"}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-800 text-[10px] font-mono">
            {activeCurves.length} / {allCurves.length} {allCurves.length === 1 ? "reading" : "readings"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {!focusMaterialId && (
            <div className="inline-flex rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900">
              {(
                [
                  { k: "ALL", label: "All" },
                  { k: "CLAYS", label: "Clays / WBS" },
                  { k: "EXTENDERS", label: "Extenders" },
                  { k: "PASTES", label: "Pastes" },
                ] as const
              ).map((g) => (
                <button
                  key={g.k}
                  type="button"
                  onClick={() => setGroupFilter(g.k)}
                  className={`px-2 py-0.5 font-semibold cursor-pointer ${
                    groupFilter === g.k ? "bg-teal-500 text-slate-950" : "text-indigo-200 hover:bg-indigo-800"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}

          <div className="inline-flex rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900">
            {(
              [
                { k: "dynVisc", label: "mPa·s" },
                { k: "kinVisc", label: "Kin. mm²/s" },
                { k: "torque", label: "Torque %" },
                { k: "deviation", label: "Δ% Drift" },
              ] as const
            ).map((m) => (
              <button
                key={m.k}
                type="button"
                onClick={() => setMetric(m.k)}
                className={`px-2 py-0.5 font-semibold cursor-pointer ${
                  metric === m.k ? "bg-emerald-500 text-slate-950" : "text-indigo-200 hover:bg-indigo-800"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {(metric === "dynVisc" || metric === "kinVisc") && (
            <div className="inline-flex rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900">
              {(["log", "linear"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScaleMode(s)}
                  className={`px-2 py-0.5 font-semibold cursor-pointer ${
                    scaleMode === s ? "bg-white text-indigo-950" : "text-indigo-200 hover:bg-indigo-800"
                  }`}
                >
                  {s === "log" ? "Log" : "Linear"}
                </button>
              ))}
            </div>
          )}

          <div
            className="inline-flex flex-wrap items-center rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900"
            title="Multi-select any combination of As-Is + 15–50 °C temperatures simultaneously"
          >
            <button
              type="button"
              onClick={() => setSelectedTemps((prev) => toggleTempViewSelection(prev, "AS_IS"))}
              className={`px-1.5 py-0.5 font-semibold cursor-pointer ${
                selectedTemps.includes("AS_IS")
                  ? "bg-sky-400 text-slate-950"
                  : "text-indigo-200 hover:bg-indigo-800"
              }`}
            >
              As-Is
            </button>
            {STANDARD_TEMP_PRESETS.map((t) => {
              const active = selectedTemps.includes(t);
              const isHot = t > 35;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTemps((prev) => toggleTempViewSelection(prev, t))}
                  title={isHot ? `Toggle ${t} °C Summer Thinning Floor` : `Toggle ${t} °C Safe Core`}
                  className={`px-1.5 py-0.5 font-semibold cursor-pointer border-l border-indigo-800 ${
                    active
                      ? isHot
                        ? "bg-amber-400 text-slate-950"
                        : "bg-sky-400 text-slate-950"
                      : isHot
                      ? "text-amber-200 hover:bg-indigo-800"
                      : "text-indigo-200 hover:bg-indigo-800"
                  }`}
                >
                  {t}°C
                </button>
              );
            })}
            {selectedTemps
              .filter(
                (t): t is number =>
                  typeof t === "number" &&
                  !(STANDARD_TEMP_PRESETS as readonly number[]).includes(t)
              )
              .map((customT) => (
                <button
                  key={`custom-${customT}`}
                  type="button"
                  onClick={() => setSelectedTemps((prev) => toggleTempViewSelection(prev, customT))}
                  title="Remove custom temperature"
                  className={`px-1.5 py-0.5 font-semibold cursor-pointer border-l border-indigo-800 inline-flex items-center gap-0.5 ${
                    customT > 35 ? "bg-amber-400 text-slate-950" : "bg-sky-400 text-slate-950"
                  }`}
                >
                  {customT}°C <X className="w-2.5 h-2.5" />
                </button>
              ))}
            <input
              type="number"
              min={15}
              max={50}
              step={1}
              value={tempDraft}
              placeholder="+°C"
              aria-label="Add custom temperature (15 to 50 °C)"
              onChange={(e) => setTempDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const res = addCustomTempSelection(selectedTemps, tempDraft);
                  if (res.clamped != null) {
                    setSelectedTemps(res.next);
                    setTempDraft("");
                  }
                }
              }}
              className="w-11 px-1 py-0.5 bg-indigo-950 text-white placeholder:text-indigo-400 font-mono text-[10.5px] text-center border-l border-indigo-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const res = addCustomTempSelection(selectedTemps, tempDraft);
                if (res.clamped != null) {
                  setSelectedTemps(res.next);
                  setTempDraft("");
                }
              }}
              disabled={!tempDraft.trim()}
              className="px-1.5 py-0.5 bg-indigo-800 hover:bg-indigo-700 text-white font-bold cursor-pointer disabled:opacity-40 border-l border-indigo-700"
            >
              +Add
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAllValues((v) => !v)}
            title="Show or hide numeric values directly on all 10 → 100 rpm plotted points"
            className={`px-2 py-0.5 rounded-lg border font-semibold cursor-pointer ${
              showAllValues
                ? "bg-amber-400 border-amber-300 text-slate-950"
                : "bg-indigo-900 border-indigo-700 text-indigo-200 hover:bg-indigo-800"
            }`}
          >
            {showAllValues ? "✓ Values On" : "Show Values"}
          </button>

          {metric === "dynVisc" && (
            <ShearBandSelector
              value={bandProfile}
              onChange={setBandProfile}
              marketScanCount={marketScanCount}
            />
          )}
        </div>
      </div>

      {metric === "dynVisc" && <ShearBandInfoBanner spec={activeBandSpec} />}

      {selectedTemps.some((t) => t !== "AS_IS") &&
        (() => {
          const numericTemps = selectedTemps.filter((t): t is number => typeof t === "number");
          const hasHot = numericTemps.some((t) => t > 35);
          const hasSafe = numericTemps.some((t) => t <= 35);
          const hotNote = getThermalSafetyZone(Math.max(...numericTemps));
          const safeNote = getThermalSafetyZone(numericTemps.find((t) => t <= 35) ?? 25);
          return (
            <div
              className={`px-4 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-[11px] ${
                hasHot
                  ? "bg-amber-50 border-amber-200 text-amber-950"
                  : "bg-sky-50 border-sky-200 text-sky-950"
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold mr-1">Active Temp Views ({selectedTemps.length}):</span>
                {selectedTemps.map((t) => {
                  const z = getThermalSafetyZone(t === "AS_IS" ? null : t);
                  return (
                    <span
                      key={t}
                      className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        t === "AS_IS"
                          ? "bg-slate-200 text-slate-900"
                          : z.zone === "hot-extender"
                          ? "bg-amber-200 text-amber-950"
                          : "bg-sky-200 text-sky-950"
                      }`}
                    >
                      {t === "AS_IS" ? "As-Is (Measured)" : z.zone === "hot-extender" ? `⚠️ ${t}°C Hot Floor` : `${t}°C Safe`}
                    </span>
                  );
                })}
              </div>
              <span className="text-[10.5px] opacity-90">
                {hasHot ? hotNote.detail : hasSafe ? safeNote.detail : ""}
              </span>
            </div>
          );
        })()}

      {/* Temporary Overlay Comparison Picker Bar */}
      {(hasAnyOverlayOption || pinnedOverlays.length > 0) && (
        <div className="px-4 py-2 bg-teal-50/70 border-b border-teal-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-teal-950">Compare With Other Raw Material / Experiment:</span>
            <select
              value={overlaySelect}
              onChange={(e) => setOverlaySelect(e.target.value)}
              className="border border-teal-300 rounded-md px-2 py-1 bg-white text-slate-900 font-medium max-w-md"
            >
              <option value="">-- Select material or finished lab experiment to overlay --</option>
              {availableOverlayOptions.rmOpts.length > 0 && (
                <optgroup label="Other Raw Materials & Pre-Gels">
                  {availableOverlayOptions.rmOpts.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              )}
              {availableOverlayOptions.commOpts.length > 0 && (
                <optgroup label="Commercial POS Market Colorants">
                  {availableOverlayOptions.commOpts.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              )}
              {availableOverlayOptions.expOpts.length > 0 && (
                <optgroup label="Finished Lab Experiments & Commercial Refs">
                  {availableOverlayOptions.expOpts.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <button
              type="button"
              onClick={addOverlay}
              disabled={!overlaySelect}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" /> Add to Graph
            </button>
          </div>

          {pinnedOverlays.length > 0 && (
            <button
              type="button"
              onClick={() => setPinnedOverlays([])}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-100 hover:bg-rose-200 text-rose-900 font-bold cursor-pointer"
            >
              <X className="w-3 h-3" /> Clear All Overlays ({pinnedOverlays.length})
            </button>
          )}
        </div>
      )}

      {/* Batch Toggle Buttons + Curve Readings Selector + Baseline Dropdown */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 space-y-2">
        {uniqueBatchButtons.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pb-1.5 border-b border-slate-200/80">
            <span className="text-[10px] font-bold uppercase text-slate-500 mr-1">
              Batches (Batch # / Active Lot — Toggle On/Off):
            </span>
            {uniqueBatchButtons.map((b) => {
              const active = selectedBatchKeys.includes(b.batchKey);
              return (
                <span key={b.batchKey} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => toggleBatchButton(b.batchKey)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold cursor-pointer transition ${
                      active
                        ? "bg-white text-slate-900 shadow-xs"
                        : "bg-slate-100 text-slate-400 border-slate-200 opacity-70 hover:opacity-100"
                    }`}
                    style={active ? { borderColor: b.baseColor } : undefined}
                  >
                    <span
                      className="w-5 h-2 rounded-full shrink-0"
                      style={{
                        background: `linear-gradient(to right, ${b.lightShade}, ${b.darkShade})`,
                      }}
                    />
                    <span className="font-mono">
                      Batch {b.lotNumber || b.batchTitle}
                    </span>
                    <span className="font-normal text-[10px] text-slate-500">
                      ({b.code} · {b.count} {b.count === 1 ? "line" : "lines"})
                    </span>
                    {active && <Check className="w-3 h-3 text-emerald-700" />}
                  </button>
                  {b.overlayKey && (
                    <button
                      type="button"
                      onClick={() => removeOverlay(b.overlayKey!)}
                      title={`Remove ${b.batchTitle} overlay`}
                      className="ml-0.5 p-0.5 rounded-full hover:bg-rose-100 text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase text-slate-500 mr-1">
              Plotted Lines ({selectedTemps.length} temp{selectedTemps.length > 1 ? "s" : ""}):
            </span>
            {allCurves
              .filter((c) => selectedBatchKeys.includes(c.batchKey))
              .map((c) => {
                const active = selectedIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCurve(c.id)}
                    title={c.subLabel}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border cursor-pointer transition ${
                      active
                        ? "bg-white text-slate-900 shadow-xs"
                        : "bg-slate-100 text-slate-400 border-slate-200 opacity-70 hover:opacity-100"
                    }`}
                    style={active ? { borderColor: c.color } : undefined}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: c.color }}
                    />
                    <span>{c.label}</span>
                    {active && <Check className="w-3 h-3 text-emerald-700" />}
                  </button>
                );
              })}
          </div>

          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
            <span>Baseline (0% Ref):</span>
            <select
              value={baselineCurve?.id || ""}
              onChange={(e) => setBaselineId(e.target.value)}
              className="border border-slate-300 rounded-md px-2 py-1 bg-white font-semibold"
            >
              {allCurves.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} · {c.scan.spindle}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Multi-Line SVG Plot */}
      <div className="p-3 bg-white overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[760px] h-auto select-none">
          {metric === "deviation" && (
            <rect
              x={PAD_L}
              y={yPos(10)}
              width={plotW}
              height={Math.max(0, yPos(-10) - yPos(10))}
              fill="#10b981"
              fillOpacity={0.1}
            />
          )}

          {metric === "torque" && (
            <rect
              x={PAD_L}
              y={yPos(88)}
              width={plotW}
              height={Math.max(0, yPos(15) - yPos(88))}
              fill="#10b981"
              fillOpacity={0.09}
            />
          )}

          {metric === "dynVisc" && activeBandSpec && (
            <ShearBandSvgBoxes
              spec={activeBandSpec}
              xPos={xPos}
              yPos={yPos}
              PAD_T={PAD_T}
              plotH={plotH}
            />
          )}

          {yTicks.map((tick) => {
            const y = yPos(tick);
            const isZero = metric === "deviation" && tick === 0;
            return (
              <g key={tick}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={PAD_L + plotW}
                  y2={y}
                  stroke={isZero ? "#0f172a" : "#e2e8f0"}
                  strokeWidth={isZero ? 1.5 : 1}
                  strokeDasharray={isZero ? "4 3" : undefined}
                />
                <text
                  x={PAD_L - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fontFamily="monospace"
                  fill={isZero ? "#0f172a" : "#64748b"}
                  fontWeight={isZero ? "700" : "400"}
                >
                  {metric === "deviation"
                    ? `${tick > 0 ? `+${tick}` : tick}%`
                    : metric === "torque"
                    ? `${tick}%`
                    : tick.toLocaleString()}
                </text>
              </g>
            );
          })}

          {RPMS.map((rpm, idx) => {
            const x = xPos(idx);
            const isHover = hoverRpm === rpm;
            return (
              <g key={rpm}>
                <line
                  x1={x}
                  y1={PAD_T}
                  x2={x}
                  y2={PAD_T + plotH}
                  stroke={isHover ? "#6366f1" : "#f1f5f9"}
                  strokeWidth={isHover ? 1.5 : 1}
                />
                <text
                  x={x}
                  y={H - 14}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="monospace"
                  fontWeight={isHover ? "700" : "600"}
                  fill={isHover ? "#312e81" : "#475569"}
                >
                  {rpm}
                </text>
              </g>
            );
          })}

          <text
            x={PAD_L + plotW / 2}
            y={H - 2}
            textAnchor="middle"
            fontSize="9.5"
            fill="#64748b"
            fontWeight="600"
          >
            ViscoQC 300 Speed (rpm) — Light shade = earlier reading, Dark shade = latest reading in same batch
          </text>

          {/* Plotted Curves + In-Chart Hover Pills + Collision-Free End Labels */}
          {(() => {
            const rawEnds = activeCurves
              .map((c) => {
                const pts: { idx: number; rpm: number; val: number; x: number; y: number }[] = [];
                RPMS.forEach((rpm, idx) => {
                  const v = getScanValue(c.scan, rpm, metric, c.measuredSg, baselineCurve?.scan);
                  if (v != null && (effectiveScale === "linear" || v > 0)) {
                    pts.push({ idx, rpm, val: v, x: xPos(idx), y: yPos(v) });
                  }
                });
                const lastPt = pts[pts.length - 1];
                return { c, pts, lastPt, labelY: lastPt ? lastPt.y : PAD_T };
              })
              .filter((e) => e.pts.length > 0 && e.lastPt);

            const sorted = [...rawEnds].sort((a, b) => a.labelY - b.labelY);
            for (let i = 1; i < sorted.length; i++) {
              const requiredGap = sorted[i - 1].c.isProjectedTemp ? 14 : 23;
              if (sorted[i].labelY - sorted[i - 1].labelY < requiredGap) {
                sorted[i].labelY = sorted[i - 1].labelY + requiredGap;
              }
            }

            return rawEnds.map(({ c, pts, lastPt, labelY }, curveIdx) => {
              const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
              const formattedEnd =
                metric === "deviation"
                  ? `${lastPt.val > 0 ? `+${lastPt.val}` : lastPt.val}%`
                  : metric === "torque"
                  ? `${lastPt.val}%`
                  : `${lastPt.val.toLocaleString()}${unitSuffix}`;

              return (
                <g key={c.id} pointerEvents="none">
                  <path
                    d={pathD}
                    fill="none"
                    stroke={c.color}
                    strokeWidth={c.strokeWidth}
                    strokeDasharray={
                      c.isProjectedTemp ? "4 2" : c.isHistorical ? "5 3" : c.isOverlay ? "7 2" : undefined
                    }
                  />
                  {pts.map((p) => {
                    const isHovPt = hoverRpm === p.rpm;
                    const tqVal = c.scan.points?.find((sp) => sp.rpm === p.rpm)?.torquePct;
                    const compactVal =
                      metric === "deviation"
                        ? `${p.val > 0 ? `+${p.val}` : p.val}%`
                        : metric === "torque"
                        ? `${p.val}%`
                        : p.val.toLocaleString();
                    const badgeText = isHovPt
                      ? metric === "deviation"
                        ? `${p.val > 0 ? `+${p.val}` : p.val}%`
                        : metric === "torque"
                        ? `${p.val}%`
                        : `${p.val.toLocaleString()}${unitSuffix}${tqVal != null ? ` · ${tqVal}%` : ""}`
                      : compactVal;

                    const preferBelow =
                      !isHovPt && rawEnds.length > 1 && curveIdx % 2 === 1 && p.y < PAD_T + plotH - 22;
                    const flipBelow = preferBelow || p.y < PAD_T + 26;
                    const pillH = isHovPt ? 17 : 14;
                    const pillY = flipBelow ? p.y + 7 : p.y - (isHovPt ? 23 : 19);
                    const pillW = isHovPt
                      ? Math.max(76, badgeText.length * 5.6 + 12)
                      : Math.max(28, badgeText.length * 5.1 + 8);
                    const pillX = Math.max(PAD_L + 2, Math.min(PAD_L + plotW - pillW - 2, p.x - pillW / 2));

                    return (
                      <g key={p.rpm}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={isHovPt ? 5.2 : 3.3}
                          fill={c.isHistorical || c.isProjectedTemp ? "#ffffff" : c.color}
                          stroke={c.color}
                          strokeWidth={isHovPt ? 2.2 : 1.6}
                        />
                        {(isHovPt && activeCurves.length === 1) || showAllValues ? (
                          <g>
                            <rect
                              x={pillX}
                              y={pillY}
                              width={pillW}
                              height={pillH}
                              rx={isHovPt ? 4 : 3}
                              fill="#ffffff"
                              fillOpacity={isHovPt ? 1 : 0.92}
                              stroke={c.color}
                              strokeOpacity={isHovPt ? 1 : 0.55}
                              strokeWidth={isHovPt ? 1.3 : 0.9}
                            />
                            <text
                              x={pillX + pillW / 2}
                              y={pillY + (isHovPt ? 11.5 : 10)}
                              textAnchor="middle"
                              fontSize={isHovPt ? "9.2" : "8.2"}
                              fontFamily="monospace"
                              fontWeight="700"
                              fill={c.color}
                            >
                              {badgeText}
                            </text>
                          </g>
                        ) : null}
                      </g>
                    );
                  })}
                  <line
                    x1={lastPt.x + 4}
                    y1={lastPt.y}
                    x2={W - PAD_R + 10}
                    y2={labelY}
                    stroke={c.color}
                    strokeWidth={1}
                    opacity={0.7}
                  />
                  {c.isProjectedTemp ? (
                    <text
                      x={W - PAD_R + 13}
                      y={labelY + 3}
                      fontSize="9.2"
                      fontWeight="700"
                      fill={c.color}
                    >
                      {c.lotNumber || c.code}
                      {c.conditionTag ? ` · ${c.conditionTag}` : ""} · {c.scan.tempC}°C (
                      {c.thermalMode === "calibrated" ? "Cal" : "Est"}) · {formattedEnd}
                    </text>
                  ) : (
                    <text
                      x={W - PAD_R + 13}
                      y={labelY - 1}
                      fontSize="9.5"
                      fontWeight="700"
                      fill={c.color}
                    >
                      <tspan>
                        {c.code} · {c.dateTag}
                        {c.conditionTag ? ` · ${c.conditionTag}` : ""} · {formattedEnd}
                      </tspan>
                      <tspan x={W - PAD_R + 13} dy="11" fontSize="8.5" fontWeight="600" opacity="0.88">
                        Spindle {c.scan.spindle} · {c.tempTagShort}
                        {c.lotNumber ? ` · Batch ${c.lotNumber}` : ""}
                        {c.timeTag ? ` · ${c.timeTag}` : ""}
                      </tspan>
                    </text>
                  )}
                </g>
              );
            });
          })()}

          {/* Single Unified Sorted Tooltip Card (Zero Overlap, Zero Jitter when >= 2 curves active) */}
          {hoverRpm != null && activeCurves.length >= 2 && (() => {
            const hoverIdx = RPMS.indexOf(hoverRpm as (typeof RPMS)[number]);
            if (hoverIdx < 0) return null;
            const hoverX = xPos(hoverIdx);
            const singleBatchShown = new Set(activeCurves.map((c) => c.batchKey)).size === 1;
            const rows = activeCurves
              .map((c) => {
                const val = getScanValue(c.scan, hoverRpm, metric, c.measuredSg, baselineCurve?.scan);
                const tq = c.scan.points?.find((p) => p.rpm === hoverRpm)?.torquePct;
                const dyn = c.scan.points?.find((p) => p.rpm === hoverRpm)?.viscMpas;
                const baseDyn = baselineCurve?.scan.points?.find((p) => p.rpm === hoverRpm)?.viscMpas;
                const pctDiff =
                  dyn != null && baseDyn != null && baseDyn > 0 && baselineCurve?.id !== c.id
                    ? Number((((dyn - baseDyn) / baseDyn) * 100).toFixed(1))
                    : null;
                const rowLabel = singleBatchShown
                  ? c.isProjectedTemp
                    ? `${c.conditionTag ? `${c.conditionTag} · ` : ""}${c.scan.tempC}°C (${c.thermalMode === "calibrated" ? "Cal" : "Est"})`
                    : `${c.conditionTag ? `${c.conditionTag} · ` : ""}${c.scan.tempC ?? 25}°C · ${c.dateTag}`
                  : c.isProjectedTemp
                  ? `${c.lotNumber || c.code}${c.conditionTag ? ` · ${c.conditionTag}` : ""} · ${c.scan.tempC}°C`
                  : `${c.lotNumber || c.code}${c.conditionTag ? ` · ${c.conditionTag}` : ""} · As-Is (${c.scan.tempC ?? 25}°C)`;
                return { c, val, tq, pctDiff, rowLabel };
              })
              .sort((a, b) => (b.val ?? -Infinity) - (a.val ?? -Infinity));

            const uniqueTqs = Array.from(new Set(rows.map((r) => r.tq).filter((x) => x != null)));
            const cardW = singleBatchShown ? 268 : 316;
            const rowH = 15;
            const headerH = 20;
            const cardH = headerH + rows.length * rowH + 6;
            const placeLeft = hoverRpm >= 50;
            const cardX = placeLeft
              ? Math.max(PAD_L + 8, hoverX - cardW - 14)
              : Math.min(PAD_L + plotW - cardW - 8, hoverX + 14);
            const cardY = PAD_T + 6;

            return (
              <g pointerEvents="none">
                <rect
                  x={cardX}
                  y={cardY}
                  width={cardW}
                  height={cardH}
                  rx={7}
                  fill="#ffffff"
                  fillOpacity={0.96}
                  stroke="#6366f1"
                  strokeWidth={1.2}
                />
                <rect
                  x={cardX}
                  y={cardY}
                  width={cardW}
                  height={headerH}
                  rx={7}
                  fill="#eef2ff"
                />
                <text
                  x={cardX + 9}
                  y={cardY + 13}
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="monospace"
                  fill="#312e81"
                >
                  @ {hoverRpm} rpm{uniqueTqs.length === 1 ? ` · Tq ${uniqueTqs[0]}%` : ""}
                </text>
                {rows.map((r, i) => {
                  const ry = cardY + headerH + 12 + i * rowH;
                  const valStr =
                    r.val != null
                      ? metric === "deviation"
                        ? `${r.val > 0 ? `+${r.val}` : r.val}%`
                        : metric === "torque"
                        ? `${r.val}%`
                        : `${r.val.toLocaleString()}${unitSuffix}`
                      : "—";
                  return (
                    <g key={r.c.id}>
                      <circle cx={cardX + 12} cy={ry - 3} r={3.2} fill={r.c.color} />
                      <text x={cardX + 20} y={ry} fontSize="9" fontWeight="600" fill="#1e293b">
                        {r.rowLabel}
                      </text>
                      <text
                        x={cardX + cardW - 8}
                        y={ry}
                        textAnchor="end"
                        fontSize="9.2"
                        fontWeight="700"
                        fontFamily="monospace"
                        fill={r.c.color}
                      >
                        {valStr}
                        {r.pctDiff != null && metric !== "deviation"
                          ? ` (${r.pctDiff > 0 ? `+${r.pctDiff}` : r.pctDiff}%)`
                          : ""}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })()}

          <rect
            x={PAD_L - 18}
            y={PAD_T - 6}
            width={plotW + 36}
            height={plotH + 12}
            fill="transparent"
            className="cursor-crosshair"
            onMouseMove={(e) => {
              const svgEl = e.currentTarget.ownerSVGElement;
              if (!svgEl) return;
              const rect = svgEl.getBoundingClientRect();
              if (!rect.width) return;
              const svgX = ((e.clientX - rect.left) / rect.width) * W;
              const frac = Math.max(0, Math.min(1, (svgX - PAD_L) / Math.max(1, plotW)));
              const idx = Math.min(RPMS.length - 1, Math.max(0, Math.round(frac * (RPMS.length - 1))));
              const nextRpm = RPMS[idx];
              if (hoverRpm !== nextRpm) setHoverRpm(nextRpm);
            }}
            onMouseLeave={() => setHoverRpm(null)}
          />
        </svg>

        <div
          className={`mt-2 px-3 py-2 h-[38px] rounded-lg border flex items-center gap-3 text-[11px] whitespace-nowrap overflow-x-auto transition-colors ${
            hoverRpm != null
              ? "bg-indigo-50 border-indigo-200 text-slate-800"
              : "bg-slate-50 border-slate-200 text-slate-500"
          }`}
        >
          {hoverRpm != null ? (
            <>
              <strong className="font-mono text-indigo-950">@ {hoverRpm} rpm:</strong>
              {activeCurves.map((c) => {
                const v = getScanValue(c.scan, hoverRpm, metric, c.measuredSg, baselineCurve?.scan);
                const dyn = c.scan.points?.find((p) => p.rpm === hoverRpm)?.viscMpas;
                const baseDyn = baselineCurve?.scan.points?.find((p) => p.rpm === hoverRpm)?.viscMpas;
                const pctDiff =
                  dyn != null && baseDyn != null && baseDyn > 0 && baselineCurve?.id !== c.id
                    ? Number((((dyn - baseDyn) / baseDyn) * 100).toFixed(1))
                    : null;
                const singleBatch = uniqueBatchButtons.length === 1;
                const shortName = c.isProjectedTemp
                  ? singleBatch
                    ? `${c.conditionTag ? `${c.conditionTag} ` : ""}${c.scan.tempC}°C:`
                    : `${c.lotNumber || c.code}${c.conditionTag ? ` ${c.conditionTag}` : ""} ${c.scan.tempC}°C:`
                  : singleBatch
                  ? `${c.conditionTag ? `${c.conditionTag} ` : ""}(${c.scan.tempC ?? 25}°C):`
                  : `${c.lotNumber || c.code}${c.conditionTag ? ` ${c.conditionTag}` : ""} (${c.scan.tempC ?? 25}°C):`;
                return (
                  <span key={c.id} className="inline-flex items-center gap-1 font-mono">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="font-semibold text-slate-700">{shortName}</span>
                    <strong className="text-slate-900">
                      {v != null
                        ? metric === "deviation"
                          ? `${v > 0 ? `+${v}` : v}%`
                          : metric === "torque"
                          ? `${v}%`
                          : v.toLocaleString()
                        : "—"}
                    </strong>
                    {pctDiff != null && metric !== "deviation" && (
                      <span
                        className={`text-[10px] font-bold ${
                          Math.abs(pctDiff) <= 10
                            ? "text-emerald-700"
                            : Math.abs(pctDiff) <= 20
                            ? "text-amber-700"
                            : "text-red-700"
                        }`}
                      >
                        ({pctDiff > 0 ? `+${pctDiff}` : pctDiff}%)
                      </span>
                    )}
                  </span>
                );
              })}
            </>
          ) : (
            <span className="font-medium">
              Hover anywhere across 10 → 100 rpm on the graph to inspect readings, torque %, and Δ% drift.
            </span>
          )}
        </div>
      </div>

      {/* Comparison & Deviation Table */}
      <div className="border-t border-slate-200 overflow-x-auto">
        <table className="w-full min-w-[960px] text-[11px]">
          <thead>
            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-semibold text-left">
              <th className="py-2 px-3">Batch / Lot · Reading Date</th>
              <th className="py-2 px-2">Spindle · °C · SG</th>
              <th className="py-2 px-2 text-right">10 rpm</th>
              <th className="py-2 px-2 text-right">30 rpm</th>
              <th className="py-2 px-2 text-right">50 rpm</th>
              <th className="py-2 px-2 text-right">100 rpm</th>
              <th className="py-2 px-2 text-center">LSV / MSV / HSV</th>
              <th className="py-2 px-2 text-right whitespace-nowrap">
                Δ% vs Base (10 / Mid / 100)
                <RheologyInfoButton
                  topic="delta"
                  onClick={setHelpTopic}
                  title="Explain Δ% vs Base (10 / Mid / 100)"
                />
              </th>
              <th className="py-2 px-2 text-right whitespace-nowrap">
                10÷100
                <RheologyInfoButton
                  topic="ratio"
                  onClick={setHelpTopic}
                  title="Explain 10÷100 Shear-Thinning Ratio"
                />
              </th>
              <th className="py-2 px-2 text-right whitespace-nowrap">
                Power-Law n
                <RheologyInfoButton
                  topic="powerLaw"
                  onClick={setHelpTopic}
                  title="Explain Power-Law n & K"
                />
              </th>
              <th className="py-2 px-3 text-right whitespace-nowrap">
                Yield T₀% · KU
                <RheologyInfoButton
                  topic="yield"
                  onClick={setHelpTopic}
                  title="Explain Yield Torque T₀% & Est. KU"
                />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {activeCurves.map((c) => {
              const v10 = c.scan.points.find((p) => p.rpm === 10)?.viscMpas ?? null;
              const v30 = c.scan.points.find((p) => p.rpm === 30)?.viscMpas ?? null;
              const v50 = c.scan.points.find((p) => p.rpm === 50)?.viscMpas ?? null;
              const v100 = c.scan.points.find((p) => p.rpm === 100)?.viscMpas ?? null;
              const deriv =
                c.scan.derivatives ??
                computeViscoQcDerivatives(c.scan.points, {
                  densityGcm3: c.measuredSg,
                  tempC: c.scan.tempC,
                  spindle: c.scan.spindle,
                  smc: c.scan.smc,
                  scf: c.scan.scf,
                });
              const ratio =
                v10 != null && v100 != null && v100 > 0 ? (v10 / v100).toFixed(2) : "—";
              const isBase = baselineCurve?.id === c.id;

              return (
                <tr key={c.id} className={isBase ? "bg-indigo-50/50" : "hover:bg-slate-50"}>
                  <td className="py-1.5 px-3 font-sans">
                    <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-900">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: c.color }}
                      />
                      <span>{c.label}</span>
                      {c.conditionTag && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold border ${
                            /unstirred/i.test(c.conditionTag)
                              ? "bg-amber-100 text-amber-950 border-amber-300"
                              : /stirred/i.test(c.conditionTag)
                                ? "bg-teal-100 text-teal-950 border-teal-300"
                                : "bg-slate-100 text-slate-800 border-slate-300"
                          }`}
                        >
                          {c.conditionTag}
                        </span>
                      )}
                      {c.isOverlay && (
                        <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-900 text-[9px] font-bold">
                          OVERLAY
                        </span>
                      )}
                      {isBase && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-900 text-[9px] font-bold">
                          BASELINE
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 pl-4">{c.subLabel}</div>
                  </td>
                  <td className="py-1.5 px-2 text-[10.5px] text-slate-700">
                    {c.scan.spindle} ·{" "}
                    <span
                      className={
                        c.isProjectedTemp
                          ? c.thermalMode === "calibrated"
                            ? "font-semibold text-emerald-700"
                            : "font-semibold text-amber-700"
                          : ""
                      }
                    >
                      {c.tempTagShort}
                    </span>{" "}
                    · SG {c.measuredSg ?? "—"}
                  </td>
                  <td className="py-1.5 px-2 text-right font-bold">{v10 ?? "—"}</td>
                  <td className="py-1.5 px-2 text-right">{v30 ?? "—"}</td>
                  <td className="py-1.5 px-2 text-right">{v50 ?? "—"}</td>
                  <td className="py-1.5 px-2 text-right font-bold">{v100 ?? "—"}</td>
                  <td className="py-1.5 px-2 text-center">
                    <ShearZoneStatusBadges scan={c.scan} spec={activeBandSpec} />
                  </td>
                  <td className="py-1.5 px-2 text-right">
                    <ThreeZoneDriftCell
                      scan={c.scan}
                      baselineScan={baselineCurve?.scan}
                      isBase={isBase}
                    />
                  </td>
                  <td className="py-1.5 px-2 text-right">{ratio === "—" ? "—" : `${ratio}:1`}</td>
                  <td className="py-1.5 px-2 text-right">{deriv.powerLawN ?? "—"}</td>
                  <td className="py-1.5 px-3 text-right">
                    {deriv.zeroRpmTorqueInterceptPct != null ? `${deriv.zeroRpmTorqueInterceptPct}%` : "—"} ·{" "}
                    {deriv.estStormerKu ?? "—"} KU
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <RheologyMetricsInfoModal
        topic={helpTopic}
        onClose={() => setHelpTopic(null)}
        onSelectTopic={setHelpTopic}
      />
    </div>
  );
}
