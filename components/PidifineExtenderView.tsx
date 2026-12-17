"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownToLine,
  Beaker,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FlaskConical,
  Info,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import AppNavbar from "./AppNavbar";
import { DifficultyCategory } from "@/lib/colorantsData";
import {
  evaluatePidifineRecipe,
  PIDIFINE_PASTES,
  PidifineSpec,
} from "@/lib/pidifineData";
import {
  expandExtenderBlendToWeights,
  EXTENDER_BASE_PRESETS,
  ExtenderBaseFormula,
  getExtenderBaseWaterPct,
  getRecommendedBlendForBase,
  PidifineExtenderBlend,
} from "@/lib/pidifineExtenderData";

const CATEGORY_ORDER: DifficultyCategory[] = ["EASY", "MEDIUM", "HARD"];
const CATEGORY_LABEL: Record<DifficultyCategory, string> = {
  EASY: "A. EASY — High-Solid Iron Oxides (Use 0% or ≤ 5% Talc Base)",
  MEDIUM: "B. MEDIUM — Yellows & Exterior Red (25–27.5% Universal Base)",
  HARD: "C. HARD — High-Tinting Organics & Black (20–32.5% Universal Base)",
  EXTRA: "D. EXTRA",
};

export default function PidifineExtenderView() {
  const [selectedId, setSelectedId] = useState<string>("P765");
  const spec = useMemo(
    () => PIDIFINE_PASTES.find((p) => p.id === selectedId) ?? PIDIFINE_PASTES[8],
    [selectedId]
  );

  // Step 1: Single Universal Extender Base state
  const [extenderBase, setExtenderBase] = useState<ExtenderBaseFormula>(() => ({
    ...EXTENDER_BASE_PRESETS[0],
  }));
  const [extBatchKg, setExtBatchKg] = useState<number>(10);
  const [showBaseEditor, setShowBaseEditor] = useState<boolean>(true);
  const [showBaseBatchTable, setShowBaseBatchTable] = useState<boolean>(true);
  const [useBasePreGel, setUseBasePreGel] = useState<boolean>(true);
  const [showPasteList, setShowPasteList] = useState<boolean>(true);

  // Step 2: Selected Paste Blend state
  const [blend, setBlend] = useState<PidifineExtenderBlend>(() =>
    getRecommendedBlendForBase(PIDIFINE_PASTES[8], EXTENDER_BASE_PRESETS[0])
  );
  const [batchSizeG, setBatchSizeG] = useState<number>(100);
  const [talcGrade, setTalcGrade] = useState<"2um" | "2050n">("2um");
  const [coHumectantType, setCoHumectantType] = useState<"PPG 725" | "Glycerol">("PPG 725");
  const [paintSystem, setPaintSystem] = useState<"water" | "universal">("water");
  const [preGelConcPct, setPreGelConcPct] = useState<number>(8);
  const [preGelCalcBatchG, setPreGelCalcBatchG] = useState<number>(100);

  const assumedPigPct = spec.defaultAssumedPigmentPct;
  const assumedSolidsPct = spec.defaultAssumedSolidsPct;

  const extWaterPct = useMemo(() => getExtenderBaseWaterPct(extenderBase), [extenderBase]);

  // Expand 2-part blend into full 100% ingredient weights
  const expandedWeights = useMemo(
    () => expandExtenderBlendToWeights(blend, extenderBase, preGelConcPct),
    [blend, extenderBase, preGelConcPct]
  );

  // Run the exact same 11-check POS Conversion Guardrail Engine
  const evalResult = useMemo(
    () =>
      evaluatePidifineRecipe(
        spec,
        expandedWeights,
        assumedPigPct,
        assumedSolidsPct,
        talcGrade,
        coHumectantType,
        paintSystem
      ),
    [spec, expandedWeights, assumedPigPct, assumedSolidsPct, talcGrade, coHumectantType, paintSystem]
  );

  const selectPaste = (p: PidifineSpec) => {
    setSelectedId(p.id);
    setBlend(getRecommendedBlendForBase(p, extenderBase));
  };

  const selectPreset = (preset: ExtenderBaseFormula) => {
    const nextBase = { ...preset };
    setExtenderBase(nextBase);
    setBlend(getRecommendedBlendForBase(spec, nextBase));
  };

  const updateBaseField = (
    field: keyof Omit<ExtenderBaseFormula, "id" | "name" | "description">,
    val: string
  ) => {
    const n = Math.max(0, Math.min(100, Number(val) || 0));
    setExtenderBase((prev) => ({ ...prev, [field]: n }));
  };

  const updateBlendField = (field: keyof PidifineExtenderBlend, val: string) => {
    const n = Math.max(0, Math.min(100, Number(val) || 0));
    setBlend((prev) => ({ ...prev, [field]: n }));
  };

  const autoFitToCurrentBase = () => {
    setBlend(getRecommendedBlendForBase(spec, extenderBase));
  };

  const grams = (pct: number) => {
    const g = (pct / 100) * batchSizeG;
    return batchSizeG >= 1000 ? g.toFixed(1) : g.toFixed(2);
  };

  const extKg = (pct: number) => ((pct / 100) * extBatchKg).toFixed(3);
  const extG = (pct: number) => ((pct / 100) * extBatchKg * 1000).toFixed(0);

  const basePreGelPct =
    useBasePreGel && preGelConcPct > 0
      ? Number(((extenderBase.bentoneWbs / preGelConcPct) * 100).toFixed(2))
      : 0;
  const basePreGelWaterPct = useBasePreGel
    ? Number((basePreGelPct - extenderBase.bentoneWbs).toFixed(2))
    : 0;
  const baseFreeWaterShownPct = Number((extWaterPct - basePreGelWaterPct).toFixed(2));

  const extWaterInBlendPct = Number(((blend.extenderBaseWt / 100) * extWaterPct).toFixed(2));
  const preGelWtPct = blend.extraWbsPreGel ?? 0;
  const preGelActiveWbsPct = Number(((preGelWtPct * preGelConcPct) / 100).toFixed(2));
  const preGelWaterPct = Number((preGelWtPct - preGelActiveWbsPct).toFixed(2));
  const freeWaterShownPct = Number((evalResult.freeWaterAddedPct - preGelWaterPct).toFixed(2));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppNavbar activeSection="pidifine-extender" />

      <main className="max-w-[1540px] mx-auto px-3 sm:px-5 py-5 space-y-5">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-indigo-950 text-white rounded-xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
              <Layers className="w-4 h-4" />
              Single Universal Extender Base + Pidifine Paste Converter
            </div>
            <h1 className="text-lg sm:text-xl font-bold">
              Make One Master Talc + Bentone WBS Extender Base → Blend Into Any Pidifine Paste
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl">
              Instead of dispersing Talc, Bentone WBS, DELTA-S 5225, and NaOH separately for every color,
              manufacture <strong>one pre-neutralized Universal Extender Base</strong> once in bulk, import it at{" "}
              <strong>20–32.5%</strong> into any organic/black Pidifine paste, and let all 11 POS guardrails verify
              the expanded batch automatically.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href="/pidifine-studio"
              className="bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold px-3 py-1.5 rounded-lg"
            >
              ← Direct Mixing Mode
            </Link>
            <Link
              href="/two-base"
              className="bg-teal-600 hover:bg-teal-500 text-white font-semibold px-3 py-1.5 rounded-lg"
            >
              Dry-Powder Two-Base ↗
            </Link>
          </div>
        </div>

        {/* STEP 1: Editable Single Universal Extender Base */}
        <section className="bg-white border-2 border-teal-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-teal-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Beaker className="w-4 h-4 text-teal-300" />
              Step 1: Single Master Extender Base (Pre-Neutralized Talc + Bentone WBS)
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="bg-teal-800 border border-teal-700 px-2.5 py-0.5 rounded-full font-mono text-[11px]">
                {extenderBase.talc}% Talc · {extenderBase.bentoneWbs}% WBS · {extenderBase.deltaS5225}% DS
              </span>
              <button
                type="button"
                onClick={() => setShowBaseEditor((v) => !v)}
                className="flex items-center gap-1 bg-slate-900/70 hover:bg-slate-900 text-teal-200 px-2.5 py-1 rounded cursor-pointer"
              >
                {showBaseEditor ? (
                  <>
                    Close Master Base <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    Open Master Base <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {showBaseEditor && (
            <div className="p-4 space-y-4">
              {/* Preset Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {EXTENDER_BASE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectPreset(preset)}
                      className={`px-3 py-1.5 rounded-lg font-semibold border cursor-pointer transition ${
                        extenderBase.id === preset.id
                          ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                          : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowBaseBatchTable((v) => !v)}
                    className="inline-flex items-center gap-1 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
                  >
                    {showBaseBatchTable ? (
                      <>
                        Hide Batch Weights <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        Show Batch Weights ({extBatchKg} kg) <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={autoFitToCurrentBase}
                    className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold px-3 py-1.5 rounded-lg cursor-pointer shrink-0"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    Import &amp; Auto-Fit for {spec.pidifineCode}
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-700 bg-teal-50/60 border border-teal-100 rounded-lg px-3 py-2">
                {extenderBase.description}
              </p>

              {/* Separated 2-Panel Layout: 1A Formulation (wt%) vs 1B Batch Weight Table */}
              <div className={`grid grid-cols-1 ${showBaseBatchTable ? "lg:grid-cols-12" : ""} gap-4`}>
                {/* 1A: Formulation (wt%) */}
                <div
                  className={`${
                    showBaseBatchTable ? "lg:col-span-6" : ""
                  } border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50`}
                >
                  <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>1A. Master Base Formulation (wt %)</span>
                    <span className="font-mono text-[11px] text-slate-600">Editable Recipe</span>
                  </div>
                  <div className="p-3 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    {(
                      [
                        ["talc", "Talc 2 µm %"],
                        ["kaolin", "Kaolin %"],
                        ["bentoneWbs", "Bentone WBS %"],
                        ["deltaS5225", "DELTA-S 5225 %"],
                        ["naoh25", "25% NaOH %"],
                        ["peg400", "PEG 400 %"],
                        ["coHumectant", `${coHumectantType} %`],
                        ["defoamer", "Defoamer %"],
                        ["biocide", "Biocide %"],
                      ] as const
                    ).map(([field, label]) => (
                      <div key={field} className="bg-white border border-slate-200 rounded-lg p-2">
                        <label className="block text-[10px] font-bold text-slate-600 mb-1 truncate">
                          {label}
                        </label>
                        <input
                          type="number"
                          step={0.1}
                          min={0}
                          max={100}
                          value={extenderBase[field]}
                          onChange={(e) => updateBaseField(field, e.target.value)}
                          className="w-full text-right font-mono text-xs border border-slate-300 bg-white rounded px-1.5 py-1"
                        />
                      </div>
                    ))}

                    <div
                      className={`border rounded-lg p-2 ${
                        extWaterPct < 5
                          ? "bg-red-50 border-red-300 text-red-900"
                          : "bg-sky-50 border-sky-200 text-sky-950"
                      }`}
                    >
                      <span className="block text-[10px] font-bold mb-1">Total H₂O (auto)</span>
                      <div className="text-right font-mono text-xs font-bold py-1">
                        {extWaterPct.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                  <div className="px-3.5 py-2 border-t border-slate-200 bg-white text-[11px] text-slate-700">
                    <strong>Milling Order:</strong>{" "}
                    {useBasePreGel
                      ? `Pre-mix Free DM Water + PEG 400 + ${coHumectantType} + Defoamer → stir in ${preGelConcPct}% WBS Pre-Gel → add DELTA-S 5225 + 25% NaOH until CLEAR RED-TRANSPARENT (pH 8.0–8.5) → disperse Talc 2 µm @ 1000 rpm (15 min, Hegman < 10 µm) → Biocide.`
                      : `DM Water + PEG 400 + ${coHumectantType} + Defoamer → hydrate Bentone WBS (5 min) → DELTA-S 5225 + 25% NaOH until CLEAR RED-TRANSPARENT (pH 8.0–8.5) → disperse Talc 2 µm @ 1000 rpm (15 min, Hegman < 10 µm) → Biocide.`}
                  </div>
                </div>

                {/* 1B: Batch Weight Table for Making Master Extender (Collapsible) */}
                {showBaseBatchTable && (
                  <div className="lg:col-span-6 border border-emerald-200 rounded-xl overflow-hidden bg-white">
                    <div className="px-3.5 py-2 bg-emerald-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold">
                        1B. Batch Weight for Making Master Extender ({extBatchKg} kg)
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {[1, 10, 25, 100].map((kg) => (
                          <button
                            key={kg}
                            type="button"
                            onClick={() => setExtBatchKg(kg)}
                            className={`px-2 py-0.5 rounded font-mono text-[11px] border cursor-pointer ${
                              extBatchKg === kg
                                ? "bg-teal-500 text-white border-teal-400"
                                : "bg-emerald-950 text-emerald-200 border-emerald-700"
                            }`}
                          >
                            {kg} kg
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Pre-Gel Usage Bar for Step 1 */}
                    <div className="px-3.5 py-2 bg-emerald-50/70 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setUseBasePreGel(false)}
                          className={`px-2.5 py-1 rounded font-semibold border cursor-pointer ${
                            !useBasePreGel
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          Direct Dry Bentone WBS
                        </button>
                        <button
                          type="button"
                          onClick={() => setUseBasePreGel(true)}
                          className={`px-2.5 py-1 rounded font-semibold border cursor-pointer ${
                            useBasePreGel
                              ? "bg-emerald-700 text-white border-emerald-700"
                              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          {preGelConcPct}% WBS Pre-Gel
                        </button>
                        <label className="inline-flex items-center gap-1 text-slate-700 ml-1">
                          <span>Pre-Gel %:</span>
                          <input
                            type="number"
                            min={1}
                            max={25}
                            step={0.5}
                            value={preGelConcPct}
                            onChange={(e) =>
                              setPreGelConcPct(Math.max(1, Math.min(25, Number(e.target.value) || 8)))
                            }
                            className="w-12 text-right font-mono border border-emerald-300 bg-white rounded px-1 py-0.5 text-[11px]"
                          />
                        </label>
                      </div>
                      {useBasePreGel && (
                        <span className="font-mono text-[10px] text-emerald-950 font-semibold">
                          Pre-Gel Prep: {extKg(extenderBase.bentoneWbs)} kg WBS +{" "}
                          {extKg(basePreGelWaterPct)} kg H₂O = {extKg(basePreGelPct)} kg
                        </span>
                      )}
                    </div>

                    {/* Batch Weight Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px]">
                        <thead>
                          <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 text-left">
                            <th className="py-1.5 px-3">Ingredient</th>
                            <th className="py-1.5 px-2 text-right">wt %</th>
                            <th className="py-1.5 px-2 text-right">Batch (kg)</th>
                            <th className="py-1.5 px-3 text-right">Batch (g)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono">
                          {(
                            [
                              ["Talc 2 µm", extenderBase.talc, ""],
                              ...(extenderBase.kaolin > 0
                                ? ([["Kaolin Clay", extenderBase.kaolin, ""]] as const)
                                : []),
                              useBasePreGel
                                ? [
                                    `${preGelConcPct}% WBS Pre-Gel (${extenderBase.bentoneWbs}% active + ${basePreGelWaterPct.toFixed(1)}% H₂O)`,
                                    basePreGelPct,
                                    "bg-emerald-50/50 font-semibold text-emerald-950",
                                  ]
                                : ["Bentone WBS (dry)", extenderBase.bentoneWbs, ""],
                              ["DELTA-S 5225", extenderBase.deltaS5225, ""],
                              ["25% NaOH", extenderBase.naoh25, ""],
                              ["PEG 400", extenderBase.peg400, ""],
                              [coHumectantType, extenderBase.coHumectant, ""],
                              ["Defoamer", extenderBase.defoamer, ""],
                              ["Biocide", extenderBase.biocide, ""],
                              [
                                useBasePreGel
                                  ? `Free DM Water (excl. Pre-Gel; Total H₂O ${extWaterPct.toFixed(1)}%)`
                                  : "DM Water",
                                useBasePreGel ? baseFreeWaterShownPct : extWaterPct,
                                baseFreeWaterShownPct < 0
                                  ? "bg-red-50 text-red-900 font-bold"
                                  : "bg-sky-50/60 font-semibold",
                              ],
                            ] as [string, number, string][]
                          ).map(([label, pct, rowCls]) => (
                            <tr key={label} className={rowCls}>
                              <td className="py-1 px-3 font-sans text-slate-800">{label}</td>
                              <td className="py-1 px-2 text-right">{pct.toFixed(2)}%</td>
                              <td className="py-1 px-2 text-right font-semibold">{extKg(pct)} kg</td>
                              <td className="py-1 px-3 text-right text-slate-600">{extG(pct)} g</td>
                            </tr>
                          ))}
                          <tr className="bg-slate-900 text-white font-bold">
                            <td className="py-1.5 px-3 font-sans">Total Master Base</td>
                            <td className="py-1.5 px-2 text-right">100.00%</td>
                            <td className="py-1.5 px-2 text-right">{extBatchKg.toFixed(3)} kg</td>
                            <td className="py-1.5 px-3 text-right">{(extBatchKg * 1000).toFixed(0)} g</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="px-3.5 py-2 bg-teal-50/70 border-t border-emerald-200 text-[10px] text-teal-950 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Target Master Base QC (Colanyl® MS 531 Benchmark):</strong> Viscosity{" "}
                        <strong>1.0–2.0 Pa·s (1,000–2,000 cPs)</strong> · <strong>pH 8.5–9.5</strong> (Talc 9.35 +
                        NaOH-neutralized DELTA-S) · Hegman &lt; 10 µm.
                      </span>
                      <span className="font-mono font-semibold text-slate-700">
                        Non-Water: {(100 - extWaterPct).toFixed(1)}% · Water: {extWaterPct.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Collapsed Paste Bar when Paste Selector is closed */}
        {!showPasteList && (
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs">
              <span
                className="w-4 h-4 rounded border border-black/15 shrink-0"
                style={{ backgroundColor: spec.swatchHex }}
              />
              <span className="font-bold text-slate-900">
                Active Paste: {spec.pidifineCode} · {spec.pigmentCode}
              </span>
              <span className="text-slate-500 hidden sm:inline">
                (Pig: {spec.brochurePigmentRange} · Sol: {spec.pdfSolidsRange} · Est. SG: {evalResult.estDensity})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowPasteList(true)}
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
            >
              <PanelLeftOpen className="w-3.5 h-3.5 text-teal-300" />
              Open Select Pidifine Paste (12)
            </button>
          </div>
        )}

        {/* STEP 2: Main 4-Column (or 3-Column when Paste List closed) Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* COL 1: 12 Pidifine Pastes Selector (Collapsible) */}
          {showPasteList && (
            <aside className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-3 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-1">
                <div className="text-[11px] font-bold uppercase tracking-wider truncate">
                  Select Paste (12)
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasteList(false)}
                  title="Close Paste Selector"
                  className="inline-flex items-center gap-1 text-[10px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-0.5 rounded cursor-pointer shrink-0"
                >
                  <PanelLeftClose className="w-3 h-3" /> Close
                </button>
              </div>
            <div className="p-2.5 space-y-3 max-h-[78vh] overflow-y-auto">
              {CATEGORY_ORDER.map((cat) => {
                const items = PIDIFINE_PASTES.filter((p) => p.category === cat);
                return (
                  <div key={cat} className="space-y-1.5">
                    <div
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${
                        cat === "EASY"
                          ? "bg-emerald-50 text-emerald-800"
                          : cat === "MEDIUM"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-rose-50 text-rose-800"
                      }`}
                    >
                      {CATEGORY_LABEL[cat]}
                    </div>
                    {items.map((p) => {
                      const active = p.id === spec.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => selectPaste(p)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg border transition cursor-pointer flex items-center gap-2.5 ${
                            active
                              ? "border-teal-600 bg-teal-50 shadow-sm"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-md border border-black/15 shrink-0"
                            style={{ backgroundColor: p.swatchHex }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {p.pidifineCode} · {p.pigmentCode}
                              </span>
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                                {p.category === "EASY" ? "0% Talc" : "Ext. Base"}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">
                              Pig: {p.brochurePigmentRange} · Sol: {p.pdfSolidsRange}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </aside>
          )}

          {/* COL 2: Blend Calculator */}
          <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-5 h-5 rounded border border-white/30"
                  style={{ backgroundColor: spec.swatchHex }}
                />
                <div>
                  <div className="text-sm font-bold leading-tight">
                    {spec.pidifineCode} + Imported Extender Base → {spec.pigmentCode} POS
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Pig: {spec.brochurePigmentRange} · Sol: {spec.pdfSolidsRange} · Est. SG: {evalResult.estDensity}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={autoFitToCurrentBase}
                className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-md cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Batch Controls */}
            <div className="p-3 border-b border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Batch (g)
                </label>
                <input
                  type="number"
                  min={10}
                  step={50}
                  value={batchSizeG}
                  onChange={(e) => setBatchSizeG(Math.max(1, Number(e.target.value) || 100))}
                  className="w-full border border-slate-300 rounded-md px-2 py-1 font-mono font-semibold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Talc Grade
                </label>
                <select
                  value={talcGrade}
                  onChange={(e) => setTalcGrade(e.target.value as "2um" | "2050n")}
                  className="w-full border border-slate-300 rounded-md px-1.5 py-1 bg-white"
                >
                  <option value="2um">2 µm (Preferred)</option>
                  <option value="2050n">2050 N (5 µm)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Co-Humectant
                </label>
                <select
                  value={coHumectantType}
                  onChange={(e) => setCoHumectantType(e.target.value as "PPG 725" | "Glycerol")}
                  className="w-full border border-slate-300 rounded-md px-1.5 py-1 bg-white"
                >
                  <option value="PPG 725">PPG 725 (Akzo)</option>
                  <option value="Glycerol">Glycerol (Lorama)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Paint System
                </label>
                <select
                  value={paintSystem}
                  onChange={(e) => setPaintSystem(e.target.value as "water" | "universal")}
                  className="w-full border border-slate-300 rounded-md px-1.5 py-1 bg-white"
                >
                  <option value="water">Water-Based Only</option>
                  <option value="universal">Universal (Caution)</option>
                </select>
              </div>
            </div>

            {/* Iron Oxide Exception Helper */}
            {spec.category === "EASY" && (
              <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-[11px] text-amber-950 space-y-1.5">
                <div>
                  <strong>Iron Oxide Rule (0% Talc Needed):</strong> {spec.pidifineCode} ({spec.pigmentCode}) already
                  gives ~{evalResult.actualPigmentPct.toFixed(1)}% dense oxide. Use <strong>0% Talc Extender Base</strong>{" "}
                  + 0.6% Bentone WBS pre-gel, OR test a small 5% Extender Base dose (only 2% Talc).
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setBlend((b) => ({ ...b, extenderBaseWt: 0, extraWbs: 0.6, extraDeltaS: 0.5, extraNaoh: 0.08 }))
                    }
                    className="px-2 py-0.5 rounded bg-emerald-700 text-white font-semibold cursor-pointer"
                  >
                    Use 0% Extender Base (Recommended)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBlend((b) => ({ ...b, extenderBaseWt: 5, extraWbs: 0.5, extraDeltaS: 0.3, extraNaoh: 0.05 }))
                    }
                    className="px-2 py-0.5 rounded bg-amber-200 text-amber-950 border border-amber-300 font-semibold cursor-pointer"
                  >
                    Test 5% Universal Base (= {(extenderBase.talc * 0.05).toFixed(1)}% Talc)
                  </button>
                </div>
              </div>
            )}

            {/* Step 2A: Blend Inputs Grouped by Division */}
            <div className="divide-y divide-slate-100">
              <div className="px-4 py-1.5 bg-slate-100 text-[10px] font-bold text-slate-600 grid grid-cols-12">
                <span className="col-span-6">2-Part Blend + Extra Top-Up</span>
                <span className="col-span-3 text-right">wt %</span>
                <span className="col-span-3 text-right">Grams ({batchSizeG}g)</span>
              </div>

              {(
                [
                  {
                    groupTitle: "1. Pigment (Pre-Milled Paste)",
                    badgeClass: "bg-teal-100/80 text-teal-950",
                    rows: [
                      {
                        key: "pasteWt",
                        label: `Imported ${spec.pidifineCode} (${spec.pigmentCode})`,
                        hint: `Active Pig: ${evalResult.actualPigmentPct.toFixed(2)}% · Inherited Surf/Glycol: ${evalResult.inheritedSolidsPct.toFixed(2)}%`,
                        bg: "bg-teal-50/40",
                      },
                    ],
                  },
                  {
                    groupTitle: `2. Extender Base (${extenderBase.talc}% Talc Base)`,
                    badgeClass: "bg-indigo-100/80 text-indigo-950",
                    rows: [
                      {
                        key: "extenderBaseWt",
                        label: `Imported Master Extender Base (${extenderBase.talc}% Talc Base)`,
                        hint: `Supplies ${expandedWeights.talc.toFixed(1)}% Talc + ${(
                          (blend.extenderBaseWt / 100) *
                          extenderBase.bentoneWbs
                        ).toFixed(2)}% WBS + ${((blend.extenderBaseWt / 100) * extenderBase.deltaS5225).toFixed(2)}% DS + ${(
                          (blend.extenderBaseWt / 100) *
                          extenderBase.peg400
                        ).toFixed(1)}% PEG + ${extWaterInBlendPct.toFixed(1)}% H₂O`,
                        bg: "bg-indigo-50/50",
                      },
                    ],
                  },
                  {
                    groupTitle: "3. Extra Top-Up as Required — Humectants",
                    badgeClass: "bg-violet-100/70 text-violet-950",
                    rows: [
                      {
                        key: "extraPeg400",
                        label: "Extra PEG 400",
                        hint: `Base gives ${((blend.extenderBaseWt / 100) * extenderBase.peg400).toFixed(1)}% → Total ${expandedWeights.peg400.toFixed(1)}%`,
                        bg: "",
                      },
                      {
                        key: "extraCoHumectant",
                        label: `Extra ${coHumectantType}`,
                        hint: `Base gives ${((blend.extenderBaseWt / 100) * extenderBase.coHumectant).toFixed(1)}% → Total ${expandedWeights.coHumectant.toFixed(1)}%`,
                        bg: "",
                      },
                    ],
                  },
                  {
                    groupTitle: "3B. Extra Top-Up as Required — Clay & Dispersant",
                    badgeClass: "bg-emerald-100/70 text-emerald-950",
                    rows: [
                      {
                        key: "extraWbs",
                        label: "Extra Bentone WBS (dry)",
                        hint: `Total active WBS: ${expandedWeights.bentoneWbs.toFixed(2)}% (target 60–90 KU)`,
                        bg: "",
                      },
                      {
                        key: "extraWbsPreGel",
                        label: `Extra WBS Pre-Gel (${preGelConcPct}% WBS)`,
                        hint: `Supplies ${preGelActiveWbsPct.toFixed(2)}% active WBS + ${preGelWaterPct.toFixed(2)}% H₂O`,
                        bg: "bg-emerald-50/40",
                      },
                      {
                        key: "extraDeltaS",
                        label: "Extra DELTA-S 5225",
                        hint: `Total DS: ${expandedWeights.deltaS5225.toFixed(2)}%`,
                        bg: "",
                      },
                      {
                        key: "extraNaoh",
                        label: "Extra 25% NaOH",
                        hint: `Total NaOH: ${expandedWeights.naoh25.toFixed(2)}% (Target DS ratio: ${evalResult.expectedNaohPct.toFixed(2)}%)`,
                        bg: "",
                      },
                      {
                        key: "extraHec",
                        label: "Optional HEC (Waterborne only)",
                        hint: "Default 0% · Max 0.5%",
                        bg: "",
                      },
                    ],
                  },
                  {
                    groupTitle: "3C. Extra Top-Up as Required — Defoamer & Biocide",
                    badgeClass: "bg-amber-100/70 text-amber-950",
                    rows: [
                      {
                        key: "extraDefoamer",
                        label: "Extra Defoamer",
                        hint: `Total Defoamer: ${expandedWeights.defoamer.toFixed(2)}%`,
                        bg: "",
                      },
                      {
                        key: "extraBiocide",
                        label: "Extra Biocide",
                        hint: `Total Biocide: ${expandedWeights.biocide.toFixed(2)}%`,
                        bg: "",
                      },
                    ],
                  },
                ] as {
                  groupTitle: string;
                  badgeClass: string;
                  rows: { key: keyof PidifineExtenderBlend; label: string; hint: string; bg: string }[];
                }[]
              ).map((group) => (
                <div key={group.groupTitle}>
                  <div
                    className={`px-4 py-1 text-[10px] font-bold uppercase tracking-wide border-t border-b border-slate-100 ${group.badgeClass}`}
                  >
                    {group.groupTitle}
                  </div>
                  <div className="divide-y divide-slate-100">
                    {group.rows.map((row) => (
                      <div
                        key={row.key}
                        className={`px-4 py-1.5 grid grid-cols-12 items-center gap-2 ${row.bg}`}
                      >
                        <div className="col-span-6">
                          <div className="text-xs font-semibold text-slate-900">{row.label}</div>
                          <div className="text-[10px] text-slate-500">{row.hint}</div>
                        </div>
                        <div className="col-span-3">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={row.key === "extraNaoh" ? 0.02 : 0.1}
                            value={blend[row.key] ?? 0}
                            onChange={(e) => updateBlendField(row.key, e.target.value)}
                            className="w-full text-right font-mono text-xs border border-slate-300 rounded px-2 py-1"
                          />
                        </div>
                        <div className="col-span-3 text-right font-mono text-xs font-semibold text-slate-700">
                          {grams(blend[row.key] ?? 0)} g
                        </div>
                      </div>
                    ))}
                    {group.groupTitle.startsWith("3B.") && (
                      <div className="px-4 py-2 bg-emerald-50/60 border-t border-emerald-200/70 space-y-1.5 text-[10px]">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-bold text-emerald-950">
                            WBS Pre-Gel Calculator (Default 8%, Editable)
                          </span>
                          {blend.extraWbs > 0 && preGelConcPct > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setBlend((b) => ({
                                  ...b,
                                  extraWbsPreGel: Number(
                                    ((b.extraWbsPreGel ?? 0) + (b.extraWbs / preGelConcPct) * 100).toFixed(2)
                                  ),
                                  extraWbs: 0,
                                }))
                              }
                              className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
                            >
                              Convert {blend.extraWbs}% Dry → {preGelConcPct}% Pre-Gel
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-slate-700">
                          <label className="inline-flex items-center gap-1">
                            <span>Pre-Gel %:</span>
                            <input
                              type="number"
                              min={1}
                              max={25}
                              step={0.5}
                              value={preGelConcPct}
                              onChange={(e) =>
                                setPreGelConcPct(Math.max(1, Math.min(25, Number(e.target.value) || 8)))
                              }
                              className="w-12 text-right font-mono border border-emerald-300 bg-white rounded px-1 py-0.5 text-[11px]"
                            />
                          </label>
                          <label className="inline-flex items-center gap-1">
                            <span>Make Batch (g):</span>
                            <input
                              type="number"
                              min={10}
                              step={50}
                              value={preGelCalcBatchG}
                              onChange={(e) => setPreGelCalcBatchG(Math.max(10, Number(e.target.value) || 100))}
                              className="w-14 text-right font-mono border border-emerald-300 bg-white rounded px-1 py-0.5 text-[11px]"
                            />
                          </label>
                          <span className="font-mono font-semibold text-emerald-950">
                            = {((preGelCalcBatchG * preGelConcPct) / 100).toFixed(2)} g WBS +{" "}
                            {(preGelCalcBatchG - (preGelCalcBatchG * preGelConcPct) / 100).toFixed(2)} g DM Water
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wide bg-sky-100/80 text-sky-900 border-t border-sky-200">
                4. Water Balance (Auto)
              </div>

              <div
                className={`px-4 py-2 grid grid-cols-12 items-center ${
                  freeWaterShownPct < 0
                    ? "bg-red-50 text-red-900"
                    : "bg-sky-50/70 text-slate-900"
                }`}
              >
                <div className="col-span-6">
                  <div className="text-xs font-bold">Added Free DM Water (auto)</div>
                  <div className="text-[10px] text-slate-600">
                    + {extWaterInBlendPct.toFixed(1)}% Base + {evalResult.inheritedWaterPct.toFixed(1)}%{" "}
                    {spec.pidifineCode}
                    {preGelWaterPct > 0 ? ` + ${preGelWaterPct.toFixed(1)}% Pre-Gel` : ""} ={" "}
                    {evalResult.totalWaterPct.toFixed(1)}% Total H₂O
                  </div>
                </div>
                <div className="col-span-3 text-right font-mono text-xs font-bold">
                  {freeWaterShownPct.toFixed(2)} %
                </div>
                <div className="col-span-3 text-right font-mono text-xs font-bold">
                  {grams(freeWaterShownPct)} g
                </div>
              </div>
            </div>
          </section>

          {/* COL 3: Expanded 100% True Batch Composition (Paste + Extender Base + Trim) */}
          <section
            className={`${
              showPasteList ? "lg:col-span-3" : "lg:col-span-4"
            } bg-white border-2 border-teal-200 rounded-xl shadow-sm overflow-hidden`}
          >
            <div className="px-4 py-3 bg-teal-900 text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                Expanded 100% True Batch
              </div>
              <span className="text-[10px] font-mono bg-teal-800 border border-teal-700 px-2 py-0.5 rounded-full">
                {batchSizeG}g
              </span>
            </div>
            <div className="px-3 py-1.5 bg-teal-50/70 border-b border-teal-200 text-[10px] text-teal-950 font-semibold">
              Imported {spec.pidifineCode} ({blend.pasteWt.toFixed(1)}%) + {extenderBase.talc}% Talc Base ({blend.extenderBaseWt.toFixed(1)}%) + Extra Top-Up → True 100%
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="px-3 py-1.5 bg-slate-100 text-[10px] font-bold text-slate-600 grid grid-cols-12">
                <span className="col-span-6">Ingredient (Lab Order)</span>
                <span className="col-span-3 text-right">wt %</span>
                <span className="col-span-3 text-right">Grams</span>
              </div>

              {(() => {
                const f = blend.extenderBaseWt / 100;
                const rows: { label: string; src: string; pct: number; group?: string }[] = [
                  {
                    label: `Active ${spec.pigmentCode} Pigment`,
                    src: `${assumedPigPct.toFixed(1)}% of ${blend.pasteWt.toFixed(1)}% paste`,
                    pct: evalResult.actualPigmentPct,
                    group: "bg-teal-50/40",
                  },
                  {
                    label: "Inherited Paste Additives",
                    src: `Surf + Glycol inside ${spec.pidifineCode}`,
                    pct: evalResult.inheritedSolidsPct,
                    group: "bg-teal-50/40",
                  },
                  {
                    label: `DELTA-S 5225 (Total)`,
                    src: `Base: ${(extenderBase.deltaS5225 * f).toFixed(2)}% + Trim: ${blend.extraDeltaS.toFixed(2)}%`,
                    pct: expandedWeights.deltaS5225,
                  },
                  {
                    label: "25% NaOH (Total)",
                    src: `Base: ${(extenderBase.naoh25 * f).toFixed(2)}% + Trim: ${blend.extraNaoh.toFixed(2)}%`,
                    pct: expandedWeights.naoh25,
                  },
                  {
                    label: "PEG 400 (Total)",
                    src: `Base: ${(extenderBase.peg400 * f).toFixed(1)}% + Trim: ${blend.extraPeg400.toFixed(1)}%`,
                    pct: expandedWeights.peg400,
                  },
                  {
                    label: `${coHumectantType} (Total)`,
                    src: `Base: ${(extenderBase.coHumectant * f).toFixed(1)}% + Trim: ${blend.extraCoHumectant.toFixed(1)}%`,
                    pct: expandedWeights.coHumectant,
                  },
                  {
                    label: `Talc (${talcGrade === "2um" ? "2 µm" : "5 µm"})`,
                    src: `${extenderBase.talc}% × ${blend.extenderBaseWt.toFixed(1)}% Base`,
                    pct: expandedWeights.talc,
                    group: "bg-indigo-50/35",
                  },
                  ...(expandedWeights.kaolin > 0
                    ? [
                        {
                          label: "Kaolin Clay",
                          src: `${extenderBase.kaolin}% × ${blend.extenderBaseWt.toFixed(1)}% Base`,
                          pct: expandedWeights.kaolin,
                          group: "bg-indigo-50/35",
                        },
                      ]
                    : []),
                  {
                    label: "Bentone WBS (Total)",
                    src: `Base: ${(extenderBase.bentoneWbs * f).toFixed(2)}% + Dry: ${blend.extraWbs.toFixed(2)}%${
                      preGelActiveWbsPct > 0 ? ` + PreGel: ${preGelActiveWbsPct.toFixed(2)}%` : ""
                    }`,
                    pct: expandedWeights.bentoneWbs,
                    group: "bg-indigo-50/35",
                  },
                  ...(expandedWeights.hec > 0
                    ? [
                        {
                          label: "HEC (Waterborne only)",
                          src: "Trim addition",
                          pct: expandedWeights.hec,
                        },
                      ]
                    : []),
                  {
                    label: "Defoamer (Total)",
                    src: `Base: ${(extenderBase.defoamer * f).toFixed(2)}% + Trim: ${blend.extraDefoamer.toFixed(2)}%`,
                    pct: expandedWeights.defoamer,
                  },
                  {
                    label: "Biocide (Total)",
                    src: `Base: ${(extenderBase.biocide * f).toFixed(2)}% + Trim: ${blend.extraBiocide.toFixed(2)}%`,
                    pct: expandedWeights.biocide,
                  },
                  {
                    label: "Total DM Water (All)",
                    src: `Paste ${evalResult.inheritedWaterPct.toFixed(1)}% + Base ${extWaterInBlendPct.toFixed(1)}%${
                      preGelWaterPct > 0 ? ` + PreGel ${preGelWaterPct.toFixed(1)}%` : ""
                    } + Free ${Math.max(0, freeWaterShownPct).toFixed(1)}%`,
                    pct: evalResult.totalWaterPct,
                    group: "bg-sky-50/60",
                  },
                ];

                return rows.map((r) => (
                  <div
                    key={r.label}
                    className={`px-3 py-1.5 grid grid-cols-12 items-center gap-1 ${r.group ?? ""}`}
                  >
                    <div className="col-span-6 min-w-0">
                      <div className="text-[11px] font-semibold text-slate-900 truncate">{r.label}</div>
                      <div className="text-[9px] text-slate-500 truncate">{r.src}</div>
                    </div>
                    <div className="col-span-3 text-right font-mono text-[11px] font-semibold text-slate-800">
                      {r.pct.toFixed(2)}%
                    </div>
                    <div className="col-span-3 text-right font-mono text-[11px] text-slate-700">
                      {grams(r.pct)} g
                    </div>
                  </div>
                ));
              })()}

              <div className="px-3 py-2 bg-slate-900 text-white grid grid-cols-12 items-center font-mono text-[11px] font-bold">
                <span className="col-span-6 font-sans">Total Batch</span>
                <span className="col-span-3 text-right">
                  {evalResult.freeWaterAddedPct < 0
                    ? `${(100 - evalResult.freeWaterAddedPct).toFixed(1)}%`
                    : "100.00%"}
                </span>
                <span className="col-span-3 text-right">
                  {evalResult.freeWaterAddedPct < 0
                    ? `${grams(100 - evalResult.freeWaterAddedPct)} g`
                    : `${batchSizeG.toFixed(batchSizeG >= 1000 ? 1 : 2)} g`}
                </span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2 text-[11px]">
              <div className="flex items-center justify-between text-slate-700">
                <span>Particulate Solids:</span>
                <strong className="font-mono">{evalResult.totalParticulateSolidsPct.toFixed(1)}%</strong>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span>Total Non-Volatile:</span>
                <strong className="font-mono">{(100 - evalResult.totalWaterPct).toFixed(1)}%</strong>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full flex items-center justify-center gap-1.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print Expanded Formula
              </button>
            </div>
          </section>

          {/* COL 4: Live Pidifine Guardrail Engine (Identical 11 Rulebook Checks) */}
          <section
            className={`${
              showPasteList ? "lg:col-span-3" : "lg:col-span-4"
            } bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden`}
          >
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-teal-400" />
                Live Expanded Guardrails
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold">
                {evalResult.failCount > 0 && (
                  <span className="bg-red-500 text-white px-2 py-0.5 rounded-full">
                    {evalResult.failCount} FAIL
                  </span>
                )}
                {evalResult.warnCount > 0 && (
                  <span className="bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                    {evalResult.warnCount} WARN
                  </span>
                )}
                <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                  {evalResult.passCount} PASS
                </span>
              </div>
            </div>

            <div className="p-3 space-y-2 max-h-[82vh] overflow-y-auto">
              {evalResult.checks.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-lg border p-2.5 text-xs ${
                    c.status === "PASS"
                      ? "bg-emerald-50/40 border-emerald-200"
                      : c.status === "WARN"
                      ? "bg-amber-50/70 border-amber-200"
                      : "bg-red-50/80 border-red-300"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 leading-snug">
                      {c.status === "PASS" && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                      {c.status === "WARN" && (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      {c.status === "FAIL" && <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                      <span>{c.label}</span>
                    </div>
                    <div className="inline-block font-mono font-bold text-[11px] bg-white/90 border border-black/10 rounded px-2 py-0.5 text-slate-900">
                      {c.valueText}
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-700 mt-1">{c.message}</div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    <strong>Target:</strong> {c.targetText}
                  </div>
                  {c.status !== "PASS" && (
                    <div className="mt-1.5 pt-1.5 border-t border-black/10 grid grid-cols-1 gap-1 text-[10px]">
                      {c.howToFix && (
                        <div className="bg-white/80 border border-teal-200 rounded px-2 py-1 text-teal-900 font-semibold">
                          → How to fix: {c.howToFix}
                        </div>
                      )}
                      <div className="text-amber-900">
                        <strong>If too low:</strong> {c.ifTooLow}
                      </div>
                      <div className="text-red-900">
                        <strong>If too high:</strong> {c.ifTooHigh}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* BOTTOM ROW: Why 1 Single Extender Base Works + Shop-Floor 2-Stage Mixing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Info className="w-4 h-4 text-teal-600" />
              Can One Single Extender Base Work for All 12 Pidifine Pastes?
            </div>
            <ul className="space-y-2 text-slate-700 list-disc pl-4">
              <li>
                <strong>Yes — for all 10 Organic &amp; Black grades!</strong> Making the{" "}
                <strong>Universal 40% Talc + 1.6% Bentone WBS Base</strong> once in bulk lets you add{" "}
                <strong>20–32.5%</strong> of that single base to deliver <strong>8–13% Talc</strong>,{" "}
                <strong>0.32–0.52% WBS</strong>, and pre-neutralized <strong>DELTA-S 5225</strong> (with zero
                bead milling!).
              </li>
              <li>
                <strong>Why we top up extra PEG 400 + {coHumectantType} at blending:</strong> If you put all 16%
                humectant inside the Extender Base, high-dose pastes like <strong>P 709 (66%)</strong> and{" "}
                <strong>P 791 (72%)</strong> would run out of water room or exceed Akzo&apos;s 28% ceiling. Keeping{" "}
                <strong>16% PEG + 6% PPG</strong> in the Extender Base and trimming <strong>4–7%</strong> at let-down
                fits every single grade!
              </li>
              <li>
                <strong>Exception — Iron Oxides (P 721 PR101 &amp; P 701 PY42):</strong> Oxides already sit at{" "}
                <strong>48–56% solids</strong>, so they need <strong>0% Talc</strong> (Valspar cuts Talc to 0% on
                PR101/PY42). For oxides, just skip the Talc Extender Base and blend with an{" "}
                <strong>8% Bentone WBS Pre-Gel + PEG 400/PPG 725</strong> (or cap the Universal Base at ≤ 5%).
              </li>
            </ul>
          </section>

          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <FlaskConical className="w-4 h-4 text-teal-600" />
                2-Stage Shop-Floor Mixing ({batchSizeG} g {spec.pidifineCode} Batch)
              </span>
              <a
                href={encodeURI(spec.pdfPath)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline"
              >
                Open {spec.pidifineCode} Doc <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <ol className="space-y-2 text-slate-700">
              {[
                `Stage A (Once in bulk): Make ${extBatchKg} kg of Master Extender Base (DM Water + PEG/PPG + Defoamer → hydrate Bentone WBS 5 min → neutralize DELTA-S 5225 + 25% NaOH until clear red-transparent pH 8.0–8.5 → disperse Talc 2 µm @ 1000 rpm, Hegman < 10 µm → Biocide).`,
                `Stage B Step 1 (3 min): Pre-mix ${grams(evalResult.freeWaterAddedPct)} g Free DM Water + ${grams(blend.extraPeg400)} g extra PEG 400 + ${grams(blend.extraCoHumectant)} g extra ${coHumectantType}${blend.extraDefoamer > 0 ? ` + ${grams(blend.extraDefoamer)} g extra Defoamer` : ""}.`,
                `Stage B Step 2 (5 min): Stir in ${grams(blend.extenderBaseWt)} g Master Extender Base${blend.extraWbs > 0 ? ` (or ${grams(blend.extraWbs)} g Bentone WBS + ${grams(blend.extraDeltaS)} g DS + ${grams(blend.extraNaoh)} g NaOH)` : ""} until smooth and uniform.`,
                `Stage B Step 3 (15 min @ 500–800 rpm): Gently stir in ${grams(blend.pasteWt)} g Pidifine ${spec.pidifineCode}${blend.extraBiocide > 0 ? ` + ${grams(blend.extraBiocide)} g extra Biocide` : ""} (zero bead milling; avoid Ammonia/Amines!).`,
                `QC Check: Verify final pH 8.0–8.8, viscosity 60–90 KU (≤ 120 KU cold), rub-up in waterborne base paint, and 24 h Sand Trail open-nozzle test.`,
              ].map((step, i) => (
                <li key={i} className="flex gap-2.5 items-start">
                  <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* BOTTOM FULL GUIDE: Why 30% / 40% / 60% Talc Bases Were Made, What's Concentrated & Organics vs. Oxides */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Beaker className="w-4 h-4 text-teal-300" />
              Formulator&apos;s Guide — Why 30% / 40% / 60% Talc Bases Exist, What&apos;s Concentrated &amp; Organics vs. Oxides
            </div>
            <span className="text-[11px] text-slate-300">
              Shop-floor reference for choosing &amp; dosing your single Extender Base
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* 1. Why Make a Master Extender Base + What Is Concentrated Inside */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 bg-teal-50/60 border border-teal-200 rounded-xl p-4 space-y-2">
                <div className="font-bold text-teal-950 text-sm">
                  1. Why Make a Master Extender Base at All?
                </div>
                <p className="text-slate-700 leading-relaxed">
                  Raw <strong>Pidifine</strong> pastes already have <strong>pigment + surfactant + water</strong>{" "}
                  pre-milled, so you never need to bead-mill the pigment again. However, pouring raw Pidifine straight
                  into a POS dispenser fails because:
                </p>
                <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                  <li>
                    <strong>Low-solid organics (10–20% pigment) are too watery</strong> → they drip/leak from open
                    nozzles and plug tips overnight.
                  </li>
                  <li>
                    <strong>Pidifine sits at pH 6–8 &amp; wide factory viscosity (1–50 poise)</strong> → without
                    rheology control, thin lots settle or drip.
                  </li>
                  <li>
                    <strong>Time saver:</strong> Disperse <strong>Talc 2 µm + Bentone WBS + DELTA-S 5225 + 25% NaOH</strong>{" "}
                    once in one bulk drum (15 min @ 1000 rpm, Hegman &lt; 10 µm), then gently stir into any Pidifine
                    paste in 15 minutes!
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7 border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-3.5 py-2 bg-slate-100 font-bold text-slate-900 border-b border-slate-200">
                  2. What Is Concentrated Inside the Extender Base (and Why)
                </div>
                <div className="divide-y divide-slate-100">
                  {[
                    [
                      "Talc 2 µm (30% / 40% / 60%)",
                      "Neutral particulate body so organic colorants hit 20–35% total solids (Akzo 0.8–2.75:1 Solids:Liquids) without drying the tip or hurting tint strength.",
                    ],
                    [
                      "Bentone WBS (1.2% / 1.6% / 1.8%)",
                      "Anti-settling smectite clay — builds shear-thinning flow (60–90 KU) so colorants never drip when idle or cake in canisters, yet pump easily.",
                    ],
                    [
                      "DELTA-S 5225 + 25% NaOH (10% on Talc+WBS; 1.5:10 NaOH)",
                      "Pre-wets Talc & WBS at pH 8.0–8.5 (clear red-transparent). If Talc/WBS isn't pre-wetted, it steals surfactant from Pidifine and flocculates the pigment!",
                    ],
                    [
                      "PEG 400 + PPG 725",
                      "Open-nozzle humectant + anti-stalactite — keeps the Extender Base drum from skinning and supplies part of the colorant's anti-drying protection.",
                    ],
                    [
                      "Defoamer + Biocide",
                      "Prevents air trapping during 1000 rpm Talc dispersion and protects the stock drum from bacterial spoilage.",
                    ],
                    [
                      "DM Water (25.9–43.2%)",
                      "Hydrates Bentone WBS and sets drum pourability / pump viscosity.",
                    ],
                  ].map(([item, why]) => (
                    <div key={item} className="px-3.5 py-2 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3">
                      <div className="sm:col-span-4 font-semibold text-slate-900">{item}</div>
                      <div className="sm:col-span-8 text-slate-600">{why}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Why 30% vs 40% vs 60% Talc Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-100 font-bold text-slate-900 border-b border-slate-200">
                3. Why 30% Talc vs. 40% Talc vs. 60% Talc? (Pick the Right Strength for Your Shop)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3">Extender Base Preset</th>
                      <th className="py-2 px-3">Solids &amp; Water</th>
                      <th className="py-2 px-3">Dose for 10–12% Talc</th>
                      <th className="py-2 px-3">Why It Exists / Best Use</th>
                      <th className="py-2 px-3">Limitation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">Easy-Pour 30% Talc Base</td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">31.2% solids · 43.2% H₂O</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-800">33–40%</td>
                      <td className="py-2.5 px-3 text-slate-700">
                        <strong>Easiest to manufacture, pour &amp; pump!</strong> Low drum viscosity, fast WBS
                        hydration, minimal heat, zero caking. Ideal for low/medium-dose organics (P 765 29%, P 731 22%,
                        P 768 27%, P 748 36%, P 751 38%, P 705 42%).
                      </td>
                      <td className="py-2.5 px-3 text-amber-900">
                        <strong>Too dilute for high-paste grades:</strong> P 709 (66%) &amp; P 791 (72%) only leave
                        28–34% room — 33–40% base won&apos;t fit!
                      </td>
                    </tr>
                    <tr className="bg-teal-50/50">
                      <td className="py-2.5 px-3 font-bold text-teal-950">
                        Universal 40% Talc Base
                        <span className="block text-[10px] font-semibold text-teal-700">(Recommended)</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">41.6% solids · 30.4% H₂O</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-teal-800">20–32.5%</td>
                      <td className="py-2.5 px-3 text-slate-700">
                        <strong>One single drum fits ALL 10 Organic &amp; Black grades</strong> (even P 709 @ 25% base
                        and P 791 @ 20% base!), while still pouring smoothly in the lab/plant.
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        Needs 4–7% extra PEG 400 + PPG 725 trim at let-down (intentionally kept out of base so P 709 /
                        P 791 stay ≤ 28% plasticizers).
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">ColourFal-Style 60% Talc Conc.</td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">61.8% solids · 25.9% H₂O</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-800">13–22%</td>
                      <td className="py-2.5 px-3 text-slate-700">
                        <strong>Maximum water/humectant room</strong> for very dilute pastes (matches ColourFal 900-000
                        EXT &amp; Valspar 60.5% Talc paste). Only 17–20% delivers 10–12% Talc.
                      </td>
                      <td className="py-2.5 px-3 text-amber-900">
                        <strong>Thick paste</strong> — needs strong high-speed disperser (HSD), and almost all PEG 400 +
                        PPG 725 must be added separately.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. Organics & Black vs. Inorganics + Quick Decision Rule */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-emerald-950 text-sm">
                  4A. Organics &amp; Black (10 Grades) — ALWAYS Use Talc Extender Base
                </div>
                <p className="text-slate-700 leading-relaxed">
                  <strong>P 709 (PY74), P 755 (PY154), P 783 (PY83), P 705 (PR254), P 748 (PR112), P 751 (PR8), P 765 (PB15:3), P 731 (PG7), P 768 (PBk7), P 791 (PV23):</strong>{" "}
                  Organic pigments sit at only <strong>9–19%</strong> active pigment in POS colorants. Without{" "}
                  <strong>8–13% Talc + 0.3–0.5% Bentone WBS</strong>, particulate solids drop below 20% → watery
                  leaking, nozzle crusting, and soft/tacky paint films. Use <strong>20–32.5%</strong> of the 40% base
                  (or 33–40% of the 30% base).
                </p>
              </div>

              <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-amber-950 text-sm">
                  4B. Inorganic Iron Oxides (P 721 &amp; P 701) — Skip Talc (0% Base)!
                </div>
                <p className="text-slate-700 leading-relaxed">
                  <strong>P 721 (PR101 Red Oxide) &amp; P 701 (PY42 Yellow Oxide):</strong> Already sit at{" "}
                  <strong>48–56% heavy mineral solids</strong>! Adding 10% Talc pushes solids above 58–62%, drying out
                  POS tips and overloading pumps (&gt; 120 KU). That&apos;s why Valspar cuts Talc to <strong>0%</strong>{" "}
                  on oxides — use <strong>0% Talc Base + 0.6% Bentone WBS pre-gel + PEG 400/PPG 725</strong> (or cap
                  the Universal Base at ≤ 5%).
                </p>
              </div>
            </div>

            {/* 5. Other Patent Surfactants & Alternative Extenders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="border border-indigo-200 bg-indigo-50/35 rounded-xl p-4 space-y-2">
                <div className="font-bold text-indigo-950 text-sm">
                  5A. Do We Have to Use Only DELTA-S 5225? (Patent &amp; Commercial Surfactants)
                </div>
                <p className="text-slate-700 leading-relaxed">
                  <strong>No — you can use simpler non-ionic or patent wetting packages!</strong> Across our patents &amp;
                  commercial 60% Talc benchmarks, three proven surfactant routes exist:
                </p>
                <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                  <li>
                    <strong>Valspar 60.5% Talc Paste (US 8,822,580 B2, p. 12 — Zero NaOH):</strong> Uses{" "}
                    <strong>1.9% Rhodasurf BC-630</strong> (VOC-free non-ionic tridecyl alcohol ethoxylate) +{" "}
                    <strong>1.9% Soy Lecithin</strong> (co-surfactant) + 4.0% PEG 300 + 31.7% Water/Biocide (~6.3% total
                    surfactant on Talc). Simple, neutral pH, no NaOH step! *(Valspar specifically replaced VOC Lutensol
                    XP-50 with Rhodasurf BC-630.)*
                  </li>
                  <li>
                    <strong>Akzo Nobel Extender Base (US20150291821A1, Ex. 1):</strong> Uses{" "}
                    <strong>1.08% Bermodol 2532 + 1.53% Bermodol 2543</strong> (non-ionic surfactants) +{" "}
                    <strong>0.79% Dispersogen LFH</strong> (anionic wetting agent) + 10.2% PPG 725 + 3.41% PEG 400.
                  </li>
                  <li>
                    <strong>ColourFal 900-000 EXT &amp; Heubach MS 531 (60% Talc Benchmarks):</strong> ColourFal uses{" "}
                    <strong>3.6% DELTA-S 5225 (6% on Talc) + 0.54% 25% NaOH</strong> + 0.3% WBS + 5% PEG 400 + 4% PPG
                    725; Heubach MS 531 uses 60% Talc + 18% non-volatile humectant/dispersant (78% total solids, 22%
                    water, SG 1.68).
                  </li>
                  <li>
                    <strong>Lorama (WO2012034208A1):</strong> Skips a separate Talc paste and uses{" "}
                    <strong>Intermediate 23A (Urea + Glycerol + PEG-400 + Water)</strong> + VOC/APEO-free surfactant +
                    15% NaOH (useful hint: pairing Glycerol + PEG 400 gives -15 °C freeze/thaw stability).
                  </li>
                </ul>
                <div className="text-[11px] bg-white border border-indigo-200 rounded px-2.5 py-1.5 text-indigo-950">
                  <strong>Avoid in Pidifine Extender Base:</strong> VOC Lutensol XP-50, NPE/APEO surfactants, Cationics,
                  and Ammonia/Amines (Pidifine SDS Sec. X). See{" "}
                  <Link href="/non-ionic-agents" className="underline font-semibold">
                    Non-Ionic Wetters Guide
                  </Link>{" "}
                  &amp;{" "}
                  <Link href="/two-base" className="underline font-semibold">
                    Own Two-Base
                  </Link>
                  .
                </div>
              </div>

              <div className="border border-sky-200 bg-sky-50/35 rounded-xl p-4 space-y-2">
                <div className="font-bold text-sky-950 text-sm">
                  5B. Can We Use Another Extender Instead of Talc 2 µm?
                </div>
                <p className="text-slate-700 leading-relaxed">
                  Yes — Talc is just an inert mineral extender, so other fine extenders (<strong>≤ 5 µm</strong> per
                  Glidden US 5,340,394) can be used, with clear trade-offs:
                </p>
                <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                  <li>
                    <strong>Talc 2 µm (FDTALP30009, SG 2.76 — Best Overall):</strong> Platy slip protects POS pump seals,
                    low water demand, pH 9.35 slurry matches DELTA-S, proven 24+ h Sand Trail &amp; Blocking ≥ 4 in
                    Valspar. *(Avoid coarse 2050 N D97 22 µm if 2 µm is available.)*
                  </li>
                  <li>
                    <strong>Kaolin Clay (ASP 602 / ASP 170, SG ~2.60 — Proven Patent Alternative):</strong> Used at{" "}
                    <strong>20.1%</strong> in Akzo Nobel Ex. 1 (with 6.73% Attagel 50) and <strong>15%</strong> in Delta
                    Form. 7. Slightly higher viscosity/oil absorption than Talc — you can test replacing part or all of
                    Talc using the <strong>Kaolin %</strong> box in 1A!
                  </li>
                  <li>
                    <strong>Barium Sulfate / Blanc Fixe (SG ~4.4 — Caution):</strong> Chemically inert, but very high SG
                    causes fast hard-caking in POS canisters unless WBS is raised to 0.6–0.8%.
                  </li>
                  <li>
                    <strong>Calcium Carbonate / Chalk (CaCO₃, SG ~2.7 — Avoid for Exterior/Acidic):</strong> Cheap, but
                    reacts if pH drifts below 7 (Pidifine is pH 6–8!) and hurts exterior weatherfastness/efflorescence.
                  </li>
                </ul>
              </div>
            </div>

            {/* 6. Colanyl Extender MS 531 + Pidilite & Harmony Ingredients Evaluation */}
            <div className="space-y-4">
              {/* 6A. Colanyl Extender MS 531 (Sudarshan) */}
              <div className="border border-teal-200 bg-teal-50/35 rounded-xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-teal-950 text-sm">
                    6A. Commercial Benchmark: Colanyl® Extender MS 531 (Sudarshan)
                  </div>
                  <a
                    href={encodeURI("/PDFs/colonyl extender/Colanyl Extender MS 531 - Sudarshan Chemical Industries Limited_.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-teal-700 hover:bg-teal-600 text-white px-2.5 py-1 rounded"
                  >
                    Open Colanyl MS 531 PDF <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  Aqueous binder-free colorless inorganic extender preparation, <strong>APEO-free</strong>, compatible
                  with <strong>low-VOC &amp; VOC-free</strong> decorative paints and suitable for{" "}
                  <strong>manual and automatic POS dispensing equipment</strong> (miscible in all proportions with
                  pigment preparations).
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 font-mono text-[11px]">
                  <div className="bg-white border border-teal-200 rounded px-2.5 py-1.5">
                    <span className="block font-sans text-[9px] text-slate-500">Pigment / Extender</span>
                    <strong>60%</strong>
                  </div>
                  <div className="bg-white border border-teal-200 rounded px-2.5 py-1.5">
                    <span className="block font-sans text-[9px] text-slate-500">Total Solids</span>
                    <strong>78%</strong>
                  </div>
                  <div className="bg-white border border-teal-200 rounded px-2.5 py-1.5">
                    <span className="block font-sans text-[9px] text-slate-500">Glycols + Disp.</span>
                    <strong>~18% (Polyglycol)</strong>
                  </div>
                  <div className="bg-white border border-teal-200 rounded px-2.5 py-1.5">
                    <span className="block font-sans text-[9px] text-slate-500">Water</span>
                    <strong>22%</strong>
                  </div>
                  <div className="bg-white border border-teal-200 rounded px-2.5 py-1.5">
                    <span className="block font-sans text-[9px] text-slate-500">Viscosity</span>
                    <strong>1.0–2.0 Pa·s</strong>
                  </div>
                  <div className="bg-white border border-teal-200 rounded px-2.5 py-1.5">
                    <span className="block font-sans text-[9px] text-slate-500">Density / pH</span>
                    <strong>1.68 · pH ~9.5</strong>
                  </div>
                </div>
                <div className="text-[11px] text-teal-950 bg-white border border-teal-200 rounded px-3 py-1.5">
                  <strong>Target Benchmark Clue:</strong> Notice that Sudarshan&apos;s commercial 60% Extender holds{" "}
                  <strong>pH ~9.5</strong> (matching our Talc 2 µm slurry pH 9.35 + NaOH-neutralized DELTA-S) and{" "}
                  <strong>1.0–2.0 Pa·s (1,000–2,000 cPs)</strong> smooth dispenser-ready viscosity with{" "}
                  <strong>Polyglycol</strong> (~18% non-volatile polyglycol + dispersant).
                </div>
              </div>

              {/* 6B. Pidilite & Harmony Dispersing & Wetting Agents */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    6B. Can We Use Pidilite &amp; Harmony Dispersing / Wetting Agents in Our Talc Extender Base?
                  </span>
                  <span className="text-[10px] font-semibold text-slate-600">
                    Evaluated from your uploaded TDS PDFs
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                        <th className="py-2 px-3">Product (Supplier)</th>
                        <th className="py-2 px-2">Chemistry &amp; Specs</th>
                        <th className="py-2 px-2">APEO / VOC</th>
                        <th className="py-2 px-2">Role &amp; Dose in Talc Extender Base</th>
                        <th className="py-2 px-3">Verdict &amp; TDS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="bg-emerald-50/40">
                        <td className="py-2 px-3 font-bold text-emerald-950">Pidicryl 6300 J (Pidilite)</td>
                        <td className="py-2 px-2 text-slate-700">
                          Sodium salt of acrylic co-polymer in water · 45 ± 1% solids · pH 6.3–7.7 · 0.1–5.0 Ps
                        </td>
                        <td className="py-2 px-2 font-semibold text-emerald-800">
                          APEO, Formaldehyde, Phthalate &amp; Ammonia-Free
                        </td>
                        <td className="py-2 px-2 text-slate-700">
                          <strong>Primary inorganic dispersant</strong> for clay/Talc/TiO₂ (effective pH 5–12, &gt;80 °C).
                          Use ~1.5–3.0% on Talc + pair with an APEO-free non-ionic wetter (e.g. Rhodasurf BC-630 or
                          DELTA-S 5225).
                        </td>
                        <td className="py-2 px-3">
                          <span className="inline-block bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded mb-1">
                            YES — BEST DISPERSANT
                          </span>
                          <a
                            href={encodeURI("/PDFs/pidilite,harmony ingredients/Pidicryl 6300 J - TDS (1).pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-[11px] font-semibold text-teal-700 hover:underline"
                          >
                            Open TDS ↗
                          </a>
                        </td>
                      </tr>
                      <tr className="bg-emerald-50/25">
                        <td className="py-2 px-3 font-bold text-slate-900">Additive WD 5235 (Harmony)</td>
                        <td className="py-2 px-2 text-slate-700">
                          Carboxylate &amp; sulfonate co-polymer (Anionic) · SG 1.22 · pH 7.0 ± 1.0 · Water
                        </td>
                        <td className="py-2 px-2 font-semibold text-emerald-800">APEO-FREE · Water-based</td>
                        <td className="py-2 px-2 text-slate-700">
                          <strong>Inorganic &amp; filler dispersant</strong> (pigment slurries). Dose{" "}
                          <strong>0.5–2.0%</strong> on pigments + fillers; pair with an APEO-free non-ionic wetter for
                          hydrophobic Talc.
                        </td>
                        <td className="py-2 px-3">
                          <span className="inline-block bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded mb-1">
                            YES — GOOD DISPERSANT
                          </span>
                          <a
                            href={encodeURI("/PDFs/pidilite,harmony ingredients/TDS_-_ADDITIVE_WD_5235.PDF")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-[11px] font-semibold text-teal-700 hover:underline"
                          >
                            Open TDS ↗
                          </a>
                        </td>
                      </tr>
                      <tr className="bg-red-50/40">
                        <td className="py-2 px-3 font-bold text-red-950">Pidinon VOAA (Pidilite)</td>
                        <td className="py-2 px-2 text-slate-700">
                          Alkyl aryl polyglycol ether (Non-ionic) · 98% active · HLB 13.1 · SG 1.04
                        </td>
                        <td className="py-2 px-2 font-bold text-red-800">
                          NOT APEO-Free (Alkyl aryl ether = APEO class!)
                        </td>
                        <td className="py-2 px-2 text-slate-700">
                          Strong emulsifier/dispersant, <strong>but alkyl aryl polyglycol ether is APEO/NPE class</strong>{" "}
                          (violates Zero-APEO rulebook!). Use DELTA-S 5225 or Rhodasurf BC-630 instead.
                        </td>
                        <td className="py-2 px-3">
                          <span className="inline-block bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded mb-1">
                            AVOID — APEO RISK
                          </span>
                          <a
                            href={encodeURI("/PDFs/pidilite,harmony ingredients/pidinon-voaa-pdf.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-[11px] font-semibold text-red-700 hover:underline"
                          >
                            Open TDS ↗
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-slate-100 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div>
                <strong className="text-teal-300">Quick Shop-Floor Rule:</strong>{" "}
                <strong>30% Talc Base</strong> = easiest pouring/pumping for PB15:3, PG7, PBk7, PR112, PR8, PR254 ·{" "}
                <strong>40% Talc Base</strong> = ONE drum for all 10 organics + black (incl. PY74 &amp; PV23) ·{" "}
                <strong>60% Talc Base</strong> = ColourFal-style concentrate ·{" "}
                <strong>Oxides (P 721 / P 701)</strong> = 0% Talc (WBS pre-gel only).
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
