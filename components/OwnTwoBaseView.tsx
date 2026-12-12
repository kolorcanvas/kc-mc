"use client";

import { useState } from "react";
import AppNavbar from "./AppNavbar";
import { ExternalLink, Layers } from "lucide-react";

export default function OwnTwoBaseView() {
  const [twoBaseBatchG, setTwoBaseBatchG] = useState<number>(1000);
  const [strongBasePct, setStrongBasePct] = useState<number>(50);
  const [extBasePct, setExtBasePct] = useState<number>(35);
  const [extraPegPct, setExtraPegPct] = useState<number>(10);
  const [extraPpgPct, setExtraPpgPct] = useState<number>(5);

  const letdownUsedPct = strongBasePct + extBasePct + extraPegPct + extraPpgPct;
  const letdownWaterPct = Number((100 - letdownUsedPct).toFixed(2));
  const gVal = (pct: number) =>
    ((pct / 100) * twoBaseBatchG).toFixed(twoBaseBatchG >= 1000 ? 1 : 2);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="two-base"
        subtitle="Own Two-Base System · Master Extender Base + Strong Base Let-Down Calculator"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-teal-700 flex items-center justify-center shrink-0 mt-0.5">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">
              Your Own Two-Base System (DELTA-S 5225 + Talc 2 µm + Bentone WBS)
            </h1>
            <p className="text-xs text-slate-700 mt-1">
              Make <strong>one master drum of Extender Base</strong> using your own raw materials,
              and keep filler-free <strong>Strong Bases</strong> for each pigment. Blend them to hit
              target tinting strength and 60–90 KU (ideal 60–80 KU) viscosity in minutes.
            </p>
          </div>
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
                    <td className="py-1.5 px-2 text-right font-mono font-bold text-teal-800">
                      {pct}
                    </td>
                    <td className="py-1.5 px-4 text-slate-500 text-[11px]">{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600">
              Milling: Hydrate Bentone WBS in water → add DELTA-S + NaOH until clear → add Talc 2 µm
              → HSD 1000 rpm, 15 min (&lt; 50 °C), Hegman <strong>≥ 6 (ideal &lt; 10 µm)</strong>.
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
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                    Batch Size (g)
                  </label>
                  <input
                    type="number"
                    value={twoBaseBatchG}
                    onChange={(e) =>
                      setTwoBaseBatchG(Math.max(10, Number(e.target.value) || 100))
                    }
                    className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                    Strong Base %
                  </label>
                  <input
                    type="number"
                    value={strongBasePct}
                    onChange={(e) => setStrongBasePct(Number(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                    Extender Base %
                  </label>
                  <input
                    type="number"
                    value={extBasePct}
                    onChange={(e) => setExtBasePct(Number(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                    Extra PEG 400 %
                  </label>
                  <input
                    type="number"
                    value={extraPegPct}
                    onChange={(e) => setExtraPegPct(Number(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                    Extra PPG 725 %
                  </label>
                  <input
                    type="number"
                    value={extraPpgPct}
                    onChange={(e) => setExtraPpgPct(Number(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                  />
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
                  <tr>
                    <td className="py-1.5 px-3 font-sans font-semibold">Pigment Strong Base</td>
                    <td className="py-1.5 px-3 text-right">{strongBasePct.toFixed(1)}%</td>
                    <td className="py-1.5 px-3 text-right font-bold">{gVal(strongBasePct)} g</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans font-semibold">Your Extender Base</td>
                    <td className="py-1.5 px-3 text-right">{extBasePct.toFixed(1)}%</td>
                    <td className="py-1.5 px-3 text-right font-bold">{gVal(extBasePct)} g</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans">Extra PEG 400</td>
                    <td className="py-1.5 px-3 text-right">{extraPegPct.toFixed(1)}%</td>
                    <td className="py-1.5 px-3 text-right">{gVal(extraPegPct)} g</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans">Extra PPG 725</td>
                    <td className="py-1.5 px-3 text-right">{extraPpgPct.toFixed(1)}%</td>
                    <td className="py-1.5 px-3 text-right">{gVal(extraPpgPct)} g</td>
                  </tr>
                  <tr className={letdownWaterPct < 0 ? "bg-red-50 text-red-900" : "bg-sky-50"}>
                    <td className="py-1.5 px-3 font-sans font-bold">DM Water (auto)</td>
                    <td className="py-1.5 px-3 text-right font-bold">
                      {letdownWaterPct.toFixed(2)}%
                    </td>
                    <td className="py-1.5 px-3 text-right font-bold">{gVal(letdownWaterPct)} g</td>
                  </tr>
                </tbody>
              </table>
              <div className="text-[11px] text-slate-500">
                Hint: Typical blend for organics/blacks ={" "}
                <strong>30–50% Strong Base + 40–60% Extender Base</strong>; for iron oxides ={" "}
                <strong>65–85% Strong Base + 0–25% Extender Base</strong>.
              </div>
            </div>
          </div>
        </div>

        {/* Patent Reference Extender Bases */}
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

            {/* Valspar Talc Extender Paste */}
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Valspar Talc Extender Paste (Ref.)
                  </div>
                  <a
                    href={encodeURI(
                      "/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf"
                    )}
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
                      <td className="py-1 px-3 text-right font-mono font-bold text-teal-900">
                        {r}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="px-3 py-1.5 bg-amber-50/70 border-t border-amber-100 text-[10px] text-slate-700">
                Valspar replaced Lutensol XP-50 with VOC-free Rhodasurf BC-630 (converted to wt%).
              </div>
            </div>
          </div>

          {/* Commercial Extender Base Hint: ColourFal Zero 900-000 EXT */}
          <div className="mx-4 mb-4 p-4 rounded-xl border border-teal-200 bg-teal-50/50 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-teal-950 text-sm">
                Commercial Benchmark Hint: ColourFal Zerø® 900-000 EXT (60 wt% Talc Extender Paste)
              </div>
              <a
                href={encodeURI(
                  "/PDFs/hints of other companies/ColourFal-Zero-Brochure-Standard-Digital-2025.pdf"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 bg-white border border-teal-300 px-2.5 py-1 rounded-md hover:bg-teal-100"
              >
                ColourFal Zero Brochure (p. 8) <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] text-slate-700">
              <div className="bg-white border border-teal-100 rounded-lg p-2.5">
                <div className="font-bold text-slate-900 mb-1">Exact Brochure Spec (p. 8)</div>
                <p>
                  Product <strong>900-000 EXT</strong> (Canister <strong>EXT</strong>, CI:{" "}
                  <strong>Talc</strong>): <strong>60 wt% Talc solids</strong>, Specific Gravity{" "}
                  <strong>1.78</strong>, Lightfastness 8/8, Weatherfastness 5/5. Matches
                  Valspar&apos;s reformulated <strong>60.5 wt% Talc</strong> extender paste.
                </p>
              </div>
              <div className="bg-white border border-teal-100 rounded-lg p-2.5">
                <div className="font-bold text-slate-900 mb-1">
                  How to Make Your Own 60% Talc Paste
                </div>
                <p>
                  Combine <strong>60.0 g Talc 2 µm</strong> +{" "}
                  <strong>3.0–4.5 g neutralized DELTA-S 5225</strong> (5–7.5% on talc) +{" "}
                  <strong>~4–6 g PEG 400</strong> + <strong>0.5 g defoamer + 0.3 g biocide</strong>{" "}
                  + <strong>~26–32 g DM Water</strong> → mill to Hegman ≥ 6 (≤ 10 µm).
                </p>
              </div>
              <div className="bg-white border border-teal-100 rounded-lg p-2.5">
                <div className="font-bold text-slate-900 mb-1">
                  20% Ready Base vs. 60% Concentrate
                </div>
                <p>
                  A <strong>60 wt% Talc</strong> paste lets you blend only{" "}
                  <strong>15–25%</strong> into a Strong Base to hit <strong>10–15 wt% Talc</strong>{" "}
                  in the final colorant (preserving high pigment/water room). Always keep final{" "}
                  <strong>Talc / PEG 400 &lt; 4.9 wt</strong> so the tip doesn&apos;t dry out!
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
