"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AppNavbar from "./AppNavbar";
import { GLOSSARY_TERMS, TROUBLESHOOTING_ITEMS } from "@/lib/labReferenceData";
import {
  AlertTriangle,
  Calculator,
  HelpCircle,
  Layers,
  Search,
  Wrench,
} from "lucide-react";

type GuideTab = "troubleshooting" | "glossary" | "correction";

export default function LabGuideView() {
  const [tab, setTab] = useState<GuideTab>("troubleshooting");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get("tab");
      if (t === "troubleshooting" || t === "glossary" || t === "correction") {
        setTab(t);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const names: Record<GuideTab, string> = {
      troubleshooting: "Troubleshooting",
      correction: "Mid-Batch Fix",
      glossary: "Glossary",
    };
    document.title = `Lab Guide · ${names[tab]}`;
  }, [tab]);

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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="lab-guide"
        subtitle="Troubleshooting · Newbie Glossary · Mid-Batch Correction"
        onLabGuideTabSelect={(t) => {
          setTab(t);
          if (typeof window !== "undefined") {
            window.history.replaceState(null, "", `/lab-guide?tab=${t}`);
          }
        }}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Focused Sub-Section Switcher inside Page Content */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "troubleshooting" as GuideTab, label: "Troubleshooting & Fixes", icon: Wrench },
              { id: "correction" as GuideTab, label: "Mid-Batch DELTA-S Fix", icon: Calculator },
              { id: "glossary" as GuideTab, label: "Newbie Lab Glossary", icon: HelpCircle },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setTab(t.id);
                    if (typeof window !== "undefined") {
                      window.history.replaceState(null, "", `/lab-guide?tab=${t.id}`);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    tab === t.id
                      ? "bg-teal-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
          <Link
            href="/two-base"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 px-3 py-1.5 rounded-lg transition"
          >
            <Layers className="w-3.5 h-3.5" />
            Own Two-Base System (Main Page) →
          </Link>
        </div>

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
