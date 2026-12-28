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
  expandScanForSelectedTemps,
  getThermalSafetyZone,
  STANDARD_TEMP_PRESETS,
  toggleTempViewSelection,
  type TempViewSelection,
  type ThermalProjectionMode,
} from "@/lib/viscoQcSerialParser";
import {
  assessScanTorqueQuality,
  collectExperimentBatchScans,
  collectRawMaterialBatchScans,
  computeCalloutLayouts,
  formatCompactScanDate,
  formatCompactScanTime,
  formatPigmentDisplayCode,
  getBatchGradientShade,
  normalizePigmentIndex,
  resolvePigmentHueFamily,
  type ScanTorqueQuality,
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

interface ViscosityComparePanelProps {
  records: ExperimentRecord[];
  rawMaterials?: RawMaterialRecord[];
  title?: string;
  compact?: boolean;
  showExtenderZone?: boolean;
  singleBatchMode?: boolean;
}

interface ExperimentCurvePointSeries {
  id: string;
  batchCode: string;
  overlayRmKey?: string;
  viscoBatchNo: string;
  batchShortLabel: string;
  stageTag: string;
  dateTag: string;
  timeTag: string | null;
  scan: ViscoQcScan;
  measuredTempC: number | null;
  thermalMode: ThermalProjectionMode;
  tempTagShort: string;
  isProjectedTemp: boolean;
  color: string;
  baseColor: string;
  lightShade: string;
  darkShade: string;
  strokeWidth: number;
  isCommercial: boolean;
  isMaster: boolean;
  is5umMaster: boolean;
  isRawOverlay: boolean;
  readingIdx: number;
  totalInBatch: number;
  torqueQuality: ScanTorqueQuality;
}

const RPMS = STANDARD_VISCOQC_RPMS;

function formatSeriesLabel(rec: ExperimentRecord): string {
  if (rec.targetScope === "commercial-benchmark") {
    return `${rec.commercialBrand || "Market"} ${rec.commercialProductName || rec.batchCode}`;
  }
  if (rec.targetScope === "master-extender-base" || rec.pasteId === "MASTER-BASE") {
    if (rec.batchCode === "MC-BASE-40-2UM-83MCB") return "40% Base 2µm (83 MCB)";
    if (rec.batchCode === "MC-BASE-40-2050N-84MCB") return "40% Base 5µm (84 MCB)";
    const micron = rec.talcGrade === "2um" ? "2 µm" : "5 µm";
    return `${rec.extenderBase?.talc ?? 40}% Base ${micron} (${rec.batchCode})`;
  }
  const pDisp = formatPigmentDisplayCode({ code: rec.pasteCode, name: rec.pasteName });
  return `${rec.batchCode} (${pDisp})`;
}

function getPointVal(scan: ViscoQcScan | null, rpm: number): number | null {
  if (!scan?.points) return null;
  const found = scan.points.find((p) => p.rpm === rpm);
  return found?.viscMpas ?? null;
}

export default function ViscosityComparePanel({
  records,
  rawMaterials: rawMaterialsProp,
  title = "ViscoQC 300 Viscosity Graph & Multi-Day Deviation Comparator",
  compact = false,
  showExtenderZone = false,
  singleBatchMode = false,
}: ViscosityComparePanelProps) {
  const [timing, setTiming] = useState<"all" | "24h" | "0h">("all");
  const [metric, setMetric] = useState<"mPas" | "deviation">("mPas");
  const [scaleMode, setScaleMode] = useState<"linear" | "log">("linear");
  const [selectedTemps, setSelectedTemps] = useState<TempViewSelection[]>(["AS_IS"]);
  const [tempDraft, setTempDraft] = useState<string>("");
  const [bandProfile, setBandProfile] = useState<ShearBandProfileId>(() =>
    showExtenderZone ? "extender40" : "standard"
  );
  const [showAllValues, setShowAllValues] = useState<boolean>(false);
  const [hoverRpm, setHoverRpm] = useState<number | null>(null);
  const [helpTopic, setHelpTopic] = useState<RheologyHelpTopic | null>(null);
  const [focusedSeriesId, setFocusedSeriesId] = useState<string | null>(null);
  const [soloSeriesId, setSoloSeriesId] = useState<string | null>(null);

  const [fetchedRms, setFetchedRms] = useState<RawMaterialRecord[]>([]);
  const [fetchedCommercials, setFetchedCommercials] = useState<CommercialColorantRecord[]>([]);
  const [pinnedRmOverlays, setPinnedRmOverlays] = useState<string[]>([]);
  const [rmSelect, setRmSelect] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    if (!rawMaterialsProp) {
      fetch("/api/raw-materials", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!cancelled && Array.isArray(data?.items)) {
            setFetchedRms(data.items);
          }
        })
        .catch(() => undefined);
    }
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
  }, [rawMaterialsProp]);

  const allRawMaterials = rawMaterialsProp ?? fetchedRms;

  const availableRmOptions = useMemo(() => {
    const rmList = allRawMaterials
      .filter((m) => {
        const key = m._id || m.slug;
        return !pinnedRmOverlays.includes(key) && collectRawMaterialBatchScans(m).length > 0;
      })
      .map((m) => {
        const key = m._id || m.slug;
        const cnt = collectRawMaterialBatchScans(m).length;
        const dispCode = formatPigmentDisplayCode({ code: m.code, name: m.name });
        return {
          key,
          label: `[Raw Material] ${dispCode}${dispCode !== m.code ? ` (${m.code})` : ""} — ${m.name} (${cnt} ${cnt === 1 ? "scan" : "scans"})`,
        };
      });

    const mktList = fetchedCommercials
      .filter((cc) => {
        const key = `mkt:${cc._id || cc.slug}`;
        return (
          !pinnedRmOverlays.includes(key) &&
          (cc.viscoScans || []).some((s) => s.points?.some((p) => p.viscMpas != null))
        );
      })
      .map((cc) => {
        const pIdx = normalizePigmentIndex(cc.pigmentIndex);
        return {
          key: `mkt:${cc._id || cc.slug}`,
          label: `[Market POS] ${pIdx ? `${pIdx} · ` : ""}${cc.brand} ${cc.code} (${cc.colorFamily}) · ${cc.viscoScans.length} scans`,
        };
      });

    return [...mktList, ...rmList];
  }, [allRawMaterials, fetchedCommercials, pinnedRmOverlays]);

  const plottableRecords = useMemo(() => {
    return records.filter((rec) => collectExperimentBatchScans(rec, timing).length > 0);
  }, [records, timing]);

  const activeBandSpec = useMemo(
    () => resolveShearBandSpec(bandProfile, records, fetchedCommercials),
    [bandProfile, records, fetchedCommercials]
  );

  const marketScanCount = useMemo(
    () => resolveShearBandSpec("marketLive", records, fetchedCommercials)?.marketScanCount ?? 0,
    [records, fetchedCommercials]
  );

  const [selectedCodes, setSelectedCodes] = useState<string[]>(() =>
    plottableRecords.slice(0, 6).map((r) => r.batchCode)
  );
  const [baselineId, setBaselineId] = useState<string>("");

  useEffect(() => {
    setSelectedCodes((prev) => {
      if (singleBatchMode) return plottableRecords.map((r) => r.batchCode);
      const valid = prev.filter((c) => plottableRecords.some((r) => r.batchCode === c));
      if (valid.length > 0) return valid;
      return plottableRecords.slice(0, 6).map((r) => r.batchCode);
    });
  }, [plottableRecords, singleBatchMode]);

  // Build flat list of plotted lines — 1 semantic pigment/extender color family per batch + day gradients
  const activeSeries = useMemo<ExperimentCurvePointSeries[]>(() => {
    let factoryFamilyIdx = 0;
    const usedFamilyCounts = new Map<string, number>();
    const out: ExperimentCurvePointSeries[] = [];

    plottableRecords
      .filter((r) => selectedCodes.includes(r.batchCode))
      .forEach((rec) => {
        const isCommercial = rec.targetScope === "commercial-benchmark";
        const isMaster =
          rec.targetScope === "master-extender-base" || rec.pasteId === "MASTER-BASE";
        const is5umMaster = isMaster && rec.talcGrade === "2050n";

        const family = resolvePigmentHueFamily(
          {
            code: rec.batchCode,
            name: rec.title,
            pigmentIndex: rec.pasteCode,
            isExtender: isMaster,
          },
          factoryFamilyIdx++,
          usedFamilyCounts
        );

        const batchScans = collectExperimentBatchScans(rec, timing);
        const batchShortLabel = formatSeriesLabel(rec);

        const expandedItems: Array<{
          item: (typeof batchScans)[number];
          exp: ReturnType<typeof expandScanForSelectedTemps>[number];
        }> = [];
        batchScans.forEach((item) => {
          expandScanForSelectedTemps(item.scan, selectedTemps).forEach((exp) => {
            expandedItems.push({ item, exp });
          });
        });

        expandedItems.forEach(({ item, exp }, variantIdx) => {
          const shade = getBatchGradientShade(family, variantIdx, expandedItems.length);
          const dateTag = formatCompactScanDate(
            item.rawDate,
            rec.experimentDate,
            item.stageTag
          );
          const timeTag = formatCompactScanTime(item.rawDate);
          const viscoBatchNo =
            exp.scan.batchNo ||
            (exp.scan.extraFields?.["BatchNo"] && !exp.scan.extraFields["BatchNo"].startsWith("---")
              ? exp.scan.extraFields["BatchNo"]
              : "") ||
            rec.batchCode;
          const tSuffix = exp.tempSel === "AS_IS" ? "asis" : `${exp.tempSel}c`;

          out.push({
            id: `${rec.batchCode}::${item.keySuffix}::${tSuffix}`,
            batchCode: rec.batchCode,
            viscoBatchNo,
            batchShortLabel,
            stageTag: item.stageTag,
            dateTag,
            timeTag,
            scan: exp.scan,
            measuredTempC: exp.measuredTempC,
            thermalMode: exp.mode,
            tempTagShort: exp.tempTagShort,
            isProjectedTemp: exp.isProjected,
            color: shade.shadeColor,
            baseColor: shade.baseColor,
            lightShade: shade.lightShade,
            darkShade: shade.darkShade,
            strokeWidth: !item.isHistorical && !exp.isProjected ? 2.6 : shade.strokeWidth,
            isCommercial,
            isMaster,
            is5umMaster,
            isRawOverlay: false,
            readingIdx: variantIdx,
            totalInBatch: expandedItems.length,
            torqueQuality: assessScanTorqueQuality(
              item.scan,
              batchScans.filter((x) => x.stageTag === item.stageTag).map((x) => x.scan)
            ),
          });
        });
      });

    // Append temporarily pinned Raw Materials or Commercial POS Colorants for comparison
    pinnedRmOverlays.forEach((rmKey) => {
      if (rmKey.startsWith("mkt:")) {
        const targetId = rmKey.slice(4);
        const cc = fetchedCommercials.find((c) => (c._id || c.slug) === targetId);
        if (!cc) return;
        const mScans = (cc.viscoScans || []).filter((s) =>
          s.points?.some((p) => p.viscMpas != null)
        );
        if (mScans.length === 0) return;

        const family = resolvePigmentHueFamily(
          {
            code: cc.code,
            name: cc.productName,
            pigmentIndex: cc.pigmentIndex,
            colorFamily: cc.colorFamily,
          },
          factoryFamilyIdx++,
          usedFamilyCounts
        );
        const expandedItems: Array<{ sc: ViscoQcScan; sIdx: number; exp: ReturnType<typeof expandScanForSelectedTemps>[number] }> = [];
        mScans.forEach((sc, sIdx) => {
          expandScanForSelectedTemps(sc, selectedTemps, cc.thermalProfile).forEach((exp) => {
            expandedItems.push({ sc, sIdx, exp });
          });
        });

        expandedItems.forEach(({ sIdx, exp }, variantIdx) => {
          const shade = getBatchGradientShade(family, variantIdx, expandedItems.length);
          const dateTag = formatCompactScanDate(exp.scan.capturedAt, cc.acquiredDate, exp.scan.measuredAt || `Scan ${sIdx + 1}`);
          const timeTag = formatCompactScanTime(exp.scan.capturedAt);
          const resolvedBatchNo = exp.scan.batchNo || cc.batchNumber || cc.code;
          const tSuffix = exp.tempSel === "AS_IS" ? "asis" : `${exp.tempSel}c`;

          const mktIdx = normalizePigmentIndex(cc.pigmentIndex);
          const mktDisplayCode = mktIdx ? `${mktIdx} (${cc.brand.split(" ")[0]})` : cc.code;

          out.push({
            id: `mkt-ov:${rmKey}::s${sIdx}::${tSuffix}`,
            batchCode: mktDisplayCode,
            overlayRmKey: rmKey,
            viscoBatchNo: resolvedBatchNo,
            batchShortLabel: `[Market POS] ${cc.brand} ${mktDisplayCode}`,
            stageTag: exp.scan.measuredAt || `Scan ${sIdx + 1}`,
            dateTag,
            timeTag,
            scan: exp.scan,
            measuredTempC: exp.measuredTempC,
            thermalMode: exp.mode,
            tempTagShort: exp.tempTagShort,
            isProjectedTemp: exp.isProjected,
            color: shade.shadeColor,
            baseColor: shade.baseColor,
            lightShade: shade.lightShade,
            darkShade: shade.darkShade,
            strokeWidth: !exp.isProjected && sIdx === mScans.length - 1 ? 2.6 : shade.strokeWidth,
            isCommercial: true,
            isMaster: false,
            is5umMaster: false,
            isRawOverlay: true,
            readingIdx: variantIdx,
            totalInBatch: expandedItems.length,
            torqueQuality: assessScanTorqueQuality(
              mScans[sIdx],
              mScans.filter((x) => Math.abs((x.tempC ?? 25) - (mScans[sIdx].tempC ?? 25)) <= 1.5)
            ),
          });
        });
        return;
      }

      const m = allRawMaterials.find((x) => (x._id || x.slug) === rmKey);
      if (!m) return;
      const rmScans = collectRawMaterialBatchScans(m);
      if (rmScans.length === 0) return;

      const family = resolvePigmentHueFamily(
        {
          code: m.code,
          name: m.name,
          category: m.category,
        },
        factoryFamilyIdx++,
        usedFamilyCounts
      );
      const expandedItems: Array<{
        entry: (typeof rmScans)[number];
        exp: ReturnType<typeof expandScanForSelectedTemps>[number];
      }> = [];
      rmScans.forEach((entry) => {
        expandScanForSelectedTemps(entry.scan, selectedTemps, m.thermalProfile).forEach((exp) => {
          expandedItems.push({ entry, exp });
        });
      });

      expandedItems.forEach(({ entry, exp }, variantIdx) => {
        const shade = getBatchGradientShade(family, variantIdx, expandedItems.length);
        const dateTag = formatCompactScanDate(entry.rawDate, m.receivedDate, entry.stageTag);
        const timeTag = formatCompactScanTime(entry.rawDate);
        const resolvedBatchNo =
          exp.scan.batchNo ||
          (exp.scan.extraFields?.["BatchNo"] && !exp.scan.extraFields["BatchNo"].startsWith("---")
            ? exp.scan.extraFields["BatchNo"]
            : "") ||
          m.lotNumber ||
          m.code;
        const tSuffix = exp.tempSel === "AS_IS" ? "asis" : `${exp.tempSel}c`;

        const dispCode = formatPigmentDisplayCode({ code: m.code, name: m.name });

        out.push({
          id: `rm-ov:${rmKey}::${entry.keySuffix}::${tSuffix}`,
          batchCode: dispCode,
          overlayRmKey: rmKey,
          viscoBatchNo: resolvedBatchNo,
          batchShortLabel: `[RM] ${dispCode}`,
          stageTag: entry.stageTag,
          dateTag,
          timeTag,
          scan: exp.scan,
          measuredTempC: exp.measuredTempC,
          thermalMode: exp.mode,
          tempTagShort: exp.tempTagShort,
          isProjectedTemp: exp.isProjected,
          color: shade.shadeColor,
          baseColor: shade.baseColor,
          lightShade: shade.lightShade,
          darkShade: shade.darkShade,
          strokeWidth: !entry.isHistorical && !exp.isProjected ? 2.6 : shade.strokeWidth,
          isCommercial: false,
          isMaster: false,
          is5umMaster: false,
          isRawOverlay: true,
          readingIdx: variantIdx,
          totalInBatch: expandedItems.length,
          torqueQuality: assessScanTorqueQuality(
            entry.scan,
            rmScans
              .filter((x) => {
                const d1 = formatCompactScanDate(entry.rawDate, m.receivedDate, entry.stageTag);
                const d2 = formatCompactScanDate(x.rawDate, m.receivedDate, x.stageTag);
                return d1 === d2 && Math.abs((x.scan.tempC ?? 25) - (entry.scan.tempC ?? 25)) <= 1.5;
              })
              .map((x) => x.scan)
          ),
        });
      });
    });

    return out;
  }, [plottableRecords, selectedCodes, timing, pinnedRmOverlays, allRawMaterials, fetchedCommercials, selectedTemps]);

  const effectiveSoloId =
    soloSeriesId && activeSeries.some((s) => s.id === soloSeriesId) ? soloSeriesId : null;

  const displayedSeries = useMemo(
    () => (effectiveSoloId ? activeSeries.filter((s) => s.id === effectiveSoloId) : activeSeries),
    [activeSeries, effectiveSoloId]
  );

  const effectiveFocusedId =
    !effectiveSoloId && focusedSeriesId && displayedSeries.some((s) => s.id === focusedSeriesId)
      ? focusedSeriesId
      : null;

  useEffect(() => {
    setBaselineId((prev) => {
      if (prev && activeSeries.some((s) => s.id === prev)) return prev;
      const mkt = activeSeries.find((s) => s.isCommercial);
      return mkt?.id || activeSeries[0]?.id || "";
    });
  }, [activeSeries]);

  const baselineSeries = useMemo(() => {
    return activeSeries.find((s) => s.id === baselineId) || activeSeries[0] || null;
  }, [activeSeries, baselineId]);

  const batchSummaries = useMemo(() => {
    const map = new Map<
      string,
      {
        batchCode: string;
        label: string;
        baseColor: string;
        lightShade: string;
        darkShade: string;
        isCommercial: boolean;
        dates: string[];
      }
    >();
    plottableRecords.forEach((rec, idx) => {
      const matched = activeSeries.filter((s) => !s.isRawOverlay && s.batchCode === rec.batchCode);
      const isCommercial = rec.targetScope === "commercial-benchmark";
      const fallbackFam = resolvePigmentHueFamily(
        {
          code: rec.batchCode,
          name: rec.title,
          pigmentIndex: rec.pasteCode,
          isExtender: rec.targetScope === "master-extender-base" || rec.pasteId === "MASTER-BASE",
        },
        idx
      );
      const fallbackShade = getBatchGradientShade(fallbackFam, 0, 1);
      map.set(rec.batchCode, {
        batchCode: rec.batchCode,
        label: formatSeriesLabel(rec),
        baseColor: matched[0]?.baseColor || fallbackShade.baseColor,
        lightShade: matched[0]?.lightShade || fallbackShade.lightShade,
        darkShade: matched[0]?.darkShade || fallbackShade.darkShade,
        isCommercial,
        dates: matched.map((m) => `${m.stageTag} (${m.dateTag})`),
      });
    });
    return Array.from(map.values());
  }, [plottableRecords, activeSeries]);

  const rmOverlayChips = useMemo(() => {
    const map = new Map<string, { key: string; label: string; lightShade: string; darkShade: string; count: number }>();
    activeSeries
      .filter((s) => s.isRawOverlay && s.overlayRmKey)
      .forEach((s) => {
        const existing = map.get(s.overlayRmKey!);
        if (!existing) {
          map.set(s.overlayRmKey!, {
            key: s.overlayRmKey!,
            label: `${s.batchCode} · ${s.viscoBatchNo}`,
            lightShade: s.lightShade,
            darkShade: s.darkShade,
            count: 1,
          });
        } else {
          existing.count += 1;
        }
      });
    return Array.from(map.values());
  }, [activeSeries]);

  const toggleCode = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const addRmOverlay = () => {
    if (!rmSelect || pinnedRmOverlays.includes(rmSelect)) return;
    setPinnedRmOverlays((prev) => [...prev, rmSelect]);
    setRmSelect("");
  };

  if (plottableRecords.length === 0) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 text-xs text-slate-600">
        No ViscoQC 300 curve data recorded yet in this selection. Add measured <code>10 → 100 rpm</code> values to
        unlock the batch color-gradient graph &amp; multi-day deviation table.
      </div>
    );
  }

  // SVG chart geometry — biology-diagram callout gutter + right text area
  const W = 1120;
  const H = compact ? 320 : 375;
  const PAD_L = 62;
  const PAD_R = 405;
  const PAD_T = 22;
  const PAD_B = 42;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const effectiveScale = metric === "deviation" ? "linear" : scaleMode;

  const allVals: number[] = [];
  displayedSeries.forEach((s) => {
    RPMS.forEach((rpm) => {
      const v = getPointVal(s.scan, rpm);
      if (v == null) return;
      if (metric === "deviation") {
        const bVal = baselineSeries ? getPointVal(baselineSeries.scan, rpm) : null;
        if (bVal && bVal > 0) {
          allVals.push(Number((((v - bVal) / bVal) * 100).toFixed(1)));
        }
      } else if (v > 0) {
        allVals.push(v);
      }
    });
  });

  const rawMax = allVals.length ? Math.max(...allVals) : 4500;
  const rawMin = allVals.length ? Math.min(...allVals) : 300;
  let minY = 0;
  let maxY = Math.ceil((rawMax * 1.12) / 500) * 500;
  let minLog = Math.max(50, Math.floor(rawMin * 0.7));

  if (metric === "deviation") {
    const absMax = Math.max(15, Math.ceil(Math.max(Math.abs(rawMax), Math.abs(rawMin), 20) / 10) * 10);
    minY = -absMax;
    maxY = absMax;
  } else if (effectiveScale === "log") {
    minLog = Math.max(50, Math.floor(rawMin * 0.7));
  }

  const xPos = (rpmIdx: number) => PAD_L + (rpmIdx / (RPMS.length - 1)) * plotW;

  const yPos = (val: number) => {
    if (effectiveScale === "log") {
      const lo = Math.log10(minLog);
      const hi = Math.log10(Math.max(minLog + 100, maxY));
      const clamped = Math.max(minLog, Math.min(maxY, val));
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
      : effectiveScale === "log"
      ? [100, 250, 500, 1000, 2000, 4000, 6000, 10000, 20000, 40000].filter((t) => t >= minLog && t <= maxY)
      : [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round((f * maxY) / 50) * 50);

  return (
    <div className="bg-white border border-indigo-200 rounded-xl shadow-xs overflow-hidden text-xs">
      {/* Toolbar Header */}
      <div className="px-4 py-2.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold">
          <BarChart3 className="w-4 h-4 text-indigo-300" />
          <span>{title}</span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-800 text-[10px] font-mono">
            {activeSeries.length} curves · {selectedCodes.length + pinnedRmOverlays.length} batches
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <div className="inline-flex rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900">
            {(
              [
                { k: "all", label: "All Days (Gradient)" },
                { k: "24h", label: "24 h" },
                { k: "0h", label: "0 h" },
              ] as const
            ).map((t) => (
              <button
                key={t.k}
                type="button"
                onClick={() => setTiming(t.k)}
                className={`px-2 py-0.5 font-semibold cursor-pointer ${
                  timing === t.k ? "bg-emerald-500 text-slate-950" : "text-indigo-200 hover:bg-indigo-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900">
            {(
              [
                { k: "mPas", label: "mPa·s" },
                { k: "deviation", label: "Δ% Drift" },
              ] as const
            ).map((m) => (
              <button
                key={m.k}
                type="button"
                onClick={() => setMetric(m.k)}
                className={`px-2 py-0.5 font-semibold cursor-pointer ${
                  metric === m.k ? "bg-teal-500 text-slate-950" : "text-indigo-200 hover:bg-indigo-800"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {metric === "mPas" && (
            <div className="inline-flex rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900">
              {(["linear", "log"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setScaleMode(m)}
                  className={`px-2 py-0.5 font-semibold cursor-pointer ${
                    scaleMode === m ? "bg-white text-indigo-950" : "text-indigo-200 hover:bg-indigo-800"
                  }`}
                >
                  {m === "linear" ? "Linear" : "Log"}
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
            title="Show or hide viscosity values directly on all 10 → 100 rpm plotted points"
            className={`px-2 py-0.5 rounded-lg border font-semibold cursor-pointer ${
              showAllValues
                ? "bg-amber-400 border-amber-300 text-slate-950"
                : "bg-indigo-900 border-indigo-700 text-indigo-200 hover:bg-indigo-800"
            }`}
          >
            {showAllValues ? "✓ Values On" : "Show Values"}
          </button>

          {metric === "mPas" && (
            <ShearBandSelector
              value={bandProfile}
              onChange={setBandProfile}
              marketScanCount={marketScanCount}
            />
          )}
        </div>
      </div>

      {metric === "mPas" && <ShearBandInfoBanner spec={activeBandSpec} />}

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

      {/* Overlay Raw Material Picker */}
      {(availableRmOptions.length > 0 || pinnedRmOverlays.length > 0) && (
        <div className="px-4 py-2 bg-teal-50/70 border-b border-teal-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-teal-950">Compare Raw Material / Pre-Gel:</span>
            <select
              value={rmSelect}
              onChange={(e) => setRmSelect(e.target.value)}
              className="border border-teal-300 rounded-md px-2 py-1 bg-white text-slate-900 font-medium max-w-md"
            >
              <option value="">-- Select Raw Material (e.g. WBS-PREGEL-8, MC-BASE-40-2UM, Paste) --</option>
              {availableRmOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addRmOverlay}
              disabled={!rmSelect}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" /> Add to Graph
            </button>
          </div>
          {pinnedRmOverlays.length > 0 && (
            <button
              type="button"
              onClick={() => setPinnedRmOverlays([])}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-100 hover:bg-rose-200 text-rose-900 font-bold cursor-pointer"
            >
              <X className="w-3 h-3" /> Clear Overlays ({pinnedRmOverlays.length})
            </button>
          )}
        </div>
      )}

      {/* Batch Toggle Buttons (Single Batch OR Multiple Batches) + Baseline Picker */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-1">
            Batches (1 Color = 1 Batch, Light→Dark = Days &amp; Temps):
          </span>
          {batchSummaries.map((b) => {
            const active = selectedCodes.includes(b.batchCode);
            return (
              <button
                key={b.batchCode}
                type="button"
                onClick={() => toggleCode(b.batchCode)}
                title={b.dates.join(" → ")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer transition ${
                  active
                    ? "bg-white text-slate-900 shadow-xs"
                    : "bg-slate-100 border-slate-200 text-slate-400 opacity-75 hover:opacity-100"
                }`}
                style={active ? { borderColor: b.baseColor } : undefined}
              >
                <span
                  className="w-6 h-2 rounded-full shrink-0"
                  style={{
                    background: `linear-gradient(to right, ${b.lightShade}, ${b.darkShade})`,
                  }}
                />
                <span>{b.label}</span>
                {active && <Check className="w-3 h-3 text-emerald-700" />}
              </button>
            );
          })}
          {rmOverlayChips.map((ov) => (
            <span
              key={ov.key}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-teal-400 bg-teal-50 text-[11px] font-semibold text-teal-950"
            >
              <span
                className="w-5 h-2 rounded-full shrink-0"
                style={{
                  background: `linear-gradient(to right, ${ov.lightShade}, ${ov.darkShade})`,
                }}
              />
              <span>[RM] {ov.label} ({ov.count})</span>
              <button
                type="button"
                onClick={() => setPinnedRmOverlays((prev) => prev.filter((k) => k !== ov.key))}
                title="Remove overlaid raw material"
                className="p-0.5 rounded-full hover:bg-rose-100 text-rose-700 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <label className="flex items-center gap-1.5 text-[11px]">
          <span className="font-semibold text-slate-600">Baseline (0% Δ):</span>
          <select
            value={baselineSeries?.id || ""}
            onChange={(e) => setBaselineId(e.target.value)}
            className="border border-slate-300 rounded px-2 py-0.5 bg-white font-mono text-[11px]"
          >
            {activeSeries.map((s) => (
              <option key={s.id} value={s.id}>
                {s.batchCode} · {s.stageTag} ({s.dateTag})
              </option>
            ))}
          </select>
        </label>
      </div>

      {effectiveSoloId && displayedSeries[0] && (
        <div className="px-4 py-1.5 bg-indigo-50 border-b border-indigo-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-indigo-950">
            <span className="px-1.5 py-0.5 rounded bg-indigo-700 text-white text-[10px] font-bold">
              SOLO 1 LINE
            </span>
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: displayedSeries[0].color }} />
            <span className="font-bold">
              {displayedSeries[0].batchShortLabel} — {displayedSeries[0].stageTag} ({displayedSeries[0].dateTag})
            </span>
            <span className="text-indigo-700 font-mono text-[10.5px]">
              ({displayedSeries[0].scan.spindle} · Tq {displayedSeries[0].torqueQuality.tqRangeLabel})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSoloSeriesId(null)}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white hover:bg-indigo-100 border border-indigo-300 text-indigo-900 font-bold cursor-pointer"
          >
            <X className="w-3 h-3" /> Show All Lines ({activeSeries.length})
          </button>
        </div>
      )}

      {/* SVG Rheology Curve Chart */}
      <div className="p-3 sm:p-4 bg-white">
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full min-w-[740px] h-auto select-none"
            role="img"
            aria-label="ViscoQC 300 Viscosity Comparison Chart (10 to 100 rpm)"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              if (!rect.width) return;
              const svgX = ((e.clientX - rect.left) / rect.width) * W;
              if (svgX < PAD_L - 18 || svgX > PAD_L + plotW + 18) {
                if (hoverRpm !== null) setHoverRpm(null);
                return;
              }
              const frac = Math.max(0, Math.min(1, (svgX - PAD_L) / Math.max(1, plotW)));
              const idx = Math.min(RPMS.length - 1, Math.max(0, Math.round(frac * (RPMS.length - 1))));
              const nextRpm = RPMS[idx];
              if (hoverRpm !== nextRpm) setHoverRpm(nextRpm);
            }}
            onMouseLeave={() => {
              setHoverRpm(null);
              setFocusedSeriesId(null);
            }}
          >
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

            {metric === "mPas" && activeBandSpec && (
              <g>
                <ShearBandSvgBoxes
                  spec={activeBandSpec}
                  xPos={xPos}
                  yPos={yPos}
                  PAD_T={PAD_T}
                  plotH={plotH}
                />
                {(bandProfile === "standard" || bandProfile === "oxide" || bandProfile === "marketLive") && (
                  <>
                    <line
                      x1={PAD_L}
                      x2={W - PAD_R}
                      y1={yPos(1100)}
                      y2={yPos(1100)}
                      stroke="#ef4444"
                      strokeWidth={1}
                      strokeDasharray="4 4"
                      opacity={0.45}
                    />
                    <text
                      x={W - PAD_R - 4}
                      y={yPos(1100) - 4}
                      textAnchor="end"
                      fontSize={8.5}
                      fontWeight={600}
                      fill="#b91c1c"
                    >
                      100 rpm POS Pump Ceiling (≤ 1,100 mPa·s)
                    </text>
                  </>
                )}
              </g>
            )}

            {yTicks.map((tick) => {
              const yy = yPos(tick);
              const isZero = metric === "deviation" && tick === 0;
              return (
                <g key={tick}>
                  <line
                    x1={PAD_L}
                    x2={W - PAD_R}
                    y1={yy}
                    y2={yy}
                    stroke={isZero ? "#0f172a" : "#e2e8f0"}
                    strokeWidth={isZero ? 1.5 : 1}
                    strokeDasharray={isZero ? "4 3" : undefined}
                  />
                  <text
                    x={PAD_L - 8}
                    y={yy + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill={isZero ? "#0f172a" : "#475569"}
                    fontFamily="monospace"
                    fontWeight={isZero ? "700" : "400"}
                  >
                    {metric === "deviation"
                      ? `${tick > 0 ? `+${tick}` : tick}%`
                      : tick.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {RPMS.map((rpm, idx) => {
              const xx = xPos(idx);
              const isHov = hoverRpm === rpm;
              return (
                <g key={rpm} pointerEvents="none">
                  <line
                    x1={xx}
                    x2={xx}
                    y1={PAD_T}
                    y2={H - PAD_B}
                    stroke={isHov ? "#6366f1" : "#f1f5f9"}
                    strokeWidth={isHov ? 1.5 : 1}
                  />
                  <text
                    x={xx}
                    y={H - 14}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={isHov ? 700 : 600}
                    fill={isHov ? "#312e81" : "#334155"}
                    fontFamily="monospace"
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
              fontSize={9}
              fill="#64748b"
              fontFamily="sans-serif"
            >
              Speed (rpm · 10 → 100) — Same color family = 1 Batch (light shade = earlier day, dark = latest day)
            </text>

            <line
              x1={PAD_L}
              x2={PAD_L}
              y1={PAD_T}
              y2={H - PAD_B}
              stroke="#94a3b8"
              strokeWidth={1.2}
            />
            <line
              x1={PAD_L}
              x2={W - PAD_R}
              y1={H - PAD_B}
              y2={H - PAD_B}
              stroke="#94a3b8"
              strokeWidth={1.2}
            />

            <rect
              x={PAD_L - 18}
              y={PAD_T - 6}
              width={plotW + 36}
              height={plotH + 12}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setFocusedSeriesId(null)}
            />
            {(() => {
              const rawEnds = displayedSeries
                .map((s) => {
                  const pts = RPMS.map((rpm, idx) => {
                    const rawV = getPointVal(s.scan, rpm);
                    if (rawV == null) return null;
                    let plotV = rawV;
                    if (metric === "deviation") {
                      const bVal = baselineSeries ? getPointVal(baselineSeries.scan, rpm) : null;
                      if (!bVal || bVal <= 0) return null;
                      plotV = Number((((rawV - bVal) / bVal) * 100).toFixed(1));
                    } else if (effectiveScale === "log" && rawV <= 0) {
                      return null;
                    }
                    return { rpm, v: plotV, x: xPos(idx), y: yPos(plotV) };
                  }).filter(
                    (p): p is { rpm: (typeof RPMS)[number]; v: number; x: number; y: number } =>
                      p !== null
                  );
                  const lastPt = pts[pts.length - 1];
                  return { s, pts, lastPt, labelY: lastPt ? lastPt.y : PAD_T };
                })
                .filter((item) => item.pts.length > 0 && item.lastPt);

              const callouts = computeCalloutLayouts(
                rawEnds.map((e) => ({
                  rawX: e.lastPt.x,
                  rawY: e.lastPt.y,
                  isCompact: e.s.isProjectedTemp,
                })),
                {
                  minY: PAD_T + 10,
                  maxY: H - PAD_B + 12,
                  plotRight: W - PAD_R,
                  gutterWidth: 52,
                }
              );

              return rawEnds.map(({ s, pts, lastPt }, curveIdx) => {
                const layout = callouts[curveIdx];
                const labelY = layout ? layout.labelY : lastPt.y;
                const d = pts
                  .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                  .join(" ");
                const endValLabel =
                  metric === "deviation"
                    ? `${lastPt.v > 0 ? `+${lastPt.v}` : lastPt.v}%`
                    : `${lastPt.v.toLocaleString()} mPa·s`;
                const isFocused = effectiveFocusedId === s.id;
                const isSolo = effectiveSoloId === s.id || displayedSeries.length === 1;
                const seriesOpacity = effectiveFocusedId ? (isFocused ? 1 : 0.14) : 1;
                const activeStrokeW = isFocused || isSolo ? Math.max(s.strokeWidth, 2.8) : s.strokeWidth;
                const showCurveValues = showAllValues || isFocused || isSolo;

                return (
                  <g
                    key={s.id}
                    opacity={seriesOpacity}
                    className="cursor-pointer"
                    onMouseEnter={() => setFocusedSeriesId(s.id)}
                    onMouseLeave={() => setFocusedSeriesId((prev) => (prev === s.id ? null : prev))}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSoloSeriesId((prev) => (prev === s.id ? null : s.id));
                      setFocusedSeriesId(null);
                    }}
                  >
                    <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
                    <path
                      d={d}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={activeStrokeW}
                      strokeDasharray={
                        s.isProjectedTemp ? "4 2" : s.isCommercial ? "7 4" : s.isRawOverlay ? "6 2" : s.is5umMaster ? "3 3" : undefined
                      }
                    />
                    {pts.map((p) => {
                      const isHovPt = hoverRpm === p.rpm;
                      const tqVal = s.scan.points?.find((sp) => sp.rpm === p.rpm)?.torquePct;
                      const compactVal =
                        metric === "deviation"
                          ? `${p.v > 0 ? `+${p.v}` : p.v}%`
                          : p.v.toLocaleString();
                      const badgeText = isHovPt
                        ? metric === "deviation"
                          ? `${p.v > 0 ? `+${p.v}` : p.v}%`
                          : `${p.v.toLocaleString()} mPa·s${tqVal != null ? ` · ${tqVal}%` : ""}`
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
                          <circle cx={p.x} cy={p.y} r={9} fill="transparent" />
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isHovPt ? 5.2 : isFocused ? 4 : 3.4}
                            fill={s.readingIdx < s.totalInBatch - 1 ? "#ffffff" : s.color}
                            stroke={s.color}
                            strokeWidth={2}
                          />
                          {(isHovPt && (displayedSeries.length === 1 || isFocused)) || showCurveValues ? (
                            <g pointerEvents="none">
                              <rect
                                x={pillX}
                                y={pillY}
                                width={pillW}
                                height={pillH}
                                rx={isHovPt ? 4 : 3}
                                fill="#ffffff"
                                fillOpacity={isHovPt ? 1 : 0.94}
                                stroke={s.color}
                                strokeOpacity={isHovPt ? 1 : 0.65}
                                strokeWidth={isHovPt ? 1.3 : 0.9}
                              />
                              <text
                                x={pillX + pillW / 2}
                                y={pillY + (isHovPt ? 11.5 : 10)}
                                textAnchor="middle"
                                fontSize={isHovPt ? 9.2 : 8.2}
                                fontWeight={700}
                                fill={s.color}
                                fontFamily="monospace"
                              >
                                {badgeText}
                              </text>
                            </g>
                          ) : null}
                        </g>
                      );
                    })}

                    <rect
                      x={layout.textX - 4}
                      y={labelY - 12}
                      width={PAD_R - 20}
                      height={25}
                      fill="transparent"
                    />

                    <polyline
                      points={layout.pointsAttr}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={1.25}
                      opacity={0.85}
                    />
                    <circle cx={layout.anchorX} cy={labelY} r={2.3} fill={s.color} />
                    {s.isProjectedTemp ? (
                      <text
                        x={layout.textX}
                        y={labelY + 3}
                        fontSize={9.2}
                        fontWeight={700}
                        fill={s.color}
                        fontFamily="sans-serif"
                      >
                        {s.viscoBatchNo} · {s.scan.tempC}°C ({s.thermalMode === "calibrated" ? "Cal" : "Est"}) ·{" "}
                        {endValLabel}
                      </text>
                    ) : (
                      <g>
                        <title>{s.torqueQuality.reason}</title>
                        {s.torqueQuality.level === "warn" && (
                          <>
                            <circle cx={layout.textX + 5.5} cy={labelY - 4.2} r={5.4} fill="#dc2626" />
                            <text
                              x={layout.textX + 5.5}
                              y={labelY - 1.2}
                              textAnchor="middle"
                              fontSize="8.2"
                              fontWeight="900"
                              fill="#ffffff"
                            >
                              ?
                            </text>
                          </>
                        )}
                        <text
                          x={s.torqueQuality.level === "warn" ? layout.textX + 14 : layout.textX}
                          y={labelY - 1}
                          fontSize={9.6}
                          fontWeight={700}
                          fill={s.color}
                          fontFamily="sans-serif"
                        >
                          <tspan>
                            {s.viscoBatchNo} ({s.dateTag.replace(/\s+20\d{2}$/, "")}) · {endValLabel}
                          </tspan>
                          <tspan x={layout.textX} dy="11.5" fontSize="8.5" fontWeight="600" opacity="0.92">
                            {s.scan.spindle} · {s.tempTagShort.replace(/^As-Is \(|\)$/g, "")} · {s.stageTag}
                            {s.timeTag ? ` · ${s.timeTag}` : ""} ·{" "}
                          </tspan>
                          {s.torqueQuality.level === "best" && (
                            <tspan fontSize="8.5" fontWeight="800" fill="#047857">
                              {s.torqueQuality.svgTag}
                            </tspan>
                          )}
                          {s.torqueQuality.level === "warn" && (
                            <tspan fontSize="8.5" fontWeight="800" fill="#dc2626">
                              {s.torqueQuality.svgTag}
                            </tspan>
                          )}
                          {s.torqueQuality.level === "ok" && (
                            <tspan fontSize="8.5" fontWeight="700" opacity="0.85">
                              Tq {s.torqueQuality.tqRangeLabel}
                            </tspan>
                          )}
                        </text>
                      </g>
                    )}
                  </g>
                );
              });
            })()}

            {/* Single Unified Sorted Tooltip Card (Zero Overlap, Zero Jitter when >= 2 curves active & none soloed/focused) */}
            {hoverRpm != null && displayedSeries.length >= 2 && !effectiveFocusedId && (() => {
              const hoverIdx = RPMS.indexOf(hoverRpm as (typeof RPMS)[number]);
              if (hoverIdx < 0) return null;
              const hoverX = xPos(hoverIdx);
              const singleBatch = new Set(displayedSeries.map((s) => s.batchCode)).size === 1;
              const rows = displayedSeries
                .map((s) => {
                  const rawV = getPointVal(s.scan, hoverRpm);
                  let val: number | null = rawV;
                  if (metric === "deviation" && rawV != null) {
                    const bVal = baselineSeries ? getPointVal(baselineSeries.scan, hoverRpm) : null;
                    val = bVal && bVal > 0 ? Number((((rawV - bVal) / bVal) * 100).toFixed(1)) : null;
                  }
                  const tq = s.scan.points?.find((p) => p.rpm === hoverRpm)?.torquePct;
                  const rowLabel = singleBatch
                    ? s.isProjectedTemp
                      ? `${s.scan.tempC}°C (${s.thermalMode === "calibrated" ? "Cal" : "Est"})`
                      : `As-Is (${s.scan.tempC ?? "?"}°C · ${s.stageTag})`
                    : s.isProjectedTemp
                    ? `${s.isRawOverlay ? s.batchCode : s.viscoBatchNo} · ${s.scan.tempC}°C`
                    : `${s.isRawOverlay ? s.batchCode : s.viscoBatchNo} · As-Is (${s.scan.tempC ?? "?"}°C)`;
                  return { s, val, tq, rowLabel };
                })
                .sort((a, b) => (b.val ?? -Infinity) - (a.val ?? -Infinity));

              const uniqueTqs = Array.from(new Set(rows.map((r) => r.tq).filter((x) => x != null)));
              const maxLeftChars = Math.max(12, ...rows.map((r) => r.rowLabel.length));
              const cardW = Math.min(
                plotW - 12,
                Math.max(singleBatch ? 290 : 335, Math.ceil(maxLeftChars * 5.6 + 135))
              );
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
                  <rect x={cardX} y={cardY} width={cardW} height={headerH} rx={7} fill="#eef2ff" />
                  <text
                    x={cardX + 9}
                    y={cardY + 13}
                    fontSize={9.5}
                    fontWeight={700}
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
                          : `${r.val.toLocaleString()} mPa·s`
                        : "—";
                    return (
                      <g key={r.s.id}>
                        <circle cx={cardX + 12} cy={ry - 3} r={3.2} fill={r.s.color} />
                        <text x={cardX + 20} y={ry} fontSize={9} fontWeight={600} fill="#1e293b">
                          {r.rowLabel}
                        </text>
                        <text
                          x={cardX + cardW - 8}
                          y={ry}
                          textAnchor="end"
                          fontSize={9.2}
                          fontWeight={700}
                          fontFamily="monospace"
                          fill={r.s.color}
                        >
                          {valStr}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })()}
          </svg>
        </div>

        <div
          className={`mt-2 px-3 py-2 h-[38px] rounded-lg border flex items-center gap-3 text-[11px] whitespace-nowrap overflow-x-auto transition-colors ${
            hoverRpm != null || effectiveFocusedId
              ? "bg-indigo-50 border-indigo-200 text-slate-800"
              : "bg-slate-50 border-slate-200 text-slate-500"
          }`}
        >
          {hoverRpm != null ? (
            <>
              <strong className="font-mono text-indigo-950">@ {hoverRpm} rpm:</strong>
              {(effectiveFocusedId
                ? displayedSeries.filter((s) => s.id === effectiveFocusedId)
                : displayedSeries
              ).map((s) => {
                const v = getPointVal(s.scan, hoverRpm);
                const singleBatch = new Set(activeSeries.map((x) => x.batchCode)).size === 1;
                const displayTag = s.isRawOverlay ? s.batchCode : s.viscoBatchNo;
                const shortName = s.isProjectedTemp
                  ? singleBatch
                    ? `${s.scan.tempC}°C:`
                    : `${displayTag} ${s.scan.tempC}°C:`
                  : singleBatch
                  ? `As-Is (${s.scan.tempC ?? "?"}°C):`
                  : `${displayTag} As-Is (${s.scan.tempC ?? "?"}°C):`;
                return (
                  <span key={s.id} className="inline-flex items-center gap-1 font-mono">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="font-semibold text-slate-700">{shortName}</span>
                    <strong className="text-slate-900">{v != null ? `${v.toLocaleString()} mPa·s` : "—"}</strong>
                  </span>
                );
              })}
            </>
          ) : effectiveFocusedId ? (
            (() => {
              const fs = displayedSeries.find((s) => s.id === effectiveFocusedId);
              if (!fs) return null;
              return (
                <span className="font-medium text-indigo-950">
                  <strong>{fs.batchShortLabel} — {fs.stageTag}</strong> · {fs.scan.spindle} · Tq {fs.torqueQuality.tqRangeLabel} — Click line or label to lock Single-Line Solo view.
                </span>
              );
            })()
          ) : (
            <span className="font-medium">
              Hover any curve or right label to isolate 1 line · Click any line/label (or Solo below) to lock Single-Line view.
            </span>
          )}
        </div>
      </div>

      {/* Full 10-Speed Side-by-Side Comparison Table */}
      <div className="border-t border-slate-200 overflow-x-auto">
        <table className="w-full min-w-[1180px] text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
              <th className="py-2 px-3">Batch · Stage · Reading Date</th>
              <th className="py-2 px-2">Spindle &amp; °C</th>
              {RPMS.map((rpm) => (
                <th key={rpm} className="py-2 px-1.5 text-right font-mono">
                  {rpm}
                </th>
              ))}
              <th className="py-2 px-2 text-right whitespace-nowrap">
                Ratio
                <RheologyInfoButton
                  topic="ratio"
                  onClick={setHelpTopic}
                  title="Explain 10÷100 Shear-Thinning Ratio"
                />
              </th>
              <th className="py-2 px-2 text-center">LSV / MSV / HSV</th>
              <th className="py-2 px-3 text-right whitespace-nowrap">
                Δ vs Base (10 / Mid / 100)
                <RheologyInfoButton
                  topic="delta"
                  onClick={setHelpTopic}
                  title="Explain Δ% vs Base (10 / Mid / 100)"
                />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
            {activeSeries.map((s) => {
              const isBase = baselineSeries?.id === s.id;
              const isRowSolo = effectiveSoloId === s.id;
              const v10 = getPointVal(s.scan, 10);
              const v100 = getPointVal(s.scan, 100);

              return (
                <tr
                  key={s.id}
                  onMouseEnter={() => {
                    if (!effectiveSoloId) setFocusedSeriesId(s.id);
                  }}
                  onMouseLeave={() => setFocusedSeriesId((prev) => (prev === s.id ? null : prev))}
                  className={
                    isRowSolo
                      ? "bg-indigo-100/70 ring-1 ring-inset ring-indigo-400"
                      : s.isCommercial
                      ? "bg-amber-50/55"
                      : s.isRawOverlay
                      ? "bg-teal-50/45"
                      : isBase
                      ? "bg-indigo-50/40"
                      : "hover:bg-slate-50"
                  }
                >
                  <td className="py-2 px-3 font-sans">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="font-bold text-slate-900">
                        {s.batchShortLabel} — {s.stageTag}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSoloSeriesId((prev) => (prev === s.id ? null : s.id))}
                        title={isRowSolo ? "Exit Solo and show all lines" : "Isolate this single line on graph"}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold border cursor-pointer transition ${
                          isRowSolo
                            ? "bg-indigo-700 text-white border-indigo-700"
                            : "bg-white hover:bg-indigo-50 text-indigo-700 border-indigo-300"
                        }`}
                      >
                        {isRowSolo ? "✓ Soloing" : "Solo"}
                      </button>
                      {s.torqueQuality.level === "best" && (
                        <span
                          title={s.torqueQuality.reason}
                          className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9px] font-bold"
                        >
                          ✓ {s.torqueQuality.badgeText}
                        </span>
                      )}
                      {s.torqueQuality.level === "warn" && (
                        <span
                          title={s.torqueQuality.reason}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-50 text-red-800 border border-red-300 text-[9px] font-bold"
                        >
                          <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-red-600 text-white text-[9px] font-black leading-none">
                            ?
                          </span>
                          {s.torqueQuality.badgeText}
                        </span>
                      )}
                      {s.torqueQuality.level === "ok" && (
                        <span
                          title={s.torqueQuality.reason}
                          className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300 text-[9px] font-semibold"
                        >
                          {s.torqueQuality.badgeText}
                        </span>
                      )}
                      {s.isRawOverlay && (
                        <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-900 text-[9px] font-bold">
                          RM OVERLAY
                        </span>
                      )}
                      {isBase && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-white text-[9px] font-bold">
                          BASELINE
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 pl-4 font-mono">
                      Batch: {s.viscoBatchNo} · Date: {s.dateTag}{s.timeTag ? ` · ${s.timeTag}` : ""}
                    </div>
                  </td>
                  <td className="py-2 px-2 text-slate-700">
                    <div>
                      {s.scan.spindle} ·{" "}
                      <span
                        className={
                          s.isProjectedTemp
                            ? s.thermalMode === "calibrated"
                              ? "font-semibold text-emerald-700"
                              : "font-semibold text-amber-700"
                            : ""
                        }
                      >
                        {s.tempTagShort}
                      </span>
                    </div>
                    <div
                      title={s.torqueQuality.reason}
                      className={`text-[9.5px] font-bold ${
                        s.torqueQuality.level === "best"
                          ? "text-emerald-700"
                          : s.torqueQuality.level === "warn"
                          ? "text-red-700"
                          : "text-slate-500"
                      }`}
                    >
                      {s.torqueQuality.level === "warn" ? "? " : s.torqueQuality.level === "best" ? "✓ " : ""}
                      Tq {s.torqueQuality.tqRangeLabel}
                    </div>
                  </td>
                  {RPMS.map((rpm) => {
                    const v = getPointVal(s.scan, rpm);
                    return (
                      <td
                        key={rpm}
                        className={`py-2 px-1.5 text-right ${
                          rpm === 10 || rpm === 100 ? "font-bold text-slate-900" : "text-slate-700"
                        }`}
                      >
                        {v != null ? v.toLocaleString() : "—"}
                      </td>
                    );
                  })}
                  <td className="py-2 px-2 text-right font-bold">
                    {v10 && v100 && v100 > 0 ? `${(v10 / v100).toFixed(2)}:1` : "—"}
                  </td>
                  <td className="py-2 px-2 text-center">
                    <ShearZoneStatusBadges scan={s.scan} spec={activeBandSpec} />
                  </td>
                  <td className="py-2 px-3 text-right">
                    <ThreeZoneDriftCell
                      scan={s.scan}
                      baselineScan={baselineSeries?.scan}
                      isBase={isBase}
                    />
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
