"use client";

import { useMemo, useState } from "react";
import AppNavbar from "./AppNavbar";
import {
  BUYER_RFQ_CHECKLIST,
  INDIAN_MANUFACTURERS,
  NON_IONIC_AGENTS,
  PigmentFit,
  QUICK_BUY_PICKS,
  VOC_TIER_META,
  VocTier,
} from "@/lib/nonIonicAgentsData";
import {
  CheckCircle2,
  Droplets,
  Factory,
  Filter,
  Search,
  ShieldAlert,
  ShoppingCart,
} from "lucide-react";

export default function NonIonicAgentsView() {
  const [tierFilter, setTierFilter] = useState<"ALL" | VocTier>("ALL");
  const [fitFilter, setFitFilter] = useState<"ALL" | PigmentFit>("ALL");
  const [query, setQuery] = useState("");

  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NON_IONIC_AGENTS.filter((a) => {
      if (tierFilter !== "ALL" && a.tier !== tierFilter) return false;
      if (fitFilter !== "ALL" && a.pigmentFit !== fitFilter) return false;
      if (!q) return true;
      return (
        a.grade.toLowerCase().includes(q) ||
        a.supplier.toLowerCase().includes(q) ||
        a.chemicalClass.toLowerCase().includes(q) ||
        a.pigmentTargets.toLowerCase().includes(q) ||
        a.roleAndBenefits.toLowerCase().includes(q) ||
        a.indiaAccess.toLowerCase().includes(q)
      );
    });
  }, [tierFilter, fitFilter, query]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="non-ionic"
        subtitle="Non-Ionic Wetting Agents — India Buyer & VOC/APEO-Free Guide"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-700 flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">
              Non-Ionic Wetting Agents — India Buyer &amp; VOC Guide (Optional Co-Wetter)
            </h1>
            <p className="text-xs text-slate-700">
              Only purchase if needed alongside DELTA-S® 5225 — keep total combined surfactant ≤ 13 wt% of colorant.
            </p>
          </div>
        </div>
        {/* 1. Quick-Pick Purchasing Cards */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-slate-900 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <ShoppingCart className="w-4 h-4 text-teal-300" />
              1. Quick-Buy Shortlist (What to Sample &amp; Purchase First in India)
            </div>
            <span className="text-[11px] text-teal-300 font-medium">
              Benchmark: DELTA-S 5225 (&lt; 750 ppm VOC, APEO-Free)
            </span>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {QUICK_BUY_PICKS.map((card) => (
              <div
                key={card.title}
                className="border border-emerald-200 bg-emerald-50/40 rounded-lg p-3.5 text-xs space-y-2"
              >
                <div className="font-bold text-slate-900">{card.title}</div>
                <div className="font-mono text-[11px] font-bold text-teal-900 bg-white border border-emerald-200 rounded px-2.5 py-1.5">
                  {card.pick}
                </div>
                <div className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                  {card.tier}
                </div>
                <p className="text-[11px] text-slate-700">
                  <strong>Best for:</strong> {card.useFor}
                </p>
                <p className="text-[11px] text-slate-600">
                  <strong>Dosage:</strong> {card.dosage}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. VOC & APEO Tier Legend */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(["TIER_A", "TIER_B", "TIER_C"] as VocTier[]).map((t) => {
            const meta = VOC_TIER_META[t];
            return (
              <div
                key={t}
                className="bg-white border border-slate-200 rounded-xl p-3.5 text-xs space-y-1.5 shadow-sm"
              >
                <span
                  className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.badge}`}
                >
                  {meta.title}
                </span>
                <p className="text-[11px] text-slate-600 leading-relaxed">{meta.subtitle}</p>
              </div>
            );
          })}
        </section>

        {/* 3. Filterable Master Table */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-slate-800 text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Filter className="w-4 h-4 text-teal-300" />
              2. Complete Grade-by-Grade Buying &amp; VOC Comparison ({filteredAgents.length} / {NON_IONIC_AGENTS.length})
            </div>

            <div className="w-full lg:w-auto flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 text-xs">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search product, supplier, pigment..."
                  className="w-full sm:w-52 bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-400 outline-none focus:border-teal-400"
                />
              </div>

              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value as "ALL" | VocTier)}
                className="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              >
                <option value="ALL">All VOC Tiers</option>
                <option value="TIER_A">Tier A — VOC-Free &amp; APEO-Free</option>
                <option value="TIER_B">Tier B — APEO-Free (Check EPA 24)</option>
                <option value="TIER_C">Tier C — Avoid (VOC / APEO)</option>
              </select>

              <select
                value={fitFilter}
                onChange={(e) => setFitFilter(e.target.value as "ALL" | PigmentFit)}
                className="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              >
                <option value="ALL">All Pigments</option>
                <option value="ORGANIC">Organics &amp; Carbon Black</option>
                <option value="INORGANIC">Inorganics &amp; Talc</option>
                <option value="UNIVERSAL">Universal (All Pigments)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2.5 px-4 font-semibold w-[19%]">Product &amp; Supplier</th>
                  <th className="py-2.5 px-3 font-semibold w-[15%]">VOC &amp; APEO Grade</th>
                  <th className="py-2.5 px-3 font-semibold w-[19%]">Chemistry &amp; Form</th>
                  <th className="py-2.5 px-3 font-semibold w-[17%]">Best Pigments &amp; Dosage</th>
                  <th className="py-2.5 px-3 font-semibold w-[30%]">Role &amp; Buyer Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {filteredAgents.map((a) => {
                  const meta = VOC_TIER_META[a.tier];
                  return (
                    <tr key={a.id} className={meta.rowTint}>
                      <td className="py-2.5 px-4">
                        <div className="font-bold text-slate-900">{a.grade}</div>
                        <div className="text-[11px] font-semibold text-teal-800 mt-0.5">
                          {a.supplier}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{a.indiaAccess}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.badge}`}
                        >
                          {a.tierLabel}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        <div className="font-medium text-slate-900">{a.chemicalClass}</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{a.formAndActive}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        <div className="font-medium text-slate-900">{a.pigmentTargets}</div>
                        <div className="text-[11px] font-mono text-teal-800 mt-0.5">
                          {a.typicalDosage}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 space-y-1">
                        <div>{a.roleAndBenefits}</div>
                        <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                          <strong>Check:</strong> {a.cautionOrBuyCheck}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredAgents.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No matching wetting agents. Clear filters or search term.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Domestic Indian Manufacturers + Buyer RFQ Checklist */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-slate-900 text-white flex items-center gap-2 text-sm font-bold">
              <Factory className="w-4 h-4 text-teal-300" />
              3. Indian Surfactant Manufacturers (Direct Domestic Sourcing)
            </div>
            <div className="divide-y divide-slate-100">
              {INDIAN_MANUFACTURERS.map((m) => (
                <div key={m.name} className="p-3.5 text-xs flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{m.name}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {m.location}
                      </span>
                    </div>
                    <div className="text-teal-800 font-medium">{m.keyChemistries}</div>
                    <div className="text-[11px] text-slate-600">{m.buyerNote}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-amber-50/70 border border-amber-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-amber-900 text-white flex items-center gap-2 text-sm font-bold">
              <ShieldAlert className="w-4 h-4 text-amber-200" />
              4. Mandatory Buyer RFQ Checklist (Before Placing an Order)
            </div>
            <div className="p-4 space-y-2.5 text-xs">
              {BUYER_RFQ_CHECKLIST.map((item) => (
                <div
                  key={item.check}
                  className="bg-white border border-amber-200 rounded-lg p-3 flex gap-2.5 items-start"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900">{item.check}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{item.why}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
