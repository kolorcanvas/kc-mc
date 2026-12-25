"use client";

import React, { useMemo, useState } from "react";
import { Activity, Check } from "lucide-react";
import type { CommercialColorantRecord } from "@/lib/experimentTypes";

const PALETTE = [
  "#2563eb",
  "#dc2626",
  "#059669",
  "#d97706",
  "#7c3aed",
  "#0891b2",
  "#db2777",
  "#4f46e5",
  "#0f766e",
  "#b45309",
];

export default function CommercialReflectanceOverlay({
  items,
}: {
  items: CommercialColorantRecord[];
}) {
  const [metric, setMetric] = useState<"reflectance" | "ks">("reflectance");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const plottable = useMemo(() => {
    return items
      .filter((cc) => cc.opticalReport?.day0?.reflectanceCurve?.length)
      .map((cc, idx) => {
        const rep = cc.opticalReport!;
        const day0 = rep.day0;
        const pts =
          metric === "reflectance"
            ? day0.reflectanceCurve.map((p) => ({ nm: p.nm, val: p.R }))
            : day0.ksCurve.map((p) => ({ nm: p.nm, val: p.ks }));
        return {
          key: cc._id || cc.slug,
          code: cc.code,
          brand: cc.brand,
          pigmentIndex: cc.pigmentIndex,
          colorFamily: cc.colorFamily,
          color: day0.hexByIlluminant?.D65 || PALETTE[idx % PALETTE.length],
          strokeColor: PALETTE[idx % PALETTE.length],
          labD65: day0.labByIlluminant?.D65,
          peakNm: day0.peakAbsorptionNm,
          peakKs: day0.peakKs,
          strengthPct: day0.tintingStrengthPct,
          points: pts,
        };
      });
  }, [items, metric]);

  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const visible = useMemo(
    () => plottable.filter((p) => !hidden[p.key]),
    [plottable, hidden]
  );

  if (plottable.length === 0) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 text-xs text-slate-600">
        No spectrophotometer reflectance curves pulled yet. Open any commercial colorant below and pull its <strong>Kc-spectro Reflectance &amp; K/S</strong> curve to compare spectra side-by-side here.
      </div>
    );
  }

  const wavelengths = plottable[0].points.map((p) => p.nm);
  const W = 880;
  const H = 260;
  const PAD_L = 56;
  const PAD_R = 170;
  const PAD_T = 20;
  const PAD_B = 34;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const yMax =
    metric === "reflectance"
      ? 100
      : Math.max(
          0.5,
          Math.ceil(
            Math.max(...visible.flatMap((s) => s.points.map((p) => p.val)), 1) * 1.15
          )
        );

  const xPos = (i: number) => PAD_L + (i / Math.max(1, wavelengths.length - 1)) * plotW;
  const yPos = (v: number) => PAD_T + plotH - (Math.max(0, Math.min(yMax, v)) / yMax) * plotH;

  return (
    <div className="bg-white border border-violet-200 rounded-xl shadow-xs overflow-hidden text-xs">
      <div className="px-4 py-2.5 bg-violet-950 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold">
          <Activity className="w-4 h-4 text-violet-300" />
          <span>Commercial POS Reflectance &amp; K/S Spectral Comparator (360–740 nm)</span>
          <span className="px-2 py-0.5 rounded-full bg-violet-800 text-[10px] font-mono">
            {visible.length} / {plottable.length} spectra
          </span>
        </div>

        <div className="inline-flex rounded-lg overflow-hidden border border-violet-700 bg-violet-900 text-[11px]">
          <button
            type="button"
            onClick={() => setMetric("reflectance")}
            className={`px-2.5 py-0.5 font-semibold cursor-pointer ${
              metric === "reflectance" ? "bg-emerald-400 text-slate-950" : "text-violet-200 hover:bg-violet-800"
            }`}
          >
            Reflectance (%R)
          </button>
          <button
            type="button"
            onClick={() => setMetric("ks")}
            className={`px-2.5 py-0.5 font-semibold cursor-pointer ${
              metric === "ks" ? "bg-emerald-400 text-slate-950" : "text-violet-200 hover:bg-violet-800"
            }`}
          >
            Kubelka-Munk (K/S)
          </button>
        </div>
      </div>

      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-bold uppercase text-slate-500 mr-1">Market Spectra:</span>
        {plottable.map((s) => {
          const active = !hidden[s.key];
          return (
            <button
              key={s.key}
              type="button"
              onClick={() =>
                setHidden((prev) => {
                  const next = { ...prev, [s.key]: !prev[s.key] };
                  return plottable.some((p) => !next[p.key]) ? next : prev;
                })
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${
                active ? "bg-white text-slate-900" : "bg-slate-100 text-slate-400 opacity-60"
              }`}
              style={active ? { borderColor: s.strokeColor } : undefined}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.strokeColor }} />
              <span>
                {s.brand} {s.code} ({s.pigmentIndex || s.colorFamily})
              </span>
              {active && <Check className="w-3 h-3 text-emerald-700" />}
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-white overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[680px] h-auto select-none">
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const tick = Number((f * yMax).toFixed(metric === "reflectance" ? 0 : 1));
            const yy = yPos(tick);
            return (
              <g key={f}>
                <line x1={PAD_L} y1={yy} x2={PAD_L + plotW} y2={yy} stroke="#e2e8f0" />
                <text x={PAD_L - 8} y={yy + 3.5} textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="#64748b">
                  {metric === "reflectance" ? `${tick}%` : tick}
                </text>
              </g>
            );
          })}

          {wavelengths.map((nm, i) => {
            if (nm % 40 !== 0 && i !== 0 && i !== wavelengths.length - 1) return null;
            const xx = xPos(i);
            return (
              <g key={nm}>
                <line x1={xx} y1={PAD_T} x2={xx} y2={PAD_T + plotH} stroke="#f1f5f9" />
                <text x={xx} y={H - 12} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
                  {nm}
                </text>
              </g>
            );
          })}

          {hoverIdx != null && (
            <line
              x1={xPos(hoverIdx)}
              y1={PAD_T}
              x2={xPos(hoverIdx)}
              y2={PAD_T + plotH}
              stroke="#7c3aed"
              strokeWidth={1.3}
            />
          )}

          {visible.map((s) => {
            const d = s.points
              .map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yPos(p.val).toFixed(1)}`)
              .join(" ");
            const lastPt = s.points[s.points.length - 1];
            return (
              <g key={s.key} pointerEvents="none">
                <path d={d} fill="none" stroke={s.strokeColor} strokeWidth={2.2} />
                {lastPt && (
                  <text
                    x={W - PAD_R + 8}
                    y={yPos(lastPt.val) + 3}
                    fontSize="9"
                    fontWeight="700"
                    fill={s.strokeColor}
                  >
                    {s.code} ({s.pigmentIndex || "POS"}) · Peak {s.peakNm}nm
                  </text>
                )}
              </g>
            );
          })}

          <rect
            x={PAD_L}
            y={PAD_T}
            width={plotW}
            height={plotH}
            fill="transparent"
            className="cursor-crosshair"
            onMouseMove={(e) => {
              const svgEl = e.currentTarget.ownerSVGElement;
              if (!svgEl) return;
              const rect = svgEl.getBoundingClientRect();
              const svgX = ((e.clientX - rect.left) / rect.width) * W;
              const frac = Math.max(0, Math.min(1, (svgX - PAD_L) / Math.max(1, plotW)));
              const idx = Math.round(frac * Math.max(0, wavelengths.length - 1));
              if (hoverIdx !== idx) setHoverIdx(idx);
            }}
            onMouseLeave={() => setHoverIdx(null)}
          />
        </svg>

        <div className="mt-2 px-3 py-2 h-[36px] rounded-lg bg-violet-50/70 border border-violet-200 flex items-center gap-3 text-[11px] font-mono whitespace-nowrap overflow-x-auto">
          {hoverIdx != null ? (
            <>
              <strong className="text-violet-950">@ {wavelengths[hoverIdx]} nm:</strong>
              {visible.map((s) => (
                <span key={s.key} className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.strokeColor }} />
                  <span>{s.code}:</span>
                  <strong>
                    {s.points[hoverIdx]
                      ? metric === "reflectance"
                        ? `${s.points[hoverIdx].val.toFixed(1)}%R`
                        : s.points[hoverIdx].val.toFixed(3)
                      : "—"}
                  </strong>
                </span>
              ))}
            </>
          ) : (
            <span className="font-sans text-slate-600">
              Hover across 360–740 nm to inspect exact Reflectance %R or K/S spectral overlap across market colorants.
            </span>
          )}
        </div>
      </div>

      {/* CIELAB & Optical Benchmark Table */}
      <div className="border-t border-slate-200 overflow-x-auto">
        <table className="w-full min-w-[780px] text-[11px]">
          <thead>
            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
              <th className="py-2 px-3">Commercial Colorant</th>
              <th className="py-2 px-2">Color Family · Pigment</th>
              <th className="py-2 px-2 text-right">D65 L* / a* / b*</th>
              <th className="py-2 px-2 text-right">Peak λ</th>
              <th className="py-2 px-2 text-right">Peak K/S</th>
              <th className="py-2 px-3 text-right">Tinting Strength</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {plottable.map((s) => (
              <tr key={s.key} className="hover:bg-slate-50">
                <td className="py-1.5 px-3 font-sans font-bold text-slate-900">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full mr-1.5"
                    style={{ backgroundColor: s.strokeColor }}
                  />
                  {s.brand} {s.code}
                </td>
                <td className="py-1.5 px-2 font-sans text-slate-700">
                  {s.colorFamily} · {s.pigmentIndex || "—"}
                </td>
                <td className="py-1.5 px-2 text-right">
                  {s.labD65
                    ? `${s.labD65.L.toFixed(2)} / ${s.labD65.a.toFixed(2)} / ${s.labD65.b.toFixed(2)}`
                    : "—"}
                </td>
                <td className="py-1.5 px-2 text-right">{s.peakNm} nm</td>
                <td className="py-1.5 px-2 text-right">{s.peakKs.toFixed(3)}</td>
                <td className="py-1.5 px-3 text-right font-bold">{s.strengthPct.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
