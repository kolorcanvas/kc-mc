"use client";

import React from "react";
import Link from "next/link";

interface HumectantGuidePanelProps {
  /** Whether to show the external link to AkzoNobel's study guide tab */
  showAkzoLink?: boolean;
}

const HUMECTANT_LADDER_ROWS = [
  {
    humPct: "10% PEG + PPG",
    subPct: "(+ ~4% DELTA-S = 14% non-evaporating liquids)",
    sealed24h: "2,900 mPa·s @ 10 rpm · Thinning ratio 4.3:1",
    sealedSub: "Looks thick in closed cup, hides drying problem",
    openAir24h: "Spikes +60% to > 5,000 mPa·s (or EEEE motor overload skin)",
    openAirSub: "Top flashes dry → open 30 mL syringe tip plugs",
    paintAndFilm: "White wall paint < 5 KU drop · 75 µm film dries hard",
    paintSub: "Paint stays thick & hard, but nozzles block",
    verdict: "❌ UNDER-DOSED",
    verdictSub: "Crusts & blocks open nozzle tips",
    rowTone: "bg-rose-50/45",
  },
  {
    humPct: "15% PEG + PPG",
    subPct: "(+ ~4% DELTA-S = 19% non-evaporating liquids)",
    sealed24h: "2,450 → 640 mPa·s (10 → 100 rpm · Ratio 3.8:1)",
    sealedSub: "Zero pigment settling & zero top oil film",
    openAir24h: "2,620 mPa·s (+7% only!) — stays wet & smooth",
    openAirSub: "No skin or crust after 24 h open air",
    paintAndFilm: "White paint drops ~4–6 KU · 1 coat (75 µm) dries hard",
    paintSub: "95 KU white paint stays ~90 KU; non-tacky overnight",
    verdict: "✅ SWEET SPOT",
    verdictSub: "Standard / Low-Tint POS floor",
    rowTone: "bg-emerald-50/60",
  },
  {
    humPct: "18–20% PEG + PPG",
    subPct: "(+ ~4% DELTA-S = 22–24% non-evaporating liquids)",
    sealed24h: "2,150 → 560 mPa·s (10 → 100 rpm · Ratio 3.8:1)",
    sealedSub: "Holds heavy pigments; flows fast in pump",
    openAir24h: "2,180 mPa·s (+1–3%) · Syringe score 4–5/5 clean",
    openAirSub: "Wet drop only on tip, zero stalactite icicle",
    paintAndFilm: "White paint drops < 8 KU · 75 µm coat passes hardness",
    paintSub: "No wall sagging & scratch-hard after drying",
    verdict: "✅ IDEAL TARGET",
    verdictSub: "Best all-climate Z-VOC balance",
    rowTone: "bg-emerald-50/80",
  },
  {
    humPct: "22% PEG + PPG",
    subPct: "(+ ~4% DELTA-S = 26% non-evaporating liquids)",
    sealed24h: "1,650 → 490 mPa·s (Ratio 3.4:1 — nearing max limit)",
    sealedSub: "Safe only if pigment+Talc solids are high",
    openAir24h: "1,620 mPa·s (very wet; watch high PPG for top sheen)",
    openAirSub: "Must keep Solids : Liquids ≥ 0.8 : 1",
    paintAndFilm: "White paint drops ~8–10 KU · Near film softness limit",
    paintSub: "Deep-tone 8–10% tinting nears max 10 KU wall drop",
    verdict: "⚠️ UPPER EDGE",
    verdictSub: "Do not push further unless solids are high",
    rowTone: "bg-amber-50/45",
  },
  {
    humPct: "26% PEG + PPG",
    subPct: "(+ ~4% DELTA-S = 30% non-evaporating liquids)",
    sealed24h: "580 mPa·s @ 10 rpm + amber PPG bleed (-45% top drop)",
    sealedSub: "Too thin at rest → pigments settle on floor",
    openAir24h: "Never crusts, BUT pigments cake at jar bottom!",
    openAirSub: "Excess PPG floats as shiny oil on top",
    paintAndFilm: "White paint crashes > 15 KU · Dried 75 µm stays sticky!",
    paintSub: "95 KU paint drops < 80 KU (sags) + fails nail press & water drop",
    verdict: "❌ OVER-DOSED",
    verdictSub: "Breaks ≤ 28% Akzo cap & ruins wall paint",
    rowTone: "bg-rose-50/60",
  },
];

export default function HumectantGuidePanel({
  showAkzoLink = true,
}: HumectantGuidePanelProps) {
  return (
    <div
      id="humectant-demand-guide"
      className="scroll-mt-20 space-y-3.5 text-xs"
    >
      {/* Top Plain-English Intuition Banner */}
      <div className="rounded-xl border border-indigo-200 bg-white p-3 sm:p-3.5 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-indigo-950 text-xs sm:text-sm">
            Why Humectant Uses a &ldquo;Goldilocks U-Curve&rdquo; (Unlike Surfactant&apos;s Single Drop)
          </span>
          {showAkzoLink && (
            <Link
              href="/viscosity-docs?tab=akzo#humectant-demand-guide"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-bold bg-teal-800 hover:bg-teal-700 text-white px-2.5 py-0.5 rounded inline-flex items-center gap-1"
            >
              Open Full AkzoNobel Humectant Guide →
            </Link>
          )}
        </div>
        <p className="text-[11px] leading-relaxed text-slate-700">
          <strong>DELTA-S 5225</strong> coats solid pigment grains, whereas <strong>Humectant (PEG 400 + PPG 725)</strong> stays in the water forever (<em>never evaporates</em>) to balance two opposite rules: too little lets open nozzles dry/crust, while too much thins Bentone WBS clay, floats an oily yellow-amber top layer (<em>separated PPG 725 / free surfactant / defoamer</em>), turns tinted white paint runny (<span className="font-mono">&gt; 10 KU</span> drop), and leaves dried wall paint permanently sticky! Stay inside{" "}
          <strong>15–22% PEG+PPG</strong> (keeping <strong>Humectant + DELTA-S ≤ 24–28%</strong> and <strong>Dry Solids ÷ Non-Evaporating Liquids = 0.8 to 2.75 : 1</strong>).
        </p>
      </div>

      {/* SVG Goldilocks U-Curve + PEG:PPG Split Cards */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Left: Visual SVG Graph */}
        <div className="lg:col-span-6 rounded-xl border border-indigo-200 bg-white p-3 flex flex-col justify-between space-y-1.5">
          <div className="text-xs font-bold text-slate-900">
            Visual &ldquo;Goldilocks U-Curve&rdquo; for Humectant Load (PEG 400 + PPG 725 %)
          </div>
          <svg
            viewBox="0 0 440 225"
            className="w-full h-auto"
            role="img"
            aria-label="Humectant Dosage Goldilocks U-Curve showing nozzle drying risk below 15% and paint tackiness and settling risk above 22-24%"
          >
            <line x1="46" y1="22" x2="46" y2="176" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="46" y1="176" x2="420" y2="176" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="46" y1="138" x2="420" y2="138" stroke="#e2e8f0" strokeDasharray="3 3" />
            <line x1="46" y1="92" x2="420" y2="92" stroke="#e2e8f0" strokeDasharray="3 3" />
            <line x1="46" y1="48" x2="420" y2="48" stroke="#e2e8f0" strokeDasharray="3 3" />

            <rect x="200" y="24" width="110" height="151" fill="#d1fae5" opacity="0.65" rx="4" />
            <text x="255" y="38" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#065f46">
              SWEET SPOT (15–22%)
            </text>

            <text
              x="14"
              y="100"
              textAnchor="middle"
              fontSize="9.2"
              fontWeight="bold"
              fill="#475569"
              transform="rotate(-90 14 100)"
            >
              Problem Risk (Crust vs. Paint Crash)
            </text>

            <polyline
              fill="none"
              stroke="#be123c"
              strokeWidth="2.8"
              strokeDasharray="6 3"
              strokeLinejoin="round"
              points="64,34 115,52 162,92 205,148 255,163 308,166 392,167"
            />
            <polyline
              fill="none"
              stroke="#b45309"
              strokeWidth="2.8"
              strokeLinejoin="round"
              points="64,166 115,165 162,163 205,158 255,151 308,122 362,66 400,32"
            />

            <circle cx="255" cy="157" r="5.5" fill="#059669" stroke="#ffffff" strokeWidth="1.5" />
            <text x="255" y="144" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065f46">
              18–20% Ideal
            </text>

            <text x="116" y="60" textAnchor="middle" fontSize="8.3" fontWeight="bold" fill="#be123c">
              Dry Crust / +30–200% Spike
            </text>
            <text x="366" y="56" textAnchor="middle" fontSize="8.3" fontWeight="bold" fill="#b45309">
              Settling · Bleed · Tacky Wall!
            </text>

            <text x="64" y="191" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#334155">0–5%</text>
            <text x="138" y="191" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#334155">10%</text>
            <text x="205" y="191" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065f46">15%</text>
            <text x="255" y="191" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065f46">18%</text>
            <text x="308" y="191" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065f46">22%</text>
            <text x="385" y="191" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#b45309">26%+</text>

            <text x="235" y="210" textAnchor="middle" fontSize="9.2" fontWeight="bold" fill="#334155">
              Total Humectant (PEG 400 + PPG 725 %) · Keep Combined w/ DELTA-S ≤ 24–28%
            </text>
          </svg>
          <p className="text-[10.5px] leading-snug text-slate-600">
            <strong>Graph Clue:</strong> Below <strong>15%</strong>, tips crust &amp; open-cup <span className="font-mono">10 rpm</span> jumps. Above <strong>22–24%</strong> (or <strong>&gt; 28%</strong> w/ DELTA-S), paste settles, oil bleeds, tinted white paint loses <span className="font-mono">&gt; 10 KU</span>, and dried wall paint stays sticky.
          </p>
        </div>

        {/* Right: PEG+PPG Pair + 3 Status Cards (with concise inline small-text explanations) */}
        <div className="lg:col-span-6 space-y-2 text-[11px] leading-snug">
          <div className="rounded-xl border border-teal-300 bg-teal-50/70 p-2.5 space-y-0.5">
            <div className="font-bold text-teal-950 text-xs">
              Why Pair PEG 400 + PPG 725 (7:3 to 3:7) — Never Pure PEG 400 Alone
            </div>
            <p className="text-slate-700 text-[10.5px]">
              In <strong>EP 2 716 721 A1 (Ex. 3 vs. Comp. Ex. B)</strong>, pure PEG 400 grew gummy &ldquo;stalactite&rdquo; icicles on open tips (<span className="font-mono font-bold text-rose-800">0–1/5 fail</span>). Adding <strong>PPG 725</strong> breaks gummy strings so open nozzles score <strong>4–5/5 clean</strong> (like your <span className="font-mono">16% PEG + 6% PPG</span> Base).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            <div className="bg-white border-2 border-rose-300 rounded-lg p-2.5 space-y-0.5">
              <div>
                <strong className="text-rose-950">1. Under-Dosed (&lt; 10–12%):</strong> Top flashes dry in air → undisturbed{" "}
                <span className="font-mono">10 rpm</span> spikes <strong>+30% to +200%+</strong> (or <span className="font-mono">EEEE</span> motor overload).
              </div>
              <div className="text-[10px] text-slate-600">
                <em>Means:</em> Open 18–24 h cup or 30 mL syringe forms a crust/plug; Ratio &gt; 2.75:1 (too much dry powder vs. humectant+DELTA-S).
              </div>
            </div>

            <div className="bg-white border-2 border-emerald-400 rounded-lg p-2.5 space-y-0.5">
              <div>
                <strong className="text-emerald-950">2. Sweet Spot ✅ (15–22% · + DELTA-S ≤ 24–28%):</strong> Open 24 h cup shifts{" "}
                <strong>≤ &plusmn;10–15%</strong>, nozzle scores <strong>4–5/5</strong>, paint drops <strong>&lt; 10 KU</strong> &amp; dries hard!
              </div>
              <div className="text-[10px] text-slate-600">
                <em>Plain meaning:</em> <strong>4–5/5 tip</strong> = only a clean wet drop in syringe test (no crust); <strong>&lt; 10 KU drop</strong> = mixing 8–10% tint into 95 KU white paint keeps it ≥ 86 KU; <strong>75 µm coat</strong> (~1 normal coat) cures non-sticky overnight!
              </div>
            </div>

            <div className="bg-white border-2 border-amber-300 rounded-lg p-2.5 space-y-0.5">
              <div>
                <strong className="text-amber-950">3. Over-Dosed (&gt; 24–28% Combined):</strong> Sealed <span className="font-mono">10 rpm</span> falls{" "}
                <strong>&lt; 650–1,000 mPa·s</strong>, excess PPG 725 / surfactant separates as a shiny oily yellow-amber film on top (<span className="font-mono">-30% to -60%</span> top drop), paint loses <span className="font-mono">&gt; 10 KU</span> &amp; dries tacky!
              </div>
              <div className="text-[10px] text-slate-600">
                <em>Why:</em> Extra PEG/PPG never evaporates — it ruins wall paint thickness (sags on roller), softens the dried 75 µm film, and blisters fast under a drop of water.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top-Layer Visual Check: Clear Water Puddle vs Oily Yellow-Amber Film */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 text-[11px] leading-snug">
        <div className="rounded-xl border border-sky-300 bg-sky-50/70 px-3.5 py-2.5">
          <strong className="text-sky-950">Clear, Watery Puddle on Top = Water Syneresis:</strong>{" "}
          <span className="text-slate-700">
            Looks like plain clear water sitting on the paste surface. <strong>Fix:</strong> add{" "}
            <span className="font-mono font-semibold">+0.15–0.20% Bentone WBS Pre-Gel</span> or trim excess free water.
          </span>
        </div>
        <div className="rounded-xl border border-amber-300 bg-amber-50/80 px-3.5 py-2.5">
          <strong className="text-amber-950">Shiny, Oily Yellow-Amber Layer on Top = PPG 725 / Free Surfactant / Defoamer Bleeding:</strong>{" "}
          <span className="text-slate-700">
            Makes undisturbed top <span className="font-mono font-semibold">10 rpm</span> drop{" "}
            <strong>-30% to -60%</strong> because the oily film slips against the spindle! <strong>Fix:</strong> cut back excess{" "}
            <strong>PPG 725</strong> (keep <span className="font-mono">PEG : PPG</span> between{" "}
            <span className="font-mono">7:3</span> and <span className="font-mono">3:7</span>) and keep{" "}
            <span className="font-mono font-semibold">DELTA-S ≤ 13%</span>.
          </span>
        </div>
      </div>

      {/* 4-Step Bench SOP (Compact w/ inline plain explanations) */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2">
        <div className="font-bold text-slate-900 text-xs">
          Step-by-Step 4-Part Bench Test Using Your ViscoQC 300 (RH3 / RH4 + 200 mL Cup)
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4 text-[11px] leading-snug">
          <div className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1">
            <div className="font-bold text-indigo-950">Step 1 · Fix DELTA-S &amp; WBS First</div>
            <p className="text-slate-700">
              Split one batch into 3–4 cups (<span className="font-mono">150–200 g</span>), changing ONLY{" "}
              <strong>PEG 400 + PPG 725</strong> (<span className="font-mono">10, 15, 19, 25%</span>) vs. DM water.
            </p>
            <p className="text-[10px] text-slate-500">Isolates humectant effect cleanly without changing pigment dispersion.</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1">
            <div className="font-bold text-indigo-950">Step 2 · Sealed 24 h Can Hold</div>
            <p className="text-slate-700">
              Scan <span className="font-mono">10 → 100 rpm</span> @ <span className="font-mono">70 mm</span> groove: keep{" "}
              <strong>10 rpm ≥ 1,200–2,500 mPa·s</strong> (Ratio <strong>3–5:1</strong>) &amp; zero top oil.
            </p>
            <p className="text-[10px] text-slate-500">Catches over-dosed thinning or PPG separation before opening.</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1">
            <div className="font-bold text-indigo-950">Step 3 · Open-Air 18–24 h Crust Test</div>
            <p className="text-slate-700">
              Leave <span className="font-mono">~150 g</span> uncovered 18–24 h (+ 30 mL open syringe, ¶0103): undisturbed{" "}
              <span className="font-mono">10 rpm</span> stays <strong>≤ &plusmn;10–15%</strong>, tip <strong>4–5/5</strong>.
            </p>
            <p className="text-[10px] text-slate-500">Score 0–1 = blocked/icicle crust; 4–5 = clean wet drop on nozzle.</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1">
            <div className="font-bold text-indigo-950">Step 4 · Wall Paint &amp; 75 µm Dry Film</div>
            <p className="text-slate-700">
              Mix <strong>8–10%</strong> tint into 95 KU white paint (drop <strong>&lt; 10 KU</strong>) &amp; draw 1 coat (<span className="font-mono">75 µm</span>) on glass: dries non-sticky overnight!
            </p>
            <p className="text-[10px] text-slate-500">Press nail + put 1 water drop to verify no sticky grease or early blistering.</p>
          </div>
        </div>
      </div>

      {/* Illustrative Humectant Ladder Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="bg-slate-900 px-4 py-2 text-white flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold">
            Illustrative Humectant Ladder (Assuming ~4% Active DELTA-S 5225 + 0.5–0.8% Bentone WBS)
          </span>
          <span className="text-[10px] font-mono text-slate-300">
            ViscoQC 300 @ 25 °C (70 mm Cup · RH3/RH4) + Stormer + Glass Panel
          </span>
        </div>
        <div className="overflow-x-auto bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-left text-[11px]">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-3 py-2 font-semibold">Humectant Dose</th>
                <th className="px-3 py-2 font-semibold">Sealed 24 h ViscoQC (In-Can)</th>
                <th className="px-3 py-2 font-semibold">Open-Air 18–24 h (Nozzle Check)</th>
                <th className="px-3 py-2 font-semibold">Wall Paint &amp; 1-Coat (75 µm) Dry Film</th>
                <th className="px-3 py-2 font-semibold">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {HUMECTANT_LADDER_ROWS.map((r, idx) => (
                <tr key={idx} className={`align-top ${r.rowTone}`}>
                  <td className="px-3 py-2">
                    <div className="font-mono font-bold text-slate-900">{r.humPct}</div>
                    <div className="text-[10px] text-slate-500">{r.subPct}</div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="text-slate-800">{r.sealed24h}</div>
                    <div className="text-[10px] text-slate-500">{r.sealedSub}</div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="font-medium text-indigo-950">{r.openAir24h}</div>
                    <div className="text-[10px] text-slate-500">{r.openAirSub}</div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="text-slate-700">{r.paintAndFilm}</div>
                    <div className="text-[10px] text-slate-500">{r.paintSub}</div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="font-bold text-slate-900">{r.verdict}</div>
                    <div className="text-[10px] text-slate-600">{r.verdictSub}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
