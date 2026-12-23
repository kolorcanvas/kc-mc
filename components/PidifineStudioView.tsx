"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppNavbar from "./AppNavbar";
import RefFormulaCard from "./RefFormulaCard";
import { FULL_REF_FORMULAS } from "@/lib/fullReferenceFormulas";
import type { DifficultyCategory } from "@/lib/colorantsData";
import {
  evaluatePidifineRecipe,
  PIDIFINE_OTHER_BROCHURE_GRADES,
  PIDIFINE_OVERALL_HINTS,
  PIDIFINE_PASTES,
  PIDIFINE_RAW_EVIDENCE,
  type PidifineConversionWeights,
  type PidifineSpec,
} from "@/lib/pidifineData";
import {
  AlertTriangle,
  ArrowUpRight,
  Beaker,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Info,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";

const CATEGORY_META: Record<DifficultyCategory, { label: string; badge: string }> = {
  EASY: {
    label: "A. EASY — Iron Oxides (0% Talc)",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  MEDIUM: {
    label: "B. MEDIUM — Yellows & DPP Red",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
  },
  HARD: {
    label: "C. HARD — High-Tinting Organics & Black",
    badge: "bg-rose-100 text-rose-800 border-rose-200",
  },
  EXTRA: {
    label: "D. EXTRA",
    badge: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
};

export default function PidifineStudioView() {
  const [selectedId, setSelectedId] = useState<string>(PIDIFINE_PASTES[8].id); // Default P 765 PB15:3
  const spec: PidifineSpec = useMemo(
    () => PIDIFINE_PASTES.find((p) => p.id === selectedId) || PIDIFINE_PASTES[0],
    [selectedId]
  );

  const [weights, setWeights] = useState<PidifineConversionWeights>({
    ...PIDIFINE_PASTES[8].recommended,
  });
  const [assumedPigPct, setAssumedPigPct] = useState<number>(
    PIDIFINE_PASTES[8].defaultAssumedPigmentPct
  );
  const [assumedSolidsPct, setAssumedSolidsPct] = useState<number>(
    PIDIFINE_PASTES[8].defaultAssumedSolidsPct
  );

  const [batchSizeG, setBatchSizeG] = useState<number>(100);
  const [talcGrade, setTalcGrade] = useState<"2um" | "2050n">("2um");
  const [coHumectantType, setCoHumectantType] = useState<"PPG 725" | "Glycerol">("PPG 725");
  const [paintSystem, setPaintSystem] = useState<"water" | "universal">("water");
  const [usePreGel, setUsePreGel] = useState<boolean>(false);

  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search).get("paste");
      if (p) {
        const found = PIDIFINE_PASTES.find(
          (x) =>
            x.id.toLowerCase() === p.toLowerCase() ||
            x.pigmentCode.toLowerCase() === p.toLowerCase()
        );
        if (found) {
          setSelectedId(found.id);
          setWeights({ ...found.recommended });
          setAssumedPigPct(found.defaultAssumedPigmentPct);
          setAssumedSolidsPct(found.defaultAssumedSolidsPct);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.title = `Pidifine Studio · ${spec.pidifineCode} (${spec.pigmentCode})`;
  }, [spec.pidifineCode, spec.pigmentCode]);

  const selectPaste = (p: PidifineSpec) => {
    setSelectedId(p.id);
    setWeights({ ...p.recommended });
    setAssumedPigPct(p.defaultAssumedPigmentPct);
    setAssumedSolidsPct(p.defaultAssumedSolidsPct);
  };

  const evalResult = useMemo(
    () =>
      evaluatePidifineRecipe(
        spec,
        weights,
        assumedPigPct,
        assumedSolidsPct,
        talcGrade,
        coHumectantType,
        paintSystem
      ),
    [spec, weights, assumedPigPct, assumedSolidsPct, talcGrade, coHumectantType, paintSystem]
  );

  const updateField = (key: keyof PidifineConversionWeights, raw: string) => {
    const val = parseFloat(raw);
    setWeights((prev) => ({
      ...prev,
      [key]: Number.isFinite(val) && val >= 0 ? val : 0,
    }));
  };

  const autoDsAndNaoh = () => {
    // 6.5% DELTA-S on added Talc/Kaolin + 8% on Bentone WBS (minimum 0.4% for pH/stability)
    const calcDs = Number(
      Math.max(
        0.4,
        weights.talc * 0.065 + weights.kaolin * 0.065 + weights.bentoneWbs * 0.08
      ).toFixed(2)
    );
    const calcNaoh = Number((calcDs * 0.15).toFixed(2));
    setWeights((prev) => ({ ...prev, deltaS5225: calcDs, naoh25: calcNaoh }));
  };

  const autoNaoh = () => {
    setWeights((prev) => ({
      ...prev,
      naoh25: Number((prev.deltaS5225 * 0.15).toFixed(2)),
    }));
  };

  const resetWeights = () => {
    setWeights({ ...spec.recommended });
    setAssumedPigPct(spec.defaultAssumedPigmentPct);
    setAssumedSolidsPct(spec.defaultAssumedSolidsPct);
  };

  const grams = (pct: number) => {
    const g = (pct / 100) * batchSizeG;
    return batchSizeG >= 1000 ? g.toFixed(1) : g.toFixed(2);
  };

  // Optional 8% Bentone WBS Pre-Gel split in water
  const preGelPct = usePreGel ? Number((weights.bentoneWbs * 12.5).toFixed(2)) : 0;
  const preGelWaterPct = usePreGel
    ? Number((preGelPct - weights.bentoneWbs).toFixed(2))
    : 0;
  const freeWaterShownPct = Number((evalResult.freeWaterAddedPct - preGelWaterPct).toFixed(2));

  const inputGroups: {
    groupTitle: string;
    badgeClass: string;
    rows: { key: keyof PidifineConversionWeights; label: string; hint: string; accent?: boolean }[];
  }[] = [
    {
      groupTitle: "1. Pre-Milled Pigment Source (Pidifine Paste)",
      badgeClass: "bg-slate-100 text-slate-700",
      rows: [
        {
          key: "pasteWt",
          label: `${spec.pidifineCode} Paste (${spec.pigmentCode})`,
          hint: `Gives ${evalResult.actualPigmentPct.toFixed(
            2
          )}% Pig + ${evalResult.inheritedSolidsPct.toFixed(
            2
          )}% Inherited Solids + ${evalResult.inheritedWaterPct.toFixed(1)}% Paste H₂O`,
          accent: true,
        },
      ],
    },
    {
      groupTitle: "2. Added Extenders & Anti-Settling Clay",
      badgeClass: "bg-teal-50 text-teal-900",
      rows: [
        {
          key: "talc",
          label: talcGrade === "2um" ? "Talc 2 µm (FDTALP30009)" : "Talc 5 µm (2050 N)",
          hint:
            spec.category === "EASY"
              ? "Keep 0% for iron oxides!"
              : "Target 8–13% · Talc : PEG < 4.9:1 (ideal ≤ 3.7:1)",
        },
        {
          key: "kaolin",
          label: "Kaolin Clay (optional)",
          hint: "SG ~2.60 · e.g. ASP 602 / ASP 170",
        },
        {
          key: "bentoneWbs",
          label: "Bentone WBS (thickener)",
          hint: "SG 2.50 · 0.3–0.8% (target 60–90 KU!)",
        },
        {
          key: "hec",
          label: "HEC — Natrosol 250 HBR (optional)",
          hint:
            paintSystem === "universal"
              ? "Default 0% · Waterborne only (max 0.5%)"
              : "Max ≤ 0.5% · boosts KU in water-based paints",
        },
      ],
    },
    {
      groupTitle: "3. Added Dispersant & pH Neutralizer (For Added Talc/WBS)",
      badgeClass: "bg-emerald-50 text-emerald-900",
      rows: [
        {
          key: "deltaS5225",
          label: "DELTA-S 5225 (for Added Talc/WBS)",
          hint: "5–10% on added Talc/WBS (+ keeps pH/wetting bridged)",
        },
        {
          key: "naoh25",
          label: "25% NaOH solution",
          hint: `Auto: ${evalResult.expectedNaohPct.toFixed(
            2
          )}% (1.5:10 on DS · bridges pH 6–8 → 8.0–8.5)`,
        },
      ],
    },
    {
      groupTitle: "4. Added Humectants (Open-Nozzle Protection)",
      badgeClass: "bg-indigo-50 text-indigo-900",
      rows: [
        {
          key: "peg400",
          label: "PEG 400 (humectant)",
          hint: "Non-volatile · Pair w/ PPG 725 to avoid tip plugs",
        },
        {
          key: "coHumectant",
          label: `${coHumectantType} (co-humectant)`,
          hint:
            coHumectantType === "PPG 725"
              ? "Stops stalactites (Akzo)"
              : "Freeze/thaw stability to -15 °C (Lorama)",
        },
      ],
    },
    {
      groupTitle: "5. Added Defoamer & Biocide",
      badgeClass: "bg-amber-50 text-amber-900",
      rows: [
        { key: "defoamer", label: "Defoamer (e.g. DELTA-FC 1590)", hint: "0.3–1.0% (higher for PG7)" },
        { key: "biocide", label: "Biocide / Preservative", hint: "0.2–0.3% post-mix addition" },
      ],
    },
  ];

  const categories: DifficultyCategory[] = ["EASY", "MEDIUM", "HARD"];
  const refCards = FULL_REF_FORMULAS[spec.studioPigmentId] || [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="pidifine-studio"
        subtitle="Pidifine Paste → POS Machine Colorant Studio · 100% Weight Format · Live Guardrails"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-5 space-y-5">
        {/* Top Conversion Banner */}
        <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              Pidilite Pidifine® Pigment Paste Conversion Workbench
            </div>
            <h1 className="text-base sm:text-lg font-bold mt-0.5">
              Turn In-Plant Pidifine Pastes into Open-Nozzle POS Machine Colorants
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Treats pre-milled Pidifine paste as an Akzo-style <strong>Strong Base</strong>, budgets Pidifine&apos;s inherited solids &amp; water automatically, and enforces all patent limits.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <a
              href={encodeURI("/PDFs/Pidilite Pigment Pastes/pidilite brouchure.jpg")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold px-2.5 py-1.5 rounded-lg"
            >
              Brochure 1 <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={encodeURI("/PDFs/Pidilite Pigment Pastes/pidilite brouchure-2.jpg")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold px-2.5 py-1.5 rounded-lg"
            >
              Brochure 2 <ExternalLink className="w-3 h-3" />
            </a>
            <Link
              href="/pidifine-extender"
              className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3 py-1.5 rounded-lg"
            >
              Single Extender-Base Mode <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/studio"
              className="inline-flex items-center gap-1 bg-teal-600 hover:bg-teal-500 text-white font-semibold px-3 py-1.5 rounded-lg"
            >
              Dry Pigment Studio <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Main 3-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT SIDEBAR: 12 Pidifine Pastes */}
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-between">
              <span>Select Pidifine Paste ({PIDIFINE_PASTES.length})</span>
              <span className="text-[10px] font-normal text-teal-300">Water-Base</span>
            </div>
            <div className="p-2.5 space-y-3 max-h-[420px] lg:max-h-[82vh] overflow-y-auto">
              {categories.map((cat) => {
                const items = PIDIFINE_PASTES.filter((p) => p.category === cat);
                const meta = CATEGORY_META[cat];
                return (
                  <div key={cat}>
                    <div
                      className={`text-[10px] font-bold px-2.5 py-1 rounded border mb-1.5 ${meta.badge}`}
                    >
                      {meta.label}
                    </div>
                    <div className="space-y-1">
                      {items.map((p) => {
                        const active = p.id === spec.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => selectPaste(p)}
                            className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 transition cursor-pointer ${
                              active
                                ? "bg-teal-50 border border-teal-500 shadow-xs"
                                : "hover:bg-slate-50 border border-transparent"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-4 h-4 rounded-md border border-black/15 shrink-0"
                                style={{ backgroundColor: p.swatchHex }}
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {p.pidifineCode} · {p.pigmentCode}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  Pig: {p.brochurePigmentRange} · Sol: {p.pdfSolidsRange}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                                p.applicationGrade.startsWith("Ext")
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {p.applicationGrade.startsWith("Ext") ? "EXT" : "INT"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* CENTER WORKBENCH: Formulation Inputs & Inherited Paste Breakdown */}
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-6 h-6 rounded-lg border border-black/20 shrink-0"
                  style={{ backgroundColor: spec.swatchHex }}
                />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {spec.pidifineCode} — {spec.pigmentCode} ({spec.name})
                  </h2>
                  <div className="text-[11px] text-slate-500">
                    SG: {spec.densityRange} · pH {spec.phRange} · Light: {spec.lightfastness} · Weather:{" "}
                    {spec.weatherfastness}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={encodeURI(spec.pdfPath)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white border border-teal-300 text-teal-800 px-2 py-1 rounded-md hover:bg-teal-50"
                >
                  {spec.hasIndividualPdf ? "Open PDF" : "Brochure"} <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={resetWeights}
                  className="flex items-center gap-1 text-[11px] font-semibold bg-white border border-slate-300 px-2 py-1 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>

            {/* Live Breakdown of Selected Pidifine Paste Assumption */}
            <div className="px-4 py-2.5 bg-teal-50/60 border-b border-teal-200 space-y-2 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="bg-white border border-teal-200 rounded-lg px-2 py-1">
                  <div className="text-[9px] text-slate-500 uppercase">Actual Pigment</div>
                  <div className="font-mono font-bold text-teal-900">
                    {evalResult.actualPigmentPct.toFixed(2)}%
                  </div>
                </div>
                <div className="bg-white border border-teal-200 rounded-lg px-2 py-1">
                  <div className="text-[9px] text-slate-500 uppercase">Inherited Solids</div>
                  <div className="font-mono font-bold text-indigo-800">
                    {evalResult.inheritedSolidsPct.toFixed(2)}%
                  </div>
                </div>
                <div className="bg-white border border-teal-200 rounded-lg px-2 py-1">
                  <div className="text-[9px] text-slate-500 uppercase">Total Batch H₂O</div>
                  <div className="font-mono font-bold text-sky-800">
                    {evalResult.totalWaterPct.toFixed(1)}%
                  </div>
                </div>
                <div className="bg-white border border-teal-200 rounded-lg px-2 py-1">
                  <div className="text-[9px] text-slate-500 uppercase">Est. Final SG</div>
                  <div className="font-mono font-bold text-slate-900">
                    {evalResult.estDensity.toFixed(2)} g/cm³
                  </div>
                </div>
              </div>

              {/* Editable Lot Assumptions (Brochure Pig% & PDF Solids%) */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <label className="block">
                  <span className="text-[10px] font-bold text-slate-600 block">
                    Lot Pigment % (Brochure: {spec.brochurePigmentRange})
                  </span>
                  <input
                    type="number"
                    step={0.5}
                    min={1}
                    max={90}
                    value={assumedPigPct}
                    onChange={(e) => setAssumedPigPct(Math.max(1, Number(e.target.value) || 10))}
                    className="w-full border border-teal-300 bg-white rounded px-2 py-1 font-mono text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold text-slate-600 block">
                    Lot Solids % (PDF: {spec.pdfSolidsRange})
                  </span>
                  <input
                    type="number"
                    step={0.5}
                    min={1}
                    max={95}
                    value={assumedSolidsPct}
                    onChange={(e) =>
                      setAssumedSolidsPct(Math.max(assumedPigPct, Number(e.target.value) || 20))
                    }
                    className="w-full border border-teal-300 bg-white rounded px-2 py-1 font-mono text-xs"
                  />
                </label>
              </div>
            </div>

            {/* Studio Controls */}
            <div className="p-4 border-b border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Batch Size (g)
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

            {/* Quick Batch Buttons */}
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center gap-1.5 text-[11px]">
              {[100, 500, 1000, 5000].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setBatchSizeG(s)}
                  className={`px-2 py-0.5 rounded font-mono cursor-pointer border ${
                    batchSizeG === s
                      ? "bg-teal-600 text-white border-teal-600"
                      : "bg-white text-slate-700 border-slate-300"
                  }`}
                >
                  {s >= 1000 ? `${s / 1000} kg` : `${s} g`}
                </button>
              ))}
              <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                <button
                  type="button"
                  onClick={autoDsAndNaoh}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold hover:bg-emerald-100 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" /> Auto DS+NaOH
                </button>
                <button
                  type="button"
                  onClick={autoNaoh}
                  className="px-2 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200 font-semibold hover:bg-teal-100 cursor-pointer"
                >
                  Auto NaOH
                </button>
                <button
                  type="button"
                  onClick={() => setUsePreGel((v) => !v)}
                  className={`px-2 py-1 rounded border font-semibold cursor-pointer ${
                    usePreGel
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                  }`}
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
                          row.accent ? "bg-teal-50/40" : ""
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
                            value={weights[row.key]}
                            onChange={(e) => updateField(row.key, e.target.value)}
                            className="w-full text-right font-mono text-xs border border-slate-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-teal-500"
                          />
                        </div>
                        <div className="col-span-3 text-right font-mono text-xs font-semibold text-slate-700">
                          {grams(weights[row.key])} g
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wide bg-sky-100/80 text-sky-900 border-t border-sky-200">
                6. Added Free DM Water Balance (Separate From Paste H₂O)
              </div>
              <div
                className={`px-4 py-2.5 grid grid-cols-12 items-center ${
                  freeWaterShownPct < 0 ? "bg-red-50 text-red-900" : "bg-sky-50/60 text-slate-900"
                }`}
              >
                <div className="col-span-6">
                  <div className="text-xs font-bold">
                    {usePreGel ? "Free Added DM Water (excl. pre-gel)" : "Added Free DM Water (auto)"}
                  </div>
                  <div className="text-[10px] text-slate-600">
                    {usePreGel
                      ? `Use ${grams(preGelPct)} g 8% WBS pre-gel (carries ${grams(preGelWaterPct)} g H₂O)`
                      : `+ ${grams(evalResult.inheritedWaterPct)} g inside ${spec.pidifineCode} = ${grams(evalResult.totalWaterPct)} g total H₂O`}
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

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
              <span>
                Particulate Solids: <strong>{evalResult.totalParticulateSolidsPct.toFixed(1)}%</strong> · Total{" "}
                <strong>{(100 - evalResult.totalWaterPct).toFixed(1)}%</strong> non-volatile
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-lg cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
            </div>
          </section>

          {/* RIGHT PANEL: Live Caution Engine */}
          <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-teal-400" />
                Live Pidifine Conversion Guardrails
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
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900">
                      {c.status === "PASS" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      {c.status === "WARN" && <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                      {c.status === "FAIL" && <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />}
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
          </section>
        </div>

        {/* BOTTOM ROW 1: Why Conversion Works + Exact Mixing Order */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Info className="w-4 h-4 text-teal-600" />
              How to Convert {spec.pidifineCode} ({spec.pigmentCode}) Into a POS Colorant
            </div>
            <p className="text-xs text-slate-700 leading-relaxed bg-teal-50/60 border border-teal-100 rounded-lg p-3">
              {spec.conversionSummary}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3">
                <div className="font-bold text-amber-900 mb-1.5">⚠ Must Handle</div>
                <ul className="space-y-1 text-slate-700 list-disc pl-4">
                  {spec.mustHandle.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3">
                <div className="font-bold text-emerald-900 mb-1.5">✓ Don&apos;t Worry About</div>
                <ul className="space-y-1 text-slate-700 list-disc pl-4">
                  {spec.dontWorryAbout.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-3">
            <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-teal-600" />
              Exact 5-Step Let-Down Mixing Order ({batchSizeG} g Batch — Zero Bead Mill Needed!)
            </div>
            <ol className="space-y-2 text-xs text-slate-700">
              {[
                `Pre-mix free liquids (3 min): ${grams(freeWaterShownPct)} g Free DM Water + ${grams(weights.peg400)} g PEG 400 + ${grams(weights.coHumectant)} g ${coHumectantType} + ${grams(weights.defoamer)} g Defoamer.`,
                `Hydrate clay thickener (5 min): Disperse ${grams(weights.bentoneWbs)} g Bentone WBS${weights.hec > 0 ? ` + ${grams(weights.hec)} g HEC` : ""} under medium-high shear (or add ${grams(preGelPct)} g of 8% Bentone WBS Pre-Gel).`,
                `Activate DELTA-S 5225 (2 + 5 min): Add ${grams(weights.deltaS5225)} g DELTA-S 5225 (turns milky), then slowly add ${grams(weights.naoh25)} g 25% NaOH until CLEAR RED-TRANSPARENT (pH 8.0–8.5).`,
                `${weights.talc + weights.kaolin > 0 ? `Disperse Extenders (15 min @ 1000 rpm): Add ${weights.talc > 0 ? `${grams(weights.talc)} g Talc (${talcGrade === "2um" ? "2 µm" : "5 µm"})` : ""}${weights.kaolin > 0 ? ` + ${grams(weights.kaolin)} g Kaolin` : ""}; verify Hegman < 10 µm.` : `No Talc step needed for iron oxide — pre-gel + neutralized base is ready.`}`,
                `Gradually blend ${grams(weights.pasteWt)} g Pidifine ${spec.pidifineCode} + ${grams(weights.biocide)} g Biocide (500–800 rpm, 15 min — follow Akzo Ex. 9 anti-shock staged addition!). Verify final pH 8.0–8.8, Stormer 60–90 KU (≤ 120 KU cold), rub-up & 24 h Sand Trail.`,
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

        {/* BOTTOM ROW 2: Overall Pidifine Conversion Playbook (Solids, Density, VOC, Water, pH, Viscosity) */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-slate-900 text-white flex items-center gap-2 text-sm font-bold">
            <Beaker className="w-4 h-4 text-teal-300" />
            Overall Pidifine Conversion Rules — Pigment % vs. Solids %, Density, VOC, Water, pH &amp; Viscosity
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
              <div className="font-bold text-slate-900">1. Why Brochure Pigment % ≠ PDF % Solids</div>
              <p className="text-slate-700 leading-relaxed">{PIDIFINE_OVERALL_HINTS.brochureVsPdf}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
              <div className="font-bold text-slate-900">2. What Density (g/cm³) Proves</div>
              <p className="text-slate-700 leading-relaxed">{PIDIFINE_OVERALL_HINTS.densityClue}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
              <div className="font-bold text-slate-900">3. SDS Viscosity @ 30 °C → POS 60–90 KU Target</div>
              <p className="text-slate-700 leading-relaxed">{PIDIFINE_OVERALL_HINTS.noViscosityInPdf}</p>
            </div>
            <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3 space-y-1">
              <div className="font-bold text-amber-950">4. Water-Base Only &amp; Non-Hazardous SDS</div>
              <p className="text-slate-700 leading-relaxed">{PIDIFINE_OVERALL_HINTS.waterBaseAndVoc}</p>
            </div>
            <div className="bg-teal-50/70 border border-teal-200 rounded-lg p-3 space-y-1 md:col-span-2">
              <div className="font-bold text-teal-950">5. pH &amp; SDS Sec. X (No Amines / Ammonia) + Zero-Mill Order</div>
              <p className="text-slate-700 leading-relaxed">{PIDIFINE_OVERALL_HINTS.phAndMixing}</p>
            </div>
          </div>
        </section>

        {/* BOTTOM ROW 3: Exact Specs (A & B) vs. Formulator Assumptions (C) */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-300" />
              Exact Specs (A &amp; B) vs. Formulator Assumptions ({spec.pidifineCode} · {spec.pigmentCode})
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <a
                href={encodeURI(spec.pdfPath)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-teal-600 hover:bg-teal-500 text-white font-semibold px-2.5 py-1 rounded"
              >
                {spec.hasIndividualPdf ? `Open ${spec.pidifineCode} TDS` : "Open Brochure 2 JPG"}{" "}
                <ExternalLink className="w-3 h-3" />
              </a>
              {PIDIFINE_RAW_EVIDENCE[spec.id]?.sdsPath && (
                <a
                  href={encodeURI(PIDIFINE_RAW_EVIDENCE[spec.id].sdsPath!)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-2.5 py-1 rounded"
                >
                  Open {spec.pidifineCode} SDS <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <a
                href={encodeURI("/PDFs/Pidilite Pigment Pastes/pidilite brouchure.jpg")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded"
              >
                Brochure 1 <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={encodeURI("/PDFs/Pidilite Pigment Pastes/pidilite brouchure-2.jpg")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded"
              >
                Brochure 2 <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="p-4 space-y-4">
            {/* A & B: Strictly 100% Real Printed Data From PDF & Brochure */}
            {PIDIFINE_RAW_EVIDENCE[spec.id] && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                  {/* A. Real PDF & SDS Specs ONLY */}
                  <div className="border border-sky-200 bg-sky-50/40 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sky-950">
                        A. Exact Real Specs From Website PDF &amp; SDS ({spec.pidifineCode})
                      </span>
                      <span className="text-[10px] font-bold bg-sky-100 text-sky-900 px-2 py-0.5 rounded">
                        {PIDIFINE_RAW_EVIDENCE[spec.id].sdsCode
                          ? `TDS + ${PIDIFINE_RAW_EVIDENCE[spec.id].sdsCode}`
                          : spec.hasIndividualPdf
                          ? "100% Printed PDF"
                          : "Brochure Only"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <span className="block font-sans text-[9px] text-slate-500">% Solid Content (PDF)</span>
                        <strong>{spec.pdfSolidsRange}</strong>
                      </div>
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <span className="block font-sans text-[9px] text-slate-500">Density (PDF)</span>
                        <strong>{spec.densityRange}</strong>
                      </div>
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <span className="block font-sans text-[9px] text-slate-500">pH (PDF &amp; SDS)</span>
                        <strong>{spec.phRange}</strong>
                      </div>
                      <div className="bg-white border border-sky-200 rounded px-2 py-1">
                        <span className="block font-sans text-[9px] text-slate-500">Light / Weather</span>
                        <strong>{spec.lightfastness}</strong>
                      </div>
                      <div className="bg-white border border-sky-200 rounded px-2 py-1 col-span-2 sm:col-span-2">
                        <span className="block font-sans text-[9px] text-slate-500">Viscosity @ 30 °C (SDS Sec. IX)</span>
                        <strong className="text-indigo-900">{PIDIFINE_RAW_EVIDENCE[spec.id].sdsViscosity30C}</strong>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-700">
                      <strong>PDF Key Features:</strong> {PIDIFINE_RAW_EVIDENCE[spec.id].pdfKeyFeatures}
                    </div>
                    <div className="text-[11px] text-slate-700 bg-white/90 border border-indigo-200 rounded px-2 py-1">
                      <strong>SDS Clue (Sec. II / III / X):</strong>{" "}
                      {PIDIFINE_RAW_EVIDENCE[spec.id].sdsCompatibilityNote}
                    </div>
                    <div className="text-[10px] bg-white/80 border border-sky-200 rounded px-2 py-1 text-slate-600">
                      <strong>Still Not Printed in TDS/SDS:</strong> Exact pigment %, exact glycol/surfactant wt%, and Hegman particle size.
                    </div>
                  </div>

                  {/* B. Real Physical Brochure Image Specs ONLY */}
                  <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-emerald-950">
                        B. Exact Real Specs Taken From Brochure Images ({spec.pidifineCode})
                      </span>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                        {PIDIFINE_RAW_EVIDENCE[spec.id].brochurePage.split(" ")[0]} {PIDIFINE_RAW_EVIDENCE[spec.id].brochurePage.split(" ")[1]}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                      <div className="bg-white border border-emerald-200 rounded px-2 py-1">
                        <span className="block font-sans text-[9px] text-slate-500">Brochure Pigment %</span>
                        <strong className="text-teal-800">{spec.brochurePigmentRange}</strong>
                      </div>
                      <div className="bg-white border border-emerald-200 rounded px-2 py-1">
                        <span className="block font-sans text-[9px] text-slate-500">5% / 2% Swatches</span>
                        <strong>Full + Reduction</strong>
                      </div>
                      <div className="bg-white border border-emerald-200 rounded px-2 py-1">
                        <span className="block font-sans text-[9px] text-slate-500">Target POS Role</span>
                        <strong>{spec.applicationGrade}</strong>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-700">
                      <strong>Brochure Margin &amp; Text:</strong>{" "}
                      {PIDIFINE_RAW_EVIDENCE[spec.id].brochureMarginNote}
                    </div>
                    <div className="text-[11px] text-slate-700">
                      <strong>Leaflet Fastness Table:</strong> Lightfastness{" "}
                      <strong>{spec.lightfastness}</strong> · Weatherfastness{" "}
                      <strong>{spec.weatherfastness}</strong> (matches PDF ratings).
                    </div>
                    <div className="text-[10px] bg-white/80 border border-emerald-200 rounded px-2 py-1 text-slate-600">
                      <strong>Not Printed on Brochure:</strong> % Total Solids, non-pigment additives, glycol/humectant %, water %, viscosity, or density.
                    </div>
                  </div>
                </div>

                {/* C. Real Values vs. What We Are Assuming (Live Formula Breakdown) */}
                {(() => {
                  const safeSolids = Math.max(assumedPigPct, assumedSolidsPct);
                  const gapPct = Number((safeSolids - assumedPigPct).toFixed(1));
                  const pasteWaterPct = Number((100 - safeSolids).toFixed(1));
                  const assumedSurfInGapPaste = Number((gapPct * 0.6).toFixed(1));
                  const assumedGlycolInGapPaste = Number((gapPct * 0.4).toFixed(1));
                  const batchSurfFromPaste = Number((evalResult.inheritedSolidsPct * 0.6).toFixed(2));
                  const batchGlycolFromPaste = Number((evalResult.inheritedSolidsPct * 0.4).toFixed(2));

                  return (
                    <div className="border-2 border-amber-300 bg-amber-50/35 rounded-xl p-4 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-bold text-amber-950 text-sm">
                          C. Real Known Values vs. What We Are Assuming Inside This Formula ({spec.pidifineCode} · {spec.pigmentCode})
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-amber-100 border border-amber-300 text-amber-950 px-2.5 py-0.5 rounded-full">
                          Live Basis: {weights.pasteWt.toFixed(1)}% {spec.pidifineCode} in {batchSizeG}g Batch
                        </span>
                      </div>

                      {/* Two Columns: 100% Real vs. Assumed Decomposition */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {/* Left: Real Knowns */}
                        <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                          <div className="font-bold text-slate-900 flex items-center justify-between">
                            <span>1. What Is 100% Real (Directly Measured / Printed)</span>
                            <span className="text-[10px] bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded font-semibold">
                              FACT
                            </span>
                          </div>
                          <ul className="space-y-1.5 text-[11px] text-slate-700 list-disc pl-4">
                            <li>
                              <strong>Printed Pigment Range:</strong>{" "}
                              <span className="font-mono font-semibold">{spec.brochurePigmentRange}</span> pure{" "}
                              {spec.pigmentCode} (from Brochure).
                            </li>
                            <li>
                              <strong>Printed % Solid Content:</strong>{" "}
                              <span className="font-mono font-semibold">{spec.pdfSolidsRange}</span> non-volatile mass
                              remaining after drying at 105–110 °C
                              {spec.hasIndividualPdf ? " (from PDF)." : " (missing PDF — est. only!)."}
                            </li>
                            <li>
                              <strong>Non-Pigment Gap Exists:</strong> Solids % − Pigment % ={" "}
                              <span className="font-mono font-semibold text-indigo-800">~{gapPct}%</span> real extra
                              non-volatile matter inside the paste besides dry pigment.
                            </li>
                            <li>
                              <strong>Physical Window:</strong> Density{" "}
                              <span className="font-mono">{spec.densityRange}</span> · pH{" "}
                              <span className="font-mono">{spec.phRange}</span> · <strong>Water base Paints</strong> only.
                            </li>
                            <li>
                              <strong>Missing From Docs (Why We Assume):</strong> Pidilite does not publish exact batch
                              lot % inside the 4–6% band, viscosity (KU), VOC/glycol %, or the chemical ratio between
                              surfactant, humectant, and water.
                            </li>
                          </ul>
                        </div>

                        {/* Right: What We Assume */}
                        <div className="bg-white border border-amber-300 rounded-lg p-3 space-y-2">
                          <div className="font-bold text-amber-950 flex items-center justify-between">
                            <span>2. What We Are Assuming to Formulate Safely</span>
                            <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-semibold">
                              ASSUMPTION
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px] text-center">
                            <div className="bg-teal-50 border border-teal-200 rounded p-1.5">
                              <span className="block font-sans text-[9px] text-slate-500">Pigment (mid)</span>
                              <strong className="text-teal-900">{assumedPigPct.toFixed(1)}%</strong>
                              <span className="block text-[9px] text-slate-500">→ {grams(evalResult.actualPigmentPct)} g</span>
                            </div>
                            <div className="bg-indigo-50 border border-indigo-200 rounded p-1.5">
                              <span className="block font-sans text-[9px] text-slate-500">Assumed Surf (60%)</span>
                              <strong className="text-indigo-900">~{assumedSurfInGapPaste}%</strong>
                              <span className="block text-[9px] text-slate-500">→ {grams(batchSurfFromPaste)} g</span>
                            </div>
                            <div className="bg-violet-50 border border-violet-200 rounded p-1.5">
                              <span className="block font-sans text-[9px] text-slate-500">Assumed Glycol (40%)</span>
                              <strong className="text-violet-900">~{assumedGlycolInGapPaste}%</strong>
                              <span className="block text-[9px] text-slate-500">→ {grams(batchGlycolFromPaste)} g</span>
                            </div>
                            <div className="bg-sky-50 border border-sky-200 rounded p-1.5">
                              <span className="block font-sans text-[9px] text-slate-500">Assumed Water</span>
                              <strong className="text-sky-900">~{pasteWaterPct}%</strong>
                              <span className="block text-[9px] text-slate-500">→ {grams(evalResult.inheritedWaterPct)} g</span>
                            </div>
                          </div>
                          <ul className="space-y-1 text-[11px] text-slate-700 list-disc pl-4">
                            <li>
                              <strong>Midpoint Lot Assumption:</strong> Using{" "}
                              <span className="font-mono">{assumedPigPct.toFixed(1)}%</span> pig &amp;{" "}
                              <span className="font-mono">{safeSolids.toFixed(1)}%</span> solids (editable at top) →{" "}
                              <span className="font-mono">{weights.pasteWt.toFixed(1)}%</span> paste supplies{" "}
                              <strong>{evalResult.actualPigmentPct.toFixed(2)}%</strong> {spec.pigmentCode}.
                            </li>
                            <li>
                              <strong>Difference ({gapPct}%) = Assumed Additives + Glycol:</strong> Treated conservatively as{" "}
                              <strong>60% dispersant/surfactant</strong> ({batchSurfFromPaste.toFixed(2)}% in batch) +{" "}
                              <strong>40% non-volatile glycol/humectant buffer</strong> ({batchGlycolFromPaste.toFixed(2)}%
                              in batch); 100% ({evalResult.inheritedSolidsPct.toFixed(2)}%) counts inside Akzo&apos;s ≤ 28%
                              plasticizer limit.
                            </li>
                            <li>
                              <strong>Remainder ({pasteWaterPct}%) = Assumed Water (0% Volatile VOC):</strong> Modeled as{" "}
                              <strong>{evalResult.inheritedWaterPct.toFixed(2)}% paste water</strong> +{" "}
                              {freeWaterShownPct.toFixed(2)}% added DM water = {evalResult.totalWaterPct.toFixed(1)}% total water
                              (if Pidilite used volatile EG/PG, check SDS or lab 110 °C drying test).
                            </li>
                            <li>
                              <strong>Rheology &amp; Nozzle Gap Covered by Add-Ons:</strong> Because PDF gives no KU viscosity
                              and pH is 6–8, we add{" "}
                              <span className="font-mono">{weights.bentoneWbs.toFixed(2)}%</span> WBS (to hit 60–90 KU |{" "}
                              <span className="font-mono">ViscoQC ~1,200–3,500 @ 10 rpm → ~350–950 mPa·s @ 100 rpm</span>),{" "}
                              <span className="font-mono">{weights.talc.toFixed(1)}%</span> Talc +{" "}
                              <span className="font-mono">{(weights.peg400 + weights.coHumectant).toFixed(1)}%</span>{" "}
                              PEG 400/{coHumectantType}, and NaOH-neutralized DELTA-S 5225 (pH 8.0–8.5).
                            </li>
                          </ul>
                        </div>
                      </div>

                      {/* Pigment-Specific Assumption Hint & Density Proof */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-[11px]">
                        <div className="bg-white border border-amber-200 rounded-lg px-3 py-2 text-slate-700">
                          <strong className="text-amber-950">
                            Density Proof ({spec.pidifineCode} · {spec.pigmentCode}):
                          </strong>{" "}
                          {PIDIFINE_RAW_EVIDENCE[spec.id].derivedCompositionNote}
                        </div>
                        <div className="bg-teal-900 text-slate-100 rounded-lg px-3 py-2">
                          <strong className="text-teal-200">
                            Formulating Basis Hint for {spec.pidifineCode} ({spec.pigmentCode}):
                          </strong>{" "}
                          {PIDIFINE_RAW_EVIDENCE[spec.id].assumptionFormulationHint}
                        </div>
                      </div>

                      <div className="bg-white/90 border border-slate-200 rounded-lg px-3 py-1.5 text-[11px] text-slate-600">
                        <strong>How to turn assumptions into 100% real numbers in your lab:</strong> Dry ~2 g of{" "}
                        {spec.pidifineCode} in a lab oven at 105–110 °C for 1 h (= true % Solid Content), check paste pH, and adjust{" "}
                        <strong>Lot Pigment %</strong> &amp; <strong>Lot Solids %</strong> at the top of the studio.
                      </div>
                    </div>
                  );
                })()}
              </>
            )}

            {/* Complete 12-Paste Raw Spec Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full min-w-[820px] text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2 px-3">Code</th>
                    <th className="py-2 px-2">Pigment</th>
                    <th className="py-2 px-2 text-right">Brochure Pig %</th>
                    <th className="py-2 px-2 text-right">PDF Solids %</th>
                    <th className="py-2 px-2 text-right">Diff (Additives)</th>
                    <th className="py-2 px-2 text-right">Density (g/cm³)</th>
                    <th className="py-2 px-2">Viscosity @ 30 °C (SDS)</th>
                    <th className="py-2 px-2 text-center">pH</th>
                    <th className="py-2 px-2">Light / Weather</th>
                    <th className="py-2 px-3 text-right">POS Paste Dose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PIDIFINE_PASTES.map((p) => {
                    const active = p.id === spec.id;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => selectPaste(p)}
                        className={`cursor-pointer ${
                          active ? "bg-teal-50 font-semibold" : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="py-1.5 px-3 font-mono font-bold text-slate-900">
                          {p.pidifineCode}
                        </td>
                        <td className="py-1.5 px-2">{p.pigmentCode}</td>
                        <td className="py-1.5 px-2 text-right font-mono text-teal-800">
                          {p.brochurePigmentRange}
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono">{p.pdfSolidsRange}</td>
                        <td className="py-1.5 px-2 text-right font-mono text-indigo-800">
                          {p.hasIndividualPdf
                            ? `~${(p.defaultAssumedSolidsPct - p.defaultAssumedPigmentPct).toFixed(1)}%`
                            : "—"}
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono">{p.densityRange}</td>
                        <td className="py-1.5 px-2 font-mono text-[11px] text-indigo-900">
                          {PIDIFINE_RAW_EVIDENCE[p.id]?.sdsViscosity30C ?? "—"}
                        </td>
                        <td className="py-1.5 px-2 text-center font-mono">{p.phRange}</td>
                        <td className="py-1.5 px-2 text-[11px]">
                          L: {p.lightfastness} · W: {p.weatherfastness}
                        </td>
                        <td className="py-1.5 px-3 text-right font-mono text-teal-900 font-bold">
                          {p.recommended.pasteWt.toFixed(0)} wt%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Extra Brochure Grades Note */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-[11px] text-slate-700">
              <strong>Other Brochure Grades Not Selected for MC:</strong>{" "}
              {PIDIFINE_OTHER_BROCHURE_GRADES.map(
                (g) => `${g.code} (${g.ci}: ${g.pigPct}, L:${g.light}, W:${g.weather} — ${g.note})`
              ).join(" · ")}
            </div>
          </div>
        </section>

        {/* BOTTOM ROW 4: Patent & Delta Benchmark Formulations + Strategy Bridge */}
        {refCards.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-slate-900 text-white text-sm font-bold flex flex-wrap items-center justify-between gap-2">
              <span>
                Patent &amp; Delta Benchmark Formulations for {spec.pigmentCode} (What They Did vs. What We Are Achieving)
              </span>
              <Link
                href={`/studio?pigment=${spec.studioPigmentId}`}
                className="text-[11px] font-semibold bg-teal-600 hover:bg-teal-500 text-white px-2.5 py-1 rounded"
              >
                Formulate {spec.pigmentCode} From Dry Powder ↗
              </Link>
            </div>

            {/* Strategy Comparison Strip: Pidilite vs Patents/Delta vs Our Goal */}
            <div className="p-4 border-b border-slate-200 bg-teal-50/40 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                <div className="font-bold text-slate-900">1. What Pidilite Did (Pidifine Series)</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  Supplied ultra-concentrated waterborne factory pastes ({spec.brochurePigmentRange} pigment,{" "}
                  {spec.pdfSolidsRange} total solids, pH {spec.phRange}) with minimal/zero mineral extender—just like Akzo&apos;s Strong Bases. Great tint strength, but dries/plugs or settles if poured straight into POS canisters.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                <div className="font-bold text-slate-900">2. What Patents &amp; Delta Do Below</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Akzo / Valspar / Lorama / Delta:</strong> Keep organic pigment at ~8–20% (oxides ~48–56%), add <strong>Talc 2 µm / Kaolin (10–15%) + Bentone WBS (0.2–0.8%)</strong> for body, neutralize dispersant to <strong>pH 8.0–8.5</strong>, and balance <strong>PEG 400 + PPG 725</strong> (13–23.5 wt%, max 28 wt%) for 24+ h open nozzles.
                </p>
              </div>
              <div className="bg-teal-900 text-white rounded-lg p-3 space-y-1">
                <div className="font-bold text-teal-200">3. What We Are Achieving Here</div>
                <p className="text-[11px] text-slate-100 leading-relaxed">
                  We take Pidifine <strong>{spec.pidifineCode}</strong> as a pre-milled Strong Base, let it down with{" "}
                  <strong>Talc 2 µm + Bentone WBS + neutralized DELTA-S 5225 + PEG 400/PPG 725</strong>, and auto-account for Pidifine&apos;s inherited solids &amp; water—reaching full POS open-nozzle stability (<strong>60–90 KU</strong>, pH 8.0–8.8) with <strong>0 bead-mill passes</strong>!
                </p>
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
              {refCards.map((card) => (
                <RefFormulaCard
                  key={`${card.source}-${card.docRef}`}
                  pigmentId={spec.studioPigmentId}
                  card={card}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
