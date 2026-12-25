"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { ViscosityDocGuide } from "@/lib/viscosityDocsData";

interface ZeroHecDeepDivePanelProps {
  data: NonNullable<ViscosityDocGuide["zeroHecDeepDive"]>;
  showPatentLinks?: boolean;
}

export default function ZeroHecDeepDivePanel({
  data,
  showPatentLinks = false,
}: ZeroHecDeepDivePanelProps) {
  return (
    <div
      id="zero-hec-rule"
      className="overflow-hidden rounded-2xl border-2 border-rose-300 bg-white shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-950 px-5 py-4 text-white">
        <div className="space-y-0.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-200">
            {data.eyebrow}
          </p>
          <h2 className="text-base font-extrabold tracking-tight sm:text-lg">
            {data.title}
          </h2>
        </div>
        <span className="rounded-full border border-rose-400/50 bg-rose-900 px-3 py-1 font-mono text-xs font-bold text-rose-100">
          MANDATORY: 0% HEC · BENTONE WBS / ATTAGEL 50 ONLY
        </span>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <p className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs leading-relaxed text-rose-950 sm:text-sm">
          {data.summary}
        </p>

        {/* Side-by-Side Comparison: Bentone WBS / Attagel 50 Clay vs HEC Polymer */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/60 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-emerald-950 sm:text-sm">
              {data.goodLabel}
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs leading-relaxed text-emerald-950">
              {data.goodPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border-2 border-rose-300 bg-rose-50/60 p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-rose-950 sm:text-sm">
              {data.badLabel}
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs leading-relaxed text-rose-950">
              {data.badPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 5 Detailed Reason Cards */}
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          {data.reasons.map((item, idx) => (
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

        <div className="rounded-xl border-2 border-teal-300 bg-teal-950 px-4 py-3 text-xs font-semibold leading-relaxed text-teal-50 sm:text-sm flex flex-wrap items-center justify-between gap-2">
          <span>{data.ruleFooter}</span>
          {showPatentLinks && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <a
                href={encodeURI("/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-teal-800 hover:bg-teal-700 px-2.5 py-1 text-white border border-teal-500/40"
              >
                EP 2 716 721 A1 PDF <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={encodeURI("/PDFs/US20150291821A1 (1).pdf")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-teal-800 hover:bg-teal-700 px-2.5 py-1 text-white border border-teal-500/40"
              >
                US 2015/0291821 A1 PDF <ExternalLink className="w-3 h-3" />
              </a>
              <Link
                href="/viscosity-docs?tab=akzo#zero-hec-rule"
                className="inline-flex items-center gap-1 rounded-lg bg-white text-teal-950 hover:bg-teal-50 px-2.5 py-1"
              >
                AkzoNobel Deep Dive ↗
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
