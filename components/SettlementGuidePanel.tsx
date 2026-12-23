"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

const SETTLEMENT_COMPARISON_ROWS = [
  {
    feature: "Day-1 (24 h) 10 rpm Warning",
    healthy: "1,200–4,600 mPa·s (Ratio 3.0–5.0:1)",
    soft: "800–1,400 mPa·s (borderline WBS)",
    hard: "< 500–650 mPa·s (Stokes settling starts fast!)",
  },
  {
    feature: "Undisturbed Top Layer (7 d / 50 °C @ Groove)",
    healthy: "Matches Day-1 (±10%) or builds +11–22% (WBS)",
    soft: "Drops -20% to -40% vs. Day-1 (slightly thinner top)",
    hard: "Watery-thin (< 300–500 mPa·s · < 10% Tq on RH4)",
  },
  {
    feature: "Steel Spatula Bottom Probe",
    healthy: "Zero bottom bed — uniform cream top-to-bottom",
    soft: "Soft fluffy/creamy pillow — lifts off floor easily",
    hard: "Hits stiff putty / gritty cement cake glued to floor!",
  },
  {
    feature: "Bottom 30% Decant Cup (ViscoQC 10 rpm)",
    healthy: "Reads same as Top (±10–15%)",
    soft: "Reads smoothly 2×–4× thicker inside 15–85% Tq",
    hard: "Spikes > 8,000–17,000 mPa·s (90–100% EEEE!) or slips on brick",
  },
  {
    feature: "After Gentle 30 s Stirring (Re-Scan)",
    healthy: "100% identical to Day-1 · silky steady Torque (±0.1%)",
    soft: "Snaps straight back to Day-1 (±10%) · smooth flow",
    hard: "Even 2 min hard stirring leaves lumps & ±2–5% Torque flickers!",
  },
  {
    feature: "Exact Root Cause & Shop Fix",
    healthy: "Batch Passed! Safe for SANTINT A3-Max canisters",
    soft: "Pigment wetted well, clay net just slightly weak → Add +0.15–0.25% Bentone WBS Pre-Gel",
    hard: "Under-dosed DELTA-S (flocculated) or weak 10 rpm → Boost DELTA-S 5225 (0% WBS titration), use 2 µm Talc, hold Day-1 10 rpm ≥ 1,200–2,500 mPa·s",
  },
];

export default function SettlementGuidePanel() {
  return (
    <div id="settlement-deep-dive" className="scroll-mt-20 space-y-4 text-xs">
      {/* Simple Layman Intuition */}
      <div className="rounded-xl border border-rose-200 bg-white p-3.5 sm:p-4 space-y-1.5">
        <div className="font-bold text-rose-950 text-xs sm:text-sm">
          Plain-English Difference: Why One Re-Stirs Like Cream and the Other Turns Into Cement
        </div>
        <p className="text-[11px] leading-relaxed text-slate-700">
          When pigments sit for weeks or inside a <span className="font-mono">50–60 °C</span> hot jar, gravity pulls heavy grains downward (especially Red Oxide <span className="font-mono">SG 5.1</span> and Talc <span className="font-mono">SG 2.75</span>):{" "}
          • In <strong>Soft Sedimentation</strong>, every pigment grain is properly coated with <strong>DELTA-S 5225</strong>, so grains cannot glue together — they just rest loosely like a soft pillow and re-mix cleanly in 30 seconds.{" "}
          • In <strong>Hard Settlement (Caking)</strong>, either <strong>DELTA-S 5225</strong> was too low or resting <strong>10 rpm</strong> collapsed below <span className="font-mono">500 mPa·s</span>, letting bare grains crash face-to-face and squeeze all water out like <strong>wet concrete</strong>!
        </p>
      </div>

      {/* Two Side-by-Side SVG Visual Illustrations */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* SVG 1: 3-Jar Cutaway Anatomy */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-900">
            Illustration 1 — What Inside the Jar Looks Like (7-Day / 50 °C Rest)
          </div>
          <svg
            viewBox="0 0 430 225"
            className="w-full h-auto"
            role="img"
            aria-label="Three jar cutaway diagrams comparing Healthy Suspension, Soft Sedimentation, and Hard Settlement caking"
          >
            {/* JAR 1: HEALTHY */}
            <g>
              <rect x="20" y="34" width="110" height="145" rx="8" fill="#991b1b" stroke="#334155" strokeWidth="2" />
              <rect x="30" y="24" width="90" height="10" rx="3" fill="#475569" />
              {/* Groove Line */}
              <line x1="15" y1="62" x2="135" y2="62" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 2" />
              <text x="75" y="16" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#065f46">1. HEALTHY ✅</text>
              <text x="75" y="96" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#ffffff">Uniform Cream</text>
              <text x="75" y="110" textAnchor="middle" fontSize="8.5" fill="#fecaca">Top = Bottom (±10%)</text>
              <text x="75" y="196" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#065f46">Spatula: Zero Cake</text>
              <text x="75" y="209" textAnchor="middle" fontSize="8.5" fill="#334155">10 rpm ≥ 1,200–2,500</text>
            </g>

            {/* JAR 2: SOFT SEDIMENTATION */}
            <g>
              <rect x="160" y="34" width="110" height="145" rx="8" fill="#fca5a5" stroke="#334155" strokeWidth="2" />
              <rect x="162" y="72" width="106" height="62" fill="#b91c1c" />
              <rect x="162" y="134" width="106" height="43" rx="4" fill="#7f1d1d" />
              <rect x="170" y="24" width="90" height="10" rx="3" fill="#475569" />
              <line x1="155" y1="62" x2="275" y2="62" stroke="#d97706" strokeWidth="1.5" strokeDasharray="4 2" />
              <text x="215" y="16" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#b45309">2. SOFT SEDIMENT ⚠️</text>
              <text x="215" y="54" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#7f1d1d">Top -20 to -40%</text>
              <text x="215" y="106" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#ffffff">Mid Body</text>
              <text x="215" y="156" textAnchor="middle" fontSize="8.8" fontWeight="bold" fill="#fde68a">Fluffy Pillow (2–4×)</text>
              <text x="215" y="196" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#b45309">30 s Stir = Fixed!</text>
              <text x="215" y="209" textAnchor="middle" fontSize="8.5" fill="#334155">Add +0.2% WBS</text>
            </g>

            {/* JAR 3: HARD SETTLEMENT */}
            <g>
              <rect x="300" y="34" width="110" height="145" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <rect x="302" y="58" width="106" height="82" fill="#f1f5f9" />
              <rect x="302" y="140" width="106" height="37" rx="3" fill="#450a0a" />
              <rect x="310" y="24" width="90" height="10" rx="3" fill="#475569" />
              <line x1="295" y1="62" x2="415" y2="62" stroke="#be123c" strokeWidth="1.5" strokeDasharray="4 2" />
              <text x="355" y="16" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#be123c">3. HARD CAKE ❌</text>
              <text x="355" y="51" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#475569">Watery (&lt; 300–500)</text>
              <text x="355" y="96" textAnchor="middle" fontSize="8.8" fontWeight="bold" fill="#64748b">Clear / Thin Top</text>
              <text x="355" y="161" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fca5a5">ROCK CAKE (EEEE!)</text>
              <text x="355" y="196" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#be123c">2 min Stir = Lumpy!</text>
              <text x="355" y="209" textAnchor="middle" fontSize="8.5" fill="#334155">Boost DS + 2 µm Talc</text>
            </g>
          </svg>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            <strong>Green/Dashed Line = Exact Spindle Groove:</strong> Always scan undisturbed at the groove first, then probe the floor with a <strong>steel spatula</strong> (or decant top 70% into a cup) so the ViscoQC shaft never hits a rock bed!
          </p>
        </div>

        {/* SVG 2: ViscoQC 10 rpm Recovery Curve */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-900">
            Illustration 2 — ViscoQC 300 (10 rpm) Screen Signature Across Test Stages
          </div>
          <svg
            viewBox="0 0 430 225"
            className="w-full h-auto"
            role="img"
            aria-label="ViscoQC 300 10 rpm line chart comparing Day-1, 7-Day Undisturbed Top, and After 30s Stirring across Healthy, Soft Sediment, and Hard Settlement"
          >
            <line x1="52" y1="22" x2="52" y2="176" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="52" y1="176" x2="410" y2="176" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="52" y1="138" x2="410" y2="138" stroke="#fecdd3" strokeDasharray="4 3" />
            <line x1="52" y1="90" x2="410" y2="90" stroke="#e2e8f0" strokeDasharray="3 3" />
            <line x1="52" y1="45" x2="410" y2="45" stroke="#e2e8f0" strokeDasharray="3 3" />

            {/* Danger floor zone < 650 mPa.s */}
            <rect x="53" y="138" width="356" height="37" fill="#ffe4e6" opacity="0.55" />
            <text x="232" y="160" textAnchor="middle" fontSize="8.8" fontWeight="bold" fill="#9f1239">
              DANGER ZONE (&lt; 500–650 mPa·s @ 10 rpm → Rapid Settling!)
            </text>

            <text x="16" y="100" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#475569" transform="rotate(-90 16 100)">
              ViscoQC 10 rpm (mPa·s)
            </text>

            {/* Line 1: Healthy (Emerald) */}
            <polyline fill="none" stroke="#059669" strokeWidth="3" points="85,62 195,50 305,58 388,58" />
            <circle cx="85" cy="62" r="4.5" fill="#059669" />
            <circle cx="195" cy="50" r="4.5" fill="#059669" />
            <circle cx="305" cy="58" r="4.5" fill="#059669" />
            <circle cx="388" cy="58" r="4.5" fill="#059669" />
            <text x="200" y="39" textAnchor="middle" fontSize="8.8" fontWeight="bold" fill="#065f46">
              Healthy (+11–22% WBS) ✅
            </text>

            {/* Line 2: Soft Sediment (Amber Dashed) */}
            <polyline fill="none" stroke="#d97706" strokeWidth="2.8" strokeDasharray="6 3" points="85,84 195,112 305,86 388,85" />
            <circle cx="85" cy="84" r="4.5" fill="#d97706" />
            <circle cx="195" cy="112" r="4.5" fill="#d97706" />
            <circle cx="305" cy="86" r="4.5" fill="#d97706" />
            <text x="195" y="126" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#b45309">
              Soft (-20 to -40%) → Rebounds!
            </text>

            {/* Line 3: Hard Settlement (Rose) */}
            <polyline fill="none" stroke="#be123c" strokeWidth="3" points="85,146 195,168 305,152 388,158" />
            <circle cx="85" cy="146" r="4.5" fill="#be123c" />
            <circle cx="195" cy="168" r="4.5" fill="#be123c" />
            <circle cx="305" cy="152" r="4.5" fill="#be123c" />
            <circle cx="388" cy="158" r="4.5" fill="#be123c" />
            <text x="342" y="144" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#be123c">
              Hard Cake: Never Recovers ❌
            </text>

            {/* Bottom Decant callout badge */}
            <rect x="292" y="102" width="112" height="28" rx="4" fill="#fff1f2" stroke="#fda4af" />
            <text x="348" y="114" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#9f1239">Bottom 30% Decant:</text>
            <text x="348" y="125" textAnchor="middle" fontSize="8" fill="#881337">Soft 2–4× | Hard = EEEE!</text>

            {/* X-axis stages */}
            <text x="85" y="193" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#334155">Day 1 (24 h)</text>
            <text x="195" y="193" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#334155">7 d Top (Still)</text>
            <text x="305" y="193" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#334155">After 30 s Stir</text>
            <text x="388" y="193" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#334155">After 2 min</text>
            <text x="232" y="212" textAnchor="middle" fontSize="9.2" fontWeight="bold" fill="#334155">
              ViscoQC 300 Inspection Stage (25–30 °C · Groove Immersion)
            </text>
          </svg>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            <strong>Key Clue:</strong> Soft sedimentation dips in the undisturbed Top scan and <strong>rebounds right back to Day-1</strong> after 30 s stirring; Hard settlement starts weak on Day 1 (<span className="font-mono">&lt; 500–650 mPa·s</span>), drops watery at Top, and stays broken after stirring!
          </p>
        </div>
      </div>

      {/* Groove-Safe 4-Step Lab SOP */}
      <div className="rounded-xl border border-rose-200 bg-white p-3.5 sm:p-4 space-y-2.5">
        <div className="font-bold text-slate-900 text-xs sm:text-sm">
          Step-by-Step 4-Stage Hard Settlement Inspection SOP (Protecting Your ViscoQC Spindle &amp; Groove Calibration)
        </div>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-4 text-[11px] leading-relaxed">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
            <div className="font-bold text-rose-950">Step 1 · Day-1 Stokes Check (24 h)</div>
            <p className="text-slate-700">
              Wait 24 h after milling → scan <span className="font-mono">10 rpm</span>. If{" "}
              <strong>&lt; 500–650 mPa·s</strong> (especially <span className="font-mono">SG 5.1 PR101 / PY42</span>), boost WBS immediately — don&apos;t wait 7 days!
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
            <div className="font-bold text-rose-950">Step 2 · Undisturbed Top Scan (Day 7 / 50 °C)</div>
            <p className="text-slate-700">
              Cool jar to <strong>25–30 °C</strong>. Without stirring, lower <span className="font-mono">RH3/RH4</span> strictly to the{" "}
              <strong>shaft groove</strong> (<span className="font-mono">70 mm</span>) and record <span className="font-mono">10 rpm</span> (<span className="font-mono">30 s</span>).
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
            <div className="font-bold text-rose-950">Step 3 · Spatula Probe + 70/30 Decant</div>
            <p className="text-slate-700">
              <strong>NEVER</strong> force the ViscoQC disc onto an unknown bottom! Feel the floor with a{" "}
              <strong>steel spatula</strong>, or pour off top 70% and scan bottom 30% in a smaller cup at the groove.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
            <div className="font-bold text-rose-950">Step 4 · Stir Recovery &amp; Torque % Watch</div>
            <p className="text-slate-700">
              Stir 30 s gently and re-scan <span className="font-mono">10 → 100 rpm</span>. Watch BOTH recovery % AND live{" "}
              <strong>Torque % stability</strong> (<span className="font-mono">±0.1%</span> steady vs. <span className="font-mono">±2–5%</span> lump flickers).
            </p>
          </div>
        </div>
      </div>

      {/* Complete 3-Way Comparison Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="bg-slate-900 px-4 py-2 text-white flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold">
            Complete Diagnostic Matrix: Healthy Suspension vs. Soft Sedimentation vs. Hard Settlement (Caking)
          </span>
          <span className="text-[10px] font-mono text-slate-300">
            ViscoQC 300 (RH3 / RH4 @ 25–30 °C) + Spatula Check
          </span>
        </div>
        <div className="overflow-x-auto bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-left text-[11px]">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-3 py-2 font-semibold">What You Check</th>
                <th className="px-3 py-2 font-semibold text-emerald-950 bg-emerald-50/60">Healthy Batch ✅</th>
                <th className="px-3 py-2 font-semibold text-amber-950 bg-amber-50/60">Soft Sedimentation ⚠️</th>
                <th className="px-3 py-2 font-semibold text-rose-950 bg-rose-50/60">Hard Settlement / Caking ❌</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SETTLEMENT_COMPARISON_ROWS.map((row, idx) => (
                <tr key={idx} className="align-top">
                  <td className="px-3 py-2 font-bold text-slate-900">{row.feature}</td>
                  <td className="px-3 py-2 bg-emerald-50/25 text-emerald-950">{row.healthy}</td>
                  <td className="px-3 py-2 bg-amber-50/25 text-amber-950">{row.soft}</td>
                  <td className="px-3 py-2 bg-rose-50/25 font-medium text-rose-950">{row.hard}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW: User's Exact >48h Pre-Aged 8% Bentone Gel + Undisturbed 24/48/72h + 50-60 C Accelerated Test Guide */}
      <div
        id="accelerated-oven-guide"
        className="scroll-mt-20 rounded-2xl border-2 border-indigo-300 bg-indigo-50/35 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-800">
              YOUR EXACT LAB WORKFLOW · 48 H+ AGED 8% PRE-GEL + UNDISTURBED 24/48/72 H + ACCELERATED OVEN AGING
            </p>
            <h3 className="text-sm font-extrabold text-indigo-950 sm:text-base">
              Why 50–60 °C Accelerated Oven Testing Catches Hard Settlement That 72 Hours at Room Temp Misses
            </h3>
          </div>
          <span className="rounded-full bg-indigo-900 px-3 py-1 font-mono text-[10px] font-bold text-indigo-100">
            US 9,040,624 (50 °C × 14 d) · WO 2016/040641 (60 °C &lt; 5 KU)
          </span>
        </div>

        {/* Advantage of >48h Aged 8% Pre-Gel */}
        <div className="rounded-xl border border-teal-300 bg-white p-3.5 space-y-1.5 text-[11px] leading-relaxed">
          <div className="font-bold text-teal-950 text-xs">
            Huge Plus in Your Process: Using &gt; 48 h Aged 8% Bentone WBS Pre-Gel (Zero Dry Clay!)
          </div>
          <p className="text-slate-700">
            Because you make an <strong>8% Bentone WBS Pre-Gel</strong> in pure DM water and age it{" "}
            <strong>&gt; 48 hours</strong> before adding it to any pigment/glycol batch, the clay platelets are{" "}
            <strong>already 100% swollen and opened</strong> — completely eliminating dry-clay clumps AND preventing{" "}
            <span className="font-mono">PEG 400 / PPG 725</span> from stealing hydration water! Even with pre-aged gel,{" "}
            <strong>24 h undisturbed</strong> (NOT <span className="font-mono">0 h</span> right off the HSD blade) is still your true Day-1 baseline because high-speed dispersing temporarily breaks clay bonds, which rebuild{" "}
            <strong>+5% to +22%</strong> over the next 24 h.
          </p>
        </div>

        {/* Plain-English Science + SVG Graph of 50-60 C Accelerated Testing */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-xl border border-indigo-200 bg-white p-3.5 space-y-2 flex flex-col justify-between">
            <div className="text-xs font-bold text-slate-900">
              Illustration 3 — Why 72 h @ 25 °C Can Fool You vs. 7–14 Days @ 50–60 °C
            </div>
            <svg
              viewBox="0 0 430 225"
              className="w-full h-auto"
              role="img"
              aria-label="Graph comparing borderline batch staying flat at 25 C for 72 hours but dropping sharply in 50 to 60 C oven aging, while passing batch stays flat"
            >
              <line x1="50" y1="22" x2="50" y2="176" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="50" y1="176" x2="410" y2="176" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="50" y1="138" x2="410" y2="138" stroke="#fecdd3" strokeDasharray="4 3" />
              <line x1="50" y1="90" x2="410" y2="90" stroke="#e2e8f0" strokeDasharray="3 3" />

              {/* 72 h Room Window */}
              <rect x="52" y="24" width="118" height="150" fill="#e0f2fe" opacity="0.45" />
              <text x="111" y="36" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#0369a1">
                24–72 h @ 25 °C
              </text>

              {/* 50-60 C Oven Window */}
              <rect x="174" y="24" width="234" height="150" fill="#fef3c7" opacity="0.45" />
              <text x="291" y="36" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#92400e">
                50–60 °C OVEN (Equals 2–6 Months Shelf!)
              </text>

              <text x="15" y="100" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#475569" transform="rotate(-90 15 100)">
                Undisturbed Top 10 rpm (%)
              </text>

              {/* Passing Batch (Emerald) */}
              <polyline fill="none" stroke="#059669" strokeWidth="3" points="72,72 115,66 160,67 235,69 315,72 390,74" />
              <circle cx="72" cy="72" r="4" fill="#059669" />
              <circle cx="160" cy="67" r="4" fill="#059669" />
              <circle cx="315" cy="72" r="4" fill="#059669" />
              <circle cx="390" cy="74" r="4" fill="#059669" />
              <text x="295" y="59" textAnchor="middle" fontSize="8.8" fontWeight="bold" fill="#065f46">
                True Pass (±10–15% Hold) ✅
              </text>

              {/* Hidden Weak Batch (Rose) - looks fine at 72h, crashes at 50-60 C */}
              <polyline fill="none" stroke="#be123c" strokeWidth="3" strokeDasharray="6 3" points="72,75 115,79 160,84 235,126 315,152 390,164" />
              <circle cx="72" cy="75" r="4" fill="#be123c" />
              <circle cx="160" cy="84" r="4" fill="#be123c" />
              <circle cx="235" cy="126" r="4" fill="#be123c" />
              <circle cx="390" cy="164" r="4" fill="#be123c" />
              <text x="115" y="102" textAnchor="middle" fontSize="8.2" fontWeight="bold" fill="#be123c">
                Fools you @ 72 h!
              </text>
              <text x="315" y="142" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#be123c">
                Crashes in 50–60 °C Oven ❌
              </text>

              {/* X-axis ticks */}
              <text x="72" y="193" textAnchor="middle" fontSize="8.3" fontWeight="bold" fill="#334155">24 h</text>
              <text x="115" y="193" textAnchor="middle" fontSize="8.3" fontWeight="bold" fill="#334155">48 h</text>
              <text x="160" y="193" textAnchor="middle" fontSize="8.3" fontWeight="bold" fill="#334155">72 h</text>
              <text x="235" y="193" textAnchor="middle" fontSize="8.3" fontWeight="bold" fill="#92400e">7 d Oven</text>
              <text x="315" y="193" textAnchor="middle" fontSize="8.3" fontWeight="bold" fill="#92400e">14 d (Valspar)</text>
              <text x="390" y="193" textAnchor="middle" fontSize="8.3" fontWeight="bold" fill="#92400e">4–6 wk (SW)</text>

              <text x="230" y="212" textAnchor="middle" fontSize="9.2" fontWeight="bold" fill="#334155">
                Cool Oven Jar Back to 25 °C Before Placing Under ViscoQC 300!
              </text>
            </svg>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              <strong>Simple Physics:</strong> Heating from <span className="font-mono">25 °C → 50–60 °C</span> thins the water + PEG liquid by <strong>~30–40%</strong> AND speeds particle settling/reaction speed <strong>4×–8×</strong>. One week at <span className="font-mono">50–60 °C</span> exposes hidden caking that would otherwise only appear 2–6 months later in customer shops!
            </p>
          </div>

          <div className="lg:col-span-6 space-y-2.5 text-[11px] leading-relaxed">
            {/* Exact Explanation of the 4 Stability Pass/Fail Numbers */}
            <div className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-2">
              <div className="font-bold text-emerald-950 text-xs">
                Why These Exact 4 Stability Thresholds Are Used (And What Comes Directly From PDFs vs. ViscoQC Conversion)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px] leading-relaxed text-slate-700">
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                  <strong className="text-slate-900 block">1. Unstirred 7-Day @ 50–55 °C Sealed Glass Jar:</strong>
                  Combines <strong>Valspar US 9,040,624 (p. 18: 50 °C × 14 d)</strong>,{" "}
                  <strong>Sherwin WO 2016/040641 (¶068–071: 60 °C)</strong>, and <strong>Delta Slide 8 (200 h @ 60 °C)</strong>.
                  Heating accelerates settling/reaction ~4×–8× (simulating 2–6 months shelf life). Tightly weighed glass stops water loss (&lt; 0.5 g).
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                  <strong className="text-slate-900 block">2. Undisturbed Top 10 rpm Drift ≤ ±15–20%:</strong>
                  Converts the patent rule <strong>&lt; 5 KU heat-aging drift</strong> (Sherwin / Evonik / BASF) into ViscoQC mPa·s (at 75–80 KU, ±5 KU equals ~±12–18% mPa·s). Never stir before measuring Top 10 rpm—otherwise syneresis water (-30% to -80%) and soft top thinning (-20% to -40%) vanish!
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                  <strong className="text-slate-900 block">3. Bottom 30% Decant 10 rpm ≤ 2×–4× Top:</strong>
                  Patents (Akzo EP p. 11, Valspar p. 18, Sherwin ¶068) probe the jar floor with a rod/spatula for <em>&quot;no hard cake / easy redispersion&quot;</em>. Our <strong>2×–4×</strong> ViscoQC cap separates a harmless soft pillow from flocculated caking (which hits <strong>&gt; 4×–10×</strong> or <strong>90–100% EEEE!</strong>).
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                  <strong className="text-slate-900 block">4. 30 s Hand-Stir Recovery ≥ 85–90% of Day-1 (24 h):</strong>
                  Translates <strong>Glidden US 5,340,394 (Col. 7–8: 15-min thixotropic recovery)</strong> and Akzo/Sherwin&apos;s easy redispersion rule: if 30 s gentle hand stirring restores 85–90%+ of Day-1 viscosity with steady Torque (±0.1%), any shift was only reversible soft settling; below 80% or lumpy torque = permanent failure.
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-white p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-indigo-950 text-xs">
                  Read the Stability &amp; Settling Rules Directly in Your Saved PDFs (Opens New Tab)
                </span>
                <a
                  href="#vis-part-3e"
                  className="text-[10px] font-bold text-teal-800 hover:underline"
                >
                  Open All Patents Table (Part 3E) ↑
                </a>
              </div>
              <ul className="space-y-2 text-slate-700">
                <li className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-2 space-y-1">
                  <div>
                    <strong>Valspar US 9,040,624 (P. 18):</strong> Store sealed sample at <strong>50 °C for 14 days</strong>, cool to 25 °C, confirm zero hard caking &amp; stable KU/ICI (&lt; 1–4% dispense drift).
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <Link
                      href="/viscosity-docs?tab=valspar"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded bg-teal-700 hover:bg-teal-600 px-2 py-0.5 text-white"
                    >
                      Valspar Study Page →
                    </Link>
                    <a
                      href={encodeURI("/PDFs/Must Read patents/US9040624.pdf#page=18")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 px-2 py-0.5 text-white"
                    >
                      US 9,040,624 PDF (P. 18) <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </li>
                <li className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-2 space-y-1">
                  <div>
                    <strong>Sherwin-Williams WO 2016/040641 (¶068–071):</strong> Store at <strong>60 °C (140 °F) up to 6 weeks</strong> — Stormer drift must stay <strong>&lt; 5 KU</strong> (<span className="font-mono">±10–15% mPa·s</span>) with smooth recovery &amp; freeze-thaw &lt; 10 KU.
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <Link
                      href="/viscosity-docs?tab=sherwin"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded bg-indigo-700 hover:bg-indigo-600 px-2 py-0.5 text-white"
                    >
                      Sherwin-Williams Study Page →
                    </Link>
                    <a
                      href={encodeURI("/PDFs/Must Read patents/WO2016040641A1.pdf")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 px-2 py-0.5 text-white"
                    >
                      WO 2016/040641 PDF <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </li>
                <li className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-2 space-y-1">
                  <div>
                    <strong>AkzoNobel EP 2 716 721 A1 (P. 5 &amp; P. 11) + Glidden US 5,340,394 (P. 6 / Col. 7–8):</strong> Akzo covers settling, syneresis &amp; ≥ 2% clay+extender when pigment &lt; 51%; Glidden details <strong>15-min thixotropic recovery</strong> &amp; 200+ h stability without settling/syneresis.
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <a
                      href={encodeURI("/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf#page=11")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-sky-800 hover:bg-sky-700 px-2 py-0.5 text-white"
                    >
                      Akzo EP2716721A1 PDF (P. 11) <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                    <a
                      href={encodeURI("/PDFs/pos pigment -2-patent (1).pdf#page=6")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 px-2 py-0.5 text-white"
                    >
                      Glidden US 5,340,394 PDF (P. 6) <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </li>
                <li className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-2 space-y-1">
                  <div>
                    <strong>Delta Lab PPTX (Slides 4, 6 &amp; 8) + Bentone WBS TDS:</strong> Proves 24 h clay rebuild (+11.6% to +22.7%), 200 h @ 60 °C stability, &amp; 8% Bentone WBS platelet hydration.
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <a
                      href={encodeURI("/PDFs/delta/Colorants Universal.pptx.pdf")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-amber-700 hover:bg-amber-600 px-2 py-0.5 text-white"
                    >
                      Delta Universal PPTX PDF <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                    <a
                      href={encodeURI("/PDFs/Raw Materials/BENTONE_WBS.pdf")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-teal-800 hover:bg-teal-700 px-2 py-0.5 text-white"
                    >
                      BENTONE WBS TDS PDF <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                    <Link
                      href="/patent-book?tab=industry"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded bg-emerald-700 hover:bg-emerald-600 px-2 py-0.5 text-white"
                    >
                      Suppliers Patent Book →
                    </Link>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-1.5 text-amber-950">
              <div className="font-bold text-xs">
                How to Run the 50–60 °C Test Safely (4 Golden Rules)
              </div>
              <ol className="list-decimal pl-4 space-y-1">
                <li>
                  <strong>Use a Tightly Sealed GLASS Jar (NEVER Thin Plastic Cups!):</strong> Thin 200 mL plastic cups warp at 50–60 °C and leak steam! Fill a screw-top glass jar (wrap cap with tape) and weigh it before &amp; after oven (<span className="font-mono">&lt; 0.5 g</span> moisture loss).
                </li>
                <li>
                  <strong>Run 50–55 °C × 7 Days (Rapid Lab Gate) or 14 Days (Full Valspar Spec):</strong> Hold steady oven temperature — 50–55 °C avoids stressing waterborne biocides while catching 95% of settling defects.
                </li>
                <li>
                  <strong>ALWAYS Cool Back to 25 °C (2–3 h) Before Testing:</strong> Never test hot straight out of the oven! Hot liquid reads 30–40% thinner falsely.
                </li>
                <li>
                  <strong>Keep Your Exact Undisturbed Top Protocol:</strong> Pour/transfer gently if needed or use a wide-mouth glass jar (<span className="font-mono">~65–73 mm</span> ID), scan <strong>Undisturbed Top 10 rpm @ 70 mm Groove</strong>, probe floor with a <strong>steel spatula</strong>, then stir 30 s &amp; check recovery!
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* Updated Master Timeline Matching User's Exact Method */}
        <div className="overflow-hidden rounded-xl border border-indigo-200">
          <div className="bg-indigo-950 px-4 py-2 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold">
              Your Upgraded Stability Timeline (48 h+ Pre-Aged 8% Pre-Gel + Undisturbed Top + 50–60 °C Oven)
            </span>
            <span className="text-[10px] font-mono text-indigo-200">
              Zero Stirring Before Top 10 rpm Reading!
            </span>
          </div>
          <div className="overflow-x-auto bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-[11px]">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-3 py-2 font-semibold">Time / Cup</th>
                  <th className="px-3 py-2 font-semibold">What You Do (25–30 °C · 70 mm Groove)</th>
                  <th className="px-3 py-2 font-semibold">What Passing Looks Like</th>
                  <th className="px-3 py-2 font-semibold">If It Fails</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-3 py-2 font-mono font-bold text-slate-900">0 h (Cooled HSD)</td>
                  <td className="px-3 py-2 text-slate-700">
                    Cool batch to 25–30 °C → run quick 10 → 100 rpm + pour 3 covered 200 mL cups (24/48/72 h) + 1 sealed glass jar (50–55 °C).
                  </td>
                  <td className="px-3 py-2 text-emerald-900 font-medium">
                    Hegman &lt; 10 µm · Zero air foam · Smooth 10 → 100 rpm drop.
                  </td>
                  <td className="px-3 py-2 text-slate-700">
                    Do NOT lock final WBS% at 0 h — wait for 24 h shear rebuild!
                  </td>
                </tr>
                <tr className="bg-slate-50/50">
                  <td className="px-3 py-2 font-mono font-bold text-slate-900">24 h (True Baseline)</td>
                  <td className="px-3 py-2 text-slate-700">
                    Scan <strong>Undisturbed Cup #1</strong> @ 10 → 100 rpm (70 mm groove).
                  </td>
                  <td className="px-3 py-2 text-emerald-900 font-medium">
                    Often +5–22% above 0 h · 10 rpm ≥ 1,200–2,500 · Ratio 3.0–5.0:1.
                  </td>
                  <td className="px-3 py-2 text-rose-800 font-medium">
                    10 rpm &lt; 500–650 mPa·s? Boost 8% WBS Pre-Gel immediately!
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-mono font-bold text-slate-900">48 h &amp; 72 h (Idle)</td>
                  <td className="px-3 py-2 text-slate-700">
                    Scan <strong>Undisturbed Cups #2 &amp; #3</strong> @ 10 rpm first (NO stirring!), then probe floor w/ steel spatula.
                  </td>
                  <td className="px-3 py-2 text-emerald-900 font-medium">
                    Undisturbed top 10 rpm matches 24 h (±10%) · Spatula feels zero bottom bed.
                  </td>
                  <td className="px-3 py-2 text-rose-800 font-medium">
                    Top drops &gt; 20% or watery pool → soft sediment / syneresis (+0.15–0.25% Pre-Gel).
                  </td>
                </tr>
                <tr className="bg-amber-50/40">
                  <td className="px-3 py-2 font-mono font-bold text-amber-950">7 d / 14 d @ 50–55 °C</td>
                  <td className="px-3 py-2 text-slate-700">
                    Cool sealed glass jar back to 25 °C (2–3 h) → scan <strong>Undisturbed Top 10 rpm</strong> → spatula probe → stir 30 s &amp; check recovery.
                  </td>
                  <td className="px-3 py-2 text-emerald-900 font-medium">
                    Stays ±10–15% of 24 h (≤ ±5 KU) · Zero hard floor cake · Silky Torque (±0.2%).
                  </td>
                  <td className="px-3 py-2 text-rose-800 font-medium">
                    Soft pillow = add 8% Pre-Gel; Hard cake / ±2–5% Torque flickers = boost DELTA-S + use 2 µm Talc!
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
