"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  DifficultyCategory,
  PIGMENTS,
  PigmentSpec,
  RecipeWeights,
} from "@/lib/colorantsData";
import { evaluateRecipe } from "@/lib/evaluateRecipe";
import { FULL_REF_FORMULAS } from "@/lib/fullReferenceFormulas";
import RefFormulaCard from "./RefFormulaCard";
import RulebookTab from "./RulebookTab";
import QcTrialLogTab, { SavedBatch } from "./QcTrialLogTab";
import AppNavbar from "./AppNavbar";
import RawGrindDefoamerGuideCard from "./RawGrindDefoamerGuideCard";
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  IndianRupee,
  Info,
  Printer,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Thermometer,
  XCircle,
} from "lucide-react";

type TabId = "studio" | "rulebook" | "qc";

const CATEGORY_META: Record<
  DifficultyCategory,
  { label: string; badge: string }
> = {
  EASY: {
    label: "A. EASY — Inorganic Oxides",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  MEDIUM: {
    label: "B. MEDIUM — Yellows & DPP Red",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
  },
  HARD: {
    label: "C. HARD — High-Tinting",
    badge: "bg-rose-100 text-rose-800 border-rose-200",
  },
  EXTRA: {
    label: "D. EXTRA PIGMENTS (From Docs)",
    badge: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
};

export default function FormulatorApp() {
  const [activeTab, setActiveTab] = useState<TabId>("studio");
  const [selectedId, setSelectedId] = useState<string>(PIGMENTS[0].id);
  const [recipe, setRecipe] = useState<RecipeWeights>({ ...PIGMENTS[0].recommended });
  const [batchSizeG, setBatchSizeG] = useState<number>(100);
  const [talcGrade, setTalcGrade] = useState<"2um" | "2050n">("2um");
  const [coHumectantType, setCoHumectantType] = useState<"PPG 725" | "Glycerol">("PPG 725");
  const [paintSystem, setPaintSystem] = useState<"water" | "universal">("water");
  const [usePreGel, setUsePreGel] = useState<boolean>(false);
  const [showCost, setShowCost] = useState<boolean>(false);
  const [costsPerKg, setCostsPerKg] = useState<Record<string, number>>({
    pigment: 600,
    talc: 40,
    kaolin: 35,
    bentoneWbs: 280,
    hec: 650,
    deltaS5225: 380,
    naoh25: 40,
    peg400: 140,
    coHumectant: 220,
    defoamer: 300,
    biocide: 450,
    water: 2,
  });
  const [saveToast, setSaveToast] = useState(false);

  const [qcStates, setQcStates] = useState<
    Record<string, { status: "PENDING" | "PASS" | "FAIL"; note: string }>
  >({});
  const [batches, setBatches] = useState<SavedBatch[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Load saved QC & trial log from localStorage + URL tab param
  useEffect(() => {
    try {
      const savedQc = localStorage.getItem("kc_pos_qc_v1");
      const savedBatches = localStorage.getItem("kc_pos_batches_v1");
      if (savedQc) setQcStates(JSON.parse(savedQc));
      if (savedBatches) setBatches(JSON.parse(savedBatches));
      const params = new URLSearchParams(window.location.search);
      const t = params.get("tab");
      if (t === "rulebook" || t === "qc" || t === "studio") {
        setActiveTab(t);
      }
      const pParam = params.get("pigment");
      if (pParam) {
        const found = PIGMENTS.find(
          (p) => p.id.toLowerCase() === pParam.toLowerCase() || p.code.toLowerCase() === pParam.toLowerCase()
        );
        if (found) {
          setSelectedId(found.id);
          setRecipe({ ...found.recommended });
        }
      }
      const pendingRaw = sessionStorage.getItem("kc_pending_studio_recipe_v1");
      if (pendingRaw) {
        sessionStorage.removeItem("kc_pending_studio_recipe_v1");
        const pending = JSON.parse(pendingRaw) as {
          pigmentId?: string;
          recipe?: RecipeWeights;
          coHumectantType?: "PPG 725" | "Glycerol";
        };
        if (pending.pigmentId) {
          const found = PIGMENTS.find((p) => p.id === pending.pigmentId);
          if (found) setSelectedId(found.id);
        }
        if (pending.recipe) setRecipe(pending.recipe);
        if (pending.coHumectantType) setCoHumectantType(pending.coHumectantType);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("kc_pos_qc_v1", JSON.stringify(qcStates));
      localStorage.setItem("kc_pos_batches_v1", JSON.stringify(batches));
    } catch {
      // ignore storage errors
    }
  }, [qcStates, batches, hydrated]);

  const pigment: PigmentSpec = useMemo(
    () => PIGMENTS.find((p) => p.id === selectedId) || PIGMENTS[0],
    [selectedId]
  );

  useEffect(() => {
    if (activeTab === "rulebook") {
      document.title = "Rulebook & COAs";
    } else if (activeTab === "qc") {
      document.title = "Lab QC & Log";
    } else {
      document.title = `Studio · ${pigment.code}`;
    }
  }, [activeTab, pigment.code]);

  const evaluation = useMemo(
    () => evaluateRecipe(pigment, recipe, talcGrade, coHumectantType, paintSystem),
    [pigment, recipe, talcGrade, coHumectantType, paintSystem]
  );

  const selectPigment = (p: PigmentSpec) => {
    setSelectedId(p.id);
    setRecipe({ ...p.recommended });
  };

  const updateField = (key: keyof RecipeWeights, val: string) => {
    const parsed = parseFloat(val);
    setRecipe((prev) => ({
      ...prev,
      [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
    }));
  };

  const autoNaoh = () => {
    setRecipe((prev) => ({
      ...prev,
      naoh25: Number((prev.deltaS5225 * 0.15).toFixed(2)),
    }));
  };

  const autoDsAndNaoh = () => {
    const isExtPaste = pigment.id === "EXT_TALC60" || pigment.recommended.pigment === 0;
    const baseRatio = isExtPaste
      ? (pigment.recommended.talc > 0
          ? pigment.recommended.deltaS5225 / pigment.recommended.talc
          : 0.06)
      : pigment.recommended.pigment > 0
      ? pigment.recommended.deltaS5225 / pigment.recommended.pigment
      : 0.1;
    setRecipe((prev) => {
      const basis = prev.pigment > 0 ? prev.pigment : prev.talc + prev.kaolin;
      const nextDs = Number((basis * baseRatio).toFixed(2));
      return {
        ...prev,
        deltaS5225: nextDs,
        naoh25: Number((nextDs * 0.15).toFixed(2)),
      };
    });
  };

  const grams = (pct: number) => ((pct / 100) * batchSizeG).toFixed(batchSizeG >= 1000 ? 1 : 2);

  // 8% Bentone WBS Pre-Gel math: 8 g WBS + 92 g water = 100 g pre-gel
  const preGelPct = recipe.bentoneWbs / 0.08;
  const preGelWaterPct = preGelPct - recipe.bentoneWbs;
  const freeWaterPct = Number((evaluation.waterPct - (usePreGel ? preGelWaterPct : 0)).toFixed(2));

  const totalCostPerKg = useMemo(() => {
    return (
      (recipe.pigment * (costsPerKg.pigment || 0) +
        recipe.talc * (costsPerKg.talc || 0) +
        recipe.kaolin * (costsPerKg.kaolin || 0) +
        recipe.bentoneWbs * (costsPerKg.bentoneWbs || 0) +
        recipe.hec * (costsPerKg.hec || 0) +
        recipe.deltaS5225 * (costsPerKg.deltaS5225 || 0) +
        recipe.naoh25 * (costsPerKg.naoh25 || 0) +
        recipe.peg400 * (costsPerKg.peg400 || 0) +
        recipe.coHumectant * (costsPerKg.coHumectant || 0) +
        recipe.defoamer * (costsPerKg.defoamer || 0) +
        recipe.biocide * (costsPerKg.biocide || 0) +
        Math.max(0, evaluation.waterPct) * (costsPerKg.water || 0)) /
      100
    );
  }, [recipe, costsPerKg, evaluation.waterPct]);

  const saveBatch = () => {
    const summaryStatus =
      evaluation.failCount > 0
        ? `${evaluation.failCount} FAIL`
        : evaluation.warnCount > 0
        ? `${evaluation.warnCount} WARN`
        : "ALL PASS";
    const entry: SavedBatch = {
      id: `${Date.now()}`,
      date: new Date().toLocaleDateString("en-GB"),
      pigmentCode: pigment.code,
      pigmentName: pigment.name,
      batchSizeG,
      talcGrade: talcGrade === "2um" ? "2 µm" : "2050 N",
      coHumectantType,
      pigmentPct: recipe.pigment,
      talcPct: recipe.talc,
      bentonePct: recipe.bentoneWbs,
      deltaSPct: recipe.deltaS5225,
      naohPct: recipe.naoh25,
      peg400Pct: recipe.peg400,
      coHumPct: recipe.coHumectant,
      waterPct: evaluation.waterPct,
      status: summaryStatus,
      pH: "",
      viscosity: "",
      hegman: "",
      notes: "",
    };
    setBatches((prev) => [entry, ...prev]);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2200);
  };

  const inputGroups: {
    groupTitle: string;
    badgeClass: string;
    rows: { key: keyof RecipeWeights; label: string; hint: string; accent?: boolean }[];
  }[] = [
    {
      groupTitle: "1. Pigment",
      badgeClass: "bg-slate-100 text-slate-700",
      rows: [
        {
          key: "pigment",
          label: `${pigment.code} — ${pigment.name}`,
          hint:
            pigment.id === "EXT_TALC60"
              ? "0% prime pigment (extender paste — adjust Talc 2 µm below)"
              : `SG ~${pigment.typicalSG} · ${pigment.oilAbsHint}`,
          accent: true,
        },
      ],
    },
    {
      groupTitle: "2. Dispersant & Neutralizer",
      badgeClass: "bg-emerald-50 text-emerald-800",
      rows: [
        {
          key: "deltaS5225",
          label: "DELTA-S 5225 (dispersant)",
          hint: `Typ. ${pigment.deltaSDosageRange[0]}–${pigment.deltaSDosageRange[1]}% · caution > 13%`,
        },
        {
          key: "naoh25",
          label: "25% NaOH solution",
          hint: `Auto: ${evaluation.expectedNaohPct.toFixed(2)}% (1.5 g per 10 g DS)`,
        },
      ],
    },
    {
      groupTitle: "3. Humectants (Anti-Drying)",
      badgeClass: "bg-indigo-50 text-indigo-800",
      rows: [
        {
          key: "peg400",
          label: "PEG 400 (humectant)",
          hint: "Density 1.125 · non-volatile",
        },
        {
          key: "coHumectant",
          label: `${coHumectantType} (co-humectant)`,
          hint:
            coHumectantType === "PPG 725"
              ? "Stops open-nozzle stalactites (Akzo)"
              : "Freeze/thaw stability + low cost (Lorama)",
        },
      ],
    },
    {
      groupTitle: "4. Extenders & Clay Thickener",
      badgeClass: "bg-teal-50 text-teal-800",
      rows: [
        {
          key: "talc",
          label: talcGrade === "2um" ? "Talc 2 µm (FDTALP30009)" : "Talc 5 µm — 2050 N (FDTALP30128)",
          hint: talcGrade === "2um" ? "D97: 9.63 µm · OA 47.2 · pH 9.36" : "D97: 22.13 µm (CAUTION!)",
        },
        {
          key: "kaolin",
          label: "Kaolin Clay (optional)",
          hint: "SG ~2.60 · e.g. ASP 602 / ASP 170 / china clay",
        },
        {
          key: "bentoneWbs",
          label: "Bentone WBS (thickener)",
          hint: "SG 2.50 · 0.3–1.0% oxides · 0.2–0.5% org",
        },
        {
          key: "hec",
          label: "HEC — Natrosol 250 HBR (optional)",
          hint:
            paintSystem === "water"
              ? "Water-based OK · 0.15–0.2% typ · Max 0.5%"
              : "Default 0% · Max 0.5% · Waterborne only!",
        },
      ],
    },
    {
      groupTitle: "5. Additives",
      badgeClass: "bg-amber-50 text-amber-800",
      rows: [
        {
          key: "defoamer",
          label: "Defoamer (e.g. DELTA-FC 1590)",
          hint: "0.5–1.0% typical (higher for PG7)",
        },
        {
          key: "biocide",
          label: "Biocide / Preservative",
          hint: "0.2–0.3% post-grind addition",
        },
      ],
    },
  ];

  const inputRows = inputGroups.flatMap((g) => g.rows);

  const checkGroups: { title: string; ids: string[] }[] = [
    { title: "1. Dispersant & pH", ids: ["delta-s", "naoh"] },
    { title: "2. Humectants & Film Balance", ids: ["hum-ds", "co-humectant", "akzo-ratio"] },
    { title: "3. Extenders, Clay & Nozzle", ids: ["min-ext", "talc-peg", "talc-grade", "hec", "valspar-total"] },
    { title: "4. Batch Balance", ids: ["water"] },
  ];

  const categories: DifficultyCategory[] = ["EASY", "MEDIUM", "HARD", "EXTRA"];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection={activeTab}
        qcCountOverride={batches.length}
        onHomeTabSelect={(tab) => {
          setActiveTab(tab);
          if (typeof window !== "undefined") {
            window.history.replaceState(null, "", tab === "studio" ? "/studio" : `/studio?tab=${tab}`);
          }
        }}
        subtitle={
          <>
            100% Weight-Only · DELTA-S 5225 + Talc (2 µm / 2050 N) + Bentone WBS ·{" "}
            <span className="text-teal-300 font-semibold">
              {paintSystem === "water" ? "Water-Based Paints Only" : "Universal (Water + Alkyd)"}
            </span>
          </>
        }
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 print:p-0">
        {/* Print-Only Lab Batch Sheet */}
        <div className="hidden print:block p-6 text-slate-900 bg-white">
          <div className="border-b-2 border-slate-900 pb-3 mb-4 flex justify-between items-end">
            <div>
              <h1 className="text-xl font-bold">LAB BATCH SHEET — {pigment.code} {pigment.name}</h1>
              <p className="text-xs text-slate-600">
                Kolor Canvas Pvt. Ltd. · Mode: {paintSystem === "water" ? "Water-Based Only" : "Universal (Water + Alkyd)"} · Batch Size: {batchSizeG} g · Talc: {talcGrade === "2um" ? "2 µm" : "5 µm (2050 N)"} · Bentone WBS: {usePreGel ? "8% Pre-Gel" : "Dry Powder"}
              </p>
            </div>
            <div className="text-xs text-right">
              <div>Date: _______________</div>
              <div>Batch #: ____________</div>
            </div>
          </div>
          <table className="w-full text-xs border border-slate-400 mb-4">
            <thead>
              <tr className="bg-slate-200 border-b border-slate-400">
                <th className="py-1.5 px-2 text-left w-8">Done</th>
                <th className="py-1.5 px-2 text-left">Raw Material</th>
                <th className="py-1.5 px-2 text-right">wt %</th>
                <th className="py-1.5 px-2 text-right">Target (g)</th>
                <th className="py-1.5 px-2 text-right w-28">Actual (g)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {inputRows.map((row) => (
                <tr key={row.key}>
                  <td className="py-1.5 px-2 text-center">☐</td>
                  <td className="py-1.5 px-2 font-semibold">{row.label}{row.key === "bentoneWbs" && usePreGel ? ` (as ${grams(preGelPct)} g of 8% Pre-Gel)` : ""}</td>
                  <td className="py-1.5 px-2 text-right font-mono">{recipe[row.key].toFixed(2)}%</td>
                  <td className="py-1.5 px-2 text-right font-mono">{row.key === "bentoneWbs" && usePreGel ? `${grams(preGelPct)} g` : `${grams(recipe[row.key])} g`}</td>
                  <td className="py-1.5 px-2 text-right">__________</td>
                </tr>
              ))}
              <tr className="font-bold bg-slate-50">
                <td className="py-1.5 px-2 text-center">☐</td>
                <td className="py-1.5 px-2">DM Water {usePreGel ? "(Free water, excl. pre-gel)" : "(90% pre-mix + 10% flush)"}</td>
                <td className="py-1.5 px-2 text-right font-mono">{freeWaterPct.toFixed(2)}%</td>
                <td className="py-1.5 px-2 text-right font-mono">{grams(freeWaterPct)} g</td>
                <td className="py-1.5 px-2 text-right">__________</td>
              </tr>
            </tbody>
          </table>
          <div className="border border-slate-400 p-3 text-xs space-y-1 mb-4">
            <div className="font-bold mb-1">Mixing Notes (Target: {pigment.targetHegmanUm} · Max Temp: &lt; {pigment.maxMillTempC} °C)</div>
            <div>1. Pre-mix 90% water + humectants + defoamer (3 min) &nbsp;☐ &nbsp; Time: ______</div>
            <div>2. Hydrate Bentone WBS (5 min) &nbsp;☐ &nbsp; 3. Add DELTA-S 5225 (turbid) &nbsp;☐</div>
            <div>4. Add 25% NaOH until CLEAR RED-TRANSPARENT (pH 8.0–8.5) &nbsp;☐ &nbsp; pH: ______</div>
            <div>5. Add Pigment + Talc → Grind &nbsp;☐ &nbsp; Temp: ______ °C &nbsp; Hegman: ______ µm</div>
            <div>6. Flush 10% water + Biocide (10 min) &nbsp;☐</div>
          </div>
          <div className="grid grid-cols-4 gap-3 text-xs border border-slate-400 p-3">
            <div>Final pH: _________</div>
            <div>Stormer KU: _______</div>
            <div>ViscoQC (10/100 rpm): ____ / ____ mPa·s</div>
            <div>ΔE Acrylic: _______</div>
            <div>{paintSystem === "water" ? "ΔE Distemper/PVA: ____" : "ΔE Alkyd: _________"}</div>
            <div>Syringe 18h: ______</div>
            <div>Sand Trail: _______</div>
            <div>Cost ₹/kg: {totalCostPerKg.toFixed(1)}</div>
            <div>Operator: _________</div>
          </div>
        </div>

        <div className="print:hidden">
        {activeTab === "rulebook" && <RulebookTab />}

        {activeTab === "qc" && (
          <QcTrialLogTab
            qcStates={qcStates}
            onUpdateQc={(id, status, note) =>
              setQcStates((prev) => ({ ...prev, [id]: { status, note } }))
            }
            batches={batches}
            onUpdateBatchField={(id, field, value) =>
              setBatches((prev) =>
                prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
              )
            }
            onDeleteBatch={(id) =>
              setBatches((prev) => prev.filter((b) => b.id !== id))
            }
            onImportBackup={(data) => {
              if (data.qcStates) setQcStates(data.qcStates);
              if (Array.isArray(data.batches)) setBatches(data.batches);
            }}
          />
        )}

        {/* === STUDIO TAB === */}
        {activeTab === "studio" && (
          <div className="space-y-6">
            {/* Mobile-only Quick Pigment Bar */}
            <div className="lg:hidden bg-white border border-slate-200 rounded-xl p-3 shadow-xs space-y-1.5">
              <label
                htmlFor="mobile-pigment-select"
                className="text-[11px] font-bold uppercase tracking-wide text-slate-600 block"
              >
                Quick Select Pigment ({PIGMENTS.length})
              </label>
              <select
                id="mobile-pigment-select"
                value={selectedId}
                onChange={(e) => {
                  const p = PIGMENTS.find((x) => x.id === e.target.value);
                  if (p) selectPigment(p);
                }}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-semibold bg-white text-slate-900"
              >
                {categories.map((cat) => (
                  <optgroup key={cat} label={CATEGORY_META[cat].label}>
                    {PIGMENTS.filter((p) => p.category === cat).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} — {p.name} ({p.recommended.pigment}% pig)
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Top 3-Column Studio */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT: Pigment Picker */}
              <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 text-white text-xs font-bold tracking-wide">
                  Select Pigment ({PIGMENTS.length})
                </div>
                <div className="p-2.5 space-y-3 max-h-[720px] overflow-y-auto">
                  {categories.map((cat) => (
                    <div key={cat}>
                      <div
                        className={`text-[10px] font-bold px-2 py-1 rounded border mb-1.5 ${CATEGORY_META[cat].badge}`}
                      >
                        {CATEGORY_META[cat].label}
                      </div>
                      <div className="space-y-1">
                        {PIGMENTS.filter((p) => p.category === cat).map((p) => {
                          const active = p.id === selectedId;
                          return (
                            <button
                              key={p.id}
                              onClick={() => selectPigment(p)}
                              className={`w-full text-left px-2.5 py-2 rounded-lg border flex items-center gap-2.5 transition cursor-pointer ${
                                active
                                  ? "bg-teal-50 border-teal-500 shadow-xs"
                                  : "bg-white border-transparent hover:bg-slate-50 hover:border-slate-200"
                              }`}
                            >
                              <span
                                className="w-6 h-6 rounded-md border border-black/15 shrink-0 shadow-inner"
                                style={{ backgroundColor: p.swatchHex }}
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                  <span>{p.code}</span>
                                  <span className="font-normal text-slate-600 truncate">
                                    {p.name}
                                  </span>
                                </div>
                                {p.replacesNote && (
                                  <div className="text-[10px] text-teal-700 font-medium">
                                    {p.replacesNote}
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </aside>

              {/* CENTER: Live Weight-Only Recipe Calculator */}
              <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-7 h-7 rounded-md border border-black/15 shadow-inner"
                      style={{ backgroundColor: pigment.swatchHex }}
                    />
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 leading-tight">
                        {pigment.code} — {pigment.name}
                      </h2>
                      <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>{pigment.targetHegmanUm} (min Hegman 6)</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Thermometer className="w-3 h-3" /> &lt; {pigment.maxMillTempC} °C
                        </span>
                        <span>·</span>
                        <span className="font-medium text-teal-800">
                          60–90 KU (ideal 60–80) · ViscoQC 300: ~1,200–3,500 (10 rpm) → ~350–950 mPa·s (100 rpm)
                        </span>
                        <span>·</span>
                        <span className="font-medium text-teal-800">pH 8.4–8.9</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Link
                      href="/pidifine-studio"
                      className="text-[11px] font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-300 px-2 py-1 rounded-md"
                      title="Convert Pidilite Pidifine Pigment Pastes into POS Machine Colorants"
                    >
                      Pidifine Paste Studio ↗
                    </Link>
                    <button
                      onClick={() => setRecipe({ ...pigment.recommended })}
                      className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 border border-slate-300 bg-white px-2 py-1 rounded-md cursor-pointer"
                      title="Reset to recommended recipe"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>
                </div>

                {/* Controls: Batch size, Talc grade, Co-Humectant, Paint System */}
                <div className="px-4 py-2.5 bg-slate-50/70 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                      Paint System
                    </label>
                    <select
                      value={paintSystem}
                      onChange={(e) => setPaintSystem(e.target.value as "water" | "universal")}
                      className={`w-full border rounded px-1.5 py-1 text-xs font-semibold ${
                        paintSystem === "water"
                          ? "bg-sky-50 border-sky-300 text-sky-900"
                          : "bg-white border-slate-300 text-slate-800"
                      }`}
                    >
                      <option value="water">Water-Based Only</option>
                      <option value="universal">Universal (Water+Alkyd)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                      Batch Size (g)
                    </label>
                    <div className="flex gap-1">
                      <input
                        type="number"
                        min={10}
                        step={50}
                        value={batchSizeG}
                        onChange={(e) => setBatchSizeG(Math.max(1, Number(e.target.value) || 100))}
                        className="w-full border border-slate-300 rounded px-2 py-1 text-xs font-mono bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                      Talc Grade
                    </label>
                    <select
                      value={talcGrade}
                      onChange={(e) => setTalcGrade(e.target.value as "2um" | "2050n")}
                      className="w-full border border-slate-300 rounded px-1.5 py-1 text-xs bg-white"
                    >
                      <option value="2um">2 µm (Preferred)</option>
                      <option value="2050n">5 µm — 2050 N (Caution)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                      Co-Humectant
                    </label>
                    <select
                      value={coHumectantType}
                      onChange={(e) =>
                        setCoHumectantType(e.target.value as "PPG 725" | "Glycerol")
                      }
                      className="w-full border border-slate-300 rounded px-1.5 py-1 text-xs bg-white"
                    >
                      <option value="PPG 725">PPG 725 (Akzo)</option>
                      <option value="Glycerol">Glycerol (Lorama)</option>
                    </select>
                  </div>
                </div>

                {/* Preset batch chips */}
                <div className="px-3 sm:px-4 py-2 bg-white border-b border-slate-100 flex flex-wrap items-center gap-1.5 text-[10px]">
                  <span className="text-slate-500 font-medium">Quick scale:</span>
                  {[100, 500, 1000, 5000].map((s) => (
                    <button
                      key={s}
                      onClick={() => setBatchSizeG(s)}
                      className={`px-2 py-1 rounded font-mono cursor-pointer border ${
                        batchSizeG === s
                          ? "bg-teal-600 text-white border-teal-600"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {s >= 1000 ? `${s / 1000} kg` : `${s} g`}
                    </button>
                  ))}
                  <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                    <button
                      onClick={autoDsAndNaoh}
                      className="flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold hover:bg-emerald-100 cursor-pointer"
                      title="Scale DELTA-S 5225 & 25% NaOH proportionally to your new Pigment %"
                    >
                      <Sparkles className="w-3 h-3" /> Auto DS+NaOH
                    </button>
                    <button
                      onClick={autoNaoh}
                      className="flex items-center gap-1 px-2 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200 font-semibold hover:bg-teal-100 cursor-pointer"
                      title="Recalculate 25% NaOH = 1.5 g per 10 g DELTA-S 5225"
                    >
                      Auto NaOH
                    </button>
                    <button
                      onClick={() => setUsePreGel((v) => !v)}
                      className={`flex items-center gap-1 px-2 py-1 rounded border font-semibold cursor-pointer ${
                        usePreGel
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                      }`}
                      title="Auto-calculate 8% Bentone WBS Pre-Gel in water"
                    >
                      8% Pre-Gel
                    </button>
                  </div>
                </div>

                {/* Weight Table */}
                <div className="divide-y divide-slate-100">
                  <div className="px-4 py-1.5 bg-slate-100 text-[10px] font-bold text-slate-600 grid grid-cols-12">
                    <span className="col-span-6">Raw Material</span>
                    <span className="col-span-3 text-right">wt %</span>
                    <span className="col-span-3 text-right">Grams ({batchSizeG}g)</span>
                  </div>
                  {inputGroups.map((group) => (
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
                            className={`px-4 py-2 grid grid-cols-12 items-center gap-2 ${
                              row.accent ? "bg-teal-50/30" : ""
                            }`}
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
                                step={row.key === "naoh25" ? 0.05 : 0.1}
                                value={recipe[row.key]}
                                onChange={(e) => updateField(row.key, e.target.value)}
                                className="w-full text-right font-mono text-xs border border-slate-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-teal-500"
                              />
                            </div>
                            <div className="col-span-3 text-right font-mono text-xs font-semibold text-slate-700">
                              {grams(recipe[row.key])} g
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wide bg-sky-100/80 text-sky-900 border-t border-sky-200">
                    6. Water Balance
                  </div>
                  {/* Auto-balanced Water */}
                  <div
                    className={`px-4 py-2.5 grid grid-cols-12 items-center ${
                      freeWaterPct < 0
                        ? "bg-red-50 text-red-900"
                        : "bg-sky-50/60 text-slate-900"
                    }`}
                  >
                    <div className="col-span-6">
                      <div className="text-xs font-bold">
                        {usePreGel ? "Free DM Water (excl. pre-gel)" : "DM Water (auto-balanced)"}
                      </div>
                      <div className="text-[10px] text-slate-600">
                        {usePreGel
                          ? `Weigh ${grams(preGelPct)} g of 8% Bentone WBS pre-gel (carries ${grams(preGelWaterPct)} g water)`
                          : `90% pre-mix (${grams(evaluation.waterPct * 0.9)} g) + 10% flush (${grams(evaluation.waterPct * 0.1)} g)`}
                      </div>
                    </div>
                    <div className="col-span-3 text-right font-mono text-xs font-bold">
                      {freeWaterPct.toFixed(2)} %
                    </div>
                    <div className="col-span-3 text-right font-mono text-xs font-bold">
                      {grams(freeWaterPct)} g
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-600">
                    Solids: <strong>{evaluation.totalSolidsPct.toFixed(1)}%</strong> · Est.{" "}
                    <strong className="text-teal-800">₹{totalCostPerKg.toFixed(1)}/kg</strong>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setShowCost((v) => !v)}
                      className="flex items-center gap-1 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold px-2 py-1.5 rounded-lg cursor-pointer"
                      title="Edit raw material ₹/kg prices"
                    >
                      <IndianRupee className="w-3.5 h-3.5" /> Cost
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-1 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print
                    </button>
                    <button
                      onClick={saveBatch}
                      className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {saveToast ? "Saved!" : "Save Batch"}
                    </button>
                  </div>
                </div>

                {/* Optional Cost-per-kg Drawer */}
                {showCost && (
                  <div className="px-4 py-3 bg-amber-50/60 border-t border-amber-200 text-xs space-y-2">
                    <div className="flex items-center justify-between font-bold text-slate-800">
                      <span>Raw Material Prices (₹ / kg)</span>
                      <span className="text-teal-800 font-mono">
                        Finished Colorant: ₹{totalCostPerKg.toFixed(2)} / kg
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {([
                        ["pigment", pigment.code],
                        ["talc", "Talc"],
                        ["bentoneWbs", "Bentone WBS"],
                        ["deltaS5225", "DELTA-S 5225"],
                        ["peg400", "PEG 400"],
                        ["coHumectant", coHumectantType],
                        ["defoamer", "Defoamer"],
                        ["biocide", "Biocide"],
                        ["water", "DM Water"],
                      ] as const).map(([k, lbl]) => (
                        <label key={k} className="flex items-center justify-between gap-1 bg-white border border-amber-200 rounded px-2 py-1">
                          <span className="text-[10px] text-slate-600 truncate">{lbl}</span>
                          <input
                            type="number"
                            min={0}
                            value={costsPerKg[k] ?? 0}
                            onChange={(e) =>
                              setCostsPerKg((prev) => ({ ...prev, [k]: Number(e.target.value) || 0 }))
                            }
                            className="w-14 text-right font-mono text-[11px] outline-none"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* RIGHT: Live Guardrails & Caution Engine */}
              <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <ShieldAlert className="w-4 h-4 text-teal-300" />
                    Live Caution Engine
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <span className="bg-emerald-600/90 px-1.5 py-0.5 rounded">
                      {evaluation.passCount} PASS
                    </span>
                    {evaluation.warnCount > 0 && (
                      <span className="bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded">
                        {evaluation.warnCount} WARN
                      </span>
                    )}
                    {evaluation.failCount > 0 && (
                      <span className="bg-red-600 px-1.5 py-0.5 rounded">
                        {evaluation.failCount} FAIL
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-2.5 space-y-3 lg:max-h-[700px] lg:overflow-y-auto">
                  {checkGroups.map((group) => {
                    const items = group.ids
                      .map((id) => evaluation.checks.find((c) => c.id === id))
                      .filter((x): x is NonNullable<typeof x> => Boolean(x));
                    return (
                      <div key={group.title} className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500 px-1">
                          {group.title}
                        </div>
                        {items.map((c) => (
                          <div
                            key={c.id}
                            className={`rounded-lg border p-2.5 text-xs ${
                              c.status === "FAIL"
                                ? "bg-red-50 border-red-300"
                                : c.status === "WARN"
                                ? "bg-amber-50 border-amber-300"
                                : "bg-emerald-50/40 border-emerald-200"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                {c.status === "PASS" && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                )}
                                {c.status === "WARN" && (
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                )}
                                {c.status === "FAIL" && (
                                  <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                                )}
                                <span>{c.label}</span>
                              </div>
                              <span className="font-mono font-bold text-[11px] shrink-0 text-slate-800">
                                {c.valueText}
                              </span>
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
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Guidance & Dynamic Mixing Order */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Formulation Guidance */}
              <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Info className="w-4 h-4 text-teal-600" />
                  Why This Recipe Works for {pigment.code} ({pigment.name})
                </div>
                <p className="text-xs text-slate-700 leading-relaxed bg-teal-50/60 border border-teal-100 rounded-lg p-3">
                  {pigment.whyThisLoading}
                </p>
                {pigment.id === "EXT_TALC60" && (
                  <div className="bg-sky-50 border border-sky-200 rounded-lg p-3 text-xs space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sky-950">
                        Heubach Benchmark Hint: COLANYL® EXTENDER MS 531 &amp; HOSTATINT™ MS 532
                      </span>
                      <a
                        href={encodeURI("/PDFs/Heubach - talc exteneder.pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-semibold text-teal-800 underline hover:text-teal-950"
                      >
                        Open Heubach PDF (p. 3 / 5) ↗
                      </a>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-[11px]">
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <div className="text-[9px] font-sans text-slate-500">Total Solids</div>
                        <div className="font-bold text-teal-800">78%</div>
                      </div>
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <div className="text-[9px] font-sans text-slate-500">Total Talc / Ext.</div>
                        <div className="font-bold text-slate-900">60%</div>
                      </div>
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <div className="text-[9px] font-sans text-slate-500">Humectant + Disp.</div>
                        <div className="font-bold text-indigo-800">18%</div>
                      </div>
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <div className="text-[9px] font-sans text-slate-500">Water Content</div>
                        <div className="font-bold text-sky-800">22%</div>
                      </div>
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <div className="text-[9px] font-sans text-slate-500">Density</div>
                        <div className="font-bold text-slate-900">1.68 g/cm³</div>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-700">
                      <strong>Breakdown:</strong> <strong>78%</strong> Total Solids = <strong>60%</strong> Talc/Extender + <strong>18%</strong> Non-Volatile Humectant &amp; Dispersant (plus <strong>22%</strong> Water = 100%). Hostatint MS 532 (p. 5): 78% solids · 55% ext · 23% humectant+disp · 22% water · 1.59 g/cm³.
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3">
                    <div className="font-bold text-amber-900 mb-1.5">⚠ Must Handle</div>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4">
                      {pigment.mustHandle.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3">
                    <div className="font-bold text-emerald-900 mb-1.5">✓ Don&apos;t Worry About</div>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4">
                      {pigment.dontWorryAbout.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* Dynamic 6-Step Mixing Order */}
              <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-3">
                <div className="text-sm font-bold text-slate-900">
                  Exact 6-Step Mixing Order ({batchSizeG} g Batch — DELTA-S 5225)
                </div>
                {(() => {
                  const isInorganicOrExt = ["PR101", "PY42", "PW6", "PBr7", "EXT_TALC60"].includes(
                    pigment.id
                  );
                  const isMediumOrg = ["PY74", "PY154", "PY83", "PR254", "PY74_65"].includes(
                    pigment.id
                  );
                  const beadInstruction = isInorganicOrExt
                    ? "HSD 1000 rpm only (15–30 min) — NO bead mill required (Akzo Ex. 1 & 4)."
                    : isMediumOrg
                    ? "HSD 1000 rpm (30 min) → 1× bead mill pass using your 0.9/1.1 mm MagCe Ceramic Beads (or 1 mm glass beads) at 1000–1500 rpm (Akzo Ex. 2)."
                    : "HSD 1000 rpm (30 min) → 1–3× passes using your 0.9/1.1 mm MagCe Ceramic Beads (Akzo used 3× passes w/ 1 mm glass beads @ 1000–1500 rpm).";

                  return (
                    <>
                      <ol className="space-y-2 text-xs text-slate-700">
                        {[
                          `Pre-mix liquids (3 min): ${grams(evaluation.waterPct * 0.9)} g DM Water (90%) + ${grams(recipe.peg400)} g PEG 400 + ${grams(recipe.coHumectant)} g ${coHumectantType} + ${grams(recipe.defoamer)} g Defoamer.`,
                          `Hydrate thickener (5 min): Add ${grams(recipe.bentoneWbs)} g Bentone WBS${recipe.hec > 0 ? ` + ${grams(recipe.hec)} g HEC${paintSystem === "universal" ? " (waterborne only!)" : ""}` : ""} under good shear (or use equivalent 8% pre-gel in water).`,
                          `Add dispersant (2 min): Slowly add ${grams(recipe.deltaS5225)} g DELTA-S 5225. Liquid turns completely turbid/milky.`,
                          `Neutralize (5 min): Slowly add ${grams(recipe.naoh25)} g of 25% NaOH until turbid liquid turns CLEAR, RED-TRANSPARENT (pH 8.0–8.5).`,
                          `Pigment, Talc & Grinding Stage: Add ${grams(recipe.pigment)} g ${pigment.code}${recipe.talc > 0 ? ` + ${grams(recipe.talc)} g Talc (${talcGrade === "2um" ? "2 µm" : "5 µm — 2050 N"})` : ""}${recipe.kaolin > 0 ? ` + ${grams(recipe.kaolin)} g Kaolin` : ""}. ${beadInstruction} Target ${pigment.targetHegmanUm}; keep < ${pigment.maxMillTempC} °C.`,
                          `Post-add flush (10 min): Rinse with ${grams(evaluation.waterPct * 0.1)} g DM Water (10%) + ${grams(recipe.biocide)} g Biocide. Check final pH (8.0–9.0).`,
                        ].map((step, i) => (
                          <li key={i} className="flex gap-2.5 items-start">
                            <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>

                      <div className="bg-amber-50/70 border border-amber-300 rounded-lg p-3 text-[11px] text-slate-800 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-bold text-slate-950">
                            Grinding Media: Your MagCe Ceramic Beads vs. Patent 1 mm Glass Beads
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[10px] uppercase">
                            In Your Lab
                          </span>
                        </div>
                        <div className="bg-white border border-amber-200 rounded px-2.5 py-2 text-[11px] space-y-0.5">
                          <div>
                            <strong>Your Media:</strong>{" "}
                            <span className="font-semibold text-amber-950">
                              MagCe Ceramic Beads (Zirconium Oxide · Brown) · Size{" "}
                              <span className="underline">0.9 / 1.1 mm</span> · Bulk Density{" "}
                              <span className="underline">3.8 kg/L</span>
                            </span>{" "}
                            (25 kg Bucket)
                          </div>
                          <div className="text-[10px] text-slate-600">
                            Matches Akzo Nobel&apos;s <strong>1 mm</strong> patent size! Because Zirconium Oxide (
                            <strong>3.8 kg/L</strong> bulk) is ~2.4× denser than standard glass beads (~1.5 kg/L), it grinds faster with zero glass breakage — check Hegman after 1–2 passes and watch mill temp (&lt; {pigment.maxMillTempC} °C).
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                          <div
                            className={`rounded px-2 py-1 border ${
                              isInorganicOrExt
                                ? "bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold"
                                : "bg-white border-slate-200"
                            }`}
                          >
                            <span className="block text-[10px] font-bold">Inorganics / Extenders</span>
                            HSD 1000 rpm (15–30 min), 0 bead passes (Akzo Ex. 1, 4)
                          </div>
                          <div
                            className={`rounded px-2 py-1 border ${
                              isMediumOrg
                                ? "bg-amber-100 border-amber-400 text-amber-950 font-semibold"
                                : "bg-white border-slate-200"
                            }`}
                          >
                            <span className="block text-[10px] font-bold">Medium Organics (PY74)</span>
                            1× pass · <strong>0.9/1.1 mm MagCe</strong> (ref: 1 mm glass, Akzo Ex. 2)
                          </div>
                          <div
                            className={`rounded px-2 py-1 border ${
                              !isInorganicOrExt && !isMediumOrg
                                ? "bg-rose-50 border-rose-300 text-rose-950 font-semibold"
                                : "bg-white border-slate-200"
                            }`}
                          >
                            <span className="block text-[10px] font-bold">Hard Organics / Black</span>
                            1–3× passes · <strong>0.9/1.1 mm MagCe</strong> (ref: 3× 1 mm glass, Akzo Ex. 6, 8)
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </section>
            </div>

            {/* Defoamer Quick-Pick & Bead-Mill Reference (Formulator Studio) */}
            <RawGrindDefoamerGuideCard defaultOpen={false} />

            {/* Multi-Source Full Reference Formulations */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-slate-900 text-white text-sm font-bold">
                Full Reference Formulations for {pigment.code} — {pigment.name}
              </div>
              {FULL_REF_FORMULAS[pigment.id] ? (
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
                  {FULL_REF_FORMULAS[pigment.id].map((card) => (
                    <RefFormulaCard
                      key={`${card.source}-${card.docRef}`}
                      pigmentId={pigment.id}
                      card={card}
                      onLoadToStudio={(nextRecipe, nextCoHum) => {
                        setRecipe(nextRecipe);
                        setCoHumectantType(nextCoHum);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {pigment.sources.map((s) => (
                    <div
                      key={`${s.source}-${s.docRef}`}
                      className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50 space-y-1.5 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{s.source}</div>
                        <div className="text-[10px] text-teal-700 font-mono">{s.docRef}</div>
                      </div>
                      <div className="pt-1.5 border-t border-slate-200 space-y-1">
                        <div>
                          <span className="text-slate-500">Pigment: </span>
                          <span className="font-semibold text-slate-900">{s.pigmentLoading}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Extender/Clay: </span>
                          <span className="font-semibold text-slate-900">{s.extenderInfo}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Dispersant: </span>
                          <span className="font-medium text-slate-800">{s.dispersantInfo}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 pt-0.5">{s.notes}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
        </div>
      </main>
    </div>
  );
}
