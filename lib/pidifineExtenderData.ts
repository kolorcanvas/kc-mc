import {
  PIDIFINE_PASTES,
  PidifineConversionWeights,
  PidifineSpec,
} from "./pidifineData";

export interface ExtenderBaseFormula {
  id: string;
  name: string;
  description: string;
  talc: number;
  kaolin: number;
  bentoneWbs: number;
  deltaS5225: number;
  naoh25: number;
  peg400: number;
  coHumectant: number;
  defoamer: number;
  biocide: number;
}

export const EXTENDER_BASE_PRESETS: ExtenderBaseFormula[] = [
  {
    id: "universal-40",
    name: "Universal 40% Talc + 1.6% WBS Base (V1 Benchmark · 83 MCB 7.0)",
    description:
      "V1 Benchmark: 40% Talc 2 µm + 1.6% Bentone WBS (20% of 8% Pre-Gel) + DELTA-S 5225 + PEG 400/PPG 725. Note: Day-7 stirred equilibrium (UID 90 @ 26 °C) reached 8,220 → 1,757 mPa·s; high clay body for thin pastes.",
    talc: 40.0,
    kaolin: 0.0,
    bentoneWbs: 1.6,
    deltaS5225: 4.0,
    naoh25: 0.6,
    peg400: 16.0,
    coHumectant: 6.0,
    defoamer: 1.0,
    biocide: 0.4,
  },
  {
    id: "universal-40-v2",
    name: "Universal 40% Talc + 1.25% Pre-Gelled WBS (V2 — 48h Aged Rec.)",
    description:
      "Calibrated from UID 90 equilibrium (8,220 → 1,757 @ 1.6%): trims WBS to 1.25% (15.63% of >=48 h 8% Pre-Gel) so neat base sits near ~4,500–5,800 → ~1,150–1,450 mPa·s, keeping headroom for P 731 / P 768 while dosing Stage-B Pre-Gel only for thin P 791.",
    talc: 40.0,
    kaolin: 0.0,
    bentoneWbs: 1.25,
    deltaS5225: 4.0,
    naoh25: 0.6,
    peg400: 16.0,
    coHumectant: 6.0,
    defoamer: 1.0,
    biocide: 0.4,
  },
  {
    id: "easy-pour-30",
    name: "Easy-Pour 30% Talc + WBS Base",
    description:
      "Lower-viscosity 30% Talc base for easy drum pumping. Dose at 27–40% for organics/blacks (leaves slightly less free water room on P 709 / P 791).",
    talc: 30.0,
    kaolin: 0.0,
    bentoneWbs: 1.2,
    deltaS5225: 3.0,
    naoh25: 0.45,
    peg400: 15.0,
    coHumectant: 6.0,
    defoamer: 0.8,
    biocide: 0.35,
  },
  {
    id: "colourfal-60",
    name: "ColourFal-Style 60% Talc Concentrate",
    description:
      "High-solids 60% Talc concentrate (like ColourFal 900-000 EXT). Dose at just 13–22% and top up extra PEG 400 + PPG 725 in the let-down blend.",
    talc: 60.0,
    kaolin: 0.0,
    bentoneWbs: 1.8,
    deltaS5225: 4.5,
    naoh25: 0.68,
    peg400: 6.0,
    coHumectant: 0.0,
    defoamer: 0.6,
    biocide: 0.3,
  },
  {
    id: "colanyl-ms531-60",
    name: "Colanyl MS 531 Benchmark (60% Talc · 78% Solids · 22% H₂O)",
    description:
      "Matches Sudarshan Colanyl® Extender MS 531 composition (60% Talc extender + 18% polyglycols/dispersant/WBS = 78% solids + 22% Water; target 1.0–2.0 Pa·s viscosity, pH ~9.0–9.5). Dose at 15–22% for organics/black!",
    talc: 60.0,
    kaolin: 0.0,
    bentoneWbs: 0.8,
    deltaS5225: 4.2,
    naoh25: 0.63,
    peg400: 8.5,
    coHumectant: 3.07,
    defoamer: 0.5,
    biocide: 0.3,
  },
];

export const LOW_TINT_25_BASE: ExtenderBaseFormula = {
  id: "low-tint-25",
  name: "Low-Tint (1–5% Paste) 25% Talc Ready Base",
  description:
    "Ready-to-fill 25% Talc 2 µm + 0.65% Bentone WBS + pre-neutralized DELTA-S 5225 + 17.5% PEG 400/PPG 725 base. Drop just 1–5% of ANY Pidifine paste (even Red/Yellow Oxide!) directly into 95–99% of this base — ZERO extra water, PEG, or WBS needed!",
  talc: 25.0,
  kaolin: 0.0,
  bentoneWbs: 0.65,
  deltaS5225: 2.5,
  naoh25: 0.38,
  peg400: 13.0,
  coHumectant: 4.5,
  defoamer: 0.5,
  biocide: 0.3,
};

export interface PidifineExtenderBlend {
  pasteWt: number; // wt% Pidifine paste
  extenderBaseWt: number; // wt% Single Universal Extender Base imported
  extraPeg400: number; // wt% extra PEG 400 trim
  extraCoHumectant: number; // wt% extra PPG 725 / Glycerol trim
  extraWbs: number; // wt% extra dry Bentone WBS (for 0%-Talc iron oxides)
  extraWbsPreGel?: number; // wt% liquid Bentone WBS Pre-Gel added directly to formulation
  extraHec: number; // wt% optional HEC (max 0.5%)
  extraDeltaS: number; // wt% extra DELTA-S 5225 (if adding extra WBS for oxides)
  extraNaoh: number; // wt% extra 25% NaOH
  extraDefoamer: number; // wt% extra defoamer (e.g. PG7)
  extraBiocide: number; // wt% extra biocide
}

/** Recommended 2-Part + Trim blends calibrated for the default Universal 40% Talc + WBS Base */
export const DEFAULT_EXTENDER_BLENDS: Record<string, PidifineExtenderBlend> = {
  // Oxides: 0% Talc Extender Base (use WBS pre-gel only so PR101/PY42 don't exceed 56% solids or dry tips)
  P721: {
    pasteWt: 76.0,
    extenderBaseWt: 0.0,
    extraPeg400: 10.0,
    extraCoHumectant: 3.5,
    extraWbs: 0.0,
    extraWbsPreGel: 7.5, // 7.5% of 8% Pre-Gel (48h) = 0.60% active WBS + 6.90% H2O
    extraHec: 0.0,
    extraDeltaS: 0.5,
    extraNaoh: 0.08,
    extraDefoamer: 0.3,
    extraBiocide: 0.2,
  },
  P701: {
    pasteWt: 84.0,
    extenderBaseWt: 0.0,
    extraPeg400: 8.0,
    extraCoHumectant: 3.0,
    extraWbs: 0.0,
    extraWbsPreGel: 7.5, // 7.5% of 8% Pre-Gel (48h) = 0.60% active WBS + 6.90% H2O
    extraHec: 0.0,
    extraDeltaS: 0.5,
    extraNaoh: 0.08,
    extraDefoamer: 0.3,
    extraBiocide: 0.2,
  },
  // Medium Yellows & Exterior Red
  P709: {
    pasteWt: 66.0,
    extenderBaseWt: 25.0, // supplies 10.0% Talc, 0.40% WBS, 1.0% DS, 4.0% PEG, 1.5% PPG
    extraPeg400: 4.5,
    extraCoHumectant: 2.5,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.25,
    extraBiocide: 0.1,
  },
  P755: {
    pasteWt: 56.0,
    extenderBaseWt: 25.0, // supplies 10.0% Talc, 0.40% WBS, 1.0% DS, 4.0% PEG, 1.5% PPG
    extraPeg400: 6.0,
    extraCoHumectant: 3.0,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.25,
    extraBiocide: 0.1,
  },
  P783: {
    pasteWt: 48.0,
    extenderBaseWt: 27.5, // supplies 11.0% Talc, 0.44% WBS, 1.1% DS, 4.4% PEG, 1.65% PPG
    extraPeg400: 6.1,
    extraCoHumectant: 2.85,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.25,
    extraBiocide: 0.1,
  },
  P705: {
    pasteWt: 42.0,
    extenderBaseWt: 25.0,
    extraPeg400: 7.0,
    extraCoHumectant: 3.5,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.25,
    extraBiocide: 0.1,
  },
  // Hard / High-Tinting Organics & Black
  P748: {
    pasteWt: 36.0,
    extenderBaseWt: 27.5,
    extraPeg400: 6.1,
    extraCoHumectant: 2.85,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.25,
    extraBiocide: 0.1,
  },
  P751: {
    pasteWt: 38.0,
    extenderBaseWt: 27.5,
    extraPeg400: 6.1,
    extraCoHumectant: 2.85,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.25,
    extraBiocide: 0.1,
  },
  P765: {
    pasteWt: 29.0,
    extenderBaseWt: 30.0, // supplies 12.0% Talc, 0.48% WBS, 1.2% DS, 4.8% PEG, 1.8% PPG
    extraPeg400: 6.2,
    extraCoHumectant: 3.0,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.3,
    extraBiocide: 0.13,
  },
  P731: {
    pasteWt: 22.0,
    extenderBaseWt: 30.0,
    extraPeg400: 6.2,
    extraCoHumectant: 3.0,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.5,
    extraBiocide: 0.13,
  },
  P768: {
    pasteWt: 27.0,
    extenderBaseWt: 32.5, // supplies 13.0% Talc, 0.52% WBS, 1.3% DS, 5.2% PEG, 1.95% PPG
    extraPeg400: 5.8,
    extraCoHumectant: 2.55,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.3,
    extraBiocide: 0.12,
  },
  P791: {
    pasteWt: 72.0,
    extenderBaseWt: 20.0, // supplies 8.0% Talc, 0.32% WBS, 0.8% DS, 3.2% PEG, 1.2% PPG
    extraPeg400: 4.3,
    extraCoHumectant: 1.8,
    extraWbs: 0.0,
    extraHec: 0.0,
    extraDeltaS: 0.0,
    extraNaoh: 0.0,
    extraDefoamer: 0.3,
    extraBiocide: 0.12,
  },
};

export function getExtenderBaseWaterPct(base: ExtenderBaseFormula): number {
  const nonWater =
    base.talc +
    base.kaolin +
    base.bentoneWbs +
    base.deltaS5225 +
    base.naoh25 +
    base.peg400 +
    base.coHumectant +
    base.defoamer +
    base.biocide;
  return Number((100 - nonWater).toFixed(2));
}

export function expandExtenderBlendToWeights(
  blend: PidifineExtenderBlend,
  base: ExtenderBaseFormula,
  preGelConcPct = 8
): PidifineConversionWeights {
  const f = blend.extenderBaseWt / 100;
  const preGelActiveWbs = ((blend.extraWbsPreGel ?? 0) * preGelConcPct) / 100;
  return {
    pasteWt: Number(blend.pasteWt.toFixed(2)),
    talc: Number((base.talc * f).toFixed(2)),
    kaolin: Number((base.kaolin * f).toFixed(2)),
    bentoneWbs: Number((base.bentoneWbs * f + blend.extraWbs + preGelActiveWbs).toFixed(2)),
    hec: Number(blend.extraHec.toFixed(2)),
    deltaS5225: Number((base.deltaS5225 * f + blend.extraDeltaS).toFixed(2)),
    naoh25: Number((base.naoh25 * f + blend.extraNaoh).toFixed(2)),
    peg400: Number((base.peg400 * f + blend.extraPeg400).toFixed(2)),
    coHumectant: Number((base.coHumectant * f + blend.extraCoHumectant).toFixed(2)),
    defoamer: Number((base.defoamer * f + blend.extraDefoamer).toFixed(2)),
    biocide: Number((base.biocide * f + blend.extraBiocide).toFixed(2)),
  };
}

export function getRecommendedBlendForBase(
  spec: PidifineSpec,
  base: ExtenderBaseFormula,
  lowTintPastePct = 1.0
): PidifineExtenderBlend {
  if (base.id === "low-tint-25") {
    const pasteWt = Number(Math.max(1, Math.min(5, lowTintPastePct)).toFixed(1));
    return {
      pasteWt,
      extenderBaseWt: Number((100 - pasteWt).toFixed(1)),
      extraPeg400: 0,
      extraCoHumectant: 0,
      extraWbs: 0,
      extraWbsPreGel: 0,
      extraHec: 0,
      extraDeltaS: 0,
      extraNaoh: 0,
      extraDefoamer: 0,
      extraBiocide: 0,
    };
  }
  const def = DEFAULT_EXTENDER_BLENDS[spec.id] ?? DEFAULT_EXTENDER_BLENDS.P765;
  if (base.id === "universal-40" || spec.category === "EASY") {
    return { ...def };
  }
  if (base.id === "universal-40-v2") {
    // V2 base has 1.25% pre-gelled WBS: keep 0 extra WBS for thick P731/P768,
    // add targeted Stage-B 8% Pre-Gel for thin organics/water-thin P791.
    const extraPreGelByPaste: Record<string, number> = {
      P731: 0, // already 35,700 -> 6,577 mPa.s on its own
      P768: 0, // already 12,440 -> 2,103 mPa.s (0.41% WBS from base is plenty)
      P751: 1.0, // +0.08% active WBS trim -> ~0.42% total
      P765: 0.8, // +0.06% active WBS trim -> ~0.44% total
      P791: 2.0, // PV23 measured 12 -> 28 mPa.s: +0.16% active WBS -> ~0.41% total
    };
    const extraPreGel = extraPreGelByPaste[spec.id] ?? 1.0;
    return {
      ...def,
      extraWbsPreGel: extraPreGel,
      extraPeg400: Number(Math.max(0, def.extraPeg400 - extraPreGel * 0.2).toFixed(2)),
    };
  }
  // Auto-scale Extender Base % to still hit the recommended Talc wt% in spec.recommended
  const targetTalc = spec.recommended.talc;
  const newExtWt =
    base.talc > 0 ? Number(((targetTalc / base.talc) * 100).toFixed(1)) : def.extenderBaseWt;
  const f = newExtWt / 100;
  const neededActiveWbs = Math.max(0, spec.recommended.bentoneWbs - base.bentoneWbs * f);
  return {
    pasteWt: spec.recommended.pasteWt,
    extenderBaseWt: newExtWt,
    extraPeg400: Number(Math.max(0, spec.recommended.peg400 - base.peg400 * f).toFixed(2)),
    extraCoHumectant: Number(
      Math.max(0, spec.recommended.coHumectant - base.coHumectant * f).toFixed(2)
    ),
    extraWbs: 0,
    extraWbsPreGel: Number(((neededActiveWbs / 8) * 100).toFixed(2)),
    extraHec: 0,
    extraDeltaS: Number(Math.max(0, spec.recommended.deltaS5225 - base.deltaS5225 * f).toFixed(2)),
    extraNaoh: Number(Math.max(0, spec.recommended.naoh25 - base.naoh25 * f).toFixed(2)),
    extraDefoamer: Number(Math.max(0, spec.recommended.defoamer - base.defoamer * f).toFixed(2)),
    extraBiocide: Number(Math.max(0, spec.recommended.biocide - base.biocide * f).toFixed(2)),
  };
}

export { PIDIFINE_PASTES };
