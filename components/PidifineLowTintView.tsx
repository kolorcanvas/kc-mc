"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDownToLine,
  Beaker,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  ExternalLink,
  FlaskConical,
  Info,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import AppNavbar from "./AppNavbar";
import FinalBatchViscosityPanel from "./FinalBatchViscosityPanel";
import {
  LOAD_CALC_RECIPE_STORAGE_KEY,
  PENDING_EXPERIMENT_STORAGE_KEY,
} from "./ExperimentsPageView";
import type { ExperimentRecord } from "@/lib/experimentTypes";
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
  LOW_TINT_25_BASE,
  PidifineExtenderBlend,
} from "@/lib/pidifineExtenderData";

const LOW_TINT_BASE_OPTIONS: ExtenderBaseFormula[] = [
  {
    id: "low-tint-15",
    name: "15% Talc Ready Base (Too Lean · Test)",
    description:
      "Ultra-thin 15% Talc + 0.45% WBS option. Drops particulate solids to ~15–18% (< 20% ideal) and ~50–62 KU — prone to open-nozzle dripping and weak film blocking.",
    talc: 15.0,
    kaolin: 0.0,
    bentoneWbs: 0.45,
    deltaS5225: 1.5,
    naoh25: 0.23,
    peg400: 10.0,
    coHumectant: 3.5,
    defoamer: 0.5,
    biocide: 0.3,
  },
  LOW_TINT_25_BASE,
  {
    ...EXTENDER_BASE_PRESETS[1],
    id: "low-tint-30",
    name: "30% Talc Base @ 95–99% (Over-WBS Warning)",
    description:
      "Using the Easy-Pour 30% Talc + 1.2% WBS base directly at 95–99% puts WBS at ~1.14–1.19% (> 0.8% limit → ~110–130 KU cold risk) and pushes plasticizers near 23–25%.",
  },
  {
    ...EXTENDER_BASE_PRESETS[0],
    id: "low-tint-40",
    name: "40% Talc Base @ 95–99% (Too Thick < 20 °C)",
    description:
      "Your measured 40% Talc + 1.6% WBS (83 MCB 7.0: 4,560 → 1,074 mPa·s @ 30 °C) used at 95–99% pushes WBS to ~1.55%, cold KU > 125–145 KU, and plasticizers > 24.5%!",
  },
];

const CATEGORY_ORDER: DifficultyCategory[] = ["EASY", "MEDIUM", "HARD"];
const CATEGORY_LABEL: Record<DifficultyCategory, string> = {
  EASY: "A. EASY — Oxides (Use 95–99% Talc Base @ 1–5% Paste!)",
  MEDIUM: "B. MEDIUM — Yellows & Ext. Red (95–99% Base @ 1–5%)",
  HARD: "C. HARD — Organics & Black (95–99% Base @ 1–5%)",
  EXTRA: "D. EXTRA",
};

export default function PidifineLowTintView() {
  const router = useRouter();
  // Default to P721 Red Oxide (user's example: 1–5% Red Oxide into Talc Ready Base)
  const [selectedId, setSelectedId] = useState<string>("P721");
  const spec = useMemo(
    () => PIDIFINE_PASTES.find((p) => p.id === selectedId) ?? PIDIFINE_PASTES[0],
    [selectedId]
  );

  // Step 1: Ready-to-Fill 25% Talc Extender Base state
  const [extenderBase, setExtenderBase] = useState<ExtenderBaseFormula>(() => ({
    ...LOW_TINT_25_BASE,
  }));
  const [extBatchInputVal, setExtBatchInputVal] = useState<number>(1000);
  const [extBatchUnit, setExtBatchUnit] = useState<"g" | "kg" | "mL" | "L">("g");
  const [showBaseEditor, setShowBaseEditor] = useState<boolean>(true);
  const [showBaseBatchTable, setShowBaseBatchTable] = useState<boolean>(true);
  const [useBasePreGel, setUseBasePreGel] = useState<boolean>(true);
  const [showPasteList, setShowPasteList] = useState<boolean>(true);
  const [hintSearch, setHintSearch] = useState<string>("");

  // Step 2: 1%–5% Blend state
  const [blend, setBlend] = useState<PidifineExtenderBlend>(() =>
    getRecommendedBlendForBase(PIDIFINE_PASTES[0], LOW_TINT_25_BASE, 1.0)
  );
  const [sizingMode, setSizingMode] = useState<"weight" | "volume">("weight");
  const [batchInputG, setBatchInputG] = useState<number>(100);
  const [batchVolInputMl, setBatchVolInputMl] = useState<number>(200);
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

  // Run the 11-check POS Guardrail Engine in Low-Tint Mode
  const evalResult = useMemo(
    () =>
      evaluatePidifineRecipe(
        spec,
        expandedWeights,
        assumedPigPct,
        assumedSolidsPct,
        talcGrade,
        coHumectantType,
        paintSystem,
        {
          preDispersedBase: blend.extenderBaseWt >= 10,
          lowTintMode: true,
          lowTintPasteWt: blend.pasteWt,
        }
      ),
    [
      spec,
      expandedWeights,
      assumedPigPct,
      assumedSolidsPct,
      talcGrade,
      coHumectantType,
      paintSystem,
      blend.extenderBaseWt,
      blend.pasteWt,
    ]
  );

  const batchSizeG = useMemo(() => {
    if (sizingMode === "volume") {
      return Number(Math.max(1, batchVolInputMl * evalResult.estDensity).toFixed(1));
    }
    return batchInputG;
  }, [sizingMode, batchVolInputMl, evalResult.estDensity, batchInputG]);

  const batchVolMl = useMemo(() => {
    if (sizingMode === "volume") return batchVolInputMl;
    return Number((batchInputG / Math.max(0.5, evalResult.estDensity)).toFixed(1));
  }, [sizingMode, batchVolInputMl, batchInputG, evalResult.estDensity]);

  const selectPaste = (p: PidifineSpec) => {
    setSelectedId(p.id);
    setBlend((prev) => getRecommendedBlendForBase(p, extenderBase, prev.pasteWt));
  };

  const selectPresetOption = (preset: ExtenderBaseFormula) => {
    const nextBase = { ...preset };
    setExtenderBase(nextBase);
    setBlend((prev) => ({
      pasteWt: prev.pasteWt,
      extenderBaseWt: Number((100 - prev.pasteWt).toFixed(1)),
      extraPeg400: 0,
      extraCoHumectant: 0,
      extraWbs: 0,
      extraWbsPreGel: 0,
      extraHec: 0,
      extraDeltaS: 0,
      extraNaoh: 0,
      extraDefoamer: 0,
      extraBiocide: 0,
    }));
  };

  const resetReadyBase = () => {
    selectPresetOption(LOW_TINT_25_BASE);
    setBlend(getRecommendedBlendForBase(spec, LOW_TINT_25_BASE, 1.0));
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

  const setLowTintDose = (pastePct: number) => {
    setBlend(getRecommendedBlendForBase(spec, extenderBase, pastePct));
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.sessionStorage.getItem(LOAD_CALC_RECIPE_STORAGE_KEY);
    if (!raw) return;
    window.sessionStorage.removeItem(LOAD_CALC_RECIPE_STORAGE_KEY);
    try {
      const rec = JSON.parse(raw) as ExperimentRecord;
      if (rec.pasteId && PIDIFINE_PASTES.some((p) => p.id === rec.pasteId)) {
        setSelectedId(rec.pasteId);
      }
      if (rec.extenderBase) setExtenderBase({ ...rec.extenderBase });
      if (rec.blend) setBlend({ ...rec.blend });
      if (rec.batchSizeG) {
        setSizingMode("weight");
        setBatchInputG(rec.batchSizeG);
      }
      if (rec.talcGrade) setTalcGrade(rec.talcGrade);
      if (rec.coHumectantType) setCoHumectantType(rec.coHumectantType);
      if (rec.paintSystem) setPaintSystem(rec.paintSystem);
      if (rec.preGelConcPct) setPreGelConcPct(rec.preGelConcPct);
      if (typeof rec.usePreGel === "boolean") setUseBasePreGel(rec.usePreGel);
    } catch {
      // ignore invalid reload payload
    }
  }, []);

  const handleSendToExperimentsDb = () => {
    if (typeof window === "undefined") return;
    const payload = {
      title: `${spec.pidifineCode} (${spec.pigmentCode}) @ ${blend.pasteWt}% Paste + ${blend.extenderBaseWt}% ${extenderBase.name}`,
      studioPage: "pidifine-1pct",
      targetScope: "finished-colorant",
      pasteId: spec.id,
      pasteCode: spec.pidifineCode,
      pasteName: spec.name,
      pigmentCode: spec.pigmentCode,
      extenderBase,
      blend,
      batchSizeG,
      talcGrade,
      coHumectantType,
      paintSystem,
      preGelConcPct,
      usePreGel: useBasePreGel,
      expandedWeights: {
        ...expandedWeights,
        freeWaterAddedPct: evalResult.freeWaterAddedPct,
        totalWaterPct: evalResult.totalWaterPct,
        actualPigmentPct: evalResult.actualPigmentPct,
        totalParticulateSolidsPct: evalResult.totalParticulateSolidsPct,
        totalFilmPlasticizingLiquidsPct: evalResult.totalFilmPlasticizingLiquidsPct,
        solidsToLiquidsWt: evalResult.solidsToLiquidsWt,
        talcToPegWt: evalResult.talcToPegWt,
        theoreticalSg: Number(evalResult.estDensity.toFixed(3)),
        passCount: evalResult.passCount,
        warnCount: evalResult.warnCount,
        failCount: evalResult.failCount,
      },
    };
    window.sessionStorage.setItem(PENDING_EXPERIMENT_STORAGE_KEY, JSON.stringify(payload));
    router.push("/experiments");
  };

  const grams = (pct: number) => {
    const g = (pct / 100) * batchSizeG;
    return batchSizeG >= 1000 ? g.toFixed(1) : g.toFixed(2);
  };

  const extBaseSg = useMemo(() => {
    const coHumSg = coHumectantType === "PPG 725" ? 1.005 : 1.261;
    const invSg =
      extenderBase.talc / 100 / 2.76 +
      extenderBase.kaolin / 100 / 2.6 +
      extenderBase.bentoneWbs / 100 / 2.5 +
      extenderBase.deltaS5225 / 100 / 1.08 +
      extenderBase.naoh25 / 100 / 1.275 +
      extenderBase.peg400 / 100 / 1.125 +
      extenderBase.coHumectant / 100 / coHumSg +
      extenderBase.defoamer / 100 / 0.92 +
      extenderBase.biocide / 100 / 1.03 +
      Math.max(0, extWaterPct) / 100 / 1.0;
    return invSg > 0 ? Number((1 / invSg).toFixed(3)) : 1.24;
  }, [extenderBase, extWaterPct, coHumectantType]);

  const extBatchTotalG = Math.max(
    1,
    extBatchUnit === "kg"
      ? extBatchInputVal * 1000
      : extBatchUnit === "mL"
      ? extBatchInputVal * extBaseSg
      : extBatchUnit === "L"
      ? extBatchInputVal * 1000 * extBaseSg
      : extBatchInputVal
  );
  const extBatchTotalMl = Number((extBatchTotalG / extBaseSg).toFixed(1));

  const formatExtWt = (totalGrams: number) => {
    if (Math.abs(totalGrams) >= 1000) {
      return `${(totalGrams / 1000).toFixed(3)} kg`;
    }
    return `${Math.abs(totalGrams) >= 100 ? totalGrams.toFixed(1) : totalGrams.toFixed(2)} g`;
  };

  const extAuto = (pct: number) => formatExtWt((pct / 100) * extBatchTotalG);
  const extG = (pct: number) => {
    const val = (pct / 100) * extBatchTotalG;
    return val >= 1000 ? `${val.toFixed(0)} g` : val >= 10 ? `${val.toFixed(1)} g` : `${val.toFixed(2)} g`;
  };

  const handleExtUnitChange = (newUnit: "g" | "kg" | "mL" | "L") => {
    if (newUnit === extBatchUnit) return;
    if (newUnit === "kg") {
      setExtBatchInputVal(Number((extBatchTotalG / 1000).toFixed(3)));
    } else if (newUnit === "mL") {
      setExtBatchInputVal(Number((extBatchTotalG / extBaseSg).toFixed(1)));
    } else if (newUnit === "L") {
      setExtBatchInputVal(Number((extBatchTotalG / extBaseSg / 1000).toFixed(3)));
    } else {
      setExtBatchInputVal(Number(extBatchTotalG.toFixed(1)));
    }
    setExtBatchUnit(newUnit);
  };

  const basePreGelPct =
    useBasePreGel && preGelConcPct > 0
      ? Number(((extenderBase.bentoneWbs / preGelConcPct) * 100).toFixed(2))
      : 0;
  const basePreGelWaterPct = useBasePreGel
    ? Number((basePreGelPct - extenderBase.bentoneWbs).toFixed(2))
    : 0;
  const baseFreeWaterShownPct = Number((extWaterPct - basePreGelWaterPct).toFixed(2));

  const baseNaohDeltaReqPct = Number((extenderBase.deltaS5225 * 0.15).toFixed(3));
  const baseNaohForDeltaPct = Number(Math.min(extenderBase.naoh25, baseNaohDeltaReqPct).toFixed(3));
  const baseNaohForPhPct = Number(Math.max(0, extenderBase.naoh25 - baseNaohDeltaReqPct).toFixed(3));

  const extWaterInBlendPct = Number(((blend.extenderBaseWt / 100) * extWaterPct).toFixed(2));
  const preGelWtPct = blend.extraWbsPreGel ?? 0;
  const preGelActiveWbsPct = Number(((preGelWtPct * preGelConcPct) / 100).toFixed(2));
  const preGelWaterPct = Number((preGelWtPct - preGelActiveWbsPct).toFixed(2));
  const freeWaterShownPct = Number((evalResult.freeWaterAddedPct - preGelWaterPct).toFixed(2));

  const batchNaohDeltaReqPct = Number((expandedWeights.deltaS5225 * 0.15).toFixed(3));
  const batchNaohForDeltaPct = Number(
    Math.min(expandedWeights.naoh25, batchNaohDeltaReqPct).toFixed(3)
  );
  const batchNaohForPhPct = Number(
    Math.max(0, expandedWeights.naoh25 - batchNaohDeltaReqPct).toFixed(3)
  );

  const hintQuery = hintSearch.trim().toLowerCase();
  const matchesHint = (keywords: string) => {
    if (!hintQuery) return true;
    return hintQuery.split(/\s+/).every((token) => keywords.includes(token));
  };
  const showSec1 = matchesHint(
    "15% 25% 30% 40% talc wbs peg ppg comparison sg vol limits crossed issues chosen ready base dose"
  );
  const showSec2 = matchesHint(
    "viscosity rheology viscoqc 300 anton paar rh3 rh4 rh2 spindle density ku stormer cold hot margin colanyl 1000 2000 shear thinning 4560 1074 891 83 mcb 84 lsv msv hsv 0.01 10000 too low high 45 50 final batch converge asian paints deep blue 63 ap 3480 913.6 3.81 delta 1320 1620 1075 1200 1864 storage 24 hours sp2 sp3 sp4 11.6 22.7 ford cup"
  );
  const showSec3 = matchesHint(
    "hegman grind gauge 2050 n 2 micron coa d50 d97 oil absorption bulk density brightness ph 6.245 2.854 22.132 9.631 42.20 47.20 pass hold fail bead mill"
  );
  const showSec4 = matchesHint(
    "r&d mixing order sop pregel pre-gel 0.01g balance 24h wbs cure rub out rub-out flocculation foam air bubble oxide p721 p701 ph skinning dosing"
  );
  const showSec5 = matchesHint(
    "colanyl ms 531 delta-s 5225 pidicryl 6300 wd 5235 voaa apeo surfactant dispersant baso4 barytes extender alternative sudarshan pidilite harmony"
  );
  const hasAnyHint = showSec1 || showSec2 || showSec3 || showSec4 || showSec5;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppNavbar activeSection="pidifine-1pct" />

      <main className="max-w-[1540px] mx-auto px-3 sm:px-5 py-5 space-y-5">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Droplets className="w-4 h-4" />
              Pidifine 1% – 5% Low-Tint Colorant System · Single 25% Talc Ready Base
            </div>
            <h1 className="text-lg sm:text-xl font-bold">
              One Single Talc 2 µm Ready Extender Base → Drop 1% to 5% of ANY Pidifine Paste
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl">
              Built specifically for <strong>weak / low-tint colorants (1%–5% paste dose)</strong> across all 12
              Pidifine colors — <strong>including Red Oxide (PR101) &amp; Yellow Oxide (PY42)</strong>. Manufacture this{" "}
              <strong>25% Talc 2 µm + 0.65% Bentone WBS + 17.5% PEG/PPG + 2.5% DELTA-S 5225</strong> base once in bulk,
              then stir <strong>1–5% paste</strong> into <strong>95–99% ready base</strong> with zero extra water or PEG!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleSendToExperimentsDb}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg shadow-sm cursor-pointer"
            >
              Send Recipe to Lab DB ↗
            </button>
            <Link
              href="/pidifine-extender"
              className="bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold px-3 py-1.5 rounded-lg"
            >
              ← Full-Strength Extender (40% Talc)
            </Link>
            <Link
              href="/pidifine-studio"
              className="bg-teal-600 hover:bg-teal-500 text-white font-semibold px-3 py-1.5 rounded-lg"
            >
              Direct Mixing Mode ↗
            </Link>
          </div>
        </div>

        {/* STEP 1: Ready-to-Fill 25% Talc Extender Base (1A + 1B) */}
        <section className="bg-white border-2 border-emerald-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-emerald-950 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Beaker className="w-4 h-4 text-emerald-300" />
              Step 1: Single Ready-to-Fill 25% Talc 2 µm Base (Pre-Balanced for 1%–5% Pastes)
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="bg-emerald-900 border border-emerald-700 px-2.5 py-0.5 rounded-full font-mono text-[11px]">
                {extenderBase.talc}% Talc · {extenderBase.bentoneWbs}% WBS · {extenderBase.deltaS5225}% DS ·{" "}
                {extenderBase.peg400 + extenderBase.coHumectant}% Humectant
              </span>
              <button
                type="button"
                onClick={() => setShowBaseEditor((v) => !v)}
                className="flex items-center gap-1 bg-slate-900/70 hover:bg-slate-900 text-emerald-200 px-2.5 py-1 rounded cursor-pointer"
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
              {/* Preset Comparison Switcher: 15% vs 25% (Recommended) vs 30% vs 40% */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {LOW_TINT_BASE_OPTIONS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectPresetOption(preset)}
                      className={`px-3 py-1.5 rounded-lg font-semibold border cursor-pointer transition ${
                        extenderBase.id === preset.id
                          ? preset.id === "low-tint-25"
                            ? "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                            : "bg-amber-600 text-white border-amber-600 shadow-sm"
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
                        Show Batch Weights ({formatExtWt(extBatchTotalG)}) <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={resetReadyBase}
                    className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold px-3 py-1.5 rounded-lg cursor-pointer shrink-0"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    Reset 25% Base &amp; Fit 1% {spec.pidifineCode}
                  </button>
                </div>
              </div>

              <p
                className={`text-xs rounded-lg px-3 py-2 border ${
                  extenderBase.id === "low-tint-25"
                    ? "text-slate-700 bg-emerald-50/70 border-emerald-200"
                    : "text-amber-950 bg-amber-50 border-amber-300"
                }`}
              >
                {extenderBase.description}
              </p>

              {/* 1A (wt%) + 1B (Batch Weight Auto g->kg) */}
              <div className={`grid grid-cols-1 ${showBaseBatchTable ? "lg:grid-cols-12" : ""} gap-4`}>
                {/* 1A: Formulation */}
                <div
                  className={`${
                    showBaseBatchTable ? "lg:col-span-6" : ""
                  } border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50`}
                >
                  <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-900">
                    <span>1A. Low-Tint Ready Base Formulation (wt %)</span>
                    <span className="font-mono text-[11px] text-slate-600">Editable Recipe</span>
                  </div>
                  <div className="p-3 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    {(
                      [
                        ["talc", "Talc 2 µm %"],
                        ["kaolin", "Kaolin %"],
                        ["bentoneWbs", useBasePreGel ? `${preGelConcPct}% WBS Pre-Gel %` : "Bentone WBS (dry) %"],
                        ["deltaS5225", "DELTA-S 5225 %"],
                        ["naoh25", "25% NaOH %"],
                        ["peg400", "PEG 400 %"],
                        ["coHumectant", `${coHumectantType} %`],
                        ["defoamer", "Defoamer %"],
                        ["biocide", "Biocide %"],
                      ] as const
                    ).map(([field, label]) => {
                      const isGelInput = field === "bentoneWbs" && useBasePreGel;
                      const isNaohInput = field === "naoh25";
                      const displayVal = isGelInput ? basePreGelPct : extenderBase[field];
                      if (isNaohInput) {
                        const underNeutralized = extenderBase.naoh25 < baseNaohDeltaReqPct - 0.02;
                        return (
                          <div
                            key={field}
                            className={`border rounded-lg p-2 ${
                              underNeutralized
                                ? "bg-amber-50 border-amber-300"
                                : "bg-sky-50/50 border-sky-300"
                            }`}
                          >
                            <label className="block text-[10px] font-bold text-slate-700 mb-1 truncate">
                              25% NaOH (2 Splits) · {extenderBase.naoh25.toFixed(2)}%
                            </label>
                            <div className="grid grid-cols-2 gap-1">
                              <div>
                                <span className="block text-[8.5px] font-bold text-indigo-900 truncate">
                                  1. DELTA-S (1.5:10)
                                </span>
                                <input
                                  type="number"
                                  step={0.02}
                                  min={0}
                                  max={20}
                                  value={Number(baseNaohForDeltaPct.toFixed(2))}
                                  onChange={(e) => {
                                    const dPart = Math.max(0, Math.min(20, Number(e.target.value) || 0));
                                    setExtenderBase((prev) => ({
                                      ...prev,
                                      naoh25: Number((dPart + baseNaohForPhPct).toFixed(3)),
                                    }));
                                  }}
                                  className="w-full text-right font-mono text-[11px] border border-indigo-300 bg-white rounded px-1 py-0.5"
                                />
                              </div>
                              <div>
                                <span className="block text-[8.5px] font-bold text-teal-900 truncate">
                                  2. pH (8.3–9.0)
                                </span>
                                <input
                                  type="number"
                                  step={0.02}
                                  min={0}
                                  max={20}
                                  value={Number(baseNaohForPhPct.toFixed(2))}
                                  onChange={(e) => {
                                    const pPart = Math.max(0, Math.min(20, Number(e.target.value) || 0));
                                    setExtenderBase((prev) => ({
                                      ...prev,
                                      naoh25: Number((baseNaohForDeltaPct + pPart).toFixed(3)),
                                    }));
                                  }}
                                  className="w-full text-right font-mono text-[11px] border border-teal-300 bg-white rounded px-1 py-0.5"
                                />
                              </div>
                            </div>
                            <div className="mt-0.5 text-[8.5px] font-mono text-right text-slate-600">
                              {underNeutralized
                                ? `Needs ${baseNaohDeltaReqPct.toFixed(2)}% for DS`
                                : "DS clear-red + pH trim"}
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div
                          key={field}
                          className={`border rounded-lg p-2 ${
                            isGelInput ? "bg-emerald-50/70 border-emerald-300" : "bg-white border-slate-200"
                          }`}
                        >
                          <label className="block text-[10px] font-bold text-slate-600 mb-1 truncate">
                            {label}
                          </label>
                          <input
                            type="number"
                            step={isGelInput ? 0.5 : field === "bentoneWbs" ? 0.05 : 0.1}
                            min={0}
                            max={100}
                            value={displayVal}
                            onChange={(e) => {
                              if (isGelInput) {
                                const gelPct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                                const activePct = Number(((gelPct * preGelConcPct) / 100).toFixed(3));
                                setExtenderBase((prev) => ({ ...prev, bentoneWbs: activePct }));
                              } else {
                                updateBaseField(field, e.target.value);
                              }
                            }}
                            className="w-full text-right font-mono text-xs border border-slate-300 bg-white rounded px-1.5 py-1"
                          />
                          {isGelInput && (
                            <div className="mt-0.5 text-[9.5px] font-mono text-emerald-800 font-semibold text-right">
                              = {extenderBase.bentoneWbs.toFixed(2)}% WBS (≥48h)
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div
                      className={`border rounded-lg p-2 ${
                        extWaterPct < 10
                          ? "bg-red-50 border-red-300 text-red-900"
                          : "bg-sky-50 border-sky-200 text-sky-950"
                      }`}
                    >
                      <span className="block text-[10px] font-bold mb-1">Total H₂O (auto)</span>
                      <div className="text-right font-mono text-xs font-bold py-1">
                        {extWaterPct.toFixed(2)}%
                      </div>
                      {useBasePreGel && (
                        <div className="text-[9px] font-mono text-sky-800 text-right">
                          Free: {baseFreeWaterShownPct.toFixed(1)}% · Gel: {basePreGelWaterPct.toFixed(1)}%
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Formula Ratios Check for the Base Itself */}
                  <div className="mx-3 mb-3 rounded-lg border border-emerald-200 bg-white p-2.5 text-[11px] space-y-1">
                    <div className="font-bold text-emerald-950">
                      Why 25% Talc 2 µm + 0.65% WBS Is Calibrated Specifically for 95–99% Usage
                    </div>
                    <div className="text-slate-700 leading-relaxed">
                      Unlike the <strong>40% Talc Base</strong> (used at only 20–32.5%), <strong>95–99%</strong> of
                      your final low-tint colorant IS this base. Keeping Talc at <strong>25%</strong> &amp; WBS at{" "}
                      <strong>0.65%</strong> puts your final 1–5% tint right inside <strong>24–28% solids</strong>,{" "}
                      <strong>1.92:1 Talc:PEG</strong>, <strong>~1.3:1 Solids:Liquids</strong>, and{" "}
                      <strong>60–90 KU</strong> ready to fill!
                    </div>
                  </div>

                  <div className="px-3.5 py-2 border-t border-slate-200 bg-white text-[11px] text-slate-700">
                    <strong>Milling Order:</strong>{" "}
                    {useBasePreGel
                      ? `Pre-mix Free DM Water + PEG 400 + ${coHumectantType} + Defoamer → stir in ${preGelConcPct}% WBS Pre-Gel → add DELTA-S 5225 + Split 1 NaOH (${extAuto(baseNaohForDeltaPct)} · 1.5:10) until CLEAR RED-TRANSPARENT → disperse Talc 2 µm @ 1000 rpm (15 min, Hegman < 10 µm) → check pH 8.3–9.0 & add Split 2 NaOH (${baseNaohForPhPct > 0 ? extAuto(baseNaohForPhPct) : "0 g; Talc self-buffers"}) if < 8.0 → Biocide.`
                      : `DM Water + PEG 400 + ${coHumectantType} + Defoamer → hydrate Bentone WBS (5 min) → DELTA-S 5225 + Split 1 NaOH (${extAuto(baseNaohForDeltaPct)}) until CLEAR RED-TRANSPARENT → disperse Talc 2 µm @ 1000 rpm (15 min, Hegman < 10 µm) → Split 2 NaOH (${extAuto(baseNaohForPhPct)}) for pH 8.3–9.0 → Biocide.`}
                  </div>
                </div>

                {/* 1B: Batch Weight Table with Auto g->kg Input */}
                {showBaseBatchTable && (
                  <div className="lg:col-span-6 border border-emerald-200 rounded-xl overflow-hidden bg-white">
                    <div className="px-3.5 py-2 bg-emerald-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold">
                        1B. Batch Weight for 25% Talc Ready Base ({formatExtWt(extBatchTotalG)})
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => {
                            setExtBatchUnit("mL");
                            setExtBatchInputVal(200);
                          }}
                          title="Calculate exact Ready Base weights for a 200 mL ViscoQC cup"
                          className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                            extBatchUnit === "mL" && extBatchInputVal === 200
                              ? "bg-sky-500 text-slate-950"
                              : "bg-emerald-800 hover:bg-emerald-700 text-emerald-100 border border-emerald-600"
                          }`}
                        >
                          200 mL Cup
                        </button>
                        <span className="text-emerald-200 font-semibold">Batch:</span>
                        <input
                          type="number"
                          min={0.01}
                          step={extBatchUnit === "kg" || extBatchUnit === "L" ? 0.5 : 50}
                          value={extBatchInputVal}
                          onChange={(e) =>
                            setExtBatchInputVal(Math.max(0.01, Number(e.target.value) || 0))
                          }
                          className="w-20 text-right font-mono font-bold text-slate-900 bg-white border border-emerald-400 rounded px-2 py-0.5"
                        />
                        <select
                          value={extBatchUnit}
                          onChange={(e) =>
                            handleExtUnitChange(e.target.value as "g" | "kg" | "mL" | "L")
                          }
                          className="bg-emerald-950 text-white border border-emerald-600 rounded px-1.5 py-0.5 font-semibold cursor-pointer"
                        >
                          <option value="g">g (wt)</option>
                          <option value="kg">kg (wt)</option>
                          <option value="mL">mL (vol)</option>
                          <option value="L">L (vol)</option>
                        </select>
                        <span className="bg-teal-600 text-white font-mono font-bold px-2 py-0.5 rounded">
                          {extBatchUnit === "mL" || extBatchUnit === "L"
                            ? `= ${formatExtWt(extBatchTotalG)} (@ SG ${extBaseSg})`
                            : `= ${extBatchTotalMl} mL (@ SG ${extBaseSg})`}
                        </span>
                      </div>
                    </div>

                    {/* Pre-Gel Usage Bar */}
                    <div className="px-3.5 py-2 bg-emerald-50/70 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setUseBasePreGel(true)}
                          className={`px-2.5 py-1 rounded font-semibold border cursor-pointer ${
                            useBasePreGel
                              ? "bg-emerald-700 text-white border-emerald-700"
                              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          {preGelConcPct}% WBS Pre-Gel (≥48h)
                        </button>
                        <button
                          type="button"
                          onClick={() => setUseBasePreGel(false)}
                          className={`px-2 py-1 rounded text-[10px] font-semibold border cursor-pointer ${
                            !useBasePreGel
                              ? "bg-slate-800 text-white border-slate-800"
                              : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          Legacy Dry Powder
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
                          Pre-Gel Prep: {extAuto(extenderBase.bentoneWbs)} WBS +{" "}
                          {extAuto(basePreGelWaterPct)} H₂O = {extAuto(basePreGelPct)}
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
                            <th className="py-1.5 px-2 text-right">Auto (g → kg)</th>
                            <th className="py-1.5 px-3 text-right">Grams (g)</th>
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
                              [
                                "25% NaOH — Split 1 (Neutralize DELTA-S · 1.5:10 → clear red)",
                                baseNaohForDeltaPct,
                                "bg-indigo-50/40 text-indigo-950",
                              ],
                              [
                                "25% NaOH — Split 2 (Final pH Maintain 8.3–9.0 · post-Talc trim)",
                                baseNaohForPhPct,
                                "bg-teal-50/35 text-teal-950",
                              ],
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
                              <td className="py-1 px-2 text-right font-semibold">{extAuto(pct)}</td>
                              <td className="py-1 px-3 text-right text-slate-600">{extG(pct)}</td>
                            </tr>
                          ))}
                          <tr className="bg-slate-900 text-white font-bold">
                            <td className="py-1.5 px-3 font-sans">Total Ready Base</td>
                            <td className="py-1.5 px-2 text-right">100.00%</td>
                            <td className="py-1.5 px-2 text-right">{formatExtWt(extBatchTotalG)}</td>
                            <td className="py-1.5 px-3 text-right">
                              {extBatchTotalG.toFixed(extBatchTotalG >= 1000 ? 0 : 1)} g
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="px-3.5 py-2 bg-teal-50/70 border-t border-emerald-200 text-[10px] text-teal-950 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Ready Base Target QC:</strong> Viscosity <strong>60–90 KU</strong> (drifts slightly
                        thicker than Colanyl 60% concentrate before paste add) · <strong>pH 8.3–9.0</strong> · Hegman
                        &lt; 10 µm.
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

        {/* Collapsed Paste Bar */}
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
              <PanelLeftOpen className="w-3.5 h-3.5 text-emerald-300" />
              Open Select Pidifine Paste (12)
            </button>
          </div>
        )}

        {/* STEP 2: 4-Column Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* COL 1: Paste Selector */}
          {showPasteList && (
            <aside className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-3 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-1">
                <div className="text-[11px] font-bold uppercase tracking-wider truncate">
                  Select Paste (12)
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasteList(false)}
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
                                ? "border-emerald-600 bg-emerald-50 shadow-sm"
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
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 shrink-0">
                                  1–5%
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

          {/* COL 2: 1–5% Blend Calculator */}
          <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-5 h-5 rounded border border-white/30"
                  style={{ backgroundColor: spec.swatchHex }}
                />
                <div>
                  <div className="text-sm font-bold leading-tight">
                    {blend.pasteWt}% {spec.pidifineCode} + {blend.extenderBaseWt}% Talc Ready Base
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Pig: {spec.brochurePigmentRange} · Sol: {spec.pdfSolidsRange} · Est. SG: {evalResult.estDensity}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLowTintDose(1)}
                className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-md cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset 1%
              </button>
            </div>

            {/* Batch Weight (g) ↔ Volume (mL) Dual Sync + Recipe Controls */}
            <div className="p-3 border-b border-slate-100 space-y-2.5 text-xs">
              <div className="rounded-lg border border-sky-200 bg-sky-50/50 p-2 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9.5px] font-bold uppercase text-sky-950">
                    Batch Target ({sizingMode === "volume" ? "Volume-Locked → Outputs g" : "Weight-Locked"})
                  </span>
                  <div className="flex items-center gap-1 text-[9.5px] font-mono">
                    <button
                      type="button"
                      onClick={() => {
                        setSizingMode("volume");
                        setBatchVolInputMl(200);
                      }}
                      title="Fill exact 200 mL ViscoQC cup volume and compute all weights in grams"
                      className={`px-1.5 py-0.5 rounded font-bold cursor-pointer ${
                        sizingMode === "volume" && batchVolInputMl === 200
                          ? "bg-sky-700 text-white"
                          : "bg-white border border-sky-300 text-sky-900 hover:bg-sky-100"
                      }`}
                    >
                      200 mL Cup
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSizingMode("weight");
                        setBatchInputG(100);
                      }}
                      className={`px-1.5 py-0.5 rounded font-bold cursor-pointer ${
                        sizingMode === "weight" && batchInputG === 100
                          ? "bg-slate-800 text-white"
                          : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      100 g
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="text-[9px] font-bold uppercase text-slate-600 block mb-0.5">
                      Weight (g) {sizingMode === "weight" ? "●" : "auto"}
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={25}
                      value={batchSizeG}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 100);
                        setSizingMode("weight");
                        setBatchInputG(val);
                      }}
                      className={`w-full border rounded px-2 py-0.5 font-mono font-bold text-xs ${
                        sizingMode === "weight"
                          ? "border-slate-500 bg-white text-slate-900"
                          : "border-sky-300 bg-sky-50/70 text-sky-950"
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase text-sky-900 block mb-0.5">
                      Volume (mL) {sizingMode === "volume" ? "●" : "auto"}
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={25}
                      value={batchVolMl}
                      onChange={(e) => {
                        const vol = Math.max(1, Number(e.target.value) || 200);
                        setSizingMode("volume");
                        setBatchVolInputMl(vol);
                      }}
                      className={`w-full border rounded px-2 py-0.5 font-mono font-bold text-xs ${
                        sizingMode === "volume"
                          ? "border-sky-600 bg-white text-sky-950"
                          : "border-slate-300 bg-slate-50 text-slate-800"
                      }`}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[9.5px] text-slate-600 font-mono">
                  <span>
                    Batch SG: <strong className="text-slate-900">{evalResult.estDensity.toFixed(3)} g/mL</strong>
                  </span>
                  {spec.id === "P791" ? (
                    <span className="text-amber-800 font-sans font-semibold">⚠ P 791 SG est. (~1.11)</span>
                  ) : (
                    <span>All rows shown in exact g</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                    Talc Grade
                  </label>
                  <select
                    value={talcGrade}
                    onChange={(e) => setTalcGrade(e.target.value as "2um" | "2050n")}
                    className="w-full border border-slate-300 rounded-md px-1.5 py-1 bg-white"
                  >
                    <option value="2um">2 µm (Required)</option>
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
            </div>

            {/* 1% to 5% Quick Tint Dose Switcher */}
            <div className="px-4 py-2.5 bg-emerald-50 border-b border-emerald-200 text-[11px] text-emerald-950 space-y-1.5">
              <div>
                <strong>Quick Low-Tint Dose (1% to 5% Paste → All 12 Colors):</strong> Works directly with{" "}
                <strong>{spec.pidifineCode} ({spec.pigmentCode})</strong> — drop 1–5% paste into 95–99% of your 25%
                Talc Ready Base!
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setLowTintDose(pct)}
                    className={`px-2 py-1 rounded font-mono font-bold border cursor-pointer ${
                      blend.pasteWt === pct
                        ? "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                        : "bg-white text-emerald-950 border-emerald-300 hover:bg-emerald-100"
                    }`}
                  >
                    {pct}% + {100 - pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2A: Grouped Blend Inputs */}
            <div className="divide-y divide-slate-100">
              <div className="px-4 py-1.5 bg-slate-100 text-[10px] font-bold text-slate-600 grid grid-cols-12">
                <span className="col-span-6">2-Part Low-Tint Blend</span>
                <span className="col-span-3 text-right">wt %</span>
                <span className="col-span-3 text-right">Grams ({batchSizeG}g)</span>
              </div>

              {(
                [
                  {
                    groupTitle: "1. Pigment (1% – 5% Pidifine Dose)",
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
                    groupTitle: `2. Ready Extender Base (${extenderBase.talc}% Talc Base)`,
                    badgeClass: "bg-emerald-100/80 text-emerald-950",
                    rows: [
                      {
                        key: "extenderBaseWt",
                        label: `Imported 25% Talc Ready Base`,
                        hint: `Supplies ${expandedWeights.talc.toFixed(1)}% Talc + ${expandedWeights.bentoneWbs.toFixed(
                          2
                        )}% WBS + ${expandedWeights.deltaS5225.toFixed(2)}% DS + ${expandedWeights.peg400.toFixed(
                          1
                        )}% PEG`,
                        bg: "bg-emerald-50/40",
                      },
                    ],
                  },
                  {
                    groupTitle: "3. Optional Extra Top-Up (Usually 0%)",
                    badgeClass: "bg-slate-100 text-slate-700",
                    rows: [
                      {
                        key: "extraPeg400",
                        label: "Extra PEG 400",
                        hint: `Total PEG: ${expandedWeights.peg400.toFixed(2)}%`,
                        bg: "",
                      },
                      {
                        key: "extraCoHumectant",
                        label: `Extra ${coHumectantType}`,
                        hint: `Total ${coHumectantType}: ${expandedWeights.coHumectant.toFixed(2)}%`,
                        bg: "",
                      },
                      ...(blend.extraWbs > 0
                        ? [
                            {
                              key: "extraWbs" as const,
                              label: "Legacy Extra WBS (dry)",
                              hint: `Convert to Pre-Gel below · Total WBS: ${expandedWeights.bentoneWbs.toFixed(2)}%`,
                              bg: "bg-amber-50/70",
                            },
                          ]
                        : []),
                      {
                        key: "extraWbsPreGel",
                        label: `WBS Pre-Gel (${preGelConcPct}% · ≥48h)`,
                        hint: `+${preGelActiveWbsPct.toFixed(2)}% WBS + ${preGelWaterPct.toFixed(2)}% H₂O · Total WBS: ${expandedWeights.bentoneWbs.toFixed(2)}%`,
                        bg: "bg-emerald-50/50",
                      },
                      {
                        key: "extraDeltaS",
                        label: "Extra DELTA-S 5225",
                        hint: `Total DS: ${expandedWeights.deltaS5225.toFixed(2)}%`,
                        bg: "",
                      },
                      {
                        key: "extraNaoh",
                        label: "Extra 25% NaOH (DS vs pH)",
                        hint: `DS req: ${(blend.extraDeltaS * 0.15).toFixed(2)}% + pH trim: ${Math.max(0, blend.extraNaoh - blend.extraDeltaS * 0.15).toFixed(2)}% (Batch total ${expandedWeights.naoh25.toFixed(2)}%)`,
                        bg: "",
                      },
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
                      {
                        key: "extraHec",
                        label: "Optional HEC (Waterborne only)",
                        hint: "Default 0% · Max 0.5%",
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
                            step={row.key === "extraNaoh" ? 0.02 : 0.5}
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
                    {group.groupTitle.startsWith("3.") && (
                      <div className="px-4 py-2 bg-emerald-50/50 border-t border-emerald-200/70 space-y-1.5 text-[10px]">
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
                              className="px-2 py-0.5 rounded bg-emerald-700 text-white font-semibold cursor-pointer"
                            >
                              Convert {blend.extraWbs}% Dry → Pre-Gel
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
                            <span>Make (g):</span>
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
                            = {((preGelCalcBatchG * preGelConcPct) / 100).toFixed(2)}g WBS +{" "}
                            {(preGelCalcBatchG - (preGelCalcBatchG * preGelConcPct) / 100).toFixed(2)}g H₂O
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
                  freeWaterShownPct < -0.05
                    ? "bg-red-50 text-red-900"
                    : "bg-sky-50/70 text-slate-900"
                }`}
              >
                <div className="col-span-6">
                  <div className="text-xs font-bold">Added Free DM Water (auto)</div>
                  <div className="text-[10px] text-slate-600">
                    + {extWaterInBlendPct.toFixed(1)}% Base + {evalResult.inheritedWaterPct.toFixed(1)}%{" "}
                    {spec.pidifineCode} = {evalResult.totalWaterPct.toFixed(1)}% Total H₂O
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

          {/* COL 3: Expanded 100% True Batch */}
          <section
            className={`${
              showPasteList ? "lg:col-span-3" : "lg:col-span-4"
            } bg-white border-2 border-emerald-200 rounded-xl shadow-sm overflow-hidden`}
          >
            <div className="px-4 py-3 bg-emerald-900 text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                Expanded 100% True Batch
              </div>
              <span className="text-[10px] font-mono bg-emerald-800 border border-emerald-700 px-2 py-0.5 rounded-full">
                {batchSizeG}g · {batchVolMl} mL
              </span>
            </div>
            <div className="px-3 py-1.5 bg-emerald-50/70 border-b border-emerald-200 text-[10px] text-emerald-950 font-semibold">
              {blend.pasteWt.toFixed(1)}% {spec.pidifineCode} + {blend.extenderBaseWt.toFixed(1)}% Talc Ready Base →
              100% Totals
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
                    label: "DELTA-S 5225 (Total)",
                    src: `Base: ${(extenderBase.deltaS5225 * f).toFixed(2)}% + Trim: ${blend.extraDeltaS.toFixed(2)}%`,
                    pct: expandedWeights.deltaS5225,
                  },
                  {
                    label: "25% NaOH · Split 1 (For DELTA-S 1.5:10)",
                    src: "Neutralizes acidic DELTA-S → clear red-transparent",
                    pct: batchNaohForDeltaPct,
                    group: "bg-indigo-50/35",
                  },
                  {
                    label: "25% NaOH · Split 2 (Maintain pH 8.0–8.8)",
                    src:
                      batchNaohForPhPct > 0
                        ? "Final pH trim above 1.5:10 DS demand"
                        : "0% needed now (Talc pH 9.35 holds 8.5+; add only if < 8.0)",
                    pct: batchNaohForPhPct,
                    group: "bg-teal-50/35",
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
                  {
                    label: "Bentone WBS (Total)",
                    src: `Base: ${(extenderBase.bentoneWbs * f).toFixed(2)}% + Trim: ${(blend.extraWbs + preGelActiveWbsPct).toFixed(2)}%`,
                    pct: expandedWeights.bentoneWbs,
                    group: "bg-indigo-50/35",
                  },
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
                    src: `Paste ${evalResult.inheritedWaterPct.toFixed(1)}% + Base ${extWaterInBlendPct.toFixed(1)}% + Free ${Math.max(0, freeWaterShownPct).toFixed(1)}%`,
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
                  {evalResult.freeWaterAddedPct < -0.05
                    ? `${(100 - evalResult.freeWaterAddedPct).toFixed(1)}%`
                    : "100.00%"}
                </span>
                <span className="col-span-3 text-right">
                  {evalResult.freeWaterAddedPct < -0.05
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

          {/* COL 4: Live Expanded Guardrails */}
          <section
            className={`${
              showPasteList ? "lg:col-span-3" : "lg:col-span-4"
            } bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden`}
          >
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-emerald-400" />
                Low-Tint Guardrails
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

        {/* BOTTOM GUIDE & HINTS FOR 1%–5% LOW-TINT COLORANTS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Info className="w-4 h-4 text-emerald-600" />
              Why This 25% Talc Ready Base Is Different From the 40% Universal Base
            </div>
            <ul className="space-y-2 text-slate-700 list-disc pl-4 leading-relaxed">
              <li>
                <strong>1. Used at 95–99% instead of 20–32.5%:</strong> If you dropped 1–5% paste into the{" "}
                <strong>40% Talc Base</strong> (95–99% base), you would get <strong>38–39.6% Talc</strong> and{" "}
                <strong>1.5–1.6% WBS</strong> without enough water dilution — risking stiff pumping (&gt; 120 KU cold)
                and over-dry nozzles.
              </li>
              <li>
                <strong>2. Why 25% Talc 2 µm + 0.65% Bentone WBS hits the bullseye:</strong> At 95–99% base + 1–5%
                paste, Talc lands at <strong>23.75–24.75%</strong> and Bentone WBS lands at <strong>0.62–0.64%</strong>{" "}
                — keeping total particulate solids inside <strong>24–28%</strong> (Akzo 20–40% target) and viscosity
                inside <strong>60–90 KU</strong> right out of the bucket!
              </li>
              <li>
                <strong>3. Opposite Iron Oxide Rule!</strong> In full-strength POS colorants (76% P 721), Red Oxide
                skips Talc because pigment alone is ~52%. Here at <strong>1–5% P 721</strong>, active PR101 is only{" "}
                <strong>0.69–3.43%</strong> — so Red &amp; Yellow Oxide <strong>MUST use 95–99%</strong> of this 25%
                Talc Ready Base so they don&apos;t drip or turn watery!
              </li>
              <li>
                <strong>4. Zero Extra Additions Needed at Blending:</strong> Full <strong>13% PEG 400 + 4.5% PPG 725</strong>{" "}
                and pre-neutralized <strong>2.5% DELTA-S 5225 + 0.38% NaOH</strong> are already built into the Ready
                Base — holding <strong>Talc : PEG = 1.92:1</strong> (&lt; 4.9:1) and <strong>Solids : Liquids = ~1.3:1</strong>{" "}
                across the entire 1–5% range.
              </li>
            </ul>
          </section>

          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <FlaskConical className="w-4 h-4 text-emerald-600" />
                2-Stage Mixing Order ({batchSizeG} g / {batchVolMl} mL Batch · {blend.pasteWt}% {spec.pidifineCode})
              </span>
              <a
                href={encodeURI(spec.pdfPath)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
              >
                Open {spec.pidifineCode} Doc <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <ol className="space-y-2 text-slate-700">
              {[
                `Stage A (Make 25% Talc Ready Base Once in Bulk — ${formatExtWt(extBatchTotalG)}): Pre-mix DM Water + PEG 400 + ${coHumectantType} + Defoamer → hydrate Bentone WBS (5 min or use ${preGelConcPct}% WBS Pre-Gel) → DELTA-S 5225 + 25% NaOH until CLEAR RED-TRANSPARENT (pH 8.0–8.5) → disperse Talc 2 µm @ 1000 rpm (15 min, Hegman < 10 µm) → Biocide.`,
                `Stage B Step 1: Weigh ${grams(blend.extenderBaseWt)} g of 25% Talc Ready Base into your mixing vessel.`,
                `Stage B Step 2: Drop in ${grams(blend.pasteWt)} g of Pidifine ${spec.pidifineCode} (${spec.pigmentCode}) slowly under gentle agitation (400–600 rpm, 10–15 min) until shade is completely uniform (zero bead milling; never add Ammonia/Amines!).`,
                `QC Verify: Check final pH (target 8.2–8.8), Stormer viscosity (60–90 KU; ≤ 120 KU below 20 °C), pastel drawdown/rub-up against your 1–5% shade standard, and 24 h open-nozzle check.`,
              ].map((step, i) => (
                <li key={i} className="flex gap-2.5 items-start">
                  <span className="w-5 h-5 rounded-full bg-emerald-700 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            {/* Quick 1% vs 5% Rulebook Verification Table */}
            <div className="border border-slate-200 rounded-lg overflow-hidden mt-2">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-1.5 px-2.5">Rulebook Metric</th>
                    <th className="py-1.5 px-2 text-right">1% Paste + 99% Base</th>
                    <th className="py-1.5 px-2 text-right">5% Paste + 95% Base</th>
                    <th className="py-1.5 px-2.5">Patent Limit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  <tr>
                    <td className="py-1 px-2.5 font-sans text-slate-800">Total Particulate Solids</td>
                    <td className="py-1 px-2 text-right">25.7–26.1%</td>
                    <td className="py-1 px-2 text-right">25.6–27.8%</td>
                    <td className="py-1 px-2.5 font-sans text-emerald-800 font-semibold">20–40 wt% ✅</td>
                  </tr>
                  <tr>
                    <td className="py-1 px-2.5 font-sans text-slate-800">Combined Plasticizing Liq.</td>
                    <td className="py-1 px-2 text-right">~19.9%</td>
                    <td className="py-1 px-2 text-right">19.1–20.1%</td>
                    <td className="py-1 px-2.5 font-sans text-emerald-800 font-semibold">13–23.5% (≤28%) ✅</td>
                  </tr>
                  <tr>
                    <td className="py-1 px-2.5 font-sans text-slate-800">Solids : Liquids Ratio (wt)</td>
                    <td className="py-1 px-2 text-right">~1.30 : 1</td>
                    <td className="py-1 px-2 text-right">1.28–1.45 : 1</td>
                    <td className="py-1 px-2.5 font-sans text-emerald-800 font-semibold">1.0–2.1 : 1 ✅</td>
                  </tr>
                  <tr>
                    <td className="py-1 px-2.5 font-sans text-slate-800">Talc 2 µm : PEG 400 (wt)</td>
                    <td className="py-1 px-2 text-right">1.92 : 1</td>
                    <td className="py-1 px-2 text-right">1.92 : 1</td>
                    <td className="py-1 px-2.5 font-sans text-emerald-800 font-semibold">&lt; 4.9:1 (≤3.7) ✅</td>
                  </tr>
                  <tr>
                    <td className="py-1 px-2.5 font-sans text-slate-800">Bentone WBS Active</td>
                    <td className="py-1 px-2 text-right">0.64%</td>
                    <td className="py-1 px-2 text-right">0.62%</td>
                    <td className="py-1 px-2.5 font-sans text-emerald-800 font-semibold">0.2–0.8 wt% ✅</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* FULL FORMULATOR ENGINEERING GUIDE: Searchable Low-Tint Reference (15–40%, ViscoQC 300, Hegman/COA, Mixing & Surfactants) */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold">
                <Beaker className="w-4 h-4 text-emerald-300" />
                Low-Tint Lab &amp; Engineering Hints — Viscosity, Hegman/COA, Mixing &amp; Formulation Rules
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5">
                Calibrated from measured ViscoQC 300 curves (&quot;83 MCB 7.0&quot; / &quot;84 MCB 7.1&quot;), 2050 N Hegman draw &amp; both 20 Microns Ltd COAs
              </div>
            </div>

            {/* Search / Filter Hints Box */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={hintSearch}
                  onChange={(e) => setHintSearch(e.target.value)}
                  placeholder="Search hints (Hegman, ViscoQC, COA, WBS, mixing)..."
                  aria-label="Search low-tint formulator hints"
                  className="bg-slate-800 border border-slate-700 focus:border-emerald-400 focus:outline-none text-white placeholder:text-slate-400 text-xs rounded-lg pl-8 pr-7 py-1.5 w-64 sm:w-72"
                />
                {hintSearch && (
                  <button
                    type="button"
                    onClick={() => setHintSearch("")}
                    title="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Topic Filter Chips */}
          <div className="px-4 sm:px-5 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-semibold text-slate-600 mr-1">Quick Filter:</span>
            {[
              { label: "All Hints (5)", q: "" },
              { label: "15% vs 25% vs 40%", q: "25% limits" },
              { label: "Lab Viscosity & ViscoQC", q: "viscoqc" },
              { label: "Hegman & COA", q: "hegman coa" },
              { label: "Mixing & Shop-Floor QC", q: "mixing 0.01g" },
              { label: "Surfactants & BaSO4", q: "surfactant baso4" },
            ].map((chip) => {
              const active =
                chip.q === "" ? hintQuery === "" : hintQuery === chip.q;
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setHintSearch(chip.q)}
                  className={`px-2.5 py-1 rounded-full font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-emerald-700 border-emerald-700 text-white"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {!hasAnyHint && (
              <div className="border border-slate-200 bg-slate-50 rounded-xl p-6 text-center space-y-2">
                <div className="font-bold text-slate-800 text-sm">
                  No hints matched &quot;{hintSearch}&quot;
                </div>
                <button
                  type="button"
                  onClick={() => setHintSearch("")}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
                >
                  Show All 5 Hint Sections
                </button>
              </div>
            )}

            {/* 1. What Happens at 15% vs 25% vs 30% vs 40% Talc (SG, Limits Crossed, Issues) */}
            {showSec1 && (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 font-bold text-slate-900">
                  1. Why 25% Talc Ready Base? Comparing 15% vs. 25% (Chosen) vs. 30% vs. 40% Talc @ 95%–99% Dose
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                        <th className="py-2 px-3">Extender Base Option</th>
                        <th className="py-2 px-2 text-right">Base SG &amp; Vol%</th>
                        <th className="py-2 px-2 text-right">Final WBS %</th>
                        <th className="py-2 px-2 text-right">Particulate Solids</th>
                        <th className="py-2 px-2 text-right">Combined Plasticizers</th>
                        <th className="py-2 px-3">Limits Crossed &amp; Practical Issues</th>
                        <th className="py-2 px-3 text-right">Try Live</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="bg-amber-50/35">
                        <td className="py-2.5 px-3 font-bold text-amber-950">
                          15% Talc + 0.45% WBS
                          <span className="block text-[10px] font-normal text-amber-800">10% PEG + 3.5% PPG + 68.5% H₂O</span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono">~1.13 · ~6.5 vol%</td>
                        <td className="py-2.5 px-2 text-right font-mono">0.43–0.45%</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-red-700">15.5–18.5% ❌</td>
                        <td className="py-2.5 px-2 text-right font-mono">14.5–15.5%</td>
                        <td className="py-2.5 px-3 text-slate-700">
                          <strong>Drops below Akzo 20% Solids ideal!</strong> Thin watery flow (~50–62 KU) → open-nozzle
                          dripping, fast canister settling, and Solids:Liquids drops near 0.95:1 (softer/tacky paint
                          film).
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => selectPresetOption(LOW_TINT_BASE_OPTIONS[0])}
                            className="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-950 font-semibold border border-amber-300 cursor-pointer"
                          >
                            Load 15%
                          </button>
                        </td>
                      </tr>
                      <tr className="bg-emerald-50/60">
                        <td className="py-2.5 px-3 font-bold text-emerald-950">
                          25% Talc + 0.65% WBS ✅
                          <span className="block text-[10px] font-semibold text-emerald-700">CHOSEN READY BASE (13% PEG + 4.5% PPG)</span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold text-emerald-900">1.23 · 11.4 vol%</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-emerald-900">0.62–0.64%</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-emerald-900">25.6–27.8% ✅</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-emerald-900">19.1–20.0% ✅</td>
                        <td className="py-2.5 px-3 text-emerald-950">
                          <strong>11/11 PASS across ALL 12 pastes!</strong> Talc:PEG = <strong>1.92:1</strong> (&lt;
                          4.9), Solids:Liquids = <strong>1.28–1.44:1</strong> (ideal 1.0–2.1), WBS in 0.2–0.8% sweet
                          spot, and viscosity hits <strong>70–85 KU</strong> out of the bucket!
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => selectPresetOption(LOW_TINT_BASE_OPTIONS[1])}
                            className="px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
                          >
                            Load 25%
                          </button>
                        </td>
                      </tr>
                      <tr className="bg-amber-50/40">
                        <td className="py-2.5 px-3 font-bold text-amber-950">
                          30% Talc + 1.20% WBS
                          <span className="block text-[10px] font-normal text-amber-800">(Easy-Pour 30% Base used @ 95–99%)</span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono">1.31 · 15.0 vol%</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-amber-800">1.14–1.19% ⚠️</td>
                        <td className="py-2.5 px-2 text-right font-mono">29.7–32.2%</td>
                        <td className="py-2.5 px-2 text-right font-mono text-amber-800">22.8–24.5% ⚠️</td>
                        <td className="py-2.5 px-3 text-slate-700">
                          <strong>Crosses 0.8% WBS ideal!</strong> At 95–99% dose, 1.14–1.19% WBS pushes cold viscosity
                          to <strong>~110–130 KU below 20 °C</strong> (nearing the 120 KU pump limit) and crowds the 23.5%
                          plasticizer film-blocking band.
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => selectPresetOption(LOW_TINT_BASE_OPTIONS[2])}
                            className="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-950 font-semibold border border-amber-300 cursor-pointer"
                          >
                            Load 30%
                          </button>
                        </td>
                      </tr>
                      <tr className="bg-rose-50/45">
                        <td className="py-2.5 px-3 font-bold text-rose-950">
                          40% Talc + 1.60% WBS
                          <span className="block text-[10px] font-normal text-rose-800">(Measured 83 MCB 7.0 used @ 95–99%)</span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono">1.46 · 21.4 vol%</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-red-700">1.52–1.58% ❌</td>
                        <td className="py-2.5 px-2 text-right font-mono">38.7–41.3%</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-red-700">24.7–26.7% ❌</td>
                        <td className="py-2.5 px-3 text-slate-700">
                          <strong>Nearly 2× WBS limit &amp; stalls pumps in winter!</strong> Already 95–105 KU at 30 °C
                          → jumps to <strong>125–145+ KU below 20 °C</strong> (fails ≤ 120 KU machine ceiling!), wastes
                          extra Talc/PEG, and crosses Akzo&apos;s 23.5–24.5% blocking warning.
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => selectPresetOption(LOW_TINT_BASE_OPTIONS[3])}
                            className="px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-950 font-semibold border border-rose-300 cursor-pointer"
                          >
                            Load 40%
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 2. Lab Viscosity & Rheology Curve (Measured 40% ViscoQC 300 -> Predicted 25% Ready Base) */}
            {showSec2 && (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm">
                    2. Lab Viscosity &amp; Rheology Guide — Measured 40% ViscoQC 300 Scan → 25% Ready Base Targets
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                    <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded">
                      40% Ref: RH4 · 25% Rec: RH3 (or RH4 @ 30–100 rpm)
                    </span>
                    <span className="bg-teal-800 border border-teal-700 px-2 py-0.5 rounded">
                      Speed Scan: 10 → 100 rpm @ 30 °C
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {/* KPI Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-[11px]">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">40% 2 µm Measured (83 MCB 7.0)</span>
                      <strong className="text-sm text-emerald-950">4,560 → 1,074 mPa·s</strong>
                      <span className="block text-[10px] text-emerald-800">Shear ratio: 4.25:1 · In MS 531 band</span>
                    </div>
                    <div className="bg-teal-50/70 border border-teal-200 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">40% 5 µm Measured (84 MCB 7.1)</span>
                      <strong className="text-sm text-teal-950">3,640 → 891.6 mPa·s</strong>
                      <span className="block text-[10px] text-slate-600">Shear ratio: 4.08:1 · -20% thinner</span>
                    </div>
                    <div className="bg-emerald-100/70 border border-emerald-300 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-emerald-900 font-semibold">25% Ready Base (Target Est.)</span>
                      <strong className="text-sm text-emerald-950">~1,400–2,000 → 350–550</strong>
                      <span className="block text-[10px] text-emerald-900">10 rpm rest → 100 rpm pump (mPa·s)</span>
                    </div>
                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">Stormer @ 25–30 °C (Target)</span>
                      <strong className="text-sm text-indigo-950">~70–85 KU ✅</strong>
                      <span className="block text-[10px] font-sans text-indigo-800">Paste adds only ±5 KU shift</span>
                    </div>
                    <div className="bg-sky-50 border border-sky-200 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">Temp Limits (Cold / Hot)</span>
                      <strong className="text-sm text-sky-950">≤ 110 KU &lt; 20 °C · ≥ 60 KU 50 °C</strong>
                      <span className="block text-[10px] font-sans text-sky-800">Safe under 120 KU dispenser max</span>
                    </div>
                  </div>

                  {/* Full Table + Lab Setup Notes */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    <div className="lg:col-span-7 border border-slate-200 rounded-xl overflow-hidden">
                      <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-900">
                          ViscoQC 300 Benchmark: Measured 40% vs. Expected 15% / 25% / 30% Low-Tint Base
                        </span>
                        <div className="flex flex-wrap gap-2 text-[10px]">
                          <a
                            href={encodeURI("/PDFs/viscosity results/talc 2 microns 40% extender/WhatsApp Image 2026-12-18 at 19.44.57.jpeg")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 font-bold hover:underline inline-flex items-center gap-0.5"
                          >
                            2 µm Table <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                          <a
                            href={encodeURI("/PDFs/viscosity results/talc 2 microns 40% extender/WhatsApp Image 2026-12-18 at 19.44.56.jpeg")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 font-semibold hover:underline inline-flex items-center gap-0.5"
                          >
                            2 µm Spindle <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                          <a
                            href={encodeURI("/PDFs/viscosity results/talc5 microns 40% extender/WhatsApp Image 2026-12-18 at 19.44.17.jpeg")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-700 font-bold hover:underline inline-flex items-center gap-0.5"
                          >
                            5 µm Table <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                          <a
                            href={encodeURI("/PDFs/viscosity results/talc5 microns 40% extender/WhatsApp Image 2026-12-18 at 19.44.16.jpeg")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-700 font-semibold hover:underline inline-flex items-center gap-0.5"
                          >
                            5 µm Spindle <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px]">
                          <thead>
                            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                              <th className="py-1.5 px-3">Viscosity Zone / Speed</th>
                              <th className="py-1.5 px-2 text-right">15% *(Est.)*</th>
                              <th className="py-1.5 px-2 text-right text-emerald-950 bg-emerald-50/70">
                                25% Chosen *(Est.)*
                              </th>
                              <th className="py-1.5 px-2 text-right">30% *(Est.)*</th>
                              <th className="py-1.5 px-2 text-right">40% 5 µm *(Meas.)*</th>
                              <th className="py-1.5 px-3 text-right">40% 2 µm *(Meas.)*</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono">
                            <tr>
                              <td className="py-1.5 px-3 font-sans font-semibold text-slate-900">
                                Rest / Nozzle Hold (10 rpm)
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-600">~700–1,000</td>
                              <td className="py-1.5 px-2 text-right font-bold text-emerald-900 bg-emerald-50/40">
                                ~1,400–2,000
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-700">~2,800–3,600</td>
                              <td className="py-1.5 px-2 text-right text-teal-800">3,640</td>
                              <td className="py-1.5 px-3 text-right font-bold text-slate-900">4,560</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 px-3 font-sans font-semibold text-slate-900">
                                Slow Recovery (20 rpm)
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-600">~450–650</td>
                              <td className="py-1.5 px-2 text-right font-bold text-emerald-900 bg-emerald-50/40">
                                ~850–1,250
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-700">~1,700–2,250</td>
                              <td className="py-1.5 px-2 text-right text-teal-800">2,280</td>
                              <td className="py-1.5 px-3 text-right font-bold text-slate-900">2,780</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 px-3 font-sans font-semibold text-slate-900">
                                Mid-Shear Stir (50 rpm)
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-600">~250–380</td>
                              <td className="py-1.5 px-2 text-right font-bold text-emerald-900 bg-emerald-50/40">
                                ~500–750
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-700">~950–1,300</td>
                              <td className="py-1.5 px-2 text-right text-teal-800">1,284</td>
                              <td className="py-1.5 px-3 text-right font-bold text-slate-900">1,544</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 px-3 font-sans font-semibold text-slate-900">
                                High-Shear Pump (100 rpm)
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-600">~180–280</td>
                              <td className="py-1.5 px-2 text-right font-bold text-emerald-900 bg-emerald-50/40">
                                ~350–550
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-700">~680–900</td>
                              <td className="py-1.5 px-2 text-right text-teal-800">891.6</td>
                              <td className="py-1.5 px-3 text-right font-bold text-slate-900">1,074</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 px-3 font-sans font-semibold text-slate-900">
                                Stormer @ 25–30 °C (Target: 60–90 KU)
                              </td>
                              <td className="py-1.5 px-2 text-right text-amber-800">~50–62 KU ⚠️</td>
                              <td className="py-1.5 px-2 text-right font-bold text-emerald-900 bg-emerald-50/40">
                                ~70–85 KU ✅
                              </td>
                              <td className="py-1.5 px-2 text-right text-amber-800">~85–98 KU</td>
                              <td className="py-1.5 px-2 text-right text-teal-800">~85–95 KU</td>
                              <td className="py-1.5 px-3 text-right text-rose-800">~95–105 KU ⚠️</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 px-3 font-sans font-semibold text-slate-900">
                                Cold Margin &lt; 20 °C (Max: ≤ 120 KU)
                              </td>
                              <td className="py-1.5 px-2 text-right text-slate-600">~65–80 KU ✅</td>
                              <td className="py-1.5 px-2 text-right font-bold text-emerald-900 bg-emerald-50/40">
                                ~90–110 KU ✅
                              </td>
                              <td className="py-1.5 px-2 text-right text-amber-800">~110–130 KU ⚠️</td>
                              <td className="py-1.5 px-2 text-right text-amber-800">~115–130 KU</td>
                              <td className="py-1.5 px-3 text-right font-bold text-red-700">~125–145+ KU ❌</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-700">
                        <strong>After adding 1%–5% Pidifine Paste:</strong> Such a small paste addition shifts bulk
                        Stormer viscosity by only <strong>±5 KU</strong>, so the 25% Ready Base lands cleanly inside{" "}
                        <strong>65–90 KU</strong> at 25–30 °C, <strong>≥ 60 KU at 45–50 °C</strong>, and{" "}
                        <strong>≤ 120 KU below 20 °C</strong>.
                      </div>
                    </div>

                    {/* Plain Language + Spindle Calibration */}
                    <div className="lg:col-span-5 bg-teal-50/50 border border-teal-200 rounded-xl p-4 space-y-2.5 text-xs">
                      <div className="font-bold text-teal-950 text-sm">
                        Why 40% vs. 25% Have Different Targets + Lab Spindle Setup
                      </div>
                      <ul className="space-y-2 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                        <li>
                          <strong>Why 25% Is Thinner Than Colanyl MS 531 (1,000–2,000 mPa·s):</strong> On the{" "}
                          <Link href="/pidifine-extender" className="text-teal-800 font-semibold underline">
                            Extender Page
                          </Link>
                          , your <strong>40% Talc</strong> base is a concentrated drum intermediate that gets thinned
                          down 3× with Pidifine paste, so <strong>1,074 mPa·s @ 100 rpm</strong> is perfect. Here, your{" "}
                          <strong>25% Ready Base IS 95%–99% of the finished dispenser can</strong>—if it stayed at 40%
                          thickness, cold winter mornings (&lt; 20 °C) would push it past the <strong>120 KU</strong>{" "}
                          pump ceiling!
                        </li>
                        <li>
                          <strong>Ketchup at Rest, Water-Thin Under Pump Stroke:</strong> At rest (10 rpm),{" "}
                          <strong>~1,400–2,000 mPa·s</strong> locks 25% Talc and 1–5% pigment in suspension so canisters
                          neither settle nor drip. At pump stroke (100 rpm), it shears down ~4× to{" "}
                          <strong>~350–550 mPa·s</strong> for effortless precision 0.1 ml–1 ml pastel shots.
                        </li>
                        <li>
                          <strong>Anton Paar ViscoQC 300 Setup (RH3 vs. RH4):</strong> At ~1,400–2,000 mPa·s (10 rpm),
                          Spindle <strong>RH4</strong> runs at only ~7–10% torque (below the 15% accuracy floor). Switch
                          to <strong>RH3</strong> for accurate 10–100 rpm scans, or read <strong>RH4 at 30–100 rpm</strong>,
                          and set Density = <strong>1.23 g/cm³</strong> (instead of 1.0000).
                        </li>
                        <li>
                          <strong>Summer High-Temp Margin (≥ 60 KU @ 45–50 °C):</strong> Don&apos;t drop below{" "}
                          <strong>0.60% Bentone WBS</strong> in 25% Talc; otherwise heat above 45 °C drops Stormer
                          viscosity under 60 KU and triggers syneresis / slow settling.
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* 2B. Final Blended Batch Viscosity Targets (Stormer KU + Anton Paar + If Too Low / Too High) */}
                  <FinalBatchViscosityPanel variant="lowTint25" sectionNumber="2B" />
                </div>
              </div>
            )}

            {/* 3. FULL LAB HEGMAN GRIND VERIFICATION + EXACT COA COMPARISON (Matching Extender Page Card Layout) */}
            {showSec3 && (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm">
                    3. Lab Hegman Grind Verification — 40% Talc 5 µm (2050 N) Proof &amp; 2 µm COA Judgment Rule
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <a
                      href={encodeURI("/PDFs/hegman  of 40% talc extender/WhatsApp Image 2026-12-18 at 22.07.34.jpeg")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-teal-700 hover:bg-teal-600 text-white font-semibold px-2.5 py-0.5 rounded"
                    >
                      5 µm Hegman Close-Up <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={encodeURI("/PDFs/hegman  of 40% talc extender/WhatsApp Image 2026-12-18 at 22.07.34 (1).jpeg")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2.5 py-0.5 rounded"
                    >
                      Gauge View 2 <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={encodeURI("/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2050 N.PDF")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2.5 py-0.5 rounded"
                    >
                      2050 N COA <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={encodeURI("/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2 MICRON.PDF")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-emerald-800 hover:bg-emerald-700 border border-emerald-600 text-white px-2.5 py-0.5 rounded font-semibold"
                    >
                      2 Micron COA <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="p-4 space-y-4 text-xs">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-6 space-y-2.5">
                      <div className="font-bold text-slate-900 text-sm">
                        Duplicate-Lane Reading for 40% Talc 5 µm (2050 N · Sample 84 MCB 7.1)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="border border-teal-200 bg-teal-50/50 rounded-lg p-3 space-y-1">
                          <div className="font-bold text-teal-950">Measured: 5 µm (2050 N) — Both Lanes</div>
                          <div className="font-mono font-bold text-teal-900 text-sm">
                            ~6.0 – 6.4 Hegman (~20–25 µm)
                          </div>
                          <p className="text-[11px] text-slate-700 leading-relaxed">
                            <strong>0 coarse grit</strong> from 100 µm down to ~30 µm (0–5.6 Hegman). First faint
                            hairlines start at <strong>~25–30 µm</strong> (6.0–5.6 Hegman), clear continuous streaks
                            begin at <strong>~20–22 µm</strong> (~6.2–6.4 Hegman, matching 2050 N COA{" "}
                            <strong>D97 = 22.132 µm</strong>), and dense bare-metal streaks run below 15 µm.
                          </p>
                        </div>
                        <div className="border border-amber-200 bg-amber-50/50 rounded-lg p-3 space-y-1">
                          <div className="font-bold text-amber-950">Target Benchmark: 2 µm Talc (Predicted)</div>
                          <div className="font-mono font-bold text-amber-900 text-sm">
                            ≥ 7.0 – 7.2 Hegman (≤ 10–12.5 µm)
                          </div>
                          <p className="text-[11px] text-slate-700 leading-relaxed">
                            Because 2050 N hits 1.0× D97 (~20–22 µm) in 15 min HSD, applying the same ~100%
                            de-agglomeration efficiency to <strong>Micron Talc 2 µm (D97 = 9.631 µm)</strong> predicts
                            100 → 15 µm completely clean, faint tail lines at <strong>11–13 µm (~7.0 Hegman)</strong>,
                            and continuous streaks near <strong>~9.6–10 µm (~7.2 Hegman)</strong>.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-6 bg-teal-50/45 border border-teal-200 rounded-xl p-4 space-y-2">
                      <div className="font-bold text-teal-950 text-sm">
                        Why This 5 µm Hegman Proof Matters Even More for 1%–5% Low-Tint Colorants
                      </div>
                      <ul className="space-y-1.5 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                        <li>
                          <strong>Zero Bead Mill Needed — 15 Min HSD Is Enough:</strong> Both duplicate lanes on 5 µm
                          show zero agglomerates above 25 µm, proving 15 min HSD + NaOH-neutralized DELTA-S 5225 wets
                          and separates Talc down to its native crystal limit without bead milling!
                        </li>
                        <li>
                          <strong>Matches 2050 N COA Down to the Micron:</strong> You cannot grind solid Talc crystals
                          smaller than their milled D97 (22.132 µm). Continuous streaks right at ~20–22 µm prove zero
                          remaining clumps—100% de-agglomeration efficiency.
                        </li>
                        <li>
                          <strong>Why 2 µm Is Mandatory Here (95%–99% Ready Base):</strong> Since 95–99% of every 1%
                          pastel tint shot is Talc Ready Base going directly into high-sheen white paint,{" "}
                          <strong>2 µm (D97 9.631 µm)</strong> cuts top-size crystal grit in half vs 2050 N so glossy
                          finishes stay mirror-smooth and POS valve seals stay wear-free.
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Exact COA Bridge + 2 µm Pass/Fail Lab Judge Rule */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
                    <div className="lg:col-span-6 border border-slate-200 rounded-xl overflow-hidden">
                      <div className="bg-slate-100 px-3 py-2 font-bold text-slate-800 border-b border-slate-200 text-[11px]">
                        Exact COA Comparison (20 Microns Ltd Batch PDFs) — 2050 N vs. 2 Micron
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                              <th className="py-1.5 px-2.5 font-semibold">COA Parameter</th>
                              <th className="py-1.5 px-2.5 font-semibold">2050 N (5 µm)</th>
                              <th className="py-1.5 px-2.5 font-semibold text-teal-800">2 Micron</th>
                              <th className="py-1.5 px-2.5 font-semibold">Impact on 25% Ready Base</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            <tr>
                              <td className="py-1.5 px-2.5 font-medium">PSD D(50)</td>
                              <td className="py-1.5 px-2.5 font-mono">6.245 µm</td>
                              <td className="py-1.5 px-2.5 font-mono font-bold text-teal-800">2.854 µm</td>
                              <td className="py-1.5 px-2.5">2.19× finer median bed</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 px-2.5 font-medium">PSD D(97)</td>
                              <td className="py-1.5 px-2.5 font-mono">22.132 µm</td>
                              <td className="py-1.5 px-2.5 font-mono font-bold text-teal-800">9.631 µm</td>
                              <td className="py-1.5 px-2.5">2.30× finer top-cut (sets streak point)</td>
                            </tr>
                            <tr className="bg-amber-50/40">
                              <td className="py-1.5 px-2.5 font-medium">Oil Absorption</td>
                              <td className="py-1.5 px-2.5 font-mono">42.20 g/100g</td>
                              <td className="py-1.5 px-2.5 font-mono font-bold text-amber-800">47.20 g/100g</td>
                              <td className="py-1.5 px-2.5 text-amber-900">+11.8% higher wetting demand</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 px-2.5 font-medium">Loose Bulk Density</td>
                              <td className="py-1.5 px-2.5 font-mono">356 g/L</td>
                              <td className="py-1.5 px-2.5 font-mono">338 g/L</td>
                              <td className="py-1.5 px-2.5">More surface area to wet out</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 px-2.5 font-medium">Brightness / pH (10%)</td>
                              <td className="py-1.5 px-2.5 font-mono">89.2% / 9.35</td>
                              <td className="py-1.5 px-2.5 font-mono font-bold text-teal-800">90.2% / 9.36</td>
                              <td className="py-1.5 px-2.5">Same alkaline pH; cleaner pastel white</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="lg:col-span-6 border border-emerald-200 bg-emerald-50/35 rounded-xl p-3.5 space-y-2">
                      <div className="font-bold text-emerald-950 text-xs">
                        How to Judge Your 25% Talc 2 µm Hegman Reading (Pass / Hold / Fail Lab Rule)
                      </div>
                      <div className="space-y-1.5 text-[11px] leading-relaxed">
                        <div className="bg-white/80 border border-emerald-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                          <strong className="text-emerald-800">PASS — ≥ 7.0 Hegman (≤ 12.5 µm · 100 → 15 µm clean):</strong>{" "}
                          Full de-agglomeration down to true crystal <strong>D97 (9.631 µm)</strong>, matching 2050 N&apos;s
                          1.0× dispersion efficiency. Ready for POS testing.
                        </div>
                        <div className="bg-white/80 border border-amber-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                          <strong className="text-amber-800">HOLD — 6.4 – 6.8 Hegman (15 – 20 µm):</strong> Do{" "}
                          <strong>NOT</strong> pass 2 µm using 2050 N&apos;s 6.2 Hegman bar! On 2 µm, streaks above 15
                          µm are still ~2× D97 undispersed clumps → run <strong>5–10 min more HSD</strong> and confirm
                          NaOH + DELTA-S 5225 turned clear red-transparent.
                        </div>
                        <div className="bg-white/80 border border-rose-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                          <strong className="text-rose-800">FAIL — ≤ 6.0 Hegman (≥ 25 µm):</strong> Poor wetting from
                          2 µm&apos;s <strong>+11.8% higher Oil Absorption (47.20 vs 42.20 g/100g)</strong> → dose{" "}
                          <strong>+0.5% NaOH-neutralized DELTA-S 5225</strong> (on base) and re-disperse.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Practical 1%–5% R&D Mixing SOP, Micro-Dosing, 24h WBS Cure & Rub-Out QC */}
            {showSec4 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-6 border border-emerald-200 bg-emerald-50/35 rounded-xl p-4 space-y-2.5">
                  <div className="font-bold text-emerald-950 text-sm">
                    4A. 2-Stage Shop-Floor Mixing SOP (Air-Bubble &amp; Foam Control)
                  </div>
                  <ol className="space-y-1.5 text-[11px] text-slate-700 list-decimal pl-4 leading-relaxed">
                    <li>
                      <strong>Stage 1 — Bulk 25% Ready Base:</strong> Premix Free DM Water + 13% PEG 400 + 4.5% PPG 725 +
                      0.7% Defoamer → stir in <strong>8% Bentone WBS Pre-Gel</strong> (or hydrate dry WBS 5 min) → add{" "}
                      <strong>2.5% DELTA-S 5225 + 0.38% NaOH (25%)</strong> slowly until{" "}
                      <strong>CLEAR RED-TRANSPARENT (pH 8.0–8.5)</strong>.
                    </li>
                    <li>
                      <strong>Disperse 2 µm Talc (15 min @ 1,000 rpm):</strong> Slowly feed 25% Talc 2 µm under vortex →
                      disperse 15 min until Hegman hits <strong>≥ 7.0 (≤ 12.5 µm)</strong> → add 0.4% Biocide. Cover
                      and allow trapped micro-air to degas.
                    </li>
                    <li>
                      <strong>Stage 2 — Gentle 1%–5% Shade Letdown (NO High Shear!):</strong> Weigh 95–99% Ready Base +
                      1–5% Pidifine Paste → mix gently at low/medium paddle speed for <strong>10–15 min</strong> until
                      100% streak-free. Because 25% Ready Base is lower-viscosity (70–85 KU), aggressive HSD during
                      letdown traps fine air bubbles that give erratic POS ml-by-weight shots!
                    </li>
                  </ol>
                </div>

                <div className="lg:col-span-6 border border-slate-200 bg-white rounded-xl p-4 space-y-2.5">
                  <div className="font-bold text-slate-900 text-sm">
                    4B. Essential R&amp;D &amp; QC Hints Specific to 1%–5% Low-Tint Colorants
                  </div>
                  <ul className="space-y-1.5 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                    <li>
                      <strong>0.01 g Balance Precision (No Guessing!):</strong> At a 1% paste dose (1.00 g in 100 g),
                      a ±0.05 g error causes a <strong>±5% shade-strength swing</strong> across batches. Always weigh
                      the paste shot first into a tarred beaker on a 0.01 g scale, then rinse/blend with the Ready Base.
                    </li>
                    <li>
                      <strong>24-Hour WBS Structure Cure (±0.15% Trim):</strong> Wait 24 h after milling before final KU
                      adjustment (WBS builds ~5–10% gel overnight). If &lt; 65 KU → lift WBS to{" "}
                      <strong>0.75–0.80%</strong> (or +0.1% HEC waterborne only); if &gt; 88 KU → cut WBS to{" "}
                      <strong>0.50–0.55%</strong>.
                    </li>
                    <li>
                      <strong>Rub-Out Flocculation Check (&lt; 0.5 ΔE):</strong> Let down 2–5% of your 1%-paste colorant
                      into white emulsion paint, draw down, and rub a corner wet with your finger. Zero color streak or
                      darkening proves the 2.5% DELTA-S 5225 + 1.0–1.5% inherited Pidifine surfactant didn&apos;t starve
                      the pigment of wetting agent!
                    </li>
                    <li>
                      <strong>Why Even Iron Oxides (P 721 / P 701) Use 25% Talc Here:</strong> Unlike full-strength POS
                      oxides (~41% active pigment), a 1%–5% low-tint shot of P 721 puts only{" "}
                      <strong>0.69–3.43%</strong> iron oxide in the can—without 25% Talc + 0.65% WBS it would separate
                      and drip immediately.
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* 5. Surfactants, Commercial Benchmark & Alternative Extenders */}
            {showSec5 && (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    5. Surfactants, Colanyl® MS 531 Benchmark &amp; Alternative Extenders (For 25% Ready Base)
                  </span>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <a
                      href={encodeURI("/PDFs/colonyl extender/Colanyl Extender MS 531 - Sudarshan Chemical Industries Limited_.pdf")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-800 font-semibold hover:underline inline-flex items-center gap-0.5"
                    >
                      Colanyl MS 531 PDF <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={encodeURI("/PDFs/pidilite,harmony ingredients/Pidicryl 6300 J - TDS (1).pdf")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-800 font-semibold hover:underline inline-flex items-center gap-0.5"
                    >
                      Pidicryl 6300 J <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={encodeURI("/PDFs/pidilite,harmony ingredients/TDS_-_ADDITIVE_WD_5235.PDF")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-800 font-semibold hover:underline inline-flex items-center gap-0.5"
                    >
                      WD 5235 <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
                <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] text-slate-700 leading-relaxed">
                  <div className="bg-teal-50/50 border border-teal-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-teal-950">DELTA-S 5225 Dose on 25% Talc (2.5% = 10% on Talc)</div>
                    <p>
                      2.5% DELTA-S 5225 equals <strong>10.0% on the 25% Talc weight</strong>—sitting at the upper end of
                      Akzo&apos;s 5–10% inorganic TDS band on purpose so it handles 2 µm Talc&apos;s{" "}
                      <strong>+11.8% higher Oil Absorption (47.20 g/100g)</strong> cleanly without extra non-ionic co-wetters.
                    </p>
                  </div>
                  <div className="bg-emerald-50/40 border border-emerald-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-emerald-950">Pidilite / Harmony TDS Alternatives (Zero-APEO)</div>
                    <p>
                      <strong>Pidicryl 6300 J</strong> (APEO-free Na-polyacrylate, 1.5–3% on Talc) or{" "}
                      <strong>Additive WD 5235</strong> (APEO-free sulfonate/carboxylate) work well as inorganic
                      dispersants for Talc if paired with a non-ionic wetter—avoid{" "}
                      <strong className="text-red-700">Pidinon VOAA</strong> (alkyl aryl polyglycol ether = APEO class).
                    </p>
                  </div>
                  <div className="bg-amber-50/40 border border-amber-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-amber-950">Why Talc 2 µm Beats BaSO₄ &amp; 2050 N in Low-Tint</div>
                    <p>
                      <strong>BaSO₄</strong> (SG 4.4–4.5 vs Talc 2.76) drops out faster inside thin ~70–85 KU
                      low-viscosity canisters. Keep <strong>Talc 2 µm</strong> (or blend only ≤ 5–10% fine BaSO₄ with
                      extra WBS if extra opacity/weight is ever needed). Note how{" "}
                      <strong>Colanyl® MS 531</strong> likewise uses ~18% non-volatile polyglycol + pH ~9.5!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
