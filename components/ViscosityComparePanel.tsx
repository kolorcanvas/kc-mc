"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BarChart3, Check } from "lucide-react";
import {
  STANDARD_VISCOQC_RPMS,
  type ExperimentRecord,
  type ViscoQcScan,
} from "@/lib/experimentTypes";

interface ViscosityComparePanelProps {
  records: ExperimentRecord[];
  title?: string;
  compact?: boolean;
  showExtenderZone?: boolean;
}

const RPMS = STANDARD_VISCOQC_RPMS;

const OUR_PALETTE = [
  "#4338ca", // indigo-700
  "#be123c", // rose-700
  "#7e22ce", // purple-700
  "#0369a1", // sky-700
  "#0f766e", // teal-700
];

const MASTER_PALETTE = [
  "#059669", // emerald-600 (2 um Base)
  "#0284c7", // sky-600 (5 um 2050N Base)
  "#0f766e", // teal-700
];

const COMMERCIAL_PALETTE = [
  "#d97706", // amber-600
  "#dc2626", // red-600
  "#ea580c", // orange-600
];

function formatSeriesLabel(rec: ExperimentRecord): string {
  if (rec.targetScope === "commercial-benchmark") {
    return `${rec.commercialBrand || "Market"} ${rec.commercialProductName || rec.batchCode}`;
  }
  if (rec.targetScope === "master-extender-base" || rec.pasteId === "MASTER-BASE") {
    if (rec.batchCode === "MC-BASE-40-2UM-83MCB") return "40% Base · 2 µm (83 MCB)";
    if (rec.batchCode === "MC-BASE-40-2050N-84MCB") return "40% Base · 5 µm 2050N (84 MCB)";
    const micron = rec.talcGrade === "2um" ? "2 µm" : "5 µm";
    return `${rec.extenderBase?.talc ?? 40}% Base · ${micron} (${rec.batchCode})`;
  }
  return `${rec.batchCode} (${rec.pasteCode})`;
}

function getScanForTiming(
  rec: ExperimentRecord,
  timing: "24h" | "0h"
): ViscoQcScan | null {
  const primary = timing === "24h" ? rec.outputs?.visco24h : rec.outputs?.visco0h;
  const fallback = timing === "24h" ? rec.outputs?.visco0h : rec.outputs?.visco24h;
  const hasPrimary = Boolean(primary?.points?.some((p) => p.viscMpas != null));
  if (hasPrimary && primary) return primary;
  const hasFallback = Boolean(fallback?.points?.some((p) => p.viscMpas != null));
  return hasFallback && fallback ? fallback : null;
}

function getPointVal(scan: ViscoQcScan | null, rpm: number): number | null {
  if (!scan?.points) return null;
  const found = scan.points.find((p) => p.rpm === rpm);
  return found?.viscMpas ?? null;
}

export default function ViscosityComparePanel({
  records,
  title = "ViscoQC 300 Viscosity Comparison Graph & Table (Factory vs. Commercial Refs)",
  compact = false,
  showExtenderZone = false,
}: ViscosityComparePanelProps) {
  const [timing, setTiming] = useState<"24h" | "0h">("24h");
  const [scaleMode, setScaleMode] = useState<"linear" | "log">("linear");
  const [showPumpCeiling, setShowPumpCeiling] = useState<boolean>(true);
  const [hoverRpm, setHoverRpm] = useState<number | null>(null);

  const plottableRecords = useMemo(() => {
    return records.filter((rec) => getScanForTiming(rec, timing) !== null);
  }, [records, timing]);

  const [selectedCodes, setSelectedCodes] = useState<string[]>(() =>
    plottableRecords.slice(0, 6).map((r) => r.batchCode)
  );
  const [baselineCode, setBaselineCode] = useState<string>(() => {
    const firstMarket = plottableRecords.find(
      (r) => r.targetScope === "commercial-benchmark"
    );
    return firstMarket?.batchCode || plottableRecords[0]?.batchCode || "";
  });

  useEffect(() => {
    setSelectedCodes((prev) => {
      const valid = prev.filter((c) => plottableRecords.some((r) => r.batchCode === c));
      if (valid.length > 0) return valid;
      return plottableRecords.slice(0, 6).map((r) => r.batchCode);
    });
    setBaselineCode((prev) => {
      if (prev && plottableRecords.some((r) => r.batchCode === prev)) return prev;
      const mkt = plottableRecords.find((r) => r.targetScope === "commercial-benchmark");
      return mkt?.batchCode || plottableRecords[0]?.batchCode || "";
    });
  }, [plottableRecords]);

  const activeSeries = useMemo(() => {
    let ourIdx = 0;
    let mktIdx = 0;
    let mstIdx = 0;
    return plottableRecords
      .filter((r) => selectedCodes.includes(r.batchCode))
      .map((rec) => {
        const isCommercial = rec.targetScope === "commercial-benchmark";
        const isMaster =
          rec.targetScope === "master-extender-base" || rec.pasteId === "MASTER-BASE";
        const color = isCommercial
          ? COMMERCIAL_PALETTE[mktIdx++ % COMMERCIAL_PALETTE.length]
          : isMaster
          ? MASTER_PALETTE[mstIdx++ % MASTER_PALETTE.length]
          : OUR_PALETTE[ourIdx++ % OUR_PALETTE.length];
        const scan = getScanForTiming(rec, timing)!;
        const label = formatSeriesLabel(rec);
        const is5umMaster = isMaster && rec.talcGrade === "2050n";
        return { rec, scan, color, isCommercial, isMaster, is5umMaster, label };
      });
  }, [plottableRecords, selectedCodes, timing]);

  const baselineSeries = useMemo(() => {
    return (
      activeSeries.find((s) => s.rec.batchCode === baselineCode) ||
      activeSeries[0] ||
      null
    );
  }, [activeSeries, baselineCode]);

  const toggleCode = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  if (plottableRecords.length === 0) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 text-xs text-slate-600">
        No ViscoQC 300 curve data recorded yet in this selection. Add measured <code>10 → 100 rpm</code> values to
        either a <strong>Commercial Reference (AP)</strong> or <strong>Our Lab Trial</strong> to unlock the comparison
        graph &amp; table.
      </div>
    );
  }

  // SVG chart geometry — evenly spaced every 10 RPM (10..100) + right margin for direct curve labels
  const W = 900;
  const H = compact ? 275 : 315;
  const PAD_L = 62;
  const PAD_R = 178;
  const PAD_T = 22;
  const PAD_B = 38;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const allVals: number[] = [];
  activeSeries.forEach((s) => {
    RPMS.forEach((rpm) => {
      const v = getPointVal(s.scan, rpm);
      if (v != null && v > 0) allVals.push(v);
    });
  });

  const rawMax = allVals.length ? Math.max(...allVals) : 4500;
  const rawMin = allVals.length ? Math.min(...allVals) : 300;
  const maxY = Math.ceil((rawMax * 1.12) / 500) * 500;
  const minLog = Math.max(50, Math.floor(rawMin * 0.7));

  const xPos = (rpmIdx: number) => PAD_L + (rpmIdx / (RPMS.length - 1)) * plotW;

  const yPos = (val: number) => {
    if (scaleMode === "log") {
      const lo = Math.log10(minLog);
      const hi = Math.log10(Math.max(minLog + 100, maxY));
      const clamped = Math.max(minLog, Math.min(maxY, val));
      const frac = (Math.log10(clamped) - lo) / (hi - lo);
      return PAD_T + plotH - frac * plotH;
    }
    const frac = Math.max(0, Math.min(1, val / maxY));
    return PAD_T + plotH - frac * plotH;
  };

  const yTicks =
    scaleMode === "log"
      ? [100, 250, 500, 1000, 2000, 4000, 6000].filter((t) => t >= minLog && t <= maxY)
      : [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round((f * maxY) / 50) * 50);

  return (
    <div className="bg-white border border-indigo-200 rounded-xl shadow-xs overflow-hidden text-xs">
      {/* Toolbar Header */}
      <div className="px-4 py-2.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold">
          <BarChart3 className="w-4 h-4 text-indigo-300" />
          <span>{title}</span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-800 text-[10px] font-mono">
            {activeSeries.length} / {plottableRecords.length} curves shown
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <div className="inline-flex rounded-lg overflow-hidden border border-indigo-700 bg-indigo-900">
            {(["24h", "0h"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTiming(t)}
                className={`px-2 py-0.5 font-semibold cursor-pointer ${
                  timing === t ? "bg-emerald-500 text-slate-950" : "text-indigo-200 hover:bg-indigo-800"
                }`}
              >
                {t === "24h" ? "24 h Baseline" : "0 h Fresh"}
              </button>
            ))}
          </div>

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

          <button
            type="button"
            onClick={() => setShowPumpCeiling((b) => !b)}
            className={`px-2 py-0.5 rounded-lg border font-semibold cursor-pointer ${
              showPumpCeiling
                ? "bg-teal-600 border-teal-400 text-white"
                : "bg-indigo-900 border-indigo-700 text-indigo-200"
            }`}
          >
            {showPumpCeiling ? "✓ Limit Line On" : "Limit Line Off"}
          </button>
        </div>
      </div>

      {/* Series Selector Pills + Baseline Picker */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-1">
            Plot Curves:
          </span>
          {plottableRecords.map((rec) => {
            const active = selectedCodes.includes(rec.batchCode);
            const isMkt = rec.targetScope === "commercial-benchmark";
            const matched = activeSeries.find((s) => s.rec.batchCode === rec.batchCode);
            return (
              <button
                key={rec.batchCode}
                type="button"
                onClick={() => toggleCode(rec.batchCode)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer transition ${
                  active
                    ? isMkt
                      ? "bg-amber-100 border-amber-400 text-amber-950"
                      : "bg-indigo-100 border-indigo-400 text-indigo-950"
                    : "bg-white border-slate-300 text-slate-500 hover:bg-slate-100"
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: matched?.color || "#94a3b8" }}
                />
                <span>{formatSeriesLabel(rec)}</span>
                {active && <Check className="w-3 h-3" />}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-1.5 text-[11px]">
          <span className="font-semibold text-slate-600">Compare Δ vs:</span>
          <select
            value={baselineSeries?.rec.batchCode || ""}
            onChange={(e) => setBaselineCode(e.target.value)}
            className="border border-slate-300 rounded px-2 py-0.5 bg-white font-mono text-[11px]"
          >
            {activeSeries.map((s) => (
              <option key={s.rec.batchCode} value={s.rec.batchCode}>
                {s.isCommercial ? `[MKT] ${s.label}` : s.rec.batchCode}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* SVG Rheology Curve Chart */}
      <div className="p-3 sm:p-4 bg-white">
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full min-w-[640px] h-auto select-none"
            role="img"
            aria-label="ViscoQC 300 Viscosity Comparison Chart (10 to 100 rpm)"
          >
            {/* Reference Lines */}
            {showPumpCeiling && (
              <g>
                {showExtenderZone && maxY >= 1200 && (
                  <>
                    <rect
                      x={PAD_L}
                      y={yPos(Math.min(2000, maxY))}
                      width={plotW}
                      height={Math.max(2, yPos(1000) - yPos(Math.min(2000, maxY)))}
                      fill="#14b8a6"
                      fillOpacity={0.09}
                    />
                    <text
                      x={W - PAD_R - 4}
                      y={yPos(Math.min(2000, maxY)) + 12}
                      textAnchor="end"
                      fontSize={9}
                      fontWeight={700}
                      fill="#0f766e"
                    >
                      Colanyl MS 531 Extender Zone (1,000–2,000 mPa·s)
                    </text>
                  </>
                )}

                {!showExtenderZone && (
                  <>
                    <line
                      x1={PAD_L}
                      x2={W - PAD_R}
                      y1={yPos(1100)}
                      y2={yPos(1100)}
                      stroke="#ef4444"
                      strokeWidth={1}
                      strokeDasharray="4 4"
                      opacity={0.55}
                    />
                    <text
                      x={W - PAD_R - 4}
                      y={yPos(1100) - 4}
                      textAnchor="end"
                      fontSize={9}
                      fontWeight={600}
                      fill="#b91c1c"
                    >
                      100 rpm POS Pump Ceiling (≤ 1,100 mPa·s)
                    </text>
                  </>
                )}
              </g>
            )}

            {/* Horizontal Grid Lines & Y Labels */}
            {yTicks.map((tick) => {
              const yy = yPos(tick);
              return (
                <g key={tick}>
                  <line
                    x1={PAD_L}
                    x2={W - PAD_R}
                    y1={yy}
                    y2={yy}
                    stroke="#e2e8f0"
                    strokeWidth={1}
                  />
                  <text
                    x={PAD_L - 8}
                    y={yy + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill="#475569"
                    fontFamily="monospace"
                  >
                    {tick.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {/* Vertical Grid Lines & X Labels for EVERY 10 RPM (10 to 100) */}
            {RPMS.map((rpm, idx) => {
              const xx = xPos(idx);
              const isHov = hoverRpm === rpm;
              return (
                <g
                  key={rpm}
                  onMouseEnter={() => setHoverRpm(rpm)}
                  onMouseLeave={() => setHoverRpm(null)}
                >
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
                    y={H - 12}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={isHov ? 700 : 600}
                    fill={isHov ? "#312e81" : "#334155"}
                    fontFamily="monospace"
                  >
                    {rpm}
                  </text>
                  <rect
                    x={xx - plotW / 20}
                    y={PAD_T}
                    width={plotW / 10}
                    height={plotH}
                    fill="transparent"
                  />
                </g>
              );
            })}
            <text
              x={W - PAD_R}
              y={H - 2}
              textAnchor="end"
              fontSize={9}
              fill="#64748b"
              fontFamily="sans-serif"
            >
              Speed (rpm · 10 → 100)
            </text>

            {/* Axes */}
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

            {/* Curves & Direct Collision-Free End Labels */}
            {(() => {
              const rawEnds = activeSeries
                .map((s) => {
                  const pts = RPMS.map((rpm, idx) => {
                    const v = getPointVal(s.scan, rpm);
                    return v != null ? { rpm, v, x: xPos(idx), y: yPos(v) } : null;
                  }).filter(
                    (p): p is { rpm: (typeof RPMS)[number]; v: number; x: number; y: number } =>
                      p !== null
                  );
                  const lastPt = pts[pts.length - 1];
                  return { s, pts, lastPt, labelY: lastPt ? lastPt.y : PAD_T };
                })
                .filter((item) => item.pts.length > 0 && item.lastPt);

              // Spread overlapping right-hand end labels by at least 14px vertically
              const sortedLabels = [...rawEnds].sort((a, b) => a.labelY - b.labelY);
              for (let i = 1; i < sortedLabels.length; i++) {
                const prevY = sortedLabels[i - 1].labelY;
                if (sortedLabels[i].labelY - prevY < 15) {
                  sortedLabels[i].labelY = prevY + 15;
                }
              }

              return rawEnds.map(({ s, pts, lastPt, labelY }) => {
                const d = pts
                  .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                  .join(" ");

                return (
                  <g key={s.rec.batchCode}>
                    <path
                      d={d}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={s.isCommercial ? 2.6 : 2.5}
                      strokeDasharray={
                        s.isCommercial ? "7 4" : s.is5umMaster ? "3 3" : undefined
                      }
                    />
                    {pts.map((p) => {
                      const showNum = hoverRpm === p.rpm || p.rpm === 10;
                      return (
                        <g key={p.rpm}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={hoverRpm === p.rpm ? 5 : 3.6}
                            fill={s.isCommercial || s.is5umMaster ? "#ffffff" : s.color}
                            stroke={s.color}
                            strokeWidth={2.2}
                          />
                          {showNum && (
                            <text
                              x={p.rpm === 10 ? p.x + 6 : p.x}
                              y={p.y - 7}
                              textAnchor={p.rpm === 10 ? "start" : "middle"}
                              fontSize={8.5}
                              fontWeight={700}
                              fill={s.color}
                              fontFamily="monospace"
                            >
                              {p.v}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* Direct End-of-Line Tag on Right Margin */}
                    <line
                      x1={lastPt.x + 4}
                      y1={lastPt.y}
                      x2={W - PAD_R + 10}
                      y2={labelY}
                      stroke={s.color}
                      strokeWidth={1}
                      opacity={0.75}
                    />
                    <text
                      x={W - PAD_R + 13}
                      y={labelY + 3}
                      fontSize={9}
                      fontWeight={700}
                      fill={s.color}
                      fontFamily="sans-serif"
                    >
                      {s.label} ({lastPt.v})
                    </text>
                  </g>
                );
              });
            })()}
          </svg>
        </div>

        {/* Legend Pills */}
        <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap gap-3 text-[11px]">
          {activeSeries.map((s) => (
            <div key={s.rec.batchCode} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-5 h-0.5"
                style={{
                  borderTop: `3px ${s.isCommercial ? "dashed" : "solid"} ${s.color}`,
                }}
              />
              <span className="font-bold text-slate-800">{s.label}</span>
              <span className="text-slate-500 font-mono text-[10px]">
                ({s.scan.spindle} · {s.scan.tempC ?? "?"}°C · Ratio{" "}
                {s.scan.ratio10to100 ? `${s.scan.ratio10to100}:1` : "—"})
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Full 10-Speed Side-by-Side Comparison Table (10..100 rpm) */}
      <div className="border-t border-slate-200 overflow-x-auto">
        <table className="w-full min-w-[1160px] text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
              <th className="py-2 px-3">Batch / Market Sample</th>
              <th className="py-2 px-2">Type</th>
              <th className="py-2 px-2">Spindle &amp; °C</th>
              {RPMS.map((rpm) => (
                <th key={rpm} className="py-2 px-1.5 text-right font-mono">
                  {rpm}
                </th>
              ))}
              <th className="py-2 px-2 text-right">Ratio</th>
              <th className="py-2 px-3 text-right">Δ (10 / 50 / 100)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
            {activeSeries.map((s) => {
              const isBase = baselineSeries?.rec.batchCode === s.rec.batchCode;
              const v10 = getPointVal(s.scan, 10);
              const v50 = getPointVal(s.scan, 50);
              const v100 = getPointVal(s.scan, 100);

              const deltaStr = (rpm: number, curVal: number | null) => {
                if (isBase || !baselineSeries || curVal == null) return "—";
                const bVal = getPointVal(baselineSeries.scan, rpm);
                if (bVal == null || bVal === 0) return "—";
                const pct = ((curVal - bVal) / bVal) * 100;
                return `${pct >= 0 ? "+" : ""}${pct.toFixed(0)}%`;
              };

              return (
                <tr
                  key={s.rec.batchCode}
                  className={
                    s.isCommercial
                      ? "bg-amber-50/55"
                      : isBase
                      ? "bg-indigo-50/40"
                      : "hover:bg-slate-50"
                  }
                >
                  <td className="py-2 px-3 font-sans">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="font-bold text-slate-900">{s.label}</span>
                      {isBase && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-white text-[9px] font-bold">
                          BASELINE
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-2 font-sans">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        s.isCommercial
                          ? "bg-amber-200 text-amber-950"
                          : s.isMaster
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-indigo-100 text-indigo-900"
                      }`}
                    >
                      {s.isCommercial ? "Commercial Ref" : s.isMaster ? "Master Base" : "Our Trial"}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-slate-700">
                    {s.scan.spindle} · {s.scan.tempC ?? "—"}°C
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
                    {s.scan.ratio10to100 ? `${s.scan.ratio10to100}:1` : "—"}
                  </td>
                  <td className="py-2 px-3 text-right">
                    {isBase ? (
                      <span className="font-sans text-slate-500">Ref</span>
                    ) : (
                      <span>
                        {deltaStr(10, v10)} / {deltaStr(50, v50)} / {deltaStr(100, v100)}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
