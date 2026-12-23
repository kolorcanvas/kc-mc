"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  Beaker,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FlaskConical,
  Gauge,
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
import FinalBatchViscosityPanel from "./FinalBatchViscosityPanel";
import {
  LOAD_CALC_RECIPE_STORAGE_KEY,
  PENDING_EXPERIMENT_STORAGE_KEY,
} from "./ExperimentsPageView";
import type { ExperimentRecord, RawMaterialRecord } from "@/lib/experimentTypes";
import { estimateBlendedViscosity } from "@/lib/evaluateViscosity";
import {
  optimizePidifineExtenderBlend,
  SDS_FALLBACK_VISC_BY_ID,
  type OptimizedBlendResult,
} from "@/lib/optimizeExtenderBlend";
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
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>("P765");
  const spec = useMemo(
    () => PIDIFINE_PASTES.find((p) => p.id === selectedId) ?? PIDIFINE_PASTES[8],
    [selectedId]
  );

  // Step 1: Single Universal Extender Base state
  const [extenderBase, setExtenderBase] = useState<ExtenderBaseFormula>(() => ({
    ...EXTENDER_BASE_PRESETS[0],
  }));
  const [extBatchInputVal, setExtBatchInputVal] = useState<number>(1000);
  const [extBatchUnit, setExtBatchUnit] = useState<"g" | "kg">("g");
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
  const [rawMaterials, setRawMaterials] = useState<RawMaterialRecord[]>([]);
  const [masterBaseExps, setMasterBaseExps] = useState<ExperimentRecord[]>([]);
  const [selectedBaseExpCode, setSelectedBaseExpCode] = useState<string>("auto");
  const [showPreMixEstimator, setShowPreMixEstimator] = useState<boolean>(true);
  const [showPreMixChecks, setShowPreMixChecks] = useState<boolean>(false);
  const [lastOptSummary, setLastOptSummary] = useState<string | null>(null);
  const [showAll12Matrix, setShowAll12Matrix] = useState<boolean>(false);
  const [all12MatrixRows, setAll12MatrixRows] = useState<
    { spec: PidifineSpec; currentRecBad: number; currentViscBad: number; opt: OptimizedBlendResult }[]
  >([]);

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
        paintSystem,
        { preDispersedBase: blend.extenderBaseWt >= 10 }
      ),
    [spec, expandedWeights, assumedPigPct, assumedSolidsPct, talcGrade, coHumectantType, paintSystem, blend.extenderBaseWt]
  );

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      fetch("/api/raw-materials").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/experiments").then((r) => (r.ok ? r.json() : null)),
    ]).then(([rmRes, expRes]) => {
      if (cancelled) return;
      if (rmRes.status === "fulfilled" && Array.isArray(rmRes.value?.items)) {
        setRawMaterials(rmRes.value.items);
      }
      if (expRes.status === "fulfilled" && Array.isArray(expRes.value?.items)) {
        const bases = (expRes.value.items as ExperimentRecord[]).filter(
          (e) => e.targetScope === "master-extender-base" || e.pasteId === "MASTER-BASE"
        );
        setMasterBaseExps(bases);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activePasteRawMaterial = useMemo(
    () =>
      rawMaterials.find(
        (m) =>
          m.category === "Pidifine Paste" &&
          (m.code.toUpperCase() === spec.pidifineCode.toUpperCase() ||
            m.slug.toLowerCase().startsWith(`${spec.id.toLowerCase()}-`))
      ) ?? null,
    [rawMaterials, spec.id, spec.pidifineCode]
  );

  const activeMasterBaseExp = useMemo(() => {
    if (selectedBaseExpCode !== "auto") {
      return masterBaseExps.find((e) => e.batchCode === selectedBaseExpCode) ?? null;
    }
    return (
      masterBaseExps.find(
        (e) =>
          e.talcGrade === talcGrade &&
          (e.outputs?.visco24h?.points?.some((p) => p.viscMpas != null) ?? false)
      ) ??
      masterBaseExps.find((e) => e.outputs?.visco24h?.points?.some((p) => p.viscMpas != null)) ??
      null
    );
  }, [masterBaseExps, selectedBaseExpCode, talcGrade]);

  const blendViscEstimate = useMemo(() => {
    const sdsFallbackByPaste: Record<string, number> = {
      P701: 2150,
      P721: 2600,
      P731: 1500,
      P751: 1500,
      P765: 2200,
      P768: 2200,
    };
    return estimateBlendedViscosity({
      pasteCode: spec.pidifineCode,
      pasteWtPct: blend.pasteWt,
      pasteRecordedScan: activePasteRawMaterial?.incomingViscoQc ?? null,
      pasteFallbackSdsViscMpas: sdsFallbackByPaste[spec.id] ?? 1800,
      extenderBaseWtPct: blend.extenderBaseWt,
      extenderBaseName: activeMasterBaseExp?.batchCode ?? extenderBase.name,
      extenderBaseWbsPct: extenderBase.bentoneWbs,
      extenderRecordedScan: activeMasterBaseExp?.outputs?.visco24h ?? null,
      totalWbsPct: expandedWeights.bentoneWbs,
      totalTalcPct: expandedWeights.talc,
      totalPeg400Pct: expandedWeights.peg400,
      totalCoHumectantPct: expandedWeights.coHumectant,
      coHumectantType,
      totalDeltaSPct: expandedWeights.deltaS5225,
      freeWaterPct: Math.max(0, evalResult.freeWaterAddedPct),
      hecPct: expandedWeights.hec,
    });
  }, [
    spec.id,
    spec.pidifineCode,
    blend.pasteWt,
    blend.extenderBaseWt,
    activePasteRawMaterial,
    activeMasterBaseExp,
    extenderBase.name,
    extenderBase.bentoneWbs,
    expandedWeights.bentoneWbs,
    expandedWeights.talc,
    expandedWeights.peg400,
    expandedWeights.coHumectant,
    coHumectantType,
    expandedWeights.deltaS5225,
    evalResult.freeWaterAddedPct,
    expandedWeights.hec,
  ]);

  const selectPaste = (p: PidifineSpec) => {
    setSelectedId(p.id);
    setBlend(getRecommendedBlendForBase(p, extenderBase));
    setLastOptSummary(null);
  };

  const selectPreset = (preset: ExtenderBaseFormula) => {
    const nextBase = { ...preset };
    setExtenderBase(nextBase);
    setBlend(getRecommendedBlendForBase(spec, nextBase));
    setLastOptSummary(null);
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
    setLastOptSummary(null);
  };

  const handleAutoOptimizeFormula = (forceUniversal2um = true) => {
    const targetBase =
      forceUniversal2um && extenderBase.id !== "low-tint-25"
        ? EXTENDER_BASE_PRESETS[0]
        : extenderBase;
    const targetTalc: "2um" | "2050n" = forceUniversal2um ? "2um" : talcGrade;
    const matchingBaseExp =
      masterBaseExps.find(
        (e) =>
          e.talcGrade === targetTalc &&
          (e.outputs?.visco24h?.points?.some((p) => p.viscMpas != null) ?? false)
      ) ?? activeMasterBaseExp;

    if (forceUniversal2um) {
      if (extenderBase.id !== "low-tint-25" && extenderBase.id !== EXTENDER_BASE_PRESETS[0].id) {
        setExtenderBase({ ...EXTENDER_BASE_PRESETS[0] });
      }
      if (talcGrade !== "2um") setTalcGrade("2um");
    }

    const res = optimizePidifineExtenderBlend({
      spec,
      extenderBase: targetBase,
      assumedPigmentPct: spec.defaultAssumedPigmentPct,
      assumedSolidsPct: spec.defaultAssumedSolidsPct,
      talcGrade: targetTalc,
      coHumectantType,
      paintSystem,
      preGelConcPct,
      prefer2umExtenderBase: true,
      pasteRecordedScan: activePasteRawMaterial?.incomingViscoQc ?? null,
      extenderRecordedScan: matchingBaseExp?.outputs?.visco24h ?? null,
    });

    setBlend(res.blend);
    setLastOptSummary(res.summary);
  };

  const handleToggleAll12Matrix = () => {
    const nextOpen = !showAll12Matrix;
    setShowAll12Matrix(nextOpen);
    if (!nextOpen) return;

    const targetBase = EXTENDER_BASE_PRESETS[0]; // Universal 40% Talc 2 um
    const base2umExp =
      masterBaseExps.find(
        (e) =>
          e.talcGrade === "2um" &&
          (e.outputs?.visco24h?.points?.some((p) => p.viscMpas != null) ?? false)
      ) ?? activeMasterBaseExp;

    const computed = PIDIFINE_PASTES.map((p) => {
      const pasteRm =
        rawMaterials.find(
          (m) =>
            m.category === "Pidifine Paste" &&
            (m.code.toUpperCase() === p.pidifineCode.toUpperCase() ||
              m.slug.toLowerCase().startsWith(`${p.id.toLowerCase()}-`))
        ) ?? null;

      // Score default formula first for comparison
      const defBlend = getRecommendedBlendForBase(p, targetBase);
      const defW = expandExtenderBlendToWeights(defBlend, targetBase, preGelConcPct);
      const defRec = evaluatePidifineRecipe(
        p,
        defW,
        p.defaultAssumedPigmentPct,
        p.defaultAssumedSolidsPct,
        "2um",
        coHumectantType,
        paintSystem,
        { preDispersedBase: defBlend.extenderBaseWt >= 10 }
      );
      const defVisc = estimateBlendedViscosity({
        pasteCode: p.pidifineCode,
        pasteWtPct: defBlend.pasteWt,
        pasteRecordedScan: pasteRm?.incomingViscoQc ?? null,
        pasteFallbackSdsViscMpas: SDS_FALLBACK_VISC_BY_ID[p.id] ?? 1800,
        extenderBaseWtPct: defBlend.extenderBaseWt,
        extenderBaseName: targetBase.name,
        extenderBaseWbsPct: targetBase.bentoneWbs,
        extenderRecordedScan: base2umExp?.outputs?.visco24h ?? null,
        totalWbsPct: defW.bentoneWbs,
        totalTalcPct: defW.talc,
        totalPeg400Pct: defW.peg400,
        totalCoHumectantPct: defW.coHumectant,
        coHumectantType,
        totalDeltaSPct: defW.deltaS5225,
        freeWaterPct: Math.max(0, defRec.freeWaterAddedPct),
        hecPct: defW.hec,
      });

      const opt = optimizePidifineExtenderBlend({
        spec: p,
        extenderBase: targetBase,
        assumedPigmentPct: p.defaultAssumedPigmentPct,
        assumedSolidsPct: p.defaultAssumedSolidsPct,
        talcGrade: "2um",
        coHumectantType,
        paintSystem,
        preGelConcPct,
        prefer2umExtenderBase: true,
        pasteRecordedScan: pasteRm?.incomingViscoQc ?? null,
        extenderRecordedScan: base2umExp?.outputs?.visco24h ?? null,
      });

      return {
        spec: p,
        currentRecBad: defRec.failCount + defRec.warnCount,
        currentViscBad: defVisc.evaluation.failCount + defVisc.evaluation.warnCount,
        opt,
      };
    });
    setAll12MatrixRows(computed);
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
      if (rec.batchSizeG) setBatchSizeG(rec.batchSizeG);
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
      studioPage: "pidifine-extender",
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

  const extBatchTotalG = Math.max(
    1,
    extBatchUnit === "kg" ? extBatchInputVal * 1000 : extBatchInputVal
  );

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

  const handleExtUnitChange = (newUnit: "g" | "kg") => {
    if (newUnit === extBatchUnit) return;
    if (newUnit === "kg") {
      setExtBatchInputVal(Number((extBatchTotalG / 1000).toFixed(3)));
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
            <button
              type="button"
              onClick={handleSendToExperimentsDb}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg shadow-sm cursor-pointer"
            >
              Send Recipe to Lab DB ↗
            </button>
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
                        Show Batch Weights ({formatExtWt(extBatchTotalG)}) <ChevronDown className="w-3.5 h-3.5" />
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
                  {/* Measured ViscoQC 300 Summary Inside 1A */}
                  <div className="mx-3 mb-3 rounded-lg border border-teal-200 bg-white p-2.5 space-y-1.5 text-[11px]">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-bold text-teal-950">
                        Lab ViscoQC 300 Measured (40% Talc + 1.6% WBS · RH4 @ 30 °C)
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                        {extenderBase.talc === 40 && extenderBase.bentoneWbs === 1.6 && extenderBase.kaolin === 0
                          ? "Exact Tested 40% Formula"
                          : "40% Talc Benchmark Reference"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[10px]">
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded px-2.5 py-1.5">
                        <div className="font-sans font-bold text-emerald-950 mb-0.5">
                          Talc 2 µm (83 MCB 7.0) · 4.25:1
                        </div>
                        <div className="text-emerald-900">
                          10 rpm: <strong>4,560</strong> · 50 rpm: <strong>1,544</strong> · 100 rpm:{" "}
                          <strong>1,074 mPa·s</strong>
                        </div>
                        <div className="font-sans text-[10px] text-emerald-800 mt-0.5">
                          Inside Colanyl 1,000–2,000 mPa·s (best!)
                        </div>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5">
                        <div className="font-sans font-bold text-slate-900 mb-0.5">
                          Talc 5 µm / 2050 N (84 MCB 7.1) · 4.08:1
                        </div>
                        <div className="text-slate-800">
                          10 rpm: <strong>3,640</strong> · 50 rpm: <strong>1,284</strong> · 100 rpm:{" "}
                          <strong>891.6 mPa·s</strong>
                        </div>
                        <div className="font-sans text-[10px] text-slate-600 mt-0.5">
                          ~20% thinner flow; dips below 1,000 @ 80–100 rpm
                        </div>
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
                        1B. Batch Weight for Making Master Extender ({formatExtWt(extBatchTotalG)})
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="text-emerald-200 font-semibold">Batch:</span>
                        <input
                          type="number"
                          min={1}
                          step={extBatchUnit === "kg" ? 0.5 : 50}
                          value={extBatchInputVal}
                          onChange={(e) =>
                            setExtBatchInputVal(Math.max(0.01, Number(e.target.value) || 0))
                          }
                          className="w-20 text-right font-mono font-bold text-slate-900 bg-white border border-emerald-400 rounded px-2 py-0.5"
                        />
                        <select
                          value={extBatchUnit}
                          onChange={(e) => handleExtUnitChange(e.target.value as "g" | "kg")}
                          className="bg-emerald-950 text-white border border-emerald-600 rounded px-1.5 py-0.5 font-semibold cursor-pointer"
                        >
                          <option value="g">g</option>
                          <option value="kg">kg</option>
                        </select>
                        {extBatchUnit === "g" && extBatchTotalG >= 1000 && (
                          <span className="bg-teal-600 text-white font-mono font-bold px-2 py-0.5 rounded">
                            = {(extBatchTotalG / 1000).toFixed(3)} kg
                          </span>
                        )}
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
                              <td className="py-1 px-2 text-right font-semibold">{extAuto(pct)}</td>
                              <td className="py-1 px-3 text-right text-slate-600">{extG(pct)}</td>
                            </tr>
                          ))}
                          <tr className="bg-slate-900 text-white font-bold">
                            <td className="py-1.5 px-3 font-sans">Total Master Base</td>
                            <td className="py-1.5 px-2 text-right">100.00%</td>
                            <td className="py-1.5 px-2 text-right">{formatExtWt(extBatchTotalG)}</td>
                            <td className="py-1.5 px-3 text-right">{extBatchTotalG.toFixed(extBatchTotalG >= 1000 ? 0 : 1)} g</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="px-3.5 py-2 bg-teal-50/70 border-t border-emerald-200 text-[10px] text-teal-950 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Target Master Base QC (Colanyl® MS 531 Benchmark):</strong> Viscosity{" "}
                        <strong>1.0–2.0 Pa·s (1,000–2,000 cPs)</strong> [<strong>ViscoQC 300 RH4 (40–100 rpm): 1,000–2,000 mPa·s</strong>] · <strong>pH 8.5–9.5</strong> (Talc 9.35 +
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
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAutoOptimizeFormula(true)}
                  title="Search best Paste + Universal 2 µm Extender Base + PEG/PPG + 8% Pre-Gel blend passing BOTH Guardrails & Pre-Mix Viscosity Estimator"
                  className="flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-md shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" /> Auto-Optimize (2 µm)
                </button>
                <button
                  type="button"
                  onClick={autoFitToCurrentBase}
                  className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>

            {lastOptSummary && (
              <div className="px-4 py-2 bg-emerald-50 border-b border-emerald-200 text-[11px] text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-emerald-800">Auto-Optimized (2 µm Base + 8% Pre-Gel):</strong>{" "}
                  {lastOptSummary}
                </span>
                <button
                  type="button"
                  onClick={() => setLastOptSummary(null)}
                  className="text-[10px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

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
            <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-teal-400" />
                Live Expanded Guardrails
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold">
                {(evalResult.failCount > 0 || evalResult.warnCount > 0) && (
                  <button
                    type="button"
                    onClick={() => handleAutoOptimizeFormula(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-0.5 rounded-full cursor-pointer mr-1"
                  >
                    Fix via Optimizer
                  </button>
                )}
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

        {/* PRE-MIX BLEND VISCOSITY & PUMPABILITY ESTIMATOR (Real Recorded DB Curves) */}
        <section className="bg-white border border-indigo-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Gauge className="w-4 h-4 text-cyan-300 shrink-0" />
              <div>
                <div className="text-xs sm:text-sm font-bold flex flex-wrap items-center gap-2">
                  <span>Pre-Mix Blend Viscosity Estimator ({spec.pidifineCode} + {extenderBase.name})</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-900/80 border border-cyan-500/40 text-cyan-200">
                    @ 25 °C · ±18% Estimate Before Mixing
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Combines recorded ViscoQC 300 curves (40% Talc Base + Pidifine Raw Paste) with Water / PEG / PPG / DELTA-S liquid phase. Humectants &amp; DELTA-S do not require scanning.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleAutoOptimizeFormula(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Auto-Optimize Best 2 µm Formula
              </button>
              <button
                type="button"
                onClick={handleToggleAll12Matrix}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-700 hover:bg-indigo-600 border border-indigo-500 text-white text-[11px] font-semibold cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                {showAll12Matrix ? "Hide 12-Paste Matrix" : "Audit All 12 Pastes"}
              </button>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  blendViscEstimate.evaluation.failCount > 0
                    ? "bg-rose-500/20 text-rose-200 border border-rose-400/50"
                    : blendViscEstimate.evaluation.warnCount > 0
                    ? "bg-amber-500/20 text-amber-200 border border-amber-400/50"
                    : "bg-emerald-500/20 text-emerald-200 border border-emerald-400/50"
                }`}
              >
                {blendViscEstimate.evaluation.passCount} PASS · {blendViscEstimate.evaluation.warnCount} WARN · {blendViscEstimate.evaluation.failCount} FAIL
              </span>
              <button
                type="button"
                onClick={() => setShowPreMixEstimator((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-semibold cursor-pointer"
              >
                {showPreMixEstimator ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showPreMixEstimator ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {showPreMixEstimator && (
            <div className="p-4 space-y-3 text-xs">
              {/* Source Status Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold border ${
                      blendViscEstimate.hasLiveExtenderScan
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Base Scan:{" "}
                    {activeMasterBaseExp
                      ? `${activeMasterBaseExp.batchCode} (${activeMasterBaseExp.outputs?.visco24h?.tempC ?? 30} °C)`
                      : "Default 40% 2µm Baseline"}
                  </span>

                  {masterBaseExps.length > 0 && (
                    <select
                      aria-label="Master Extender Base ViscoQC source"
                      value={selectedBaseExpCode}
                      onChange={(e) => setSelectedBaseExpCode(e.target.value)}
                      className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] text-slate-700"
                    >
                      <option value="auto">Auto-match Talc ({talcGrade === "2um" ? "2 µm" : "2050 N"})</option>
                      {masterBaseExps.map((b) => (
                        <option key={b.batchCode} value={b.batchCode}>
                          {b.batchCode} ({b.talcGrade === "2um" ? "2 µm" : "2050 N"})
                        </option>
                      ))}
                    </select>
                  )}

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold border ${
                      blendViscEstimate.hasLivePasteScan
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-amber-50 text-amber-900 border-amber-300"
                    }`}
                  >
                    {blendViscEstimate.hasLivePasteScan ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        {spec.pidifineCode} Live ViscoQC Scan Loaded ({activePasteRawMaterial?.incomingViscoQc?.tempC ?? 25} °C)
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3 h-3" />
                        {spec.pidifineCode} Using SDS/TDS Fallback — Record incoming curve in Raw Materials
                      </>
                    )}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!blendViscEstimate.hasLivePasteScan && (
                    <Link
                      href="/raw-materials"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold"
                    >
                      Record {spec.pidifineCode} Curve <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                  <Link
                    href="/viscosity-guide#vis-part-5a"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-[11px] font-semibold"
                  >
                    <Activity className="w-3 h-3" /> Open Full Visco Guide
                  </Link>
                </div>
              </div>

              {/* Predicted ViscoQC 300 25°C Numbers + Trim Verdict */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {[
                    {
                      label: "Pred. 10 rpm",
                      val: `${blendViscEstimate.estimated25C.vis10.toLocaleString()}`,
                      sub: `Band ${blendViscEstimate.lowBand10.toLocaleString()}–${blendViscEstimate.highBand10.toLocaleString()}`,
                      tone:
                        blendViscEstimate.estimated25C.vis10 >= 1200 && blendViscEstimate.estimated25C.vis10 <= 4000
                          ? "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                          : "border-amber-200 bg-amber-50/60 text-amber-950",
                    },
                    {
                      label: "Pred. 30 rpm",
                      val: `${blendViscEstimate.estimated25C.vis30.toLocaleString()}`,
                      sub: "mPa·s (Mid-shear)",
                      tone: "border-slate-200 bg-slate-50 text-slate-900",
                    },
                    {
                      label: "Pred. 50 rpm",
                      val: `${blendViscEstimate.estimated25C.vis50.toLocaleString()}`,
                      sub: "mPa·s",
                      tone: "border-slate-200 bg-slate-50 text-slate-900",
                    },
                    {
                      label: "Pred. 100 rpm",
                      val: `${blendViscEstimate.estimated25C.vis100.toLocaleString()}`,
                      sub: "Ceiling ≤ 1,100",
                      tone:
                        blendViscEstimate.estimated25C.vis100 <= 1100
                          ? "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                          : "border-rose-200 bg-rose-50/70 text-rose-950",
                    },
                    {
                      label: "Shear 10÷100",
                      val: `${blendViscEstimate.estimated25C.shearRatio10to100.toFixed(2)} : 1`,
                      sub: "Ideal 3.0–5.0:1",
                      tone:
                        blendViscEstimate.estimated25C.shearRatio10to100 >= 3.0 &&
                        blendViscEstimate.estimated25C.shearRatio10to100 <= 5.5
                          ? "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                          : "border-amber-200 bg-amber-50/60 text-amber-950",
                    },
                    {
                      label: "Est. Stormer KU",
                      val: `${blendViscEstimate.estimated25C.estimatedRoomKu} KU`,
                      sub: "Target 70–85 KU",
                      tone:
                        blendViscEstimate.estimated25C.estimatedRoomKu >= 60 &&
                        blendViscEstimate.estimated25C.estimatedRoomKu <= 90
                          ? "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                          : "border-amber-200 bg-amber-50/60 text-amber-950",
                    },
                  ].map((m) => (
                    <div key={m.label} className={`rounded-lg border p-2.5 ${m.tone}`}>
                      <div className="text-[10px] font-semibold uppercase tracking-wide opacity-80">{m.label}</div>
                      <div className="text-sm font-bold font-mono mt-0.5">{m.val}</div>
                      <div className="text-[10px] opacity-80 mt-0.5">{m.sub}</div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-5 rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wide text-indigo-800">
                      Pre-Mix Action Verdict ({batchSizeG} g Batch · {preGelConcPct}% WBS Pre-Gel)
                    </div>
                    <div className="font-bold text-slate-900 leading-snug">
                      {blendViscEstimate.evaluation.trimPlan.headline}
                    </div>
                    <ul className="text-[11px] text-slate-700 space-y-0.5 list-disc pl-4">
                      {blendViscEstimate.notes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPreMixChecks((v) => !v)}
                    className="self-start inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800 hover:underline cursor-pointer"
                  >
                    {showPreMixChecks ? "Hide Checkpoints ▲" : `Inspect ${blendViscEstimate.evaluation.checks.length} Predicted Rheology Checkpoints ▼`}
                  </button>
                </div>
              </div>

              {showPreMixChecks && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                  {blendViscEstimate.evaluation.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className={`rounded-lg border p-2.5 text-[11px] ${
                        chk.status === "PASS"
                          ? "bg-emerald-50/50 border-emerald-200"
                          : chk.status === "WARN"
                          ? "bg-amber-50/60 border-amber-200"
                          : "bg-rose-50/60 border-rose-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                        <span>{chk.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            chk.status === "PASS"
                              ? "bg-emerald-600 text-white"
                              : chk.status === "WARN"
                              ? "bg-amber-600 text-white"
                              : "bg-rose-600 text-white"
                          }`}
                        >
                          {chk.status}
                        </span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-800 mt-1">
                        {chk.valueText} · Target: {chk.targetText}
                      </div>
                      <div className="text-slate-600 mt-1">{chk.message}</div>
                    </div>
                  ))}
                </div>
              )}

              {showAll12Matrix && all12MatrixRows.length > 0 && (
                <div className="border border-indigo-200 rounded-xl overflow-hidden bg-white mt-2">
                  <div className="px-3.5 py-2.5 bg-indigo-50 border-b border-indigo-200 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-indigo-950">
                        All 12 Pidifine Pastes — Joint Guardrails + Pre-Mix Viscosity Optimizer (Universal 40% Talc 2 µm Base)
                      </div>
                      <div className="text-[11px] text-indigo-800">
                        Compares each grade&apos;s baseline vs. its optimized 2 µm Extender Base + 8% WBS Pre-Gel recipe. Click &quot;Load Best&quot; to apply any row immediately.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAll12Matrix(false)}
                      className="text-[11px] font-semibold text-indigo-700 hover:underline cursor-pointer"
                    >
                      Close Table
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-100 text-slate-700 text-[10px] uppercase">
                        <tr>
                          <th className="py-2 px-2.5">Paste</th>
                          <th className="py-2 px-2.5">Baseline Issues</th>
                          <th className="py-2 px-2.5">Optimized Blend (2 µm Base + 8% PreGel)</th>
                          <th className="py-2 px-2.5">Pred. 25 °C Curve</th>
                          <th className="py-2 px-2.5">Opt. Guardrails + Visc</th>
                          <th className="py-2 px-2.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {all12MatrixRows.map(({ spec: p, currentRecBad, currentViscBad, opt }) => {
                          const totalOptPass = opt.recipeEval.passCount + opt.viscEstimate.evaluation.passCount;
                          const totalOptChecks = opt.recipeEval.checks.length + opt.viscEstimate.evaluation.checks.length;
                          const totalOptFail = opt.recipeEval.failCount + opt.viscEstimate.evaluation.failCount;
                          const totalOptWarn = opt.recipeEval.warnCount + opt.viscEstimate.evaluation.warnCount;
                          return (
                            <tr key={p.id} className={p.id === spec.id ? "bg-teal-50/50" : "hover:bg-slate-50"}>
                              <td className="py-2 px-2.5 font-bold text-slate-900 whitespace-nowrap">
                                <span
                                  className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 border border-black/20"
                                  style={{ backgroundColor: p.swatchHex }}
                                />
                                {p.pidifineCode} ({p.pigmentCode})
                              </td>
                              <td className="py-2 px-2.5 font-mono text-[10px] text-slate-600">
                                {currentRecBad + currentViscBad === 0 ? (
                                  <span className="text-emerald-700 font-semibold">0 issues</span>
                                ) : (
                                  <span className="text-amber-800">
                                    Rec {currentRecBad} · Visc {currentViscBad}
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-2.5 font-mono text-[10px] text-slate-800">
                                Paste {opt.blend.pasteWt}% · Base {opt.blend.extenderBaseWt}% · PEG +{opt.blend.extraPeg400}% ·{" "}
                                {coHumectantType === "PPG 725" ? "PPG" : "Gly"} +{opt.blend.extraCoHumectant}% · PreGel{" "}
                                {opt.blend.extraWbsPreGel ?? 0}%
                              </td>
                              <td className="py-2 px-2.5 font-mono text-[10px] text-slate-900 whitespace-nowrap">
                                {opt.viscEstimate.estimated25C.vis10.toLocaleString()} →{" "}
                                {opt.viscEstimate.estimated25C.vis100.toLocaleString()} ({opt.viscEstimate.estimated25C.estimatedRoomKu} KU ·{" "}
                                {opt.viscEstimate.estimated25C.shearRatio10to100}:1)
                              </td>
                              <td className="py-2 px-2.5 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    totalOptFail > 0
                                      ? "bg-rose-100 text-rose-800"
                                      : totalOptWarn > 0
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-emerald-100 text-emerald-800"
                                  }`}
                                >
                                  {totalOptPass}/{totalOptChecks} PASS ({totalOptWarn}W / {totalOptFail}F)
                                </span>
                              </td>
                              <td className="py-2 px-2.5 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedId(p.id);
                                    setExtenderBase({ ...EXTENDER_BASE_PRESETS[0] });
                                    setTalcGrade("2um");
                                    setBlend(opt.blend);
                                    setLastOptSummary(opt.summary);
                                  }}
                                  className="px-2.5 py-1 rounded bg-teal-600 hover:bg-teal-500 text-white text-[10px] font-bold cursor-pointer"
                                >
                                  Load Best
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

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
                `Stage A (Once in bulk): Make ${formatExtWt(extBatchTotalG)} of Master Extender Base (DM Water + PEG/PPG + Defoamer → hydrate Bentone WBS 5 min → neutralize DELTA-S 5225 + 25% NaOH until clear red-transparent pH 8.0–8.5 → disperse Talc 2 µm @ 1000 rpm, Hegman < 10 µm → Biocide).`,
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

        {/* BOTTOM FULL STORY GUIDE (Steps 1 to 6): First-Time Formulator Walkthrough — Zero Data Lost */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm sm:text-base font-bold">
                <Beaker className="w-5 h-5 text-teal-300" />
                Beginner&apos;s Step-by-Step Story Guide — From Raw Pidifine Paste to Finished POS Colorant
              </div>
              <span className="text-[11px] bg-teal-900/80 border border-teal-700 text-teal-200 px-2.5 py-0.5 rounded-full font-mono">
                6 Sequential Parts · Read Top to Bottom
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
              New to making waterborne POS colorants with Pidifine pastes? Follow these <strong>6 short chapters</strong>{" "}
              in order — from <strong>why one Master Talc drum exists</strong>, to <strong>raw material swaps</strong>, to{" "}
              <strong>testing your 40% drum on ViscoQC 300 &amp; Hegman</strong>, all the way to{" "}
              <strong>verifying your finished blended batch against Asian Paints &amp; Delta</strong>.
            </p>

            {/* Interactive Chapter Story Map */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1 text-[11px]">
              {[
                { href: "#story-step-1", step: "Step 1", label: "Why One Drum & What's Inside" },
                { href: "#story-step-2", step: "Step 2", label: "Pick 30/40/60% & Oxides" },
                { href: "#story-step-3", step: "Step 3", label: "Surfactants, Talc & MS 531" },
                { href: "#story-step-4", step: "Step 4", label: "40% Drum Viscosity (ViscoQC)" },
                { href: "#story-step-5", step: "Step 5", label: "40% Drum Grind (Hegman/COA)" },
                { href: "#story-step-6", step: "Step 6", label: "Final Blend: KU, AP & Delta" },
              ].map((ch) => (
                <a
                  key={ch.href}
                  href={ch.href}
                  className="bg-slate-900/70 hover:bg-teal-900/80 border border-slate-700 hover:border-teal-400 rounded-lg px-2.5 py-2 transition block"
                >
                  <span className="block font-mono text-[10px] font-bold text-teal-300 uppercase">{ch.step}</span>
                  <span className="block font-semibold text-white leading-snug mt-0.5">{ch.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-6 text-xs">
            {/* ==================== CHAPTER 1 ==================== */}
            <div id="story-step-1" className="scroll-mt-20 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-teal-50 border border-teal-200 rounded-lg px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-teal-700 text-white font-mono font-bold text-[10px]">
                    CHAPTER 1 OF 6
                  </span>
                  <span className="font-bold text-teal-950 text-sm">
                    The Starting Problem — Why We Make One Master Extender Drum First
                  </span>
                </div>
                <span className="text-[11px] text-teal-800">
                  Start here: understand what raw Pidifine paste already has and what is missing
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 bg-teal-50/60 border border-teal-200 rounded-xl p-4 space-y-2">
                  <div className="font-bold text-teal-950 text-sm">
                    1A. Why Make a Master Extender Base at All?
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
                      <strong>Pidifine sits at pH 6–8 &amp; wide factory viscosity (1–50 poise = 100–5,000 mPa·s on ViscoQC 300)</strong> → without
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
                    1B. What Is Concentrated Inside the Extender Base (and Why Each Ingredient Is There)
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
            </div>

            {/* ==================== CHAPTER 2 ==================== */}
            <div id="story-step-2" className="scroll-mt-20 space-y-3 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 rounded-lg px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-indigo-700 text-white font-mono font-bold text-[10px]">
                    CHAPTER 2 OF 6
                  </span>
                  <span className="font-bold text-indigo-950 text-sm">
                    Picking Your Drum Strength (30% vs. 40% vs. 60% Talc) &amp; Which Pigments Use It
                  </span>
                </div>
                <span className="text-[11px] text-indigo-800">
                  Next in the story: choose 40% Universal for all 10 organics/black, and skip Talc on heavy Iron Oxides
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-100 font-bold text-slate-900 border-b border-slate-200">
                  2A. Why 30% Talc vs. 40% Talc vs. 60% Talc? (Pick the Right Strength for Your Shop)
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
                          hydration, minimal heat, zero caking. Ideal for low/medium-dose organics (P 765 29%, P 731
                          22%, P 768 27%, P 748 36%, P 751 38%, P 705 42%).
                        </td>
                        <td className="py-2.5 px-3 text-amber-900">
                          <strong>Too dilute for high-paste grades:</strong> P 709 (66%) &amp; P 791 (72%) only leave
                          28–34% room — 33–40% base won&apos;t fit!
                        </td>
                      </tr>
                      <tr className="bg-teal-50/50">
                        <td className="py-2.5 px-3 font-bold text-teal-950">
                          Universal 40% Talc Base
                          <span className="block text-[10px] font-semibold text-teal-700">(Recommended Hero Drum)</span>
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
                          <strong>Thick paste</strong> — needs strong high-speed disperser (HSD), and almost all PEG 400
                          + PPG 725 must be added separately.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-4 space-y-1.5">
                  <div className="font-bold text-emerald-950 text-sm">
                    2B. Organics &amp; Black (10 Grades) — ALWAYS Use Talc Extender Base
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
                    2C. Inorganic Iron Oxides (P 721 &amp; P 701) — Skip Talc (0% Base)!
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    <strong>P 721 (PR101 Red Oxide) &amp; P 701 (PY42 Yellow Oxide):</strong> Already sit at{" "}
                    <strong>48–56% heavy mineral solids</strong>! Adding 10% Talc pushes solids above 58–62%, drying out
                    POS tips and overloading pumps (&gt; 120 KU). That&apos;s why Valspar cuts Talc to <strong>0%</strong>{" "}
                    on oxides — use <strong>0% Talc Base + 0.6% Bentone WBS pre-gel + PEG 400/PPG 725</strong> (or cap
                    the Universal Base at ≤ 5%). For 1–5% low-tint pastes, see{" "}
                    <Link href="/pidifine-1pct" className="underline font-semibold text-amber-950">
                      Pidifine 1% Pigment Paste
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>

            {/* ==================== CHAPTER 3 ==================== */}
            <div id="story-step-3" className="scroll-mt-20 space-y-4 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-50 border border-sky-200 rounded-lg px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-sky-700 text-white font-mono font-bold text-[10px]">
                    CHAPTER 3 OF 6
                  </span>
                  <span className="font-bold text-sky-950 text-sm">
                    Checking Commercial Benchmarks &amp; Raw-Material Options Before Milling
                  </span>
                </div>
                <span className="text-[11px] text-sky-800">
                  See Sudarshan&apos;s Colanyl® MS 531 factory spec, alternative surfactants, Kaolin/BaSO₄, and Pidilite/Harmony TDS
                </span>
              </div>

              {/* 3A. Colanyl Extender MS 531 (Sudarshan) */}
              <div className="border border-teal-200 bg-teal-50/35 rounded-xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-teal-950 text-sm">
                    3A. Commercial Factory Benchmark: Colanyl® Extender MS 531 (Sudarshan)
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
                    <span className="block font-sans text-[9px] text-slate-500">Viscosity (ViscoQC 300)</span>
                    <strong>1.0–2.0 Pa·s (= 1,000–2,000 mPa·s)</strong>
                  </div>
                  <div className="bg-white border border-teal-200 rounded px-2.5 py-1.5">
                    <span className="block font-sans text-[9px] text-slate-500">Density / pH</span>
                    <strong>1.68 · pH ~9.5</strong>
                  </div>
                </div>
                <div className="text-[11px] text-teal-950 bg-white border border-teal-200 rounded px-3 py-1.5">
                  <strong>Target Benchmark Clue:</strong> Notice that Sudarshan&apos;s commercial 60% Extender holds{" "}
                  <strong>pH ~9.5</strong> (matching our Talc 2 µm slurry pH 9.36 + NaOH-neutralized DELTA-S) and{" "}
                  <strong>1.0–2.0 Pa·s (1,000–2,000 mPa·s)</strong> smooth dispenser-ready viscosity with{" "}
                  <strong>Polyglycol</strong> (~18% non-volatile polyglycol + dispersant). Keep that{" "}
                  <strong>1,000–2,000 mPa·s</strong> number in mind when we reach Chapter 4!
                </div>
              </div>

              {/* 3B & 3C. Patent Surfactants & Alternative Extenders */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="border border-indigo-200 bg-indigo-50/35 rounded-xl p-4 space-y-2">
                  <div className="font-bold text-indigo-950 text-sm">
                    3B. Do We Have to Use Only DELTA-S 5225? (Patent &amp; Commercial Surfactants)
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
                      surfactant on Talc). Simple, neutral pH, no NaOH step! <em>(Valspar specifically replaced VOC Lutensol XP-50 with Rhodasurf BC-630.)</em>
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
                    3C. Can We Use Another Extender Instead of Talc 2 µm?
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    Yes — Talc is just an inert mineral extender, so other fine extenders (<strong>≤ 5 µm</strong> per
                    Glidden US 5,340,394) can be used, with clear trade-offs:
                  </p>
                  <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                    <li>
                      <strong>Talc 2 µm (FDTALP30009, SG 2.76 — Best Overall):</strong> Platy slip protects POS pump seals,
                      low water demand, pH 9.36 slurry matches DELTA-S, proven 24+ h Sand Trail &amp; Blocking ≥ 4 in
                      Valspar. <em>(Prefer 2 µm over coarse 2050 N D97 22.1 µm whenever available.)</em>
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

              {/* 3D. Pidilite & Harmony Dispersing & Wetting Agents */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    3D. Can We Use Pidilite &amp; Harmony Dispersing / Wetting Agents in Our Talc Extender Base?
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

            {/* ==================== CHAPTER 4 ==================== */}
            <div id="story-step-4" className="scroll-mt-20 space-y-3 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white font-mono font-bold text-[10px]">
                    CHAPTER 4 OF 6
                  </span>
                  <span className="font-bold text-emerald-950 text-sm">
                    QC Test #1 on Your 40% Drum — Lab Viscosity on Anton Paar ViscoQC 300
                  </span>
                </div>
                <span className="text-[11px] text-emerald-800">
                  Now you mixed the 40% Talc drum! Here is how your 2 µm &amp; 5 µm scans proved we hit Colanyl® MS 531
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm">
                    4A. Measured Lab Viscosity &amp; Rheology Curve — Universal 40% Talc Base (Anton Paar ViscoQC 300)
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                    <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded">
                      Spindle: RH4 (SMC 20.000 · SCF 1.000)
                    </span>
                    <span className="bg-teal-800 border border-teal-700 px-2 py-0.5 rounded">
                      Speed Scan: 10 → 100 rpm @ 30 °C
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {/* Summary KPI Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-[11px]">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">2 µm @ 10 → 100 rpm (83 MCB 7.0)</span>
                      <strong className="text-sm text-emerald-950">4,560 → 1,074 mPa·s</strong>
                      <span className="block text-[10px] text-emerald-800">Torque: 22.8% → 53.7%</span>
                    </div>
                    <div className="bg-teal-50/70 border border-teal-200 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">5 µm @ 10 → 100 rpm (84 MCB 7.1)</span>
                      <strong className="text-sm text-teal-950">3,640 → 891.6 mPa·s</strong>
                      <span className="block text-[10px] text-slate-600">Torque: 18.2% → 44.6%</span>
                    </div>
                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">Shear-Thinning Ratio (10 / 100)</span>
                      <strong className="text-sm text-indigo-950">4.25 : 1 (2µm) · 4.08 : 1 (5µm)</strong>
                      <span className="block text-[10px] font-sans text-indigo-800">2 µm holds tips 25% better</span>
                    </div>
                    <div className="bg-sky-50 border border-sky-200 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">Particle Size Boost (2 µm / 5 µm)</span>
                      <strong className="text-sm text-sky-950">+20% to +25% Higher</strong>
                      <span className="block text-[10px] font-sans text-sky-800">Same 1.6% Bentone WBS</span>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-300 rounded-lg px-3 py-2">
                      <span className="block font-sans text-[10px] text-slate-500">Colanyl® MS 531 (1,000–2,000)</span>
                      <strong className="text-sm text-emerald-900">1,074–1,765 mPa·s</strong>
                      <span className="block text-[10px] font-sans text-emerald-800">2 µm stays inside 1,000–2,000!</span>
                    </div>
                  </div>

                  {/* Measured Data Table + Method Photo Links */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    <div className="lg:col-span-7 border border-slate-200 rounded-xl overflow-hidden">
                      <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-900">
                          40% Talc + 1.6% WBS Side-by-Side: 2 µm (&quot;83 MCB 7.0&quot;) vs. 5 µm (&quot;84 MCB 7.1&quot;)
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
                          <a
                            href={encodeURI("/PDFs/viscosity results/asian_paints_deep_blue_25.5C.jpg")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-800 font-bold hover:underline inline-flex items-center gap-0.5"
                          >
                            Asian Paints Scan <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                              <th className="py-1.5 px-3">Speed (rpm)</th>
                              <th className="py-1.5 px-2 text-right text-emerald-900">2 µm (mPa·s)</th>
                              <th className="py-1.5 px-2 text-right">2 µm Tq%</th>
                              <th className="py-1.5 px-2 text-right text-teal-900">5 µm (mPa·s)</th>
                              <th className="py-1.5 px-2 text-right">5 µm Tq%</th>
                              <th className="py-1.5 px-2 text-right">2µm vs 5µm</th>
                              <th className="py-1.5 px-3">Flow Zone</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                            {[
                              ["10.0", "4,560", "22.8%", "3,640", "18.2%", "+25.3%", "At-rest / Anti-settling & No Drip"],
                              ["20.0", "2,780", "27.8%", "2,280", "22.8%", "+21.9%", "Slow recovery / Tip hold"],
                              ["30.0", "2,106", "31.6%", "1,753", "26.3%", "+20.1%", "Transition into MS 531 band"],
                              ["40.0", "1,765", "35.3%", "1,465", "29.3%", "+20.5%", "Both in MS 531 band (1–2 Pa·s)"],
                              ["50.0", "1,544", "38.6%", "1,284", "32.1%", "+20.2%", "Mid-shear · Both in MS 531 band"],
                              ["60", "1,397", "41.9%", "1,160", "34.8%", "+20.4%", "Mid-shear · Both in MS 531 band"],
                              ["70", "1,283", "44.9%", "1,068", "37.4%", "+20.1%", "Pump fill · Both in MS 531 band"],
                              ["80", "1,200", "48.0%", "997.1", "39.9%", "+20.3%", "Pump stroke (2µm in MS 531 band)"],
                              ["90", "1,131", "50.9%", "933.5", "42.0%", "+21.2%", "Fast nozzle flow"],
                              ["100", "1,074", "53.7%", "891.6", "44.6%", "+20.5%", "High-shear dispense (1–2× vs H₂O)"],
                            ].map(([rpm, vis2, tq2, vis5, tq5, diff, zone]) => (
                              <tr key={rpm} className="hover:bg-slate-50">
                                <td className="py-1 px-3 font-semibold text-slate-900">{rpm}</td>
                                <td className="py-1 px-2 text-right font-bold text-emerald-900">{vis2}</td>
                                <td className="py-1 px-2 text-right text-slate-600">{tq2}</td>
                                <td className="py-1 px-2 text-right font-bold text-teal-800">{vis5}</td>
                                <td className="py-1 px-2 text-right text-slate-600">{tq5}</td>
                                <td className="py-1 px-2 text-right font-semibold text-indigo-800">{diff}</td>
                                <td className="py-1 px-3 font-sans text-[11px] text-slate-600">{zone}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Formulation Clues Derived From ViscoQC 300 Data */}
                    <div className="lg:col-span-5 bg-teal-50/50 border border-teal-200 rounded-xl p-4 space-y-2.5 text-xs">
                      <div className="font-bold text-teal-950 text-sm">
                        Why Both 2 µm &amp; 5 µm Curves Give Us Gold Formulation Clues
                      </div>
                      <ul className="space-y-2 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                        <li>
                          <strong>Uniform +20% Viscosity Shift (Even Better at Rest +25.3%):</strong> Switching from 5 µm
                          to 2 µm Talc at the exact same 1.6% Bentone WBS adds only <strong>~20% viscosity at 30–100 rpm</strong>{" "}
                          (<strong>1,074</strong> vs <strong>891.6 mPa·s</strong>), yet boosts idle suspension at 10 rpm by{" "}
                          <strong>+25.3%</strong> (<strong>4,560</strong> vs <strong>3,640 mPa·s</strong>)!
                        </li>
                        <li>
                          <strong>2 µm Hits Colanyl® MS 531 (1,000–2,000 mPa·s) Even Closer Than 5 µm:</strong> Sudarshan&apos;s
                          ready-made factory extender runs at <strong>1,000–2,000 mPa·s</strong> (1.0–2.0 Pa·s). At 100
                          rpm, your <strong>2 µm batch reads 1,074 mPa·s</strong> (staying cleanly inside 1,000–2,000 across
                          40–100 rpm!), whereas <strong>5 µm (891.6 mPa·s)</strong> drops slightly below 1,000 at 80–100
                          rpm.
                        </li>
                        <li>
                          <strong>Thicker Pour ≠ &quot;Hard&quot; or &quot;Rough&quot;:</strong> 2 µm at 1,074 mPa·s is still a
                          smooth, pourable syrup — <em>only ~20% thicker in flow</em> than 5 µm because finer particles
                          have more surface area holding water — while the powder itself is <strong>much silkier</strong>{" "}
                          (D97 9.6 µm vs. 22.1 µm for 2050 N), protecting tiny POS valves from wear and clogging!
                        </li>
                        <li>
                          <strong>Optional Bentone WBS Trim (1.6% → ~1.4%):</strong> 1.6% WBS is already spot-on for 2 µm
                          Talc in the 40% Universal Base. Only drop WBS to <strong>~1.35–1.40%</strong> if mixing with an
                          extra-thick Pidifine paste and you want 2 µm to flow as runnily as 5 µm (891.6 mPa·s).
                        </li>
                        <li>
                          <strong>Headroom for Finished Pidifine Blends:</strong> When 20–32.5% of this 2 µm Extender Base
                          is blended into Pidifine paste + extra PEG 400 + Free DM Water, final batch viscosity drops into
                          the 60–90 KU POS sweet spot while staying safely below 120 KU under 20 °C.
                        </li>
                        <li>
                          <strong>Clean ViscoQC Torque Window:</strong> Both scans sit squarely inside RH4&apos;s 15–85%
                          accuracy band (<strong>22.8–53.7%</strong> for 2 µm; <strong>18.2–44.6%</strong> for 5 µm).
                          Note: Density was left at 1.0000 g/cm³ on the meter (mPa·s is exact; enter ~1.43 g/cm³ if
                          tracking mm²/s).
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Plain-Language + Technical 1,000–2,000 Goldilocks Comparison */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
                    {/* Plain Simple Guide */}
                    <div className="lg:col-span-6 border border-emerald-200 bg-emerald-50/40 rounded-xl p-4 space-y-2.5 text-xs">
                      <div className="font-bold text-emerald-950 text-sm">
                        Plain-Language Guide — How This 40% Extender Drum Works (No Jargon!)
                      </div>
                      <ul className="space-y-2 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                        <li>
                          <strong>1. First, the Units Match 1-for-1:</strong> Sudarshan&apos;s Colanyl® MS 531 PDF prints{" "}
                          <strong>1.0–2.0 Pa·s</strong>. Since 1 Pa·s = 1,000 mPa·s, that commercial factory target on
                          your Anton Paar meter is literally <strong>1,000 – 2,000 mPa·s</strong>!
                        </li>
                        <li>
                          <strong>2. The &quot;Ketchup at Rest, Syrup When Pumped&quot; Behavior:</strong> Sitting still (10
                          rpm), your 2 µm base stays thick (<strong>4,560</strong>) so heavy Talc never sinks and the nozzle
                          never drips. When your machine pump pushes it (100 rpm), it instantly thins over 4× down to{" "}
                          <strong>1,074</strong> — smooth as syrup!
                        </li>
                        <li>
                          <strong>3. Why 1,000 – 2,000 Is the &quot;Goldilocks Zone&quot;:</strong> Below{" "}
                          <strong>1,000</strong> when pumping, the extender gets too watery and risks settling in bulk
                          drums or dripping after blending with thin Pidifine pastes; above <strong>2,000</strong>, it
                          gets too heavy to pump or stir cleanly.
                        </li>
                        <li>
                          <strong>4. Plain Winner — 2 µm (1,074) Over 5 µm (891.6):</strong> Your <strong>2 µm</strong>{" "}
                          base stays inside <strong>1,000–2,000</strong> at every pumping speed (1,765 → 1,074) AND uses
                          silky-fine powder (D97 9.6 µm vs 22.1 µm) so tinting valves never scratch or clog. Only trim WBS
                          (1.6% → 1.4%) if mixing with an extra-thick Pidifine paste.
                        </li>
                      </ul>
                    </div>

                    {/* Technical 1,000–2,000 Comparison Matrix */}
                    <div className="lg:col-span-6 border border-slate-200 rounded-xl overflow-hidden bg-white">
                      <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-900">
                        Technical Benchmark Check vs. Colanyl® MS 531 (1,000–2,000 mPa·s)
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px]">
                          <thead>
                            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                              <th className="py-1.5 px-3">Pump Speed</th>
                              <th className="py-1.5 px-2">Colanyl Target</th>
                              <th className="py-1.5 px-2 text-emerald-950">2 µm (83 MCB 7.0)</th>
                              <th className="py-1.5 px-3 text-teal-900">5 µm (84 MCB 7.1)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono">
                            {[
                              ["30 rpm", "1,000 – 2,000", "2,106 (just entering)", "1,753 · ✅ Inside", "text-emerald-900"],
                              ["40 rpm", "1,000 – 2,000", "1,765 · ✅ Inside", "1,465 · ✅ Inside", "text-emerald-900"],
                              ["50 rpm", "1,000 – 2,000", "1,544 · ✅ Inside", "1,284 · ✅ Inside", "text-emerald-900"],
                              ["60 rpm", "1,000 – 2,000", "1,397 · ✅ Inside", "1,160 · ✅ Inside", "text-emerald-900"],
                              ["70 rpm", "1,000 – 2,000", "1,283 · ✅ Inside", "1,068 · ✅ Inside", "text-emerald-900"],
                              ["80 rpm", "1,000 – 2,000", "1,200 · ✅ Inside", "997.1 · ⚠️ < 1,000", "text-amber-800"],
                              ["90 rpm", "1,000 – 2,000", "1,131 · ✅ Inside", "933.5 · ⚠️ < 1,000", "text-amber-800"],
                              ["100 rpm", "1,000 – 2,000", "1,074 · ✅ Still Inside!", "891.6 · ⚠️ < 1,000", "text-amber-800"],
                            ].map(([rpm, target, v2, v5, v5Cls]) => (
                              <tr key={rpm} className="hover:bg-slate-50">
                                <td className="py-1 px-3 font-semibold text-slate-900">{rpm}</td>
                                <td className="py-1 px-2 text-slate-500">{target}</td>
                                <td className="py-1 px-2 font-bold text-emerald-900">{v2}</td>
                                <td className={`py-1 px-3 font-semibold ${v5Cls}`}>{v5}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="px-3.5 py-2 bg-emerald-50/70 border-t border-emerald-200 text-[11px] text-emerald-950">
                        <strong>Bottom Line:</strong> Your 40% Talc 2 µm + 1.6% Bentone WBS base stays 100% inside
                        1,000–2,000 mPa·s from 40–100 rpm — sitting right on top of Sudarshan&apos;s commercial factory
                        target!
                      </div>
                    </div>
                  </div>

                  {/* 4A-2: Raw Pidifine 12-Grade ViscoQC 300 Lookup vs. 40% Base */}
                  <div className="border border-indigo-200 rounded-xl overflow-hidden bg-white">
                    <div className="px-3.5 py-2 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold">
                        4A-2. Raw Pidifine Pastes (All 12 Grades in ViscoQC 300 Units) vs. Your 40% Base — Quick Mix-and-Match Reference
                      </span>
                      <span className="font-mono text-[10px] text-indigo-200">
                        Your 40% 2 µm Drum = 4,560 → 1,074 mPa·s (RH4) · Blend Target = ~1,200–3,500 → ~350–950 mPa·s
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[900px] text-[11px]">
                        <thead>
                          <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                            <th className="py-1.5 px-3">Pidifine Paste</th>
                            <th className="py-1.5 px-2.5">SDS Original @ 30 °C</th>
                            <th className="py-1.5 px-2.5 text-indigo-950">Raw Paste on ViscoQC 300</th>
                            <th className="py-1.5 px-2.5 text-teal-900">Mix w/ 40% Base</th>
                            <th className="py-1.5 px-3 text-emerald-950">Finished POS ViscoQC 300 Target (24 h)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {[
                            ["P 721 (PR101)", "Est. 100–110 KU", "~900–1,450 @ ~200 rpm (~3.5k–4.8k → 1k–1.45k · RH4)", "76% P721 + 0% Base", "RH4: ~2,000–4,000 (10) → ~500–950 mPa·s (100)"],
                            ["P 701 (PY42)", "100–110 KU (SDS)", "~900–1,450 @ ~200 rpm (~3.5k–4.8k → 1k–1.45k · RH4)", "84% P701 + 0% Base", "RH4: ~2,000–4,000 (10) → ~500–950 mPa·s (100)"],
                            ["P 709 (PY74)", "Est. 1–30 poise", "100–3,000 mPa·s (RH3/RH4)", "66% P709 + 25% Base", "RH4: ~1,500–3,200 (10) → ~450–850 mPa·s (100)"],
                            ["P 755 (PY154)", "Est. 1–30 poise", "100–3,000 mPa·s (RH3/RH4)", "56% P755 + 25% Base", "RH4: ~1,500–3,200 (10) → ~450–850 mPa·s (100)"],
                            ["P 783 (PY83)", "Est. 1–30 poise", "100–3,000 mPa·s (RH3/RH4)", "48% P783 + 27.5% Base", "RH4: ~1,500–3,200 (10) → ~450–850 mPa·s (100)"],
                            ["P 705 (PR254)", "Est. 1–30 poise", "100–3,000 mPa·s (RH3/RH4)", "42% P705 + 25% Base", "RH3: ~1,200–2,800 (10) → ~350–750 mPa·s (100)"],
                            ["P 748 (PR112)", "Est. 1–30 poise", "100–3,000 mPa·s (RH3/RH4)", "36% P748 + 27.5% Base", "RH3: ~1,200–2,800 (10) → ~350–750 mPa·s (100)"],
                            ["P 751 (PR8)", "1–30 poise (SDS)", "100–3,000 mPa·s (RH3/RH4)", "38% P751 + 27.5% Base", "RH3: ~1,200–2,800 (10) → ~350–750 mPa·s (100)"],
                            ["P 765 (PB15:3)", "1–50 poise (SDS)", "100–5,000 mPa·s (RH3/RH4)", "29% P765 + 30% Base", "RH3: ~1,200–3,480 (10) → ~350–914 mPa·s (100)"],
                            ["P 731 (PG7)", "1–30 poise (SDS)", "100–3,000 mPa·s (RH3/RH4)", "22% P731 + 30% Base", "RH3: ~1,200–2,800 (10) → ~350–750 mPa·s (100)"],
                            ["P 768 (PBk7)", "1–50 poise (SDS)", "100–5,000 mPa·s (RH3/RH4)", "27% P768 + 32.5% Base", "RH3/4: ~1,400–3,200 (10) → ~400–850 mPa·s (100)"],
                            ["P 791 (PV23)", "Est. 1–30 poise", "100–3,000 mPa·s (RH3/RH4)", "72% P791 + 20% Base", "RH3: ~1,200–2,800 (10) → ~350–750 mPa·s (100)"],
                          ].map(([g, s, r, m, f]) => (
                            <tr key={g} className="hover:bg-slate-50">
                              <td className="py-1 px-3 font-bold text-slate-900">{g}</td>
                              <td className="py-1 px-2.5 font-mono text-slate-600">{s}</td>
                              <td className="py-1 px-2.5 font-mono font-semibold text-indigo-900">{r}</td>
                              <td className="py-1 px-2.5 font-mono font-bold text-teal-900">{m}</td>
                              <td className="py-1 px-3 font-mono font-semibold text-emerald-900">{f}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================== CHAPTER 5 ==================== */}
            <div id="story-step-5" className="scroll-mt-20 space-y-3 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-700 text-white font-mono font-bold text-[10px]">
                    CHAPTER 5 OF 6
                  </span>
                  <span className="font-bold text-amber-950 text-sm">
                    QC Test #2 on Your 40% Drum — Hegman Grind &amp; Talc COA Check (Zero Bead Milling!)
                  </span>
                </div>
                <span className="text-[11px] text-amber-900">
                  Drum viscosity passed—next draw it on the 0–100 µm Hegman gauge to confirm 0 remaining clumps
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm">
                    5A. Lab Hegman Grind Verification — 40% Talc 5 µm (2050 N) Proof &amp; 2 µm Judgment Rule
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
                            <strong>0 coarse grit</strong> from 100 µm down to ~30 µm (0–5.6 Hegman). First faint hairlines
                            start at <strong>~25–30 µm</strong> (6.0–5.6 Hegman), clear continuous streaks begin at{" "}
                            <strong>~20–22 µm</strong> (~6.2–6.4 Hegman, matching 2050 N COA{" "}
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
                        Why This 5 µm Hegman Proof Is Even Better News Than Expected
                      </div>
                      <ul className="space-y-1.5 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                        <li>
                          <strong>Zero Bead Mill Needed — Even 5 µm Passes Hueck Coat (≥ 6 Hegman):</strong> Both duplicate
                          lanes show zero agglomerates above 25 µm (0–6 Hegman), proving 15 min HSD + NaOH-neutralized
                          DELTA-S 5225 wets and separates Talc completely without bead milling!
                        </li>
                        <li>
                          <strong>Matches 2050 N COA Down to the Micron:</strong> You cannot grind solid Talc crystals
                          smaller than their milled D97 (22.132 µm). First streaks at ~20–22 µm prove zero remaining
                          agglomerates — you reached the true crystal limit of 2050 N!
                        </li>
                        <li>
                          <strong>Why 2 µm Remains Preferred for POS Dispensers:</strong> Even though 5 µm disperses
                          cleanly to ~6.0–6.4 Hegman, <strong>2 µm (D97 9.631 µm)</strong> cuts top-size crystal grit in
                          half, giving smoother glossy white paint films and zero piston-seal wear over years of
                          dispensing.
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
                              <th className="py-1.5 px-2.5 font-semibold">Impact on 40% Paste</th>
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
                              <td className="py-1.5 px-2.5">Same alkaline pH; cleaner white</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="lg:col-span-6 border border-emerald-200 bg-emerald-50/35 rounded-xl p-3.5 space-y-2">
                      <div className="font-bold text-emerald-950 text-xs">
                        How to Judge Your 40% Talc 2 µm Hegman Reading (Pass / Hold / Fail Lab Rule)
                      </div>
                      <div className="space-y-1.5 text-[11px] leading-relaxed">
                        <div className="bg-white/80 border border-emerald-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                          <strong className="text-emerald-800">PASS — ≥ 7.0 Hegman (≤ 12.5 µm · 100 → 15 µm clean):</strong>{" "}
                          Full de-agglomeration down to true crystal <strong>D97 (9.631 µm)</strong>, matching 2050 N&apos;s
                          1.0× dispersion efficiency. Ready for blending with Pidifine paste!
                        </div>
                        <div className="bg-white/80 border border-amber-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                          <strong className="text-amber-800">HOLD — 6.4 – 6.8 Hegman (15 – 20 µm):</strong> Do{" "}
                          <strong>NOT</strong> pass 2 µm using 2050 N&apos;s 6.2 Hegman bar! On 2 µm, streaks above 15 µm
                          are still ~2× D97 undispersed clumps → run <strong>5–10 min more HSD</strong> and confirm
                          NaOH + DELTA-S 5225 turned clear red-transparent.
                        </div>
                        <div className="bg-white/80 border border-rose-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                          <strong className="text-rose-800">FAIL — ≤ 6.0 Hegman (≥ 25 µm):</strong> Poor wetting from
                          2 µm&apos;s <strong>+11.8% higher Oil Absorption (47.20 vs 42.20 g/100g)</strong> → dose{" "}
                          <strong>+0.5% NaOH-neutralized DELTA-S 5225</strong> and re-disperse.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================== CHAPTER 6 ==================== */}
            <div id="story-step-6" className="scroll-mt-20 space-y-3 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-900 text-white rounded-lg px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-400 text-slate-950 font-mono font-bold text-[10px]">
                    CHAPTER 6 OF 6 · FINAL STEP
                  </span>
                  <span className="font-bold text-sm">
                    Blend With Pidifine Paste, Wait 24 h &amp; Verify Finished Colorant Readings
                  </span>
                </div>
                <span className="text-[11px] text-emerald-200">
                  Final sign-off on Stormer KU, ViscoQC 300 (RH3 vs RH4), Asian Paints Deep Blue &amp; Delta Data Bank
                </span>
              </div>

              <FinalBatchViscosityPanel variant="extender40" sectionNumber="Step 6" />
            </div>

            {/* Final Laminated Shop-Floor Summary */}
            <div className="bg-slate-900 text-slate-100 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div>
                <strong className="text-teal-300">Quick Shop-Floor Cheat Sheet (End of Story):</strong>{" "}
                <strong>30% Talc Base</strong> = easiest pouring/pumping for PB15:3, PG7, PBk7, PR112, PR8, PR254 ·{" "}
                <strong>40% Talc Base</strong> = ONE drum for all 10 organics + black (incl. PY74 &amp; PV23; test ViscoQC RH4 4,560→1,074 mPa·s &amp; Hegman ≥ 7.0) ·{" "}
                <strong>60% Talc Base</strong> = ColourFal-style concentrate ·{" "}
                <strong>Oxides (P 721 / P 701)</strong> = 0% Talc (WBS pre-gel only) ·{" "}
                <strong>After Blending + 24 h Wait</strong> = Verify 70–85 KU (60–90 KU), Cold ≤ 120 KU, Hot ≥ 60 KU.
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
