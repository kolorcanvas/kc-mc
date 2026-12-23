export type DifficultyCategory = "EASY" | "MEDIUM" | "HARD" | "EXTRA";

export interface SourceNote {
  source: string;
  docRef: string;
  pigmentLoading: string;
  extenderInfo: string;
  dispersantInfo: string;
  notes: string;
}

export interface RecipeWeights {
  pigment: number;
  talc: number;
  kaolin: number;
  bentoneWbs: number;
  hec: number; // optional Natrosol 250 HBR (default 0%, max 0.5%)
  deltaS5225: number;
  naoh25: number;
  peg400: number;
  coHumectant: number; // PPG 725 or Glycerol
  defoamer: number;
  biocide: number;
}

export interface PigmentSpec {
  id: string;
  code: string;
  name: string;
  group: "Yellows" | "Reds" | "Blues" | "Greens" | "Violets" | "White" | "Browns" | "Black";
  category: DifficultyCategory;
  swatchHex: string;
  replacesNote?: string;
  typicalSG: number;
  valsparLimitL: number;
  targetHegmanUm: string;
  maxMillTempC: number;
  oilAbsHint: string;
  recommended: RecipeWeights;
  deltaSDosageRange: [number, number]; // % on total formula
  deltaSOnPigmentPct: [number, number]; // % on pigment weight
  whyThisLoading: string;
  mustHandle: string[];
  dontWorryAbout: string[];
  sources: SourceNote[];
}

export const DENSITIES = {
  peg400: 1.125, // g/cm³ (midpoint of 1.12–1.13)
  talc2um: 2.76, // g/cm³ (20 Microns COA)
  talc2050n: 2.76, // g/cm³ (20 Microns COA)
  kaolin: 2.6, // g/cm³ (typical hydrous alumino-silicate)
  bentoneWbs: 2.5, // g/cm³ (Elementis leaflet)
};

export const WEIGHT_FACTORS = {
  talc: DENSITIES.talc2um / DENSITIES.peg400, // 2.4533
  kaolin: DENSITIES.kaolin / DENSITIES.peg400, // 2.3111
  bentoneWbs: DENSITIES.bentoneWbs / DENSITIES.peg400, // 2.2222
};

export const PIGMENTS: PigmentSpec[] = [
  // === CATEGORY A: EASY (High-Loading Inorganic Oxides) ===
  {
    id: "PR101",
    code: "PR101",
    name: "Red Oxide",
    group: "Reds",
    category: "EASY",
    swatchHex: "#9E2A22",
    typicalSG: 5.1,
    valsparLimitL: 5.0,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 50,
    oilAbsHint: "OA ~22–26 g/100g (low)",
    recommended: {
      pigment: 55.0,
      talc: 0.0,
      kaolin: 0.0,
      bentoneWbs: 0.8,
      hec: 0.0,
      deltaS5225: 4.5,
      naoh25: 0.68,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.6,
      biocide: 0.3,
    },
    deltaSDosageRange: [2.5, 7.0],
    deltaSOnPigmentPct: [5, 10],
    whyThisLoading:
      "Iron oxide is very dense (SG ~5.10) with low oil absorption. At 55 wt%, the pigment itself already supplies all the solids and body needed for POS dispensing—no talc extender is required.",
    mustHandle: [
      "Heavy settling in unstirred POS canisters — do NOT skip Bentone WBS (0.3–1.0%).",
      "Check final Solids : (Humectant + DELTA-S) weight ratio stays ≤ 2.75:1 (keep humectant around 15–16%).",
      "Keep DELTA-S 5225 neutralized to pH 8.0–8.5 with 25% NaOH before adding pigment.",
    ],
    dontWorryAbout: [
      "No talc extender needed (0% is preferred; Valspar cut talc to 0% to eliminate tip drying).",
      "Very easy to wet and grind; low risk of nozzle plugging compared to organics.",
    ],
    sources: [
      {
        source: "Delta Formulation 7",
        docRef: "Formulation 7.pdf (VOC-free)",
        pigmentLoading: "63.0 wt%",
        extenderInfo: "0% Kaolin + 0.3% anti-settling",
        dispersantInfo: "6.5% DELTA-S 5225 + 1.0% NaOH 25%",
        notes: "Uses PEG 200 (13.3%) + TPGME (2.5%). OA = 22 g/100g.",
      },
      {
        source: "Delta Universal Sheet",
        docRef: "Universal colorants with DELTA-S 5225.pdf",
        pigmentLoading: "48.0 wt%",
        extenderInfo: "0% extender + 1.0% Bentone WBS",
        dispersantInfo: "2.5% DELTA-S 5225 + 0.4% NaOH 25%",
        notes: "Uses MPG (4.8%) + Glycerol (2.0%) + Defoamer (0.5%).",
      },
      {
        source: "Akzo Nobel Patent",
        docRef: "US20150291821A1 (Ex. 5)",
        pigmentLoading: "38.9 wt% (final)",
        extenderInfo: "6.5% ASP 602 + 2.2% Attagel 50",
        dispersantInfo: "Non-ionic + anionic surfactant blend",
        notes: "Open-nozzle build-up rating 4–5/5 after six 5 mL dispenses.",
      },
      {
        source: "Valspar POS Patent",
        docRef: "US 8,822,580 B2 (Table 10)",
        pigmentLoading: "20.6 vol% (~57 wt%)",
        extenderInfo: "0.0 vol% talc (reduced from 5.9%)",
        dispersantInfo: "Ethoxylated surfactants + 12.8 vol% PEG 300",
        notes: "Sand Trail > 24 h, Blocking = 6, VOC = 0.0 g/L.",
      },
      {
        source: "Lorama Patent",
        docRef: "WO2012034208A1 (Table 2.8)",
        pigmentLoading: "60.0 wt%",
        extenderInfo: "0% extender",
        dispersantInfo: "6.2% surfactant pkg + 14% Int. 23A",
        notes: "Intermediate 23A = Urea + Glycerol + PEG-400 + Water.",
      },
    ],
  },
  {
    id: "PY42",
    code: "PY42",
    name: "Yellow Oxide",
    group: "Yellows",
    category: "EASY",
    swatchHex: "#C9962B",
    typicalSG: 4.05,
    valsparLimitL: 5.0,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 45,
    oilAbsHint: "OA ~34 g/100g (low-moderate)",
    recommended: {
      pigment: 50.0,
      talc: 0.0,
      kaolin: 0.0,
      bentoneWbs: 0.8,
      hec: 0.0,
      deltaS5225: 4.0,
      naoh25: 0.6,
      peg400: 10.5,
      coHumectant: 4.5,
      defoamer: 0.6,
      biocide: 0.3,
    },
    deltaSDosageRange: [2.5, 8.0],
    deltaSOnPigmentPct: [5, 10],
    whyThisLoading:
      "Yellow iron oxide (SG ~4.05) has slightly higher oil absorption than Red Oxide, so 48–55 wt% pigment gives full hiding and smooth viscosity without needing talc.",
    mustHandle: [
      "Anti-settling: use 0.3–1.0% Bentone WBS (8% pre-gel or sheared powder in water first).",
      "Heat control: keep milling below 45 °C — yellow iron oxide can shift shade if overheated.",
      "Maintain neutralized pH 8.0–8.5 so DELTA-S 5225 stays completely active.",
    ],
    dontWorryAbout: [
      "0–2% extender is plenty — no heavy talc loading needed.",
      "Very good open-nozzle drying resistance (> 24 h in Valspar).",
    ],
    sources: [
      {
        source: "Delta Formulation 6 / TDS",
        docRef: "Formulation 6.pdf",
        pigmentLoading: "55.0 wt%",
        extenderInfo: "0% extender + 0.3% anti-settling",
        dispersantInfo: "7.7% DELTA-S 5225 + 1.1% NaOH 25%",
        notes: "MEG (18.0%), OA = 34 g/100g.",
      },
      {
        source: "Delta Universal Sheet / PPTX",
        docRef: "Colorants Universal.pptx.pdf (Slide 4)",
        pigmentLoading: "48.0 wt%",
        extenderInfo: "0% extender + 1.0% Bentone WBS",
        dispersantInfo: "2.5% DELTA-S 5225 + 0.4% NaOH 25%",
        notes: "Brookfield 1320 mPa·s (SP4, 60 rpm) [ViscoQC RH4 @ 60 rpm: 1,320 mPa·s]. Storage 1620 mPa·s [ViscoQC: 1,620 mPa·s]. ΔE 0.14 (acrylic), 0.25 (alkyd).",
      },
      {
        source: "Valspar POS Patent",
        docRef: "US 8,822,580 B2 (Table 11)",
        pigmentLoading: "24.9 vol% (~57 wt%)",
        extenderInfo: "0.0 vol% talc",
        dispersantInfo: "7.8 vol% surfactant + 21.9 vol% PEG 300",
        notes: "Sand Trail > 24 h, Blocking = 7, VOC = 0.0 g/L.",
      },
      {
        source: "Lorama Patent",
        docRef: "WO2012034208A1 (Table 2.7)",
        pigmentLoading: "58.0 wt%",
        extenderInfo: "2.0 wt% extender",
        dispersantInfo: "7.4% surfactant pkg + 17% Int. 23A",
        notes: "Minimal extender only for slight rheology tweak.",
      },
    ],
  },

  // === CATEGORY B: MEDIUM (Organic Yellows & DPP Red) ===
  {
    id: "PY74",
    code: "PY74",
    name: "Fast Yellow",
    group: "Yellows",
    category: "MEDIUM",
    swatchHex: "#E8C51A",
    typicalSG: 1.42,
    valsparLimitL: 3.0,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 40,
    oilAbsHint: "OA ~37 g/100g · BET ~14–19 m²/g",
    recommended: {
      pigment: 20.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 4.2,
      naoh25: 0.63,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.8,
      biocide: 0.3,
    },
    deltaSDosageRange: [4.0, 6.5],
    deltaSOnPigmentPct: [15, 22],
    whyThisLoading:
      "Monoazo organic yellow has low density (SG ~1.42). At 19–21 wt% pigment, adding 12% Talc 2 µm + 0.5% Bentone WBS brings total solids to ~32.5% so it won't drip from open nozzles.",
    mustHandle: [
      "Open-nozzle tip drying — keep humectant at 15–16% (blend PEG 400 + PPG 725 or Glycerol).",
      "Check viscosity after 24 hours; organic yellows can thicken slightly after milling.",
      "Do not overload talc above 15–16% or oil absorption will dry out the tip.",
    ],
    dontWorryAbout: [
      "Easy to grind to < 10 µm on bead mill / HSD.",
      "Very good color development with DELTA-S 5225.",
    ],
    sources: [
      {
        source: "Delta Formulation 7",
        docRef: "Formulation 7.pdf (VOC-free)",
        pigmentLoading: "19.4 wt%",
        extenderInfo: "15.0 wt% Kaolin",
        dispersantInfo: "4.0% DELTA-S 5225 + 0.8% NaOH 25%",
        notes: "BET = 14 m²/g. Uses PEG 200 (12%) + TPGME (12.5%).",
      },
      {
        source: "Delta Formulation 6 / TDS",
        docRef: "Formulation 6.pdf (no extender)",
        pigmentLoading: "40.0 wt%",
        extenderInfo: "0% extender",
        dispersantInfo: "6.5% DELTA-S 5225 + 1.0% NaOH 25%",
        notes: "High-strength base (BET = 17 m²/g, OA = 37). Cut pig% in half when adding extender for POS.",
      },
      {
        source: "Akzo Nobel Patent",
        docRef: "US20150291821A1 (Ex. 3)",
        pigmentLoading: "20.8 wt% (final)",
        extenderInfo: "5.9% ASP 602 + 2.0% Attagel 50",
        dispersantInfo: "Surfactant blend (non-ionic + anionic)",
        notes: "Build-up score 4–5/5 (with PPG 725) vs. 0–1/5 (without PPG 725).",
      },
      {
        source: "Valspar POS Patent",
        docRef: "US 8,822,580 B2 (Table 2)",
        pigmentLoading: "13.6 vol%",
        extenderInfo: "15.0 vol% talc",
        dispersantInfo: "Ethoxylated surfactants + 9.4 vol% PEG 300",
        notes: "Sand Trail improved from 1 h → 24 h! Blocking = 4.",
      },
    ],
  },
  {
    id: "PY154",
    code: "PY154",
    name: "HT Yellow",
    group: "Yellows",
    category: "MEDIUM",
    replacesNote: "Replaces PY138",
    swatchHex: "#E3B800",
    typicalSG: 1.55,
    valsparLimitL: 3.0,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 40,
    oilAbsHint: "Benzimidazolone · OA 40–70 g/100g · SG ~1.55 (rigid crystal)",
    recommended: {
      pigment: 20.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 5.0,
      naoh25: 0.75,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.8,
      biocide: 0.3,
    },
    deltaSDosageRange: [4.5, 6.5],
    deltaSOnPigmentPct: [20, 28],
    whyThisLoading:
      "Not explicitly listed in the Delta PDFs; formulated on the PY74 / PR254 organic template (~20% pigment + 12% Talc 2 µm) with slightly higher DELTA-S 5225 (5.0% = ~25% on pigment) to control benzimidazolone viscosity.",
    mustHandle: [
      "If mill-base gets too thick during grinding, step DELTA-S 5225 up by +0.5–1.0 g (plus 0.08–0.15 g 25% NaOH).",
      "Keep milling temperature strictly below 40 °C.",
      "Verify final tinting strength against your target shade card (PY154 is slightly greener/cleaner than PY138).",
    ],
    dontWorryAbout: [
      "Outstanding exterior durability and alkali/weather resistance.",
      "Total solids : PEG ratio stays comfortably safe (~1.55:1 wt).",
    ],
    sources: [
      {
        source: "Delta TDS Guideline",
        docRef: "DELTA-S 5225 tds_eng.pdf",
        pigmentLoading: "No direct table (use PY74/PR254 analog)",
        extenderInfo: "12–15% fine extender",
        dispersantInfo: "10–20% (up to 25%) on organic pigment",
        notes: "Start at 5.0 g DELTA-S 5225 per 20 g PY154 + 12 g talc.",
      },
      {
        source: "Akzo Nobel Patent",
        docRef: "US20150291821A1 (Class list)",
        pigmentLoading: "15–20 wt% typical organic",
        extenderInfo: "7–16 wt% extender + clay",
        dispersantInfo: "≤ 13 wt% stabiliser total",
        notes: "PY154 listed under monoazo/benzimidazolone suitable POS pigments.",
      },
    ],
  },
  {
    id: "PY83",
    code: "PY83",
    name: "Orange Yellow",
    group: "Yellows",
    category: "MEDIUM",
    replacesNote: "Replaces PY139",
    swatchHex: "#E88B14",
    typicalSG: 1.48,
    valsparLimitL: 3.0,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 40,
    oilAbsHint: "Diarylide · OA 40–55 g/100g · high flocculation risk",
    recommended: {
      pigment: 20.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 5.0,
      naoh25: 0.75,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.8,
      biocide: 0.3,
    },
    deltaSDosageRange: [4.5, 6.5],
    deltaSOnPigmentPct: [20, 28],
    whyThisLoading:
      "Diarylide organic yellow/orange (replacing PY139). Balanced at 20% pigment + 12% Talc 2 µm + 0.5% Bentone WBS so it matches medium-yellow POS strength without excessive viscosity.",
    mustHandle: [
      "Keep mill temperature below 40 °C to prevent viscosity rise or shade darkening.",
      "Test Leneta rub-out in BOTH acrylic emulsion and alkyd enamel (ΔE < 1.0).",
      "Check tinting strength vs. your old PY139 standard and tweak pigment ±1–2% if needed.",
    ],
    dontWorryAbout: [
      "Stays well inside both Valspar and Akzo Nobel ratios at 16% humectant.",
    ],
    sources: [
      {
        source: "Delta TDS Guideline",
        docRef: "DELTA-S 5225 tds_eng.pdf",
        pigmentLoading: "No direct table (use PY74 analog)",
        extenderInfo: "12–15% fine extender",
        dispersantInfo: "10–20% (up to 25%) on organic pigment",
        notes: "Adjust NaOH at 1.5 pbw per 10 pbw DELTA-S 5225.",
      },
      {
        source: "Akzo Nobel Patent",
        docRef: "US20150291821A1 (Class list)",
        pigmentLoading: "15–20 wt% typical organic",
        extenderInfo: "≥ 2 wt% clay+extender when pig < 51%",
        dispersantInfo: "PEG + PPG humectant blend",
        notes: "C.I. Pigment Yellow 83 explicitly listed under suitable diazo pigments.",
      },
    ],
  },
  {
    id: "PR254",
    code: "PR254",
    name: "Exterior Red",
    group: "Reds",
    category: "MEDIUM",
    swatchHex: "#D12622",
    typicalSG: 1.55,
    valsparLimitL: 2.5,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 40,
    oilAbsHint: "BET ~26 m²/g (Formulation 7)",
    recommended: {
      pigment: 20.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 4.5,
      naoh25: 0.68,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.8,
      biocide: 0.3,
    },
    deltaSDosageRange: [4.0, 6.0],
    deltaSOnPigmentPct: [18, 25],
    whyThisLoading:
      "Directly modeled on Delta Formulation 7 (20.5% PR254 + 15% Kaolin + 4.1% DELTA-S 5225). Using 12% Talc 2 µm keeps oil absorption slightly lower for open-nozzle POS safety.",
    mustHandle: [
      "Can show thixotropic thickening on standing — recheck Stormer viscosity (60–80 KU) after 24 h and after 60 °C heat aging.",
      "Do not overheat during milling (< 40 °C).",
    ],
    dontWorryAbout: [
      "One of the cleanest, most stable high-performance exterior organic reds.",
    ],
    sources: [
      {
        source: "Delta Formulation 7",
        docRef: "Formulation 7.pdf (VOC-free)",
        pigmentLoading: "20.5 wt%",
        extenderInfo: "15.0 wt% Kaolin",
        dispersantInfo: "4.1% DELTA-S 5225 + 0.9% NaOH 25%",
        notes: "BET = 26 m²/g. Uses PEG 200 (13%) + TPGME (12.5%).",
      },
      {
        source: "Akzo Nobel Patent",
        docRef: "US20150291821A1 (Preferred list)",
        pigmentLoading: "15–20 wt% typical",
        extenderInfo: "7–16 wt% extender + clay",
        dispersantInfo: "≤ 13 wt% stabiliser",
        notes: "Explicitly named in Akzo's preferred pigment list (CI PR254).",
      },
    ],
  },

  // === CATEGORY C: HARD / HIGH-TINTING (Low-Loading Organics & Carbon Black) ===
  {
    id: "PR112",
    code: "PR112",
    name: "Interior Red",
    group: "Reds",
    category: "HARD",
    swatchHex: "#B81D24",
    typicalSG: 1.45,
    valsparLimitL: 2.5,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 40,
    oilAbsHint: "OA ~45 g/100g · BET ~30 m²/g",
    recommended: {
      pigment: 15.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 4.0,
      naoh25: 0.6,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 1.0,
      biocide: 0.3,
    },
    deltaSDosageRange: [5.0, 10.0],
    deltaSOnPigmentPct: [35, 55],
    whyThisLoading:
      "Delta Formulation 6 loads 30% PR112 with a huge 17% DELTA-S 5225 — which BREAKS Akzo Nobel's 13 wt% stabiliser cap (poor water resistance!). Cutting pigment in half to 15% lets us drop DELTA-S 5225 to 7.5% while adding 12% Talc 2 µm.",
    mustHandle: [
      "STRICT CAP: Never exceed 13 wt% DELTA-S 5225 — too much surfactant ruins dried paint water resistance / blistering.",
      "Watch foaming during milling (keep 1.0% defoamer).",
      "Combined Humectant + DELTA-S 5225 is 23.5% here — right at Akzo's ideal ceiling, so don't bump humectant higher!",
    ],
    dontWorryAbout: [
      "15% PR112 still gives strong tinting power for interior architectural bases.",
    ],
    sources: [
      {
        source: "Delta Formulation 6 / TDS",
        docRef: "Formulation 6.pdf (no extender)",
        pigmentLoading: "30.0 wt%",
        extenderInfo: "0% extender",
        dispersantInfo: "17.0% DELTA-S 5225 + 2.6% NaOH 25%",
        notes: "WARNING: 17% dispersant exceeds Akzo's 13% water-resistance limit! Halve pigment for POS.",
      },
      {
        source: "Valspar POS Patent",
        docRef: "US 8,822,580 B2 (Table 6)",
        pigmentLoading: "7.3 vol% (PR209+PR112)",
        extenderInfo: "8.6 vol% talc (cut from 11.4%)",
        dispersantInfo: "Ethoxylated surfactants + 7.9 vol% PEG 300",
        notes: "Sand Trail improved from 6 h → > 24 h! Blocking = 6.",
      },
      {
        source: "Lorama Patent",
        docRef: "WO2012034208A1 (Table 2.1)",
        pigmentLoading: "10.2 wt% (PR188+PV19)",
        extenderInfo: "28.0 wt% extender",
        dispersantInfo: "5.2% surfactant pkg + 26% Int. 23A",
        notes: "Low pigment + high extender for POS dosing.",
      },
    ],
  },
  {
    id: "PR122",
    code: "PR122",
    name: "Magenta",
    group: "Reds",
    category: "HARD",
    swatchHex: "#B52572",
    typicalSG: 1.45,
    valsparLimitL: 2.5,
    targetHegmanUm: "< 7–10 µm",
    maxMillTempC: 40,
    oilAbsHint: "Quinacridone · high surface area & OA",
    recommended: {
      pigment: 10.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 2.8,
      naoh25: 0.42,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 1.0,
      biocide: 0.3,
    },
    deltaSDosageRange: [4.0, 8.0],
    deltaSOnPigmentPct: [35, 55],
    whyThisLoading:
      "Quinacridone Magenta is expensive and hard to grind. Every patent (Akzo Ex 9 = 8.9%, Lorama = 9.0%, Valspar = 5.8 vol%) uses low pigment (9–10%) + high extender (10–15% clay/talc) so it doses accurately without thickening.",
    mustHandle: [
      "Pass through bead mill multiple times (Akzo passed 3× with 1 mm beads) to reach < 7–10 µm.",
      "Keep temperature strictly < 40 °C while grinding.",
      "Check Leneta rub-out in both acrylic and alkyd (ΔE < 1.0) — poorly ground PR122 shows color shift.",
    ],
    dontWorryAbout: [
      "Total Solids : PEG ratio is very safe (1.07:1 wt).",
    ],
    sources: [
      {
        source: "Akzo Nobel Patent",
        docRef: "US20150291821A1 (Ex. 9)",
        pigmentLoading: "8.85 wt% (final)",
        extenderInfo: "10.4% ASP 602 + 3.5% Attagel 50",
        dispersantInfo: "Surfactant blend + PPG 725 / PEG 400",
        notes: "Strong base milled 3× in bead mill. Open-nozzle rating 4–5/5.",
      },
      {
        source: "Valspar POS Patent",
        docRef: "US 8,822,580 B2 (Table 7)",
        pigmentLoading: "5.8 vol%",
        extenderInfo: "13.9 vol% talc",
        dispersantInfo: "Ethoxylated surfactants + 12.2 vol% PEG 300",
        notes: "Sand Trail improved from < 2 h → > 24 h! Blocking = 6.",
      },
      {
        source: "Lorama Patent",
        docRef: "WO2012034208A1 (Table 2.5)",
        pigmentLoading: "9.0 wt%",
        extenderInfo: "33.0 wt% extender",
        dispersantInfo: "8.2% surfactant pkg + 23% Int. 23A",
        notes: "High extender balances low pigment %.",
      },
    ],
  },
  {
    id: "PB153",
    code: "PB15:3",
    name: "Fast Blue (GS)",
    group: "Blues",
    category: "HARD",
    swatchHex: "#0B5FA5",
    typicalSG: 1.62,
    valsparLimitL: 2.5,
    targetHegmanUm: "< 7–10 µm",
    maxMillTempC: 40,
    oilAbsHint: "OA ~45 g/100g · BET ~57 m²/g (VERY HIGH)",
    recommended: {
      pigment: 12.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 3.0,
      naoh25: 0.45,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 1.0,
      biocide: 0.3,
    },
    deltaSDosageRange: [2.4, 6.0],
    deltaSOnPigmentPct: [15, 25],
    whyThisLoading:
      "Delta's 32–39% PB15:3 recipes are high-strength in-plant concentrates (way too strong for POS!). Phthalo Blue has huge surface area (BET = 57 m²/g) and is the #1 nozzle-plugging color in Valspar. Use 10–12% pigment + 12% Talc 2 µm.",
    mustHandle: [
      "#1 PLUGGING-PRONE COLOR: Always run the 24 h Sand Trail & 18 h Open Syringe test!",
      "Do NOT overload talc (Valspar cut talc from ~39.5 wt% down to 25.0 wt% to fix plugging).",
      "Check flocculation / rub-out in solventborne alkyd paint (phthalo blue can float/flood).",
    ],
    dontWorryAbout: [
      "12% PB15:3 gives strong POS tinting strength with plenty of water/humectant headroom.",
    ],
    sources: [
      {
        source: "Delta Formulation 7",
        docRef: "Formulation 7.pdf (VOC-free)",
        pigmentLoading: "39.0 wt% (strong base)",
        extenderInfo: "0% extender",
        dispersantInfo: "10.0% DELTA-S 5225 + 1.5% NaOH 25%",
        notes: "BET = 57 m²/g. Too strong for direct POS dosing — let down or cut to ~12% + talc.",
      },
      {
        source: "Valspar POS Patent",
        docRef: "US 8,822,580 B2 (Table 5)",
        pigmentLoading: "7.8 wt% (conv.)",
        extenderInfo: "25.0 wt% talc (cut from 39.5%)",
        dispersantInfo: "Ethoxylated surfactants + 10.3 wt% PEG 300",
        notes: "Sand Trail jumped from 1 h → 24 h! Blocking = 6.",
      },
      {
        source: "Lorama Patent",
        docRef: "WO2012034208A1 (Table 2.6)",
        pigmentLoading: "6.4 wt%",
        extenderInfo: "32.0 wt% extender",
        dispersantInfo: "7.5% surfactant pkg + 18% Int. 23A",
        notes: "Very low pigment % balanced with high extender.",
      },
    ],
  },
  {
    id: "PG7",
    code: "PG7",
    name: "HT Green",
    group: "Greens",
    category: "HARD",
    swatchHex: "#007A4D",
    typicalSG: 2.15,
    valsparLimitL: 2.5,
    targetHegmanUm: "< 7–10 µm",
    maxMillTempC: 40,
    oilAbsHint: "OA ~42 g/100g · BET ~44 m²/g",
    recommended: {
      pigment: 12.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 3.0,
      naoh25: 0.45,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 1.0,
      biocide: 0.3,
    },
    deltaSDosageRange: [2.4, 6.0],
    deltaSOnPigmentPct: [15, 25],
    whyThisLoading:
      "Similar to PB15:3, Delta's 32–39% PG7 recipes are strong in-plant bases. For POS dispensing, drop pigment to ~12% and add 12% Talc 2 µm + 0.5% Bentone WBS.",
    mustHandle: [
      "FOAMING: Delta had to use 1.5–2.7% defoamer (DELTA-FC 1590) for 32% PG7! Watch air entrapment while grinding.",
      "Open-nozzle plugging check (Valspar flagged PG7 as plugging-prone primary).",
    ],
    dontWorryAbout: [
      "Excellent universal color strength and stability once de-aerated and milled.",
    ],
    sources: [
      {
        source: "Delta PPTX / Universal",
        docRef: "Colorants Universal.pptx.pdf (Slide 5)",
        pigmentLoading: "32.0 wt% (strong base)",
        extenderInfo: "0% extender + 0.2% HEC",
        dispersantInfo: "10.0% DELTA-S 5225 + 1.5% NaOH",
        notes: "Used 2.7% DELTA-FC 1590 defoamer! Brookfield 1864 mPa·s (SP3, 30 rpm) [ViscoQC RH3 @ 30 rpm: 1,864 mPa·s].",
      },
      {
        source: "Valspar POS Patent",
        docRef: "US 8,822,580 B2 (Table 4)",
        pigmentLoading: "6.5 vol%",
        extenderInfo: "14.9 vol% talc",
        dispersantInfo: "Ethoxylated surfactants + 10.4 vol% PEG 300",
        notes: "Sand Trail improved from > 7 h → 24 h! Blocking = 7.",
      },
      {
        source: "Lorama Patent",
        docRef: "WO2012034208A1 (Table 2.4)",
        pigmentLoading: "10.4 wt%",
        extenderInfo: "38.0 wt% extender",
        dispersantInfo: "8.2% surfactant pkg + 21% Int. 23A",
        notes: "High extender ratio for POS dosing.",
      },
    ],
  },
  {
    id: "PV23",
    code: "PV23",
    name: "Violet (RL)",
    group: "Violets",
    category: "HARD",
    swatchHex: "#4E2A84",
    typicalSG: 1.48,
    valsparLimitL: 2.5,
    targetHegmanUm: "< 7–10 µm",
    maxMillTempC: 40,
    oilAbsHint: "Dioxazine · BET ~59.6 m²/g (HIGHEST)",
    recommended: {
      pigment: 10.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 7.5,
      naoh25: 1.13,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 1.0,
      biocide: 0.3,
    },
    deltaSDosageRange: [4.0, 10.0],
    deltaSOnPigmentPct: [40, 100],
    whyThisLoading:
      "Dioxazine Violet (PV23) has the highest surface area (BET = 59.6 m²/g) of all your organics and extreme tinting strength. Matching Delta Formulation 7 (10% PV23 + 15% Kaolin), using 10% pigment + 12% Talc 2 µm + 7.5% DELTA-S 5225 keeps viscosity controllable and stays inside Akzo's ≤ 23.5–28% combined liquids limit.",
    mustHandle: [
      "HIGHEST BET (59.6 m²/g): Needs high DELTA-S 5225 ratio relative to pigment — start at 7.5% (adjust up to 9–10% only if paste thickens, never > 13%).",
      "Combined (Humectant + DELTA-S 5225) is 23.5% here — don't push humectant higher or paint film will soften.",
      "Mill carefully to < 7–10 µm (< 40 °C) and check rub-out ΔE in both acrylic and alkyd.",
    ],
    dontWorryAbout: [
      "10% PV23 is very strong for tinting pastel lavenders, blues, and deep violets.",
      "Talc : PEG 400 ratio is very safe (~1.09:1 wt).",
    ],
    sources: [
      {
        source: "Delta Formulation 7",
        docRef: "Formulation 7.pdf (VOC-free)",
        pigmentLoading: "10.0 wt%",
        extenderInfo: "15.0 wt% Kaolin",
        dispersantInfo: "10.0% DELTA-S 5225 + 1.9% NaOH 25%",
        notes: "BET = 59.6 m²/g. Uses PEG 200 (10.0%) + TPGME (9.9%).",
      },
      {
        source: "Delta Universal Sheet",
        docRef: "Universal colorants with DELTA-S 5225.pdf",
        pigmentLoading: "26.45 wt% (no extender)",
        extenderInfo: "0% extender + 0.2% HEC",
        dispersantInfo: "4.0% DELTA-S 5225 + 0.6% NaOH 25%",
        notes: "Uses MPG (5.0%) + Defoamer (1.0%) — strong base without extender.",
      },
      {
        source: "Delta PPTX (Glycol-Free)",
        docRef: "Colorants Universal.pptx.pdf (Slide 8)",
        pigmentLoading: "30.0 wt% (Hostaperm Violet RL)",
        extenderInfo: "0% extender",
        dispersantInfo: "22.5% DELTA-SP 11223 (40% active)",
        notes: "Very low viscosity (49 mPa·s) [ViscoQC RH2 @ 30 rpm: 49 mPa·s]; ΔE = 0.34.",
      },
      {
        source: "Akzo Nobel Patent",
        docRef: "US20150291821A1 (Class list)",
        pigmentLoading: "8–12 wt% typical",
        extenderInfo: "7–16 wt% extender + clay",
        dispersantInfo: "≤ 13 wt% stabiliser total",
        notes: "C.I. Pigment Violet 23 explicitly listed under suitable dioxazine pigments.",
      },
    ],
  },
  {
    id: "PBk7",
    code: "PBk7",
    name: "Black",
    group: "Black",
    category: "HARD",
    swatchHex: "#1F2328",
    typicalSG: 1.8,
    valsparLimitL: 2.5,
    targetHegmanUm: "≤ 7 µm",
    maxMillTempC: 40,
    oilAbsHint: "DBP ~93 m³/100g (EXTREMELY HIGH)",
    recommended: {
      pigment: 10.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 3.5,
      naoh25: 0.53,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 1.0,
      biocide: 0.3,
    },
    deltaSDosageRange: [3.0, 8.5],
    deltaSOnPigmentPct: [30, 42],
    whyThisLoading:
      "Carbon Black has extreme oil/liquid absorption (DBP = 93). Directly matches Delta Formulation 7 (10% PBk7 + 3.0% DELTA-S 5225 + 15% Kaolin), adjusted to 12% Talc 2 µm + 3.5% DELTA-S 5225 (+0.5% for talc/WBS).",
    mustHandle: [
      "LONGEST GRIND: Mill to ≤ 7 µm Hegman (Delta PPTX milled Printex 300 for 90 minutes!).",
      "Alkyd rub-out check: carbon black often flocculates/shifts in solventborne alkyd paints (ΔE > 1 in Slide 6 of Delta PPTX!).",
      "High liquid demand (DBP 93) — keep humectant at 15–16% and never exceed 15% talc.",
    ],
    dontWorryAbout: [
      "Low pigment % (10%) already gives strong tinting strength and keeps cost low.",
    ],
    sources: [
      {
        source: "Delta Formulation 7",
        docRef: "Formulation 7.pdf (VOC-free)",
        pigmentLoading: "10.0 wt%",
        extenderInfo: "15.0 wt% Kaolin",
        dispersantInfo: "3.0% DELTA-S 5225 + 0.5% NaOH 25%",
        notes: "DBP = 93. Uses PEG 200 (13%) + TPGME (12.3%).",
      },
      {
        source: "Delta PPTX (Printex 300)",
        docRef: "Colorants Universal.pptx.pdf (Slide 6)",
        pigmentLoading: "20.0 wt%",
        extenderInfo: "0% extender + 0.2% Bentone WBS",
        dispersantInfo: "8.5% DELTA-S 5225 + 1.28% NaOH 25%",
        notes: "Milled 90 min to 7 µm! Brookfield 1075 mPa·s [ViscoQC RH3 @ 30 rpm: 1,075 mPa·s]. Note higher ΔE (3.37+) in alkyd — test your alkyd base carefully.",
      },
      {
        source: "Akzo Nobel Patent",
        docRef: "US20150291821A1 (Ex. 7)",
        pigmentLoading: "6.26 wt% (final)",
        extenderInfo: "15.8% ASP 602 + 4.5% Attagel 50",
        dispersantInfo: "Surfactant blend + PPG 725 / PEG 400",
        notes: "Milled 3× in bead mill. Open-nozzle rating 4–5/5.",
      },
      {
        source: "Valspar POS Patent",
        docRef: "US 8,822,580 B2 (Table 12)",
        pigmentLoading: "7.1 vol%",
        extenderInfo: "11.9 vol% talc",
        dispersantInfo: "Ethoxylated surfactants + 8.0 vol% PEG 300",
        notes: "Sand Trail > 24 h, Blocking = 5, VOC = 0.2 g/L.",
      },
    ],
  },

  // === CATEGORY D: EXTRA PIGMENTS (From Delta / Patent Docs) ===
  {
    id: "PW6",
    code: "PW6",
    name: "TiO₂ White",
    group: "White",
    category: "EXTRA",
    swatchHex: "#F1F5F9",
    typicalSG: 4.1,
    valsparLimitL: 5.0,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 45,
    oilAbsHint: "OA ~16 g/100g (low · very dense)",
    recommended: {
      pigment: 60.0,
      talc: 0.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 5.5,
      naoh25: 0.83,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.5,
      biocide: 0.2,
    },
    deltaSDosageRange: [1.0, 7.5],
    deltaSOnPigmentPct: [1, 12],
    whyThisLoading:
      "Extra pigment from Delta Form. 6 / TDS (61%), Delta PPTX Slide 8 (70%), and Valspar Table 9 (26.3 vol%). High density TiO₂ uses little or no extender and needs Bentone WBS against settling.",
    mustHandle: [
      "Anti-settling: keep 0.3–0.5% Bentone WBS (TiO₂ is very dense, SG ~4.1).",
      "Keep DELTA-S 5225 low–moderate (1–5% on TiO₂ per TDS; ~7.3% max total).",
    ],
    dontWorryAbout: [
      "Very easy to grind and excellent open-nozzle stability (> 24 h in Valspar).",
    ],
    sources: [],
  },
  {
    id: "PR166",
    code: "PR166",
    name: "Scarlet Red",
    group: "Reds",
    category: "EXTRA",
    swatchHex: "#D9381E",
    typicalSG: 1.55,
    valsparLimitL: 2.5,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 40,
    oilAbsHint: "OA ~55 g/100g · BET ~29 m²/g",
    recommended: {
      pigment: 18.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 5.5,
      naoh25: 0.83,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.8,
      biocide: 0.2,
    },
    deltaSDosageRange: [4.5, 10.0],
    deltaSOnPigmentPct: [20, 35],
    whyThisLoading:
      "Extra pigment found in DELTA-S 5225 TDS (p. 2): 34% strong base with 10% DELTA-S 5225 and no extender. Scaled here to ~18% pigment + 12% Talc 2 µm for POS dispensing.",
    mustHandle: [
      "High oil absorption (OA = 55) — watch viscosity while grinding.",
      "Keep mill temp < 40 °C.",
    ],
    dontWorryAbout: [
      "Good universal weather/chemical resistance (diazo condensation red).",
    ],
    sources: [],
  },
  {
    id: "PR482",
    code: "PR48:2",
    name: "Maroon Red",
    group: "Reds",
    category: "EXTRA",
    swatchHex: "#8B1A2B",
    typicalSG: 1.55,
    valsparLimitL: 2.5,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 40,
    oilAbsHint: "Calcium salt azo red · Delta Universal Sheet",
    recommended: {
      pigment: 15.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 5.5,
      naoh25: 0.83,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.8,
      biocide: 0.3,
    },
    deltaSDosageRange: [4.5, 10.0],
    deltaSOnPigmentPct: [25, 40],
    whyThisLoading:
      "Extra pigment from Delta Universal Sheet (28% Red 48:2 + 10% DELTA-S 5225 + 0.2% HEC). Adapted here to 15% + 12% Talc 2 µm + Bentone WBS for universal POS compatibility.",
    mustHandle: [
      "Check alkaline pH stability (keep final pH ~8.0–8.5).",
      "Replace HEC with Bentone WBS if tinting solventborne alkyd paints.",
    ],
    dontWorryAbout: [
      "Low foaming compared to PG7 (Delta used 0.5% defoamer).",
    ],
    sources: [],
  },
  {
    id: "PBr7",
    code: "PBr7",
    name: "Raw Umber",
    group: "Browns",
    category: "EXTRA",
    swatchHex: "#6B4F35",
    typicalSG: 3.1,
    valsparLimitL: 3.0,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 45,
    oilAbsHint: "Natural earth brown · Valspar Table 8",
    recommended: {
      pigment: 25.0,
      talc: 10.0,
      kaolin: 0.0,
      bentoneWbs: 0.6,
      hec: 0.0,
      deltaS5225: 4.5,
      naoh25: 0.68,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.6,
      biocide: 0.3,
    },
    deltaSDosageRange: [3.0, 6.0],
    deltaSOnPigmentPct: [10, 20],
    whyThisLoading:
      "Extra pigment from Valspar Table 8 (8.1 vol% PBr7 + 11.6 vol% talc). Natural earth brown with moderate density; balances nicely with 10% Talc 2 µm + 0.6% Bentone WBS.",
    mustHandle: [
      "Prevent settling with 0.5–0.8% Bentone WBS.",
      "Valspar fixed tip drying from < 2 h → 24 h by boosting PEG 300 to 13.3 vol%.",
    ],
    dontWorryAbout: [
      "Very economical and forgiving pigment to grind.",
    ],
    sources: [],
  },
  {
    id: "PY74_65",
    code: "PY74+PY65",
    name: "Medium Yellow (Blend)",
    group: "Yellows",
    category: "EXTRA",
    swatchHex: "#D99B00",
    typicalSG: 1.45,
    valsparLimitL: 3.0,
    targetHegmanUm: "< 10 µm",
    maxMillTempC: 40,
    oilAbsHint: "Blend · Valspar T3 & Lorama T2.3",
    recommended: {
      pigment: 25.0,
      talc: 8.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 5.5,
      naoh25: 0.83,
      peg400: 11.0,
      coHumectant: 5.0,
      defoamer: 0.8,
      biocide: 0.3,
    },
    deltaSDosageRange: [4.5, 7.5],
    deltaSOnPigmentPct: [18, 28],
    whyThisLoading:
      "Extra blend pigment from Valspar Table 3 (31.6 vol% PY74+PY65 + 3.0 vol% talc) and Lorama Table 2.3 (12% PY74 + 18% PY65 + 19.4% extender).",
    mustHandle: [
      "Keep talc moderate (Valspar cut talc from 7.3% → 3.0% to fix < 1 h plugging!).",
      "Check mill temperature < 40 °C.",
    ],
    dontWorryAbout: [
      "Warm medium-yellow hue useful for deep golds and creams.",
    ],
    sources: [],
  },
  {
    id: "EXT_TALC60",
    code: "EXT 900-000",
    name: "60% Talc Paste (ColourFal)",
    group: "White",
    category: "EXTRA",
    swatchHex: "#E5E7EB",
    replacesNote: "60 wt% Talc · SG 1.78",
    typicalSG: 2.76,
    valsparLimitL: 3.0,
    targetHegmanUm: "< 10 µm (Hegman ≥ 6)",
    maxMillTempC: 45,
    oilAbsHint: "Talc 2 µm OA=47.2 · Concentrate Extender",
    recommended: {
      pigment: 0.0,
      talc: 60.0,
      kaolin: 0.0,
      bentoneWbs: 0.3,
      hec: 0.0,
      deltaS5225: 3.6,
      naoh25: 0.54,
      peg400: 5.0,
      coHumectant: 4.0,
      defoamer: 0.5,
      biocide: 0.3,
    },
    deltaSDosageRange: [3.0, 6.0],
    deltaSOnPigmentPct: [5, 10],
    whyThisLoading:
      "Commercial benchmark from ColourFal Zerø® 900-000 EXT (60 wt% Talc solids, SG 1.78), Heubach COLANYL® EXTENDER MS 531 (60% extender, 78% total solids ⇒ 18% non-volatile humectant/dispersant, 22% water, density 1.68 g/cm³), and Valspar Reformulated Talc Paste (60.5 wt% Talc). Load 60% Talc 2 µm + 6% DELTA-S 5225 on talc (3.6 g) + 0.54 g NaOH + 0.3 g Bentone WBS for an intermediate paste blended 15–25% into Strong Bases.",
    mustHandle: [
      "Heubach MS 531 Solids Clue: 78% Total Solids − 60% Extender = 18 wt% non-volatile humectant + dispersant, with 22 wt% Water (density 1.68 g/cm³).",
      "Concentrate vs. Direct Canister: At 5% PEG 400 it is an intermediate concentrate (blend 15–25% into Strong Bases + extra PEG/PPG). Raise PEG 400 to ≥ 12.5–13% if dispensing neat.",
      "Always use MICRON TALC 2 MICRON (D97 = 9.63 µm) — 2050 N (D97 = 22.1 µm) will settle fast, and keep final pH ≤ 9.0.",
    ],
    dontWorryAbout: [
      "Concentrate warnings on Talc:PEG or Solids:Liquids are normal when formulating a 60% paste for let-down blending.",
    ],
    sources: [
      {
        source: "Heubach COLANYL® EXTENDER MS 531",
        docRef: "Heubach - talc exteneder.pdf (p. 2–3)",
        pigmentLoading: "60 wt% colorless inorganic extender · 78 wt% total solids",
        extenderInfo: "22 wt% water · 18 wt% non-volatile liquids (calc.) · Density 1.68 g/cm³",
        dispersantInfo: "Binder-free, APEO-free (~800 ppm VOC); Hostatint MS 532 = 55% ext / 78% solids / 22% water / 1.59 g/cm³",
        notes: "Adjusts tinting strength of Colanyl 500 without changing rheology or stability.",
      },
      {
        source: "Lorama ColourFal Zerø® Brochure",
        docRef: "ColourFal-Zero-Brochure-Standard-Digital-2025.pdf (p. 8)",
        pigmentLoading: "0% pigment · 60 wt% Talc solids (SG 1.78)",
        extenderInfo: "Canister EXT · Product 900-000 · CI: Talc",
        dispersantInfo: "Use 5–7.5% DELTA-S 5225 on Talc (3.0–4.5 g) + 1.5:10 NaOH",
        notes: "Specifically designed to adjust tint strength of Strong Bases cleanly.",
      },
      {
        source: "Valspar US 8,822,580 B2",
        docRef: "AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf (p. 12)",
        pigmentLoading: "0% pigment · 60.5 wt% Talc (Reformulated)",
        extenderInfo: "4.0% PEG 300 + 1.9% Rhodasurf BC-630 + 1.9% Soy Lecithin",
        dispersantInfo: "31.7% Water + Biocide",
        notes: "Proves ~60 wt% Talc extender paste works reliably in industrial POS two-base blending.",
      },
    ],
  },
];

export interface GoldenRule {
  rule: string;
  numerator?: string;
  denominator?: string;
  limit: string;
  ideal: string;
  source: string;
  ifTooLow: string;
  ifTooHigh: string;
  linkHref?: string;
  linkLabel?: string;
}

export const GOLDEN_RULES: GoldenRule[] = [
  {
    rule: "1. DELTA-S 5225 Loading (on pigment wt & total wt%)",
    limit: "TDS: 5–10% on inorganic pig. · 10–20% on organic pig. (Hard total cap ≤ 13 wt%)",
    ideal: "2.5–8.0 wt% of total batch (+ 5–10% on Bentone WBS)",
    source: "Delta TDS + Akzo Nobel",
    ifTooLow: "Poor wetting, thick grinding paste, flocculation, settling, low color strength.",
    ifTooHigh: "Above 13 wt% total ruins dried paint water resistance & causes blistering (> cost & foam).",
  },
  {
    rule: "2. 25% NaOH / DELTA-S 5225 (wt)",
    numerator: "2.  25% NaOH Solution (wt)",
    denominator: "DELTA-S 5225 (wt)",
    limit: "0.15  (1.5 g per 10 g DELTA-S)",
    ideal: "pH 8.0–8.5 (clear red-transparent)",
    source: "Delta TDS",
    ifTooLow: "DELTA-S 5225 stays milky/turbid → inactive, thick paste, flocculation.",
    ifTooHigh: "pH > 9.5 can hurt storage stability, sensitive organics, or corrode metal parts.",
  },
  {
    rule: "3. Combined (Humectant + DELTA-S 5225) (wt%)",
    limit: "≤ 28 wt%  (pref. ≤ 24–26 wt%)",
    ideal: "13–23.5 wt%",
    source: "Akzo Nobel US20150291821",
    ifTooLow: "Tip dries out too fast; poor open-nozzle life.",
    ifTooHigh: "Plasticizes paint binder → soft film, slow drying, sticking/blocking.",
  },
  {
    rule: "4. Pigment Loading by Difficulty (Easy / Medium / Hard)",
    limit: "Easy (PR101/PY42/PW6): 48–63 wt%\nMedium (PY74/PY154/PY83/PR254): 18–25 wt%\nHard (PR112/PR122/PB15:3/PG7/PV23/PBk7): 8–15 wt%",
    ideal: "Easy: 50–55 wt%\nMedium: 20 wt%\nHard: 10–12 wt%\n(PEG 400 lacks EG/DEG solvent wetting → organics need lower load + 12% Talc)",
    source: "Delta Form. 7 + Lorama + Valspar",
    ifTooLow: "Weak tinting strength — POS machine must dose huge volumes (diluting base paint & softening film).",
    ifTooHigh: "Thick un-millable paste, high dispersant demand (>13%!), over-concentrated dosing, & rapid nozzle plugging.",
  },
  {
    rule: "5. Total Particulate Solids (Pig+Clay+Ext) (wt%)",
    limit: "4–65 wt%",
    ideal: "20–40 wt%  (oxides 50–56 wt%)",
    source: "Akzo Nobel US20150291821",
    ifTooLow: "Watery colorant, leaking, settling, poor strength.",
    ifTooHigh: "Hard to pump, nozzle clogging, heavy wear.",
  },
  {
    rule: "6. Total Solids / (Humectant + DELTA-S 5225) (wt)",
    numerator: "6.  Pigment + Clay + Extender (wt)",
    denominator: "Humectant + DELTA-S 5225 (wt)",
    limit: "0.8 to 2.75  (wt / wt)",
    ideal: "1.0 to 2.1  (wt / wt)",
    source: "Akzo Nobel US20150291821",
    ifTooLow: "Dried paint film stays soft, tacky, and easily damaged (fails blocking).",
    ifTooHigh: "Colorant dries out in/at the POS nozzle and blocks dispensing.",
  },
  {
    rule: "7. Talc 2 µm / PEG 400 (wt)",
    numerator: "7.  Talc 2 µm (wt)",
    denominator: "PEG 400 (wt)",
    limit: "< 4.9  (4.9 g per 1 g PEG)",
    ideal: "≤ 2.45–3.7  (1.0 typical)",
    source: "Valspar (wt converted)",
    ifTooLow: "If Pigment < 51% and total solids too low, colorant may drip from nozzles or settle.",
    ifTooHigh: "Talc wicks moisture away from tip → colorant dries out and PLUGS POS nozzles overnight.",
  },
  {
    rule: "8. Kaolin or Bentone WBS / PEG 400 (wt)",
    numerator: "8.  Kaolin or Bentone WBS (wt)",
    denominator: "PEG 400 (wt)",
    limit: "< 4.6 (Kaolin)  /  < 4.4 (WBS)",
    ideal: "≤ 2.31 (Kaolin)  /  ≤ 2.22 (WBS)",
    source: "Valspar + Elementis TDS",
    ifTooLow: "Insufficient anti-settling → hard sediment at bottom of canister (especially PR101/PY42).",
    ifTooHigh: "Excessive viscosity, high pumping pressure, nozzle drying/plugging.",
  },
  {
    rule: "9. Min. (Bentone WBS + Talc) when Pig < 51 wt%",
    limit: "≥ 2 wt%",
    ideal: "10–15 wt% Talc + 0.2–0.8 wt% WBS",
    source: "Akzo Nobel US20150291821",
    ifTooLow: "Viscosity too low → drips/leaks from open nozzles & pigments settle.",
    ifTooHigh: "Excess solids raise high-shear viscosity → pump wear & tip drying.",
  },
  {
    rule: "10. Final Batch pH",
    limit: "pH 8.0–9.0  (Heucotint US std: 8.3–8.9)",
    ideal: "pH 8.0–8.5 (DELTA-S) · 8.4–8.9 finished (Talc slurry 9.35)",
    source: "Delta TDS + Heucotint US + Talc COA",
    ifTooLow: "Below pH 8.0 de-activates DELTA-S 5225 → turns turbid, thickens & flocculates.",
    ifTooHigh: "Above pH 9.5 hurts storage stability, sensitive pigments, & corrodes metal parts.",
  },
  {
    rule: "11. Grind Fineness (Hegman & µm)",
    limit: "Hegman ≥ 6 (≤ 25 µm POS std.) · ≤ 10 µm Akzo tight cap",
    ideal: "6–7 µm (~Hegman 7.5 lab) · Min. pass: Hegman 6 (Heucotint US)",
    source: "Heucotint US + Akzo Nobel + Delta PPTX",
    ifTooLow: "Below Hegman 6 (> 25 µm coarse grit): weak color strength, fast settling, & POS pump valve/seal wear.",
    ifTooHigh: "Over-milling too far below ~5 µm: wastes time, builds heat (> 40 °C), & can cause viscosity rise/re-agglomeration.",
  },
  {
    rule: "12. Non-Ionic Wetting Agents (Optional — Only If Required)",
    limit: "0–4 wt% co-wetter · Total (DELTA-S 5225 + Non-ionic) ≤ 13 wt%",
    ideal: "0 wt% if DELTA-S 5225 works alone · 1–3 wt% (or 0.3–0.8% Surfynol) for hard organics/PBk7",
    source: "India Buyer Guide (VOC/APEO-Free Tiers)",
    ifTooLow: "Not needed unless dry powder wets slowly, mill foams/micro-airs, or hard organics fail rub-out (ΔE > 1.0).",
    ifTooHigh: "Above 13 wt% combined surfactant ruins dried paint water resistance, softens film, & causes blistering/foaming.",
    linkHref: "/non-ionic-agents",
    linkLabel: "Open Non-Ionic Wetters Guide →",
  },
];

export const RAW_MATERIAL_COAS = [
  {
    name: "MICRON TALC 2 MICRON",
    supplier: "20 Microns Ltd. (FDTALP30009)",
    badge: "PREFERRED",
    specs: [
      ["PSD D(50)", "2.854 µm (spec 2.0–3.0)"],
      ["PSD D(97)", "9.631 µm (spec 4.0–10.0) — PASSES <10 µm"],
      ["Oil Absorption", "47.20 g/100 g"],
      ["10% Slurry pH", "9.36 (alkaline — safe with DELTA-S)"],
      ["True Specific Gravity", "~2.76 g/cm³ (use SG, NOT loose BD 338 g/L)"],
      ["Weight Factor (SG/1.125)", "2.45"],
    ],
  },
  {
    name: "MICRON TALC 2050 N",
    supplier: "20 Microns Ltd. (FDTALP30128)",
    badge: "CAUTION",
    specs: [
      ["PSD D(50)", "6.245 µm (spec 5.0–7.0)"],
      ["PSD D(97)", "22.132 µm (spec 17–23) — HIGH settling/wear risk!"],
      ["Oil Absorption", "42.20 g/100 g"],
      ["10% Slurry pH", "9.35 (alkaline — safe with DELTA-S)"],
      ["True Specific Gravity", "2.76 g/cm³ (loose BD 356 g/L)"],
      ["Weight Factor (SG/1.125)", "2.45"],
    ],
  },
  {
    name: "BENTONE® WBS",
    supplier: "Elementis (Smectite Clay)",
    badge: "THICKENER",
    specs: [
      ["Composition", "Beneficiated smectite clay, 100% active"],
      ["Particle Size", "98% < 53 µm (must mill to < 7–10 µm!)"],
      ["Specific Gravity", "ca. 2.5 g/cm³"],
      ["Weight Factor (SG/1.125)", "2.22"],
      ["Incorporation", "8% pre-gel in water (10 min HSD) OR shear powder in water first"],
      ["DELTA-S wetting rule", "Add 5–10% DELTA-S 5225 on bentonite weight"],
    ],
  },
  {
    name: "DELTA-S® 5225",
    supplier: "Delta Additives",
    badge: "DISPERSANT",
    specs: [
      ["Composition", "Fatty acid-based polymer, > 98% active"],
      ["Acid / Amine Value", "44–51 / 45–50 mg KOH/g"],
      ["Neutralization", "1.5 pbw 25% NaOH per 10.0 pbw DELTA-S (pH 8.0–8.5)"],
      ["Visual Cue", "Turbid/milky → clear red-transparent when ready"],
      ["Dosage", "5–10% inorganic · 10–20% organic · 1–5% TiO₂ · 5–10% bentonite"],
      ["Avoid", "Do NOT use Ammonia as neutralizer"],
    ],
  },
  {
    name: "MagCe CERAMIC GRINDING BEADS (IN LAB)",
    supplier: "Zirconium Oxide Ceramic · HSN 69149090 · 25 kg Bucket",
    badge: "GRINDING MEDIA",
    specs: [
      ["Bead Size", "0.9 / 1.1 mm (matches Akzo 1.0 mm patent spec!)"],
      ["Raw Material & Color", "Zirconium Oxide Powder · Brown"],
      ["Bulk Density", "3.8 kg/L (~2.4× heavier than glass beads ~1.5 kg/L)"],
      ["Mill Behavior vs. Glass", "Higher kinetic impact → faster grind, zero glass-chip wear"],
      ["Pass & Temp Control", "Keep < 40 °C (< 43 °C PBk7); check Hegman after 1–2 passes"],
    ],
  },
];

export const AVOID_LIST = [
  { item: "Polymeric Binder / Latex", reason: "Must be 0% (never > 5%). Severely blocks POS nozzles (Akzo Ex. 10 dropped rating from 4–5 to 2!)." },
  { item: "Ammonia with DELTA-S 5225", reason: "Not recommended by Delta (Tip 4.3). Always use 25% NaOH (or DELTA-S 95)." },
  { item: "NPEs / APEs", reason: "Nonyl/octyl phenol ethoxylates — avoid for environmental & regulatory compliance." },
  { item: "Alkyl Polyglycosides (APG)", reason: "Akzo Nobel warns: poor stability, viscous, and strong yellow color ruins whites/pastels." },
  { item: "Cationic Surfactants", reason: "Flocculate anionic/non-ionic architectural base paints." },
  { item: "Polyamide Dispersants (≥2 amino groups)", reason: "Avoided by Akzo Nobel for open-nozzle compatibility." },
  { item: "Surfactant > 13 wt%", reason: "Causes poor water resistance and blistering in dried paint films." },
  { item: "Excess HEC / Cellulosic Thickener", reason: "Can clash with solventborne alkyd paints — prefer Bentone WBS (keep HEC ≤ 0.2% max)." },
];

export const VISCOSITY_TARGETS = [
  {
    test: "Low Shear (LSV, 0.01 s⁻¹ return) → ViscoQC 10 rpm",
    range: "0.3–10.0 Pa·s (pref. 0.5–6.0 · ideal 0.65–4.0) | ViscoQC 300 @ 10 rpm (RH3/RH4): 300–10,000 (pref. 500–6,000 · ideal 650–4,000 mPa·s)",
    low: "Pigment settles in canister & slow leaking from nozzles",
    high: "High start-up pressure → inaccurate dispensing",
    source: "Akzo Nobel US20150291821A1 (¶0044)",
  },
  {
    test: "Medium Shear (MSV, Stormer KU) → ViscoQC Curve",
    range: "75 ± 15 KU (60–90 KU) · Cold Cap: ≤ 120 KU (< 20 °C) | ViscoQC 300: ~140–750 mPa·s @ ~200 rpm (RH3/RH4 @ 10→100 rpm: ~1,200–3,500 → ~350–950 mPa·s; Cold ≤ ~2,000–2,600)",
    low: "Drops below 60 KU at 45–50 °C → dripping from open POS nozzles & settling",
    high: "Exceeds 120 KU below 20 °C → POS pump stalls, cavitates & mis-doses",
    source: "Soujanya Smartint 1200 TDS + POS Machine Limit + Akzo",
  },
  {
    test: "Temperature Stability Window (10–50 °C)",
    range: "Cold (< 10–20 °C): stay ≤ 90 KU (hard cap 120 KU) · Hot (45–50 °C): stay ≥ 60 KU | ViscoQC 300: Cold 100 rpm ≤ ~1,500–2,000 mPa·s · Hot 10 rpm ≥ 500 mPa·s",
    low: "At 45–50 °C, viscosity drops below 60 KU → leaks/drips & canister settling",
    high: "Below 10–20 °C, viscosity thickens above 120 KU → exceeds dispenser limit",
    source: "Soujanya Hint (75 ± 15 KU) + Dispenser Pump Spec",
  },
  {
    test: "High Shear (HSV, 10,000 s⁻¹ Cone & Plate) → ViscoQC 100 rpm",
    range: "Overall 0.02–0.4 Pa·s (20–400 mPa·s) · <40% pig: 0.02–0.1 (20–100) | >40% pig: 0.5–0.7 Pa·s (500–700 mPa·s) | ViscoQC 100 rpm proxy: ~350–950 mPa·s",
    low: "Dripping / poor pump metering precision",
    high: "Excessive POS pump seal wear; impossible to pump",
    source: "Akzo Nobel US20150291821A1 (¶0046/0065)",
  },
  {
    test: "Delta Lab Ref. (Brookfield SP3, 30 rpm) → ViscoQC RH3",
    range: "~1075–1864 mPa·s (at ~31.8 °C) | Direct 1:1 on Anton Paar ViscoQC 300 RH3 @ 30 rpm: ~1,075–1,864 mPa·s",
    low: "Settling / dripping",
    high: "Slow flow / air entrapment during grind",
    source: "Delta Colorants Universal PPTX (p. 5–6)",
  },
];

export const COMMERCIAL_BENCHMARKS = [
  {
    company: "Soujanya Color (Smartint 1200)",
    docRef: "SOUJANYA- Smartint Machine Colorants.pdf",
    badge: "VISCOSITY",
    specHighlight: "75 ± 15 KU (60–90 KU) | ViscoQC ~1,200–3,500 (10 rpm) → ~350–950 mPa·s (100 rpm)",
    details:
      "All 16 universal colorants (PW6, PBk7, PY74, PY83, PY138, PG7, PG36, PB15:1, PB15:3, PV23, PR112, PR254, PR122, PY42, PR101, Raw Umber) lock to 75 ± 15 KU (~140–750 mPa·s @ ~200 rpm on ViscoQC), Total Solids 60–82%, SG 1.23–1.86.",
  },
  {
    company: "Heubach (HEUCOTINT™ US)",
    docRef: "HEUCOTINT_US_02-23.pdf",
    badge: "HEGMAN & pH",
    specHighlight: "Hegman 6 · pH 8.3–8.9 (typical 8.5) · VOC 0.00 g/L",
    details:
      "All 15 VOC-free/APE-free POS colorants (p. 3) specify Hegman Grind = 6 (~25 µm max coarse spec; 6–7 µm lab ideal) and finished batch pH 8.3–8.9 (oxides 8.4–8.8, PY74/PR254 8.5, PG7 8.7, PR122 8.3, PB15:2 8.9).",
  },
  {
    company: "Lorama (ColourFal Zerø®)",
    docRef: "ColourFal-Zero-Brochure-Standard-Digital-2025.pdf",
    badge: "EXTENDER BASE",
    specHighlight: "900-000 EXT: Talc 60 wt% solids · SG 1.78",
    details:
      "Page 8 lists 900-000 EXT (Canister EXT, Colour Index: Talc, 60% Solids by Wt, SG 1.78) to dilute strong bases cleanly—matching Valspar's ~60.5 wt% Talc extender paste.",
  },
];

export const QC_TESTS = [
  {
    id: "syringe",
    title: "1. Open-Nozzle Syringe Test (18 h)",
    method: "Draw 30 mL de-aerated colorant into syringe, hang open tip down at 25 °C for 18 h (or dispense 5 mL every hour × 6).",
    target: "Rating 4–5/5 (dispenses easily by hand; no hard plug or stalactite).",
  },
  {
    id: "sandtrail",
    title: "2. Sand Trail Test (24 h)",
    method: "Draw down 0.08 mm (3 mil) wet film, sprinkle fine sand strips every 30–60 min.",
    target: "Sand must still stick at 24 hours (proves tip won't dry overnight).",
  },
  {
    id: "blocking",
    title: "3. Blocking Test (ASTM D 4946-89)",
    method: "Mix 9 vol% colorant into clear waterborne base (Tg 10–20 °C), 6 mil film dried 7 days, press face-to-face at 50 °C.",
    target: "Score ≥ 4/10 (ideal 6–9) — painted surfaces won't stick together.",
  },
  {
    id: "rubout",
    title: "4. Leneta 2% Rub-Out Test (Acrylic + Alkyd)",
    method: "Let down 2% colorant in BOTH waterborne acrylic emulsion AND solventborne alkyd enamel. Finger-rub half while wet.",
    target: "ΔE < 1.0 between rubbed and unrubbed (no flocculation / viscosity crash).",
  },
  {
    id: "aging",
    title: "5. Storage, Heat Aging & Water Spot",
    method: "Recheck viscosity after 24 h and after 60 °C heat aging (~200 h). Put water drop on overnight-dried film.",
    target: "Minimal viscosity drift, no hard settling, minimal blistering.",
  },
];
