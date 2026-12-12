"use client";

import {
  AVOID_LIST,
  GOLDEN_RULES,
  RAW_MATERIAL_COAS,
  VISCOSITY_TARGETS,
} from "@/lib/colorantsData";
import { AlertTriangle, Ban, Beaker, Gauge, Scale, ShieldAlert } from "lucide-react";

export default function RulebookTab() {
  return (
    <div className="space-y-6">
      {/* Golden Ratios */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center gap-2">
          <Scale className="w-4 h-4 text-teal-300" />
          <h2 className="font-semibold text-sm tracking-wide">
            1. The Golden Ratios (100% Weight Format — What Happens Too Low vs. Too High)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                <th className="py-2.5 px-4 font-semibold">Rule / Ratio (Weight)</th>
                <th className="py-2.5 px-3 font-semibold">Hard Limit</th>
                <th className="py-2.5 px-3 font-semibold">Ideal / Sweet Spot</th>
                <th className="py-2.5 px-3 font-semibold text-amber-800">If Too Low</th>
                <th className="py-2.5 px-3 font-semibold text-red-800">If Too High</th>
                <th className="py-2.5 px-3 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {GOLDEN_RULES.map((r) => (
                <tr key={r.rule} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{r.rule}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-800">{r.limit}</td>
                  <td className="py-2.5 px-3 text-teal-800 font-medium">{r.ideal}</td>
                  <td className="py-2.5 px-3 text-amber-900 bg-amber-50/40">{r.ifTooLow}</td>
                  <td className="py-2.5 px-3 text-red-900 bg-red-50/40">{r.ifTooHigh}</td>
                  <td className="py-2.5 px-3 text-slate-500">{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* DO NOT USE List */}
      <section className="bg-red-50/70 border border-red-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Ban className="w-5 h-5 text-red-700" />
          <h2 className="font-bold text-red-900 text-sm">
            2. DO NOT USE / Strictly Avoid in POS Machine Colorants
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {AVOID_LIST.map((a) => (
            <div
              key={a.item}
              className="bg-white border border-red-200 rounded-lg px-3.5 py-2.5 flex gap-2.5 items-start"
            >
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-red-900">{a.item}</div>
                <div className="text-xs text-slate-700 mt-0.5">{a.reason}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Raw Material COAs */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Beaker className="w-4 h-4 text-teal-700" />
          <h2 className="font-bold text-slate-900 text-sm">
            3. Your Raw Material Specs (COAs & Technical Data Sheets)
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RAW_MATERIAL_COAS.map((mat) => (
            <div
              key={mat.name}
              className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">{mat.name}</div>
                  <div className="text-[11px] text-slate-500">{mat.supplier}</div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    mat.badge === "PREFERRED"
                      ? "bg-emerald-100 text-emerald-800"
                      : mat.badge === "CAUTION"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-teal-100 text-teal-800"
                  }`}
                >
                  {mat.badge}
                </span>
              </div>
              <dl className="divide-y divide-slate-100 text-xs">
                {mat.specs.map(([k, v]) => (
                  <div key={k} className="px-4 py-1.5 flex justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">{k}</dt>
                    <dd className="text-slate-900 font-medium text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* Viscosity & Rheology Targets */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-slate-800 text-white flex items-center gap-2">
          <Gauge className="w-4 h-4 text-teal-300" />
          <h2 className="font-semibold text-sm">
            4. Viscosity & Rheology Targets (Shear-Thinning Flow)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                <th className="py-2 px-4 font-semibold">Measurement</th>
                <th className="py-2 px-3 font-semibold">Target Range</th>
                <th className="py-2 px-3 font-semibold text-amber-800">If Too Low</th>
                <th className="py-2 px-3 font-semibold text-red-800">If Too High</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {VISCOSITY_TARGETS.map((v) => (
                <tr key={v.test}>
                  <td className="py-2 px-4 font-semibold text-slate-900">{v.test}</td>
                  <td className="py-2 px-3 font-mono text-teal-800 font-medium">{v.range}</td>
                  <td className="py-2 px-3 text-slate-700">{v.low}</td>
                  <td className="py-2 px-3 text-slate-700">{v.high}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Patent Conflicts Resolved */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-teal-900 text-white flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-teal-200" />
          <h2 className="font-semibold text-sm">
            5. Conflicting Patent Advice (Resolved So You Don&apos;t Get Confused)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                <th className="py-2 px-4 font-semibold">Topic</th>
                <th className="py-2 px-3 font-semibold">Older Source</th>
                <th className="py-2 px-3 font-semibold">Newer Patents</th>
                <th className="py-2 px-3 font-semibold">What You Should Do</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2 px-4 font-semibold">Alkyl Polyglycosides (APG)</td>
                <td className="py-2 px-3">Glidden 1994 recommends APG</td>
                <td className="py-2 px-3">Akzo Nobel: AVOID (poor stability, viscous, yellow tint)</td>
                <td className="py-2 px-3 font-medium text-teal-800">Stick with DELTA-S 5225; skip APG</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold">Cellulosic Thickener (HEC)</td>
                <td className="py-2 px-3">Delta sheets use 0.2% Natrosol 250 HBR</td>
                <td className="py-2 px-3">Akzo Nobel warns organic thickeners clash in alkyd paints</td>
                <td className="py-2 px-3 font-medium text-teal-800">Use Bentone WBS first; HEC ≤ 0.2% only if needed</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold">Pure PEG 400 vs. Blends</td>
                <td className="py-2 px-3">Glidden uses PEG 200/300/400 alone</td>
                <td className="py-2 px-3">Akzo adds PPG 725 (no stalactites); Lorama adds Glycerol+Urea (-15 °C)</td>
                <td className="py-2 px-3 font-medium text-teal-800">Blend PEG 400 with PPG 725 or Glycerol</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold">Talc Particle Size</td>
                <td className="py-2 px-3">2050 N called &quot;5 micron&quot; (D50 = 6.2 µm)</td>
                <td className="py-2 px-3">Glidden: ≤ 5 µm; 2050 N D97 is 22.1 µm!</td>
                <td className="py-2 px-3 font-medium text-teal-800">Use MICRON TALC 2 MICRON (D97 = 9.63 µm)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
