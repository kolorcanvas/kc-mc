"use client";

import { useState } from "react";
import Link from "next/link";
import AppNavbar from "./AppNavbar";
import RawGrindDefoamerGuideCard from "./RawGrindDefoamerGuideCard";
import {
  DEFOAMER_ENTRIES,
  DEFOAMER_PROCESS_MATRIX,
  type DefoamerEntry,
} from "@/lib/defoamersData";
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  ExternalLink,
  FlaskConical,
  IndianRupee,
  Layers,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

type FilterMode = "ALL" | "UNIVERSAL" | "WATER" | "IN_LAB" | "PDF_ONLY";

export default function DefoamersView() {
  const [filter, setFilter] = useState<FilterMode>("ALL");

  const filteredEntries = DEFOAMER_ENTRIES.filter((entry) => {
    if (filter === "UNIVERSAL") return entry.suitability === "UNIVERSAL";
    if (filter === "WATER") return entry.suitability === "WATER" || entry.suitability === "UNIVERSAL";
    if (filter === "IN_LAB")
      return entry.inLabStatus === "In Lab Sample" || entry.inLabStatus === "In Stock";
    if (filter === "PDF_ONLY") return entry.pdfLinks.length > 0;
    return true;
  });

  const badgeTone = (entry: DefoamerEntry) => {
    if (entry.suitability === "UNIVERSAL")
      return "bg-emerald-100 text-emerald-950 border-emerald-300";
    if (entry.suitability === "WATER") return "bg-sky-100 text-sky-950 border-sky-200";
    if (entry.suitability === "MATTE") return "bg-amber-100 text-amber-950 border-amber-300";
    return "bg-rose-100 text-rose-950 border-rose-300";
  };

  const cardBorderTone = (entry: DefoamerEntry) => {
    if (entry.suitability === "UNIVERSAL") return "border-emerald-300";
    if (entry.suitability === "WATER") return "border-sky-200";
    if (entry.suitability === "MATTE") return "border-amber-200";
    return "border-rose-300";
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="defoamers"
        subtitle="Machine Colorant Defoamers · Water vs. Solvent Universal · Pre-Dispersed Pidifine vs. Raw Pigment Milling · India Quotes"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Hero & Chemistry Overview */}
        <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-teal-300 bg-teal-500/15 border border-teal-400/30 px-2.5 py-0.5 rounded-full">
                <Droplets className="w-3.5 h-3.5" />
                Single Source of Truth · Machine Colorant Defoamers Guide
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
                Defoamers for Machine Colorants: Water vs. Solvent, India Procurement &amp; Lab Samples
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Complete reference compiled from all your TDS/SDS files in{" "}
                <span className="font-mono text-teal-200">/PDFs/Defoamers/</span>, Indian local suppliers
                (<strong>Harmony Additives</strong>), imported gold standards (<strong>Evonik TEGO®</strong>,{" "}
                <strong>BYK</strong>, <strong>BASF FoamStar®</strong>, <strong>Elementis DAPRO®</strong>,{" "}
                <strong>Münzing</strong>), and your exact lab samples &amp; quotes.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
              {(
                [
                  { id: "ALL", label: `Show All (${DEFOAMER_ENTRIES.length})` },
                  { id: "UNIVERSAL", label: "Water + Solvent Universal" },
                  { id: "WATER", label: "Waterborne & Universal" },
                  { id: "IN_LAB", label: "In Your Lab / Stock (4)" },
                  { id: "PDF_ONLY", label: "With Local TDS/SDS (6)" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    filter === tab.id
                      ? "bg-teal-500 text-slate-950 shadow"
                      : "text-slate-300 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Chemistry Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-emerald-950/60 border border-emerald-400/35 rounded-xl p-3 space-y-1">
              <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> 1. Polyether-Modified Siloxanes
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                <strong>Winner for POS Colorants:</strong> <strong>TEGO® Foamex 810</strong> (universal water +
                alkyd), <strong>Foamex 16</strong>, <strong>BYK-017 / 024 / 022</strong>, and{" "}
                <strong>Harmony DF 5196</strong>. Kills micro-air without floating.
              </p>
            </div>
            <div className="bg-sky-950/60 border border-sky-400/35 rounded-xl p-3 space-y-1">
              <div className="font-bold text-sky-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 shrink-0" /> 2. Polymeric / POP-POE (Silicone-Free)
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                <strong>Zero-Crater Let-Down:</strong> <strong>BASF FoamStar® ST 2420</strong>,{" "}
                <strong>Harmony DF 5TM 94</strong> (water-soluble), &amp; <strong>BYK-011 / 1790</strong>. Ideal
                for stubborn Stage-B micro-air in gloss tints.
              </p>
            </div>
            <div className="bg-amber-950/60 border border-amber-400/35 rounded-xl p-3 space-y-1">
              <div className="font-bold text-amber-200 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" /> 3. Mineral Oil / Wax (DF 51181 · AP 7010)
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                Cheap grind knock-down (<code>SG 0.80–0.86</code>), but floats/layers in canisters over weeks,
                hampers high gloss, misses micro-air, and is not VOC-certified.
              </p>
            </div>
            <div className="bg-rose-950/60 border border-rose-400/40 rounded-xl p-3 space-y-1">
              <div className="font-bold text-rose-200 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" /> 4. Pure Silicone PDMS — AVOID!
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed">
                Generic silicone emulsions (e.g. unverified <strong>ASES AS</strong>) cause severe{" "}
                <strong>fisheyes, craters &amp; pinholes</strong> in gloss acrylic &amp; alkyd enamels.
              </p>
            </div>
          </div>
        </section>

        {/* Process Decision Matrix: Pre-Dispersed vs Raw Pigment Bead-Mill */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-teal-300" />
                Which Defoamer &amp; When? — Pre-Dispersed Pidifine (Stage A / B) vs. Raw-Pigment Bead Milling
              </div>
              <div className="text-[11px] text-slate-300">
                Why Stage A needs a 100% high-shear grind defoamer while Stage B usually needs 0% extra (or a pre-mixed water-dispersible trim)
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-bold">
              <Link
                href="/pidifine-extender#story-defoamer-guide"
                className="px-2.5 py-1 rounded-lg bg-teal-700 hover:bg-teal-600 text-white"
              >
                Pidifine + Extender Studio →
              </Link>
              <Link
                href="/studio"
                className="px-2.5 py-1 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white"
              >
                Formulator Studio →
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2.5 px-4 font-semibold">Manufacturing Route &amp; Stage</th>
                  <th className="py-2.5 px-3 font-semibold">Shear Condition</th>
                  <th className="py-2.5 px-3 font-semibold text-emerald-900">Recommended Defoamer</th>
                  <th className="py-2.5 px-3 font-semibold">Dosage</th>
                  <th className="py-2.5 px-3 font-semibold">How to Incorporate</th>
                  <th className="py-2.5 px-4 font-semibold text-rose-800">Avoid / Pitfall</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {DEFOAMER_PROCESS_MATRIX.map((r) => (
                  <tr key={r.scenario} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{r.scenario}</td>
                    <td className="py-2.5 px-3 text-slate-700 font-medium">{r.shearLevel}</td>
                    <td className="py-2.5 px-3 font-semibold text-teal-900">{r.recommendedDefoamer}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{r.dosage}</td>
                    <td className="py-2.5 px-3 text-slate-700">{r.howToAdd}</td>
                    <td className="py-2.5 px-4 text-rose-900 bg-rose-50/30">{r.avoidThis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Detailed Defoamer Cards Grid (Your Files + India + Imported) */}
        <section className="space-y-3">
          <div className="bg-indigo-950 text-white rounded-xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Layers className="w-4 h-4 text-teal-300" />
              Complete Defoamer Technical Cards ({filteredEntries.length} shown)
            </div>
            <span className="text-[11px] text-indigo-200">
              Includes your Lab Samples (TEGO 810 &amp; 16), Stock (DF 51181 &amp; ASES), Harmony TDSs, BYK &amp; BASF
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredEntries.map((item) => (
              <div
                key={item.id}
                className={`bg-white border ${cardBorderTone(item)} rounded-xl shadow-xs overflow-hidden flex flex-col`}
              >
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{item.name}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                          item.inLabStatus === "In Lab Sample"
                            ? "bg-emerald-700 text-white border-emerald-700"
                            : item.inLabStatus === "In Stock"
                            ? "bg-amber-600 text-white border-amber-600"
                            : item.inLabStatus === "TDS In Library"
                            ? "bg-indigo-100 text-indigo-900 border-indigo-200"
                            : "bg-slate-100 text-slate-700 border-slate-300"
                        }`}
                      >
                        {item.inLabStatus}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-teal-800 mt-0.5">
                      {item.supplier}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${badgeTone(
                      item
                    )}`}
                  >
                    {item.suitabilityBadge}
                  </span>
                </div>

                <div className="p-4 space-y-2.5 text-xs flex-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        Chemistry &amp; Specs
                      </div>
                      <div className="text-slate-800 mt-0.5 leading-snug">
                        {item.chemistryAndSpecs}
                      </div>
                    </div>
                    <div className="bg-indigo-50/60 border border-indigo-100 rounded-lg p-2.5">
                      <div className="text-[10px] font-bold uppercase text-indigo-800 flex items-center gap-1">
                        <IndianRupee className="w-3 h-3" /> India Pricing &amp; Economics
                      </div>
                      <div className="text-indigo-950 font-semibold mt-0.5 leading-snug">
                        {item.priceAndEconomics}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="font-bold text-slate-900">Water vs. Solvent Compatibility: </span>
                    <span className="text-slate-700">{item.waterVsSolvent}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">Pidifine + Talc Paste (Stage A / B): </span>
                    <span className="text-slate-700">{item.preDispersedRole}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">Raw-Pigment Bead Milling: </span>
                    <span className="text-slate-700">{item.rawPigmentGrindRole}</span>
                  </div>

                  <div className="bg-rose-50/70 border border-rose-200 rounded-lg p-2.5 flex items-start gap-2 text-[11px] text-rose-950">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                    <span>{item.warningOrLimit}</span>
                  </div>
                </div>

                {item.pdfLinks.length > 0 && (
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
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Raw-Pigment Bead-Mill Selector + Bentone 27 vs WBS/Attagel 50 (Reused Shared Component) */}
        <RawGrindDefoamerGuideCard
          defaultOpen={true}
          heading="Raw-Pigment Bead-Mill Grinding Comparison + 2-Stage Dosing & Clay Pairing"
          subtitle="TEGO® Foamex 810 & 16 (In Your Lab) vs. BYK-022 / 017 / 024 & Harmony DF 5196 / 5796 · Plus Bentone WBS / Attagel 50 vs. Bentone 27"
        />

        {/* Head-to-Head Star Rating Matrix + Batch Economics + Glossary */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-xs sm:text-sm">
                Head-to-Head Star Rating — Tier A (Harmony India) vs. Tier B (Evonik / BYK / BASF)
              </span>
              <span className="text-[10px] text-teal-200 font-mono">
                BYK-022 Quoted: ₹1,750/kg + 18% GST (= ₹2,065/kg) → ~₹5.25/kg @ 0.3%
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 border-b border-slate-200 text-left">
                    <th className="py-2 px-3">Criterion</th>
                    <th className="py-2 px-2">Harmony DF 51181</th>
                    <th className="py-2 px-2">Harmony DF 5196</th>
                    <th className="py-2 px-2">Harmony DF 5796 / 5TM 94</th>
                    <th className="py-2 px-2">Evonik TEGO® 810 + 16</th>
                    <th className="py-2 px-2">BYK-022 / 017 / 024</th>
                    <th className="py-2 px-3">BASF FoamStar® ST 2420</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  <tr>
                    <td className="py-2 px-3 font-semibold text-slate-900">Stage-A Grind Knockdown</td>
                    <td className="py-2 px-2">★★★★☆</td>
                    <td className="py-2 px-2">★★★★☆ (pH 9.5 safe)</td>
                    <td className="py-2 px-2">★★★★☆ (5796 @ 0.05–0.5%)</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★★</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★★</td>
                    <td className="py-2 px-3">★★★★☆</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-slate-900">Micro-Air (0.015 ml SANTINT)</td>
                    <td className="py-2 px-2 text-amber-800">★★☆☆☆ (misses micro-air)</td>
                    <td className="py-2 px-2">★★★★☆ (good deaeration)</td>
                    <td className="py-2 px-2">★★★★☆</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★★</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★★</td>
                    <td className="py-2 px-3 font-bold text-emerald-800">★★★★★</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-slate-900">Canister Anti-Separation</td>
                    <td className="py-2 px-2 text-amber-800">★★☆☆☆ (SG 0.82 layers)</td>
                    <td className="py-2 px-2">★★★★☆ (SG 0.99)</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★½ (SG 0.99)</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★½</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★½ (polyglycol)</td>
                    <td className="py-2 px-3 font-bold text-emerald-800">★★★★★</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-slate-900">Gloss + Alkyd Crater Safety</td>
                    <td className="py-2 px-2 text-amber-800">★★½☆☆ (haze risk)</td>
                    <td className="py-2 px-2">★★★★☆ (waterborne OPV)</td>
                    <td className="py-2 px-2">★★★★☆ (5TM 94 silicone-free)</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★½ (810 = alkyd ok)</td>
                    <td className="py-2 px-2">★★★★☆ (024/017 safer)</td>
                    <td className="py-2 px-3 font-bold text-emerald-800">★★★★★</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-slate-900">Zero-VOC &amp; Documentation</td>
                    <td className="py-2 px-2 text-amber-800">★★☆☆☆ (no VOC cert)</td>
                    <td className="py-2 px-2">★★★½☆ (APEO-free)</td>
                    <td className="py-2 px-2">★★★½☆ (APEO-free)</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★½ (16 clean; chk 810 D4)</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★★ (&lt;1500 ppm)</td>
                    <td className="py-2 px-3 font-bold text-emerald-800">★★★★★ (&lt;0.5% VOC)</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-slate-900">Raw Price / kg (India)</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★★</td>
                    <td className="py-2 px-2 font-bold text-emerald-800">★★★★½</td>
                    <td className="py-2 px-2">★★★★☆</td>
                    <td className="py-2 px-2">★★☆☆☆</td>
                    <td className="py-2 px-2">★★☆☆☆ (₹1,750+GST)</td>
                    <td className="py-2 px-3">★★☆☆☆</td>
                  </tr>
                  <tr className="bg-indigo-50/50 font-bold">
                    <td className="py-2.5 px-3 text-indigo-950">Overall Machine Colorant Score</td>
                    <td className="py-2.5 px-2 text-amber-900">2.8 / 5 (Trials)</td>
                    <td className="py-2.5 px-2 text-teal-900">4.0 / 5 (Indian Stage B)</td>
                    <td className="py-2.5 px-2 text-teal-900">4.0 / 5 (Indian Conc.)</td>
                    <td className="py-2.5 px-2 text-emerald-900">4.7 / 5 (Universal POS)</td>
                    <td className="py-2.5 px-2 text-emerald-900">4.8 / 5 (Waterborne POS)</td>
                    <td className="py-2.5 px-3 text-emerald-900">4.5 / 5 (Silicone-Free)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-amber-200 rounded-xl shadow-sm p-4 space-y-3 text-xs">
            <div className="font-bold text-amber-950 text-sm border-b border-amber-200 pb-1.5">
              Mandatory Lab Rules &amp; Beginner Glossary
            </div>
            <ul className="space-y-2 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
              <li>
                <strong>APEO-Free:</strong> Free of Alkylphenol Ethoxylates (NPEO/OPEO — toxic to aquatic life
                &amp; banned by Asian Paints, AkzoNobel &amp; GreenPro).
              </li>
              <li>
                <strong>Alcohol Ethoxylate (in DF 51181):</strong> Safe biodegradable replacement <em>for</em>{" "}
                APEO — DF 51181 is APEO-free, NOT alcohol-ethoxylate-free.
              </li>
              <li>
                <strong>&quot;100% Active&quot; ≠ Zero-VOC:</strong> Mineral oils without boiling point{" "}
                <code>&gt; 250 °C</code> (ISO 11890-2) can still count as VOC. Only{" "}
                <strong>BYK-022 / 024 (&lt;1500 ppm)</strong>, <strong>FoamStar ST 2420 (&lt;0.5%)</strong> &amp;
                solvent-free siloxanes certify low/zero VOC.
              </li>
              <li>
                <strong>2 Mandatory QC Checks on Any Sample:</strong>
                <ol className="list-decimal pl-4 mt-1 space-y-0.5 text-slate-800">
                  <li>
                    <strong>SG Air-Trap Check:</strong> Fresh SG vs. 24 h SG (<code>40% Talc base = 1.38</code>;
                    if lower by <code>&gt; 0.02</code>, micro-bubbles are trapped!).
                  </li>
                  <li>
                    <strong>8% Gloss Crater Drawdown:</strong> Tint <strong>8%</strong> finished colorant into{" "}
                    <strong>High-Gloss White Acrylic</strong> AND <strong>Solvent Alkyd Enamel</strong>; check
                    under angled light for craters/pinholes.
                  </li>
                </ol>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
