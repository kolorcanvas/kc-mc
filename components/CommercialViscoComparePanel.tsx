"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BarChart3, Check, ChevronDown, ChevronUp, Plus, X } from "lucide-react";
import {
  STANDARD_VISCOQC_RPMS,
  type CommercialColorantRecord,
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
  assessScanTorqueQuality,
  computeCalloutLayouts,
  extractScanSortMs,
  formatCompactScanDate,
  formatCompactScanTime,
  getBatchGradientShade,
  normalizePigmentIndex,
  resolvePigmentHueFamily,
  type BatchHueFamily,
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

interface CommercialViscoComparePanelProps {
  items: CommercialColorantRecord[];
  focusColorantId?: string;
}

interface CommCurveEntry {
  id: string;
  batchKey: string;
  overlayKey?: string;
  code: string;
  brand: string;
  productName: string;
  batchNumber: string;
  colorFamily: string;
  pigmentIndex: string;
  dateTag: string;
  timeTag: string | null;
  label: string;
  subLabel: string;
  isHistorical: boolean;
  isProjectedTemp: boolean;
  tempTagShort: string;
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
  torqueQuality: ScanTorqueQuality;
}

const RPMS = STANDARD_VISCOQC_RPMS;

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

export default function CommercialViscoComparePanel({
  items,
  focusColorantId,
}: CommercialViscoComparePanelProps) {
  const [familyFilter, setFamilyFilter] = useState<string>("ALL");
  const [metric, setMetric] = useState<"dynVisc" | "kinVisc" | "torque" | "deviation">("dynVisc");
  const [scaleMode, setScaleMode] = useState<"linear" | "log">("log");
  const [selectedTemps, setSelectedTemps] = useState<TempViewSelection[]>(["AS_IS"]);
  const [tempDraft, setTempDraft] = useState<string>("");
  const [showAllValues, setShowAllValues] = useState<boolean>(false);
  const [showLinesDrawer, setShowLinesDrawer] = useState<boolean>(false);
  const [hoverRpm, setHoverRpm] = useState<number | null>(null);
  const [bandProfile, setBandProfile] = useState<ShearBandProfileId>("marketLive");
  const [helpTopic, setHelpTopic] = useState<RheologyHelpTopic | null>(null);

  const [pinnedOverlays, setPinnedOverlays] = useState<string[]>([]);
  const [overlaySelect, setOverlaySelect] = useState<string>("");

  useEffect(() => {
    setPinnedOverlays([]);
    setOverlaySelect("");
  }, [focusColorantId]);

  const activeBandSpec = useMemo(
    () => resolveShearBandSpec(bandProfile, [], items),
    [bandProfile, items]
  );

  const marketCount = useMemo(
    () =>
      items.filter((c) =>
        (c.viscoScans || []).some((s) => s.points?.some((p) => p.viscMpas != null))
      ).length,
    [items]
  );

  const availableOverlayOptions = useMemo(() => {
    return items
      .filter((c) => {
        const k = c._id || c.slug;
        if (focusColorantId && (k === focusColorantId || c.slug === focusColorantId)) return false;
        if (pinnedOverlays.includes(k)) return false;
        return (c.viscoScans || []).some((s) => s.points?.some((p) => p.viscMpas != null));
      })
      .map((c) => {
        const pIdx = normalizePigmentIndex(c.pigmentIndex);
        return {
          key: c._id || c.slug,
          label: `[${c.colorFamily}] ${pIdx ? `${pIdx} · ` : ""}${c.brand} ${c.code} · ${c.viscoScans.length} scans`,
        };
      });
  }, [items, focusColorantId, pinnedOverlays]);

  const allCurves = useMemo<CommCurveEntry[]>(() => {
    const entries: CommCurveEntry[] = [];
    let batchIdx = 0;
    const usedFamilyCounts = new Map<string, number>();

    const pushColorant = (cc: CommercialColorantRecord, overlayKey?: string) => {
      const idKey = cc._id || cc.slug;
      const validScans = (cc.viscoScans || []).filter((s) =>
        s.points?.some((p) => p.viscMpas != null)
      );
      if (validScans.length === 0) return;

      // Group scans by unique batchNumber on the scan or record
      const byBatch = new Map<string, { resolvedBatch: string; scans: ViscoQcScan[] }>();
      validScans.forEach((sc) => {
        const resolvedBatch =
          sc.batchNo ||
          (sc.extraFields?.["BatchNo"] && !sc.extraFields["BatchNo"].startsWith("---")
            ? sc.extraFields["BatchNo"]
            : "") ||
          cc.batchNumber ||
          cc.code;
        const bKey = `${overlayKey ? `ov:` : ""}${idKey}::batch:${resolvedBatch}`;
        const bucket = byBatch.get(bKey);
        if (bucket) bucket.scans.push(sc);
        else byBatch.set(bKey, { resolvedBatch, scans: [sc] });
      });

      byBatch.forEach(({ resolvedBatch, scans }, batchKey) => {
        const family = resolvePigmentHueFamily(
          {
            code: cc.code,
            name: cc.productName,
            pigmentIndex: cc.pigmentIndex,
            colorFamily: cc.colorFamily,
          },
          batchIdx++,
          usedFamilyCounts
        );
        const expanded: Array<{ sc: ViscoQcScan; scanIdx: number; exp: ReturnType<typeof expandScanForSelectedTemps>[number] }> = [];
        scans.forEach((sc, scanIdx) => {
          expandScanForSelectedTemps(sc, selectedTemps, cc.thermalProfile).forEach((exp) => {
            expanded.push({ sc, scanIdx, exp });
          });
        });

        expanded.forEach(({ sc, scanIdx, exp }, variantIdx) => {
          const outSc = exp.scan;
          const dateTag = formatCompactScanDate(outSc.capturedAt, cc.acquiredDate, outSc.measuredAt || `Scan ${scanIdx + 1}`);
          const timeTag = formatCompactScanTime(outSc.capturedAt);
          const sameGroupPeers = scans.filter((x) => {
            const d = formatCompactScanDate(x.capturedAt, cc.acquiredDate, x.measuredAt || `Scan`);
            return d === dateTag && Math.abs((x.tempC ?? 25) - (sc.tempC ?? 25)) <= 1.5;
          });
          const torqueQuality = assessScanTorqueQuality(
            sc,
            sameGroupPeers.length > 0 ? sameGroupPeers : scans
          );
          const shade = getBatchGradientShade(family, variantIdx, expanded.length);
          const pIdx = normalizePigmentIndex(cc.pigmentIndex);
          const displayCode = pIdx ? `${pIdx} · ${cc.code}` : cc.code;
          const tSuffix = exp.tempSel === "AS_IS" ? "asis" : `${exp.tempSel}c`;
          const isHist = scanIdx < scans.length - 1;

          entries.push({
            id: `${batchKey}::s${scanIdx}::${tSuffix}`,
            batchKey,
            overlayKey,
            code: displayCode,
            brand: cc.brand,
            productName: cc.productName,
            batchNumber: resolvedBatch,
            colorFamily: cc.colorFamily,
            pigmentIndex: cc.pigmentIndex,
            dateTag,
            timeTag,
            label: exp.isProjected
              ? `${displayCode} (${resolvedBatch}) · ${exp.targetTempC}°C (${exp.mode === "calibrated" ? "Cal" : "Est"})`
              : `${displayCode} (${cc.brand} · ${dateTag} · ${exp.tempTagShort})`,
            subLabel: `${cc.brand} ${cc.productName} · ${outSc.spindle} · ${exp.tempTagShort} · Batch ${resolvedBatch}`,
            isHistorical: isHist,
            isProjectedTemp: exp.isProjected,
            tempTagShort: exp.tempTagShort,
            scan: outSc,
            measuredTempC: exp.measuredTempC,
            thermalMode: exp.mode,
            measuredSg: cc.measuredSg ?? outSc.sampleDensityGcm3 ?? null,
            color: shade.shadeColor,
            baseColor: shade.baseColor,
            lightShade: shade.lightShade,
            darkShade: shade.darkShade,
            strokeWidth: !isHist && !exp.isProjected ? 2.6 : shade.strokeWidth,
            family,
            sortMs: extractScanSortMs(outSc, cc.acquiredDate, scanIdx),
            torqueQuality,
          });
        });
      });
    };

    const primarySet = new Set<string>();
    items.forEach((cc) => {
      const k = cc._id || cc.slug;
      if (focusColorantId) {
        if (k !== focusColorantId && cc.slug !== focusColorantId) return;
      } else if (familyFilter !== "ALL" && cc.colorFamily !== familyFilter) {
        return;
      }
      primarySet.add(k);
      pushColorant(cc);
    });

    pinnedOverlays.forEach((ovKey) => {
      const found = items.find((c) => (c._id || c.slug) === ovKey);
      if (found && !primarySet.has(found._id || found.slug)) {
        pushColorant(found, ovKey);
      }
    });

    return entries;
  }, [items, focusColorantId, familyFilter, pinnedOverlays, selectedTemps]);

  const uniqueBatchButtons = useMemo(() => {
    const map = new Map<
      string,
      {
        batchKey: string;
        overlayKey?: string;
        code: string;
        brand: string;
        batchNumber: string;
        baseColor: string;
        lightShade: string;
        darkShade: string;
        count: number;
      }
    >();
    allCurves.forEach((c) => {
      const cur = map.get(c.batchKey);
      if (!cur) {
        map.set(c.batchKey, {
          batchKey: c.batchKey,
          overlayKey: c.overlayKey,
          code: c.code,
          brand: c.brand,
          batchNumber: c.batchNumber,
          baseColor: c.baseColor,
          lightShade: c.lightShade,
          darkShade: c.darkShade,
          count: 1,
        });
      } else {
        cur.count += 1;
      }
    });
    return Array.from(map.values());
  }, [allCurves]);

  const [selectedBatchKeys, setSelectedBatchKeys] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [baselineId, setBaselineId] = useState<string>("");
  const [focusedCurveId, setFocusedCurveId] = useState<string | null>(null);
  const [soloCurveId, setSoloCurveId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedBatchKeys((prev) => {
      const valid = prev.filter((k) => uniqueBatchButtons.some((u) => u.batchKey === k));
      const newOvs = uniqueBatchButtons.filter((u) => u.overlayKey).map((u) => u.batchKey);
      if (focusColorantId) return uniqueBatchButtons.map((u) => u.batchKey);
      if (valid.length > 0) return Array.from(new Set([...valid, ...newOvs]));
      return uniqueBatchButtons.slice(0, 8).map((u) => u.batchKey);
    });
  }, [uniqueBatchButtons, focusColorantId]);

  useEffect(() => {
    setSelectedIds(
      allCurves.filter((c) => selectedBatchKeys.includes(c.batchKey)).map((c) => c.id)
    );
    setBaselineId((prev) => {
      if (prev && allCurves.some((c) => c.id === prev)) return prev;
      const bestAsIs =
        allCurves.find((c) => !c.isProjectedTemp && c.torqueQuality.level === "best") ||
        allCurves.find((c) => !c.isProjectedTemp && c.torqueQuality.level !== "warn") ||
        allCurves.find((c) => !c.isProjectedTemp);
      return bestAsIs?.id || allCurves[0]?.id || "";
    });
  }, [allCurves, selectedBatchKeys]);

  const activeCurves = useMemo(
    () => allCurves.filter((c) => selectedIds.includes(c.id)),
    [allCurves, selectedIds]
  );

  const effectiveSoloId =
    soloCurveId && activeCurves.some((c) => c.id === soloCurveId) ? soloCurveId : null;

  const displayedCurves = useMemo(
    () => (effectiveSoloId ? activeCurves.filter((c) => c.id === effectiveSoloId) : activeCurves),
    [activeCurves, effectiveSoloId]
  );

  const effectiveFocusedId =
    !effectiveSoloId && focusedCurveId && displayedCurves.some((c) => c.id === focusedCurveId)
      ? focusedCurveId
      : null;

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

  if (allCurves.length === 0) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 text-xs text-slate-600">
        No commercial POS ViscoQC 300 scans recorded in this view yet. Add a commercial colorant and pull its ViscoQC curve to plot multi-temperature market benchmarks.
      </div>
    );
  }

  const W = 1120;
  const H = 375;
  const PAD_L = 66;
  const PAD_R = 405;
  const PAD_T = 22;
  const PAD_B = 42;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const effectiveScale = metric === "deviation" || metric === "torque" ? "linear" : scaleMode;

  const allVals: number[] = [];
  displayedCurves.forEach((c) => {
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
    const pMax = positives.length ? Math.max(...positives) : 6000;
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
      ? [50, 100, 250, 500, 1000, 2500, 5000, 10000, 20000].filter((t) => t >= minY && t <= maxY)
      : [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round((f * maxY) / 100) * 100);

  const unitSuffix =
    metric === "deviation" ? "%" : metric === "torque" ? "%" : metric === "kinVisc" ? " mm²/s" : " mPa·s";

  const familyChoices = useMemo(
    () => ["ALL", ...Array.from(new Set(items.map((c) => c.colorFamily)))],
    [items]
  );

  return (
    <div className="bg-white border border-indigo-200 rounded-xl shadow-xs overflow-hidden text-xs">
      {/* Dark Indigo Toolbar */}
      <div className="px-4 py-2.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold">
          <BarChart3 className="w-4 h-4 text-emerald-300" />
          <span>
            {focusColorantId && allCurves[0]
              ? `${allCurves[0].brand} ${allCurves[0].code} — Multi-Temp & Batch ViscoQC Curve (10 → 100 rpm)`
              : "Commercial POS Market Colorants — Master ViscoQC Reference Graph (10 → 100 rpm)"}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-800 text-[10px] font-mono">
            {activeCurves.length} / {allCurves.length} lines
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {!focusColorantId && familyChoices.length > 2 && (
            <select
              value={familyFilter}
              onChange={(e) => setFamilyFilter(e.target.value)}
              className="rounded-lg border border-indigo-700 bg-indigo-900 text-white px-2 py-0.5 font-semibold"
            >
              {familyChoices.map((f) => (
                <option key={f} value={f}>
                  {f === "ALL" ? "All Color Families" : f}
                </option>
              ))}
            </select>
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

          <div className="inline-flex flex-wrap items-center rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900">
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
            <input
              type="number"
              min={15}
              max={50}
              step={1}
              value={tempDraft}
              placeholder="+°C"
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
              marketScanCount={marketCount}
            />
          )}
        </div>
      </div>

      {metric === "dynVisc" && <ShearBandInfoBanner spec={activeBandSpec} />}

      {selectedTemps.some((t) => t !== "AS_IS") &&
        (() => {
          const numericTemps = selectedTemps.filter((t): t is number => typeof t === "number");
          const hasHot = numericTemps.some((t) => t > 35);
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
                      {t === "AS_IS"
                        ? "As-Is (Measured)"
                        : z.zone === "hot-extender"
                        ? `⚠️ ${t}°C Hot Floor`
                        : `${t}°C Safe`}
                    </span>
                  );
                })}
              </div>
              <span className="text-[10.5px] opacity-90">
                {hasHot ? hotNote.detail : safeNote.detail}
              </span>
            </div>
          );
        })()}

      {(availableOverlayOptions.length > 0 || pinnedOverlays.length > 0) && (
        <div className="px-4 py-2 bg-teal-50/70 border-b border-teal-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-teal-950">Compare With Other Market Colorants:</span>
            <select
              value={overlaySelect}
              onChange={(e) => setOverlaySelect(e.target.value)}
              className="border border-teal-300 rounded-md px-2 py-1 bg-white text-slate-900 font-medium max-w-md"
            >
              <option value="">-- Select commercial colorant to overlay --</option>
              {availableOverlayOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (overlaySelect && !pinnedOverlays.includes(overlaySelect)) {
                  setPinnedOverlays((p) => [...p, overlaySelect]);
                  setOverlaySelect("");
                }
              }}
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
              <X className="w-3 h-3" /> Clear Overlays ({pinnedOverlays.length})
            </button>
          )}
        </div>
      )}

      {/* Compact Colorants / Batches + Baseline + Collapsible Lines Drawer */}
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {uniqueBatchButtons.length > 0 && (
              <>
                <span className="text-[10px] font-bold uppercase text-slate-500 mr-0.5">
                  Colorants:
                </span>
                {uniqueBatchButtons.map((b) => {
                  const active = selectedBatchKeys.includes(b.batchKey);
                  return (
                    <span key={b.batchKey} className="inline-flex items-center">
                      <button
                        type="button"
                        onClick={() => toggleBatchButton(b.batchKey)}
                        title={`${b.brand} ${b.code} (${b.batchNumber})`}
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10.5px] font-bold cursor-pointer transition ${
                          active
                            ? "bg-white text-slate-900 shadow-xs"
                            : "bg-slate-100 text-slate-400 border-slate-200 opacity-70 hover:opacity-100"
                        }`}
                        style={active ? { borderColor: b.baseColor } : undefined}
                      >
                        <span
                          className="w-3.5 h-2 rounded-full shrink-0"
                          style={{ background: `linear-gradient(to right, ${b.lightShade}, ${b.darkShade})` }}
                        />
                        <span>{b.code}</span>
                        {active && <Check className="w-2.5 h-2.5 text-emerald-700" />}
                      </button>
                      {b.overlayKey && (
                        <button
                          type="button"
                          onClick={() => setPinnedOverlays((p) => p.filter((x) => x !== b.overlayKey))}
                          className="ml-0.5 p-0.5 rounded-full hover:bg-rose-100 text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  );
                })}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLinesDrawer((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[10.5px] font-bold cursor-pointer transition ${
                showLinesDrawer
                  ? "bg-indigo-700 text-white border-indigo-700"
                  : "bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
              }`}
            >
              <span>
                Lines ({activeCurves.length}/{allCurves.filter((c) => selectedBatchKeys.includes(c.batchKey)).length})
              </span>
              {showLinesDrawer ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <label className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-700">
              <span>Baseline:</span>
              <select
                value={baselineCurve?.id || ""}
                onChange={(e) => setBaselineId(e.target.value)}
                className="border border-slate-300 rounded-md px-1.5 py-0.5 bg-white font-semibold max-w-[230px]"
              >
                {allCurves.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.torqueQuality.level === "warn" ? "? " : c.torqueQuality.level === "best" ? "✓ " : ""}
                    {c.code} · {c.dateTag.replace(/\s+20\d{2}$/, "")} ({c.scan.spindle} {c.scan.tempC ?? "?"}°C · Tq {c.torqueQuality.tqRangeLabel})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {showLinesDrawer && (
          <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-slate-200/80">
            {allCurves
              .filter((c) => selectedBatchKeys.includes(c.batchKey))
              .map((c) => {
                const active = selectedIds.includes(c.id);
                const compactText = `${c.code} · ${c.scan.spindle} · ${c.dateTag.replace(/\s+20\d{2}$/, "")} · ${c.scan.tempC ?? "?"}°C`;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCurve(c.id)}
                    title={c.subLabel}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer transition ${
                      active
                        ? "bg-white text-slate-900 shadow-xs"
                        : "bg-slate-100 text-slate-400 border-slate-200 opacity-70 hover:opacity-100"
                    }`}
                    style={active ? { borderColor: c.color } : undefined}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    <span>{compactText}</span>
                    {c.torqueQuality.level === "best" && (
                      <span
                        title={c.torqueQuality.reason}
                        className="px-1 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold"
                      >
                        ✓ Best Tq
                      </span>
                    )}
                    {c.torqueQuality.level === "warn" && (
                      <span
                        title={c.torqueQuality.reason}
                        className="inline-flex items-center gap-0.5 text-[9px] font-bold text-red-700"
                      >
                        <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-red-600 text-white font-black text-[8.5px] leading-none">
                          ?
                        </span>
                        {c.torqueQuality.badgeText.replace(/\s*\(.*\)$/, "")}
                      </span>
                    )}
                    {active && <Check className="w-2.5 h-2.5 text-emerald-700" />}
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {effectiveSoloId && displayedCurves[0] && (
        <div className="px-4 py-1.5 bg-indigo-50 border-b border-indigo-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-indigo-950">
            <span className="px-1.5 py-0.5 rounded bg-indigo-700 text-white text-[10px] font-bold">
              SOLO 1 LINE
            </span>
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: displayedCurves[0].color }} />
            <span className="font-bold">{displayedCurves[0].label}</span>
            <span className="text-indigo-700 font-mono text-[10.5px]">
              ({displayedCurves[0].scan.spindle} · Tq {displayedCurves[0].torqueQuality.tqRangeLabel})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSoloCurveId(null)}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white hover:bg-indigo-100 border border-indigo-300 text-indigo-900 font-bold cursor-pointer"
          >
            <X className="w-3 h-3" /> Show All Lines ({activeCurves.length})
          </button>
        </div>
      )}

      {/* SVG Plot */}
      <div className="p-3 bg-white overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full min-w-[760px] h-auto select-none"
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
            setFocusedCurveId(null);
          }}
        >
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
            ViscoQC 300 Speed (rpm) — Light shade = earlier/projected, Dark shade = primary As-Is reading
          </text>

          <rect
            x={PAD_L - 18}
            y={PAD_T - 6}
            width={plotW + 36}
            height={plotH + 12}
            fill="transparent"
            className="cursor-crosshair"
            onMouseEnter={() => setFocusedCurveId(null)}
          />
          {(() => {
            const rawEnds = displayedCurves
              .map((c) => {
                const pts: { idx: number; rpm: number; val: number; x: number; y: number }[] = [];
                RPMS.forEach((rpm, idx) => {
                  const v = getScanValue(c.scan, rpm, metric, c.measuredSg, baselineCurve?.scan);
                  if (v != null && (effectiveScale === "linear" || v > 0)) {
                    pts.push({ idx, rpm, val: v, x: xPos(idx), y: yPos(v) });
                  }
                });
                const lastPt = pts[pts.length - 1];
                return { c, pts, lastPt };
              })
              .filter((e) => e.pts.length > 0 && e.lastPt);

            const callouts = computeCalloutLayouts(
              rawEnds.map((e) => ({
                rawX: e.lastPt.x,
                rawY: e.lastPt.y,
                isCompact: e.c.isProjectedTemp,
              })),
              {
                minY: PAD_T + 10,
                maxY: H - PAD_B + 12,
                plotRight: W - PAD_R,
                gutterWidth: 52,
              }
            );

            return rawEnds.map(({ c, pts, lastPt }, curveIdx) => {
              const layout = callouts[curveIdx];
              const labelY = layout ? layout.labelY : lastPt.y;
              const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
              const formattedEndVal =
                metric === "deviation"
                  ? `${lastPt.val > 0 ? `+${lastPt.val}` : lastPt.val}%`
                  : metric === "torque"
                  ? `${lastPt.val}%`
                  : `${lastPt.val.toLocaleString()}${unitSuffix}`;
              const formattedEnd =
                lastPt.rpm < 100
                  ? `${formattedEndVal} @${lastPt.rpm} (>>>)`
                  : formattedEndVal;
              const isFocused = effectiveFocusedId === c.id;
              const isSolo = effectiveSoloId === c.id || displayedCurves.length === 1;
              const curveOpacity = effectiveFocusedId ? (isFocused ? 1 : 0.14) : 1;
              const activeStrokeW = isFocused || isSolo ? Math.max(c.strokeWidth, 2.8) : c.strokeWidth;
              const showCurveValues = showAllValues || isFocused || isSolo;

              return (
                <g
                  key={c.id}
                  opacity={curveOpacity}
                  className="cursor-pointer"
                  onMouseEnter={() => setFocusedCurveId(c.id)}
                  onMouseLeave={() => setFocusedCurveId((prev) => (prev === c.id ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSoloCurveId((prev) => (prev === c.id ? null : c.id));
                    setFocusedCurveId(null);
                  }}
                >
                  <path d={pathD} fill="none" stroke="transparent" strokeWidth={14} />
                  <path
                    d={pathD}
                    fill="none"
                    stroke={c.color}
                    strokeWidth={activeStrokeW}
                    strokeDasharray={
                      c.isProjectedTemp ? "4 2" : c.isHistorical ? "5 3" : undefined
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
                        <circle cx={p.x} cy={p.y} r={9} fill="transparent" />
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={isHovPt ? 5.2 : isFocused ? 4 : 3.3}
                          fill={c.isHistorical || c.isProjectedTemp ? "#ffffff" : c.color}
                          stroke={c.color}
                          strokeWidth={isHovPt ? 2.2 : 1.6}
                        />
                        {(isHovPt && (displayedCurves.length === 1 || isFocused)) || showCurveValues ? (
                          <g pointerEvents="none">
                            <rect
                              x={pillX}
                              y={pillY}
                              width={pillW}
                              height={pillH}
                              rx={isHovPt ? 4 : 3}
                              fill="#ffffff"
                              fillOpacity={isHovPt ? 1 : 0.94}
                              stroke={c.color}
                              strokeOpacity={isHovPt ? 1 : 0.65}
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
                    stroke={c.color}
                    strokeWidth={1.25}
                    opacity={0.85}
                  />
                  <circle cx={layout.anchorX} cy={labelY} r={2.3} fill={c.color} />
                  {c.isProjectedTemp ? (
                    <text x={layout.textX} y={labelY + 3} fontSize="9.2" fontWeight="700" fill={c.color}>
                      {c.batchNumber} · {c.scan.tempC}°C ({c.thermalMode === "calibrated" ? "Cal" : "Est"}) ·{" "}
                      {formattedEnd}
                    </text>
                  ) : (
                    <g>
                      <title>{c.torqueQuality.reason}</title>
                      {c.torqueQuality.level === "warn" && (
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
                        x={c.torqueQuality.level === "warn" ? layout.textX + 14 : layout.textX}
                        y={labelY - 1}
                        fontSize="9.6"
                        fontWeight="700"
                        fill={c.color}
                      >
                        <tspan>
                          {c.brand} {c.code} · {c.dateTag.replace(/\s+20\d{2}$/, "")} · {formattedEnd}
                        </tspan>
                        <tspan x={layout.textX} dy="11.5" fontSize="8.5" fontWeight="600" opacity="0.92">
                          {c.scan.spindle} · {c.tempTagShort.replace(/^As-Is \(|\)$/g, "")} · {c.batchNumber}
                          {c.timeTag ? ` · ${c.timeTag}` : ""} ·{" "}
                        </tspan>
                        {c.torqueQuality.level === "best" && (
                          <tspan fontSize="8.5" fontWeight="800" fill="#047857">
                            {c.torqueQuality.svgTag}
                          </tspan>
                        )}
                        {c.torqueQuality.level === "warn" && (
                          <tspan fontSize="8.5" fontWeight="800" fill="#dc2626">
                            {c.torqueQuality.svgTag}
                          </tspan>
                        )}
                        {c.torqueQuality.level === "ok" && (
                          <tspan fontSize="8.5" fontWeight="700" opacity="0.85">
                            Tq {c.torqueQuality.tqRangeLabel}
                          </tspan>
                        )}
                      </text>
                    </g>
                  )}
                </g>
              );
            });
          })()}

          {/* Single Unified Non-Overlapping Hover Card */}
          {hoverRpm != null && displayedCurves.length >= 2 && !effectiveFocusedId && (() => {
            const hoverIdx = RPMS.indexOf(hoverRpm as (typeof RPMS)[number]);
            if (hoverIdx < 0) return null;
            const hoverX = xPos(hoverIdx);
            const singleBatch = new Set(displayedCurves.map((c) => c.batchKey)).size === 1;
            const rows = displayedCurves
              .map((c) => {
                const val = getScanValue(c.scan, hoverRpm, metric, c.measuredSg, baselineCurve?.scan);
                const tq = c.scan.points?.find((p) => p.rpm === hoverRpm)?.torquePct;
                const rowLabel = singleBatch
                  ? c.isProjectedTemp
                    ? `${c.scan.tempC}°C (${c.thermalMode === "calibrated" ? "Cal" : "Est"})`
                    : `As-Is (${c.scan.tempC ?? 25}°C · ${c.dateTag})`
                  : c.isProjectedTemp
                  ? `${c.code} (${c.batchNumber}) · ${c.scan.tempC}°C`
                  : `${c.code} · As-Is (${c.scan.tempC ?? 25}°C)`;
                return { c, val, tq, rowLabel };
              })
              .sort((a, b) => (b.val ?? -Infinity) - (a.val ?? -Infinity));

            const uniqueTqs = Array.from(new Set(rows.map((r) => r.tq).filter((x) => x != null)));
            const maxLeftChars = Math.max(12, ...rows.map((r) => r.rowLabel.length));
            const cardW = Math.min(
              plotW - 12,
              Math.max(singleBatch ? 290 : 340, Math.ceil(maxLeftChars * 5.6 + 135))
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
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })()}
        </svg>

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
                ? displayedCurves.filter((c) => c.id === effectiveFocusedId)
                : displayedCurves
              ).map((c) => {
                const v = getScanValue(c.scan, hoverRpm, metric, c.measuredSg, baselineCurve?.scan);
                const singleBatch = uniqueBatchButtons.length === 1;
                const shortName = c.isProjectedTemp
                  ? singleBatch
                    ? `${c.scan.tempC}°C:`
                    : `${c.code} ${c.scan.tempC}°C:`
                  : singleBatch
                  ? `As-Is (${c.scan.tempC ?? 25}°C):`
                  : `${c.code} As-Is (${c.scan.tempC ?? 25}°C):`;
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
                  </span>
                );
              })}
            </>
          ) : effectiveFocusedId ? (
            (() => {
              const fc = displayedCurves.find((c) => c.id === effectiveFocusedId);
              if (!fc) return null;
              return (
                <span className="font-medium text-indigo-950">
                  <strong>{fc.label}</strong> · {fc.scan.spindle} · Tq {fc.torqueQuality.tqRangeLabel} — Click line or label to lock Single-Line Solo view.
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

      {/* Summary & LSV/MSV/HSV Comparison Table */}
      <div className="border-t border-slate-200 overflow-x-auto">
        <table className="w-full min-w-[1040px] text-[11px]">
          <thead>
            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-semibold text-left">
              <th className="py-2 px-3">Commercial Colorant · Brand · Batch</th>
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
              <th className="py-2 px-3 text-right whitespace-nowrap">
                Power-Law n · KU
                <RheologyInfoButton
                  topic="powerLaw"
                  onClick={setHelpTopic}
                  title="Explain Power-Law n & Est. KU"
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
              const ratio = v10 != null && v100 != null && v100 > 0 ? (v10 / v100).toFixed(2) : "—";
              const isBase = baselineCurve?.id === c.id;
              const isRowSolo = effectiveSoloId === c.id;

              return (
                <tr
                  key={c.id}
                  onMouseEnter={() => {
                    if (!effectiveSoloId) setFocusedCurveId(c.id);
                  }}
                  onMouseLeave={() => setFocusedCurveId((prev) => (prev === c.id ? null : prev))}
                  className={
                    isRowSolo
                      ? "bg-indigo-100/70 ring-1 ring-inset ring-indigo-400"
                      : isBase
                      ? "bg-indigo-50/50"
                      : "hover:bg-slate-50"
                  }
                >
                  <td className="py-1.5 px-3 font-sans">
                    <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-900">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                      <span>{c.label}</span>
                      <button
                        type="button"
                        onClick={() => setSoloCurveId((prev) => (prev === c.id ? null : c.id))}
                        title={isRowSolo ? "Exit Solo and show all lines" : "Isolate this single line on graph"}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold border cursor-pointer transition ${
                          isRowSolo
                            ? "bg-indigo-700 text-white border-indigo-700"
                            : "bg-white hover:bg-indigo-50 text-indigo-700 border-indigo-300"
                        }`}
                      >
                        {isRowSolo ? "✓ Soloing" : "Solo"}
                      </button>
                      {c.torqueQuality.level === "best" && (
                        <span
                          title={c.torqueQuality.reason}
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9.5px] font-bold"
                        >
                          ✓ {c.torqueQuality.badgeText}
                        </span>
                      )}
                      {c.torqueQuality.level === "warn" && (
                        <span
                          title={c.torqueQuality.reason}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-50 text-red-800 border border-red-300 text-[9.5px] font-bold"
                        >
                          <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-red-600 text-white text-[9px] font-black leading-none">
                            ?
                          </span>
                          {c.torqueQuality.badgeText}
                        </span>
                      )}
                      {c.torqueQuality.level === "ok" && (
                        <span
                          title={c.torqueQuality.reason}
                          className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300 text-[9.5px] font-semibold"
                        >
                          {c.torqueQuality.badgeText}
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
                    <div>
                      {c.scan.spindle} · {c.tempTagShort} · SG {c.measuredSg ?? "—"}
                    </div>
                    <div
                      title={c.torqueQuality.reason}
                      className={`text-[9.5px] font-bold ${
                        c.torqueQuality.level === "best"
                          ? "text-emerald-700"
                          : c.torqueQuality.level === "warn"
                          ? "text-red-700"
                          : "text-slate-500"
                      }`}
                    >
                      {c.torqueQuality.level === "warn" ? "? " : c.torqueQuality.level === "best" ? "✓ " : ""}
                      Tq {c.torqueQuality.tqRangeLabel}
                    </div>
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
                  <td className="py-1.5 px-3 text-right">
                    n={deriv.powerLawN ?? "—"} · {deriv.estStormerKu ?? "—"} KU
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
