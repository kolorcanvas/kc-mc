"use client";

import { useState } from "react";
import Link from "next/link";
import { GLOSSARY_TERMS, TROUBLESHOOTING_ITEMS } from "@/lib/labReferenceData";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calculator,
  ExternalLink,
  FolderOpen,
  HelpCircle,
  Layers,
  Search,
  Wrench,
} from "lucide-react";

type GuideTab = "troubleshooting" | "glossary" | "twobase" | "correction";

export default function LabGuideView() {
  const [tab, setTab] = useState<GuideTab>("troubleshooting");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  // #5 Your Own Two-Base Calculator (DELTA-S 5225 + Talc 2 µm + Bentone WBS)
  const [twoBaseBatchG, setTwoBaseBatchG] = useState<number>(1000);
  const [strongBasePct, setStrongBasePct] = useState<number>(50);
  const [extBasePct, setExtBasePct] = useState<number>(35);
  const [extraPegPct, setExtraPegPct] = useState<number>(10);
  const [extraPpgPct, setExtraPpgPct] = useState<number>(5);
  const letdownWaterPct = Number((100 - strongBasePct - extBasePct - extraPegPct - extraPpgPct).toFixed(2));

  // #7 Mid-Batch Correction Helper
  const [curBatchG, setCurBatchG] = useState<number>(1000);
  const [curDsPct, setCurDsPct] = useState<number>(4.5);
  const [addDsG, setAddDsG] = useState<number>(10);
  const [addWaterG, setAddWaterG] = useState<number>(0);
  const addNaohG = Number((addDsG * 0.15).toFixed(2));
  const curDsG = (curBatchG * curDsPct) / 100;
  const newTotalG = curBatchG + addDsG + addNaohG + addWaterG;
  const newDsPct = newTotalG > 0 ? ((curDsG + addDsG) / newTotalG) * 100 : 0;

  const filteredTroubleshooting = TROUBLESHOOTING_ITEMS.filter((item) => {
    const matchCat = categoryFilter === "ALL" || item.category === categoryFilter;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      item.symptom.toLowerCase().includes(q) ||
      item.likelyCauses.some((c) => c.toLowerCase().includes(q)) ||
      item.exactFixes.some((f) => f.toLowerCase().includes(q));
    return matchCat && matchQ;
  });

  const filteredGlossary = GLOSSARY_TERMS.filter((g) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      g.term.toLowerCase().includes(q) ||
      g.plainMeaning.toLowerCase().includes(q) ||
      g.whyItMatters.toLowerCase().includes(q)
    );
  });

  const gVal = (pct: number) => ((pct / 100) * twoBaseBatchG).toFixed(twoBaseBatchG >= 1000 ? 1 : 2);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-20 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Formulator Studio
            </Link>
            <div>
              <h1 className="text-base font-bold leading-tight">Lab Guide &amp; Helpers</h1>
              <p className="text-[11px] text-slate-300">
                Troubleshooting · Newbie Glossary · Own Two-Base Calculator · Mid-Batch Correction
              </p>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-1 bg-slate-800 p-1 rounded-lg">
            {[
              { id: "troubleshooting" as GuideTab, label: "Troubleshooting", icon: Wrench },
              { id: "glossary" as GuideTab, label: "Glossary", icon: HelpCircle },
              { id: "twobase" as GuideTab, label: "Own Two-Base", icon: Layers },
              { id: "correction" as GuideTab, label: "Mid-Batch Fix", icon: Calculator },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    tab === t.id
                      ? "bg-teal-600 text-white shadow"
                      : "text-slate-300 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
            <Link
              href="/patent-book"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-teal-300 hover:text-white hover:bg-teal-700/60"
            >
              <BookOpen className="w-3.5 h-3.5" /> Patent Book
            </Link>
            <Link
              href="/pdfs"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-sky-300 hover:text-white hover:bg-sky-700/60"
            >
              <FolderOpen className="w-3.5 h-3.5" /> PDFs
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* === #1 TROUBLESHOOTING === */}
        {tab === "troubleshooting" && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search symptom (e.g., foam, thick, stalactite, settling, blister)..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["ALL", "Grinding", "Nozzle & Dispensing", "Stability", "Paint Film"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                      categoryFilter === cat
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTroubleshooting.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                >
                  <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between gap-2">
                    <div className="text-xs font-bold leading-snug">{item.symptom}</div>
                    <span className="text-[10px] font-bold bg-teal-600/80 px-2 py-0.5 rounded shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-4 space-y-3 text-xs flex-1">
                    <div>
                      <div className="font-bold text-amber-900 mb-1">Likely Causes</div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {item.likelyCauses.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-2 border-t border-slate-100">
                      <div className="font-bold text-emerald-900 mb-1">Exact Fix</div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-800">
                        {item.exactFixes.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === #4 GLOSSARY === */}
        {tab === "glossary" && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search terms (e.g., Hegman, KU, OA, BET, DBP, SG, Thixotropy, Blocking)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredGlossary.map((g) => (
                <div
                  key={g.term}
                  className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-1.5 text-xs"
                >
                  <div className="font-bold text-slate-900 text-sm">{g.term}</div>
                  <p className="text-slate-700">{g.plainMeaning}</p>
                  <div className="pt-1.5 border-t border-slate-100 text-teal-800">
                    <strong>Why it matters:</strong> {g.whyItMatters}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === #5 YOUR OWN TWO-BASE CALCULATOR === */}
        {tab === "twobase" && (
          <div className="space-y-5">
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
              <h2 className="text-base font-bold text-slate-900">
                Your Own Two-Base System (DELTA-S 5225 + Talc 2 µm + Bentone WBS)
              </h2>
              <p className="text-xs text-slate-700 mt-1">
                Make <strong>one master drum of Extender Base</strong> using your own raw materials,
                and keep filler-free <strong>Strong Bases</strong> for each pigment. Blend them to
                hit target tinting strength and 60–80 KU viscosity in minutes!
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Master Extender Base Recipe */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 text-white text-xs font-bold">
                  Template: Universal Extender Base (100 g / 100%)
                </div>
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ["DM Water", "63.85 %", "90% pre-mix + 10% flush"],
                      ["PEG 400", "4.00 %", "Humectant"],
                      ["PPG 725", "8.00 %", "Anti-stalactite co-humectant"],
                      ["DELTA-FC 1590 Defoamer", "0.20 %", "Anti-foam"],
                      ["Bentone WBS (smectite clay)", "2.50 %", "Anti-settling / body"],
                      ["Talc 2 µm (FDTALP30009)", "20.00 %", "Fine extender (<10 µm)"],
                      ["DELTA-S 5225", "1.00 %", "Wets talc + bentonite"],
                      ["25% NaOH solution", "0.15 %", "Neutralize DELTA-S (1.5:10)"],
                      ["Biocide / Preservative", "0.30 %", "Post-grind"],
                    ].map(([n, pct, note]) => (
                      <tr key={n}>
                        <td className="py-1.5 px-4 font-semibold text-slate-900">{n}</td>
                        <td className="py-1.5 px-2 text-right font-mono font-bold text-teal-800">{pct}</td>
                        <td className="py-1.5 px-4 text-slate-500 text-[11px]">{note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600">
                  Milling: Hydrate Bentone WBS in water → add DELTA-S + NaOH until clear → add Talc 2 µm → HSD 1000 rpm, 15 min (&lt; 50 °C), Hegman <strong>&lt; 10 µm</strong>.
                </div>
              </div>

              {/* Blend / Let-Down Calculator */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-teal-900 text-white text-xs font-bold">
                  Live Let-Down Blend Calculator
                </div>
                <div className="p-4 space-y-3 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Batch Size (g)</label>
                      <input type="number" value={twoBaseBatchG} onChange={(e) => setTwoBaseBatchG(Math.max(10, Number(e.target.value) || 100))} className="w-full border border-slate-300 rounded px-2 py-1 font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Strong Base %</label>
                      <input type="number" value={strongBasePct} onChange={(e) => setStrongBasePct(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded px-2 py-1 font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Extender Base %</label>
                      <input type="number" value={extBasePct} onChange={(e) => setExtBasePct(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded px-2 py-1 font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Extra PEG 400 %</label>
                      <input type="number" value={extraPegPct} onChange={(e) => setExtraPegPct(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded px-2 py-1 font-mono" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Extra PPG 725 %</label>
                      <input type="number" value={extraPpgPct} onChange={(e) => setExtraPpgPct(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded px-2 py-1 font-mono" />
                    </div>
                  </div>

                  <table className="w-full border border-slate-200 rounded-lg overflow-hidden">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="py-1.5 px-3 text-left">Component</th>
                        <th className="py-1.5 px-3 text-right">wt %</th>
                        <th className="py-1.5 px-3 text-right">Grams</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      <tr><td className="py-1.5 px-3 font-sans font-semibold">Pigment Strong Base</td><td className="py-1.5 px-3 text-right">{strongBasePct.toFixed(1)}%</td><td className="py-1.5 px-3 text-right font-bold">{gVal(strongBasePct)} g</td></tr>
                      <tr><td className="py-1.5 px-3 font-sans font-semibold">Your Extender Base</td><td className="py-1.5 px-3 text-right">{extBasePct.toFixed(1)}%</td><td className="py-1.5 px-3 text-right font-bold">{gVal(extBasePct)} g</td></tr>
                      <tr><td className="py-1.5 px-3 font-sans">Extra PEG 400</td><td className="py-1.5 px-3 text-right">{extraPegPct.toFixed(1)}%</td><td className="py-1.5 px-3 text-right">{gVal(extraPegPct)} g</td></tr>
                      <tr><td className="py-1.5 px-3 font-sans">Extra PPG 725</td><td className="py-1.5 px-3 text-right">{extraPpgPct.toFixed(1)}%</td><td className="py-1.5 px-3 text-right">{gVal(extraPpgPct)} g</td></tr>
                      <tr className={letdownWaterPct < 0 ? "bg-red-50 text-red-900" : "bg-sky-50"}>
                        <td className="py-1.5 px-3 font-sans font-bold">DM Water (auto)</td>
                        <td className="py-1.5 px-3 text-right font-bold">{letdownWaterPct.toFixed(2)}%</td>
                        <td className="py-1.5 px-3 text-right font-bold">{gVal(letdownWaterPct)} g</td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="text-[11px] text-slate-500">
                    Hint: Typical blend for organics/blacks = <strong>30–50% Strong Base + 40–60% Extender Base</strong>; for iron oxides = <strong>65–85% Strong Base + 0–25% Extender Base</strong>.
                  </div>
                </div>
              </div>
            </div>

            {/* Patent Reference Extender Bases (With PPG, Without PPG & Valspar Talc Paste) */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold">
                  Patent Reference Extender Base Formulations (With PPG, Without PPG &amp; Valspar Talc Paste)
                </div>
                <span className="text-[11px] text-teal-300">
                  Compare these directly against your own Extender Base above
                </span>
              </div>
              <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                {/* Akzo Ex. 1 (With PPG) */}
                <div className="border border-emerald-200 rounded-lg overflow-hidden bg-white">
                  <div className="px-3.5 py-2 bg-emerald-50 border-b border-emerald-200 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-emerald-950">
                        Akzo Nobel Ex. 1 — WITH PPG 725
                      </div>
                      <a
                        href={encodeURI("/PDFs/US20150291821A1 (1).pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-700 underline"
                      >
                        US20150291821A1 (Table 1) <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                      wt%
                    </span>
                  </div>
                  <table className="w-full text-[11px]">
                    <tbody className="divide-y divide-slate-100">
                      {[
                        ["ASP 602 (Kaolin Extender)", "20.10"],
                        ["Attagel 50 (Rheology Clay)", "6.73"],
                        ["PPG 725 (Humectant / Anti-stalactite)", "10.20"],
                        ["PEG 400 (Humectant)", "3.41"],
                        ["Bermodol 2532 (Non-ionic Surf.)", "1.08"],
                        ["Bermodol 2543 (Non-ionic Surf.)", "1.53"],
                        ["Dispersogen LFH (Anionic Wetting)", "0.791"],
                        ["DEE FO PI-35 (Defoamer)", "0.055"],
                        ["Biocides (Dowicil+Kathon+Proxel+PW40)", "0.622"],
                        ["Water (Carrier)", "55.50"],
                      ].map(([n, v]) => (
                        <tr key={n} className="hover:bg-slate-50">
                          <td className="py-1 px-3 text-slate-800">{n}</td>
                          <td className="py-1 px-3 text-right font-mono font-semibold">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="px-3 py-1.5 bg-emerald-50/60 border-t border-emerald-100 text-[10px] text-emerald-900">
                    Gives <strong>4–5 / 5</strong> open-nozzle rating (no stalactites).
                  </div>
                </div>

                {/* Akzo Comp. Ex. A (No PPG) */}
                <div className="border border-red-200 rounded-lg overflow-hidden bg-white">
                  <div className="px-3.5 py-2 bg-red-50 border-b border-red-200 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-red-950">
                        Akzo Nobel Comp. Ex. A — NO PPG
                      </div>
                      <a
                        href={encodeURI("/PDFs/US20150291821A1 (1).pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-700 underline"
                      >
                        US20150291821A1 (Table 1) <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                    <span className="text-[10px] font-bold bg-red-100 text-red-800 px-1.5 py-0.5 rounded">
                      wt%
                    </span>
                  </div>
                  <table className="w-full text-[11px]">
                    <tbody className="divide-y divide-slate-100">
                      {[
                        ["ASP 602 (Kaolin Extender)", "22.10"],
                        ["Attagel 50 (Rheology Clay)", "7.40"],
                        ["PPG 725 (Humectant)", "0.00"],
                        ["PEG 400 (Humectant)", "0.79"],
                        ["Bermodol 2532 (Non-ionic Surf.)", "1.19"],
                        ["Bermodol 2543 (Non-ionic Surf.)", "1.68"],
                        ["Dispersogen LFH (Anionic Wetting)", "0.87"],
                        ["DEE FO PI-35 (Defoamer)", "0.06"],
                        ["Biocides (Dowicil+Kathon+Proxel+PW40)", "0.64"],
                        ["Water (Carrier)", "65.30"],
                      ].map(([n, v]) => (
                        <tr key={n} className="hover:bg-slate-50">
                          <td className="py-1 px-3 text-slate-800">{n}</td>
                          <td className="py-1 px-3 text-right font-mono font-semibold">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="px-3 py-1.5 bg-red-50/70 border-t border-red-100 text-[10px] text-red-900">
                    Control: used with extra PEG 400 in Ex. B → <strong>0–1 / 5</strong> (stalactites).
                  </div>
                </div>

                {/* Valspar Talc Extender Pastes */}
                <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                  <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Valspar Talc Extender Paste (Ref.)
                      </div>
                      <a
                        href={encodeURI("/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-700 underline"
                      >
                        US 8,822,580 B2 (p. 12) <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                    <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                      wt% (conv.)
                    </span>
                  </div>
                  <table className="w-full text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <th className="py-1 px-3 text-left">Ingredient</th>
                        <th className="py-1 px-2 text-right">Orig</th>
                        <th className="py-1 px-3 text-right text-teal-800">Reform.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        ["Talc (Extender)", "57.2", "60.5"],
                        ["PEG 300 (Humectant)", "4.2", "4.0"],
                        ["Lutensol XP-50 (Non-ionic)", "2.2", "0.0"],
                        ["Rhodasurf BC-630 (Non-ionic)", "0.0", "1.9"],
                        ["Soy Lecithin (Co-surfactant)", "2.0", "1.9"],
                        ["Water + Biocide (balance)", "34.4", "31.7"],
                      ].map(([n, o, r]) => (
                        <tr key={n} className="hover:bg-slate-50">
                          <td className="py-1 px-3 text-slate-800">{n}</td>
                          <td className="py-1 px-2 text-right font-mono text-slate-500">{o}</td>
                          <td className="py-1 px-3 text-right font-mono font-bold text-teal-900">{r}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="px-3 py-1.5 bg-amber-50/70 border-t border-amber-100 text-[10px] text-slate-700">
                    Valspar replaced VOC-containing Lutensol XP-50 with VOC-free Rhodasurf BC-630 (values converted to wt%).
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* === #7 MID-BATCH CORRECTION HELPER === */}
        {tab === "correction" && (
          <div className="max-w-2xl bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-slate-900 text-white text-sm font-bold flex items-center gap-2">
              <Calculator className="w-4 h-4 text-teal-300" />
              Mid-Batch Correction Helper (Adding Extra DELTA-S 5225)
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600">
                Paste got too thick while grinding? Enter how much extra <strong>DELTA-S 5225</strong>{" "}
                you want to add — this calculates the exact <strong>25% NaOH</strong> needed to keep it
                neutralized (1.5:10) and checks that total dispersant stays <strong>≤ 13 wt%</strong>.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Current Batch (g)</label>
                  <input type="number" value={curBatchG} onChange={(e) => setCurBatchG(Math.max(1, Number(e.target.value) || 100))} className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Current DELTA-S %</label>
                  <input type="number" step={0.1} value={curDsPct} onChange={(e) => setCurDsPct(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Add DELTA-S (g)</label>
                  <input type="number" step={0.5} value={addDsG} onChange={(e) => setAddDsG(Math.max(0, Number(e.target.value) || 0))} className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Add Water (g)</label>
                  <input type="number" step={1} value={addWaterG} onChange={(e) => setAddWaterG(Math.max(0, Number(e.target.value) || 0))} className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-teal-50 border border-teal-200 rounded-lg p-3">
                  <div className="text-[10px] font-bold text-teal-800 uppercase">Also Add 25% NaOH</div>
                  <div className="text-xl font-mono font-bold text-slate-900 mt-0.5">{addNaohG} g</div>
                  <div className="text-[10px] text-slate-600">Mix with NaOH until clear first!</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="text-[10px] font-bold text-slate-600 uppercase">New Batch Weight</div>
                  <div className="text-xl font-mono font-bold text-slate-900 mt-0.5">{newTotalG.toFixed(1)} g</div>
                  <div className="text-[10px] text-slate-600">After adding DS + NaOH + Water</div>
                </div>
                <div className={`border rounded-lg p-3 ${newDsPct > 13 ? "bg-red-50 border-red-300" : "bg-emerald-50 border-emerald-200"}`}>
                  <div className="text-[10px] font-bold uppercase text-slate-700">New Total DELTA-S %</div>
                  <div className="text-xl font-mono font-bold text-slate-900 mt-0.5">{newDsPct.toFixed(2)}%</div>
                  <div className={`text-[10px] font-semibold ${newDsPct > 13 ? "text-red-800" : "text-emerald-800"}`}>
                    {newDsPct > 13 ? "FAIL: Exceeds 13% cap!" : "SAFE (≤ 13% max)"}
                  </div>
                </div>
              </div>

              {newDsPct > 13 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2 text-red-900">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Exceeding <strong>13 wt% DELTA-S 5225</strong> ruins paint water resistance. Instead of adding more dispersant, lower pigment loading or check pH/temperature.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
