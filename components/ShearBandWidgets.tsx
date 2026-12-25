"use client";

import React from "react";
import type { ViscoQcScan } from "@/lib/experimentTypes";
import {
  evaluateCurveShearZones,
  evaluateThreeZoneBaselineDrift,
  type DriftSeverity,
  type ShearBandProfileId,
  type ShearBandSpec,
  type ZoneSeverity,
} from "@/lib/viscoShearZones";

interface ShearBandSelectorProps {
  value: ShearBandProfileId;
  onChange: (next: ShearBandProfileId) => void;
  marketScanCount: number;
}

const BAND_OPTIONS: ReadonlyArray<{ id: ShearBandProfileId; label: string }> = [
  { id: "off", label: "Off" },
  { id: "standard", label: "Standard Colorant" },
  { id: "oxide", label: "Dense Oxide / TiO₂" },
  { id: "extender40", label: "40% Extender Base" },
  { id: "marketLive", label: "Market Avg (Live)" },
];

export function ShearBandSelector({
  value,
  onChange,
  marketScanCount,
}: ShearBandSelectorProps) {
  return (
    <div
      className="inline-flex flex-wrap items-center rounded-lg overflow-hidden border border-emerald-700/70 bg-indigo-900"
      title="Shade LSV (10 rpm), MSV (30–50 rpm), and HSV (100 rpm) acceptable corridors & self-updating Market Live bands"
    >
      <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-300 bg-indigo-950/70 border-r border-indigo-800">
        Bands:
      </span>
      {BAND_OPTIONS.map((opt) => {
        const active = value === opt.id;
        const labelText =
          opt.id === "marketLive" ? `Market Live (${marketScanCount})` : opt.label;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`px-1.5 py-0.5 text-[10.5px] font-semibold cursor-pointer border-l border-indigo-800 first:border-l-0 ${
              active
                ? "bg-emerald-400 text-slate-950"
                : "text-indigo-200 hover:bg-indigo-800"
            }`}
          >
            {labelText}
          </button>
        );
      })}
    </div>
  );
}

export function ShearBandInfoBanner({ spec }: { spec: ShearBandSpec | null }) {
  if (!spec) return null;
  return (
    <div className="px-4 py-1.5 bg-emerald-50/80 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-950">
      <div className="flex flex-wrap items-center gap-2">
        <span className="px-2 py-0.5 rounded bg-emerald-200 text-emerald-950 font-bold text-[10px]">
          {spec.shortTag}
        </span>
        <span className="font-mono font-semibold text-[10.5px]">
          LSV (10 rpm): {spec.lsv.prefMin.toLocaleString()}–{spec.lsv.prefMax.toLocaleString()} ·
          MSV (30–50): {spec.msv.prefMin.toLocaleString()}–{spec.msv.prefMax.toLocaleString()} ·
          HSV (100): {spec.hsv.prefMin.toLocaleString()}–{spec.hsv.prefMax.toLocaleString()} mPa·s
        </span>
      </div>
      <span className="text-[10.5px] text-emerald-900">
        {spec.basisNote}{" "}
        <em>
          (Target bands use ready-to-dispense POS machine colorants &amp; extender bases only — raw Pidifine pastes feed the Premix Estimator &amp; drum drift baseline, not POS target zones.)
        </em>
      </span>
    </div>
  );
}

interface ShearBandSvgBoxesProps {
  spec: ShearBandSpec;
  xPos: (idx: number) => number;
  yPos: (val: number) => number;
  PAD_T: number;
  plotH: number;
}

export function ShearBandSvgBoxes({
  spec,
  xPos,
  yPos,
  PAD_T,
  plotH,
}: ShearBandSvgBoxesProps) {
  const bottomY = PAD_T + plotH;

  const drawBox = (
    key: string,
    title: string,
    x1: number,
    x2: number,
    minV: number,
    maxV: number
  ) => {
    const rawTop = yPos(maxV);
    const rawBot = yPos(minV);
    const yTop = Math.max(PAD_T, Math.min(bottomY, rawTop));
    const yBot = Math.max(PAD_T, Math.min(bottomY, rawBot));
    const h = yBot - yTop;
    if (h < 3) return null;
    return (
      <g key={key} pointerEvents="none">
        <rect
          x={x1}
          y={yTop}
          width={Math.max(12, x2 - x1)}
          height={h}
          rx={4}
          fill="#10b981"
          fillOpacity={0.13}
          stroke="#059669"
          strokeOpacity={0.6}
          strokeWidth={1.1}
          strokeDasharray="4 2"
        />
        <text
          x={(x1 + x2) / 2}
          y={Math.min(bottomY - 3, yTop + 10)}
          textAnchor="middle"
          fontSize="8.2"
          fontWeight="700"
          fill="#065f46"
        >
          {title}
        </text>
      </g>
    );
  };

  return (
    <g pointerEvents="none">
      {drawBox("lsv-zone", "LSV", xPos(0) - 18, xPos(0) + 18, spec.lsv.prefMin, spec.lsv.prefMax)}
      {drawBox(
        "msv-zone",
        "MSV (30–50)",
        xPos(2) - 14,
        xPos(4) + 14,
        spec.msv.prefMin,
        spec.msv.prefMax
      )}
      {drawBox("hsv-zone", "HSV", xPos(9) - 18, xPos(9) + 18, spec.hsv.prefMin, spec.hsv.prefMax)}
    </g>
  );
}

function sevChipClass(s: ZoneSeverity): string {
  if (s === "PASS") return "bg-emerald-100 text-emerald-900 border-emerald-300";
  if (s === "WARN") return "bg-amber-100 text-amber-900 border-amber-300";
  if (s === "FAIL") return "bg-rose-100 text-rose-900 border-rose-300";
  return "bg-slate-100 text-slate-500 border-slate-200";
}

function driftTextClass(d: DriftSeverity): string {
  if (d === "BASE") return "text-indigo-800";
  if (d === "PASS") return "text-emerald-700";
  if (d === "WATCH") return "text-amber-700";
  if (d === "DRIFT") return "text-rose-700";
  return "text-slate-400";
}

export function ShearZoneStatusBadges({
  scan,
  spec,
}: {
  scan: ViscoQcScan;
  spec: ShearBandSpec | null;
}) {
  if (!spec) return <span className="text-slate-400 font-sans text-[10px]">Bands Off</span>;
  const ev = evaluateCurveShearZones(scan, spec);
  return (
    <div
      className="inline-flex items-center gap-1 font-mono text-[9.5px]"
      title={`LSV (10 rpm): ${ev.lsv.val ?? "—"} vs ${ev.lsv.targetText} | MSV (30–50): ${ev.msv.val ?? "—"} vs ${ev.msv.targetText} | HSV (100): ${ev.hsv.val ?? "—"} vs ${ev.hsv.targetText}`}
    >
      <span className={`px-1 py-0.5 rounded border font-bold ${sevChipClass(ev.lsv.status)}`}>
        L:{ev.lsv.status === "PASS" ? "✓" : ev.lsv.status === "WARN" ? "!" : ev.lsv.status === "FAIL" ? "✕" : "—"}
      </span>
      <span className={`px-1 py-0.5 rounded border font-bold ${sevChipClass(ev.msv.status)}`}>
        M:{ev.msv.status === "PASS" ? "✓" : ev.msv.status === "WARN" ? "!" : ev.msv.status === "FAIL" ? "✕" : "—"}
      </span>
      <span className={`px-1 py-0.5 rounded border font-bold ${sevChipClass(ev.hsv.status)}`}>
        H:{ev.hsv.status === "PASS" ? "✓" : ev.hsv.status === "WARN" ? "!" : ev.hsv.status === "FAIL" ? "✕" : "—"}
      </span>
    </div>
  );
}

export function ThreeZoneDriftCell({
  scan,
  baselineScan,
  isBase,
}: {
  scan: ViscoQcScan;
  baselineScan: ViscoQcScan | null | undefined;
  isBase: boolean;
}) {
  const dr = evaluateThreeZoneBaselineDrift(scan, baselineScan, isBase);
  if (isBase) {
    return <span className="font-bold text-indigo-800">Base (0%)</span>;
  }
  const fmt = (v: number | null) => (v == null ? "—" : `${v > 0 ? `+${v}` : v}%`);
  return (
    <div
      className="inline-flex items-center gap-1 font-mono text-[10px]"
      title="±10% Pass · ±10–20% Watch · > ±20% Drift vs Baseline at LSV (10), MSV (30/50), HSV (100)"
    >
      <span className={`font-bold ${driftTextClass(dr.status10)}`}>{fmt(dr.pct10)}</span>
      <span className="text-slate-300">/</span>
      <span className={`font-bold ${driftTextClass(dr.statusMid)}`}>{fmt(dr.pctMid)}</span>
      <span className="text-slate-300">/</span>
      <span className={`font-bold ${driftTextClass(dr.status100)}`}>{fmt(dr.pct100)}</span>
    </div>
  );
}
