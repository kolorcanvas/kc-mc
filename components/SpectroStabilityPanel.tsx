"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  Info,
  Loader2,
  Lock,
  Maximize2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  ExperimentOutputs,
  IlluminantKey,
  OpticalLab,
  OpticalStabilityReport,
  OpticalStageRole,
} from "@/lib/experimentTypes";

// ── Shared color helpers ───────────────────────────────────────────────────────

const STAGE_PALETTE = [
  "#2563eb", // blue-600
  "#d97706", // amber-600
  "#dc2626", // red-600
  "#059669", // emerald-600
  "#7c3aed", // violet-600
  "#0891b2", // cyan-600
  "#db2777", // pink-600
];

const ILLUMINANTS: Array<{ key: IlluminantKey; label: string; short: string }> = [
  { key: "D65", label: "D65 · Natural Daylight", short: "D65 Daylight" },
  { key: "A", label: "A · Home Warm Incandescent", short: "A Warm" },
  { key: "TL84", label: "TL84 · Store Fluorescent", short: "TL84 Store" },
];

const STAGE_ROLE_OPTIONS: Array<{ value: OpticalStageRole; label: string }> = [
  { value: "day1", label: "Day 1 (24 h Stirred)" },
  { value: "idle48h", label: "48 h Idle Top" },
  { value: "idle72h", label: "72 h Idle Top" },
  { value: "aged", label: "Oven Aged (7d 50–55 °C Stirred)" },
  { value: "top", label: "Undisturbed Top Layer" },
  { value: "bottom", label: "Undisturbed Bottom Layer" },
  { value: "rubout", label: "Rub-Out Spot (Flocculation Check)" },
  { value: "unrubbed", label: "Unrubbed Paint Film" },
  { value: "benchmark", label: "Commercial Benchmark (Market Ref)" },
  { value: "other", label: "Other Comparison Scan" },
];

const SPECTRUM_BANDS = [
  { nmStart: 360, nmEnd: 410, color: "#7e22ce" },
  { nmStart: 410, nmEnd: 455, color: "#4338ca" },
  { nmStart: 455, nmEnd: 495, color: "#2563eb" },
  { nmStart: 495, nmEnd: 535, color: "#059669" },
  { nmStart: 535, nmEnd: 575, color: "#84cc16" },
  { nmStart: 575, nmEnd: 605, color: "#eab308" },
  { nmStart: 605, nmEnd: 645, color: "#f97316" },
  { nmStart: 645, nmEnd: 780, color: "#dc2626" },
];

function deltaEBadgeClass(de: number): string {
  if (de <= 0.8) return "text-emerald-700 bg-emerald-50 border-emerald-300";
  if (de <= 1.5) return "text-amber-700 bg-amber-50 border-amber-300";
  if (de <= 2.5) return "text-orange-700 bg-orange-50 border-orange-300";
  return "text-red-700 bg-red-50 border-red-300";
}

function deltaELabel(de: number): string {
  if (de <= 0.5) return "Rock-Solid Match";
  if (de <= 0.8) return "Ideal Tolerance";
  if (de <= 1.5) return "Acceptable Drift";
  if (de <= 2.5) return "Visible Shift (Warn)";
  return "Out of Spec (Fail)";
}

function verdictPillClass(v: "Pass" | "Warn" | "Fail"): string {
  if (v === "Pass") return "bg-emerald-100 text-emerald-900 border-emerald-300";
  if (v === "Warn") return "bg-amber-100 text-amber-900 border-amber-300";
  return "bg-red-100 text-red-900 border-red-300";
}

function formatLab(lab?: OpticalLab | null): string {
  if (!lab) return "—";
  return `${Number(lab.L).toFixed(2)} / ${Number(lab.a).toFixed(2)} / ${Number(lab.b).toFixed(2)}`;
}

// ── Spectral Multi-Line Chart (Reflectance %R or Kubelka-Munk K/S) ────────────

function SpectralOverlayChart({
  title,
  subtitle,
  metric,
  series,
  peakNm,
  infoText,
}: {
  title: string;
  subtitle: string;
  metric: "reflectance" | "ks";
  series: Array<{
    id: string;
    label: string;
    color: string;
    dashed?: boolean;
    points: Array<{ nm: number; val: number }>;
  }>;
  peakNm?: number;
  infoText: string;
}) {
  const [showInfo, setShowInfo] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Record<string, boolean>>({});

  const visibleSeries = useMemo(
    () => series.filter((s) => !hiddenIds[s.id]),
    [series, hiddenIds]
  );

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      const remaining = series.filter((s) => !next[s.id]).length;
      return remaining > 0 ? next : prev;
    });
  };

  // Compute max deviation between Day 0 (series[0]) and currently visible comparison curves
  const deviationSummary = useMemo(() => {
    const baseline = series[0];
    const activeComparisons = visibleSeries.filter((s) => s.id !== baseline?.id);
    if (!baseline?.points?.length || !activeComparisons.length) return null;
    const baseMap = new Map(baseline.points.map((p) => [p.nm, p.val]));
    let maxAbs = 0;
    let maxNm = baseline.points[0].nm;
    let maxSigned = 0;
    let worstLabel = "";

    for (const s of activeComparisons) {
      for (const p of s.points) {
        const b = baseMap.get(p.nm);
        if (b == null) continue;
        const diff = p.val - b;
        if (Math.abs(diff) > maxAbs) {
          maxAbs = Math.abs(diff);
          maxSigned = diff;
          maxNm = p.nm;
          worstLabel = s.label;
        }
      }
    }
    return { maxAbs, maxSigned, maxNm, worstLabel };
  }, [series, visibleSeries]);

  const wavelengths = useMemo(() => {
    const first = series.find((s) => s.points.length > 0);
    return first ? first.points.map((p) => p.nm) : [];
  }, [series]);

  const yMax = useMemo(() => {
    if (metric === "reflectance") return 100;
    let mx = 0.5;
    for (const s of visibleSeries) {
      for (const p of s.points) {
        if (p.val > mx) mx = p.val;
      }
    }
    return Math.ceil(mx * 1.15 * 10) / 10;
  }, [metric, visibleSeries]);

  if (!wavelengths.length) return null;

  const W = 720;
  const H = 250;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const minNm = wavelengths[0];
  const maxNm = wavelengths[wavelengths.length - 1];

  const xPos = (nm: number) =>
    padL + ((nm - minNm) / Math.max(1, maxNm - minNm)) * plotW;
  const yPos = (val: number) =>
    padT + (1 - Math.min(Math.max(val, 0), yMax) / Math.max(0.0001, yMax)) * plotH;

  const xTickNms = [360, 400, 450, 500, 550, 600, 650, 700, 750, 780].filter(
    (nm) => nm >= minNm && nm <= maxNm
  );
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Number((f * yMax).toFixed(metric === "reflectance" ? 0 : 2)));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-slate-900">{title}</h4>
          <p className="text-[11px] text-slate-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowInfo((p) => !p)}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold cursor-pointer ${
            showInfo
              ? "bg-teal-50 border-teal-300 text-teal-900"
              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Info className="w-3 h-3" /> {showInfo ? "Hide Info" : "What does this mean?"}
        </button>
      </div>

      {showInfo && (
        <div className="bg-teal-50/80 border border-teal-200 rounded-lg p-2.5 text-[11px] text-teal-950 leading-relaxed">
          {infoText}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {series.map((s) => {
            const isVisible = !hiddenIds[s.id];
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSeries(s.id)}
                title="Click to toggle curve on/off"
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold cursor-pointer transition ${
                  isVisible
                    ? "bg-white border-slate-300 text-slate-800 shadow-xs"
                    : "bg-slate-100 border-slate-200 text-slate-400 opacity-60 line-through"
                }`}
              >
                <span
                  className="w-3 h-0.5 inline-block rounded"
                  style={{
                    backgroundColor: s.color,
                    borderBottom: s.dashed ? `2px dashed ${s.color}` : undefined,
                  }}
                />
                {s.label}
              </button>
            );
          })}
          {Object.values(hiddenIds).some(Boolean) && (
            <button
              type="button"
              onClick={() => setHiddenIds({})}
              className="px-2 py-0.5 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-800 text-[10px] font-bold cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        {deviationSummary && (
          <span
            className={`px-2 py-0.5 rounded-md border font-mono text-[10px] font-bold ${
              metric === "reflectance"
                ? deviationSummary.maxAbs <= 0.6
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : deviationSummary.maxAbs <= 1.8
                    ? "bg-amber-50 border-amber-300 text-amber-800"
                    : "bg-red-50 border-red-300 text-red-800"
                : "bg-slate-50 border-slate-200 text-slate-700"
            }`}
          >
            {metric === "reflectance"
              ? deviationSummary.maxAbs <= 0.6
                ? `Curves Overlapping (Max ${deviationSummary.maxSigned >= 0 ? "+" : ""}${deviationSummary.maxSigned.toFixed(2)}% @ ${deviationSummary.maxNm} nm)`
                : `Deviating @ ${deviationSummary.maxNm} nm (${deviationSummary.maxSigned >= 0 ? "+" : ""}${deviationSummary.maxSigned.toFixed(2)}% on ${deviationSummary.worstLabel})`
              : `Max K/S Gap @ ${deviationSummary.maxNm} nm: ${deviationSummary.maxSigned >= 0 ? "+" : ""}${deviationSummary.maxSigned.toFixed(3)}`}
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[460px] h-auto select-none">
          {/* Y-axis grid */}
          {yTicks.map((tv) => {
            const y = yPos(tv);
            return (
              <g key={tv}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9.5" fill="#64748b">
                  {metric === "reflectance" ? `${tv}%` : tv}
                </text>
              </g>
            );
          })}

          {/* Peak Absorption marker for K/S */}
          {peakNm != null && metric === "ks" && peakNm >= minNm && peakNm <= maxNm && (
            <g>
              <line
                x1={xPos(peakNm)}
                y1={padT}
                x2={xPos(peakNm)}
                y2={padT + plotH}
                stroke="#f59e0b"
                strokeDasharray="4 3"
                strokeWidth="1.5"
              />
              <text
                x={Math.min(W - padR - 45, xPos(peakNm) + 4)}
                y={padT + 11}
                fontSize="9.5"
                fontWeight="bold"
                fill="#b45309"
              >
                Peak {peakNm} nm
              </text>
            </g>
          )}

          {/* Curves */}
          {visibleSeries.map((s) => {
            const d = s.points
              .map((p, idx) => `${idx === 0 ? "M" : "L"}${xPos(p.nm).toFixed(1)},${yPos(p.val).toFixed(1)}`)
              .join(" ");
            return (
              <path
                key={s.id}
                d={d}
                fill="none"
                stroke={s.color}
                strokeWidth={s.dashed ? 2.1 : 2.6}
                strokeDasharray={s.dashed ? "6 4" : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

          {/* Visible Rainbow Strip along X axis */}
          {SPECTRUM_BANDS.map((b) => {
            const x1 = xPos(Math.max(minNm, b.nmStart));
            const x2 = xPos(Math.min(maxNm, b.nmEnd));
            if (x2 <= x1) return null;
            return (
              <rect
                key={`${b.nmStart}-${b.nmEnd}`}
                x={x1}
                y={padT + plotH + 2}
                width={x2 - x1}
                height={5}
                fill={b.color}
                opacity={0.85}
              />
            );
          })}

          {/* X ticks */}
          {xTickNms.map((nm) => (
            <text
              key={nm}
              x={xPos(nm)}
              y={H - 8}
              textAnchor="middle"
              fontSize="9.5"
              fill="#64748b"
            >
              {nm}
            </text>
          ))}

          {/* Hover vertical bands */}
          {wavelengths.map((nm, idx) => {
            const cx = xPos(nm);
            const bandW = plotW / Math.max(1, wavelengths.length);
            return (
              <g key={nm} onMouseEnter={() => setHoverIdx(idx)} onMouseLeave={() => setHoverIdx(null)}>
                <rect x={cx - bandW / 2} y={padT} width={bandW} height={plotH} fill="transparent" />
                {hoverIdx === idx && (
                  <>
                    <line x1={cx} y1={padT} x2={cx} y2={padT + plotH} stroke="#0f172a" strokeDasharray="3 3" strokeWidth="1" />
                    {visibleSeries.map((s) => {
                      const pt = s.points[idx];
                      if (!pt) return null;
                      return (
                        <circle
                          key={`${s.id}-${nm}`}
                          cx={cx}
                          cy={yPos(pt.val)}
                          r="3.5"
                          fill="#ffffff"
                          stroke={s.color}
                          strokeWidth="2"
                        />
                      );
                    })}
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {hoverIdx !== null && wavelengths[hoverIdx] != null && (
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono bg-slate-900 text-white rounded-lg px-3 py-1.5">
          <span className="font-bold text-amber-300">{wavelengths[hoverIdx]} nm:</span>
          {visibleSeries.map((s) => {
            const val = s.points[hoverIdx]?.val;
            const baseVal = series[0]?.points[hoverIdx]?.val;
            const diff = val != null && baseVal != null && s.id !== series[0]?.id ? val - baseVal : null;
            return (
              <span key={`tip-${s.id}`}>
                {s.label}:{" "}
                <strong style={{ color: "#e2e8f0" }}>
                  {val ?? "—"}
                  {metric === "reflectance" ? "%" : ""}
                </strong>
                {diff != null && (
                  <span className="ml-1 text-[10px] text-amber-300">
                    ({diff >= 0 ? "+" : ""}
                    {diff.toFixed(metric === "reflectance" ? 2 : 3)})
                  </span>
                )}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Residual Reflectance Chart (Sample %R - Day 0 %R) ────────────────────────

function ResidualDriftChart({
  stageLabel,
  residualCurve,
}: {
  stageLabel: string;
  residualCurve: Array<{ nm: number; deltaPct: number }>;
}) {
  const [showInfo, setShowInfo] = useState(false);

  if (!residualCurve.length) return null;
  const maxAbs = Math.max(
    1.5,
    ...residualCurve.map((p) => Math.abs(p.deltaPct))
  );
  const yLimit = Math.ceil(maxAbs * 1.15 * 2) / 2;

  const W = 720;
  const H = 200;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const minNm = residualCurve[0].nm;
  const maxNm = residualCurve[residualCurve.length - 1].nm;

  const xPos = (nm: number) =>
    padL + ((nm - minNm) / Math.max(1, maxNm - minNm)) * plotW;
  const yPos = (v: number) =>
    padT + ((yLimit - Math.min(Math.max(v, -yLimit), yLimit)) / (2 * yLimit)) * plotH;
  const zeroY = yPos(0);

  const lineD = residualCurve
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${xPos(p.nm).toFixed(1)},${yPos(p.deltaPct).toFixed(1)}`)
    .join(" ");
  const areaD = `${lineD} L${xPos(maxNm).toFixed(1)},${zeroY.toFixed(1)} L${xPos(minNm).toFixed(1)},${zeroY.toFixed(1)} Z`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-slate-900">
            Residual Reflectance Gap ({stageLabel} − Day 0)
          </h4>
          <p className="text-[11px] text-slate-500">
            Exact percentage-point difference at every wavelength (0.00% = zero shift from Day 0)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowInfo((p) => !p)}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold cursor-pointer ${
            showInfo
              ? "bg-sky-50 border-sky-300 text-sky-900"
              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Info className="w-3 h-3" /> {showInfo ? "Hide Info" : "How to read?"}
        </button>
      </div>

      {showInfo && (
        <div className="bg-sky-50 border border-sky-200 rounded-lg p-2.5 text-[11px] text-sky-950 leading-relaxed">
          Points <strong>above 0%</strong> mean this aged/test stage reflects <em>more</em> light (looks paler/weaker — common when pigment settles or flocculates). Points <strong>below 0%</strong> mean it absorbs more light (looks darker/stronger — common in bottom settled layers or evaporated cups).
        </div>
      )}

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[460px] h-auto">
          {[-yLimit, -yLimit / 2, 0, yLimit / 2, yLimit].map((tv) => {
            const y = yPos(tv);
            return (
              <g key={tv}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke={tv === 0 ? "#475569" : "#e2e8f0"}
                  strokeWidth={tv === 0 ? 1.5 : 1}
                  strokeDasharray={tv === 0 ? "4 3" : undefined}
                />
                <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9.5" fill="#64748b">
                  {tv > 0 ? `+${tv.toFixed(1)}%` : `${tv.toFixed(1)}%`}
                </text>
              </g>
            );
          })}
          <path d={areaD} fill="#0284c7" opacity={0.14} />
          <path d={lineD} fill="none" stroke="#0284c7" strokeWidth="2.3" strokeLinecap="round" />
          {[360, 400, 450, 500, 550, 600, 650, 700, 750, 780]
            .filter((nm) => nm >= minNm && nm <= maxNm)
            .map((nm) => (
              <text key={nm} x={xPos(nm)} y={H - 8} textAnchor="middle" fontSize="9.5" fill="#64748b">
                {nm}
              </text>
            ))}
        </svg>
      </div>
    </div>
  );
}

// ── Stability Progression Bar Chart (Day 0 -> Stages ΔE2000 & Strength %) ──────

function StabilityTimelineChart({ report }: { report: OpticalStabilityReport }) {
  const stages = report.stages || [];
  if (!stages.length) return null;

  const W = 720;
  const H = 190;
  const padL = 44;
  const padR = 20;
  const padT = 22;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxDe = Math.max(2.2, ...stages.map((s) => Number(s.deltaEByIlluminant?.D65 || 0) * 1.18));
  const yPos = (de: number) => padT + (1 - Math.min(de, maxDe) / maxDe) * plotH;
  const colW = plotW / stages.length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2 shadow-sm">
      <div>
        <h4 className="text-xs font-bold text-slate-900">
          Day 0 → Test Stages Stability Trend (ΔE2000 &amp; Tinting Strength %)
        </h4>
        <p className="text-[11px] text-slate-500">
          Green dashed line = 0.80 ideal ceiling · Red dashed line = {report.protocol.physicalFailureDeltaE.toFixed(2)} lab physical failure bar
        </p>
      </div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[460px] h-auto">
          {[0, 0.8, report.protocol.physicalFailureDeltaE].map((refVal) => {
            const y = yPos(refVal);
            const isLimit = refVal === report.protocol.physicalFailureDeltaE;
            const isIdeal = refVal === 0.8;
            return (
              <g key={refVal}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke={isLimit ? "#ef4444" : isIdeal ? "#10b981" : "#cbd5e1"}
                  strokeWidth={refVal === 0 ? 1.2 : 1.4}
                  strokeDasharray={refVal > 0 ? "5 4" : undefined}
                />
                <text
                  x={padL - 5}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9.5"
                  fill={isLimit ? "#b91c1c" : isIdeal ? "#047857" : "#64748b"}
                >
                  {refVal.toFixed(1)}
                </text>
              </g>
            );
          })}

          {stages.map((st, idx) => {
            const de = Number(st.deltaEByIlluminant?.D65 || 0);
            const barW = Math.min(48, colW * 0.56);
            const bx = padL + idx * colW + (colW - barW) / 2;
            const by = yPos(de);
            const bh = Math.max(2, yPos(0) - by);
            const fill =
              st.verdict === "Fail"
                ? "#dc2626"
                : st.verdict === "Warn"
                  ? "#d97706"
                  : "#059669";

            return (
              <g key={st.id}>
                <rect x={bx} y={by} width={barW} height={bh} rx={4} fill={fill} opacity={0.88} />
                <text
                  x={bx + barW / 2}
                  y={by - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="bold"
                  fill="#0f172a"
                >
                  {de.toFixed(2)} ({st.tintingStrengthPct.toFixed(0)}%)
                </text>
                <text
                  x={bx + barW / 2}
                  y={H - 12}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="#334155"
                >
                  {st.label.length > 15 ? `${st.label.slice(0, 14)}…` : st.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ── Full Matcher-Style Optical Report Viewer ──────────────────────────────────

export function SpectroStabilityReportView({
  report,
  viscoOutputs,
}: {
  report: OpticalStabilityReport;
  viscoOutputs?: ExperimentOutputs | null;
}) {
  const [activeIlluminant, setActiveIlluminant] = useState<IlluminantKey>("D65");
  const [selectedStageId, setSelectedStageId] = useState<string>(
    report.stages?.[0]?.id || ""
  );
  const [activeMetricInfo, setActiveMetricInfo] = useState<string | null>(null);
  const [showSwatchModal, setShowSwatchModal] = useState(false);
  const [touchSwatches, setTouchSwatches] = useState(true);
  const [showReflectanceTable, setShowReflectanceTable] = useState(false);

  const selectedStage =
    report.stages.find((s) => s.id === selectedStageId) || report.stages[0] || null;

  const activeDeltaE = selectedStage
    ? Number(selectedStage.deltaEByIlluminant?.[activeIlluminant] ?? 0)
    : 0;
  const day0Lab = report.day0?.labByIlluminant?.[activeIlluminant];
  const stageLab = selectedStage?.labByIlluminant?.[activeIlluminant];
  const day0Hex = report.day0?.hexByIlluminant?.[activeIlluminant] || "#cbd5e1";
  const stageHex = selectedStage?.hexByIlluminant?.[activeIlluminant] || "#cbd5e1";
  const activeDeltaLab = selectedStage?.deltaLabByIlluminant?.[activeIlluminant];

  // Combine ViscoQC + Optical root cause insights if linked to an experiment
  const combinedInsights = useMemo(() => {
    const tips: string[] = [];
    if (!viscoOutputs) return tips;
    const v0 = viscoOutputs.visco0h?.points?.find((p) => p.rpm === 10)?.viscMpas;
    const v24 = viscoOutputs.visco24h?.points?.find((p) => p.rpm === 10)?.viscMpas;
    const ovenTop = viscoOutputs.ovenTop10Rpm;
    const ovenDropPct =
      v24 && ovenTop ? Number((((ovenTop - v24) / v24) * 100).toFixed(1)) : null;

    if (
      report.topVsBottomDeltaE != null &&
      report.topVsBottomDeltaE > 0.8 &&
      ovenDropPct !== null &&
      ovenDropPct < -15
    ) {
      tips.push(
        `Settling confirmed by BOTH machines: Oven Top 10 rpm dropped ${ovenDropPct}% AND Top-vs-Bottom ΔE2000 = ${report.topVsBottomDeltaE.toFixed(
          2
        )}. Boost 8% Bentone WBS pre-gel (+0.15–0.25%) or check 2 µm Talc dispersion.`
      );
    } else if (
      report.rubOutDeltaE != null &&
      report.rubOutDeltaE >= 0.8 &&
      (ovenDropPct === null || Math.abs(ovenDropPct) <= 15)
    ) {
      tips.push(
        `Optical Flocculation despite stable viscosity: ViscoQC rheology held steady, yet Rub-Out ΔE2000 = ${report.rubOutDeltaE.toFixed(
          2
        )}. Your pigment shocked/re-agglomerated in white paint — adjust DELTA-S 5225 level or PEG:PPG balance.`
      );
    } else if (v0 && v24 && v24 > v0 && report.maxDeltaED65 <= 0.8) {
      tips.push(
        `Healthy Batch Profile: Bentone WBS rebuilt 24 h viscosity (${v0} → ${v24} mPa·s) while optical shade locked within ΔE2000 ${report.maxDeltaED65.toFixed(
          2
        )}.`
      );
    }
    return tips;
  }, [report, viscoOutputs]);

  const reflectanceSeries = useMemo(() => {
    const list: Array<{
      id: string;
      label: string;
      color: string;
      dashed?: boolean;
      points: Array<{ nm: number; val: number }>;
    }> = [
      {
        id: "day0",
        label: report.day0.label || "Day 0 (Reference)",
        color: "#0f172a",
        points: report.day0.reflectanceCurve.map((p) => ({
          nm: p.nm,
          val: Number((p.R * 100).toFixed(2)),
        })),
      },
    ];
    report.stages.forEach((st, idx) => {
      list.push({
        id: st.id,
        label: st.label,
        color: STAGE_PALETTE[idx % STAGE_PALETTE.length],
        dashed: true,
        points: st.reflectanceCurve.map((p) => ({
          nm: p.nm,
          val: Number((p.R * 100).toFixed(2)),
        })),
      });
    });
    return list;
  }, [report]);

  const ksSeries = useMemo(() => {
    const list: Array<{
      id: string;
      label: string;
      color: string;
      dashed?: boolean;
      points: Array<{ nm: number; val: number }>;
    }> = [
      {
        id: "day0-ks",
        label: `${report.day0.label || "Day 0"} (100%)`,
        color: "#0f172a",
        points: report.day0.ksCurve.map((p) => ({ nm: p.nm, val: p.ks })),
      },
    ];
    report.stages.forEach((st, idx) => {
      list.push({
        id: `${st.id}-ks`,
        label: `${st.label} (${st.tintingStrengthPct.toFixed(1)}%)`,
        color: STAGE_PALETTE[idx % STAGE_PALETTE.length],
        dashed: true,
        points: st.ksCurve.map((p) => ({ nm: p.nm, val: p.ks })),
      });
    });
    return list;
  }, [report]);

  const METRIC_INFO: Record<string, { title: string; body: string }> = {
    deltaE: {
      title: "ΔE2000 (Day 0 vs Selected Stage)",
      body: `Measures visual color shift from your fresh Day 0 drawdown. <= 0.80 is ideal (nearly invisible), 0.80–1.50 is minor drift, and > ${report.protocol.physicalFailureDeltaE} is flagged as a physical optical failure.`,
    },
    weighted: {
      title: "Weighted ΔE (0.6 D65 + 0.2 A + 0.2 TL84)",
      body: "Single score weighting 60% Daylight, 20% Home Warm Light, and 20% Store Fluorescent so aging shifts under indoor lighting cannot hide.",
    },
    strength: {
      title: "Tinting Strength % (Kubelka–Munk K/S Ratio)",
      body: "Compares peak pigment light absorption (K/S) against Day 0 = 100%. Drop < 95% signals flocculation or settling; jump > 105% indicates water loss or bottom pigment concentration.",
    },
    metamerism: {
      title: "Metamerism Index (Lighting Stability)",
      body: "Checks if your colorant shifts differently under store lights (TL84) or warm home bulbs (A) compared to daylight (D65). Keep < 1.0.",
    },
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Top Engine & Overall Verdict Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 text-white rounded-xl px-4 py-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-sm">
              Optical Stability Report — {report.protocol.engine}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300">
              {report.protocol.specularMode} · {report.protocol.glossLevel} (K1={report.protocol.saundersonK1}, K2={report.protocol.saundersonK2}) · {report.protocol.filmThicknessMicrons} µm
            </span>
          </div>
          <p className="text-[11px] text-slate-300">
            Analyzed {new Date(report.analyzedAt).toLocaleString()} · {report.stages.length} stage{report.stages.length === 1 ? "" : "s"} vs Day 0 Reference
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {report.topVsBottomDeltaE != null && (
            <span className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] font-bold ${deltaEBadgeClass(report.topVsBottomDeltaE)}`}>
              Top vs Bottom ΔE: {report.topVsBottomDeltaE.toFixed(2)}
            </span>
          )}
          {report.rubOutDeltaE != null && (
            <span className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] font-bold ${deltaEBadgeClass(report.rubOutDeltaE)}`}>
              Rub-Out ΔE: {report.rubOutDeltaE.toFixed(2)}
            </span>
          )}
          <span className={`px-3 py-1 rounded-full border font-bold text-xs ${verdictPillClass(report.overallVerdict)}`}>
            Overall: {report.overallVerdict} (Max ΔE {report.maxDeltaED65.toFixed(2)})
          </span>
        </div>
      </div>

      {/* Stage Tabs & Illuminant Selector */}
      {selectedStage && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-1">
                Compare Stage vs Day 0:
              </span>
              {report.stages.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStageId(st.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                    selectedStage.id === st.id
                      ? "bg-indigo-700 text-white border-indigo-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {st.label} (ΔE {st.deltaEByIlluminant.D65.toFixed(2)})
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ILLUMINANTS.map((ill) => (
                <button
                  key={ill.key}
                  type="button"
                  onClick={() => setActiveIlluminant(ill.key)}
                  className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${
                    activeIlluminant === ill.key
                      ? "bg-teal-700 text-white border-teal-700"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {ill.short}
                </button>
              ))}
            </div>
          </div>

          {/* Matcher-style 4 KPI Panels + Visual Swatches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
            <div className={`rounded-xl border p-3 ${deltaEBadgeClass(activeDeltaE)}`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase">{activeIlluminant} ΔE2000</span>
                <button
                  type="button"
                  onClick={() => setActiveMetricInfo(activeMetricInfo === "deltaE" ? null : "deltaE")}
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-3xl font-black font-mono mt-1">{activeDeltaE.toFixed(2)}</div>
              <div className="text-[11px] font-semibold">{deltaELabel(activeDeltaE)}</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between text-slate-600">
                <span className="text-[10px] font-bold uppercase">Weighted ΔE</span>
                <button
                  type="button"
                  onClick={() => setActiveMetricInfo(activeMetricInfo === "weighted" ? null : "weighted")}
                  className="hover:text-slate-900 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-2xl font-black font-mono text-slate-900 mt-1">
                {selectedStage.weightedDeltaE.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-500">0.6 D65 + 0.2 A + 0.2 TL84</div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between text-slate-600">
                <span className="text-[10px] font-bold uppercase">Tinting Strength</span>
                <button
                  type="button"
                  onClick={() => setActiveMetricInfo(activeMetricInfo === "strength" ? null : "strength")}
                  className="hover:text-slate-900 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
              <div
                className={`text-2xl font-black font-mono mt-1 ${
                  Math.abs(selectedStage.tintingStrengthPct - 100) <= 5
                    ? "text-emerald-700"
                    : Math.abs(selectedStage.tintingStrengthPct - 100) <= 10
                      ? "text-amber-700"
                      : "text-red-700"
                }`}
              >
                {selectedStage.tintingStrengthPct.toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-500">
                vs 100% Day 0 @ {selectedStage.peakAbsorptionNm} nm
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between text-slate-600">
                <span className="text-[10px] font-bold uppercase">Metamerism Index</span>
                <button
                  type="button"
                  onClick={() => setActiveMetricInfo(activeMetricInfo === "metamerism" ? null : "metamerism")}
                  className="hover:text-slate-900 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-2xl font-black font-mono text-slate-900 mt-1">
                {selectedStage.metamerismIndex.toFixed(2)}
              </div>
              <div className="text-[10px] text-slate-500">
                {selectedStage.observerMetamerismIndex != null
                  ? `2°/10° Obs: ${selectedStage.observerMetamerismIndex.toFixed(2)}`
                  : "Lower = light-stable"}
              </div>
            </div>

            {/* Visual Touch Edge-to-Edge Color Appearance Swatches */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase text-slate-600">Visual Swatch</span>
                <button
                  type="button"
                  onClick={() => setShowSwatchModal(true)}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 hover:underline cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" /> Expand
                </button>
              </div>
              <div
                onClick={() => setShowSwatchModal(true)}
                className="grid grid-cols-2 rounded-lg overflow-hidden border border-slate-300 shadow-inner cursor-pointer h-12"
                title="Click for full edge-to-edge appearance check"
              >
                <div style={{ backgroundColor: day0Hex }} className="flex items-end justify-start p-1">
                  <span className="px-1 rounded bg-black/45 text-white text-[9px] font-bold">Day 0</span>
                </div>
                <div style={{ backgroundColor: stageHex }} className="flex items-end justify-end p-1">
                  <span className="px-1 rounded bg-black/45 text-white text-[9px] font-bold">Test</span>
                </div>
              </div>
              {activeDeltaLab && (
                <div className="mt-1.5 text-[10px] font-mono text-slate-600 truncate">
                  ΔL {activeDeltaLab.dL >= 0 ? "+" : ""}
                  {activeDeltaLab.dL.toFixed(2)} · Δa {activeDeltaLab.da >= 0 ? "+" : ""}
                  {activeDeltaLab.da.toFixed(2)} · Δb {activeDeltaLab.db >= 0 ? "+" : ""}
                  {activeDeltaLab.db.toFixed(2)}
                </div>
              )}
            </div>
          </div>

          {activeMetricInfo && METRIC_INFO[activeMetricInfo] && (
            <div className="flex items-start justify-between gap-2 bg-cyan-50 border border-cyan-200 rounded-lg p-3 text-[11px] text-cyan-950">
              <div>
                <strong>{METRIC_INFO[activeMetricInfo].title}:</strong> {METRIC_INFO[activeMetricInfo].body}
              </div>
              <button type="button" onClick={() => setActiveMetricInfo(null)} className="font-bold cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Metamerism & Lab Breakdown Table */}
          <div className="border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <tr>
                  <th className="py-2 px-3">Illuminant</th>
                  <th className="py-2 px-3 text-center">ΔE2000</th>
                  <th className="py-2 px-3">Day 0 (L* / a* / b*)</th>
                  <th className="py-2 px-3">{selectedStage.label} (L* / a* / b*)</th>
                  <th className="py-2 px-3 text-right">Shift (ΔL* / Δa* / Δb*)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {ILLUMINANTS.map((ill) => {
                  const de = selectedStage.deltaEByIlluminant?.[ill.key] ?? 0;
                  const dl = selectedStage.deltaLabByIlluminant?.[ill.key];
                  return (
                    <tr
                      key={ill.key}
                      onClick={() => setActiveIlluminant(ill.key)}
                      className={`cursor-pointer ${
                        activeIlluminant === ill.key ? "bg-teal-50/70" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="py-2 px-3 font-semibold text-slate-800">{ill.label}</td>
                      <td className="py-2 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded border font-mono font-bold ${deltaEBadgeClass(de)}`}>
                          {de.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-600">
                        {formatLab(report.day0.labByIlluminant?.[ill.key])}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-800">
                        {formatLab(selectedStage.labByIlluminant?.[ill.key])}
                      </td>
                      <td className="py-2 px-3 text-right font-mono">
                        {dl
                          ? `${dl.dL >= 0 ? "+" : ""}${dl.dL.toFixed(2)} / ${dl.da >= 0 ? "+" : ""}${dl.da.toFixed(2)} / ${dl.db >= 0 ? "+" : ""}${dl.db.toFixed(2)}`
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Plain-English Stage Diagnosis + Combined Visco/Optics Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3 space-y-1">
              <div className="font-bold text-indigo-950 text-[11px] uppercase">
                Plain-English Optical Diagnosis ({selectedStage.label})
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-800">
                {selectedStage.diagnosis.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>

            {combinedInsights.length > 0 && (
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3 space-y-1">
                <div className="font-bold text-emerald-950 text-[11px] uppercase">
                  Combined ViscoQC 300 + Spectrophotometer R&amp;D Verdict
                </div>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-emerald-950">
                  {combinedInsights.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4 Graphs matching Kc-spectro Matcher + Residual + Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <SpectralOverlayChart
          title="1. Spectral Reflectance Curve Overlay (%R · 360–780 nm)"
          subtitle="Tracks how tightly Day 1 / Aged / Top / Bottom curves follow Day 0 across all wavelengths"
          metric="reflectance"
          series={reflectanceSeries}
          infoText="Reflectance (%R) is the percentage of light bounced back at every wavelength from violet (400 nm) to red (700 nm). Tight overlap = identical shade. Separation across the whole curve = lighter/darker shift; crossing curves = metamerism (looks fine outdoors, shifts under shop/home lights)."
        />

        <SpectralOverlayChart
          title="2. Kubelka–Munk K/S Tinting Strength Curve"
          subtitle="Measures true pigment light-absorption power (Saunderson K1/K2 surface gloss corrected)"
          metric="ks"
          series={ksSeries}
          peakNm={report.day0.peakAbsorptionNm}
          infoText="Higher K/S means stronger pigment concentration or better dispersion. Comparing peak K/S against Day 0 gives your exact Tinting Strength % (e.g. 92% means you lost 8% color power due to settling or flocculation)."
        />

        {selectedStage && (
          <ResidualDriftChart
            stageLabel={selectedStage.label}
            residualCurve={selectedStage.residualCurve || []}
          />
        )}

        <StabilityTimelineChart report={report} />
      </div>

      {/* Collapsible Wavelength Reflectance (%R) Overlap vs Deviation Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setShowReflectanceTable((v) => !v)}
          className="w-full px-4 py-2.5 bg-slate-100 hover:bg-slate-200/70 flex items-center justify-between text-xs font-bold text-slate-900 cursor-pointer"
        >
          <span>
            Wavelength-by-Wavelength Reflectance (%R) &amp; Deviation (Δ%R) Table (360–780 nm)
          </span>
          <span className="text-[11px] text-indigo-700">
            {showReflectanceTable ? "Hide Table ▲" : "Expand %R Data Table ▼"}
          </span>
        </button>

        {showReflectanceTable && (
          <div className="p-3 overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left border-collapse text-[11px] font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 text-[10px] uppercase text-slate-500">
                <tr>
                  <th className="py-1.5 px-2">nm</th>
                  <th className="py-1.5 px-2 text-right">{report.day0.label || "Day 0"} (%R)</th>
                  {report.stages.map((st) => (
                    <th key={`th-${st.id}`} className="py-1.5 px-2 text-right">
                      {st.label} (%R / Δ)
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.day0.reflectanceCurve.map((pt, idx) => {
                  const basePct = pt.R * 100;
                  return (
                    <tr key={pt.nm} className="hover:bg-slate-50">
                      <td className="py-1 px-2 font-bold text-slate-700">{pt.nm} nm</td>
                      <td className="py-1 px-2 text-right font-bold text-slate-900">
                        {basePct.toFixed(2)}%
                      </td>
                      {report.stages.map((st) => {
                        const sPt = st.reflectanceCurve[idx];
                        const sPct = sPt ? sPt.R * 100 : null;
                        const diff = sPct != null ? sPct - basePct : null;
                        const diffCls =
                          diff == null
                            ? "text-slate-400"
                            : Math.abs(diff) <= 0.5
                              ? "text-emerald-700"
                              : Math.abs(diff) <= 1.5
                                ? "text-amber-700"
                                : "text-red-700 font-bold";
                        return (
                          <td key={`${pt.nm}-${st.id}`} className="py-1 px-2 text-right whitespace-nowrap">
                            <span className="text-slate-800">{sPct != null ? `${sPct.toFixed(2)}%` : "—"}</span>{" "}
                            {diff != null && (
                              <span className={diffCls}>
                                ({diff >= 0 ? "+" : ""}
                                {diff.toFixed(2)}%)
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Expand Touch-Edge Swatch Modal */}
      {showSwatchModal && selectedStage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white">
              <div>
                <h3 className="text-sm font-bold">
                  Visual Color Comparison — Day 0 vs {selectedStage.label} ({activeIlluminant})
                </h3>
                <p className="text-[11px] text-slate-300">
                  ΔE2000 = {activeDeltaE.toFixed(2)} ({deltaELabel(activeDeltaE)})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTouchSwatches((v) => !v)}
                  className="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-[11px] font-semibold cursor-pointer"
                >
                  {touchSwatches ? "Separate Swatches" : "Touch Edge-to-Edge"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSwatchModal(false)}
                  className="p-1 rounded hover:bg-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div className={`grid grid-cols-2 overflow-hidden rounded-xl border border-slate-300 ${touchSwatches ? "gap-0" : "gap-4 border-0"}`}>
                <div className={touchSwatches ? "" : "rounded-xl overflow-hidden border border-slate-300"}>
                  <div className="h-48 w-full" style={{ backgroundColor: day0Hex }} />
                  <div className="bg-slate-50 px-3 py-2 text-xs">
                    <div className="font-bold text-slate-900">Day 0 Reference</div>
                    <div className="font-mono text-[11px] text-slate-600">L*a*b*: {formatLab(day0Lab)}</div>
                  </div>
                </div>
                <div className={touchSwatches ? "" : "rounded-xl overflow-hidden border border-slate-300"}>
                  <div className="h-48 w-full" style={{ backgroundColor: stageHex }} />
                  <div className="bg-slate-50 px-3 py-2 text-xs">
                    <div className="font-bold text-slate-900">{selectedStage.label}</div>
                    <div className="font-mono text-[11px] text-slate-600">L*a*b*: {formatLab(stageLab)}</div>
                  </div>
                </div>
              </div>

              {activeDeltaLab && (
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Lightness (ΔL*)</div>
                    <div className="font-mono font-bold text-slate-900">
                      {activeDeltaLab.dL >= 0 ? "+" : ""}
                      {activeDeltaLab.dL.toFixed(2)}{" "}
                      <span className="font-sans font-normal text-slate-600">
                        ({Math.abs(activeDeltaLab.dL) < 0.2 ? "Same" : activeDeltaLab.dL > 0 ? "Lighter" : "Darker"})
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Red–Green (Δa*)</div>
                    <div className="font-mono font-bold text-slate-900">
                      {activeDeltaLab.da >= 0 ? "+" : ""}
                      {activeDeltaLab.da.toFixed(2)}{" "}
                      <span className="font-sans font-normal text-slate-600">
                        ({Math.abs(activeDeltaLab.da) < 0.2 ? "Neutral" : activeDeltaLab.da > 0 ? "Redder" : "Greener"})
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Yellow–Blue (Δb*)</div>
                    <div className="font-mono font-bold text-slate-900">
                      {activeDeltaLab.db >= 0 ? "+" : ""}
                      {activeDeltaLab.db.toFixed(2)}{" "}
                      <span className="font-sans font-normal text-slate-600">
                        ({Math.abs(activeDeltaLab.db) < 0.2 ? "Neutral" : activeDeltaLab.db > 0 ? "Yellower" : "Bluer"})
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Interactive Kc-spectro Bridge Runner (Upload SQCX/XLSX/CSV or Pull Saved) ─

interface CurveInputSource {
  id: string;
  label: string;
  stageRole: OpticalStageRole;
  sourceType: "curve" | "gradient" | "job" | "basepaint";
  sourceId?: string;
  curveRole?: "target" | "matched";
  sourceName?: string;
  reflectanceCurve?: Array<{ nm: number; R: number }>;
}

interface ParsedFileScanItem {
  uid: string;
  name: string;
  group: string;
  specularComponent?: string;
  dateTime?: string;
  hex?: string | null;
  lab?: OpticalLab | null;
  reflectanceCurve: Array<{ nm: number; R: number }>;
}

interface CatalogData {
  basePaints: Array<{ _id: string; name: string; code?: string; glossLevel?: string }>;
  gradients: Array<{
    _id: string;
    pigmentWeightGrams: number;
    batchNumber?: string;
    pigmentId?: { name?: string; code?: string };
    basePaintId?: { name?: string };
  }>;
  jobs: Array<{
    _id: string;
    deltaE?: number;
    selectedCandidateLabel?: string;
    targetMetadata?: { name?: string };
    basePaintId?: { name?: string };
  }>;
}

export function SpectroBridgeRunner({
  report,
  onReportGenerated,
  viscoOutputs,
  compact = false,
}: {
  report: OpticalStabilityReport | null | undefined;
  onReportGenerated: (report: OpticalStabilityReport) => void;
  viscoOutputs?: ExperimentOutputs | null;
  compact?: boolean;
}) {
  const [bridgeState, setBridgeState] = useState<{
    status: "idle" | "checking" | "live" | "deploy-pending" | "error";
    message: string;
    targetUrl?: string;
  }>({ status: "idle", message: "" });

  const [specularMode, setSpecularMode] = useState<"SCE" | "SCI">("SCE");
  const [glossLevel, setGlossLevel] = useState<string>("semi-gloss");

  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [openCatalogSections, setOpenCatalogSections] = useState<{
    gradients: boolean;
    jobs: boolean;
    bases: boolean;
  }>({ gradients: false, jobs: false, bases: false });

  const [uploadedItems, setUploadedItems] = useState<ParsedFileScanItem[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [day0Source, setDay0Source] = useState<CurveInputSource | null>(null);
  const [stageSources, setStageSources] = useState<CurveInputSource[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [errText, setErrText] = useState<string | null>(null);

  const pingBridge = async () => {
    setBridgeState({ status: "checking", message: "Testing HMAC-SHA256 bridge..." });
    setErrText(null);
    try {
      const res = await fetch("/api/spectro-bridge?action=ping", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) {
        setBridgeState({
          status: "live",
          targetUrl: data.targetUrl,
          message: `Connected securely (${data.authMode}) to ${data.targetUrl}`,
        });
      } else {
        setBridgeState({
          status: data.bridgeMode === "deploy-pending" ? "deploy-pending" : "error",
          targetUrl: data.targetUrl,
          message: data.error || "Bridge handshake failed",
        });
      }
    } catch (e) {
      setBridgeState({
        status: "error",
        message: e instanceof Error ? e.message : "Network error",
      });
    }
  };

  const loadCatalog = async () => {
    setLoadingCatalog(true);
    setErrText(null);
    try {
      const res = await fetch(
        `/api/spectro-bridge?action=catalog&q=${encodeURIComponent(catalogSearch)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok && !data.basePaints) {
        throw new Error(data.error || "Failed to load Kc-spectro catalog");
      }
      setCatalog({
        basePaints: data.basePaints || [],
        gradients: data.gradients || [],
        jobs: data.jobs || [],
      });
      if (data.bridgeNotice) {
        setBridgeState({
          status: "deploy-pending",
          targetUrl: data.targetUrl,
          message: data.bridgeNotice,
        });
      } else if (data.bridgeMode === "live-hmac") {
        setBridgeState({
          status: "live",
          targetUrl: data.targetUrl,
          message: `Connected to ${data.targetUrl} (Live HMAC-SHA256)`,
        });
      }
    } catch (e) {
      setErrText(e instanceof Error ? e.message : "Failed loading catalog");
    } finally {
      setLoadingCatalog(false);
    }
  };

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingFile(true);
    setErrText(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/spectro-bridge", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to inspect file via Kc-spectro");
      }
      setUploadedItems(data.items || []);
      setBridgeState({
        status: "live",
        targetUrl: data.targetUrl,
        message: `Parsed ${data.items?.length || 0} scan(s) securely via ${data.targetUrl}`,
      });
    } catch (e) {
      setErrText(e instanceof Error ? e.message : "File inspection failed");
    } finally {
      setUploadingFile(false);
    }
  };

  const assignDay0FromFile = (item: ParsedFileScanItem) => {
    setDay0Source({
      id: `day0-${item.uid}`,
      label: item.name || "Day 0 (Stirred Reference)",
      stageRole: "day0",
      sourceType: "curve",
      sourceName: item.name,
      reflectanceCurve: item.reflectanceCurve,
    });
  };

  const addStageFromFile = (item: ParsedFileScanItem, stageRole: OpticalStageRole) => {
    const roleLabel =
      STAGE_ROLE_OPTIONS.find((r) => r.value === stageRole)?.label || item.name;
    setStageSources((prev) => [
      ...prev,
      {
        id: `stage-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: item.name || roleLabel,
        stageRole,
        sourceType: "curve",
        sourceName: item.name,
        reflectanceCurve: item.reflectanceCurve,
      },
    ]);
  };

  const addCatalogSource = (
    target: "day0" | "stage",
    sourceType: "gradient" | "job" | "basepaint",
    sourceId: string,
    defaultLabel: string,
    curveRole?: "target" | "matched"
  ) => {
    const src: CurveInputSource = {
      id: `${target}-${sourceType}-${sourceId}-${curveRole || "default"}-${Date.now()}`,
      label: defaultLabel,
      stageRole: target === "day0" ? "day0" : "aged",
      sourceType,
      sourceId,
      curveRole: sourceType === "job" ? (curveRole || "target") : undefined,
      sourceName: defaultLabel,
    };
    if (target === "day0") {
      setDay0Source(src);
    } else {
      setStageSources((prev) => [...prev, src]);
    }
  };

  const runBridgeAnalysis = async () => {
    if (!day0Source || stageSources.length === 0) {
      setErrText("Select a Day 0 Reference scan and add at least one comparison stage (Day 1 / Aged / Top / Bottom / Rub-Out).");
      return;
    }
    setAnalyzing(true);
    setErrText(null);
    try {
      const res = await fetch("/api/spectro-bridge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "analyze_stability",
          specularMode,
          glossLevel,
          day0: day0Source,
          comparisons: stageSources,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.report) {
        throw new Error(data.error || "Optical stability analysis failed.");
      }
      onReportGenerated(data.report as OpticalStabilityReport);
      setBridgeState({
        status: "live",
        targetUrl: data.targetUrl,
        message: `Analyzed via ${data.targetUrl} (HMAC-SHA256 Verified)`,
      });
    } catch (e) {
      setErrText(e instanceof Error ? e.message : "Failed to analyze optical curves");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="bg-slate-50 border border-indigo-200 rounded-xl p-3.5 space-y-3 text-xs">
      {/* Header + Live Handshake Test */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-indigo-700" />
          <div>
            <div className="font-bold text-indigo-950">
              Kc-spectro Authenticated Bridge (Day 0 vs Day 1 / Aged / Top vs Bottom / Rub-Out)
            </div>
            <div className="text-[11px] text-slate-600">
              HMAC-SHA256 signed server-to-server pipeline · Runs full Kubelka–Munk &amp; CIE ΔE2000 on Kc-spectro
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={pingBridge}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-300 bg-white hover:bg-indigo-50 text-indigo-900 font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${bridgeState.status === "checking" ? "animate-spin" : ""}`} />
            Test Bridge
          </button>
          <button
            type="button"
            onClick={loadCatalog}
            disabled={loadingCatalog}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-semibold cursor-pointer disabled:opacity-60"
          >
            {loadingCatalog ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
            Pull Kc-spectro Catalog
          </button>
        </div>
      </div>

      {bridgeState.message && (
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[11px] ${
            bridgeState.status === "live"
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : bridgeState.status === "deploy-pending"
                ? "bg-amber-50 border-amber-300 text-amber-950"
                : "bg-red-50 border-red-300 text-red-900"
          }`}
        >
          {bridgeState.status === "live" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
          )}
          <span>{bridgeState.message}</span>
        </div>
      )}

      {errText && (
        <div className="bg-red-50 border border-red-300 text-red-900 rounded-lg px-3 py-2 text-[11px]">
          {errText}
        </div>
      )}

      {/* Optical Test Parameters + Direct File Upload (.sqcx / .xlsx / .csv) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="font-bold text-slate-900">1. Optical Setup &amp; Upload Spectro File</div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-0.5">
              <span className="text-[10px] font-semibold text-slate-600">Specular Mode</span>
              <select
                value={specularMode}
                onChange={(e) => setSpecularMode(e.target.value as "SCE" | "SCI")}
                className="w-full border border-slate-300 rounded px-2 py-1 bg-white"
              >
                <option value="SCE">SCE (Visual Gloss Excluded)</option>
                <option value="SCI">SCI (Pure Strength Included)</option>
              </select>
            </label>
            <label className="space-y-0.5">
              <span className="text-[10px] font-semibold text-slate-600">Base Paint Gloss</span>
              <select
                value={glossLevel}
                onChange={(e) => setGlossLevel(e.target.value)}
                className="w-full border border-slate-300 rounded px-2 py-1 bg-white"
              >
                <option value="flat">Flat (K2=0.60)</option>
                <option value="matte">Matte (K2=0.55)</option>
                <option value="satin">Satin (K2=0.45)</option>
                <option value="semi-gloss">Semi-Gloss (K2=0.40)</option>
                <option value="gloss">Gloss (K2=0.35)</option>
              </select>
            </label>
          </div>

          <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-900 font-semibold cursor-pointer">
            {uploadingFile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploadingFile ? "Sending to Kc-spectro..." : "Upload .sqcx / .xlsx / .csv to Extract Curves"}</span>
            <input
              type="file"
              accept=".sqcx,.xlsx,.xls,.csv"
              onChange={(e) => handleFileUpload(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          {uploadedItems.length > 0 && (
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {uploadedItems.map((item) => (
                <div
                  key={item.uid}
                  className="flex flex-wrap items-center justify-between gap-1.5 p-2 rounded-lg border border-slate-200 bg-slate-50"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {item.hex && (
                      <span
                        className="w-4 h-4 rounded border border-slate-300 shrink-0"
                        style={{ backgroundColor: item.hex }}
                      />
                    )}
                    <div className="truncate">
                      <div className="font-bold text-slate-900 truncate">{item.name}</div>
                      <div className="text-[10px] text-slate-500">
                        {item.group} · {item.specularComponent || "SCE"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => assignDay0FromFile(item)}
                      className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Set Day 0
                    </button>
                    <button
                      type="button"
                      onClick={() => addStageFromFile(item, "aged")}
                      className="px-2 py-0.5 rounded bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"
                    >
                      + Stage
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Day 0 + Stages Queue */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3 space-y-2.5">
          <div className="font-bold text-slate-900">2. Assigned Comparison Pipeline</div>

          <div className="p-2.5 rounded-lg border border-slate-300 bg-slate-50 flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500">Day 0 Reference (Baseline 100%): </span>
              <span className="font-bold text-slate-900">
                {day0Source ? day0Source.label : "Not selected yet — pick from uploaded file or Kc-spectro catalog"}
              </span>
            </div>
            {day0Source && (
              <button
                type="button"
                onClick={() => setDay0Source(null)}
                className="text-red-600 hover:text-red-800 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Comparison Stages vs Day 0 ({stageSources.length})
            </div>
            {stageSources.length === 0 ? (
              <p className="text-[11px] text-slate-500 italic">
                Add Day 1 (24 h), 72 h, 7d Oven, Top Layer, Bottom Layer, or Rub-Out scans using &ldquo;+ Stage&rdquo;.
              </p>
            ) : (
              stageSources.map((st, idx) => (
                <div key={st.id} className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) =>
                      setStageSources((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                      )
                    }
                    className="sm:col-span-5 border border-slate-300 rounded px-2 py-1 bg-white font-semibold"
                  />
                  <select
                    value={st.stageRole}
                    onChange={(e) =>
                      setStageSources((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, stageRole: e.target.value as OpticalStageRole } : x
                        )
                      )
                    }
                    className="sm:col-span-6 border border-slate-300 rounded px-2 py-1 bg-white"
                  >
                    {STAGE_ROLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setStageSources((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 justify-self-end text-red-600 hover:text-red-800 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={runBridgeAnalysis}
              disabled={analyzing || !day0Source || stageSources.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer disabled:opacity-50"
            >
              {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
              {analyzing ? "Calculating ΔE2000 & K/S on Kc-spectro..." : "Run Optical Stability Analysis via Kc-spectro"}
            </button>
          </div>
        </div>
      </div>

      {/* Saved Kc-spectro Catalog Browser (3 Separate Collapsible Dropdowns: Gradients, Match Jobs, Bases) */}
      {catalog && (() => {
        const q = catalogSearch.trim().toLowerCase();
        const filteredGradients = q
          ? catalog.gradients.filter((g) =>
              `${g.pigmentId?.name || ""} ${g.pigmentId?.code || ""} ${g.basePaintId?.name || ""} ${g.batchNumber || ""}`
                .toLowerCase()
                .includes(q)
            )
          : catalog.gradients;
        const filteredJobs = q
          ? catalog.jobs.filter((j) =>
              `${j.targetMetadata?.name || ""} ${j.selectedCandidateLabel || ""} ${j.basePaintId?.name || ""}`
                .toLowerCase()
                .includes(q)
            )
          : catalog.jobs;
        const filteredBases = q
          ? catalog.basePaints.filter((b) =>
              `${b.name || ""} ${b.code || ""} ${b.glossLevel || ""}`.toLowerCase().includes(q)
            )
          : catalog.basePaints;

        return (
          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-900">
                Saved Scans from Kc-spectro ({filteredGradients.length} Gradients · {filteredJobs.length} Match Jobs · {filteredBases.length} Bases)
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Instant filter pigment / job / base..."
                  className="border border-slate-300 rounded px-2 py-1 text-[11px]"
                />
                <button
                  type="button"
                  onClick={loadCatalog}
                  className="px-2.5 py-1 rounded bg-slate-800 text-white text-[11px] font-semibold cursor-pointer"
                >
                  Sync
                </button>
              </div>
            </div>

            {/* Dropdown 1: Gradients */}
            <div className="border border-amber-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setOpenCatalogSections((s) => ({ ...s, gradients: !s.gradients }))
                }
                className="w-full px-3 py-2 bg-amber-50/70 hover:bg-amber-50 flex items-center justify-between text-xs font-bold text-amber-950 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  {openCatalogSections.gradients ? (
                    <ChevronDown className="w-4 h-4 text-amber-700" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-amber-700" />
                  )}
                  1. Pigment Gradients ({filteredGradients.length})
                </span>
                <span className="text-[10px] font-semibold text-amber-800">
                  {openCatalogSections.gradients ? "Hide ▲" : "Open to pick ▼"}
                </span>
              </button>
              {openCatalogSections.gradients && (
                <div className={`p-2.5 grid grid-cols-1 ${compact ? "md:grid-cols-2" : "md:grid-cols-3"} gap-2 max-h-60 overflow-y-auto bg-white`}>
                  {filteredGradients.length === 0 ? (
                    <p className="text-[11px] text-slate-500 col-span-full">No gradients match this filter.</p>
                  ) : (
                    filteredGradients.map((g) => {
                      const title = `${g.pigmentId?.code || "Pigment"} ${g.pigmentWeightGrams}g (${g.basePaintId?.name || "Base"})`;
                      return (
                        <div key={g._id} className="p-2 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-1.5">
                          <div className="truncate">
                            <div className="font-semibold text-slate-900 truncate">{title}</div>
                            <div className="text-[10px] text-slate-500">
                              Gradient {g.batchNumber ? `#${g.batchNumber}` : ""}
                            </div>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => addCatalogSource("day0", "gradient", g._id, title)}
                              className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold cursor-pointer"
                            >
                              Day 0
                            </button>
                            <button
                              type="button"
                              onClick={() => addCatalogSource("stage", "gradient", g._id, title)}
                              className="px-1.5 py-0.5 rounded bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"
                              title="Add to Comparison Stages"
                            >
                              <Plus className="w-3 h-3 inline" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Dropdown 2: Match Jobs */}
            <div className="border border-indigo-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setOpenCatalogSections((s) => ({ ...s, jobs: !s.jobs }))
                }
                className="w-full px-3 py-2 bg-indigo-50/70 hover:bg-indigo-50 flex items-center justify-between text-xs font-bold text-indigo-950 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  {openCatalogSections.jobs ? (
                    <ChevronDown className="w-4 h-4 text-indigo-700" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-indigo-700" />
                  )}
                  2. Formulation Match Jobs ({filteredJobs.length})
                </span>
                <span className="text-[10px] font-semibold text-indigo-800">
                  {openCatalogSections.jobs ? "Hide ▲" : "Open to pick ▼"}
                </span>
              </button>
              {openCatalogSections.jobs && (
                <div className={`p-2.5 grid grid-cols-1 ${compact ? "md:grid-cols-2" : "md:grid-cols-3"} gap-2 max-h-60 overflow-y-auto bg-white`}>
                  {filteredJobs.length === 0 ? (
                    <p className="text-[11px] text-slate-500 col-span-full">No match jobs match this filter.</p>
                  ) : (
                    filteredJobs.map((j) => {
                      const baseLabel = `${j.targetMetadata?.name || "Match Job"} (${j.basePaintId?.name || "Base"})`;
                      return (
                        <div key={j._id} className="p-2 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-1.5">
                          <div className="truncate">
                            <div className="font-semibold text-slate-900 truncate">{baseLabel}</div>
                            <div className="text-[10px] text-slate-500">
                              {j.selectedCandidateLabel || "Job"} · ΔE {j.deltaE ?? "—"}
                            </div>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => addCatalogSource("day0", "job", j._id, `${baseLabel} · Target`, "target")}
                              className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold cursor-pointer"
                              title="Use Job Target curve as Day 0 Reference"
                            >
                              Day 0
                            </button>
                            <button
                              type="button"
                              onClick={() => addCatalogSource("stage", "job", j._id, `${baseLabel} · Target`, "target")}
                              className="px-1.5 py-0.5 rounded bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"
                              title="Add Target curve as comparison stage"
                            >
                              + Target
                            </button>
                            <button
                              type="button"
                              onClick={() => addCatalogSource("stage", "job", j._id, `${baseLabel} · Matched`, "matched")}
                              className="px-1.5 py-0.5 rounded bg-teal-700 text-white text-[10px] font-bold cursor-pointer"
                              title="Add Matched recipe curve as comparison stage"
                            >
                              + Match
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Dropdown 3: Base Paints */}
            <div className="border border-emerald-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  setOpenCatalogSections((s) => ({ ...s, bases: !s.bases }))
                }
                className="w-full px-3 py-2 bg-emerald-50/70 hover:bg-emerald-50 flex items-center justify-between text-xs font-bold text-emerald-950 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  {openCatalogSections.bases ? (
                    <ChevronDown className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-emerald-700" />
                  )}
                  3. Base Paints ({filteredBases.length})
                </span>
                <span className="text-[10px] font-semibold text-emerald-800">
                  {openCatalogSections.bases ? "Hide ▲" : "Open to pick ▼"}
                </span>
              </button>
              {openCatalogSections.bases && (
                <div className={`p-2.5 grid grid-cols-1 ${compact ? "md:grid-cols-2" : "md:grid-cols-3"} gap-2 max-h-60 overflow-y-auto bg-white`}>
                  {filteredBases.length === 0 ? (
                    <p className="text-[11px] text-slate-500 col-span-full">No base paints match this filter.</p>
                  ) : (
                    filteredBases.map((b) => {
                      const title = `${b.name}${b.code ? ` [${b.code}]` : ""}`;
                      return (
                        <div key={b._id} className="p-2 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-1.5">
                          <div className="truncate">
                            <div className="font-semibold text-slate-900 truncate">{title}</div>
                            <div className="text-[10px] text-slate-500">
                              Gloss: {b.glossLevel || "—"}
                            </div>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => addCatalogSource("day0", "basepaint", b._id, title)}
                              className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold cursor-pointer"
                            >
                              Day 0
                            </button>
                            <button
                              type="button"
                              onClick={() => addCatalogSource("stage", "basepaint", b._id, title)}
                              className="px-1.5 py-0.5 rounded bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"
                              title="Add to Comparison Stages"
                            >
                              <Plus className="w-3 h-3 inline" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Render Complete Optical Report Right Below */}
      {report && <SpectroStabilityReportView report={report} viscoOutputs={viscoOutputs} />}
    </div>
  );
}
