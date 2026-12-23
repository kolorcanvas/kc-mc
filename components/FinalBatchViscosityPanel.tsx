"use client";

import { ExternalLink } from "lucide-react";

interface FinalBatchViscosityPanelProps {
  variant: "extender40" | "lowTint25";
  sectionNumber?: string;
}

const STORMER_SPECS = [
  {
    temp: "Room / Shop Temp (25–30 °C) · Main Daily QC",
    reading: "70 – 85 KU (Acceptable: 60 – 90 KU)",
    meaning: "(Ideal normal stiffness so machine dispenses smoothly all year)",
    tooLow:
      "< 60 KU: Too watery — powder settles at bottom, clear liquid forms on top, and nozzles drip.",
    tooHigh:
      "> 90 KU: Fine today, but traps air bubbles when stirred and will likely cross 120 KU in winter!",
  },
  {
    temp: "Cold / Winter (< 10–20 °C · Fridge Test)",
    reading: "Goal ≤ 90 KU · Hard Limit ≤ 120 KU",
    meaning: "(Paste thickens in cold weather; POS pumps cannot push above 120 KU)",
    tooLow:
      "Not an issue in winter — pumps easily on cold mornings (just check 45–50 °C stays ≥ 60 KU).",
    tooHigh:
      "> 120 KU: Dispenser pump stalls, sucks air pockets, and gives wrong shade quantities!",
  },
  {
    temp: "Hot / Summer (45–50 °C · Warm Test)",
    reading: "Minimum ≥ 60 KU (Never below 60 KU)",
    meaning: "(Paste thins in heat; keeps heavy powder floating so tips never leak)",
    tooLow:
      "< 60 KU: Open machine tips drip onto paint cans and Talc/Oxides pack hard at bottom.",
    tooHigh:
      "> 95 KU at 50 °C: Over-gelled (too much Bentone WBS) — will freeze past 120 KU when cooled.",
  },
];

const VISCOQC_SPECS = [
  {
    speed: "10 rpm (Low Speed — Rest)",
    spindle: "RH3 (for 25% / light pastes) or RH4 (for 40% organics, oxides & drums)",
    reading: "~1,200 – 2,500 (25% / light) · ~1,800 – 3,500 (Full POS like AP Blue) · ~2,000 – 4,500 (Oxides) · Akzo LSV Cap 6,000",
    meaning: "(AkzoNobel EP2716721A1 LSV Pref ≤ 6,000 / Sweet Spot 650–4,000 mPa·s: holds powder up & locks nozzle tip)",
    tooLow:
      "< 500–650 mPa·s: No rest gel — heavy Talc/pigment sinks in storage & colorant drips out of tips.",
    tooHigh:
      "> 6,000 mPa·s (Akzo EP2716721A1 LSV ceiling): Too jelly-thick at rest — causes pressure spikes & inaccurate first drop.",
  },
  {
    speed: "30 – 50 rpm (Mid Speed — Stirring)",
    spindle: "RH3 or RH4 (keep screen Torque 15% – 85%)",
    reading: "~500 – 1,000 (25% / light) · ~1,000 – 1,850 (Full POS / Oxides · AP Blue 1,726 · Delta Mid Ref 1,075–1,864)",
    meaning: "(How easily canister blades stir it & air escapes — Delta & AP Deep Blue verify this mid-shear zone)",
    tooLow:
      "< 400 mPa·s: Thin watery swirl — risk of clear water layer separating at top.",
    tooHigh:
      "> 2,000 mPa·s: Too heavy/sludgy — traps tiny air bubbles when mixing & pumps slowly.",
  },
  {
    speed: "100 rpm (Fast Speed — Pumping)",
    spindle: "RH3 or RH4 (same spindle used above)",
    reading: "~350 – 750 (25% / light · RH3) · ~500 – 950 (Full POS like AP Blue 913.6 & Oxides · RH4)",
    meaning: "(Scaled down from AkzoNobel EP2716721A1 10,000 s⁻¹ HSV + Glidden US 5,340,394 valve shear — drops 3–4× from 10 rpm)",
    tooLow:
      "< 200 mPa·s: Too runny when pushed — slips past piston seals (wrong ml dose) & spits on shutoff.",
    tooHigh:
      "> 1,100 mPa·s: Stiff even when pumped — wears out valve seals, overloads A3-Max motor, fails < 20 °C 120 KU cap.",
  },
  {
    speed: "Shear Ratio (10 rpm ÷ 100 rpm)",
    spindle: "Compare 10 rpm reading ÷ 100 rpm reading",
    reading: "3.0 : 1  to  5.0 : 1  (e.g. 1,800 ÷ 450 = 4.0 : 1)",
    meaning: "(Proves Bentone WBS is working: thick when resting, smooth syrup when pumped)",
    tooLow:
      "< 2.0 : 1: Either settles when still (low WBS) OR stays heavy during pumping (too much HEC).",
    tooHigh:
      "> 6.5 : 1: Very strong jelly snap — check first-drop accuracy after resting 24 h.",
  },
];

export default function FinalBatchViscosityPanel({
  variant,
  sectionNumber = "7B",
}: FinalBatchViscosityPanelProps) {
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      <div className="px-4 py-2.5 bg-emerald-950 text-white flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-sm">
          {sectionNumber}. Final Finished Colorant Readings — Stormer (KU) &amp; Anton Paar ViscoQC 300 (RH Spindles)
        </span>
        <span className="text-[10px] font-mono bg-emerald-900 border border-emerald-700 px-2 py-0.5 rounded">
          Wait 24 h After Mixing · Check Only These Two Machines
        </span>
      </div>

      <div className="p-4 space-y-4 text-xs">
        {/* Why Both Pages Share the Same Finished Target */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div
            className={`lg:col-span-6 rounded-xl p-3.5 border ${
              variant === "extender40"
                ? "bg-teal-50/70 border-teal-300"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            <div className="font-bold text-teal-950 text-xs mb-1">
              Route A (40% Extender Page): After Blending With Pidifine Paste + Water
            </div>
            <p className="text-[11px] text-slate-700 leading-relaxed">
              Your neat <strong>40% Extender drum</strong> sits thicker (<strong>4,560 → 1,074 mPa·s</strong>) because it
              still has to carry heavy Pidifine paste + water later. Once blended at <strong>20–32.5%</strong> into
              Pidifine paste + PEG/water, the <strong>final colorant</strong> drops right back to{" "}
              <strong>~23–28% solids &amp; ~0.40–0.65% WBS</strong>—so the finished batch must read the{" "}
              <strong>exact Stormer KU &amp; ViscoQC 300 numbers below</strong>.
            </p>
          </div>

          <div
            className={`lg:col-span-6 rounded-xl p-3.5 border ${
              variant === "lowTint25"
                ? "bg-emerald-50/70 border-emerald-300"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            <div className="font-bold text-emerald-950 text-xs mb-1">
              Route B (1% Pidifine Page): 25% Ready Base + 1%–5% Paste
            </div>
            <p className="text-[11px] text-slate-700 leading-relaxed">
              Because <strong>95%–99%</strong> of the can is already the Ready Base (no big water/paste dilution later),
              the <strong>25% Ready Base</strong> is formulated straight to <strong>~25.6–27.8% solids &amp; 0.62–0.64% WBS</strong>.
              So both Route A (after blending) and Route B land on the{" "}
              <strong>exact same Stormer KU &amp; ViscoQC 300 targets below!</strong>
            </p>
          </div>
        </div>

        {/* MACHINE 1: STORMER VISCOMETER (KU) */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-3.5 py-2 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-xs">
              Machine 1: Stormer Viscometer Readings (Krebs Units — KU) · Wait 24 Hours Before Final Check
            </span>
            <span className="text-[10px] text-teal-300 font-mono">Standard 200 rpm Paddle · Check @ 3 Temps</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-[11px]">
              <thead>
                <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2 px-3 w-[22%]">Test Temperature</th>
                  <th className="py-2 px-2.5 w-[24%]">Exact Reading on Stormer Screen</th>
                  <th className="py-2 px-2.5 w-[27%] text-amber-900">What Happens If Too Low</th>
                  <th className="py-2 px-3 w-[27%] text-red-900">What Happens If Too High</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {STORMER_SPECS.map((r) => (
                  <tr key={r.temp} className="hover:bg-slate-50/70 align-top">
                    <td className="py-2 px-3 font-bold text-slate-900">{r.temp}</td>
                    <td className="py-2 px-2.5">
                      <span className="font-mono font-bold text-teal-900 block">{r.reading}</span>
                      <span className="text-[10px] text-slate-500">{r.meaning}</span>
                    </td>
                    <td className="py-2 px-2.5 text-slate-700 bg-amber-50/25">{r.tooLow}</td>
                    <td className="py-2 px-3 text-slate-700 bg-rose-50/25">{r.tooHigh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* MACHINE 2: ANTON PAAR VISCOQC 300 (RH2 - RH7 SPINDLES) */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-3.5 py-2 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-xs">
              Machine 2: Anton Paar ViscoQC 300 Readings (mPa·s &amp; Torque %) @ 25–30 °C
            </span>
            <span className="text-[10px] text-emerald-300 font-mono">
              Attach RH3 or RH4 · Keep Torque % Inside 15%–85%
            </span>
          </div>

          {/* Simple First-Time Spindle Picker Guide */}
          <div className="px-3.5 py-3 bg-sky-50/70 border-b border-sky-200 text-[11px] text-slate-800 space-y-2.5">
            <div>
              <strong className="text-sky-950">How to Pick Your Spindle (RH2 to RH7) Without Guessing:</strong> Run a{" "}
              <strong>10 → 30 → 50 → 100 rpm</strong> scan and check the <strong>Torque %</strong> shown on the screen:
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div className="bg-white border border-emerald-200 rounded-lg p-2.5 space-y-1">
                <div className="font-bold text-emerald-950 text-[11px]">
                  Use Spindle RH3 (SMC 10.0) — For Thinner Batches
                </div>
                <ul className="text-[10.5px] text-slate-700 list-disc pl-4 space-y-0.5 leading-relaxed">
                  <li>
                    <strong>ALL 12 Colors in 25% Ready Base (1–5% Paste):</strong>{" "}
                    <span className="font-mono text-emerald-900">
                      P 721, P 701, P 709, P 755, P 783, P 705, P 748, P 751, P 765, P 731, P 768, P 791
                    </span>{" "}
                    (since 95–99% of the batch is 25% Ready Base, RH4 drops below 15% torque at 10 rpm; RH3 keeps 10–100 rpm accurate!)
                  </li>
                  <li>
                    <strong>40% Extender + Organic POS Pastes (~22–26% solids):</strong>{" "}
                    <span className="font-mono text-emerald-900">
                      P 765 (PB15:3), P 731 (PG7), P 748 (PR112), P 751 (PR8), P 705 (PR254), P 791 (PV23), P 768 (PBk7)
                    </span>{" "}
                    <em>(If dense P 768 hits &gt;85% torque at 100 rpm on RH3, switch to RH4)</em>
                  </li>
                </ul>
              </div>

              <div className="bg-white border border-teal-200 rounded-lg p-2.5 space-y-1">
                <div className="font-bold text-teal-950 text-[11px]">
                  Use Spindle RH4 (SMC 20.0) — For Thicker Oxides, Yellows &amp; Drums
                </div>
                <ul className="text-[10.5px] text-slate-700 list-disc pl-4 space-y-0.5 leading-relaxed">
                  <li>
                    <strong>Heavy Iron Oxides (0% Talc · High Solids):</strong>{" "}
                    <span className="font-mono text-teal-900">P 721 (PR101 Red Oxide), P 701 (PY42 Yellow Oxide)</span>{" "}
                    (high SG 4.0–5.1 &amp; 48–52% pigment; P 701 SDS sits near 100–110 KU)
                  </li>
                  <li>
                    <strong>Full-Bodied Medium Yellows (w/ 40% Extender):</strong>{" "}
                    <span className="font-mono text-teal-900">
                      P 709 (PY74 — 20% inherited solids), P 755 (PY154), P 783 (PY83)
                    </span>{" "}
                    (~27–29% particulate solids; often push past 85% torque on RH3 at 100 rpm)
                  </li>
                  <li>
                    <strong>Bulk Master Drums (Before Mixing):</strong> Neat{" "}
                    <span className="font-mono text-teal-900">Universal 40% Talc</span> (already proven 22.8–53.7%
                    torque on RH4!) &amp; <span className="font-mono text-teal-900">Easy-Pour 30% Base</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[10px] font-mono">
              <span className="bg-white border border-emerald-300 text-emerald-900 px-2 py-0.5 rounded font-semibold">
                ✅ Torque 15% – 85% = Accurate! Record reading
              </span>
              <span className="bg-white border border-amber-300 text-amber-900 px-2 py-0.5 rounded">
                ⚠️ Torque &lt; 15% (too thin, e.g. 1% tint @ 10 rpm) → Step DOWN to RH2 (SMC 4.0)
              </span>
              <span className="bg-white border border-rose-300 text-rose-900 px-2 py-0.5 rounded">
                ⚠️ Torque &gt; 85% (too thick, e.g. 60% Talc concentrate) → Step UP to RH5 / RH6 / RH7
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-[11px]">
              <thead>
                <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2 px-3 w-[18%]">ViscoQC Speed (rpm)</th>
                  <th className="py-2 px-2.5 w-[28%]">Exact Reading to See (mPa·s)</th>
                  <th className="py-2 px-2.5 w-[27%] text-amber-900">What Happens If Too Low</th>
                  <th className="py-2 px-3 w-[27%] text-red-900">What Happens If Too High</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {VISCOQC_SPECS.map((v) => (
                  <tr key={v.speed} className="hover:bg-slate-50/70 align-top">
                    <td className="py-2 px-3 font-bold text-slate-900">
                      {v.speed}
                      <span className="block font-normal text-[10px] text-teal-800 mt-0.5">{v.spindle}</span>
                    </td>
                    <td className="py-2 px-2.5">
                      <span className="font-mono font-bold text-emerald-950 block">{v.reading}</span>
                      <span className="text-[10px] text-slate-500">{v.meaning}</span>
                    </td>
                    <td className="py-2 px-2.5 text-slate-700 bg-amber-50/25">{v.tooLow}</td>
                    <td className="py-2 px-3 text-slate-700 bg-rose-50/25">{v.tooHigh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Simple Lab Fix Strip */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-[11px] text-slate-700 leading-relaxed">
          <strong>Easy Lab Fix After 24 Hours:</strong> If Stormer reads <strong>&lt; 65 KU</strong> (or 10 rpm ViscoQC
          reads <strong>&lt; 1,000 mPa·s</strong>) → stir in <strong>+0.10–0.15% Bentone WBS Pre-Gel</strong> (holds
          particles up without ruining 100 rpm flow). If Stormer reads <strong>&gt; 90 KU</strong> at 25–30 °C (or 100 rpm
          ViscoQC reads <strong>&gt; 1,000 mPa·s</strong>) → cut Bentone WBS by <strong>0.10–0.20%</strong> on the next
          batch or adjust gently with DM water / PEG 400 inside your rulebook limits.
        </div>

        {/* BENCHMARK BANK A: ASIAN PAINTS DEEP BLUE (63 ap Deep Blue @ 25.5 °C) */}
        <div className="border border-indigo-200 rounded-xl overflow-hidden bg-white">
          <div className="px-3.5 py-2 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-xs">
              Commercial ViscoQC 300 Proof: Asian Paints Deep Blue (&quot;63 ap Deep Blue&quot; @ 25.5 °C · Spindle RH4)
            </span>
            <a
              href={encodeURI("/PDFs/viscosity results/asian_paints_deep_blue_25.5C.jpg")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-indigo-700 hover:bg-indigo-600 text-white font-semibold px-2.5 py-0.5 rounded text-[10px]"
            >
              Open Asian Paints Scan <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 border border-slate-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-1.5 px-2.5">ViscoQC Speed</th>
                      <th className="py-1.5 px-2 text-right text-indigo-950">Asian Paints Deep Blue (25.5 °C)</th>
                      <th className="py-1.5 px-2 text-right">Torque % (RH4)</th>
                      <th className="py-1.5 px-2 text-right text-emerald-900">Your 40% 2 µm (30 °C)</th>
                      <th className="py-1.5 px-2.5 text-right text-teal-900">Your 40% 5 µm (30 °C)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {[
                      ["10.0 rpm (Rest)", "3,480", "17.4% ✅", "4,560", "3,640"],
                      ["20.0 rpm", "2,230", "22.3% ✅", "2,780", "2,280"],
                      ["30.0 rpm (Mid)", "1,726", "25.9% ✅", "2,106", "1,753"],
                      ["40.0 rpm", "1,490", "29.8% ✅", "1,765", "1,465"],
                      ["50.0 rpm (Stir)", "1,316", "32.9% ✅", "1,544", "1,284"],
                      ["60 rpm", "1,194", "35.8% ✅", "1,397", "1,160"],
                      ["70 rpm", "1,100", "38.5% ✅", "1,283", "1,068"],
                      ["80 rpm", "1,025", "41.0% ✅", "1,200", "997.1"],
                      ["90 rpm", "964.6", "43.4% ✅", "1,131", "933.5"],
                      ["100 rpm (Pump)", "913.6", "45.7% ✅", "1,074", "891.6"],
                    ].map(([rpm, ap, tq, v2, v5]) => (
                      <tr key={rpm} className="hover:bg-slate-50">
                        <td className="py-1 px-2.5 font-sans font-semibold text-slate-900">{rpm}</td>
                        <td className="py-1 px-2 text-right font-bold text-indigo-950">{ap}</td>
                        <td className="py-1 px-2 text-right text-slate-600">{tq}</td>
                        <td className="py-1 px-2 text-right text-emerald-900">{v2}</td>
                        <td className="py-1 px-2.5 text-right text-teal-800">{v5}</td>
                      </tr>
                    ))}
                    <tr className="bg-indigo-50/70 font-bold">
                      <td className="py-1.5 px-2.5 font-sans text-indigo-950">Ratio (10 ÷ 100)</td>
                      <td className="py-1.5 px-2 text-right text-indigo-950">3.81 : 1</td>
                      <td className="py-1.5 px-2 text-right text-slate-500">—</td>
                      <td className="py-1.5 px-2 text-right text-emerald-950">4.25 : 1</td>
                      <td className="py-1.5 px-2.5 text-right text-teal-950">4.08 : 1</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-indigo-50/45 border border-indigo-200 rounded-lg p-3.5 space-y-2 text-[11px] text-slate-700 leading-relaxed">
              <div className="font-bold text-indigo-950 text-xs">
                What Asian Paints Deep Blue Just Proved for Your Lab
              </div>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>
                  <strong>Proven RH4 Torque Math:</strong> 913.6 mPa·s ÷ 45.7% = 2,000 (SMC 20.000 = <strong>RH4</strong>{" "}
                  — the exact same spindle used on your 40% Talc scans!).
                </li>
                <li>
                  <strong>Matches Our Finished Colorant Targets Number-for-Number:</strong> Rest <strong>3,480</strong>{" "}
                  (inside ~2,000–4,000 dense target) → 30 rpm <strong>1,726</strong> (right inside Delta&apos;s
                  1,075–1,864) → 100 rpm <strong>913.6</strong> (inside ~500–950 dense pump window) · Shear Ratio{" "}
                  <strong>3.81 : 1</strong>!
                </li>
                <li>
                  <strong>Temp Offset (25.5 °C vs 30 °C):</strong> Cooler 25.5 °C reads ~10–15% thicker, so Asian Paints
                  Deep Blue flows slightly thinner than your neat 40% 2 µm drum — almost identical to your 40% Extender{" "}
                  <em>after</em> dilution into P 765 (PB15:3)!
                </li>
                <li>
                  <strong>Upgrade Clue for 25% Ready Base:</strong> Running up to{" "}
                  <strong>~2,000–3,200 mPa·s @ 10 rpm</strong> and <strong>~600–900 mPa·s @ 100 rpm</strong> is still
                  dispenser-safe in Indian POS machines as long as Stormer stays <strong>≤ 90 KU</strong> (room) and{" "}
                  <strong>≤ 120 KU</strong> (&lt; 20 °C).
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* BENCHMARK BANK B: DELTA LAB VISCOSITY & STORAGE STABILITY BANK */}
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
          <div className="px-3.5 py-2 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-xs">
              Delta Lab Viscosity &amp; Storage Build Data Bank (Colorants Universal PPTX — Slides 4, 5, 6 &amp; 8)
            </span>
            <a
              href={encodeURI("/PDFs/delta/Colorants Universal.pptx.pdf")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold px-2.5 py-0.5 rounded text-[10px]"
            >
              Open Delta PPTX PDF <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="p-3.5 space-y-3">
            {/* CRITICAL STORAGE BUILD BANNER */}
            <div className="bg-amber-50 border border-amber-300 rounded-lg px-3.5 py-2 text-[11px] text-amber-950 leading-relaxed">
              <strong>Crucial Rule Confirmed by Delta Data — Bentone WBS Always Builds Viscosity Over Storage (+11.6% to +22.7%):</strong>{" "}
              In <strong>Slide 4</strong> (48% Yellow Oxide + <strong>1% Bentone WBS</strong>), viscosity rose from{" "}
              <strong>1,320 → 1,620 mPa·s (+22.7%)</strong> on storage; in <strong>Slide 6</strong> (20% Printex 300
              Carbon Black + <strong>0.2% Bentone WBS</strong>), it rose from <strong>1,075 → 1,200 mPa·s (+11.6%)</strong>.{" "}
              <strong>Always wait 24 hours after mixing before judging final Stormer KU or adding more WBS!</strong>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Delta Tables (Universal Slides 4-6 + Glycol-Free Slide 8) */}
              <div className="lg:col-span-7 space-y-3">
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 font-bold text-[11px] text-slate-900">
                    Delta Water-Based Universal Colorants (Slides 4, 5, 6 · Tested @ 31.8 °C)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px]">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                          <th className="py-1.5 px-2.5">Colorant &amp; Thickener</th>
                          <th className="py-1.5 px-2">Spindle &amp; Speed</th>
                          <th className="py-1.5 px-2 text-right">Initial (mPa·s)</th>
                          <th className="py-1.5 px-2.5 text-right">Storage Stability</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        <tr>
                          <td className="py-1.5 px-2.5 font-sans text-slate-900">
                            <strong>Yellow Oxide (48%)</strong> + 1% Bentone WBS · 2.5% DELTA-S 5225
                            <span className="block text-[10px] text-slate-500">
                              (Also: DELTA-S 5220 = 1,536 → 1,700 · DC-4075/4073 = 1,239 → 1,580)
                            </span>
                          </td>
                          <td className="py-1.5 px-2 font-sans font-semibold text-teal-900">SP4 · 60 rpm</td>
                          <td className="py-1.5 px-2 text-right font-bold">1,320</td>
                          <td className="py-1.5 px-2.5 text-right font-bold text-amber-800">1,620 (+22.7%)</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 px-2.5 font-sans text-slate-900">
                            <strong>PG 7 Green (32%)</strong> + 0.2% HEC · 10% DELTA-S 5225
                            <span className="block text-[10px] text-slate-500">
                              (Also: DC-4075 = 1,230 · DC-4073 = 1,536 · DC-4296 = 1,640)
                            </span>
                          </td>
                          <td className="py-1.5 px-2 font-sans font-semibold text-emerald-900">SP3 · 30 rpm</td>
                          <td className="py-1.5 px-2 text-right font-bold">1,864</td>
                          <td className="py-1.5 px-2.5 text-right text-slate-400">—</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 px-2.5 font-sans text-slate-900">
                            <strong>Printex 300 Black (20%)</strong> + 0.2% Bentone WBS · 8.5% DELTA-S 5225
                            <span className="block text-[10px] text-slate-500">
                              (Milled 90 min to 7 µm · DC-4075 25% = 665 → 850 · DC-4073 = 3,678)
                            </span>
                          </td>
                          <td className="py-1.5 px-2 font-sans font-semibold text-emerald-900">SP3 · 30 rpm</td>
                          <td className="py-1.5 px-2 text-right font-bold">1,075</td>
                          <td className="py-1.5 px-2.5 text-right font-bold text-amber-800">1,200 (+11.6%)</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 font-bold text-[11px] text-slate-900">
                    Delta Glycol-Free Pastes (Slide 8 · SP2, 30 rpm, 30.6 °C · Initial → After 200 hrs @ 60 °C)
                  </div>
                  <div className="p-2.5 grid grid-cols-2 sm:grid-cols-3 gap-1.5 font-mono text-[10px]">
                    {[
                      ["PR 254 (30% · no WBS)", "267 → 270"],
                      ["PV 23 (30% · no WBS)", "49 → 30"],
                      ["PY 74 (40% · no WBS)", "507 → 572"],
                      ["PG 7 (40% · no WBS)", "63 → 55"],
                      ["PB 15:3 (35% · no WBS)", "683 → 223"],
                      ["FW 200 Black (15%)", "Ford Cup"],
                      ["Yellow Ox 920 (55%+0.15 HEC)", "1,312 → 1,188"],
                      ["Red Ox 130M (60%+0.15 HEC)", "570 → 601"],
                      ["TiO₂ 822 (70%+0.15 HEC)", "1,620 → 2,068"],
                    ].map(([pig, val]) => (
                      <div key={pig} className="bg-slate-50 border border-slate-200 rounded px-2 py-1">
                        <span className="block font-sans text-[9.5px] text-slate-600">{pig}</span>
                        <strong className="text-slate-900">{val} mPa·s</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4 Key Takeaways From Delta */}
              <div className="lg:col-span-5 bg-teal-50/45 border border-teal-200 rounded-lg p-3.5 space-y-2 text-[11px] text-slate-700 leading-relaxed">
                <div className="font-bold text-teal-950 text-xs">
                  Four Lab Takeaways From Delta&apos;s Brookfield Sheets
                </div>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li>
                    <strong>1. Confirms Our Exact Spindle Split (RH4 vs RH3 vs RH2):</strong> Delta used{" "}
                    <strong>SP4 (60 rpm)</strong> for heavy <strong>Yellow Oxide (48%)</strong>,{" "}
                    <strong>SP3 (30 rpm)</strong> for <strong>Organics (PG 7 &amp; Printex 300)</strong>, and{" "}
                    <strong>SP2 (30 rpm)</strong> only on thin/unthickened Slide 8 pastes (49–683 mPa·s)—matching our{" "}
                    <strong>RH4 / RH3 / RH2</strong> rulebook!
                  </li>
                  <li>
                    <strong>2. Universal DELTA-S 5225 Zone (1,075–1,864 mPa·s @ 30–60 rpm):</strong> Yellow Oxide (1,320),
                    Black (1,075), and PG 7 (1,864) match both Asian Paints Deep Blue (<strong>1,726 @ 30 rpm</strong>)
                    and your 40% Talc base after paste dilution (~500–1,850 mPa·s).
                  </li>
                  <li>
                    <strong>3. Why Bentone WBS Needs a 24 h Wait:</strong> Storage increases of <strong>+11.6%</strong>{" "}
                    (0.2% WBS) to <strong>+22.7%</strong> (1.0% WBS) happen after milling—never trim KU too early right
                    off the dissolver.
                  </li>
                  <li>
                    <strong>4. Why Slide 8 Organics Read Thinner (30–683 mPa·s):</strong> Those glycol-free mixes contain{" "}
                    <strong>0% Talc, 0% WBS, 0% HEC</strong> for closed in-plant drums. POS tinting canisters with open
                    nozzles at 45–50 °C would drip at 50 mPa·s—so POS colorants add <strong>Talc 2 µm + WBS</strong>{" "}
                    to hold <strong>60–90 KU</strong>.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
