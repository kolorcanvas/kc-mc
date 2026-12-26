"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AppNavbar from "./AppNavbar";
import {
  CO_ADDITIVES_FROM_FOLDER,
  DEFECT_FIX_MATRIX,
  DOSING_RULES_FROM_PDFS,
  IONIC_TYPE_GUIDE,
  SURFACTANT_ENTRIES,
  SURFACTANT_STAGE_GUIDE,
  SYSTEM_SELECTION_MATRIX,
  VENDOR_RECIPE_SETS,
  type SurfactantEntry,
  type SurfactantSupplier,
} from "@/lib/surfactantsData";
import {
  AlertTriangle,
  Beaker,
  BookOpen,
  Calculator,
  CheckCircle2,
  Droplets,
  ExternalLink,
  Flame,
  FlaskConical,
  Layers,
  Lightbulb,
  Search,
  Sparkles,
} from "lucide-react";

type ViewFilter = "ALL" | "FOUNDATIONS" | "UNIVERSAL" | "WATER" | "SOLVENT" | "RECIPES";
type SupplierFilter = "ALL" | SurfactantSupplier;

export default function SurfactantsView() {
  const [sectionFilter, setSectionFilter] = useState<ViewFilter>("ALL");
  const [supplierFilter, setSupplierFilter] = useState<SupplierFilter>("ALL");
  const [query, setQuery] = useState("");
  const [activeRecipeTab, setActiveRecipeTab] = useState<string>(VENDOR_RECIPE_SETS[0].id);
  const [batchScaleG, setBatchScaleG] = useState<number>(100);

  const showFoundations = sectionFilter === "ALL" || sectionFilter === "FOUNDATIONS";
  const showSelection = sectionFilter !== "RECIPES";
  const showCatalog =
    sectionFilter === "ALL" ||
    sectionFilter === "UNIVERSAL" ||
    sectionFilter === "WATER" ||
    sectionFilter === "SOLVENT";
  const showRecipes = sectionFilter === "ALL" || sectionFilter === "RECIPES";

  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SURFACTANT_ENTRIES.filter((entry) => {
      if (sectionFilter === "UNIVERSAL" && entry.suitability !== "UNIVERSAL") return false;
      if (
        sectionFilter === "WATER" &&
        entry.suitability !== "WATER" &&
        entry.suitability !== "UNIVERSAL"
      )
        return false;
      if (sectionFilter === "SOLVENT" && entry.suitability !== "SOLVENT") return false;
      if (supplierFilter !== "ALL" && entry.supplierGroup !== supplierFilter) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.supplier.toLowerCase().includes(q) ||
        entry.ionicType.toLowerCase().includes(q) ||
        entry.roleClass.toLowerCase().includes(q) ||
        entry.chemistryAndSpecs.toLowerCase().includes(q) ||
        entry.pigmentTargets.toLowerCase().includes(q) ||
        entry.waterVsAlkyd.toLowerCase().includes(q) ||
        entry.coAdditivesUsed.toLowerCase().includes(q)
      );
    });
  }, [sectionFilter, supplierFilter, query]);

  const activeRecipe =
    VENDOR_RECIPE_SETS.find((r) => r.id === activeRecipeTab) || VENDOR_RECIPE_SETS[0];

  const badgeTone = (entry: SurfactantEntry) => {
    if (entry.suitability === "UNIVERSAL")
      return "bg-emerald-100 text-emerald-950 border-emerald-300";
    if (entry.suitability === "WATER") return "bg-sky-100 text-sky-950 border-sky-200";
    if (entry.suitability === "SOLVENT") return "bg-orange-100 text-orange-950 border-orange-300";
    return "bg-slate-100 text-slate-900 border-slate-300";
  };

  const cardBorderTone = (entry: SurfactantEntry) => {
    if (entry.suitability === "UNIVERSAL") return "border-emerald-300";
    if (entry.suitability === "WATER") return "border-sky-200";
    if (entry.suitability === "SOLVENT") return "border-orange-300";
    return "border-slate-200";
  };

  const scaleVal = (pct: number) => {
    const val = (pct / 100) * batchScaleG;
    return batchScaleG >= 1000 ? val.toFixed(1) : val.toFixed(2);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="surfactants"
        subtitle="Surfactants, Wetting & Dispersing Agents · Complete Chemistry, Dosing Rules & Vendor Formulations (Delta · ADD · BYK · Elementis · Evonik)"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Hero Banner & Top Mode Switcher */}
        <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-white rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-teal-300 bg-teal-500/15 border border-teal-400/30 px-2.5 py-0.5 rounded-full">
                <Droplets className="w-3.5 h-3.5" />
                Single Source of Truth · Surfactants, Wetting &amp; Dispersing Agents
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
                Surfactants, Wetting &amp; Dispersing Agents for Machine Colorants
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Complete technical reference built directly from every TDS, SDS, brochure, and starting
                formulation in{" "}
                <span className="font-mono text-teal-200">
                  /PDFs/surfactants/
                </span>
                — covering <strong>Delta Specialties</strong>, <strong>ADD Additives</strong>,{" "}
                <strong>BYK</strong>, <strong>Elementis</strong>, and <strong>Evonik</strong> across{" "}
                Universal POS, Waterborne, and Solventborne / Alkyd concentrates.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
              {(
                [
                  { id: "ALL", label: "Show All" },
                  { id: "FOUNDATIONS", label: "101 Chemistry & Types" },
                  { id: "UNIVERSAL", label: "Universal (Water + Alkyd)" },
                  { id: "WATER", label: "Waterborne" },
                  { id: "SOLVENT", label: "Solvent & Alkyd" },
                  { id: "RECIPES", label: "Vendor Recipes & Co-Additives" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSectionFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    sectionFilter === tab.id
                      ? "bg-teal-500 text-slate-950 shadow"
                      : "text-slate-300 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 text-xs">
            <div className="bg-emerald-950/60 border border-emerald-700/60 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-emerald-300">
                1. Project Benchmark (Universal)
              </div>
              <div className="font-bold text-white mt-0.5">
                DELTA-S® 5225 / ADD-6245 (pH 8.0–8.5)
              </div>
              <p className="text-[11px] text-emerald-100/90 mt-1">
                100% active fatty-acid polymers neutralizing to clear red-transparent; also works at{" "}
                <strong>0.5–1.5%</strong> post-added to base paint.
              </p>
            </div>
            <div className="bg-sky-950/60 border border-sky-700/60 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-sky-300">
                2. Imported Universal Alternatives
              </div>
              <div className="font-bold text-white mt-0.5">
                BYK-2060/2061 · NUOSPERSE FN260+FX610+2008 / 2000
              </div>
              <p className="text-[11px] text-sky-100/90 mt-1">
                VOC- &amp; APEO-free routes; NUOSPERSE 2000 acts as both dispersant &amp; glycol-replacing
                humectant (15%).
              </p>
            </div>
            <div className="bg-indigo-950/60 border border-indigo-700/60 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-indigo-300">
                3. Pure Waterborne High-Jetness
              </div>
              <div className="font-bold text-white mt-0.5">
                TEGO Dispers 750 W + 760 W · DISPERBYK-190 · SP 11223
              </div>
              <p className="text-[11px] text-indigo-100/90 mt-1">
                Never run 750 W alone on Black (pair w/ 760 W); grind DISPERBYK-190 in pure water without
                amines/co-solvents.
              </p>
            </div>
            <div className="bg-orange-950/60 border border-orange-700/60 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-orange-300">
                4. Solventborne &amp; Alkyd Lines
              </div>
              <div className="font-bold text-white mt-0.5">
                DELTA-DC 4207/4002 (Alkyd) · DC 3011/3046 · NUOSPERSE 9850
              </div>
              <p className="text-[11px] text-orange-100/90 mt-1">
                Zero-water white-spirit alkyd (w/ Aerosil 200 + Exkin 2) or Aldehyde/MPA industrial
                (w/ Bentone 27 / SD-2).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
            <Link
              href="/thickeners"
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-1 rounded-lg text-sky-200 font-semibold"
            >
              <Beaker className="w-3.5 h-3.5" /> Open Thickeners Guide (0% HEC / WBS / FX 1070 / 3030)
            </Link>
            <Link
              href="/defoamers"
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-1 rounded-lg text-indigo-200 font-semibold"
            >
              <Droplets className="w-3.5 h-3.5" /> Open Defoamers Guide (Foamex 810/16 · BYK-022 · Harmony)
            </Link>
            <Link
              href="/non-ionic-agents"
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-1 rounded-lg text-emerald-200 font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" /> Non-Ionic Co-Wetter India Buyer Guide
            </Link>
            <Link
              href="/solvent-mc"
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-1 rounded-lg text-orange-200 font-semibold"
            >
              <Flame className="w-3.5 h-3.5" /> Solvent MC Dedicated Calculator
            </Link>
          </div>
        </section>

        {/* PART 1: 101 FOUNDATIONS & DEEP EXPLANATIONS */}
        {showFoundations && (
          <div className="space-y-6">
            {/* 1A. 3 Stages of Pigment Dispersion */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Lightbulb className="w-4 h-4 text-amber-300" />
                  1. Surfactants 101 — Wetting Agent vs. Grinding vs. Dispersing Agent (Plain English)
                </div>
                <span className="text-[11px] text-slate-300">
                  Why both wetting AND dispersing stabilization are required in machine colorants
                </span>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {SURFACTANT_STAGE_GUIDE.map((s) => (
                  <div
                    key={s.step}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2"
                  >
                    <div className="text-sm font-extrabold text-teal-900">{s.step}</div>
                    <div className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-900">
                      {s.agentType}
                    </div>
                    <p className="text-slate-700 leading-relaxed">{s.whatHappens}</p>
                    <div className="bg-white border border-slate-200 rounded-lg p-2">
                      <span className="font-bold text-slate-900">In your folder: </span>
                      <span className="text-slate-700">{s.examples}</span>
                    </div>
                    <div className="bg-red-50/70 border border-red-200 rounded-lg p-2 text-red-900 text-[11px]">
                      <strong>If missing / wrong: </strong>
                      {s.ifMissing}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 1B. Surfactant Chemistry Classes (Anionic, Non-Ionic, High-MW Polymeric, Amphoteric Bridges) */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              <div className="px-4 py-3 bg-indigo-950 text-white flex items-center gap-2 text-sm font-bold">
                <FlaskConical className="w-4 h-4 text-indigo-300" />
                2. The 4 Surfactant &amp; Dispersant Chemistries — How Each Anchors &amp; Stabilizes
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {IONIC_TYPE_GUIDE.map((c) => (
                  <div
                    key={c.ionicClass}
                    className="border border-slate-200 rounded-xl p-4 bg-white space-y-2"
                  >
                    <div className="text-sm font-bold text-slate-900">{c.ionicClass}</div>
                    <p className="text-slate-700">
                      <strong className="text-indigo-900">How it works: </strong>
                      {c.chargeMechanism}
                    </p>
                    <p className="text-slate-700">
                      <strong className="text-emerald-900">Best pigments / role: </strong>
                      {c.bestFor}
                    </p>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                      <strong className="text-slate-900">Products in your PDFs: </strong>
                      <span className="font-mono text-[11px] text-teal-900">{c.folderExamples}</span>
                    </div>
                    <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-2 text-amber-950 text-[11px]">
                      <strong>Rules &amp; Watchouts: </strong>
                      {c.risksAndRules}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 1C. Lab Dosing Calculation Rules (OA / BET / DBP + 90:10 Check + NaOH Clear-Red Cue) */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              <div className="px-4 py-3 bg-teal-900 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Calculator className="w-4 h-4 text-teal-300" />
                  3. Exact Formulator Dosing Rules from Delta Brochure &amp; TDS (OA · BET · DBP · 90:10 Test)
                </div>
                <span className="text-[11px] text-teal-200">
                  Source: DeltaBrochure.pdf (p. 20–21) &amp; Universal Colorant Tips
                </span>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {DOSING_RULES_FROM_PDFS.map((r) => (
                  <div
                    key={r.pigmentGroup}
                    className="border border-teal-200 bg-teal-50/30 rounded-xl p-4 space-y-2"
                  >
                    <div className="font-bold text-slate-900 text-sm">{r.pigmentGroup}</div>
                    <div className="font-mono text-xs font-extrabold text-teal-950 bg-white border border-teal-200 rounded-lg px-3 py-1.5">
                      {r.formulaRule}
                    </div>
                    <p className="text-slate-700 leading-relaxed">{r.examplesFromDocs}</p>
                    <div className="flex items-start gap-1.5 text-[11px] text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{r.practicalTip}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 1D. Surface Defects, Rub-Out ΔE & Surfactant Stripping Troubleshooting */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              <div className="px-4 py-3 bg-slate-900 text-white flex items-center gap-2 text-sm font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-300" />
                4. Why Color Acceptance Fails (Surfactant Stripping, Rub-Out ΔE, Benard Cells &amp; Oven Caking)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2.5 px-3 w-[20%]">Defect / Problem</th>
                      <th className="py-2.5 px-3 w-[24%]">What You See in Lab</th>
                      <th className="py-2.5 px-3 w-[24%]">Why It Happens</th>
                      <th className="py-2.5 px-3 w-[32%] text-emerald-900">
                        Exact Surfactant / Additive Fix
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 align-top">
                    {DEFECT_FIX_MATRIX.map((d) => (
                      <tr key={d.defect} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-slate-900">{d.defect}</td>
                        <td className="py-2.5 px-3 text-slate-700">{d.whatItLooksLike}</td>
                        <td className="py-2.5 px-3 text-red-900">{d.rootCause}</td>
                        <td className="py-2.5 px-3 text-emerald-950 font-medium bg-emerald-50/30">
                          {d.howSurfactantOrBaseFixesIt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* PART 2: MASTER SYSTEM DECISION MATRIX (WHAT FOR WHAT) */}
        {showSelection && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Layers className="w-4 h-4 text-teal-300" />
                5. Quick Selection Matrix — Exact Dispersant, Co-Wetter, Carrier &amp; Defoamer by System
              </div>
              <span className="text-[11px] text-slate-300">
                Universal POS vs. Waterborne vs. WB Industrial/Inks vs. Solvent Alkyd
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2.5 px-3 w-[17%]">Colorant System</th>
                    <th className="py-2.5 px-3 w-[16%]">Primary Dispersant</th>
                    <th className="py-2.5 px-3 w-[16%]">Co-Wetter / Bridge</th>
                    <th className="py-2.5 px-3 w-[13%]">Dose on Pigment</th>
                    <th className="py-2.5 px-3 w-[14%]">Carrier / Humectant</th>
                    <th className="py-2.5 px-3 w-[14%]">Defoamer &amp; Thickener</th>
                    <th className="py-2.5 px-3 w-[10%] text-amber-900">Key Rule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  {SYSTEM_SELECTION_MATRIX.map((row) => (
                    <tr key={row.system} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">{row.system}</div>
                        <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-900 border border-teal-200">
                          {row.badge}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-teal-900">
                        {row.primaryDispersant}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{row.coWetter}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-800">
                        {row.typicalDoseOnPigment}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{row.humectantCarrier}</td>
                      <td className="py-2.5 px-3 text-slate-700">{row.defoamerAndThickener}</td>
                      <td className="py-2.5 px-3 text-amber-950 bg-amber-50/40 font-medium">
                        {row.keyRuleOrWatchout}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* PART 3: PRODUCT CARDS BY SUPPLIER & SUITABILITY */}
        {showCatalog && (
          <section className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  6. Complete Dispersant, Wetting Agent &amp; Surfactant Catalog ({filteredAgents.length} grades)
                </h2>
                <p className="text-xs text-slate-600">
                  Filter by supplier or search any pigment code (e.g.{" "}
                  <span className="font-mono">PR122</span>, <span className="font-mono">PG7</span>,{" "}
                  <span className="font-mono">PBk7</span>), active %, or chemistry.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg">
                  {(
                    [
                      { id: "ALL", label: "All Vendors" },
                      { id: "DELTA_ADD", label: "Delta & ADD" },
                      { id: "BYK", label: "BYK" },
                      { id: "ELEMENTIS", label: "Elementis" },
                      { id: "EVONIK", label: "Evonik" },
                    ] as const
                  ).map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSupplierFilter(sp.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition ${
                        supplierFilter === sp.id
                          ? "bg-slate-900 text-white shadow-xs"
                          : "text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search grade, pigment, alkyd..."
                    className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 w-56"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredAgents.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white border ${cardBorderTone(
                    item
                  )} rounded-xl shadow-xs overflow-hidden flex flex-col`}
                >
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900">{item.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                          {item.ionicType}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-teal-800 mt-0.5">
                        {item.supplier} · {item.roleClass}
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
                          Chemistry &amp; Typical Specs
                        </div>
                        <div className="text-slate-800 mt-0.5">{item.chemistryAndSpecs}</div>
                      </div>
                      <div className="bg-teal-50/60 border border-teal-100 rounded-lg p-2.5">
                        <div className="text-[10px] font-bold uppercase text-teal-800">
                          Dosage Guide
                        </div>
                        <div className="font-mono text-[11px] font-semibold text-teal-950 mt-0.5">
                          {item.dosageGuide}
                        </div>
                      </div>
                    </div>

                    <div>
                      <span className="font-bold text-slate-900">Water vs. Alkyd / System Fit: </span>
                      <span className="text-slate-700">{item.waterVsAlkyd}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-900">Best Pigments: </span>
                      <span className="text-slate-700">{item.pigmentTargets}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-900">Order &amp; Incorporation: </span>
                      <span className="text-slate-700">{item.incorporationAndOrder}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-900">Co-Additives Paired in TDS: </span>
                      <span className="text-slate-600">{item.coAdditivesUsed}</span>
                    </div>

                    <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-2.5 flex items-start gap-2 text-[11px] text-amber-950">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>{item.warningOrLimit}</span>
                    </div>
                  </div>

                  <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    {item.pdfLinks.map((lnk) => (
                      <a
                        key={lnk.path}
                        href={encodeURI(lnk.path)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 hover:text-teal-950 bg-white border border-slate-300 hover:border-teal-400 px-2.5 py-1 rounded-md transition"
                      >
                        <BookOpen className="w-3 h-3" /> {lnk.label} <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PART 4: INTERACTIVE VENDOR FORMULATION EXPLORER */}
        {showRecipes && (
          <div className="space-y-6">
            <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <FlaskConical className="w-4 h-4 text-emerald-300" />
                  7. Vendor Starting Point Formulations (Delta · ADD-6245 · Evonik · BYK · Elementis)
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-slate-300">Scale Batch:</span>
                  {[100, 500, 1000, 5000].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setBatchScaleG(g)}
                      className={`px-2 py-0.5 rounded font-mono font-bold cursor-pointer ${
                        batchScaleG === g
                          ? "bg-teal-500 text-slate-950"
                          : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      {g >= 1000 ? `${g / 1000} kg` : `${g} g`}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={10}
                    max={100000}
                    value={batchScaleG}
                    onChange={(e) => setBatchScaleG(Math.max(10, Number(e.target.value) || 100))}
                    aria-label="Custom batch grams"
                    className="w-16 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-white font-mono text-xs text-right"
                  />
                  <span className="text-[11px] text-slate-400">g</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
                {VENDOR_RECIPE_SETS.map((rs) => (
                  <button
                    key={rs.id}
                    type="button"
                    onClick={() => setActiveRecipeTab(rs.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                      activeRecipe.id === rs.id
                        ? "bg-teal-700 text-white shadow-xs"
                        : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {rs.tabLabel}
                  </button>
                ))}
              </div>

              <div className="p-4 bg-teal-50/40 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900 text-sm">{activeRecipe.title}</div>
                  <p className="text-slate-700 mt-0.5">{activeRecipe.summary}</p>
                </div>
                {activeRecipe.sourcePdf && (
                  <a
                    href={encodeURI(activeRecipe.sourcePdf.path)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-white border border-teal-300 text-teal-900 hover:bg-teal-50 px-3 py-1.5 rounded-lg font-semibold shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> {activeRecipe.sourcePdf.label}{" "}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[960px] text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3">Pigment (C.I.)</th>
                      <th className="py-2 px-3 text-right">
                        Pigment {batchScaleG === 100 ? "%" : `(${batchScaleG}g)`}
                      </th>
                      <th className="py-2 px-3 text-right">
                        {activeRecipe.columns.dispersantLabel}{" "}
                        {batchScaleG === 100 ? "%" : "(g)"}
                      </th>
                      <th className="py-2 px-3">{activeRecipe.columns.coDispersantLabel}</th>
                      <th className="py-2 px-3">Water %</th>
                      <th className="py-2 px-3">{activeRecipe.columns.carrierLabel}</th>
                      <th className="py-2 px-3">{activeRecipe.columns.neutralizerLabel}</th>
                      <th className="py-2 px-3">{activeRecipe.columns.defoamerLabel}</th>
                      <th className="py-2 px-3">{activeRecipe.columns.thickenerFillerLabel}</th>
                      <th className="py-2 px-3 text-right">Add / Pig</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeRecipe.rows.map((r, idx) => (
                      <tr key={`${r.pigment}-${idx}`} className="hover:bg-slate-50">
                        <td className="py-2 px-3">
                          <span className="font-bold text-slate-900">{r.pigment}</span>
                          <span className="ml-1.5 text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                            {r.ci}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                          {scaleVal(r.pigmentPct)}
                          {batchScaleG === 100 ? "%" : " g"}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-teal-900 bg-teal-50/40">
                          {scaleVal(r.dispersantPct)}
                          {batchScaleG === 100 ? "%" : " g"}
                        </td>
                        <td className="py-2 px-3 text-slate-700 font-medium">
                          {r.coDispersantPct || "—"}
                        </td>
                        <td className="py-2 px-3 font-mono text-[11px] text-slate-700">
                          {r.waterPct}
                        </td>
                        <td className="py-2 px-3 text-slate-700">{r.carrierPct}</td>
                        <td className="py-2 px-3 font-mono text-[11px] text-slate-700">
                          {r.neutralizerPct}
                        </td>
                        <td className="py-2 px-3 text-slate-700">{r.defoamerPct}</td>
                        <td className="py-2 px-3 text-slate-700">{r.thickenerFillerPct}</td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-indigo-900">
                          {r.additiveOnPigmentPct}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* PART 5: CO-ADDITIVES CAPTURED IN THIS FOLDER (THICKENERS, FILLERS, DEFOAMERS, NEUTRALIZERS) */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              <div className="px-4 py-3 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Beaker className="w-4 h-4 text-indigo-300" />
                  8. Fillers, Thickeners, Defoamers &amp; Neutralizers Extracted from This Folder
                </div>
                <span className="text-[11px] text-indigo-200">
                  Cross-referenced with Thickeners &amp; Defoamers pages
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3 w-[24%]">Additive / Filler</th>
                      <th className="py-2 px-3 w-[15%]">Category</th>
                      <th className="py-2 px-3 w-[29%]">Chemistry &amp; Function</th>
                      <th className="py-2 px-3 w-[18%]">Dosage in PDFs</th>
                      <th className="py-2 px-3 w-[14%]">Where Found</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 align-top">
                    {CO_ADDITIVES_FROM_FOLDER.map((co) => (
                      <tr key={co.name} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-bold text-slate-900">{co.name}</td>
                        <td className="py-2 px-3">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 border border-indigo-200">
                            {co.category}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-slate-700">{co.chemistryAndRole}</td>
                        <td className="py-2 px-3 font-mono text-[11px] text-teal-900">
                          {co.dosageInFolder}
                        </td>
                        <td className="py-2 px-3 text-slate-600">{co.whereSeen}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
