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
import RulebookTab from "./RulebookTab";
import QcTrialLogTab, { SavedBatch } from "./QcTrialLogTab";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  Info,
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
};

export default function FormulatorApp() {
  const [activeTab, setActiveTab] = useState<TabId>("studio");
  const [selectedId, setSelectedId] = useState<string>(PIGMENTS[0].id);
  const [recipe, setRecipe] = useState<RecipeWeights>({ ...PIGMENTS[0].recommended });
  const [batchSizeG, setBatchSizeG] = useState<number>(100);
  const [talcGrade, setTalcGrade] = useState<"2um" | "2050n">("2um");
  const [coHumectantType, setCoHumectantType] = useState<"PPG 725" | "Glycerol">("PPG 725");
  const [saveToast, setSaveToast] = useState(false);

  const [qcStates, setQcStates] = useState<
    Record<string, { status: "PENDING" | "PASS" | "FAIL"; note: string }>
  >({});
  const [batches, setBatches] = useState<SavedBatch[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Load saved QC & trial log from localStorage
  useEffect(() => {
    try {
      const savedQc = localStorage.getItem("kc_pos_qc_v1");
      const savedBatches = localStorage.getItem("kc_pos_batches_v1");
      if (savedQc) setQcStates(JSON.parse(savedQc));
      if (savedBatches) setBatches(JSON.parse(savedBatches));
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

  const evaluation = useMemo(
    () => evaluateRecipe(pigment, recipe, talcGrade, coHumectantType),
    [pigment, recipe, talcGrade, coHumectantType]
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

  const grams = (pct: number) => ((pct / 100) * batchSizeG).toFixed(batchSizeG >= 1000 ? 1 : 2);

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

  const inputRows: { key: keyof RecipeWeights; label: string; hint: string; accent?: boolean }[] = [
    {
      key: "pigment",
      label: `${pigment.code} — ${pigment.name}`,
      hint: `SG ~${pigment.typicalSG} · ${pigment.oilAbsHint}`,
      accent: true,
    },
    {
      key: "talc",
      label: talcGrade === "2um" ? "Talc 2 µm (FDTALP30009)" : "Talc 2050 N (FDTALP30128)",
      hint: talcGrade === "2um" ? "D97: 9.63 µm · OA 47.2 · pH 9.36" : "D97: 22.13 µm (CAUTION!)",
    },
    {
      key: "kaolin",
      label: "Kaolin Clay (optional)",
      hint: "SG ~2.60 · e.g. ASP 602 / china clay",
    },
    {
      key: "bentoneWbs",
      label: "Bentone WBS (thickener)",
      hint: "SG 2.50 · 0.3–1.0% oxides · 0.2–0.5% org",
    },
    {
      key: "deltaS5225",
      label: "DELTA-S 5225 (dispersant)",
      hint: `Typ. ${pigment.deltaSDosageRange[0]}–${pigment.deltaSDosageRange[1]}% · max 13%`,
    },
    {
      key: "naoh25",
      label: "25% NaOH solution",
      hint: `Auto: ${evaluation.expectedNaohPct.toFixed(2)}% (1.5 g per 10 g DS)`,
    },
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
  ];

  const categories: DifficultyCategory[] = ["EASY", "MEDIUM", "HARD"];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-20 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center shadow">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight leading-tight">
                POS Colorant Formulator &amp; Rulebook
              </h1>
              <p className="text-[11px] text-slate-300">
                100% Weight-Only · DELTA-S 5225 + Talc (2 µm / 2050 N) + Bentone WBS · Kolor Canvas
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-lg">
            {[
              { id: "studio" as TabId, label: "Formulator Studio", icon: FlaskConical },
              { id: "rulebook" as TabId, label: "Rulebook & COAs", icon: BookOpen },
              { id: "qc" as TabId, label: `Lab QC & Log (${batches.length})`, icon: ClipboardCheck },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    activeTab === t.id
                      ? "bg-teal-600 text-white shadow"
                      : "text-slate-300 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
            <Link
              href="/patent-book"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition text-teal-300 hover:text-white hover:bg-teal-700/60"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Patent Book
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5">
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
          />
        )}

        {activeTab === "studio" && (
          <div className="space-y-6">
            {/* Top 3-Column Studio */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT: Pigment Picker */}
              <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 text-white text-xs font-bold tracking-wide">
                  Select Pigment (11)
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
                      <div className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>{pigment.targetHegmanUm}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Thermometer className="w-3 h-3" /> &lt; {pigment.maxMillTempC} °C
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setRecipe({ ...pigment.recommended })}
                    className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 border border-slate-300 bg-white px-2 py-1 rounded-md cursor-pointer"
                    title="Reset to recommended recipe"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                {/* Controls: Batch size, Talc grade, Co-Humectant */}
                <div className="px-4 py-2.5 bg-slate-50/70 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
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
                      <option value="2050n">2050 N (Caution)</option>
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
                <div className="px-4 py-1.5 bg-white border-b border-slate-100 flex items-center gap-1.5 text-[10px]">
                  <span className="text-slate-500 font-medium">Quick scale:</span>
                  {[100, 500, 1000, 5000].map((s) => (
                    <button
                      key={s}
                      onClick={() => setBatchSizeG(s)}
                      className={`px-2 py-0.5 rounded font-mono cursor-pointer border ${
                        batchSizeG === s
                          ? "bg-teal-600 text-white border-teal-600"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {s >= 1000 ? `${s / 1000} kg` : `${s} g`}
                    </button>
                  ))}
                  <button
                    onClick={autoNaoh}
                    className="ml-auto flex items-center gap-1 px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 font-semibold hover:bg-teal-100 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" /> Auto NaOH (1.5:10)
                  </button>
                </div>

                {/* Weight Table */}
                <div className="divide-y divide-slate-100">
                  <div className="px-4 py-1.5 bg-slate-100 text-[10px] font-bold text-slate-600 grid grid-cols-12">
                    <span className="col-span-6">Raw Material</span>
                    <span className="col-span-3 text-right">wt %</span>
                    <span className="col-span-3 text-right">Grams ({batchSizeG}g)</span>
                  </div>
                  {inputRows.map((row) => (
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
                  {/* Auto-balanced Water */}
                  <div
                    className={`px-4 py-2.5 grid grid-cols-12 items-center ${
                      evaluation.waterPct < 0
                        ? "bg-red-50 text-red-900"
                        : "bg-sky-50/60 text-slate-900"
                    }`}
                  >
                    <div className="col-span-6">
                      <div className="text-xs font-bold">DM Water (auto-balanced)</div>
                      <div className="text-[10px] text-slate-600">
                        90% pre-mix ({grams(evaluation.waterPct * 0.9)} g) + 10% flush (
                        {grams(evaluation.waterPct * 0.1)} g)
                      </div>
                    </div>
                    <div className="col-span-3 text-right font-mono text-xs font-bold">
                      {evaluation.waterPct.toFixed(2)} %
                    </div>
                    <div className="col-span-3 text-right font-mono text-xs font-bold">
                      {grams(evaluation.waterPct)} g
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-600">
                    Total Solids: <strong>{evaluation.totalSolidsPct.toFixed(1)}%</strong> · Total{" "}
                    <strong>{(evaluation.waterPct + (100 - evaluation.waterPct)).toFixed(1)}%</strong>
                  </div>
                  <button
                    onClick={saveBatch}
                    className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {saveToast ? "Saved to Log!" : "Save Batch to Trial Log"}
                  </button>
                </div>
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
                <div className="p-2.5 space-y-2 max-h-[700px] overflow-y-auto">
                  {evaluation.checks.map((c) => (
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
                        <div className="mt-1.5 pt-1.5 border-t border-black/10 grid grid-cols-1 gap-0.5 text-[10px]">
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
              <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5">
                <div className="text-sm font-bold text-slate-900 mb-3">
                  Exact 6-Step Mixing Order ({batchSizeG} g Batch — DELTA-S 5225)
                </div>
                <ol className="space-y-2 text-xs text-slate-700">
                  {[
                    `Pre-mix liquids (3 min): ${grams(evaluation.waterPct * 0.9)} g DM Water (90%) + ${grams(recipe.peg400)} g PEG 400 + ${grams(recipe.coHumectant)} g ${coHumectantType} + ${grams(recipe.defoamer)} g Defoamer.`,
                    `Hydrate thickener (5 min): Add ${grams(recipe.bentoneWbs)} g Bentone WBS under good shear (or use equivalent 8% pre-gel in water).`,
                    `Add dispersant (2 min): Slowly add ${grams(recipe.deltaS5225)} g DELTA-S 5225. Liquid turns completely turbid/milky.`,
                    `Neutralize (5 min): Slowly add ${grams(recipe.naoh25)} g of 25% NaOH until turbid liquid turns CLEAR, RED-TRANSPARENT (pH 8.0–8.5).`,
                    `Pigment, Talc & Grind: Add ${grams(recipe.pigment)} g ${pigment.code}${recipe.talc > 0 ? ` + ${grams(recipe.talc)} g Talc (${talcGrade === "2um" ? "2 µm" : "2050 N"})` : ""}${recipe.kaolin > 0 ? ` + ${grams(recipe.kaolin)} g Kaolin` : ""}. Mill to ${pigment.targetHegmanUm}; keep < ${pigment.maxMillTempC} °C.`,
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
              </section>
            </div>

            {/* Multi-Source Comparison Cards */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-slate-900 text-white text-sm font-bold">
                Multi-Source Comparison Data for {pigment.code} — {pigment.name}
              </div>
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
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
