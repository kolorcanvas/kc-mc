"use client";

import { useState } from "react";
import AppNavbar from "./AppNavbar";
import {
  SOLVENT_FORMULA_TABLES,
  SOLVENT_SURFACTANTS,
  SOLVENT_THICKENERS,
} from "@/lib/solventMcData";
import {
  AlertTriangle,
  Beaker,
  ExternalLink,
  Flame,
  Layers,
  ShieldAlert,
} from "lucide-react";

export default function SolventMcView() {
  const [formulaTab, setFormulaTab] = useState<string>(SOLVENT_FORMULA_TABLES[0].id);
  const activeTable =
    SOLVENT_FORMULA_TABLES.find((t) => t.id === formulaTab) || SOLVENT_FORMULA_TABLES[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="solvent-mc"
        subtitle="Solvent-Based & Alkyd Machine Colorants · Bentone 27 · Aerosil 200 / R 805 · Solvent Surfactants"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Top Hero / Key Warning Strip */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950 text-white rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-300 bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                <Flame className="w-3.5 h-3.5" />
                Solvent MC &amp; Alkyd Paint Reference Guide
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
                Solvent-Based Machine Colorants: Thickeners &amp; Surfactants
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Solventborne architectural alkyds, industrial aldehyde colorants, and alkyd-compatible
                universal bridges require completely different thickeners (<strong>Bentone® 27</strong>,{" "}
                <strong>AEROSIL® 200</strong>, <strong>AEROSIL® R 805</strong>) and dispersants
                compared to water-based POS systems.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={encodeURI("/PDFs/solvent based/Aerosil_Sipernat (1).pdf")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1.5 rounded-lg"
              >
                Aerosil &amp; Sipernat PDF <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={encodeURI(
                  "/PDFs/solvent based/AEROSIL_R_805_TDS_EN_EN_TDS_PV_52043849_en_GB_WORLD (1).pdf"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 px-3 py-1.5 rounded-lg"
              >
                AEROSIL R 805 TDS <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* 3 Critical Rules Extracted from Evonik & Delta PDFs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-red-950/60 border border-red-400/40 rounded-xl p-3.5 space-y-1">
              <div className="font-bold text-red-200 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                AEROSIL is NOT for Aqueous Solutions
              </div>
              <p className="text-slate-200 text-[11px] leading-relaxed">
                Evonik TI 1251 (p. 4) explicitly warns:{" "}
                <em>&quot;AEROSIL® fumed silica is not an effective thickener for aqueous solutions.&quot;</em>{" "}
                Keep <strong>AEROSIL® 200</strong> strictly in non-polar White Spirit / Long-Oil Alkyds (0.3–0.5%).
              </p>
            </div>

            <div className="bg-slate-950/60 border border-teal-400/40 rounded-xl p-3.5 space-y-1">
              <div className="font-bold text-teal-200 flex items-center gap-1.5">
                <Beaker className="w-4 h-4 shrink-0" />
                PEG 400 Requires AEROSIL® R 805
              </div>
              <p className="text-slate-200 text-[11px] leading-relaxed">
                For polar <strong>PEG 400</strong> or polar clear/epoxy systems, hydrophobic{" "}
                <strong>AEROSIL® R 805</strong> (5% w/w) builds a crystal-clear ~60,000 mPa·s gel (already in ViscoQC
                300 mPa·s units — use high spindle <strong>RH6/RH7 @ 10 rpm</strong>; Table 1, p. 4) and outperforms 6–7% AEROSIL 200.
              </p>
            </div>

            <div className="bg-slate-950/60 border border-amber-400/40 rounded-xl p-3.5 space-y-1">
              <div className="font-bold text-amber-200 flex items-center gap-1.5">
                <Layers className="w-4 h-4 shrink-0" />
                Bentone® 27 vs. Bentone® WBS
              </div>
              <p className="text-slate-200 text-[11px] leading-relaxed">
                Use <strong>Bentone® 27</strong> (0.3–1.0%) in aromatic/MPA solvent MCs and heavy-oxide
                universal pastes (ADD-6245). Never put waterborne <strong>HEC / Natrosol</strong> into alkyd paints.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 1: THICKENERS FOR SOLVENT MC & ALKDS */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Layers className="w-4 h-4 text-amber-300 shrink-0" />
              1. Thickeners Used in Solvent MC, Polar PEG 400 &amp; Alkyd Systems
            </div>
            <span className="sm:hidden text-[10px] text-amber-300 font-medium">Swipe table ↔</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2.5 px-4 font-semibold w-[16%]">Thickener &amp; Supplier</th>
                  <th className="py-2.5 px-3 font-semibold w-[22%]">Best Medium / Polarity</th>
                  <th className="py-2.5 px-3 font-semibold w-[14%]">Dosage</th>
                  <th className="py-2.5 px-3 font-semibold w-[22%]">Target Pigments</th>
                  <th className="py-2.5 px-3 font-semibold text-red-800 w-[26%]">Aqueous / Compatibility Warning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {SOLVENT_THICKENERS.map((t) => (
                  <tr
                    key={t.name}
                    className={
                      t.name.includes("WBS") ? "bg-sky-50/40" : "hover:bg-slate-50"
                    }
                  >
                    <td className="py-2.5 px-4">
                      <div className="font-bold text-slate-900">{t.name}</div>
                      <div className="text-[11px] font-semibold text-teal-800">{t.supplier}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{t.chemistry}</div>
                      <a
                        href={encodeURI(t.pdfRef)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] text-teal-700 underline mt-1"
                      >
                        Source PDF <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 font-medium">{t.bestMedium}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-teal-900">{t.dosage}</td>
                    <td className="py-2.5 px-3 text-slate-700">{t.targetPigments}</td>
                    <td className="py-2.5 px-3 text-red-900 bg-red-50/35 text-[11px]">
                      {t.aqueousWarning}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 2: SURFACTANTS & DISPERSANTS FOR SOLVENT MC & ALKYD UNIVERSAL */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-slate-800 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Beaker className="w-4 h-4 text-teal-300 shrink-0" />
              2. Surfactants &amp; Dispersants for Solvent MC &amp; Alkyd Paint Compatibility
            </div>
            <span className="sm:hidden text-[10px] text-teal-300 font-medium">Swipe table ↔</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2.5 px-4 font-semibold w-[22%]">Product &amp; Supplier</th>
                  <th className="py-2.5 px-3 font-semibold w-[24%]">Paint System Fit</th>
                  <th className="py-2.5 px-3 font-semibold w-[22%]">Recommended Dosage</th>
                  <th className="py-2.5 px-3 font-semibold w-[32%]">Role in Solvent / Alkyd MCs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {SOLVENT_SURFACTANTS.map((s) => (
                  <tr key={s.product} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4">
                      <div className="font-bold text-slate-900">{s.product}</div>
                      <div className="text-[11px] font-semibold text-teal-800">{s.supplier}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{s.chemistryAndActive}</div>
                      {s.pdfRef && (
                        <a
                          href={encodeURI(s.pdfRef)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-teal-700 underline mt-1"
                        >
                          Source PDF <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">{s.paintSystemFit}</td>
                    <td className="py-2.5 px-3 font-mono text-teal-900 font-semibold">{s.dosage}</td>
                    <td className="py-2.5 px-3 text-slate-700">{s.keyRole}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 sm:px-5 py-2.5 bg-amber-50 border-t border-amber-200 text-xs text-amber-950 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Soya Lecithin &amp; Dry Lecithin Tip:</strong> Across Valspar, Akzo Nobel,
              and Lorama patents, adding <strong>1–6 wt% Soya / Dry Lecithin (Yelkin® TS)</strong>{" "}
              with non-ionics like <strong>Bermodol® 2532/2543</strong> or{" "}
              <strong>Rhodasurf® BC-630</strong> acts as the oil-loving bridge so polar colorants
              disperse cleanly into solvent alkyd paints without floating, flooding, or rub-out failure.
            </span>
          </div>
        </section>

        {/* SECTION 3: PUBLISHED SOLVENT & UNIVERSAL REFERENCE FORMULATIONS */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-slate-900 text-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold">
                3. Published Solvent MC &amp; ADD-6245 Reference Formulations (From Uploaded PDFs)
              </div>
              <a
                href={encodeURI(activeTable.pdfFile)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white px-3 py-1 rounded-lg"
              >
                Open Source PDF <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SOLVENT_FORMULA_TABLES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setFormulaTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    formulaTab === t.id
                      ? "bg-teal-500 text-slate-950 shadow-xs"
                      : "bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  {t.title.split("—")[0].trim()}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <div className="font-bold text-slate-900 text-sm">{activeTable.title}</div>
              <div className="text-slate-600">{activeTable.subtitle}</div>
            </div>
            <span className="sm:hidden text-[10px] text-teal-800 font-semibold">
              Swipe formulation table ↔
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="py-2 px-4 text-left font-bold sticky left-0 bg-slate-100 z-10 min-w-[190px]">
                    Ingredient (wt%)
                  </th>
                  {activeTable.pigments.map((pig, i) => (
                    <th key={`${pig}-${i}`} className="py-2 px-2.5 text-right font-semibold">
                      <div className="text-slate-900">{pig}</div>
                      <div className="text-[10px] font-mono text-teal-700">
                        {activeTable.colorIndices[i]}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {activeTable.rows.map((row) => {
                  const isTotal = row.ingredient.toLowerCase().startsWith("total");
                  const isThickener =
                    row.ingredient.toLowerCase().includes("aerosil") ||
                    row.ingredient.toLowerCase().includes("bentone");
                  return (
                    <tr
                      key={row.ingredient}
                      className={
                        isTotal
                          ? "bg-teal-50 font-bold"
                          : isThickener
                          ? "bg-amber-50/60"
                          : "hover:bg-slate-50"
                      }
                    >
                      <td className="py-1.5 px-4 font-sans font-semibold text-slate-900 sticky left-0 bg-inherit border-r border-slate-100">
                        {row.ingredient}
                      </td>
                      {row.values.map((v, idx) => (
                        <td
                          key={idx}
                          className={`py-1.5 px-2.5 text-right ${
                            isThickener && v !== "—" ? "font-bold text-amber-900" : "text-slate-700"
                          }`}
                        >
                          {v}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-700">
            <strong>Key Pattern:</strong> {activeTable.notes}
          </div>
        </section>
      </main>
    </div>
  );
}
