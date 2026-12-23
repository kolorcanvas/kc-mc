"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lightbulb,
} from "lucide-react";
import {
  VISCOSITY_DOC_GUIDES,
  type ViscosityDocTabId,
} from "@/lib/viscosityDocsData";
import AppNavbar from "./AppNavbar";
import HumectantGuidePanel from "./HumectantGuidePanel";
import SettlementGuidePanel from "./SettlementGuidePanel";
import SurfactantTitrationPanel from "./SurfactantTitrationPanel";

const TAB_ORDER: ViscosityDocTabId[] = [
  "akzo",
  "valspar",
  "sherwin",
  "rohm",
  "glidden",
  "corob",
  "santint",
  "viscoqc",
];

const BADGE_STYLES: Record<
  "emerald" | "amber" | "sky" | "indigo",
  string
> = {
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  sky: "bg-sky-50 text-sky-800 border-sky-200",
  indigo: "bg-indigo-50 text-indigo-800 border-indigo-200",
};

function isValidTab(value: string | null): value is ViscosityDocTabId {
  return Boolean(value && value in VISCOSITY_DOC_GUIDES);
}

export default function ViscosityDocsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState<ViscosityDocTabId>(() =>
    isValidTab(tabParam) ? tabParam : "akzo"
  );

  useEffect(() => {
    if (isValidTab(tabParam) && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [tabParam, activeTab]);

  const guide = VISCOSITY_DOC_GUIDES[activeTab];

  useEffect(() => {
    document.title = `${guide.shortLabel} · Viscosity & Dispenser Study Guide`;
  }, [guide.shortLabel]);

  const handleSelectTab = (id: ViscosityDocTabId) => {
    setActiveTab(id);
    router.replace(`/viscosity-docs?tab=${id}`, { scroll: false });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppNavbar activeSection="viscosity-docs" />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Top Tab Switcher + Back Link */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {TAB_ORDER.map((id) => {
            const item = VISCOSITY_DOC_GUIDES[id];
            const isActive = id === activeTab;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTab(id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-teal-700 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <Link
          href="/viscosity-guide#vis-part-3"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:self-auto"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Part 3 Viscosity Guide
        </Link>
      </div>

      {/* Header & PDF Buttons Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-4xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
              {guide.eyebrow}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {guide.title}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              {guide.subtitle}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {guide.badges.map((badge, idx) => (
                <span
                  key={idx}
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    BADGE_STYLES[badge.tone]
                  }`}
                >
                  {badge.text}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Direct Clickable PDF Library for This Source */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            <FileText className="h-3.5 w-3.5 text-teal-700" />
            Source PDFs Included in This Study Guide ({guide.pdfs.length})
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {guide.pdfs.map((pdf, idx) => (
              <a
                key={idx}
                href={pdf.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-teal-400 hover:bg-teal-50/40"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 group-hover:text-teal-800 break-words">
                    {pdf.label}
                  </p>
                  {pdf.note && (
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                      {pdf.note}
                    </p>
                  )}
                </div>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-teal-700" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Optional Section: Key Patent Terms Explained in Plain Language */}
      {guide.keyTerms && guide.keyTerms.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-950 px-5 py-3.5 text-white">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-teal-300" />
              <h2 className="text-sm font-bold tracking-wide sm:text-base">
                Important Terms &amp; Abbreviations in This PDF (Plain-English Meaning)
              </h2>
            </div>
            <span className="text-[11px] font-medium text-indigo-200">
              Read these before diving into the tables below
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
            {guide.keyTerms.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/75 p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-950 sm:text-sm">
                    {item.term}
                  </span>
                  {item.fullName && (
                    <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-900">
                      {item.fullName}
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-slate-700">
                  <strong>Plain meaning:</strong> {item.plainMeaning}
                </p>
                <p className="rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-xs leading-relaxed text-teal-950">
                  <strong>Why it matters for your shop:</strong> {item.whyItMatters}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optional Section: Translation to User's Exact ViscoQC 300 (RH3/RH4 + 200 mL Cup) */}
      {guide.viscoqcTranslation && (
        <div className="overflow-hidden rounded-2xl border-2 border-teal-300 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-teal-800 px-5 py-3.5 text-white">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-200" />
              <h2 className="text-sm font-bold tracking-wide sm:text-base">
                {guide.viscoqcTranslation.title}
              </h2>
            </div>
            <span className="rounded bg-teal-950/60 px-2.5 py-0.5 text-[11px] font-mono text-teal-100">
              RH3 (SMC 10) · RH4 (SMC 20) · 200 mL Cup (70 mm)
            </span>
          </div>

          <div className="p-5 space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs leading-relaxed text-teal-950 space-y-2">
              <div>
                <strong>Your Lab Bench Setup:</strong>{" "}
                {guide.viscoqcTranslation.cupAndSpindleNote}
              </div>
              <div className="rounded-lg border border-sky-200 bg-white/90 px-3 py-2 text-[11px] text-slate-800 space-y-1.5">
                <div>
                  <strong className="text-sky-950">
                    What do &ldquo;SMC 10&rdquo; &amp; &ldquo;SMC 20&rdquo; mean? (Anton Paar ViscoQC 300-R Spec — NOT a patent term):
                  </strong>{" "}
                  <strong>SMC = Spindle Multiplier Constant</strong> stored inside each{" "}
                  <span className="font-mono">Toolmaster™</span> spindle collar:{" "}
                  <span className="font-mono font-bold text-slate-900">RH2 = SMC 4.0</span> ·{" "}
                  <span className="font-mono font-bold text-teal-900">RH3 = SMC 10.0</span> ·{" "}
                  <span className="font-mono font-bold text-indigo-900">RH4 = SMC 20.0</span> ·{" "}
                  <span className="font-mono font-bold text-slate-900">RH5 = SMC 40.0</span>. Your ViscoQC calculates{" "}
                  <span className="font-mono font-semibold">Vis. mPa·s = Torque % &times; SMC &times; 100 &divide; rpm</span>{" "}
                  (e.g. AP Deep Blue on RH4 @ 100 rpm: <span className="font-mono">45.7% &times; 20 = 914 mPa·s</span>). Stepping up{" "}
                  <span className="font-mono">RH3 → RH4</span> doubles capacity and halves Torque %.
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10px] font-bold">
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/C78IB007EN-B_ViscoQC300__InstrManual.pdf#page=27")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded bg-sky-700 hover:bg-sky-600 px-2 py-0.5 text-white"
                  >
                    ViscoQC Manual p. 27–28 (SMC) <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <Link
                    href="/viscosity-guide#vis-part-4c"
                    className="inline-flex items-center gap-1 rounded bg-indigo-700 hover:bg-indigo-600 px-2 py-0.5 text-white"
                  >
                    RH1–RH7 Spindle Table &amp; 200 mL Cup →
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleSelectTab("viscoqc")}
                    className="inline-flex items-center gap-1 rounded bg-teal-700 hover:bg-teal-600 px-2 py-0.5 text-white cursor-pointer"
                  >
                    Open ViscoQC 300-R Study Tab →
                  </button>
                </div>
              </div>
            </div>

            {guide.viscoqcTranslation.screenPreview &&
              guide.viscoqcTranslation.screenPreview.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/40">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-900 px-4 py-2 text-white">
                    <span className="text-xs font-bold">
                      What Your ViscoQC 300 Screen (Vis. mPa·s &amp; Torque %) Should Look Like in Your 200 mL Cup
                    </span>
                    <span className="font-mono text-[10px] text-emerald-200">
                      Wait 24 h · Tilted 45° · 70 mm Groove Immersion
                    </span>
                  </div>
                  <div className="overflow-x-auto bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                      <thead className="bg-slate-50 text-slate-700">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">ViscoQC Speed</th>
                          <th className="px-3.5 py-2.5 font-semibold">Light Organics / 25% Base (RH3 · SMC 10)</th>
                          <th className="px-3.5 py-2.5 font-semibold">Heavy Oxides / 40% Base / AP Blue (RH4 · SMC 20)</th>
                          <th className="px-3.5 py-2.5 font-semibold">What This Speed Proves</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {guide.viscoqcTranslation.screenPreview.map((sp, i) => (
                          <tr key={i} className="align-top hover:bg-emerald-50/30">
                            <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                              {sp.speed}
                            </td>
                            <td className="px-3.5 py-2.5 font-medium text-teal-900">
                              {sp.organicTarget}
                            </td>
                            <td className="px-3.5 py-2.5 font-medium text-indigo-900">
                              {sp.oxideTarget}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-700">
                              {sp.meaning}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="px-4 py-3 font-semibold">
                      Patent / Spec Method
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      How to Run It on Your ViscoQC 300 / Stormer
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      Exact Target Values in Your 200 mL Cup
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      Torque % &amp; Lab Watchout
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {guide.viscoqcTranslation.rows.map((row, idx) => (
                    <tr key={idx} className="align-top hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {row.patentMetric}
                      </td>
                      <td className="px-4 py-3 text-indigo-950 font-medium">
                        {row.viscoqcSetup}
                      </td>
                      <td className="px-4 py-3 font-medium text-emerald-900">
                        {row.targetInYourCup}
                      </td>
                      <td className="px-4 py-3 text-rose-700 font-medium">
                        {row.watchout}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {guide.viscoqcTranslation.keepInMind &&
              guide.viscoqcTranslation.keepInMind.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Key Things to Keep in Mind for This Patent on Your ViscoQC 300
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed text-amber-950">
                    {guide.viscoqcTranslation.keepInMind.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
        </div>
      )}

      {/* Large Prominent Feature Panel: Why Strictly 0% HEC (shown wherever zeroHecDeepDive is set, e.g. AkzoNobel) */}
      {guide.zeroHecDeepDive && (
        <div
          id="zero-hec-rule"
          className="overflow-hidden rounded-2xl border-2 border-rose-300 bg-white shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-950 px-5 py-4 text-white">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-200">
                {guide.zeroHecDeepDive.eyebrow}
              </p>
              <h2 className="text-base font-extrabold tracking-tight sm:text-lg">
                {guide.zeroHecDeepDive.title}
              </h2>
            </div>
            <span className="rounded-full border border-rose-400/50 bg-rose-900 px-3 py-1 font-mono text-xs font-bold text-rose-100">
              MANDATORY: 0% HEC · BENTONE WBS ONLY
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <p className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs leading-relaxed text-rose-950 sm:text-sm">
              {guide.zeroHecDeepDive.summary}
            </p>

            {/* Side-by-Side Comparison: Bentone WBS Clay vs HEC Polymer */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/60 p-4 space-y-2.5">
                <div className="text-xs font-extrabold text-emerald-950 sm:text-sm">
                  {guide.zeroHecDeepDive.goodLabel}
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-xs leading-relaxed text-emerald-950">
                  {guide.zeroHecDeepDive.goodPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border-2 border-rose-300 bg-rose-50/60 p-4 space-y-2.5">
                <div className="text-xs font-extrabold text-rose-950 sm:text-sm">
                  {guide.zeroHecDeepDive.badLabel}
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-xs leading-relaxed text-rose-950">
                  {guide.zeroHecDeepDive.badPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 5 Detailed Reason Cards */}
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {guide.zeroHecDeepDive.reasons.map((item, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-2 ${
                    idx === 4 ? "lg:col-span-2" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                      {item.title}
                    </h3>
                    <span className="rounded bg-slate-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                      {item.source}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {item.explanation}
                  </p>
                  <p className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs leading-relaxed text-rose-900">
                    <strong>What happens in your shop / machine:</strong>{" "}
                    {item.shopImpact}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border-2 border-teal-300 bg-teal-950 px-4 py-3 text-xs font-semibold leading-relaxed text-teal-50 sm:text-sm">
              {guide.zeroHecDeepDive.ruleFooter}
            </div>
          </div>
        </div>
      )}

      {/* Large Prominent Feature Panel on AkzoNobel Tab: Humectant Dosage Finder */}
      {activeTab === "akzo" && (
        <div className="overflow-hidden rounded-2xl border-2 border-indigo-300 bg-indigo-50/20 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-950 px-5 py-4 text-white">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                AKZONOBEL EP 2 716 721 A1 (EX. 1–4 VS. COMP. EX. A &amp; B · 18 H SYRINGE &amp; 75 µM PENDULUM HARDNESS)
              </p>
              <h2 className="text-base font-extrabold tracking-tight sm:text-lg">
                Humectant Dosage Guide (PEG 400 + PPG 725): Finding Your Sweet Spot Without Crusting or Soft Paint
              </h2>
            </div>
            <span className="rounded-full border border-indigo-400/50 bg-indigo-900 px-3 py-1 font-mono text-xs font-bold text-indigo-100">
              TARGET: 15–22% PEG+PPG · ≤ 24–28% COMB.
            </span>
          </div>
          <div className="p-5 sm:p-6">
            <HumectantGuidePanel showAkzoLink={false} />
          </div>
        </div>
      )}

      {/* Large Prominent Feature Panel: Dispersant Demand Titration Curve (Valspar tab) */}
      {guide.dispersantTitrationDeepDive && (
        <div
          id="dispersant-demand-guide"
          className="overflow-hidden rounded-2xl border-2 border-emerald-300 bg-white shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-950 px-5 py-4 text-white">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {guide.dispersantTitrationDeepDive.eyebrow}
              </p>
              <h2 className="text-base font-extrabold tracking-tight sm:text-lg">
                {guide.dispersantTitrationDeepDive.title}
              </h2>
            </div>
            <span className="rounded-full border border-emerald-400/50 bg-emerald-900 px-3 py-1 font-mono text-xs font-bold text-emerald-100">
              FIND EXACT DELTA-S 5225 LOAD (0% WBS TEST)
            </span>
          </div>

          <div className="p-5 sm:p-6">
            <SurfactantTitrationPanel showValsparLink={false} />
          </div>
        </div>
      )}

      {/* Section 1: Problem / Invention / Rules Table (Patent Book Style) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 bg-teal-900 px-5 py-3.5 text-white">
          <Lightbulb className="h-4 w-4 text-amber-300" />
          <h2 className="text-sm font-bold tracking-wide sm:text-base">
            Important Points, Why They Did It &amp; What Happens If Ignored
          </h2>
        </div>

        <div className="p-5 space-y-5">
          {/* Problem vs Invention Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Problem / Issue They Saw
              </div>
              <p className="text-xs leading-relaxed text-amber-950 sm:text-sm">
                {guide.problem}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Why This Invention / Hardware Design Was Made
              </div>
              <p className="text-xs leading-relaxed text-emerald-950 sm:text-sm">
                {guide.solution}
              </p>
            </div>
          </div>

          {/* 3-Column Takeaways Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">
                    Important Point / Rule
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    Why They Considered This
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    What Happens If You Don&apos;t Follow It
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {guide.takeaways.map((row, idx) => (
                  <tr key={idx} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {row.point}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{row.reason}</td>
                    <td className="px-4 py-3 font-medium text-rose-700">
                      {row.ifIgnored}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Section 2: Step-by-Step Page Reading Map */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-300" />
            <h2 className="text-sm font-bold tracking-wide sm:text-base">
              How to Read These PDFs Step-by-Step (Exact Pages &amp; Sections)
            </h2>
          </div>
          <span className="text-[11px] font-medium text-slate-300">
            Open any PDF above and follow this reading order
          </span>
        </div>

        <div className="p-5">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">
                    Pages / Location
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    PDF Section / Topic
                  </th>
                  <th className="px-4 py-3 font-semibold">
                    What to Grab While Reading
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {guide.howToRead.map((step, idx) => (
                  <tr key={idx} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-teal-800 whitespace-nowrap">
                      {step.pages}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {step.section}
                    </td>
                    <td className="px-4 py-3 text-slate-700 leading-relaxed">
                      {step.whatToGrab}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Stability, Settling & 50-60 C Heat-Aging Study Guide + PDF References */}
      <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/20 p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">
              CROSS-PATENT STABILITY &amp; SETTLING PROTOCOL · VALSPAR · SHERWIN-WILLIAMS · AKZONOBEL · GLIDDEN · DELTA
            </p>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              7-Day 50–55 °C Oven Jar Test, Top/Bottom Decant &amp; 30 s Stir Recovery — Full Explanation &amp; PDF References
            </h2>
          </div>
          <Link
            href="/viscosity-guide#vis-master-table"
            className="rounded-lg bg-teal-800 hover:bg-teal-700 px-3 py-1.5 text-xs font-bold text-white"
          >
            Open Master Viscosity Table ↑
          </Link>
        </div>
        <SettlementGuidePanel />
      </div>
      </main>
    </div>
  );
}
