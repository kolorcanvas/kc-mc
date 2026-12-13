"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppNavbar from "./AppNavbar";
import type { RecipeWeights } from "@/lib/colorantsData";
import {
  AKZO_DETAILED_STRONG_BASES,
  AKZO_EVAL_STORIES,
  AKZO_EX1_DETAILED,
  AKZO_EXA_DETAILED,
  AKZO_GRADING_RUBRIC,
  akzoExpandedToRecipe,
  AKZO_LETDOWNS_FULL,
  expandAkzoColumns,
  getIngredientRank,
  getValsparPasteBreakdown,
  GLIDDEN_EVAL_STORIES,
  GLIDDEN_GRADING_RUBRIC,
  GLIDDEN_PATENT_FORMULAS,
  gliddenToRecipe,
  LORAMA_EVAL_STORIES,
  LORAMA_GRADING_RUBRIC,
  LORAMA_INT_23A,
  LORAMA_PATENT_FORMULAS,
  LORAMA_VEHICLES,
  parseCardToRecipe,
  VALSPAR_GRADING_RUBRIC,
  VALSPAR_PATENT_FORMULAS,
  VALSPAR_STORY_MAP,
  type AkzoDetailedStrongBase,
  type AkzoLetdownFull,
  type PatentGradingRubric,
  type PatentKey,
} from "@/lib/patentFormulationsData";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Beaker,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FlaskConical,
  Layers,
  Scale,
} from "lucide-react";

const PATENT_TABS: {
  id: PatentKey;
  label: string;
  shortCode: string;
  countText: string;
  pdfHref: string;
  pdfLabel: string;
}[] = [
  {
    id: "akzo",
    label: "Akzo Nobel (Two-Base)",
    shortCode: "US20150291821A1",
    countText: "2 Extenders · 4 Strong Bases · 6 Let-Downs",
    pdfHref: encodeURI("/PDFs/US20150291821A1 (1).pdf"),
    pdfLabel: "Open Akzo PDF",
  },
  {
    id: "valspar",
    label: "Valspar (11 POS + Talc Paste)",
    shortCode: "US 8,822,580 B2",
    countText: "11 Colorants + Talc Extender Paste (wt% conv.)",
    pdfHref: encodeURI(
      "/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf"
    ),
    pdfLabel: "Open Valspar PDF",
  },
  {
    id: "lorama",
    label: "Lorama (Int. 23A + 8 Colors)",
    shortCode: "WO2012034208A1 / US 9,080,030",
    countText: "4 Vehicles + 8 Universal Colorants (wt%)",
    pdfHref: encodeURI("/PDFs/WO2012034208A1 (1) (1).pdf"),
    pdfLabel: "Open Lorama PDF",
  },
  {
    id: "glidden",
    label: "Glidden (Ex. 1, 2, 3, 7, 8)",
    shortCode: "US 5,340,394",
    countText: "5 PEG vs. EG Formulations (wt%)",
    pdfHref: encodeURI("/PDFs/pos pigment -2-patent (1).pdf"),
    pdfLabel: "Open Glidden PDF",
  },
];

export default function PatentFormulationsView() {
  const router = useRouter();
  const [patent, setPatent] = useState<PatentKey>("akzo");
  const [batchSizeG, setBatchSizeG] = useState<number>(100);

  // Track expanded states on Akzo Let-Downs & Strong Bases
  const [expandedAkzoLetdown, setExpandedAkzoLetdown] = useState<Record<string, boolean>>({
    "ld-ex3": true,
  });
  const [akzoExtChoice, setAkzoExtChoice] = useState<Record<string, "ex1" | "exA">>({});
  // For Strong Base cards: which paired letdown is currently selected & expanded
  const [sbExpandedLetdown, setSbExpandedLetdown] = useState<Record<string, string | null>>({});

  // Track expanded Intermediate 23A cards in Lorama & Talc Extender Paste in Valspar
  const [expandedLorama, setExpandedLorama] = useState<Record<string, boolean>>({});
  const [expandedValspar, setExpandedValspar] = useState<Record<string, boolean>>({});
  const [showRubric, setShowRubric] = useState<boolean>(true);

  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search).get("patent");
      if (p === "akzo" || p === "valspar" || p === "lorama" || p === "glidden") {
        setPatent(p);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const names: Record<PatentKey, string> = {
      akzo: "Akzo Nobel",
      valspar: "Valspar",
      lorama: "Lorama",
      glidden: "Glidden",
    };
    document.title = `Formulations · ${names[patent]}`;
  }, [patent]);

  const switchPatent = (p: PatentKey) => {
    setPatent(p);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/formulations?patent=${p}`);
    }
  };

  const fmtPct = (n: number, decimals = 2) => n.toFixed(decimals);
  const fmtGrams = (pct: number) => {
    const g = (pct / 100) * batchSizeG;
    return batchSizeG >= 1000 ? `${g.toFixed(1)} g` : `${g.toFixed(2)} g`;
  };

  const handleLoadToStudio = (
    pigmentId: string,
    recipe: RecipeWeights,
    coHumectantType: "PPG 725" | "Glycerol",
    sourceLabel: string
  ) => {
    try {
      sessionStorage.setItem(
        "kc_pending_studio_recipe_v1",
        JSON.stringify({ pigmentId, recipe, coHumectantType, sourceLabel })
      );
    } catch {
      // ignore
    }
    router.push("/studio");
  };

  const renderExpandedAkzoTable = (
    letdown: AkzoLetdownFull,
    strongBase: AkzoDetailedStrongBase,
    stateKey: string
  ) => {
    const extType = akzoExtChoice[stateKey] ?? letdown.defaultExtType;
    const rows = expandAkzoColumns(letdown, strongBase, extType);
    const totalStrong = rows.reduce((s, r) => s + r.strong, 0);
    const totalExt = rows.reduce((s, r) => s + r.extender, 0);
    const totalDirect = rows.reduce((s, r) => s + r.direct, 0);
    const grandTotal = rows.reduce((s, r) => s + r.total, 0);

    return (
      <div className="border-t border-teal-200 bg-teal-50/40 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="font-bold text-teal-950">
              Expanded Two-Base Columns — {letdown.exampleRef} ({letdown.tableRef})
            </span>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Combines <strong>{letdown.strongPct.toFixed(2)}% {strongBase.exampleRef} Strong Base</strong> +{" "}
              <strong>
                {letdown.extPct.toFixed(2)}% {extType === "ex1" ? "Ex. 1 Extender (With PPG)" : "Comp. Ex. A Extender (No PPG)"}
              </strong>{" "}
              + Direct Let-Down Additions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAkzoExtChoice((prev) => ({ ...prev, [stateKey]: "ex1" }))}
              className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                extType === "ex1"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              Ex. 1 (With PPG)
            </button>
            <button
              type="button"
              onClick={() => setAkzoExtChoice((prev) => ({ ...prev, [stateKey]: "exA" }))}
              className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                extType === "exA"
                  ? "bg-red-600 text-white border-red-600"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              Comp. Ex. A (No PPG)
            </button>
            <button
              type="button"
              onClick={() => {
                const { recipe, coHum } = akzoExpandedToRecipe(letdown, strongBase, extType);
                handleLoadToStudio(
                  letdown.pigmentId,
                  recipe,
                  coHum,
                  `Akzo ${letdown.exampleRef} (${extType === "ex1" ? "w/ PPG" : "No PPG"})`
                );
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-semibold cursor-pointer"
            >
              Load into Studio <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto bg-white border border-teal-200 rounded-lg">
          <table className="w-full min-w-[540px] text-[11px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                <th className="py-1.5 px-2.5 text-left">Ingredient (Lab Order)</th>
                <th className="py-1.5 px-2 text-right text-indigo-800">
                  Strong Base ({letdown.strongPct.toFixed(1)}%)
                </th>
                <th className="py-1.5 px-2 text-right text-teal-800">
                  Extender Base ({letdown.extPct.toFixed(1)}%)
                </th>
                <th className="py-1.5 px-2 text-right text-amber-800">Direct Let-Down</th>
                <th className="py-1.5 px-2 text-right font-bold text-slate-900">Final wt%</th>
                <th className="py-1.5 px-2.5 text-right font-bold text-teal-900 bg-teal-50/70">
                  Batch ({batchSizeG} g)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {rows.map((r) => (
                <tr key={r.name} className="hover:bg-slate-50">
                  <td className="py-1 px-2.5 font-sans text-slate-800">{r.name}</td>
                  <td className="py-1 px-2 text-right text-indigo-800">
                    {r.strong > 0.0005 ? r.strong.toFixed(2) : "—"}
                  </td>
                  <td className="py-1 px-2 text-right text-teal-800">
                    {r.extender > 0.0005 ? r.extender.toFixed(2) : "—"}
                  </td>
                  <td className="py-1 px-2 text-right text-amber-800">
                    {r.direct > 0.0005 ? r.direct.toFixed(2) : "—"}
                  </td>
                  <td className="py-1 px-2 text-right font-bold text-slate-900">
                    {r.total.toFixed(2)}
                  </td>
                  <td className="py-1 px-2.5 text-right font-bold text-teal-900 bg-teal-50/40">
                    {fmtGrams(r.total)}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100 font-bold border-t border-slate-300">
                <td className="py-1.5 px-2.5 font-sans text-slate-900">Total</td>
                <td className="py-1.5 px-2 text-right text-indigo-900">{totalStrong.toFixed(2)}</td>
                <td className="py-1.5 px-2 text-right text-teal-900">{totalExt.toFixed(2)}</td>
                <td className="py-1.5 px-2 text-right text-amber-900">{totalDirect.toFixed(2)}</td>
                <td className="py-1.5 px-2 text-right text-slate-950">{grandTotal.toFixed(2)}</td>
                <td className="py-1.5 px-2.5 text-right text-teal-950">{fmtGrams(grandTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const activeMeta = PATENT_TABS.find((t) => t.id === patent) || PATENT_TABS[0];

  const RUBRIC_BY_PATENT: Record<PatentKey, PatentGradingRubric> = {
    akzo: AKZO_GRADING_RUBRIC,
    valspar: VALSPAR_GRADING_RUBRIC,
    lorama: LORAMA_GRADING_RUBRIC,
    glidden: GLIDDEN_GRADING_RUBRIC,
  };

  const renderRubricBox = (rubric: PatentGradingRubric) => (
    <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setShowRubric((v) => !v)}
        className="w-full px-4 py-2.5 bg-slate-800 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
          <Award className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{rubric.title}</span>
          <span className="hidden md:inline-block text-[10px] font-semibold bg-emerald-600/90 text-white px-2 py-0.5 rounded">
            Pass Target: {rubric.targetPass}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-300">
          {showRubric ? "Hide Grading Basis" : "Show Grading Basis"}
          {showRubric ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </span>
      </button>
      {showRubric && (
        <div className="p-3.5 space-y-3 text-xs">
          <p className="text-slate-700 leading-relaxed">
            <strong className="text-slate-900">How Grading Was Done: </strong>
            {rubric.methodSummary}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {rubric.scale.map((s) => {
              const cls =
                s.status === "pass"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                  : s.status === "warn"
                  ? "bg-amber-50 border-amber-200 text-amber-950"
                  : "bg-red-50 border-red-200 text-red-950";
              const badgeCls =
                s.status === "pass"
                  ? "bg-emerald-700 text-white"
                  : s.status === "warn"
                  ? "bg-amber-600 text-white"
                  : "bg-red-700 text-white";
              return (
                <div key={s.grade + s.label} className={`rounded-lg border p-2.5 ${cls}`}>
                  <div className="flex items-center gap-1.5 font-bold text-[11px]">
                    <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${badgeCls}`}>
                      {s.grade}
                    </span>
                    <span>{s.label}</span>
                  </div>
                  <div className="text-[11px] opacity-90 mt-1">{s.meaning}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="formulations"
        subtitle="Patent Formulations Compendium · Weight-Only (wt%) · Expandable Akzo Two-Base & Lorama Int. 23A"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-5 space-y-5">
        {/* Top Control Strip: Patent Switcher + Batch Scale */}
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                Complete Patent Formulation Pages (Weight-Only Format)
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                All Formulations Available Across the 4 Core Patents
              </h1>
            </div>

            {/* Global Batch Size Scaler */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs">
              <Scale className="w-3.5 h-3.5 text-teal-300" />
              <span className="text-slate-300 font-medium">Scale Batch:</span>
              {[100, 500, 1000, 5000].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setBatchSizeG(s)}
                  className={`px-2 py-0.5 rounded font-mono cursor-pointer border ${
                    batchSizeG === s
                      ? "bg-teal-500 text-white border-teal-500 font-bold"
                      : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                  }`}
                >
                  {s >= 1000 ? `${s / 1000} kg` : `${s} g`}
                </button>
              ))}
              <input
                type="number"
                min={10}
                step={50}
                value={batchSizeG}
                onChange={(e) => setBatchSizeG(Math.max(1, Number(e.target.value) || 100))}
                className="w-16 bg-slate-800 border border-slate-600 rounded px-1.5 py-0.5 font-mono text-white text-right"
              />
              <span className="text-slate-400">g</span>
            </div>
          </div>

          {/* 4 Patent Page Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
            {PATENT_TABS.map((t) => {
              const active = patent === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchPatent(t.id)}
                  className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                    active
                      ? "bg-teal-900 text-white border-teal-900 shadow-sm"
                      : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        active ? "bg-teal-700 text-teal-100" : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {t.shortCode}
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        active ? "text-teal-200" : "text-slate-500"
                      }`}
                    >
                      Page View
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold mt-1.5">{t.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      active ? "text-teal-100/90" : "text-slate-500"
                    }`}
                  >
                    {t.countText}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Patent Quick Banner */}
        <div className="bg-slate-900 text-white rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-teal-300 font-bold uppercase tracking-wide">
              {activeMeta.shortCode}
            </span>{" "}
            — <span className="font-semibold">{activeMeta.label}</span>{" "}
            <span className="text-slate-400 hidden sm:inline">({activeMeta.countText})</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={activeMeta.pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-teal-600 hover:bg-teal-500 text-white font-semibold px-3 py-1 rounded-lg"
            >
              {activeMeta.pdfLabel} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Grading Basis & Scale Legend for Active Patent */}
        {renderRubricBox(RUBRIC_BY_PATENT[patent])}

        {/* ===================================================================== */}
        {/* PAGE 1: AKZO NOBEL (US20150291821A1) — EXTENDER + STRONG + EXPAND     */}
        {/* ===================================================================== */}
        {patent === "akzo" && (
          <div className="space-y-6">
            {/* Section 1: Extender Bases WITH PPG vs NO PPG */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-700" />
                  1. Universal Extender Bases — With PPG 725 (Ex. 1) vs. Without PPG (Comp. Ex. A)
                </h2>
                <span className="text-[11px] text-slate-600">
                  Table 1 (US20150291821A1) · 100% Weight Format
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[
                  {
                    title: "Example 1 — Extender Base (WITH PPG 725)",
                    badge: "PASS · Anti-Stalactite Base (4–5/5 letdowns)",
                    badgeCls: "bg-emerald-100 text-emerald-800 border-emerald-200",
                    headerCls: "bg-emerald-50 border-emerald-200",
                    items: AKZO_EX1_DETAILED,
                    note: "HSD 500 rpm pre-mix → ASP 602 + Attagel 50 at 1000 rpm (15 min, < 50 °C) → Hegman < 10 µm → post-add water + biocides.",
                  },
                  {
                    title: "Comparative Example A — Extender Base (NO PPG)",
                    badge: "CONTROL · 0% PPG 725 (Causes 0–1/5 Tip Plugging)",
                    badgeCls: "bg-red-100 text-red-800 border-red-200",
                    headerCls: "bg-red-50 border-red-200",
                    items: AKZO_EXA_DETAILED,
                    note: "Higher Kaolin (22.1%) + Attagel (7.4%) + Water (65.3%), with 0% PPG 725 and only 0.79% PEG 400. Demonstrates tip stalactites in Comp. Ex. B.",
                  },
                ].map((ext) => {
                  const sorted = [...ext.items].sort(
                    (a, b) => getIngredientRank(a.name) - getIngredientRank(b.name)
                  );
                  const sum = sorted.reduce((s, r) => s + r.pct, 0);
                  return (
                    <div
                      key={ext.title}
                      className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                    >
                      <div className={`px-4 py-2.5 border-b ${ext.headerCls} flex flex-wrap items-center justify-between gap-2`}>
                        <div className="text-xs sm:text-sm font-bold text-slate-900">
                          {ext.title}
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${ext.badgeCls}`}
                        >
                          {ext.badge}
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                              <th className="py-1.5 px-3 text-left">Ingredient (Lab Order)</th>
                              <th className="py-1.5 px-3 text-right">wt%</th>
                              <th className="py-1.5 px-3 text-right">Batch ({batchSizeG} g)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {sorted.map((r) => (
                              <tr key={r.name} className="hover:bg-slate-50">
                                <td className="py-1.5 px-3 text-slate-800">{r.name}</td>
                                <td className="py-1.5 px-3 text-right font-mono font-semibold">
                                  {r.pct.toFixed(3)}
                                </td>
                                <td className="py-1.5 px-3 text-right font-mono text-teal-800">
                                  {fmtGrams(r.pct)}
                                </td>
                              </tr>
                            ))}
                            <tr className="bg-slate-50 font-bold border-t border-slate-200">
                              <td className="py-1.5 px-3">Total</td>
                              <td className="py-1.5 px-3 text-right font-mono">{sum.toFixed(2)}</td>
                              <td className="py-1.5 px-3 text-right font-mono text-teal-900">
                                {fmtGrams(sum)}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600">
                        {ext.note}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 2: Strong Bases (Ex. 2, 4, 6, 8) WITH Expand Extender + Strong Base Columns */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-indigo-700" />
                  2. Pigment Strong Bases (Examples 2, 4, 6 &amp; 8) — With Extender &amp; Paired Let-Down Expander
                </h2>
                <span className="text-[11px] text-slate-600">
                  Click any Expand button below a Strong Base to see Strong + Extender (With/Without PPG) Columns
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {AKZO_DETAILED_STRONG_BASES.map((sb) => {
                  const sorted = [...sb.items].sort(
                    (a, b) => getIngredientRank(a.name) - getIngredientRank(b.name)
                  );
                  const sum = sorted.reduce((s, r) => s + r.pct, 0);
                  const activeLdId = sbExpandedLetdown[sb.id] || null;
                  const activeLd = activeLdId
                    ? AKZO_LETDOWNS_FULL.find((l) => l.id === activeLdId)
                    : null;

                  return (
                    <div
                      key={sb.id}
                      className={`bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden ${
                        activeLd ? "lg:col-span-2" : ""
                      }`}
                    >
                      <div className="px-4 py-2.5 bg-indigo-50/70 border-b border-indigo-200 flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-slate-900">
                            {sb.exampleRef} ({sb.tableRef}) — {sb.title}
                          </div>
                          <div className="text-[11px] text-indigo-900 font-medium mt-0.5">
                            {sb.pigmentSummary}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            sb.hasInternalExtender
                              ? "bg-amber-100 text-amber-900 border-amber-300"
                              : "bg-white text-slate-700 border-slate-300"
                          }`}
                        >
                          {sb.hasInternalExtender ? "Contains 9.38% ASP 602 Extender" : "0% Internal Extender"}
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                              <th className="py-1.5 px-3 text-left">Ingredient (Lab Order)</th>
                              <th className="py-1.5 px-3 text-right">Strong Base wt%</th>
                              <th className="py-1.5 px-3 text-right">Batch ({batchSizeG} g)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {sorted.map((r) => (
                              <tr
                                key={r.name}
                                className={`hover:bg-slate-50 ${
                                  r.name.includes("ASP 602") ? "bg-amber-50/50 font-semibold" : ""
                                }`}
                              >
                                <td className="py-1.5 px-3 text-slate-800">{r.name}</td>
                                <td className="py-1.5 px-3 text-right font-mono font-semibold">
                                  {r.pct.toFixed(3)}
                                </td>
                                <td className="py-1.5 px-3 text-right font-mono text-teal-800">
                                  {fmtGrams(r.pct)}
                                </td>
                              </tr>
                            ))}
                            <tr className="bg-slate-50 font-bold border-t border-slate-200">
                              <td className="py-1.5 px-3">Total Strong Base</td>
                              <td className="py-1.5 px-3 text-right font-mono">{sum.toFixed(2)}</td>
                              <td className="py-1.5 px-3 text-right font-mono text-teal-900">
                                {fmtGrams(sum)}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {sb.extenderNote && (
                        <div className="px-4 py-2 bg-amber-50 border-t border-amber-200 text-[11px] text-amber-900">
                          <strong>Extender Inside Strong Base:</strong> {sb.extenderNote}
                        </div>
                      )}

                      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-600">{sb.millingNote}</span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {sb.pairedLetdownIds.map((ldId) => {
                            const ld = AKZO_LETDOWNS_FULL.find((x) => x.id === ldId);
                            if (!ld) return null;
                            const isOpen = activeLdId === ldId;
                            return (
                              <button
                                key={ldId}
                                type="button"
                                onClick={() =>
                                  setSbExpandedLetdown((prev) => ({
                                    ...prev,
                                    [sb.id]: isOpen ? null : ldId,
                                  }))
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold border cursor-pointer ${
                                  isOpen
                                    ? "bg-teal-700 text-white border-teal-700"
                                    : "bg-white text-teal-900 border-teal-300 hover:bg-teal-50"
                                }`}
                              >
                                {isOpen ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                                Expand {ld.exampleRef} (Extender + Strong)
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {activeLd && renderExpandedAkzoTable(activeLd, sb, `sb-${sb.id}-${activeLd.id}`)}

                      {AKZO_EVAL_STORIES[sb.id] && (
                        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-slate-900">Nozzle Build-Up Result:</span>
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-[10px]">
                              {AKZO_EVAL_STORIES[sb.id].grade}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">
                            {AKZO_EVAL_STORIES[sb.id].beforeAfter}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 3: All Final Let-Down Formulations (Ex. 3, Comp Ex. B, Ex. 5, Ex. 7, Ex. 9, Ex. 10) */}
            <section className="space-y-3">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                3. Final Let-Down Colorant Formulations (Ex. 3, Comp. Ex. B, Ex. 5, Ex. 7, Ex. 9 &amp; Ex. 10)
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {AKZO_LETDOWNS_FULL.map((ld) => {
                  const sb = AKZO_DETAILED_STRONG_BASES.find((s) => s.id === ld.strongBaseId)!;
                  const isOpen = Boolean(expandedAkzoLetdown[ld.id]);
                  const isPass = ld.defaultExtType === "ex1" && !ld.latexAddonPct;

                  const directSorted = [
                    { name: `${sb.exampleRef} Strong Base`, pct: ld.strongPct },
                    {
                      name: `${
                        ld.defaultExtType === "ex1"
                          ? "Ex. 1 Extender Base (w/ PPG)"
                          : "Comp. Ex. A Extender Base (No PPG)"
                      }`,
                      pct: ld.extPct,
                    },
                    ...ld.directItems,
                  ].sort((a, b) => getIngredientRank(a.name) - getIngredientRank(b.name));

                  return (
                    <div
                      key={ld.id}
                      className={`bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden ${
                        isOpen ? "lg:col-span-2" : ""
                      }`}
                    >
                      <div
                        className={`px-4 py-2.5 border-b flex flex-wrap items-start justify-between gap-2 ${
                          isPass
                            ? "bg-emerald-50/60 border-emerald-200"
                            : "bg-red-50/70 border-red-200"
                        }`}
                      >
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-slate-900">
                            {ld.exampleRef} ({ld.tableRef}) — {ld.title}
                          </div>
                          <div className="text-[11px] text-slate-700 mt-0.5">{ld.summary}</div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            isPass
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-red-100 text-red-800 border-red-200"
                          }`}
                        >
                          {ld.nozzleRating}
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                              <th className="py-1.5 px-3 text-left">Component (Patent Recipe)</th>
                              <th className="py-1.5 px-3 text-right">wt%</th>
                              <th className="py-1.5 px-3 text-right">Batch ({batchSizeG} g)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {directSorted.map((r) => (
                              <tr key={r.name} className="hover:bg-slate-50">
                                <td className="py-1.5 px-3 text-slate-800">{r.name}</td>
                                <td className="py-1.5 px-3 text-right font-mono font-semibold">
                                  {r.pct.toFixed(3)}
                                </td>
                                <td className="py-1.5 px-3 text-right font-mono text-teal-800">
                                  {fmtGrams(r.pct)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedAkzoLetdown((prev) => ({
                              ...prev,
                              [ld.id]: !prev[ld.id],
                            }))
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold border cursor-pointer ${
                            isOpen
                              ? "bg-teal-700 text-white border-teal-700"
                              : "bg-white text-teal-900 border-teal-300 hover:bg-teal-50"
                          }`}
                        >
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                          {isOpen ? "Hide" : "Expand"} Extender + Strong Base Columns
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const extChoice = akzoExtChoice[`ld-${ld.id}`] ?? ld.defaultExtType;
                            const { recipe, coHum } = akzoExpandedToRecipe(ld, sb, extChoice);
                            handleLoadToStudio(
                              ld.pigmentId,
                              recipe,
                              coHum,
                              `Akzo ${ld.exampleRef}`
                            );
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-900 text-white font-semibold cursor-pointer text-[11px]"
                        >
                          Load into Studio <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>

                      {isOpen && renderExpandedAkzoTable(ld, sb, `ld-${ld.id}`)}

                      {AKZO_EVAL_STORIES[ld.id] && (
                        <div
                          className={`px-4 py-2.5 border-t text-[11px] space-y-1 ${
                            AKZO_EVAL_STORIES[ld.id].gradeStatus === "pass"
                              ? "bg-emerald-50/50 border-emerald-200"
                              : AKZO_EVAL_STORIES[ld.id].gradeStatus === "warn"
                              ? "bg-amber-50/60 border-amber-200"
                              : "bg-red-50/60 border-red-200"
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-slate-900">0–5 Nozzle Scale:</span>
                            <span
                              className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                                AKZO_EVAL_STORIES[ld.id].gradeStatus === "pass"
                                  ? "bg-emerald-700 text-white border-emerald-700"
                                  : AKZO_EVAL_STORIES[ld.id].gradeStatus === "warn"
                                  ? "bg-amber-600 text-white border-amber-600"
                                  : "bg-red-700 text-white border-red-700"
                              }`}
                            >
                              {AKZO_EVAL_STORIES[ld.id].grade}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">
                            <strong>Before → After Story:</strong> {AKZO_EVAL_STORIES[ld.id].beforeAfter}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ===================================================================== */}
        {/* PAGE 2: VALSPAR (US 8,822,580 B2) — ALL 11 POS + TALC PASTE IN WT%    */}
        {/* ===================================================================== */}
        {patent === "valspar" && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 flex flex-wrap items-start justify-between gap-2">
              <div>
                <strong>Weight Conversion Applied (vol% → wt%):</strong> Valspar&apos;s published US patent tables are in <strong>volume %</strong>. Every card below is converted into <strong>true weight % (wt%)</strong> using pigment/talc/PEG specific gravities so you can weigh them directly on your lab balance. Notice how Valspar cut <strong>Talc</strong> (e.g., PB15:2 from 39.5% → 25.0%, PR101 from 6.3% → 0.0%) to achieve <strong>24+ h Sand Trail</strong> and <strong>Blocking ≥ 4</strong>.
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {VALSPAR_PATENT_FORMULAS.map((entry) => {
                const sortedLines = [...entry.card.lines].sort(
                  (a, b) => getIngredientRank(a.item) - getIngredientRank(b.item)
                );
                const pasteInfo =
                  entry.pigmentId === "EXT_TALC60"
                    ? null
                    : getValsparPasteBreakdown(entry.card.docRef, sortedLines);
                const isValExpanded = Boolean(expandedValspar[entry.id]);
                return (
                  <div
                    key={entry.id}
                    className={`bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col ${
                      isValExpanded ? "lg:col-span-2" : ""
                    }`}
                  >
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-slate-900">
                          {entry.tableRef} — {entry.title}
                        </div>
                        <div className="text-[11px] text-teal-800 font-medium">
                          {entry.pigmentId === "EXT_TALC60"
                            ? "US 8,822,580 B2 (PDF p. 12 / Patent Col. 13, lines 35–46)"
                            : entry.card.docRef}{" "}
                          · Converted to wt%
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const { recipe, coHumectantType } = parseCardToRecipe(
                            entry.pigmentId,
                            entry.card,
                            true
                          );
                          handleLoadToStudio(
                            entry.pigmentId,
                            recipe,
                            coHumectantType,
                            `Valspar ${entry.tableRef}`
                          );
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                      >
                        Load into Studio <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>

                    {entry.summary && (
                      <div className="px-4 py-2 bg-teal-50/60 border-b border-teal-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
                        <div>
                          <span className="text-slate-500 block">Talc Cut (wt%)</span>
                          <span className="font-mono font-bold text-teal-900">
                            {entry.summary.origTalc}% → {entry.summary.refTalc}%
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">PEG 300 (wt%)</span>
                          <span className="font-mono font-bold text-slate-900">
                            {entry.summary.origPeg}% → {entry.summary.refPeg}%
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Sand Trail</span>
                          <span className="font-mono font-bold text-emerald-700">
                            {entry.summary.sandOrig} → {entry.summary.sandRef}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Blocking / VOC</span>
                          <span className="font-mono font-bold text-slate-900">
                            {entry.summary.blocking} / {entry.summary.vocRef} g/L
                          </span>
                        </div>
                      </div>
                    )}

                    {entry.pigmentId !== "EXT_TALC60" &&
                      (() => {
                        const talcRow = pasteInfo?.rows.find((r) =>
                          r.item.toLowerCase().includes("talc")
                        );
                        if (pasteInfo && talcRow) {
                          const hasFree = talcRow.directPct >= 0.1;
                          return (
                            <div
                              className={`px-4 py-1.5 border-b text-[11px] font-medium ${
                                hasFree
                                  ? "bg-amber-50/80 border-amber-200 text-amber-950"
                                  : "bg-sky-50/80 border-sky-200 text-sky-950"
                              }`}
                            >
                              <strong>How Talc Is Added: </strong>
                              {hasFree ? (
                                <>
                                  <strong>BOTH</strong> —{" "}
                                  <strong>{pasteInfo.pasteWtPct.toFixed(1)} wt% Talc Paste</strong> (supplies{" "}
                                  <strong>{talcRow.fromPastePct.toFixed(1)}%</strong> Talc) +{" "}
                                  <strong>{talcRow.directPct.toFixed(1)}% Direct Free Talc</strong> ={" "}
                                  <strong>{talcRow.totalPct.toFixed(1)}% Total Talc</strong>
                                </>
                              ) : (
                                <>
                                  <strong>100% Pre-Made Talc Extender Paste Only</strong> (
                                  <strong>{pasteInfo.pasteWtPct.toFixed(1)} wt% paste</strong> →{" "}
                                  <strong>{talcRow.totalPct.toFixed(1)}% Total Talc</strong> ·{" "}
                                  <strong>0% direct free talc</strong>)
                                </>
                              )}
                            </div>
                          );
                        }
                        return (
                          <div className="px-4 py-1.5 border-b bg-slate-100/70 border-slate-200 text-[11px] text-slate-700">
                            <strong>How Talc Is Added: </strong>
                            <strong>NONE</strong> — 0.0% Talc Extender Paste &amp; 0.0% Direct Free Talc
                          </div>
                        );
                      })()}

                    <div className="overflow-x-auto flex-1">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                            <th className="py-1.5 px-3 text-left">Ingredient (Lab Order)</th>
                            <th className="py-1.5 px-3 text-right">wt%</th>
                            <th className="py-1.5 px-3 text-right">Batch ({batchSizeG} g)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sortedLines.map((l) => {
                            const num = parseFloat(l.qty);
                            const isMetric =
                              l.item.includes("Ext:Hum") ||
                              l.item.includes("VOC") ||
                              l.item.startsWith("Total");
                            const isSumRow = l.item.startsWith("Total");
                            return (
                              <tr
                                key={l.item}
                                className={
                                  isSumRow
                                    ? "bg-slate-50 font-bold border-t border-slate-200"
                                    : isMetric
                                    ? "bg-amber-50/40 text-slate-700"
                                    : "hover:bg-slate-50"
                                }
                              >
                                <td className="py-1.5 px-3 text-slate-800">{l.item}</td>
                                <td className="py-1.5 px-3 text-right font-mono font-semibold">
                                  {l.qty}
                                </td>
                                <td className="py-1.5 px-3 text-right font-mono text-teal-800">
                                  {!isMetric && Number.isFinite(num)
                                    ? fmtGrams(num)
                                    : isSumRow && Number.isFinite(num)
                                    ? fmtGrams(num)
                                    : "—"}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {pasteInfo && (
                      <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedValspar((prev) => ({
                              ...prev,
                              [entry.id]: !prev[entry.id],
                            }))
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold border cursor-pointer ${
                            isValExpanded
                              ? "bg-teal-700 text-white border-teal-700"
                              : "bg-white text-teal-900 border-teal-300 hover:bg-teal-50"
                          }`}
                        >
                          <Layers className="w-3.5 h-3.5" />
                          {isValExpanded ? "Hide" : "Include"} Extender Paste Ingredients (~
                          {pasteInfo.pasteWtPct.toFixed(1)} wt% Paste)
                          {isValExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="text-[11px] text-slate-500">
                          Col. 13 Paste ({pasteInfo.pasteVolPct.toFixed(1)} vol% ≈{" "}
                          {pasteInfo.pasteWtPct.toFixed(1)} wt%)
                        </span>
                      </div>
                    )}

                    {pasteInfo && isValExpanded && (
                      <div className="border-t border-teal-200 bg-teal-50/40 p-3 space-y-2">
                        <div className="text-[11px] text-teal-950">
                          <strong>
                            Extender Paste Contribution Included (~{pasteInfo.pasteWtPct.toFixed(1)}{" "}
                            wt% of Colorant):
                          </strong>{" "}
                          Splits each ingredient into <strong>Free / Direct Added (wt%)</strong> +{" "}
                          <strong>From p. 12 Talc Extender Paste (wt%)</strong> ={" "}
                          <strong>Total in Formulation (wt%)</strong>.
                        </div>
                        <div className="overflow-x-auto bg-white border border-teal-200 rounded-lg">
                          <table className="w-full min-w-[520px] text-[11px]">
                            <thead>
                              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                                <th className="py-1.5 px-2.5 text-left">Ingredient (Lab Order)</th>
                                <th className="py-1.5 px-2 text-right text-indigo-800">
                                  Direct / Free (wt%)
                                </th>
                                <th className="py-1.5 px-2 text-right text-teal-800">
                                  From Extender Paste (wt%)
                                </th>
                                <th className="py-1.5 px-2 text-right font-bold text-slate-900">
                                  Total in Batch (wt%)
                                </th>
                                <th className="py-1.5 px-2.5 text-right font-bold text-teal-900 bg-teal-50/60">
                                  Batch ({batchSizeG} g)
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-mono">
                              {pasteInfo.rows.map((r) => (
                                <tr
                                  key={r.item}
                                  className={r.fromPastePct > 0 ? "bg-teal-50/20" : "hover:bg-slate-50"}
                                >
                                  <td className="py-1 px-2.5 font-sans text-slate-800">{r.item}</td>
                                  <td className="py-1 px-2 text-right text-indigo-800">
                                    {r.directPct > 0 ? r.directPct.toFixed(2) : "—"}
                                  </td>
                                  <td className="py-1 px-2 text-right font-semibold text-teal-800">
                                    {r.fromPastePct > 0 ? r.fromPastePct.toFixed(2) : "—"}
                                  </td>
                                  <td className="py-1 px-2 text-right font-bold text-slate-900">
                                    {r.totalPct.toFixed(2)}
                                  </td>
                                  <td className="py-1 px-2.5 text-right font-bold text-teal-900 bg-teal-50/40">
                                    {fmtGrams(r.totalPct)}
                                  </td>
                                </tr>
                              ))}
                              <tr className="bg-slate-100 font-bold border-t border-slate-300">
                                <td className="py-1.5 px-2.5 font-sans text-slate-900">Total</td>
                                <td className="py-1.5 px-2 text-right text-indigo-900">
                                  {pasteInfo.rows.reduce((s, r) => s + r.directPct, 0).toFixed(1)}
                                </td>
                                <td className="py-1.5 px-2 text-right text-teal-900">
                                  {pasteInfo.rows.reduce((s, r) => s + r.fromPastePct, 0).toFixed(1)}
                                </td>
                                <td className="py-1.5 px-2 text-right text-slate-950">
                                  {pasteInfo.rows.reduce((s, r) => s + r.totalPct, 0).toFixed(1)}
                                </td>
                                <td className="py-1.5 px-2.5 text-right text-teal-950">
                                  {fmtGrams(pasteInfo.rows.reduce((s, r) => s + r.totalPct, 0))}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {(entry.card.footerNote || VALSPAR_STORY_MAP[entry.id]) && (
                      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] space-y-1.5">
                        {VALSPAR_STORY_MAP[entry.id] && (
                          <>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 border border-indigo-200 font-bold">
                                Blocking (ASTM 1–10 @ 120°F): {VALSPAR_STORY_MAP[entry.id].blockingAwarded}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold">
                                Sand Trail: {VALSPAR_STORY_MAP[entry.id].sandBefore} → {VALSPAR_STORY_MAP[entry.id].sandAfter}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-200 font-bold">
                                VOC (g/L): {VALSPAR_STORY_MAP[entry.id].vocBefore} → {VALSPAR_STORY_MAP[entry.id].vocAfter}
                              </span>
                            </div>
                            <p className="text-slate-700 leading-relaxed">
                              <strong>What Happened (Before → After):</strong> {VALSPAR_STORY_MAP[entry.id].story}
                            </p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* PAGE 3: LORAMA (WO2012034208A1 / US 9,080,030) — VEHICLES + 8 COLORS   */}
        {/* ===================================================================== */}
        {patent === "lorama" && (
          <div className="space-y-6">
            {/* Section A: Dispersing Vehicles (Intermediate 22, 23, 24, 23A) */}
            <section className="space-y-3">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Beaker className="w-4 h-4 text-indigo-700" />
                1. Dispersing Vehicles — Intermediates 22, 23, 24 &amp; Winning Intermediate 23A (wt%)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {LORAMA_VEHICLES.map((v) => {
                  const sorted = [...v.items].sort(
                    (a, b) => getIngredientRank(a.name) - getIngredientRank(b.name)
                  );
                  return (
                    <div
                      key={v.id}
                      className={`bg-white rounded-xl border shadow-sm overflow-hidden flex flex-col ${
                        v.isWinner ? "border-indigo-400 ring-1 ring-indigo-300" : "border-slate-200"
                      }`}
                    >
                      <div
                        className={`px-3.5 py-2 border-b ${
                          v.isWinner
                            ? "bg-indigo-900 text-white border-indigo-900"
                            : "bg-slate-50 text-slate-900 border-slate-200"
                        }`}
                      >
                        <div className="text-[10px] font-mono opacity-80">{v.tableRef}</div>
                        <div className="text-xs font-bold">{v.name}</div>
                      </div>
                      <table className="w-full text-xs flex-1">
                        <tbody className="divide-y divide-slate-100">
                          {sorted.map((it) => (
                            <tr key={it.name}>
                              <td className="py-1.5 px-3 text-slate-800">{it.name}</td>
                              <td className="py-1.5 px-3 text-right font-mono font-semibold">
                                {it.pct.toFixed(1)}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600">
                        {v.note}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section B: All 8 Universal Colorants (Tables 2.1–2.8) with Expand Int. 23A */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-700" />
                  2. Complete 8 Universal Colorant Formulations (Tables 2.1–2.8 · wt%)
                </h2>
                <span className="text-[11px] text-slate-600">
                  Click Expand Intermediate 23A to split Urea, Glycerol, PEG-400 &amp; Water into final wt%
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {LORAMA_PATENT_FORMULAS.map((entry) => {
                  const sorted = [...entry.card.lines].sort(
                    (a, b) => getIngredientRank(a.item) - getIngredientRank(b.item)
                  );
                  const intLine = entry.card.lines.find((l) =>
                    l.item.toLowerCase().includes("intermediate 23a")
                  );
                  const intPct = intLine ? parseFloat(intLine.qty) || 0 : 0;
                  const isOpen = Boolean(expandedLorama[entry.id]);

                  return (
                    <div
                      key={entry.id}
                      className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                    >
                      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-slate-900">
                            {entry.tableRef} — {entry.title}
                          </div>
                          <div className="text-[11px] text-indigo-800 font-medium">
                            {entry.card.docRef} · 100% Weight Format
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const { recipe, coHumectantType } = parseCardToRecipe(
                              entry.pigmentId,
                              entry.card,
                              true
                            );
                            handleLoadToStudio(
                              entry.pigmentId,
                              recipe,
                              coHumectantType,
                              `Lorama ${entry.tableRef}`
                            );
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Load into Studio <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                              <th className="py-1.5 px-3 text-left">Ingredient (Lab Order)</th>
                              <th className="py-1.5 px-3 text-right">wt%</th>
                              <th className="py-1.5 px-3 text-right">Batch ({batchSizeG} g)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {sorted.map((l) => {
                              const num = parseFloat(l.qty);
                              const isSum = l.item.startsWith("Total");
                              return (
                                <tr
                                  key={l.item}
                                  className={
                                    isSum
                                      ? "bg-slate-50 font-bold border-t border-slate-200"
                                      : "hover:bg-slate-50"
                                  }
                                >
                                  <td className="py-1.5 px-3 text-slate-800">{l.item}</td>
                                  <td className="py-1.5 px-3 text-right font-mono font-semibold">
                                    {l.qty}
                                  </td>
                                  <td className="py-1.5 px-3 text-right font-mono text-teal-800">
                                    {Number.isFinite(num) ? fmtGrams(num) : "—"}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLorama((prev) => ({
                              ...prev,
                              [entry.id]: !prev[entry.id],
                            }))
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold border cursor-pointer ${
                            isOpen
                              ? "bg-indigo-700 text-white border-indigo-700"
                              : "bg-white text-indigo-900 border-indigo-300 hover:bg-indigo-50"
                          }`}
                        >
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                          {isOpen ? "Hide" : "Expand"} Intermediate 23A Columns ({intPct.toFixed(1)}%)
                        </button>
                      </div>

                      {isOpen && (
                        <div className="border-t border-indigo-200 bg-indigo-50/40 p-3 space-y-2">
                          <div className="text-[11px] font-bold text-indigo-950">
                            Expanded Intermediate 23A Vehicle Breakdown ({intPct.toFixed(1)}% of Colorant)
                          </div>
                          <div className="bg-white border border-indigo-200 rounded-lg overflow-x-auto">
                            <table className="w-full text-[11px]">
                              <thead>
                                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                                  <th className="py-1.5 px-2.5 text-left">Int. 23A Component</th>
                                  <th className="py-1.5 px-2 text-right">In 100% Int. 23A</th>
                                  <th className="py-1.5 px-2 text-right font-bold text-indigo-900">
                                    In Final Batch (wt%)
                                  </th>
                                  <th className="py-1.5 px-2.5 text-right font-bold text-teal-900">
                                    Batch ({batchSizeG} g)
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 font-mono">
                                {[...LORAMA_INT_23A]
                                  .sort((a, b) => getIngredientRank(a.name) - getIngredientRank(b.name))
                                  .map((item) => {
                                    const finalPct = (item.pct * intPct) / 100;
                                    return (
                                      <tr key={item.name}>
                                        <td className="py-1 px-2.5 font-sans text-slate-800">
                                          {item.name}
                                        </td>
                                        <td className="py-1 px-2 text-right text-slate-500">
                                          {item.pct.toFixed(1)}%
                                        </td>
                                        <td className="py-1 px-2 text-right font-bold text-indigo-900">
                                          {finalPct.toFixed(2)}%
                                        </td>
                                        <td className="py-1 px-2.5 text-right font-bold text-teal-800">
                                          {fmtGrams(finalPct)}
                                        </td>
                                      </tr>
                                    );
                                  })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {LORAMA_EVAL_STORIES[entry.id] && (
                        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] space-y-1.5 mt-auto">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-200 font-bold">
                              {LORAMA_EVAL_STORIES[entry.id].freezeThaw}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 border border-indigo-200 font-bold">
                              Rub-Up: {LORAMA_EVAL_STORIES[entry.id].rubUp}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold">
                              {LORAMA_EVAL_STORIES[entry.id].canisterTest}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">
                            <strong>Before → After Story:</strong> {LORAMA_EVAL_STORIES[entry.id].story}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ===================================================================== */}
        {/* PAGE 4: GLIDDEN (US 5,340,394) — ALL 5 EXAMPLES (EX. 1, 2, 3, 7, 8)   */}
        {/* ===================================================================== */}
        {patent === "glidden" && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>Glidden US 5,340,394 (1994) — Historical Warning on APG Surfactant:</strong>{" "}
                Glidden replaced Ethylene Glycol + NPE (410–444 g/L VOC) with <strong>PEG 200/300/400 + Alkyl Polyglucoside (APG)</strong>. Modern patents (Akzo Nobel US20150291821) caution that APG gives poor stability, high viscosity, and yellow cast in whites—use <strong>DELTA-S 5225</strong> as your surfactant while keeping Glidden&apos;s PVC (20–45%) and ≤ 5 µm extender rules.
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {GLIDDEN_PATENT_FORMULAS.map((ex) => {
                const sorted = [...ex.lines].sort(
                  (a, b) => getIngredientRank(a.item) - getIngredientRank(b.item)
                );
                const zeroSum = sorted.reduce((s, l) => s + l.zeroVocPct, 0);
                const egSum = sorted.reduce((s, l) => s + l.egControlPct, 0);

                return (
                  <div
                    key={ex.id}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-slate-900">
                          {ex.exampleRef} — {ex.title}
                        </div>
                        <div className="text-[11px] text-teal-800 font-medium">
                          {ex.vehicleOptions} · {ex.weightLbsGal}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const { recipe, coHum } = gliddenToRecipe(ex);
                          handleLoadToStudio(
                            ex.pigmentId,
                            recipe,
                            coHum,
                            `Glidden ${ex.exampleRef}`
                          );
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Load into Studio <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="px-4 py-2 bg-slate-100/70 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
                      <div>
                        <span className="text-slate-500 block">PVC (Zero-VOC vs EG)</span>
                        <span className="font-mono font-bold text-slate-900">
                          {ex.pvcZeroVoc} vs {ex.pvcControlEg}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Total Solids (Pig+Clay)</span>
                        <span className="font-mono font-bold text-slate-900">
                          {ex.pigmentExtWtPct}
                        </span>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-slate-500 block">VOC Reduction</span>
                        <span className="font-mono font-bold text-emerald-700">
                          {ex.vocEgControlGpl}
                        </span>
                      </div>
                    </div>

                    <div className="overflow-x-auto flex-1">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                            <th className="py-1.5 px-3 text-left">Ingredient (Lab Order)</th>
                            <th className="py-1.5 px-2.5 text-right text-emerald-800">
                              Zero-VOC (PEG) wt%
                            </th>
                            <th className="py-1.5 px-2.5 text-right text-slate-500">
                              Control (EG) wt%
                            </th>
                            <th className="py-1.5 px-3 text-right text-teal-900">
                              Zero-VOC ({batchSizeG} g)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sorted.map((l) => (
                            <tr key={l.item} className="hover:bg-slate-50">
                              <td className="py-1.5 px-3 text-slate-800">{l.item}</td>
                              <td className="py-1.5 px-2.5 text-right font-mono font-semibold text-emerald-900">
                                {fmtPct(l.zeroVocPct)}
                              </td>
                              <td className="py-1.5 px-2.5 text-right font-mono text-slate-500">
                                {fmtPct(l.egControlPct)}
                              </td>
                              <td className="py-1.5 px-3 text-right font-mono text-teal-800">
                                {fmtGrams(l.zeroVocPct)}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-slate-50 font-bold border-t border-slate-200">
                            <td className="py-1.5 px-3">Total</td>
                            <td className="py-1.5 px-2.5 text-right font-mono">
                              {zeroSum.toFixed(2)}
                            </td>
                            <td className="py-1.5 px-2.5 text-right font-mono text-slate-500">
                              {egSum.toFixed(2)}
                            </td>
                            <td className="py-1.5 px-3 text-right font-mono text-teal-900">
                              {fmtGrams(zeroSum)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] space-y-1">
                      {GLIDDEN_EVAL_STORIES[ex.id] ? (
                        <>
                          <div className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-[10px]">
                            {GLIDDEN_EVAL_STORIES[ex.id].deltaESummary}
                          </div>
                          <p className="text-slate-700 leading-relaxed">
                            <strong>Before (EG) → After (PEG Zero-VOC):</strong> {GLIDDEN_EVAL_STORIES[ex.id].story}
                          </p>
                        </>
                      ) : (
                        <span className="text-slate-600">{ex.note}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
