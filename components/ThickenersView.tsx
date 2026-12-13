"use client";

import { useState } from "react";
import AppNavbar from "./AppNavbar";
import {
  SOLVENT_BASED_THICKENERS,
  THICKENER_DECISION_MATRIX,
  ThickenerEntry,
  WATER_BASED_THICKENERS,
} from "@/lib/thickenersData";
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  ExternalLink,
  Flame,
  Layers,
} from "lucide-react";

type SectionFilter = "ALL" | "WATER" | "SOLVENT";

export default function ThickenersView() {
  const [filter, setFilter] = useState<SectionFilter>("ALL");

  const renderCardGrid = (
    items: ThickenerEntry[],
    tone: "water" | "solvent"
  ) => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {items.map((item) => {
        const isBoth = item.medium === "BOTH";
        const badgeStyle = isBoth
          ? "bg-purple-100 text-purple-900 border-purple-200"
          : tone === "water"
          ? "bg-sky-100 text-sky-900 border-sky-200"
          : "bg-orange-100 text-orange-900 border-orange-200";
        const borderStyle = isBoth
          ? "border-purple-200"
          : tone === "water"
          ? "border-sky-200"
          : "border-orange-200";

        return (
          <div
            key={`${tone}-${item.id}`}
            className={`bg-white border ${borderStyle} rounded-xl shadow-xs overflow-hidden flex flex-col`}
          >
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-slate-900">{item.name}</div>
                <div className="text-[11px] font-semibold text-teal-800">{item.supplier}</div>
              </div>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${badgeStyle}`}
              >
                {item.mediumBadge}
              </span>
            </div>

            <div className="p-4 space-y-2.5 text-xs flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Chemistry &amp; Specs
                  </div>
                  <div className="text-slate-800 mt-0.5">{item.chemistryAndSpecs}</div>
                </div>
                <div className="bg-teal-50/60 border border-teal-100 rounded-lg p-2.5">
                  <div className="text-[10px] font-bold uppercase text-teal-800">
                    Typical Dosage in MC
                  </div>
                  <div className="font-mono font-bold text-teal-950 mt-0.5">
                    {item.dosageInMc}
                  </div>
                </div>
              </div>

              <div>
                <span className="font-bold text-slate-900">Best Pigments: </span>
                <span className="text-slate-700">{item.pigmentTarget}</span>
              </div>
              <div>
                <span className="font-bold text-slate-900">Incorporation &amp; How-To: </span>
                <span className="text-slate-700">{item.incorporationAndTips}</span>
              </div>
              <div>
                <span className="font-bold text-slate-900">Where Found in PDFs: </span>
                <span className="text-slate-600">{item.whereUsedInProject}</span>
              </div>

              <div className="bg-red-50/70 border border-red-200 rounded-lg p-2.5 flex items-start gap-2 text-[11px] text-red-900">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                <span>{item.warningOrLimit}</span>
              </div>
            </div>

            <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center gap-2">
              {item.pdfLinks.map((lnk) => (
                <a
                  key={lnk.path}
                  href={encodeURI(lnk.path)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900 bg-white border border-teal-200 px-2.5 py-0.5 rounded-md"
                >
                  {lnk.label} <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="thickeners"
        subtitle="Machine Colorant Thickeners · Part 1: Water-Based (HEC / Bentone WBS / Attagel) · Part 2: Solvent-Based (Aerosil / Bentone 27)"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Hero & Filter Pills */}
        <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-white rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-teal-300 bg-teal-500/15 border border-teal-400/30 px-2.5 py-0.5 rounded-full">
                <Layers className="w-3.5 h-3.5" />
                Machine Colorant Rheology &amp; Anti-Settling Guide
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
                Thickeners for Machine Colorants: Water-Based vs. Solvent-Based
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Compiled exclusively from your{" "}
                <span className="font-mono text-teal-200">Raw Materials/thickners</span> sheets,
                Delta formulations, and 5 POS patents: <strong>HEC &amp; Bentone® WBS</strong> lead
                water-based systems, <strong>Attagel® 50</strong> bridges both water and organic
                systems, and <strong>AEROSIL® 200 / R 805 &amp; Bentone® 27</strong> run solventborne
                &amp; polar PEG 400 systems.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
              {(
                [
                  { id: "ALL", label: "Show Both Parts" },
                  { id: "WATER", label: "1. Water-Based Only" },
                  { id: "SOLVENT", label: "2. Solvent-Based Only" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setFilter(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    filter === t.id
                      ? "bg-teal-500 text-slate-950 shadow"
                      : "text-slate-300 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Box Ideology Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-sky-950/60 border border-sky-400/30 rounded-xl p-3">
              <div className="font-bold text-sky-200 flex items-center gap-1.5">
                <Droplets className="w-4 h-4" /> Water-Based Thickeners
              </div>
              <p className="text-[11px] text-slate-200 mt-1">
                <strong>Bentone® WBS</strong> (8% pre-gel or sheared in water) +{" "}
                <strong>HEC (Natrosol 250 HBR ≤ 0.2–0.5%)</strong> +{" "}
                <strong>Optigel® SH / Bentone® EW / Laponite® RD</strong>.
              </p>
            </div>
            <div className="bg-purple-950/60 border border-purple-400/30 rounded-xl p-3">
              <div className="font-bold text-purple-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Dual Bridge (Both Systems)
              </div>
              <p className="text-[11px] text-slate-200 mt-1">
                <strong>Attagel® 50</strong> forms gels in ionic/non-ionic water solutions AND thickens
                organic/solvent liquid systems when paired with a surfactant.
              </p>
            </div>
            <div className="bg-orange-950/60 border border-orange-400/30 rounded-xl p-3">
              <div className="font-bold text-orange-200 flex items-center gap-1.5">
                <Flame className="w-4 h-4" /> Solvent-Based Thickeners
              </div>
              <p className="text-[11px] text-slate-200 mt-1">
                <strong>AEROSIL® 200</strong> (White Spirit/Alkyd — <em>NOT aqueous!</em>) ·{" "}
                <strong>AEROSIL® R 805</strong> (PEG 400 &amp; polar clear) ·{" "}
                <strong>Bentone® 27</strong> (Solvesso/MPA/universal).
              </p>
            </div>
          </div>
        </section>

        {/* PART 1: WATER-BASED THICKENERS */}
        {(filter === "ALL" || filter === "WATER") && (
          <section className="space-y-3">
            <div className="bg-sky-900 text-white rounded-xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Droplets className="w-4 h-4 text-sky-300" />
                Part 1 — Water-Based Machine Colorant Thickeners ({WATER_BASED_THICKENERS.length})
              </div>
              <span className="text-[11px] text-sky-200">
                HEC · Bentone WBS · Attagel 50 (Dual) · Optigel SH / Bentone EW · Laponite / Falgel 60
              </span>
            </div>
            {renderCardGrid(WATER_BASED_THICKENERS, "water")}
          </section>
        )}

        {/* PART 2: SOLVENT-BASED THICKENERS */}
        {(filter === "ALL" || filter === "SOLVENT") && (
          <section className="space-y-3">
            <div className="bg-orange-950 text-white rounded-xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Flame className="w-4 h-4 text-orange-300" />
                Part 2 — Solvent-Based &amp; Polar Glycol Thickeners ({SOLVENT_BASED_THICKENERS.length})
              </div>
              <span className="text-[11px] text-orange-200">
                AEROSIL 200 · AEROSIL R 805 (PEG 400) · AEROSIL R 202/R 974 · Bentone 27 · Attagel 50 (Dual)
              </span>
            </div>
            {renderCardGrid(SOLVENT_BASED_THICKENERS, "solvent")}
          </section>
        )}

        {/* PART 3: AT-A-GLANCE DECISION MATRIX */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold">
              Quick Decision Table — Which Thickener to Pick by Colorant System
            </div>
            <span className="sm:hidden text-[10px] text-teal-300 font-medium">Swipe table ↔</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2.5 px-4 font-semibold">Colorant System</th>
                  <th className="py-2.5 px-3 font-semibold">Pigments</th>
                  <th className="py-2.5 px-3 font-semibold text-teal-900">Use This Thickener</th>
                  <th className="py-2.5 px-3 font-semibold">Dosage</th>
                  <th className="py-2.5 px-3 font-semibold text-red-800">Do NOT Use</th>
                  <th className="py-2.5 px-3 font-semibold">PDF / Patent Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {THICKENER_DECISION_MATRIX.map((r) => (
                  <tr key={r.colorantSystem} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{r.colorantSystem}</td>
                    <td className="py-2.5 px-3 text-slate-700">{r.pigmentType}</td>
                    <td className="py-2.5 px-3 font-semibold text-teal-900">
                      {r.recommendedThickener}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{r.dosage}</td>
                    <td className="py-2.5 px-3 text-red-800 bg-red-50/30">{r.doNotUse}</td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-500">{r.reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
