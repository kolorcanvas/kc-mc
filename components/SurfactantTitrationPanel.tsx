"use client";

import React from "react";
import Link from "next/link";
import { VISCOSITY_DOC_GUIDES } from "@/lib/viscosityDocsData";

interface SurfactantTitrationPanelProps {
  /** Whether to show the quick link to the Valspar patent tab */
  showValsparLink?: boolean;
}

export default function SurfactantTitrationPanel({
  showValsparLink = false,
}: SurfactantTitrationPanelProps) {
  const data = VISCOSITY_DOC_GUIDES.valspar.dispersantTitrationDeepDive;
  if (!data) return null;

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 sm:p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-emerald-950 text-xs sm:text-sm">
            {data.title}
          </span>
          {showValsparLink && (
            <Link
              href="/viscosity-docs?tab=valspar#dispersant-demand-guide"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-bold bg-teal-800 hover:bg-teal-700 text-white px-2.5 py-0.5 rounded inline-flex items-center gap-1"
            >
              Open Valspar Patent Study Guide →
            </Link>
          )}
        </div>
        <p className="text-[11px] sm:text-xs leading-relaxed text-emerald-950">
          {data.summary}
        </p>
      </div>

      {/* 3 Zones of the Checkmark Curve */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {data.zones.map((z, i) => {
          const styleMap = {
            rose: "border-rose-300 bg-rose-50/70 text-rose-950",
            emerald: "border-emerald-400 bg-emerald-50/80 text-emerald-950",
            amber: "border-amber-300 bg-amber-50/70 text-amber-950",
          }[z.tone];
          return (
            <div
              key={i}
              className={`rounded-xl border-2 p-4 space-y-2 ${styleMap}`}
            >
              <div className="text-xs font-extrabold sm:text-sm">{z.zone}</div>
              <p className="text-xs leading-relaxed">{z.behavior}</p>
              <p className="rounded-lg bg-white/85 px-2.5 py-2 text-[11px] leading-relaxed text-slate-800">
                <strong>On ViscoQC 300:</strong> {z.screenClue}
              </p>
              <div className="text-[11px] font-bold">{z.verdict}</div>
            </div>
          );
        })}
      </div>

      {/* 4-Step Lab SOP */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wide text-slate-900 sm:text-sm">
          Step-by-Step 15-Minute Titration SOP on Your ViscoQC 300 (RH3 / RH4 + 200 mL Cup)
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {data.steps.map((s, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5"
            >
              <div className="text-xs font-bold text-teal-900">{s.step}</div>
              <div className="text-xs font-semibold text-slate-900">
                {s.action}
              </div>
              <p className="text-[11px] leading-relaxed text-slate-600">
                {s.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Illustrative Example Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="bg-slate-900 px-4 py-2.5 text-white flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold sm:text-sm">
            {data.exampleTitle}
          </span>
          <span className="text-[10px] font-mono text-slate-300">
            Illustrative Curve Showing Minimum Viscosity Point
          </span>
        </div>
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
          {data.exampleNote}
        </div>
        <div className="overflow-x-auto bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Neutralized DELTA-S Dose</th>
                <th className="px-3.5 py-2.5 font-semibold">ViscoQC 300 @ 50 rpm (0% WBS)</th>
                <th className="px-3.5 py-2.5 font-semibold">What Particles Are Doing</th>
                <th className="px-3.5 py-2.5 font-semibold">Lab Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.exampleRows.map((row, idx) => (
                <tr
                  key={idx}
                  className={`align-top ${
                    row.decision.includes("✅")
                      ? "bg-emerald-50/60"
                      : row.decision.includes("❌")
                        ? "bg-rose-50/40"
                        : ""
                  }`}
                >
                  <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900">
                    {row.dosePct}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono font-semibold text-indigo-950">
                    {row.reading50rpm}
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-700">
                    {row.physicalState}
                  </td>
                  <td className="px-3.5 py-2.5 font-bold text-slate-900">
                    {row.decision}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Easy Plain-English Bench Walkthrough + Visual Curve Illustration */}
      <div className="rounded-2xl border-2 border-teal-300 bg-teal-50/40 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-teal-950 sm:text-sm">
            Easy Bench Illustration: How to Run This 15-Minute Test Step-by-Step
          </span>
          <span className="rounded bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] font-bold text-amber-950">
            CRUCIAL RULE: Run WITHOUT Bentone WBS First!
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Clean SVG Checkmark Curve Illustration */}
          <div className="lg:col-span-5 rounded-xl border border-teal-200 bg-white p-3.5 flex flex-col justify-between space-y-2">
            <div className="text-xs font-bold text-slate-900">
              Visual &ldquo;Checkmark (✓)&rdquo; Titration Curve (40% Talc 2 µm Example)
            </div>
            <svg
              viewBox="0 0 420 225"
              className="w-full h-auto"
              role="img"
              aria-label="Dispersant Titration Curve showing viscosity dropping to minimum at 3.5% DELTA-S 5225 and locking at 4.0%"
            >
              <line x1="48" y1="20" x2="48" y2="180" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="48" y1="180" x2="402" y2="180" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="48" y1="145" x2="402" y2="145" stroke="#e2e8f0" strokeDasharray="3 3" />
              <line x1="48" y1="100" x2="402" y2="100" stroke="#e2e8f0" strokeDasharray="3 3" />
              <line x1="48" y1="55" x2="402" y2="55" stroke="#e2e8f0" strokeDasharray="3 3" />

              <rect x="242" y="24" width="66" height="155" fill="#d1fae5" opacity="0.65" rx="4" />
              <text x="275" y="38" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#065f46">
                SWEET SPOT
              </text>

              <text x="14" y="104" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#475569" transform="rotate(-90 14 104)">
                ViscoQC mPa·s (50 rpm)
              </text>

              <polyline
                fill="none"
                stroke="#0f766e"
                strokeWidth="3"
                strokeLinejoin="round"
                points="75,32 135,98 195,144 255,156 315,157 375,150"
              />

              <circle cx="75" cy="32" r="4.5" fill="#be123c" />
              <text x="75" y="22" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#be123c">&gt;4,000</text>
              <text x="75" y="195" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#334155">1.0%</text>

              <circle cx="135" cy="98" r="4.5" fill="#0369a1" />
              <text x="150" y="92" textAnchor="start" fontSize="9" fontWeight="bold" fill="#0369a1">1,850</text>
              <text x="135" y="195" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#334155">2.0%</text>

              <circle cx="195" cy="144" r="4.5" fill="#0369a1" />
              <text x="195" y="135" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0369a1">680</text>
              <text x="195" y="195" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#334155">3.0%</text>

              <circle cx="255" cy="156" r="5.5" fill="#059669" stroke="#ffffff" strokeWidth="1.5" />
              <text x="255" y="172" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065f46">490 (Min)</text>
              <text x="255" y="195" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065f46">3.5%</text>

              <circle cx="315" cy="157" r="5.5" fill="#047857" stroke="#ffffff" strokeWidth="1.5" />
              <text x="322" y="146" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065f46">485 (Lock!)</text>
              <text x="315" y="195" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065f46">4.0%</text>

              <circle cx="375" cy="150" r="4.5" fill="#b45309" />
              <text x="375" y="139" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#b45309">515 ↑</text>
              <text x="375" y="195" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#b45309">4.5%</text>

              <text x="225" y="213" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#334155">
                Active DELTA-S 5225 Added (% of Batch Weight)
              </text>
            </svg>
            <p className="text-[11px] leading-relaxed text-slate-600">
              <strong>How to read the graph:</strong> Viscosity crashes steeply as pigment/Talc gets coated, hits rock bottom at <strong>3.5% DS (490 mPa·s)</strong>, flattens at <strong>4.0% DS (485 mPa·s)</strong>, and creeps back up at <strong>4.5% DS (515 mPa·s)</strong>. Stop at Minimum + buffer (<strong>4.0%</strong>)!
            </p>
          </div>

          {/* Right: Plain-English Step-by-Step Instructions */}
          <div className="lg:col-span-7 rounded-xl border border-teal-200 bg-white p-4 space-y-2.5 text-xs leading-relaxed text-slate-700">
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
              <strong>Why 0% Bentone WBS First?</strong> Bentone WBS intentionally builds thick clay gel, which hides the pigment&apos;s viscosity drop. Always find the <strong>DELTA-S minimum</strong> in plain slurry first — then add Bentone WBS at the end!
            </div>

            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>Pre-Neutralize a DELTA-S 5225 Stock Solution (10 : 1.5 Rule):</strong> Mix{" "}
                <span className="font-mono font-semibold">100 g DELTA-S 5225 + 15 g 25% NaOH</span> (+ optional{" "}
                <span className="font-mono font-semibold">85 g DM Water</span> for an easy-pouring 50% stock) until <strong>clear red-transparent (pH 8.0–8.5)</strong>.
              </li>
              <li>
                <strong>Make a 200 g Test Slurry in Your 200 mL Cup (0% WBS):</strong> Weigh DM Water (+ optional PEG 400 / Defoamer) + dry Pigment or 2 µm Talc (e.g.,{" "}
                <span className="font-mono font-semibold">40% Talc = 80 g in 120 g liquid</span>), and mix at <strong>500–800 rpm for 3–5 min</strong> until wet enough to stir.
              </li>
              <li>
                <strong>Add DELTA-S Step-by-Step &amp; Read ViscoQC @ 50 or 100 rpm:</strong> Add{" "}
                <span className="font-mono font-semibold">+0.5% active DELTA-S</span> (<span className="font-mono">+1.0 g</span> active, or <span className="font-mono">2.0 g</span> of 50% stock per 200 g slurry), stir <strong>3–5 min</strong>, pause <strong>1–2 min</strong> for bubbles, and record{" "}
                <strong>Vis. mPa·s</strong> on <span className="font-mono">RH3/RH4</span>. Repeat <span className="font-mono">+0.5%</span> steps until two consecutive readings stop dropping.
              </li>
              <li>
                <strong>Apply the Production Rule (+10–15% Buffer):</strong> Take the Minimum Point and add a{" "}
                <strong>10–15% safety cushion</strong> (to coat fresh surface broken during high-speed milling). Example:{" "}
                <span className="font-mono font-bold text-emerald-900">3.5% minimum + ~0.5% buffer = 4.0% DELTA-S 5225</span> — which is literally why{" "}
                <strong>4.0% DELTA-S 5225 (10% on Talc weight)</strong> is used in your 40% Talc Universal Master Extender Base!
              </li>
            </ol>
          </div>
        </div>
      </div>

      {/* Raw Powders vs Pre-Milled Pidifine */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {data.rawVsPidifine.map((card, i) => (
          <div
            key={i}
            className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 space-y-1.5"
          >
            <div className="text-xs font-bold text-teal-950 sm:text-sm">
              {card.title}
            </div>
            <p className="text-xs leading-relaxed text-slate-700">
              {card.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
