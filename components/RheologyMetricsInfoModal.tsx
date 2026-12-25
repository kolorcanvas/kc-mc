"use client";

import React, { useEffect } from "react";
import { Info, X } from "lucide-react";

export type RheologyHelpTopic = "delta" | "ratio" | "powerLaw" | "yield" | "psd";

interface TopicCard {
  id: RheologyHelpTopic;
  badge: string;
  title: string;
  plainEnglish: string;
  howToRead: Array<{ range: string; meaning: string; tone: "good" | "warn" | "bad" | "info" }>;
  formulationHints: string[];
  yourLabExample: string;
}

const TOPIC_CARDS: ReadonlyArray<TopicCard> = [
  {
    id: "delta",
    badge: "Δ% vs Base (10 / Mid / 100)",
    title: "1. Δ% vs Base (10 / Mid / 100) — Drift & Recipe Shift Check",
    plainEnglish:
      "Shows the exact percentage difference between a batch (or Day-7 jar / temperature projection / competitor sample) and your chosen Baseline at 3 speeds: Rest (10 rpm), Mid-Pump (30–50 rpm), and Fast Nozzle Flow (100 rpm).",
    howToRead: [
      { range: "Within ±10%", meaning: "Stable / Locked — negligible drift over storage or batch-to-batch.", tone: "good" },
      { range: "±10% to ±20%", meaning: "Watch Zone — mild thickening, water loss, or early clay relaxation.", tone: "warn" },
      { range: "> ±20%", meaning: "Significant Shift — real formulation gap or storage instability.", tone: "bad" },
    ],
    formulationHints: [
      "10 rpm drops -15% to -30% over days → Bentone WBS gel is weakening or PPG 725 is bleeding out (settling warning!).",
      "10 rpm climbs +20%+ over days → Post-hydration clay rebuild, evaporation, or incompatible paste/surfactant interaction.",
      "100 rpm drops -20% below spec (e.g. 5 µm 891.6 vs 2 µm 1,074) → Too watery under nozzle pump stroke; risk of weeping after adding liquid Pidifine paste.",
    ],
    yourLabExample:
      "Your 2 µm Base (83 MCB) reads +25.3% / +20.1% / +20.5% vs 5 µm (84 MCB) — meaning +25% stronger anti-settling hold at rest without hurting pumpability.",
  },
  {
    id: "ratio",
    badge: "10 ÷ 100 Ratio",
    title: "2. 10 ÷ 100 (Shear-Thinning Ratio) — \"Ketchup at Rest, Syrup When Pumped\"",
    plainEnglish:
      "Simply divides slow viscosity (10 rpm sitting still in the canister) by fast viscosity (100 rpm pushed by the machine piston). A higher ratio means the paste stands firm against gravity at rest, then collapses smoothly when pumped.",
    howToRead: [
      { range: "1.0 – 1.5 : 1", meaning: "Newtonian (like water / pure PEG) — particles settle fast & nozzles drip.", tone: "bad" },
      { range: "2.5 – 6.0 : 1", meaning: "POS Colorant & Universal Base Sweet Spot — zero settling + clean pump flow.", tone: "good" },
      { range: "> 7.5 : 1", meaning: "Very Stiff Gel (e.g., 8% WBS Pre-Gel = 9.48:1) — great stock gel, too stiff un-diluted for small pumps.", tone: "warn" },
    ],
    formulationHints: [
      "Ratio too low (< 2.5 : 1) → Add Bentone WBS 8% Pre-Gel (ensure ≥ 48 h hydration) or replace coarse 5 µm Talc with finer 2 µm Talc.",
      "Ratio too high (> 7 : 1) → Trim WBS Pre-Gel (e.g. 1.6% → 1.35%), increase DELTA-S 5225 slightly, or add free DM water.",
    ],
    yourLabExample:
      "8% WBS Pre-Gel stock = 9.48:1 (pure clay skeleton) · 2 µm Base = 4.25:1 · 5 µm Base = 4.08:1 · Asian Paints Deep Blue = 3.81:1.",
  },
  {
    id: "powerLaw",
    badge: "Power-Law n (& K)",
    title: "3. Power-Law n (& Consistency K) — How Predictably It Thins Under Pump Speed",
    plainEnglish:
      "Fits all 10 speeds (10 → 100 rpm) to η = K × rpm^(n−1). Ignore the formula: 'n' is simply a 0-to-1 curve-shape score showing how strongly the fluid breaks under shear. 'K' is projected body at 1 rpm, and R² checks scan smoothness.",
    howToRead: [
      { range: "n = 0.30 – 0.55", meaning: "Ideal Machine Colorant — thins smoothly at higher rpm without stalling valves at 200–300 rpm.", tone: "good" },
      { range: "n < 0.25", meaning: "Plug / Gel Flow (8% WBS = 0.028) — holds heavy solids well, but watch pump cavitation if too stiff.", tone: "warn" },
      { range: "n > 0.70 – 1.0", meaning: "Near-Newtonian / Runny — viscosity stays almost flat with speed; heavy pigments will sink.", tone: "bad" },
    ],
    formulationHints: [
      "Want lower 'n' (stronger rest hold & steeper shear-thinning)? → Increase Bentone WBS or use finer 2 µm Talc.",
      "Want higher 'n' (softer, easier-pumping body)? → Reduce Bentone WBS clay, use more fluid glycol (PEG/PPG), or verify DELTA-S 5225 neutralization (pH 8.5–9.5).",
      "Check R²: R² ≥ 0.98 means clean, bubble-free ViscoQC data; lower R² hints at trapped micro-air or spindle wall slip.",
    ],
    yourLabExample:
      "Your 2 µm Base has n = 0.377 (R² = 0.9953) & 5 µm Base has n = 0.390 (R² = 0.9972) — both sit cleanly inside the 0.30–0.55 POS sweet spot.",
  },
  {
    id: "yield",
    badge: "Yield T₀% · Est. KU",
    title: "4. Yield Torque T₀% · Est. KU — Holding Force at Dead Stop & Krebs Thickness",
    plainEnglish:
      "T₀% is the estimated torque (%) still pushing back if the spindle slows to 0 rpm — the 'lock force' holding pigment/talc suspended and stopping nozzle drip. Est. KU converts your 30 rpm scan into classic Stormer Krebs Units used in paint shops.",
    howToRead: [
      { range: "T₀% ≤ 5% (or negative)", meaning: "No Yield Barrier — talc/oxide will settle and open tips may weep.", tone: "bad" },
      { range: "T₀% 12% – 28% (RH4)", meaning: "Strong Suspension & Crisp Cutoff — holds mineral solids at rest without stalling.", tone: "good" },
      { range: "Est. KU: 60–90 / 80–90", meaning: "60–90 KU = POS finish colorant; ~83–86 KU = 40% extender base; >110 KU risks cold stall.", tone: "info" },
    ],
    formulationHints: [
      "T₀% too low (< 10%) → Either Bentone WBS dosage is low, water hardness (> 20 ppm TDS) collapsed clay platelets, or PPG 725 overdosed.",
      "Est. KU > 100–110 in finished POS colorant → Trim WBS Pre-Gel or increase free DM water; cold (< 20 °C) pumping will struggle.",
    ],
    yourLabExample:
      "Switching 5 µm → 2 µm Talc raised Yield T₀% from 17.17% (83 KU) up to 21.09% (86 KU) — giving stronger anti-settling lock with only +3 KU change.",
  },
  {
    id: "psd",
    badge: "PSD / Microns & Hegman",
    title: "5. PSD / Microns (D50 · D97) & Hegman — Valve Wear & Settling Speed",
    plainEnglish:
      "D50 is the middle particle size; D97 is the size of the largest 3% gritty particles (which cause Hegman streaks and scratch dispenser seals). Under Stokes' Law, doubling particle size makes mineral settle 4× faster!",
    howToRead: [
      { range: "D97 ≤ 12.5 µm (Hegman ≥ 7.0)", meaning: "Silky & Valve-Safe — protects 0.015 ml SANTINT A3-Max hummingbird valves & suspends longer.", tone: "good" },
      { range: "D97 19–22 µm (Hegman ~6.2)", meaning: "Coarse Boundary (Talc 2050 N) — faster settling & higher abrasion/clogging risk.", tone: "warn" },
      { range: "Dry Clay ~53 µm / 9 µm", meaning: "Must be wet-sheared / 48 h pre-gelled so platelets exfoliate to < 0.2 µm (WBS) or < 0.1 µm (Attagel).", tone: "info" },
    ],
    formulationHints: [
      "Always inspect D97 (not just D50!): Talc 2 µm D97 = 9.63 µm vs Talc 2050 N D97 = 22.13 µm — more than 2× coarser top-size.",
      "Always target Hegman ≥ 7.0 (≤ 12.5 µm) after HSD dispersion with 10% DELTA-S 5225 on Talc weight.",
    ],
    yourLabExample:
      "2 µm Talc (83 MCB) achieves Hegman 7.0 (≤ 12.5 µm) and 1,074 mPa·s @ 100 rpm; 5 µm 2050 N (84 MCB) streaks at 20–22 µm and drops to 891.6 mPa·s.",
  },
];

export function RheologyInfoButton({
  topic,
  onClick,
  title,
  darkBg = false,
}: {
  topic: RheologyHelpTopic;
  onClick: (topic: RheologyHelpTopic) => void;
  title?: string;
  darkBg?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(topic);
      }}
      title={title || "Explain this metric in plain English"}
      aria-label={title || "Explain this metric in plain English"}
      className={`inline-flex items-center justify-center w-4 h-4 rounded-full align-middle ml-1 cursor-pointer transition-colors ${
        darkBg
          ? "bg-indigo-800/80 hover:bg-indigo-600 text-indigo-100 border border-indigo-400/50"
          : "bg-indigo-100 hover:bg-indigo-600 text-indigo-800 hover:text-white border border-indigo-300"
      }`}
    >
      <Info className="w-2.5 h-2.5" />
    </button>
  );
}

export function RheologyMetricsInfoModal({
  topic,
  onClose,
  onSelectTopic,
}: {
  topic: RheologyHelpTopic | null;
  onClose: () => void;
  onSelectTopic?: (t: RheologyHelpTopic) => void;
}) {
  useEffect(() => {
    if (!topic) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topic, onClose]);

  if (!topic) return null;

  const toneCls = (tone: "good" | "warn" | "bad" | "info") => {
    if (tone === "good") return "bg-emerald-50 border-emerald-200 text-emerald-950";
    if (tone === "warn") return "bg-amber-50 border-amber-200 text-amber-950";
    if (tone === "bad") return "bg-rose-50 border-rose-200 text-rose-950";
    return "bg-sky-50 border-sky-200 text-sky-950";
  };

  // Show the selected card first so the user immediately sees the answer to the (i) they clicked, followed by the rest
  const orderedCards = [
    ...TOPIC_CARDS.filter((c) => c.id === topic),
    ...TOPIC_CARDS.filter((c) => c.id !== topic),
  ];

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div>
            <div className="text-sm font-bold flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-300" />
              Layman&apos;s Guide to ViscoQC Metrics, Power-Law, Yield &amp; PSD Microns
            </div>
            <div className="text-[11px] text-indigo-200">
              Plain-English explanations &amp; exact formulation adjustments for machine colorants
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-900 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer"
          >
            <X className="w-3.5 h-3.5" /> Close (Esc)
          </button>
        </div>

        {/* Topic Jump Bar */}
        <div className="px-5 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="text-[10.5px] font-bold uppercase text-slate-600 mr-1">Focus Metric:</span>
          {TOPIC_CARDS.map((card) => {
            const active = card.id === topic;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectTopic?.(card.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border transition-colors ${
                  active
                    ? "bg-indigo-700 text-white border-indigo-700"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-indigo-50"
                }`}
              >
                {card.badge}
              </button>
            );
          })}
        </div>

        {/* Cards Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {orderedCards.map((card, idx) => {
            const isPrimary = idx === 0;
            return (
              <div
                key={card.id}
                className={`rounded-xl border p-4 space-y-3 ${
                  isPrimary
                    ? "border-indigo-400 bg-indigo-50/35 ring-2 ring-indigo-200/70"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
                  {isPrimary && (
                    <span className="px-2 py-0.5 rounded bg-indigo-700 text-white text-[10px] font-bold uppercase">
                      Selected
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-800 leading-relaxed">{card.plainEnglish}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {card.howToRead.map((item) => (
                    <div
                      key={item.range}
                      className={`rounded-lg border px-2.5 py-2 text-[11px] ${toneCls(item.tone)}`}
                    >
                      <div className="font-mono font-bold">{item.range}</div>
                      <div className="mt-0.5 leading-snug">{item.meaning}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3 space-y-1">
                  <div className="text-[11px] font-bold text-amber-950 uppercase tracking-wide">
                    Formulation Clues — What to Adjust
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-[11.5px] text-slate-800 leading-snug">
                    {card.formulationHints.map((hint, hi) => (
                      <li key={hi}>{hint}</li>
                    ))}
                  </ul>
                </div>

                <div className="text-[11px] text-indigo-950 bg-white border border-indigo-200 rounded-lg px-3 py-1.5 font-medium">
                  <strong>Your Lab Reference:</strong> {card.yourLabExample}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
