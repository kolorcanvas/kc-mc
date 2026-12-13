"use client";

import { useState } from "react";
import AppNavbar from "./AppNavbar";
import { AlertTriangle, ChevronDown, ChevronUp, ExternalLink, Layers, RotateCcw } from "lucide-react";

export default function OwnTwoBaseView() {
  // 1. Live Let-Down Calculator
  const [twoBaseBatchG, setTwoBaseBatchG] = useState<number>(1000);
  const [strongBasePct, setStrongBasePct] = useState<number>(50);
  const [extBasePct, setExtBasePct] = useState<number>(35);
  const [extraPegPct, setExtraPegPct] = useState<number>(10);
  const [extraPpgPct, setExtraPpgPct] = useState<number>(5);
  const [expandBlendPaste, setExpandBlendPaste] = useState<boolean>(false);
  const [selectedPasteTemplate, setSelectedPasteTemplate] = useState<"universal" | "talc" | "kaolin">(
    "universal"
  );

  const letdownUsedPct = strongBasePct + extBasePct + extraPegPct + extraPpgPct;
  const letdownWaterPct = Number((100 - letdownUsedPct).toFixed(2));
  const gVal = (pct: number, batch = twoBaseBatchG) =>
    ((pct / 100) * batch).toFixed(batch >= 1000 ? 1 : 2);

  // 2. Editable 60% Talc Paste (ColourFal 900-000 EXT / Valspar Style)
  const [talcBatchG, setTalcBatchG] = useState<number>(100);
  const [talcConcPct, setTalcConcPct] = useState<number>(60);
  const [talcDsOnFillerPct, setTalcDsOnFillerPct] = useState<number>(6);
  const [talcPegPct, setTalcPegPct] = useState<number>(5);
  const [talcWbsPct, setTalcWbsPct] = useState<number>(0.3);

  const talcDsPct = Number(((talcConcPct * talcDsOnFillerPct) / 100).toFixed(2));
  const talcNaohPct = Number((talcDsPct * 0.15).toFixed(2));
  const talcDefoamerPct = 0.5;
  const talcBiocidePct = 0.3;
  const talcWaterPct = Number(
    (
      100 -
      (talcConcPct + talcDsPct + talcNaohPct + talcPegPct + talcWbsPct + talcDefoamerPct + talcBiocidePct)
    ).toFixed(2)
  );
  const talcPegRatio = talcPegPct > 0 ? talcConcPct / talcPegPct : Infinity;

  // 3. Editable Kaolin Paste (ASP 602 / ASP 170 + DELTA-S 5225)
  const [kaolinBatchG, setKaolinBatchG] = useState<number>(100);
  const [kaolinConcPct, setKaolinConcPct] = useState<number>(50);
  const [kaolinDsOnFillerPct, setKaolinDsOnFillerPct] = useState<number>(6);
  const [kaolinPegPct, setKaolinPegPct] = useState<number>(6);
  const [kaolinWbsPct, setKaolinWbsPct] = useState<number>(0.3);

  const kaolinDsPct = Number(((kaolinConcPct * kaolinDsOnFillerPct) / 100).toFixed(2));
  const kaolinNaohPct = Number((kaolinDsPct * 0.15).toFixed(2));
  const kaolinDefoamerPct = 0.5;
  const kaolinBiocidePct = 0.3;
  const kaolinWaterPct = Number(
    (
      100 -
      (kaolinConcPct +
        kaolinDsPct +
        kaolinNaohPct +
        kaolinPegPct +
        kaolinWbsPct +
        kaolinDefoamerPct +
        kaolinBiocidePct)
    ).toFixed(2)
  );
  const kaolinPegRatio = kaolinPegPct > 0 ? kaolinConcPct / kaolinPegPct : Infinity;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="two-base"
        subtitle="Own Two-Base System · Universal Extender Base + 60% Talc Paste + Editable Kaolin Paste"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-6 space-y-5">
        {/* Top Banner */}
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-700 flex items-center justify-center shrink-0 mt-0.5">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                Your Own Two-Base System (Universal Extender Base + 60% Talc Paste + Editable Kaolin Paste)
              </h1>
              <p className="text-xs text-slate-700 mt-1">
                Compare your ready-to-blend <strong>20% Talc + 2.5% Bentone WBS Extender Base</strong>{" "}
                directly beside high-solids <strong>60% Talc Paste (ColourFal 900-000 EXT style)</strong>{" "}
                and an editable <strong>Kaolin (ASP 602 / ASP 170) + DELTA-S® 5225</strong> paste.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href={encodeURI("/PDFs/Heubach - talc exteneder.pdf")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-900 bg-white border border-sky-300 px-3 py-1.5 rounded-lg hover:bg-sky-50 shrink-0"
            >
              Heubach MS 531 (60% / 78% Solids) <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={encodeURI(
                "/PDFs/hints of other companies/ColourFal-Zero-Brochure-Standard-Digital-2025.pdf"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 bg-white border border-teal-300 px-3 py-1.5 rounded-lg hover:bg-teal-100 shrink-0"
            >
              ColourFal 900-000 EXT (p. 8) <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* TOP 3 SIDE-BY-SIDE EXTENDER PASTE TEMPLATES */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {/* 1. Template: Universal Extender Base */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold">1. Template: Universal Extender Base</div>
                <div className="text-[10px] text-slate-300">Ready-to-blend drum (20% Talc + 2.5% WBS)</div>
              </div>
              <span className="text-[10px] font-bold bg-slate-700 px-2 py-0.5 rounded">100%</span>
            </div>
            <div className="overflow-x-auto flex-1">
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
                      <td className="py-1.5 px-3 font-semibold text-slate-900">{n}</td>
                      <td className="py-1.5 px-2 text-right font-mono font-bold text-teal-800 whitespace-nowrap">
                        {pct}
                      </td>
                      <td className="py-1.5 px-3 text-slate-500 text-[11px]">{note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600">
              Milling: Hydrate Bentone WBS in water → add DELTA-S + NaOH until clear → add Talc 2 µm
              → HSD 1000 rpm, 15 min (&lt; 50 °C), Hegman <strong>≥ 6 (ideal &lt; 10 µm)</strong>.
            </div>
          </div>

          {/* 2. HIGHLIGHTED: How to Make Your Own 60% Talc Paste (Editable Concentrate) */}
          <div className="bg-white border-2 border-teal-500 rounded-xl shadow-md overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-teal-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold flex items-center gap-1.5">
                  2. How to Make {talcConcPct}% Talc Paste
                  <span className="text-[9px] font-extrabold bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded uppercase">
                    Featured
                  </span>
                </div>
                <div className="text-[10px] text-teal-200">
                  ColourFal 900-000 EXT (60% Talc, SG 1.78) &amp; Valspar style
                </div>
              </div>
              <button
                onClick={() => {
                  setTalcBatchG(100);
                  setTalcConcPct(60);
                  setTalcDsOnFillerPct(6);
                  setTalcPegPct(5);
                  setTalcWbsPct(0.3);
                }}
                className="text-[10px] font-semibold bg-white/15 hover:bg-white/25 px-2 py-1 rounded flex items-center gap-1 cursor-pointer"
                title="Reset to 60% Talc paste defaults"
              >
                <RotateCcw className="w-3 h-3" /> 60%
              </button>
            </div>

            {/* Editable Concentrate Controls */}
            <div className="p-3 bg-teal-50/70 border-b border-teal-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <label className="text-[10px] font-bold text-teal-950 block mb-0.5">
                  Talc Conc. %
                </label>
                <input
                  type="number"
                  min={10}
                  max={75}
                  step={1}
                  value={talcConcPct}
                  onChange={(e) => setTalcConcPct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full border border-teal-400 rounded px-2 py-1 font-mono font-bold bg-white text-teal-950"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">
                  DS % on Talc
                </label>
                <input
                  type="number"
                  min={2}
                  max={15}
                  step={0.5}
                  value={talcDsOnFillerPct}
                  onChange={(e) => setTalcDsOnFillerPct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">
                  PEG 400 %
                </label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  value={talcPegPct}
                  onChange={(e) => setTalcPegPct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">
                  Batch (g)
                </label>
                <input
                  type="number"
                  min={10}
                  step={50}
                  value={talcBatchG}
                  onChange={(e) => setTalcBatchG(Math.max(1, Number(e.target.value) || 100))}
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </div>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 text-[10px]">
                    <th className="py-1 px-3 text-left">Raw Material</th>
                    <th className="py-1 px-2 text-right">wt %</th>
                    <th className="py-1 px-3 text-right">Grams ({talcBatchG}g)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  <tr className="bg-teal-50/40">
                    <td className="py-1.5 px-3 font-sans font-bold text-slate-900">
                      Talc 2 µm (FDTALP30009)
                    </td>
                    <td className="py-1.5 px-2 text-right font-bold text-teal-900">
                      {talcConcPct.toFixed(1)}%
                    </td>
                    <td className="py-1.5 px-3 text-right font-bold">{gVal(talcConcPct, talcBatchG)} g</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans font-semibold text-slate-800">
                      DELTA-S® 5225 ({talcDsOnFillerPct}% on talc)
                    </td>
                    <td className="py-1.5 px-2 text-right">{talcDsPct.toFixed(2)}%</td>
                    <td className="py-1.5 px-3 text-right">{gVal(talcDsPct, talcBatchG)} g</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans text-slate-700">
                      25% NaOH (1.5:10 on DS → clear)
                    </td>
                    <td className="py-1.5 px-2 text-right">{talcNaohPct.toFixed(2)}%</td>
                    <td className="py-1.5 px-3 text-right">{gVal(talcNaohPct, talcBatchG)} g</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans text-slate-700">PEG 400 (Humectant)</td>
                    <td className="py-1.5 px-2 text-right">{talcPegPct.toFixed(1)}%</td>
                    <td className="py-1.5 px-3 text-right">{gVal(talcPegPct, talcBatchG)} g</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans text-slate-700">
                      Bentone WBS (Anti-settling)
                    </td>
                    <td className="py-1.5 px-2 text-right">{talcWbsPct.toFixed(2)}%</td>
                    <td className="py-1.5 px-3 text-right">{gVal(talcWbsPct, talcBatchG)} g</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans text-slate-700">
                      DELTA-FC 1590 Defoamer + Biocide
                    </td>
                    <td className="py-1.5 px-2 text-right">
                      {(talcDefoamerPct + talcBiocidePct).toFixed(1)}%
                    </td>
                    <td className="py-1.5 px-3 text-right">
                      {gVal(talcDefoamerPct + talcBiocidePct, talcBatchG)} g
                    </td>
                  </tr>
                  <tr className={talcWaterPct < 0 ? "bg-red-50 text-red-900" : "bg-sky-50"}>
                    <td className="py-1.5 px-3 font-sans font-bold">DM Water (auto balance)</td>
                    <td className="py-1.5 px-2 text-right font-bold">
                      {talcWaterPct.toFixed(2)}%
                    </td>
                    <td className="py-1.5 px-3 text-right font-bold">
                      {gVal(talcWaterPct, talcBatchG)} g
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="px-3.5 py-2 bg-teal-50 border-t border-teal-200 text-[10px] text-teal-950 space-y-1">
              {talcWaterPct < 0 && (
                <div className="text-red-700 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Water is negative — reduce Talc % or PEG %!
                </div>
              )}
              <div>
                <strong>Let-down tip:</strong> Blend <strong>15–25%</strong> of this 60% Talc paste into
                Strong Base to hit 10–15% Talc. Watch final <strong>Talc / PEG &lt; 4.9</strong>{" "}
                (paste ratio alone: {Number.isFinite(talcPegRatio) ? `${talcPegRatio.toFixed(1)}:1` : "∞"}).
              </div>
              <div className="bg-sky-50 border border-sky-200 rounded px-2 py-1 text-sky-950">
                <strong>Heubach COLANYL® MS 531 Benchmark:</strong> Total Solids{" "}
                <strong>78%</strong> · Total Talc / Extender <strong>60%</strong> · Non-Volatile
                Humectant + Dispersant <strong>18%</strong> · Water <strong>22%</strong> · Density{" "}
                <strong>1.68 g/cm³</strong> (Hostatint MS 532: 78% solids / 55% ext / 23% humectant+disp / 22% water / 1.59 g/cm³).
              </div>
            </div>
          </div>

          {/* 3. NEW EDITABLE: How to Make Kaolin Paste using DELTA-S 5225 */}
          <div className="bg-white border-2 border-indigo-400 rounded-xl shadow-md overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-indigo-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold flex items-center gap-1.5">
                  3. How to Make {kaolinConcPct}% Kaolin Paste (DELTA-S 5225)
                </div>
                <div className="text-[10px] text-indigo-200">
                  ASP 602 / ASP 170 China Clay · Editable Concentrate %
                </div>
              </div>
              <button
                onClick={() => {
                  setKaolinBatchG(100);
                  setKaolinConcPct(50);
                  setKaolinDsOnFillerPct(6);
                  setKaolinPegPct(6);
                  setKaolinWbsPct(0.3);
                }}
                className="text-[10px] font-semibold bg-white/15 hover:bg-white/25 px-2 py-1 rounded flex items-center gap-1 cursor-pointer"
                title="Reset to 50% Kaolin paste defaults"
              >
                <RotateCcw className="w-3 h-3" /> 50%
              </button>
            </div>

            {/* Editable Kaolin Concentrate Controls */}
            <div className="p-3 bg-indigo-50/70 border-b border-indigo-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <label className="text-[10px] font-bold text-indigo-950 block mb-0.5">
                  Kaolin Conc. %
                </label>
                <input
                  type="number"
                  min={10}
                  max={70}
                  step={1}
                  value={kaolinConcPct}
                  onChange={(e) => setKaolinConcPct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full border border-indigo-400 rounded px-2 py-1 font-mono font-bold bg-white text-indigo-950"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">
                  DS % on Kaolin
                </label>
                <input
                  type="number"
                  min={2}
                  max={15}
                  step={0.5}
                  value={kaolinDsOnFillerPct}
                  onChange={(e) =>
                    setKaolinDsOnFillerPct(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">
                  PEG 400 %
                </label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  value={kaolinPegPct}
                  onChange={(e) => setKaolinPegPct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-0.5">
                  Batch (g)
                </label>
                <input
                  type="number"
                  min={10}
                  step={50}
                  value={kaolinBatchG}
                  onChange={(e) => setKaolinBatchG(Math.max(1, Number(e.target.value) || 100))}
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </div>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 text-[10px]">
                    <th className="py-1 px-3 text-left">Raw Material</th>
                    <th className="py-1 px-2 text-right">wt %</th>
                    <th className="py-1 px-3 text-right">Grams ({kaolinBatchG}g)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  <tr className="bg-indigo-50/40">
                    <td className="py-1.5 px-3 font-sans font-bold text-slate-900">
                      Kaolin Clay (ASP 602 / ASP 170)
                    </td>
                    <td className="py-1.5 px-2 text-right font-bold text-indigo-900">
                      {kaolinConcPct.toFixed(1)}%
                    </td>
                    <td className="py-1.5 px-3 text-right font-bold">
                      {gVal(kaolinConcPct, kaolinBatchG)} g
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans font-semibold text-slate-800">
                      DELTA-S® 5225 ({kaolinDsOnFillerPct}% on Kaolin)
                    </td>
                    <td className="py-1.5 px-2 text-right">{kaolinDsPct.toFixed(2)}%</td>
                    <td className="py-1.5 px-3 text-right">
                      {gVal(kaolinDsPct, kaolinBatchG)} g
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans text-slate-700">
                      25% NaOH (1.5:10 on DS → clear)
                    </td>
                    <td className="py-1.5 px-2 text-right">{kaolinNaohPct.toFixed(2)}%</td>
                    <td className="py-1.5 px-3 text-right">
                      {gVal(kaolinNaohPct, kaolinBatchG)} g
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans text-slate-700">PEG 400 (Humectant)</td>
                    <td className="py-1.5 px-2 text-right">{kaolinPegPct.toFixed(1)}%</td>
                    <td className="py-1.5 px-3 text-right">
                      {gVal(kaolinPegPct, kaolinBatchG)} g
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans text-slate-700">
                      Bentone WBS (Anti-settling)
                    </td>
                    <td className="py-1.5 px-2 text-right">{kaolinWbsPct.toFixed(2)}%</td>
                    <td className="py-1.5 px-3 text-right">
                      {gVal(kaolinWbsPct, kaolinBatchG)} g
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans text-slate-700">
                      DELTA-FC 1590 Defoamer + Biocide
                    </td>
                    <td className="py-1.5 px-2 text-right">
                      {(kaolinDefoamerPct + kaolinBiocidePct).toFixed(1)}%
                    </td>
                    <td className="py-1.5 px-3 text-right">
                      {gVal(kaolinDefoamerPct + kaolinBiocidePct, kaolinBatchG)} g
                    </td>
                  </tr>
                  <tr className={kaolinWaterPct < 0 ? "bg-red-50 text-red-900" : "bg-sky-50"}>
                    <td className="py-1.5 px-3 font-sans font-bold">DM Water (auto balance)</td>
                    <td className="py-1.5 px-2 text-right font-bold">
                      {kaolinWaterPct.toFixed(2)}%
                    </td>
                    <td className="py-1.5 px-3 text-right font-bold">
                      {gVal(kaolinWaterPct, kaolinBatchG)} g
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="px-3.5 py-2 bg-indigo-50 border-t border-indigo-200 text-[10px] text-indigo-950 space-y-0.5">
              {kaolinWaterPct < 0 && (
                <div className="text-red-700 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Water is negative — lower Kaolin Conc. %!
                </div>
              )}
              <div>
                <strong>Mixing:</strong> Hydrate WBS → clear DELTA-S + NaOH → add Kaolin slowly (500→1000
                rpm, Hegman ≥ 6). Final <strong>Kaolin / PEG &lt; 4.6</strong> (paste:{" "}
                {Number.isFinite(kaolinPegRatio) ? `${kaolinPegRatio.toFixed(1)}:1` : "∞"}).
              </div>
            </div>
          </div>
        </div>

        {/* LIVE LET-DOWN BLEND CALCULATOR */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-teal-900 text-white text-xs font-bold flex flex-wrap items-center justify-between gap-2">
            <span>Live Let-Down Blend Calculator (Strong Base + Any Extender Paste Above)</span>
            <span className="text-[11px] font-normal text-teal-200">
              Blend Strong Base + your 20% Extender Base, 60% Talc Paste, or Kaolin Paste
            </span>
          </div>
          <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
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
                  className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono"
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
                  className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono"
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
                  className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono"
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
                  className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono"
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
                  className="w-full border border-slate-300 rounded px-2 py-1.5 font-mono"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2 overflow-x-auto">
              <table className="w-full min-w-[340px] border border-slate-200 rounded-lg overflow-hidden">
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
                    <td className="py-1.5 px-3 text-right font-bold">
                      {gVal(strongBasePct)} g
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans font-semibold">
                      Your Extender / Talc / Kaolin Paste
                    </td>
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
                    <td className="py-1.5 px-3 text-right font-bold">
                      {gVal(letdownWaterPct)} g
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="text-[11px] text-slate-500">
                Hint: Using <strong>20% Extender Base</strong> → blend 30–50% Strong + 40–60% Extender.
                Using <strong>50–60% Talc or Kaolin Paste</strong> → blend only <strong>15–25%</strong>{" "}
                paste to hit 10–15% final extender solids!
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpandBlendPaste((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    expandBlendPaste
                      ? "bg-teal-700 text-white border-teal-700"
                      : "bg-teal-50 text-teal-900 border-teal-300 hover:bg-teal-100"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {expandBlendPaste
                    ? "Hide Expanded Extender Paste Ingredients"
                    : "Include Extender Paste Ingredients into Final Blend"}
                  {expandBlendPaste ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {expandBlendPaste && (
                  <div className="flex flex-wrap items-center gap-1 text-[11px]">
                    {(
                      [
                        ["universal", "1. 20% Extender Base"],
                        ["talc", `2. ${talcConcPct}% Talc Paste`],
                        ["kaolin", `3. ${kaolinConcPct}% Kaolin Paste`],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedPasteTemplate(id)}
                        className={`px-2 py-1 rounded font-semibold border cursor-pointer ${
                          selectedPasteTemplate === id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {expandBlendPaste &&
                (() => {
                  const pasteItems =
                    selectedPasteTemplate === "universal"
                      ? [
                          { name: "Talc 2 µm (FDTALP30009)", pct: 20.0 },
                          { name: "Bentone WBS (smectite clay)", pct: 2.5 },
                          { name: "DELTA-S® 5225", pct: 1.0 },
                          { name: "25% NaOH solution", pct: 0.15 },
                          { name: "PEG 400", pct: 4.0 },
                          { name: "PPG 725", pct: 8.0 },
                          { name: "DELTA-FC 1590 Defoamer + Biocide", pct: 0.5 },
                          { name: "DM Water", pct: 63.85 },
                        ]
                      : selectedPasteTemplate === "talc"
                      ? [
                          { name: `Talc 2 µm (${talcConcPct}% paste)`, pct: talcConcPct },
                          { name: "Bentone WBS (Anti-settling)", pct: talcWbsPct },
                          { name: "DELTA-S® 5225", pct: talcDsPct },
                          { name: "25% NaOH solution", pct: talcNaohPct },
                          { name: "PEG 400", pct: talcPegPct },
                          { name: "DELTA-FC 1590 Defoamer + Biocide", pct: talcDefoamerPct + talcBiocidePct },
                          { name: "DM Water", pct: talcWaterPct },
                        ]
                      : [
                          { name: `Kaolin Clay (${kaolinConcPct}% paste)`, pct: kaolinConcPct },
                          { name: "Bentone WBS (Anti-settling)", pct: kaolinWbsPct },
                          { name: "DELTA-S® 5225", pct: kaolinDsPct },
                          { name: "25% NaOH solution", pct: kaolinNaohPct },
                          { name: "PEG 400", pct: kaolinPegPct },
                          { name: "DELTA-FC 1590 Defoamer + Biocide", pct: kaolinDefoamerPct + kaolinBiocidePct },
                          { name: "DM Water", pct: kaolinWaterPct },
                        ];

                  const finalRows: {
                    name: string;
                    direct: number;
                    fromPaste: number;
                    total: number;
                  }[] = [
                    {
                      name: "Pigment Strong Base (unexpanded)",
                      direct: strongBasePct,
                      fromPaste: 0,
                      total: strongBasePct,
                    },
                  ];

                  pasteItems.forEach((it) => {
                    const fromPaste = Number(((it.pct * extBasePct) / 100).toFixed(2));
                    let direct = 0;
                    if (it.name === "PEG 400") direct = extraPegPct;
                    else if (it.name === "PPG 725") direct = extraPpgPct;
                    else if (it.name === "DM Water") direct = letdownWaterPct;
                    finalRows.push({
                      name: it.name,
                      direct,
                      fromPaste,
                      total: Number((direct + fromPaste).toFixed(2)),
                    });
                  });

                  if (selectedPasteTemplate !== "universal" && extraPpgPct > 0) {
                    finalRows.push({
                      name: "PPG 725 (Direct let-down)",
                      direct: extraPpgPct,
                      fromPaste: 0,
                      total: extraPpgPct,
                    });
                  }

                  return (
                    <div className="bg-teal-50/40 border border-teal-200 rounded-lg p-3 overflow-x-auto">
                      <div className="text-[11px] font-bold text-teal-950 mb-1.5">
                        Expanded Extender Paste Ingredients Included ({extBasePct}% Extender Paste →
                        Total Added in Final Blend)
                      </div>
                      <table className="w-full min-w-[440px] text-[11px] bg-white border border-teal-200 rounded">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                            <th className="py-1.5 px-2.5 text-left">Ingredient</th>
                            <th className="py-1.5 px-2 text-right text-indigo-800">Direct %</th>
                            <th className="py-1.5 px-2 text-right text-teal-800">From Paste %</th>
                            <th className="py-1.5 px-2 text-right font-bold">Total Final wt%</th>
                            <th className="py-1.5 px-2.5 text-right font-bold text-teal-900">
                              Grams ({twoBaseBatchG} g)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono">
                          {finalRows.map((r) => (
                            <tr key={r.name} className={r.fromPaste > 0 ? "bg-teal-50/20" : ""}>
                              <td className="py-1 px-2.5 font-sans text-slate-800">{r.name}</td>
                              <td className="py-1 px-2 text-right text-indigo-800">
                                {r.direct > 0 ? r.direct.toFixed(2) : "—"}
                              </td>
                              <td className="py-1 px-2 text-right text-teal-800">
                                {r.fromPaste > 0 ? r.fromPaste.toFixed(2) : "—"}
                              </td>
                              <td className="py-1 px-2 text-right font-bold">{r.total.toFixed(2)}</td>
                              <td className="py-1 px-2.5 text-right font-bold text-teal-900">
                                {gVal(r.total)} g
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
            </div>
          </div>
        </div>

        {/* Patent Reference Extender Bases */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold">
              Patent Reference Extender Base Formulations (With PPG, Without PPG &amp; Valspar Talc Paste)
            </div>
            <span className="text-[11px] text-teal-300">
              Compare these directly against your own Extender Bases above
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
        </section>
      </main>
    </div>
  );
}
