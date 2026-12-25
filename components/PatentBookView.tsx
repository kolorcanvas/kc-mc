"use client";

import { useEffect, useState } from "react";
import AppNavbar from "./AppNavbar";
import {
  AKZO_EXTENDER_BASES,
  AKZO_LETDOWNS,
  AKZO_STRONG_BASES,
  LORAMA_TABLE,
  PATENT_HIGHLIGHTS,
  VALSPAR_TABLE,
} from "@/lib/patentBookData";
import {
  AKZO_DETAILED_STRONG_BASES,
  AKZO_LETDOWNS_FULL,
  expandAkzoColumns,
} from "@/lib/patentFormulationsData";
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FlaskConical,
  Layers,
  Lightbulb,
} from "lucide-react";

type PatentTab = "akzo" | "valspar" | "lorama" | "glidden" | "industry";

export default function PatentBookView() {
  const [tab, setTab] = useState<PatentTab>("akzo");
  const [selectedLetdownId, setSelectedLetdownId] = useState<string>("ex3");
  const [batchSizeG, setBatchSizeG] = useState<number>(100);
  const [expandAkzoCalc, setExpandAkzoCalc] = useState<boolean>(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get("tab");
      if (t === "akzo" || t === "valspar" || t === "lorama" || t === "glidden" || t === "industry") {
        setTab(t);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const names: Record<PatentTab, string> = {
      akzo: "Akzo Nobel",
      valspar: "Valspar",
      lorama: "Lorama",
      glidden: "Glidden",
      industry: "Suppliers",
    };
    document.title = `Patent Book · ${names[tab]}`;
  }, [tab]);

  const activeLetdown =
    AKZO_LETDOWNS.find((l) => l.id === selectedLetdownId) || AKZO_LETDOWNS[0];

  const grams = (pct: number) =>
    ((pct / 100) * batchSizeG).toFixed(batchSizeG >= 1000 ? 1 : 2);

  const renderHighlights = (key: "akzo" | "valspar" | "lorama" | "glidden") => {
    const h = PATENT_HIGHLIGHTS[key];
    return (
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-teal-900 text-white flex items-center gap-2 text-sm font-bold">
          <Lightbulb className="w-4 h-4 text-amber-300" />
          Important Points, Why They Did It &amp; What Happens If Ignored
        </div>
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="font-bold text-amber-900 mb-1">⚠ Problem / Issue They Saw</div>
              <p className="text-slate-700 leading-relaxed">{h.problem}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <div className="font-bold text-emerald-900 mb-1">✓ Why This Invention Was Made</div>
              <p className="text-slate-700 leading-relaxed">{h.solution}</p>
            </div>
          </div>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full min-w-[620px] text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2 px-3 w-[32%]">Important Point / Rule</th>
                  <th className="py-2 px-3 w-[34%]">Why They Considered This</th>
                  <th className="py-2 px-3 w-[34%] text-red-900">What Happens If You Don&apos;t Follow It</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {h.takeaways.map((t) => (
                  <tr key={t.point} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-bold text-slate-900">{t.point}</td>
                    <td className="py-2 px-3 text-slate-700">{t.reason}</td>
                    <td className="py-2 px-3 text-red-900 bg-red-50/40">{t.ifIgnored}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="patent-book"
        subtitle="Patent Book · Reference Formulations · Akzo Nobel · Valspar · Lorama · Glidden · Suppliers"
        onPatentTabSelect={(t) => {
          setTab(t);
          if (typeof window !== "undefined") {
            window.history.replaceState(null, "", `/patent-book?tab=${t}`);
          }
        }}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Focused Patent Switcher inside Page Content */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "akzo" as PatentTab, label: "Akzo Nobel (Two-Base)" },
              { id: "valspar" as PatentTab, label: "Valspar (11 POS)" },
              { id: "lorama" as PatentTab, label: "Lorama (Int. 23A)" },
              { id: "glidden" as PatentTab, label: "Glidden (Specs)" },
              { id: "industry" as PatentTab, label: "Suppliers (Delta/BYK/Elem/Evonik)" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  if (typeof window !== "undefined") {
                    window.history.replaceState(null, "", `/patent-book?tab=${t.id}`);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  tab === t.id
                    ? "bg-teal-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-500 px-2">
            Formulation Guide · Switch any of the 5 Patent &amp; Supplier tabs
          </span>
        </div>
        {/* === AKZO NOBEL TWO-BASE PATENT === */}
        {tab === "akzo" && (
          <div className="space-y-6">
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-teal-900 uppercase tracking-wide">
                  US20150291821A1 / EP2716721A1 — Akzo Nobel Coatings
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Modular Two-Base Method: Extender Base + Strong Base (With vs. Without PPG)
                </h2>
                <p className="text-xs text-slate-700 mt-1">
                  Instead of grinding extender into every pigment separately, Akzo Nobel makes{" "}
                  <strong>one universal Extender Base</strong> (ASP 602 + Attagel 50) and{" "}
                  <strong>concentrated Strong Bases</strong>, then blends them together. Adding{" "}
                  <strong>PPG 725</strong> eliminates gelatinous stalactite build-up on open nozzles
                  (score jumps from <strong>0–1</strong> to <strong>4–5 / 5</strong>!).
                </p>
              </div>
              <div className="shrink-0 flex flex-wrap items-center gap-2 text-xs">
                <a
                  href={encodeURI("/PDFs/US20150291821A1 (1).pdf")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-2.5 py-1 rounded-lg"
                >
                  Open US Patent PDF <ExternalLink className="w-3 h-3" />
                </a>
                <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold px-2.5 py-1 rounded-lg">
                  Ex. 3 (With PPG): 4–5 / 5
                </span>
                <span className="bg-red-100 text-red-800 border border-red-200 font-bold px-2.5 py-1 rounded-lg">
                  Ex. B (No PPG): 0–1 / 5
                </span>
              </div>
            </div>

            {/* Key Takeaways */}
            {renderHighlights("akzo")}

            {/* Interactive Let-Down Calculator */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Calculator className="w-4 h-4 text-teal-300" />
                  Interactive Two-Base Let-Down Calculator (Strong Base + Extender Base)
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-slate-300">Batch size:</span>
                  {[100, 500, 1000, 5000].map((s) => (
                    <button
                      key={s}
                      onClick={() => setBatchSizeG(s)}
                      className={`px-2 py-0.5 rounded font-mono cursor-pointer border ${
                        batchSizeG === s
                          ? "bg-teal-500 text-white border-teal-500"
                          : "bg-slate-800 text-slate-300 border-slate-700"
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
                    className="w-20 bg-slate-800 border border-slate-600 rounded px-2 py-0.5 font-mono text-white text-right"
                  />
                  <span className="text-slate-400">g</span>
                </div>
              </div>

              <div className="p-4 border-b border-slate-100 flex flex-wrap gap-2">
                {AKZO_LETDOWNS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setSelectedLetdownId(l.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                      selectedLetdownId === l.id
                        ? l.hasPpg
                          ? "bg-teal-50 border-teal-500 text-teal-900"
                          : "bg-red-50 border-red-400 text-red-900"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {l.hasPpg ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                    )}
                    {l.label}
                  </button>
                ))}
              </div>

              <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-8 space-y-3 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-xs border border-slate-200 rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                        <th className="py-2 px-3">Component</th>
                        <th className="py-2 px-3">Function</th>
                        <th className="py-2 px-3 text-right">wt %</th>
                        <th className="py-2 px-3 text-right">Grams ({batchSizeG} g)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeLetdown.ingredients.map((ing) => (
                        <tr key={ing.name} className="hover:bg-slate-50">
                          <td className="py-2 px-3 font-semibold text-slate-900">{ing.name}</td>
                          <td className="py-2 px-3 text-slate-600">{ing.role}</td>
                          <td className="py-2 px-3 text-right font-mono">{ing.pct.toFixed(3)}%</td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-teal-800">
                            {grams(ing.pct)} g
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <button
                    type="button"
                    onClick={() => setExpandAkzoCalc((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      expandAkzoCalc
                        ? "bg-teal-700 text-white border-teal-700"
                        : "bg-teal-50 text-teal-900 border-teal-300 hover:bg-teal-100"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    {expandAkzoCalc
                      ? "Hide Expanded Extender + Strong Base Ingredients"
                      : "Include Extender Base + Strong Base Ingredients Directly"}
                    {expandAkzoCalc ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {expandAkzoCalc &&
                    (() => {
                      const ldFull = AKZO_LETDOWNS_FULL.find(
                        (x) => x.id === `ld-${activeLetdown.id}`
                      );
                      const sbFull = ldFull
                        ? AKZO_DETAILED_STRONG_BASES.find((s) => s.id === ldFull.strongBaseId)
                        : null;
                      if (!ldFull || !sbFull) return null;
                      const rows = expandAkzoColumns(ldFull, sbFull, ldFull.defaultExtType);
                      return (
                        <div className="bg-teal-50/40 border border-teal-200 rounded-lg p-3 overflow-x-auto">
                          <div className="text-[11px] font-bold text-teal-950 mb-2">
                            Expanded Final Ingredients ({ldFull.exampleRef} — Strong Base +{" "}
                            {ldFull.defaultExtType === "ex1" ? "Ex. 1 w/ PPG" : "Comp. Ex. A No PPG"})
                          </div>
                          <table className="w-full min-w-[540px] text-[11px] bg-white border border-teal-200 rounded">
                            <thead>
                              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                                <th className="py-1.5 px-2.5 text-left">Ingredient</th>
                                <th className="py-1.5 px-2 text-right text-indigo-800">Strong %</th>
                                <th className="py-1.5 px-2 text-right text-teal-800">Extender %</th>
                                <th className="py-1.5 px-2 text-right text-amber-800">Direct %</th>
                                <th className="py-1.5 px-2 text-right font-bold">Total wt%</th>
                                <th className="py-1.5 px-2.5 text-right font-bold text-teal-900">
                                  Grams ({batchSizeG} g)
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-mono">
                              {rows.map((r) => (
                                <tr key={r.name}>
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
                                  <td className="py-1 px-2 text-right font-bold">{r.total.toFixed(2)}</td>
                                  <td className="py-1 px-2.5 text-right font-bold text-teal-900">
                                    {grams(r.total)} g
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                </div>

                <div
                  className={`lg:col-span-4 rounded-xl border p-4 space-y-2 text-xs ${
                    activeLetdown.hasPpg
                      ? "bg-emerald-50/60 border-emerald-200"
                      : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="font-bold text-slate-900 text-sm">{activeLetdown.label}</div>
                  <div className="text-[11px] font-mono text-slate-600">
                    Reference: {activeLetdown.tableRef} (US20150291821A1)
                  </div>
                  <div className="pt-2 border-t border-black/10">
                    <span className="text-slate-600">Nozzle Build-Up Rating (6 × 5 mL): </span>
                    <span className="font-bold text-slate-900">{activeLetdown.nozzleRating}</span>
                  </div>
                  <div className="text-slate-700">{activeLetdown.finalSummary}</div>
                  {!activeLetdown.hasPpg && (
                    <div className="text-red-800 font-semibold pt-1">
                      ⚠ Control test: Without PPG 725, PEG 400 alone creates thick stalactites on open nozzles!
                    </div>
                  )}
                  <div className="text-[11px] text-slate-600 pt-1">
                    <strong>Ex. 10 binder warning:</strong> Adding 10 parts styrene-acrylic latex to Ex. 3 dropped rating from <strong>4–5</strong> down to <strong>2</strong>.
                  </div>
                </div>
              </div>
            </section>

            {/* Table 1: Extender Base WITH PPG vs NO PPG */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-slate-800 text-white flex items-center gap-2 text-sm font-bold">
                <Layers className="w-4 h-4 text-teal-300" />
                Table 1 — Extender Base Reference: Example 1 (WITH PPG) vs. Comp. Ex. A (NO PPG)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[660px] text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-4">Component Name</th>
                      <th className="py-2 px-3">Source</th>
                      <th className="py-2 px-3">Function</th>
                      <th className="py-2 px-3 text-right bg-emerald-50 text-emerald-900">
                        Ex. 1 (WITH PPG) wt%
                      </th>
                      <th className="py-2 px-3 text-right bg-red-50 text-red-900">
                        Comp. Ex. A (NO PPG) wt%
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {AKZO_EXTENDER_BASES.map((row) => (
                      <tr key={row.name} className="hover:bg-slate-50">
                        <td className="py-2 px-4 font-semibold text-slate-900">{row.name}</td>
                        <td className="py-2 px-3 text-slate-500">{row.source || "—"}</td>
                        <td className="py-2 px-3 text-slate-600">{row.role}</td>
                        <td className="py-2 px-3 text-right font-mono font-semibold bg-emerald-50/40">
                          {row.ex1}
                        </td>
                        <td className="py-2 px-3 text-right font-mono bg-red-50/40">
                          {row.ex2}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-600">
                <strong>Process note:</strong> HSD slow stir (500 rpm) → add ASP 602 + Attagel 50 → increase to <strong>1000 rpm for 15 min (&lt; 50 °C)</strong> → check Hegman <strong>&lt; 10 µm</strong> → add remaining water + biocides.
              </div>
            </section>

            {/* Strong Bases Reference Tables */}
            <section>
              <div className="flex items-center gap-2 mb-3 text-sm font-bold text-slate-900">
                <FlaskConical className="w-4 h-4 text-teal-700" />
                Strong Base Reference Tables (Examples 2, 4, 6 &amp; 8 — wt%)
              </div>
              {/* Key Takeaways */}
            {renderHighlights("lorama")}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {AKZO_STRONG_BASES.map((sb) => (
                  <div
                    key={sb.id}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                      <div className="text-xs font-bold text-slate-900">{sb.title}</div>
                      <div className="text-[11px] text-teal-700 font-medium">
                        {sb.pigmentName} · {sb.tableRef}
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[360px] text-xs">
                        <tbody className="divide-y divide-slate-100">
                          {sb.rows.map((r) => (
                            <tr key={r.name}>
                              <td className="py-1.5 px-4 font-medium text-slate-800">{r.name}</td>
                              <td className="py-1.5 px-2 text-slate-500 text-[11px]">{r.role}</td>
                              <td className="py-1.5 px-4 text-right font-mono font-semibold">
                                {r.parts.toFixed(3)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600">
                      {sb.millingNote}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* === VALSPAR 11-COLORANT POS PATENT === */}
        {tab === "valspar" && (
          <div className="space-y-5">
            <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-teal-300 uppercase">
                  US 8,822,580 B2 — Valspar Sourcing Inc. (Tables 2–12)
                </div>
              <h2 className="text-lg font-bold mt-0.5">
                Complete 11-Colorant POS Array: Original vs. Reformulated (Anti-Plugging)
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Values below are converted to <strong>wt%</strong> (from Valspar&apos;s published vol%, using true SGs) so everything matches your weight-only lab scale. Notice how Valspar cut <strong>Talc</strong> on plugging-prone colors (e.g., <strong>Phthalo Blue: 39.5% → 25.0%</strong>, <strong>Red Oxide: 6.3% → 0.0%</strong>) and adjusted PEG 300 so every colorant achieved <strong>≥ 24 h Sand Trail</strong> and <strong>Blocking ≥ 4</strong>!
              </p>
              </div>
              <a
                href={encodeURI("/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0"
              >
                Open Valspar PDF <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Key Takeaways */}
            {renderHighlights("valspar")}

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
              <table className="w-full min-w-[780px] text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2.5 px-3">Colorant</th>
                    <th className="py-2.5 px-2">Tbl</th>
                    <th className="py-2.5 px-2 text-center">Pigment wt%<br /><span className="font-normal text-[10px]">Orig → Ref</span></th>
                    <th className="py-2.5 px-2 text-center">Talc wt%<br /><span className="font-normal text-[10px]">Orig → Ref</span></th>
                    <th className="py-2.5 px-2 text-center">PEG 300 wt%<br /><span className="font-normal text-[10px]">Orig → Ref</span></th>
                    <th className="py-2.5 px-2 text-center">Ext : Hum<br /><span className="font-normal text-[10px]">(wt ratio)</span></th>
                    <th className="py-2.5 px-2 text-center">Tot : Hum<br /><span className="font-normal text-[10px]">(wt ratio)</span></th>
                    <th className="py-2.5 px-2 text-center">Block</th>
                    <th className="py-2.5 px-2 text-center">Sand Trail<br /><span className="font-normal text-[10px]">Orig → Ref</span></th>
                    <th className="py-2.5 px-2 text-right">VOC (g/L)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {VALSPAR_TABLE.map((r) => (
                    <tr key={r.colorant} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-semibold text-slate-900">{r.colorant}</td>
                      <td className="py-2 px-2 font-mono text-slate-500">{r.table}</td>
                      <td className="py-2 px-2 text-center font-mono">
                        {r.origPig} → <strong>{r.refPig}</strong>
                      </td>
                      <td className="py-2 px-2 text-center font-mono text-teal-800">
                        {r.origTalc} → <strong>{r.refTalc}</strong>
                      </td>
                      <td className="py-2 px-2 text-center font-mono">
                        {r.origPeg} → <strong>{r.refPeg}</strong>
                      </td>
                      <td className="py-2 px-2 text-center font-mono">{r.extHumRatio}</td>
                      <td className="py-2 px-2 text-center font-mono">{r.totHumRatio}</td>
                      <td className="py-2 px-2 text-center font-bold text-slate-800">{r.blocking}</td>
                      <td className="py-2 px-2 text-center font-mono">
                        <span className="text-slate-500">{r.sandOrig}</span> →{" "}
                        <span className="font-bold text-emerald-700">{r.sandRef}</span>
                      </td>
                      <td className="py-2 px-2 text-right font-mono">{r.vocRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* === LORAMA PATENT === */}
        {tab === "lorama" && (
          <div className="space-y-5">
            <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-teal-300 uppercase">
                  WO2012034208A1 / US 9,080,030 B2 — Lorama Inc.
                </div>
              <h2 className="text-lg font-bold mt-0.5">
                Low-Cost VOC- &amp; APE-Free Universal Vehicle (Intermediate 23A) + 8 Colorant Tables
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Lorama replaces expensive glycols with a simple synergistic blend of{" "}
                <strong>Urea + Glycerol + PEG-400 + Water</strong> that achieves{" "}
                <strong>14+ days open-air dry time</strong> and stays fluid at <strong>-15 °C</strong>{" "}
                (whereas pure PEG-400 freezes solid!).
              </p>
              </div>
              <a
                href={encodeURI("/PDFs/WO2012034208A1 (1) (1).pdf")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0"
              >
                Open Lorama PDF <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Key Takeaways */}
            {renderHighlights("lorama")}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <h3 className="text-xs font-bold text-slate-900 mb-2">
                  Table 1.10 — Intermediate 23A Vehicle (wt%)
                </h3>
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="py-1.5 font-semibold">Urea (carbamide)</td><td className="text-right font-mono font-bold">8.0 %</td></tr>
                    <tr><td className="py-1.5 font-semibold">Water</td><td className="text-right font-mono font-bold">6.0 %</td></tr>
                    <tr><td className="py-1.5 font-semibold">Glycerol (C₃ polyalcohol)</td><td className="text-right font-mono font-bold">53.0 %</td></tr>
                    <tr><td className="py-1.5 font-semibold">PEG-400</td><td className="text-right font-mono font-bold">33.0 %</td></tr>
                    <tr className="bg-slate-50"><td className="py-1.5 font-bold">Total</td><td className="text-right font-mono font-bold">100.0 %</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <h3 className="text-xs font-bold text-slate-900 mb-2">
                  Table 1.12 — Freeze/Thaw Stability (72 h at -15 °C)
                </h3>
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="py-1.5 font-semibold">60/40 EG/DEG (VOC control)</td><td className="text-right text-slate-600">Unchanged; fluid</td></tr>
                    <tr className="bg-red-50/70"><td className="py-1.5 font-semibold text-red-900">Pure PEG-400 alone</td><td className="text-right font-bold text-red-800">Frozen solid!</td></tr>
                    <tr className="bg-emerald-50/60"><td className="py-1.5 font-semibold text-emerald-900">Intermediate 23 (Urea+Glyc+PEG)</td><td className="text-right font-bold text-emerald-800">Fluid (slightly viscous)</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Key Takeaways */}
            {renderHighlights("valspar")}

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
              <div className="px-5 py-3 bg-slate-800 text-white text-sm font-bold">
                Tables 2.1–2.8 — 8 Universal Colorant Formulations (wt%)
              </div>
              <table className="w-full min-w-[660px] text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2 px-3">Colorant (Table)</th>
                    <th className="py-2 px-3">Pigment</th>
                    <th className="py-2 px-2 text-right">Int. 23A</th>
                    <th className="py-2 px-2 text-right">Water</th>
                    <th className="py-2 px-2 text-right">Surf. Pkg</th>
                    <th className="py-2 px-2 text-right bg-teal-50 text-teal-900">Extender %</th>
                    <th className="py-2 px-2 text-right">NaOH / Other</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {LORAMA_TABLE.map((r) => (
                    <tr key={r.colorant} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-semibold text-slate-900">
                        {r.colorant} <span className="text-slate-400 font-normal">(T{r.table})</span>
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px]">{r.pigment}</td>
                      <td className="py-2 px-2 text-right font-mono">{r.int23a.toFixed(1)}%</td>
                      <td className="py-2 px-2 text-right font-mono">{r.water.toFixed(1)}%</td>
                      <td className="py-2 px-2 text-right font-mono">{r.surfactantPkg.toFixed(1)}%</td>
                      <td className="py-2 px-2 text-right font-mono font-bold bg-teal-50/40 text-teal-900">
                        {r.extender.toFixed(1)}%
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-slate-500">
                        {(r.naoh + r.other).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* === GLIDDEN PATENT === */}
        {tab === "glidden" && (
          <div className="space-y-5">
            {renderHighlights("glidden")}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-teal-700 uppercase">
                  US 5,340,394 — The Glidden Company (1994)
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Zero-VOC Tinting Concentrates — Key Engineering Takeaways
                </h2>
              </div>
              <a
                href={encodeURI("/PDFs/pos pigment -2-patent (1).pdf")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0"
              >
                Open Glidden PDF <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 space-y-1.5">
                <div className="font-bold text-teal-900 text-sm">Extender Particle Size Rule (Col. 7)</div>
                <p className="text-slate-700">
                  Extender/filler pigments should <strong>never exceed 15 µm</strong> for paints, and{" "}
                  <strong>should not be substantially larger than 5 µm</strong> in concentrated POS
                  colorants — which is why your <strong>MICRON TALC 2 MICRON</strong> (D97 = 9.63 µm)
                  is strongly preferred over <strong>2050 N</strong> (D97 = 22.13 µm).
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                <div className="font-bold text-slate-900 text-sm">PVC &amp; Vehicle Rules</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  <li>Preferred PVC (Pigment Volume Concentration): <strong>20–45%</strong> (up to 70% max).</li>
                  <li>Low-MW glycol impurities (e.g., EG/DEG/TEG) should be <strong>&lt; 0.2 wt%</strong>.</li>
                  <li>Water typically <strong>10–30 wt%</strong>; PEG MW <strong>200–600</strong> (linear, not branched).</li>
                  <li>Shear-thinning rheology ideal for Cowles dissolvers &amp; vertical sand mills.</li>
                </ul>
              </div>
              <div className="md:col-span-2 bg-amber-50 border border-amber-200 rounded-lg p-4 text-slate-800">
                <strong>Important Update vs. Newer Patents:</strong> Glidden (1994) used{" "}
                <strong>alkyl polyglycosides (APG)</strong> as its non-ionic surfactant. Newer Akzo
                Nobel patents (2012/2015) warn to <strong>avoid APG</strong> because of poor
                stability, high viscosity, and yellow tint affecting whites/pastels. Stick with your{" "}
                <strong>DELTA-S 5225</strong> dispersant!
              </div>
            </div>
            </div>
          </div>
        )}

        {/* === EXTERNAL PATENT & INDUSTRY BENCHMARKS === */}
        {tab === "industry" && (
          <div className="space-y-5">
            <div className="bg-slate-900 text-white rounded-xl p-5">
              <div className="text-xs font-bold text-teal-300 uppercase">
                External Research · Patent WO2018189426A1 + BASF / Clariant / BYK / Evonik + COROB / FFM
              </div>
              <h2 className="text-lg font-bold mt-0.5">
                Modern Low-SVOC Patent, Supplier Dispersant Benchmarks &amp; POS Dispenser Rules
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
                <div className="font-bold text-slate-900 text-sm">
                  Patent WO2018189426A1 — Low-SVOC Universal Colorant (2018)
                </div>
                <p className="text-slate-600">
                  Solves <strong>Semi-Volatile Organic Compound (SVOC)</strong> limits (for strict EU Ecolabel / Blue Angel) where PEG 200/300/400 still has minor volatile fractions:
                </p>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  <li><strong>Water:</strong> 20–65% (w/w) · <strong>Pigments:</strong> 1.8–60% (w/w)</li>
                  <li><strong>Dispersing system:</strong> 2–30% (typically 3–15%)</li>
                  <li><strong>Polymeric OH-functional humectant:</strong> <strong>3–10% (w/w)</strong> with MW <strong>≥ 1200 g/mol</strong> (e.g., ~1500 g/mol polyether)</li>
                  <li><strong>Target:</strong> VOC <strong>≤ 5 g/L</strong> (often ≤ 0.5 g/L) &amp; SVOC <strong>≤ 0.5%</strong></li>
                </ul>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
                <div className="font-bold text-slate-900 text-sm">
                  POS Dispenser Machine Rules (COROB / Fast &amp; Fluid)
                </div>
                <ul className="list-disc pl-4 space-y-1.5 text-slate-700">
                  <li>
                    <strong>Piston / Bellows Pumps (e.g., COROB T-Series):</strong> If viscosity is too high, the intake stroke <strong>starves</strong>; if too low, minor slippage causes inaccurate shots.
                  </li>
                  <li>
                    <strong>Gear Pumps (COROB D-Series / FFM):</strong> Extreme viscosity shifts cause high motor torque and wear.
                  </li>
                  <li>
                    <strong>Stirring &amp; Recirculation:</strong> Canisters run scheduled paddle stirring + manifold recirculation — <strong>thixotropic (shear-thinning)</strong> Bentone WBS works hand-in-hand with these cycles.
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
              <div className="px-5 py-3 bg-teal-900 text-white text-sm font-bold">
                1. Delta Specialties Full Colorant Toolbox (Companion Additives to DELTA-S 5225)
              </div>
              <table className="w-full min-w-[680px] text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2 px-4">Delta Product</th>
                    <th className="py-2 px-3">Composition / Active</th>
                    <th className="py-2 px-3">Recommended Dosage</th>
                    <th className="py-2 px-3">Exact Role in Colorant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">DELTA-S® 5800</td>
                    <td className="py-2 px-3">Modified polyols (~90% active)</td>
                    <td className="py-2 px-3 font-mono font-semibold">3–10% of total paste</td>
                    <td className="py-2 px-3">Low-VOC glycol replacement humectant; stops drying, caking &amp; freezing.</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">DELTA-S® 5220</td>
                    <td className="py-2 px-3">Unsat. fatty acid + tert. amine (100%, APE-free)</td>
                    <td className="py-2 px-3 font-mono font-semibold">Mill-base or 0.5–1.5% in white base</td>
                    <td className="py-2 px-3">Drops viscosity of heavy iron oxide/TiO₂ slurries &amp; stops surfactant stripping.</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">DELTA-DC® 4075</td>
                    <td className="py-2 px-3">Block copolymer (~89–91%, VOC/APEO-free)</td>
                    <td className="py-2 px-3 font-mono font-semibold">Inorg: 1–5% · Org: 10–40% · Black: 30–60% (on pig)</td>
                    <td className="py-2 px-3">Universal organic &amp; carbon black pastes (no NaOH neutralization needed).</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">DELTA-DC® 4071</td>
                    <td className="py-2 px-3">Alkylol ammonium salt of high-MW acid</td>
                    <td className="py-2 px-3 font-mono font-semibold">Inorg: 0.5–2.0% · Org: 2.5–5.0% (as supplied)</td>
                    <td className="py-2 px-3">Reduces flooding, floating &amp; settling in alkyds; improves latex color acceptance.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Exact BYK & Elementis Published Starting Formulations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* BYK-190 */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-900 text-white">
                  <div className="text-xs font-bold">BYK — DISPERBYK-190 Starting Formula</div>
                  <div className="text-[10px] text-teal-300">Organic Yellow/Red (30% Pig · Binder-free)</div>
                </div>
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ["Organic Pigment (Yellow/Red)", "30.00%"],
                      ["DISPERBYK-190 (~40% active)", "22.50%"],
                      ["RHEOBYK-D 420 (Anti-settling)", "0.00–0.50%"],
                      ["BYK-024 (Defoamer)", "1.00%"],
                      ["Preservative", "0.10%"],
                      ["Demineralized Water", "46.40%"],
                      ["Total", "100.00%"],
                    ].map(([k, v]) => (
                      <tr key={k} className={k === "Total" ? "bg-teal-50 font-bold" : ""}>
                        <td className="py-1.5 px-3">{k}</td>
                        <td className="py-1.5 px-3 text-right font-mono">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-600">
                  Active/solid on pig: TiO₂ ~5% · Inorg 10–15% · Org 25–30% · Black 40–50%.
                </div>
              </div>

              {/* BYK-2012 */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-900 text-white">
                  <div className="text-xs font-bold">BYK — DISPERBYK-2012 (PY154 / PY83!)</div>
                  <div className="text-[10px] text-teal-300">Hostaperm Yellow H3G / Organic (35% Pig)</div>
                </div>
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ["Pigment (e.g. PY 154 / PY 83)", "35.00%"],
                      ["DISPERBYK-2012 (~30% solids on pig)", "26.30%"],
                      ["BYK-012 (Defoamer)", "1.00%"],
                      ["Preservative", "0.10%"],
                      ["Demineralized Water", "37.70%"],
                      ["Total", "100.00%"],
                    ].map(([k, v]) => (
                      <tr key={k} className={k === "Total" ? "bg-teal-50 font-bold" : ""}>
                        <td className="py-1.5 px-3">{k}</td>
                        <td className="py-1.5 px-3 text-right font-mono">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-600">
                  Solids on pig: TiO₂ ~3% · Yellow Oxide ~12% · PY154/PY83 ~30%. (For DISPERBYK-2010: grind strictly in water without co-solvents/amines!)
                </div>
              </div>

              {/* Elementis */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-900 text-white">
                  <div className="text-xs font-bold">Elementis — Universal Colorant Framework</div>
                  <div className="text-[10px] text-teal-300">Nuosperse + Bentone Zero-VOC Guide</div>
                </div>
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ["Pigment (Inorg / Org)", "30.0–60.0%"],
                      ["Nuosperse W-30 / W-39 (Dispersant)", "2.0–8.0%"],
                      ["Nuosperse 2000 / 2010 (Humectant)", "10.0–20.0%"],
                      ["Bentone / Rheolate (Anti-settling)", "0.5–3.0%"],
                      ["Dapro Defoamer / Biocide", "0.1–0.5%"],
                      ["DM Water / Substitute", "Balance to 100%"],
                    ].map(([k, v]) => (
                      <tr key={k}>
                        <td className="py-1.5 px-3">{k}</td>
                        <td className="py-1.5 px-3 text-right font-mono">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-600">
                  Tip: Use 15–20% Nuosperse 2000/2010 for open-time resistance; add Nuosperse FA 115 to prevent floating/flooding.
                </div>
              </div>
            </div>

            {/* Evonik + BASF + Clariant Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
              <div className="px-5 py-3 bg-slate-800 text-white text-sm font-bold">
                Evonik, BASF &amp; Clariant — Exact Dispersant Dosages &amp; Formulation Tips
              </div>
              <table className="w-full min-w-[720px] text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2 px-4">Supplier &amp; Additive</th>
                    <th className="py-2 px-3">Chemistry / Active</th>
                    <th className="py-2 px-3">Recommended Dosage (on Pigment wt)</th>
                    <th className="py-2 px-3">Formulation Tip / Best Use</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">Evonik TEGO® Dispers 750 W / 755 W</td>
                    <td className="py-2 px-3">Universal / waterborne (~40% active)</td>
                    <td className="py-2 px-3 font-mono">Inorg/Fillers: 5–30% · Org: 20–70% · Black: 40–150%</td>
                    <td className="py-2 px-3">As supplied on pig; add 0.2–3% amine for acidic carbon black; AEROSIL® for inorg settling.</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">Evonik TEGO® Dispers 757 W</td>
                    <td className="py-2 px-3">High-perf. waterborne (~40% active)</td>
                    <td className="py-2 px-3 font-mono">Inorg: 5–20% · Org: 10–30% · Black: 20–120%</td>
                    <td className="py-2 px-3">As supplied on pig; co-grind option 0.5–2.0% on total formula.</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">BASF Dispex® Ultra CX 4452</td>
                    <td className="py-2 px-3">Anionic copolymer (&lt;0.1% VOC)</td>
                    <td className="py-2 px-3 font-mono">TiO₂: 0.5–2.5% · Inorg: 5–10% · Transp. Oxide: 15–25%</td>
                    <td className="py-2 px-3">Active/solid on pigment; zero-VOC universal pastes.</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">Clariant Dispersogen® LFH</td>
                    <td className="py-2 px-3">Tristyrylphenol phosphate ester (~96%)</td>
                    <td className="py-2 px-3 font-mono">Inorg/Fillers: 1–6% · Organics/Black: 4–20%</td>
                    <td className="py-2 px-3">Used directly in Akzo Nobel US20150291821A1.</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">Clariant Dispersogen® Flex 100</td>
                    <td className="py-2 px-3">Single-additive universal dispersant</td>
                    <td className="py-2 px-3 font-mono">Inorg: 4–6% · Org: 4–8% · Carbon Black: 6–8%</td>
                    <td className="py-2 px-3">Simple universal low-VOC grinds.</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-4 font-bold text-slate-900">Clariant Dispersogen® NSP 80</td>
                    <td className="py-2 px-3">Star-shaped block copolymer</td>
                    <td className="py-2 px-3 font-mono">High-surface organics &amp; carbon black</td>
                    <td className="py-2 px-3">Tough organics (PY83, PY154, PBk7).</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
