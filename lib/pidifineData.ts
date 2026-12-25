import { DENSITIES, DifficultyCategory, WEIGHT_FACTORS } from "./colorantsData";
import type { CheckResult, CheckStatus } from "./evaluateRecipe";

export interface PidifineConversionWeights {
  pasteWt: number; // wt% of Pidifine Pigment Paste used
  talc: number; // Added Talc (2 µm or 2050 N)
  kaolin: number; // Added optional Kaolin
  bentoneWbs: number; // Added Bentone WBS thickener
  hec: number; // Optional HEC (0 default, max 0.5)
  deltaS5225: number; // Added DELTA-S 5225 (wets added Talc + Bentone WBS)
  naoh25: number; // Added 25% NaOH (neutralizes DELTA-S + raises pH 6-8 -> 8.0-8.5)
  peg400: number; // Added PEG 400
  coHumectant: number; // Added PPG 725 or Glycerol
  defoamer: number; // Added Defoamer
  biocide: number; // Added Biocide
}

export interface PidifineSpec {
  id: string; // e.g. "P765"
  pidifineCode: string; // "P 765"
  name: string;
  pigmentCode: string; // "PB15:3"
  studioPigmentId: string; // maps to PIGMENTS id in colorantsData
  category: DifficultyCategory;
  swatchHex: string;
  brochurePigmentRange: string; // e.g. "35–40%"
  defaultAssumedPigmentPct: number; // midpoint e.g. 37.5
  pdfSolidsRange: string; // e.g. "40–46%"
  defaultAssumedSolidsPct: number; // midpoint e.g. 43.0
  densityRange: string; // e.g. "1.13–1.19 g/cm³"
  midDensity: number;
  phRange: string; // "6 to 8"
  lightfastness: string; // "Full 8 / Red 7"
  weatherfastness: string; // "Full 5 / Red 4"
  applicationGrade: "Exterior + Interior" | "Interior Preferred";
  typicalPigSG: number;
  valsparLimitL: number;
  targetPosPigmentRange: [number, number];
  pdfPath: string; // encoded or raw path under /PDFs/Pidilite Pigment Pastes/...
  hasIndividualPdf: boolean;
  recommended: PidifineConversionWeights;
  conversionSummary: string;
  mustHandle: string[];
  dontWorryAbout: string[];
}

export const PIDIFINE_OVERALL_HINTS = {
  brochureVsPdf:
    "Printed brochures report pure Pigment Content (%) only; website PDFs report % Solid Content (all non-volatile matter remaining after lab drying at 105–110 °C: Pigment + Non-Volatile Surfactants + Humectants + any Extender). Subtracting Brochure Pigment % from PDF % Solid Content reveals ~5–20% non-pigment non-volatile solids already inside the paste!",
  densityClue:
    "Calculated density from Pigment % + Non-Pigment Solids + Water matches the PDF Density (g/cm³) almost identically for P 755, P 783, P 748, P 751, P 705, P 731, P 765, P 768, and P 721—proving they contain little to no heavy mineral extender (like Akzo Strong Bases). Only P 709 (PY74) and P 701 (PY42) sit slightly denser, pointing to extra dispersant salts or minor clay.",
  noViscosityInPdf:
    "While TDS PDFs omit viscosity, Pidilite's 5 SDS/MSDS sheets reveal Viscosity @ 30 °C: P 701 (PY42) is 100–110 KU (ViscoQC 300: ~900–1,450 mPa·s @ ~200 rpm / ~3,500–4,800 → ~1,000–1,450 at 10→100 rpm RH4 — already near 120 KU cold cap!), P 765/P 768 are 1–50 poise (ViscoQC 300: 100–5,000 mPa·s RH3/RH4), and P 731/P 751 are 1–30 poise (ViscoQC 300: 100–3,000 mPa·s RH3/RH4). Always lock your final POS batch into 60–90 KU (ViscoQC ~1,200–3,500 @ 10 rpm → ~350–950 mPa·s @ 100 rpm) using Bentone WBS pre-gel.",
  waterBaseAndVoc:
    "Pidilite explicitly designates these grades for 'Water base Paints' (Waterborne), and all 5 SDSs confirm 'Not Hazardous / Non-flammable' (no hazardous Ethylene Glycol disclosure) with 'Protect from frost'. Do NOT assume solventborne alkyd compatibility without a rub-up test, and keep inherited non-pigment solids (~5–20%) inside your ≤ 28 wt% Combined Humectant+Surfactant ceiling.",
  phAndMixing:
    "Pidifine pastes sit at pH 6–8, AND SDS Section X explicitly lists 'Strong bases, Amines, Ammonia' as incompatible materials! Never add Ammonia, AMP-95, or raw NaOH directly to Pidifine. Always disperse Talc + Bentone WBS + NaOH-neutralized DELTA-S 5225 (pH 8.0–8.5, clear red-transparent) FIRST, then stir Pidifine Paste in gently (500–800 rpm)—zero pigment bead milling needed!",
};

export const PIDIFINE_PASTES: PidifineSpec[] = [
  // === CATEGORY A: EASY INORGANIC OXIDES ===
  {
    id: "P721",
    pidifineCode: "P 721",
    name: "Pidifine Red Oxide Fine Paste",
    pigmentCode: "PR101",
    studioPigmentId: "PR101",
    category: "EASY",
    swatchHex: "#9E2A22",
    brochurePigmentRange: "67–70%",
    defaultAssumedPigmentPct: 68.5,
    pdfSolidsRange: "72–78%",
    defaultAssumedSolidsPct: 75.0,
    densityRange: "2.10–2.16 g/cm³",
    midDensity: 2.13,
    phRange: "6 to 8",
    lightfastness: "Full 8 / Red 7",
    weatherfastness: "Full 5 / Red 4",
    applicationGrade: "Exterior + Interior",
    typicalPigSG: 5.1,
    valsparLimitL: 5.0,
    targetPosPigmentRange: [48, 56],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/reds/Pidifine Pigment Red Fine Paste P 721 PR 101 oxide.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 76.0,
      talc: 0.0,
      kaolin: 0.0,
      bentoneWbs: 0.6,
      hec: 0.0,
      deltaS5225: 0.5,
      naoh25: 0.08,
      peg400: 10.0,
      coHumectant: 3.5,
      defoamer: 0.3,
      biocide: 0.2,
    },
    conversionSummary:
      "76% P 721 delivers ~52.1% PR101 + ~19.0% paste water. Use 0% Talc! Just add 0.6% Bentone WBS (as 8% pre-gel) + ~13.5% added PEG 400 / PPG 725 so solids + liquids balance without canister settling.",
    mustHandle: [
      "Add 0.5–0.8% Bentone WBS (pre-gelled in your free DM water) so dense SG 5.1 iron oxide never cakes in unstirred canisters.",
      "Pidifine P 721 already supplies ~4.9% inherited non-pigment solids at 76% paste dose—account for it inside ≤ 28% combined ceiling!",
      "Check final pH (8.0–8.8) after adding Bentone WBS & neutralized DELTA-S 5225.",
    ],
    dontWorryAbout: [
      "0% Talc needed (PR101 at ~52% already resists tip drying; Valspar uses 0% Talc).",
      "No bead milling required — pigment is pre-dispersed at 67–70%.",
    ],
  },
  {
    id: "P701",
    pidifineCode: "P 701",
    name: "Pidifine Yellow Oxide Fine Paste",
    pigmentCode: "PY42",
    studioPigmentId: "PY42",
    category: "EASY",
    swatchHex: "#C98E2B",
    brochurePigmentRange: "55–60%",
    defaultAssumedPigmentPct: 57.5,
    pdfSolidsRange: "70–76%",
    defaultAssumedSolidsPct: 73.0,
    densityRange: "1.87–1.93 g/cm³",
    midDensity: 1.9,
    phRange: "6 to 8",
    lightfastness: "Full 8 / Red 7",
    weatherfastness: "Full 5 / Red 4",
    applicationGrade: "Exterior + Interior",
    typicalPigSG: 4.05,
    valsparLimitL: 5.0,
    targetPosPigmentRange: [45, 53],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/yellows/Pidifine Pigment Yellow Fine Paste P 701 PY 42.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 84.0,
      talc: 0.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 0.4,
      naoh25: 0.06,
      peg400: 6.5,
      coHumectant: 2.5,
      defoamer: 0.3,
      biocide: 0.2,
    },
    conversionSummary:
      "84% P 701 delivers ~48.3% PY42 PLUS ~13.0% inherited non-pigment solids! Keep added humectant moderate (9%) so total combined humectant+additives stays ~22.4% (safely ≤ 28%).",
    mustHandle: [
      "CRITICAL: P 701 has a 15.5% gap between PDF Solids (73%) and Brochure Pigment (57.5%). Don't overload extra PEG 400 or combined liquids will exceed 28% and soften paint films!",
      "Only ~5.5% free DM water remains at 84% P 701 — blend dry Bentone WBS carefully under shear or slightly drop P 701 to 78% (~45% PY42) for easier mixing.",
      "0% Talc needed (Valspar Table 11 Yellow Oxide = 0% Talc).",
    ],
    dontWorryAbout: [
      "Excellent Lightfastness (8/7) & Weatherfastness (5/4) for exterior shades.",
    ],
  },

  // === CATEGORY B: MEDIUM ORGANICS ===
  {
    id: "P709",
    pidifineCode: "P 709",
    name: "Pidifine Fast Yellow Fine Paste",
    pigmentCode: "PY74",
    studioPigmentId: "PY74",
    category: "MEDIUM",
    swatchHex: "#E5C100",
    brochurePigmentRange: "23–27%",
    defaultAssumedPigmentPct: 25.0,
    pdfSolidsRange: "42–48%",
    defaultAssumedSolidsPct: 45.0,
    densityRange: "1.13–1.19 g/cm³",
    midDensity: 1.16,
    phRange: "6 to 8",
    lightfastness: "Full 7 / Red 6",
    weatherfastness: "Full 4 / Red 3",
    applicationGrade: "Interior Preferred",
    typicalPigSG: 1.4,
    valsparLimitL: 3.5,
    targetPosPigmentRange: [15, 20],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/yellows/Pidifine Pigment Yellow Fine Paste P 709 PY 74.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 66.0,
      talc: 9.0,
      kaolin: 0.0,
      bentoneWbs: 0.4,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 7.5,
      coHumectant: 3.0,
      defoamer: 0.4,
      biocide: 0.2,
    },
    conversionSummary:
      "P 709 is relatively dilute (25% PY74) with 20% inherited non-pigment solids! Use 66% P 709 (= 16.5% PY74) + 9% Talc 2 µm + only ~10.5% added PEG/PPG so combined humectant+additives sits near 25%.",
    mustHandle: [
      "HIGH INHERITED SOLIDS ALERT: P 709 shows 45% PDF Solids vs 25% Brochure Pigment (~20% non-pigment solids!). Keep added PEG 400 + PPG 725 around 10–11% max so combined film-softening liquids stay < 26–28%!",
      "At 66% P 709, inherited paste water is already ~36.3% + ~12.1% free DM water (~48.4% total water), leaving tight viscosity headroom — confirm 60–90 KU.",
      "Marked 'Interior' (Weatherfastness reduction = 3) — use P 755 (PY154) for exterior facades.",
    ],
    dontWorryAbout: [
      "Keep Talc modest (8–10%) — avoids Valspar < 1 h plugging seen at high talc on PY74.",
    ],
  },
  {
    id: "P755",
    pidifineCode: "P 755",
    name: "Pidifine Exterior Yellow Fine Paste",
    pigmentCode: "PY154",
    studioPigmentId: "PY154",
    category: "MEDIUM",
    swatchHex: "#E8B900",
    brochurePigmentRange: "30–35%",
    defaultAssumedPigmentPct: 32.5,
    pdfSolidsRange: "40–46%",
    defaultAssumedSolidsPct: 43.0,
    densityRange: "1.13–1.19 g/cm³",
    midDensity: 1.16,
    phRange: "6 to 8",
    lightfastness: "Full 8 / Red 7",
    weatherfastness: "Full 5 / Red 4",
    applicationGrade: "Exterior + Interior",
    typicalPigSG: 1.5,
    valsparLimitL: 3.5,
    targetPosPigmentRange: [16, 20],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/yellows/Pidifine Pigment Yellow Fine Paste P 755 PY 154.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 56.0,
      talc: 10.0,
      kaolin: 0.0,
      bentoneWbs: 0.4,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 10.0,
      coHumectant: 4.0,
      defoamer: 0.4,
      biocide: 0.2,
    },
    conversionSummary:
      "56% P 755 gives ~18.2% PY154 + ~5.9% inherited additives + 31.9% paste water. Disperse 10% Talc 2 µm + 0.4% WBS + 1.2% DELTA-S in the ~17.6% free water first, then blend P 755 gently.",
    mustHandle: [
      "Excellent exterior Lightfastness (8/7) & Weatherfastness (5/4) — ideal exterior yellow!",
      "Keep Talc : PEG 400 well below 3.7:1 (10% Talc : 10% PEG = 1.0:1, super safe!).",
    ],
    dontWorryAbout: [
      "Clean density match (1.13–1.19) shows negligible filler in P 755, giving full flexibility to use Micron Talc 2 µm.",
    ],
  },
  {
    id: "P783",
    pidifineCode: "P 783",
    name: "Pidifine Orange Yellow Fine Paste",
    pigmentCode: "PY83",
    studioPigmentId: "PY83",
    category: "MEDIUM",
    swatchHex: "#E68A00",
    brochurePigmentRange: "35–40%",
    defaultAssumedPigmentPct: 37.5,
    pdfSolidsRange: "41–47%",
    defaultAssumedSolidsPct: 44.0,
    densityRange: "1.13–1.19 g/cm³",
    midDensity: 1.16,
    phRange: "6 to 8",
    lightfastness: "Full 7 / Red 6",
    weatherfastness: "Full 4 / Red 3",
    applicationGrade: "Interior Preferred",
    typicalPigSG: 1.45,
    valsparLimitL: 3.5,
    targetPosPigmentRange: [16, 20],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/yellows/Pidifine Pigment Yellow Fine Paste P 783- py 83.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 48.0,
      talc: 11.0,
      kaolin: 0.0,
      bentoneWbs: 0.4,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 11.0,
      coHumectant: 4.5,
      defoamer: 0.4,
      biocide: 0.2,
    },
    conversionSummary:
      "48% P 783 delivers ~18.0% PY83 + ~3.1% inherited additives, leaving ~23% free water headroom for clean 2 µm Talc (11%) + Bentone WBS (0.4%) + PEG 400 + PPG 725.",
    mustHandle: [
      "Watch Stormer viscosity (60–90 KU) and rub-up compatibility when shifting from pH 6–8 paste to pH 8.0–8.5.",
    ],
    dontWorryAbout: [
      "Low inherited additive solids (~6.5% on paste = only 3.1% in final batch) leaves lots of room for PEG 400 + PPG 725.",
    ],
  },
  {
    id: "P705",
    pidifineCode: "P 705",
    name: "Pidifine Exterior Red Fine Paste",
    pigmentCode: "PR254",
    studioPigmentId: "PR254",
    category: "MEDIUM",
    swatchHex: "#C91E2B",
    brochurePigmentRange: "43–48%",
    defaultAssumedPigmentPct: 45.5,
    pdfSolidsRange: "47–53%",
    defaultAssumedSolidsPct: 50.0,
    densityRange: "1.20–1.26 g/cm³",
    midDensity: 1.23,
    phRange: "6 to 8",
    lightfastness: "Full 8 / Red 7",
    weatherfastness: "Full 5 / Red 4",
    applicationGrade: "Exterior + Interior",
    typicalPigSG: 1.5,
    valsparLimitL: 3.5,
    targetPosPigmentRange: [17, 21],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/reds/Pidifine Pigment Red Fine Paste P 705 PR254.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 42.0,
      talc: 11.0,
      kaolin: 0.0,
      bentoneWbs: 0.4,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 11.0,
      coHumectant: 4.5,
      defoamer: 0.5,
      biocide: 0.2,
    },
    conversionSummary:
      "High-load PR254 paste (45.5% pig, 4.5% additives)! 42% P 705 gives ~19.1% PR254 + ~1.9% inherited additives, leaving ~29% free water headroom for Talc + PEG/PPG let-down.",
    mustHandle: [
      "Run rub-up compatibility test after dilution — DPP PR254 is bright exterior red and shows flocculation immediately if shocked.",
      "Do not overheat or over-shear during blending.",
    ],
    dontWorryAbout: [
      "Top Lightfastness (8/7) & Weatherfastness (5/4) + very low inherited additives (~1.9% in batch).",
    ],
  },

  // === CATEGORY C: HARD ORGANICS & BLACK ===
  {
    id: "P748",
    pidifineCode: "P 748",
    name: "Pidifine Interior Red Fine Paste",
    pigmentCode: "PR112",
    studioPigmentId: "PR112",
    category: "HARD",
    swatchHex: "#B81D2B",
    brochurePigmentRange: "37–42%",
    defaultAssumedPigmentPct: 39.5,
    pdfSolidsRange: "48–54%",
    defaultAssumedSolidsPct: 51.0,
    densityRange: "1.12–1.18 g/cm³",
    midDensity: 1.15,
    phRange: "6 to 8",
    lightfastness: "Full 6 / Red 5",
    weatherfastness: "Full 4 / Red 4",
    applicationGrade: "Interior Preferred",
    typicalPigSG: 1.4,
    valsparLimitL: 2.5,
    targetPosPigmentRange: [10, 14],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/reds/Pidifine Pigment Red Fine Paste P 748 PR 112.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 29.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 11.0,
      coHumectant: 4.5,
      defoamer: 0.5,
      biocide: 0.25,
    },
    conversionSummary:
      "Only 29% P 748 gets ~11.5% PR112 (matching Lorama/Valspar POS strength!) + ~3.3% inherited additives. Add 12% Talc 2 µm + 0.5% WBS + 15.5% PEG/PPG + ~41% free water.",
    mustHandle: [
      "Do NOT dose P 748 at 30% actual pigment — Delta Form. 6 used 30% PR112 only for in-plant with 17% dispersant! Cut to ~11–13% PR112 via 28–33% paste.",
      "Always test 24 h Sand Trail & rub-up in HASE-thickened interior latex bases.",
    ],
    dontWorryAbout: [
      "Plenty of free water headroom (~41%) makes dispersing Talc 2 µm + Bentone WBS effortless.",
    ],
  },
  {
    id: "P751",
    pidifineCode: "P 751",
    name: "Pidifine Bluish Red (PR 8) Paste",
    pigmentCode: "PR8",
    studioPigmentId: "PR112",
    category: "HARD",
    swatchHex: "#A81C38",
    brochurePigmentRange: "35–40%",
    defaultAssumedPigmentPct: 37.5,
    pdfSolidsRange: "41–47%",
    defaultAssumedSolidsPct: 44.0,
    densityRange: "1.13–1.19 g/cm³",
    midDensity: 1.16,
    phRange: "6 to 8",
    lightfastness: "Full 6 / Red 5",
    weatherfastness: "Full 4 / Red 3",
    applicationGrade: "Interior Preferred",
    typicalPigSG: 1.45,
    valsparLimitL: 2.5,
    targetPosPigmentRange: [10, 14],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/reds/Pidifine Pigment Red Fine Paste P 751 PR 8 Interior red.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 31.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 11.0,
      coHumectant: 4.5,
      defoamer: 0.5,
      biocide: 0.25,
    },
    conversionSummary:
      "31% P 751 delivers ~11.6% PR8 + ~2.0% inherited additives. Let down with 12% Talc 2 µm + 0.5% WBS + 11% PEG 400 + 4.5% PPG 725.",
    mustHandle: [
      "Interior bluish red only (Weatherfastness reduction = 3) — keep away from exterior paints.",
    ],
    dontWorryAbout: [
      "Zero bead milling required; gentle Extender Base blending hits target viscosity cleanly.",
    ],
  },
  {
    id: "P765",
    pidifineCode: "P 765",
    name: "Pidifine Fast Blue (GS) Fine Paste",
    pigmentCode: "PB15:3",
    studioPigmentId: "PB153",
    category: "HARD",
    swatchHex: "#0B4F9C",
    brochurePigmentRange: "35–40%",
    defaultAssumedPigmentPct: 37.5,
    pdfSolidsRange: "40–46%",
    defaultAssumedSolidsPct: 43.0,
    densityRange: "1.13–1.19 g/cm³",
    midDensity: 1.16,
    phRange: "6 to 8",
    lightfastness: "Full 8 / Red 7",
    weatherfastness: "Full 5 / Red 4",
    applicationGrade: "Exterior + Interior",
    typicalPigSG: 1.6,
    valsparLimitL: 2.5,
    targetPosPigmentRange: [9, 13],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/Pidifine Pigment Blue Fine Paste P 765 PB 15 3.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 29.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 11.0,
      coHumectant: 4.8,
      defoamer: 0.6,
      biocide: 0.25,
    },
    conversionSummary:
      "29% P 765 gives ~10.9% PB15:3 + ~1.6% inherited additives. Add 12% Talc 2 µm (capped at 1.09:1 Talc:PEG!), 0.5% WBS, 11% PEG 400 + 4.8% PPG 725 so #1 plugging-prone Blue passes 24 h Sand Trail.",
    mustHandle: [
      "#1 NOZZLE-PLUGGING COLOR IN VALSPAR: Strictly cap Talc ≤ 12% (never overload to 25%+ or tip crusts in 1 h!).",
      "Run 24 h Sand Trail + HASE thickener rub-up compatibility test.",
    ],
    dontWorryAbout: [
      "~10.9% PB15:3 matches commercial POS tint strength with ~40% free water headroom.",
    ],
  },
  {
    id: "P731",
    pidifineCode: "P 731",
    name: "Pidifine Green Fine Paste",
    pigmentCode: "PG7",
    studioPigmentId: "PG7",
    category: "HARD",
    swatchHex: "#007A4D",
    brochurePigmentRange: "50–55%",
    defaultAssumedPigmentPct: 52.5,
    pdfSolidsRange: "59–65%",
    defaultAssumedSolidsPct: 62.0,
    densityRange: "1.36–1.42 g/cm³",
    midDensity: 1.39,
    phRange: "6 to 8",
    lightfastness: "Full 8 / Red 7",
    weatherfastness: "Full 5 / Red 4",
    applicationGrade: "Exterior + Interior",
    typicalPigSG: 2.1,
    valsparLimitL: 2.5,
    targetPosPigmentRange: [9, 13],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/Pidifine Pigment Green Fine Paste P 731 PG7.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 22.0,
      talc: 12.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 11.0,
      coHumectant: 4.8,
      defoamer: 0.8,
      biocide: 0.25,
    },
    conversionSummary:
      "P 731 is ultra-concentrated (52.5% PG7!). Just 22% P 731 provides ~11.6% PG7 + ~2.1% inherited additives, leaving ~47% free water headroom to blend Talc 2 µm + Bentone WBS + PEG 400/PPG 725.",
    mustHandle: [
      "Check foam closely — PG7 pastes trap air easily during stirring; keep 0.8–1.2% defoamer and vacuum de-aerate.",
      "Do NOT exceed ~24% P 731 paste in POS or colorant will be way over-strength.",
    ],
    dontWorryAbout: [
      "Massive cost advantage: 1 kg of P 731 makes ~4.5 kg of finished PG7 POS colorant!",
    ],
  },
  {
    id: "P768",
    pidifineCode: "P 768",
    name: "Pidifine Black Fine Paste",
    pigmentCode: "PBk7",
    studioPigmentId: "PBk7",
    category: "HARD",
    swatchHex: "#1F2428",
    brochurePigmentRange: "35–40%",
    defaultAssumedPigmentPct: 37.5,
    pdfSolidsRange: "41–47%",
    defaultAssumedSolidsPct: 44.0,
    densityRange: "1.17–1.23 g/cm³",
    midDensity: 1.2,
    phRange: "6 to 8",
    lightfastness: "Full 8 / Red 8",
    weatherfastness: "Full 5 / Red 5",
    applicationGrade: "Exterior + Interior",
    typicalPigSG: 1.85,
    valsparLimitL: 3.5,
    targetPosPigmentRange: [8, 12],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/Pidifine Pigment Blue Fine Paste P 768 PBK 7.pdf",
    hasIndividualPdf: true,
    recommended: {
      pasteWt: 27.0,
      talc: 13.0,
      kaolin: 0.0,
      bentoneWbs: 0.5,
      hec: 0.0,
      deltaS5225: 1.2,
      naoh25: 0.18,
      peg400: 11.0,
      coHumectant: 4.5,
      defoamer: 0.6,
      biocide: 0.25,
    },
    conversionSummary:
      "27% P 768 delivers ~10.1% Carbon Black PBk7 + ~1.8% inherited additives — zero 90-min bead-mill cycle needed! Blend gently into pre-dispersed 13% Talc 2 µm + 0.5% WBS + 15.5% PEG/PPG.",
    mustHandle: [
      "Test jetness & rub-up in white emulsion (Delta PPTX showed PBk7 can shift tint if shocked on rapid dilution).",
    ],
    dontWorryAbout: [
      "Saves the hardest 3-pass / 90-minute Carbon Black milling step completely!",
    ],
  },
  {
    id: "P791",
    pidifineCode: "P 791",
    name: "Pidifine Violet Fine Paste (Brochure Only)",
    pigmentCode: "PV23",
    studioPigmentId: "PV23",
    category: "HARD",
    swatchHex: "#4B1D7A",
    brochurePigmentRange: "10–15%",
    defaultAssumedPigmentPct: 12.5,
    pdfSolidsRange: "No individual PDF (est. ~22–28%)",
    defaultAssumedSolidsPct: 24.0,
    densityRange: "No PDF (~1.08–1.14 est.)",
    midDensity: 1.11,
    phRange: "No PDF (est. 6–8)",
    lightfastness: "Full 7 / Red 7",
    weatherfastness: "Full 4 / Red 4",
    applicationGrade: "Exterior + Interior",
    typicalPigSG: 1.5,
    valsparLimitL: 2.5,
    targetPosPigmentRange: [8, 12],
    pdfPath: "/PDFs/Pidilite Pigment Pastes/pidilite brouchure-2.jpg",
    hasIndividualPdf: false,
    recommended: {
      pasteWt: 72.0,
      talc: 8.0,
      kaolin: 0.0,
      bentoneWbs: 0.3,
      hec: 0.0,
      deltaS5225: 0.8,
      naoh25: 0.12,
      peg400: 7.5,
      coHumectant: 3.0,
      defoamer: 0.5,
      biocide: 0.2,
    },
    conversionSummary:
      "P 791 only has 10–15% PV23 pigment (already near POS dilution!). Add 8% Talc 2 µm (conc. or dry in limited ~7.6% free water) + 0.3% WBS + ~10.5% PEG/PPG. Verify oven % solids on your physical tin first!",
    mustHandle: [
      "NO INDIVIDUAL PDF FOR P 791: Check oven dry solids (110 °C, 1 h) and pH on your physical bucket so you know exact inherited additives & water!",
      "At 72% P 791, only ~7.6% free water headroom remains — pre-disperse Talc 2 µm + WBS in the PEG/PPG + water slurry before adding P 791.",
    ],
    dontWorryAbout: [
      "PV23 is super expensive and takes 3+ passes to bead-mill dry—using P 791 pre-dispersed saves major mill wear!",
    ],
  },
];

export interface PidifineEvaluation {
  actualPigmentPct: number;
  inheritedSolidsPct: number; // non-pigment solids inside Pidifine paste
  inheritedWaterPct: number;
  freeWaterAddedPct: number;
  totalWaterPct: number;
  totalNonWaterCheck: number;
  totalParticulateSolidsPct: number; // actualPigment + talc + kaolin + bentoneWbs
  totalDispersantEstimatePct: number; // added DELTA-S + assumed ~60% of inheritedSolids
  totalFilmPlasticizingLiquidsPct: number; // added PEG+CoHum+DELTA-S + inheritedSolids
  addedExtenderPlusWbsPct: number;
  solidsToLiquidsWt: number;
  talcToPegWt: number;
  valsparEquivRatio: number;
  expectedNaohPct: number;
  estDensity: number;
  checks: CheckResult[];
  passCount: number;
  warnCount: number;
  failCount: number;
}

export function evaluatePidifineRecipe(
  spec: PidifineSpec,
  weights: PidifineConversionWeights,
  assumedPigmentPct: number,
  assumedSolidsPct: number,
  talcGrade: "2um" | "2050n",
  coHumectantType: "PPG 725" | "Glycerol",
  paintSystem: "water" | "universal",
  options?: { preDispersedBase?: boolean; lowTintMode?: boolean; lowTintPasteWt?: number; pasteSgOverride?: number | null }
): PidifineEvaluation {
  const safeSolidsPct = Math.max(assumedPigmentPct, assumedSolidsPct);
  const nonPigSolidFrac = (safeSolidsPct - assumedPigmentPct) / 100;
  const waterFracInPaste = Math.max(0, 1 - safeSolidsPct / 100);

  const actualPigmentPct = (weights.pasteWt * assumedPigmentPct) / 100;
  const inheritedSolidsPct = weights.pasteWt * nonPigSolidFrac;
  const inheritedWaterPct = weights.pasteWt * waterFracInPaste;

  const nonWaterNonPasteAdded =
    weights.talc +
    weights.kaolin +
    weights.bentoneWbs +
    weights.hec +
    weights.deltaS5225 +
    weights.naoh25 +
    weights.peg400 +
    weights.coHumectant +
    weights.defoamer +
    weights.biocide;

  const totalNonWaterCheck = weights.pasteWt + nonWaterNonPasteAdded;
  const freeWaterAddedPct = Number((100 - totalNonWaterCheck).toFixed(2));
  const totalWaterPct = Number((inheritedWaterPct + Math.max(0, freeWaterAddedPct)).toFixed(2));

  const addedExtenderPlusWbsPct = weights.talc + weights.kaolin + weights.bentoneWbs;
  const totalParticulateSolidsPct = actualPigmentPct + addedExtenderPlusWbsPct;
  const addedHumectantPct = weights.peg400 + weights.coHumectant;
  const totalFilmPlasticizingLiquidsPct =
    addedHumectantPct + weights.deltaS5225 + inheritedSolidsPct;

  const solidsToLiquidsWt =
    totalFilmPlasticizingLiquidsPct > 0
      ? totalParticulateSolidsPct / totalFilmPlasticizingLiquidsPct
      : 99;
  const talcToPegWt =
    weights.peg400 > 0 ? weights.talc / weights.peg400 : weights.talc > 0 ? 99 : 0;

  const fPig = spec.typicalPigSG / DENSITIES.peg400;
  // Assume ~50% of Pidifine's non-pigment solids act as humectant buffer (conservative)
  const effectiveHumectantPct = addedHumectantPct + inheritedSolidsPct * 0.4;
  const valsparEquivRatio =
    effectiveHumectantPct > 0
      ? (actualPigmentPct / fPig +
          weights.talc / WEIGHT_FACTORS.talc +
          weights.kaolin / WEIGHT_FACTORS.kaolin +
          weights.bentoneWbs / WEIGHT_FACTORS.bentoneWbs) /
        effectiveHumectantPct
      : 99;

  const expectedNaohPct = Number((weights.deltaS5225 * 0.15).toFixed(2));
  // Estimate total surfactant/dispersant load (assume ~60% of Pidifine non-pig solids is surfactant)
  const totalDispersantEstimatePct = weights.deltaS5225 + inheritedSolidsPct * 0.6;

  // Exact additive specific-volume SG across every formulation component (all g/cm³ = g/mL)
  const pasteSg = options?.pasteSgOverride && options.pasteSgOverride > 0 ? options.pasteSgOverride : spec.midDensity;
  const coHumSg = coHumectantType === "PPG 725" ? 1.005 : 1.261;
  const invSg =
    weights.pasteWt / 100 / pasteSg +
    weights.talc / 100 / DENSITIES.talc2um +
    weights.kaolin / 100 / DENSITIES.kaolin +
    weights.bentoneWbs / 100 / DENSITIES.bentoneWbs +
    weights.hec / 100 / 1.35 +
    weights.deltaS5225 / 100 / 1.08 +
    weights.naoh25 / 100 / 1.275 +
    weights.peg400 / 100 / DENSITIES.peg400 +
    weights.coHumectant / 100 / coHumSg +
    weights.defoamer / 100 / 0.92 +
    weights.biocide / 100 / 1.03 +
    Math.max(0, freeWaterAddedPct) / 100 / 1.0;
  const totalMassFrac =
    (totalNonWaterCheck + Math.max(0, freeWaterAddedPct)) / 100;
  const estDensity = invSg > 0 ? Number((totalMassFrac / invSg).toFixed(3)) : 1.15;

  const checks: CheckResult[] = [];

  // 1. Free Water Headroom & Batch Total
  const preDispersedBase = options?.preDispersedBase ?? false;
  const waterStatus: CheckStatus =
    freeWaterAddedPct < -0.05
      ? "FAIL"
      : !preDispersedBase && freeWaterAddedPct < 5 && addedExtenderPlusWbsPct > 0
      ? "WARN"
      : "PASS";
  checks.push({
    id: "pidi-water",
    label: "Free DM Water Room & Total = 100%",
    status: waterStatus,
    valueText: `Free Added: ${Math.max(0, freeWaterAddedPct).toFixed(2)}% (Total H₂O: ${totalWaterPct.toFixed(1)}%)`,
    targetText: preDispersedBase
      ? "≥ 0% extra water (Talc/WBS pre-dispersed in Base)"
      : addedExtenderPlusWbsPct > 0
      ? "≥ 5% free water to pre-disperse Talc/WBS"
      : "≥ 0% free water",
    message:
      freeWaterAddedPct < -0.05
        ? `Batch exceeds 100% by ${Math.abs(freeWaterAddedPct).toFixed(2)}% — reduce Pidifine Paste % or Extender Base %!`
        : !preDispersedBase && freeWaterAddedPct < 5 && addedExtenderPlusWbsPct > 0
        ? "Tight free water room (< 5%) to wet dry Talc + Bentone WBS — pre-wet WBS/Talc into your PEG 400 + water mix first, or drop Paste % slightly."
        : preDispersedBase
        ? "Talc + Bentone WBS are already pre-dispersed inside the Master Base's water — 100% batch balance is ready."
        : "Enough free water to disperse Bentone WBS + Talc + DELTA-S cleanly before mixing Pidifine Paste.",
    ifTooLow: "Cannot wet dry Bentone WBS or Talc properly before adding Pidifine Paste.",
    ifTooHigh: "Watery colorant (< 60 KU), pigment settling, and weak tint strength.",
  });

  // 2. Resulting Actual Pigment Load Check
  const [pMin, pMax] = spec.targetPosPigmentRange;
  const isLowTint = options?.lowTintMode ?? false;
  const pasteWtIn = options?.lowTintPasteWt ?? weights.pasteWt;
  const pigStatus: CheckStatus = isLowTint
    ? pasteWtIn < 1 || pasteWtIn > 5
      ? "WARN"
      : "PASS"
    : actualPigmentPct > pMax + 8
    ? "FAIL"
    : actualPigmentPct > pMax || actualPigmentPct < pMin * 0.85
    ? "WARN"
    : "PASS";
  checks.push({
    id: "pidi-pig",
    label: isLowTint
      ? `Low-Tint Dose (${spec.pidifineCode} → ${spec.pigmentCode})`
      : `True Pigment Load (${spec.pigmentCode})`,
    status: pigStatus,
    valueText: isLowTint
      ? `${pasteWtIn.toFixed(1)}% paste = ${actualPigmentPct.toFixed(2)}% ${spec.pigmentCode}`
      : `${actualPigmentPct.toFixed(2)} wt% active pigment`,
    targetText: isLowTint ? "1.0 – 5.0 wt% paste in Low-Tint Ready Base" : `${pMin}–${pMax} wt% POS target`,
    message: isLowTint
      ? pasteWtIn < 1 || pasteWtIn > 5
        ? "Outside intended 1–5% Low-Tint paste range — use 1–5% paste (95–99% Low-Tint Ready Base)."
        : `Low-tint colorant calibrated at ${pasteWtIn.toFixed(1)}% ${spec.pidifineCode} (${actualPigmentPct.toFixed(2)}% active ${spec.pigmentCode}) inside 25% Talc Ready Base!`
      : actualPigmentPct > pMax + 8
      ? "Way too concentrated for POS metering — micro-dosing errors will ruin pastel paints!"
      : actualPigmentPct > pMax
      ? "Slightly stronger than typical POS target — verify viscosity & nozzle open time."
      : actualPigmentPct < pMin * 0.85
      ? "Weak tint strength — store dispensers must pump large doses, softening base paint."
      : "Right in POS machine tint-strength target window!",
    howToFix:
      !isLowTint && pigStatus !== "PASS"
        ? `Set Pidifine ${spec.pidifineCode} Paste to ~${((((pMin + pMax) / 2) / assumedPigmentPct) * 100).toFixed(1)} wt% to hit ~${((pMin + pMax) / 2).toFixed(1)}% ${spec.pigmentCode}.`
        : undefined,
    ifTooLow: isLowTint
      ? "Below 1% paste dose may show high lot-to-lot tint variation."
      : "Weak colorant → high dose volume softens paint binder.",
    ifTooHigh: isLowTint
      ? "Above 5% paste? Switch to the 40% Universal Extender Base instead."
      : "Over-concentrated for 1/384 oz POS pump steps & rapid nozzle plugging.",
  });

  // 3. Combined Humectant + Inherited Solids + DELTA-S <= 28%
  const humStatus: CheckStatus =
    totalFilmPlasticizingLiquidsPct > 28
      ? "FAIL"
      : totalFilmPlasticizingLiquidsPct > 24.5 || totalFilmPlasticizingLiquidsPct < 12
      ? "WARN"
      : "PASS";
  checks.push({
    id: "pidi-hum",
    label: "True Combined (PEG + CoHum + DELTA-S + Pidifine Solids)",
    status: humStatus,
    valueText: `${totalFilmPlasticizingLiquidsPct.toFixed(1)} wt% (incl. ${inheritedSolidsPct.toFixed(1)}% inherited)`,
    targetText: "≤ 28 wt% (ideal 13–23.5 wt%)",
    message:
      totalFilmPlasticizingLiquidsPct > 28
        ? "EXCEEDS 28 wt% Akzo blocking limit once Pidifine's inherited solids are counted!"
        : totalFilmPlasticizingLiquidsPct > 24.5
        ? "Near 28 wt% max (remember Pidifine paste already carries additives!) — run ASTM Blocking Test."
        : totalFilmPlasticizingLiquidsPct < 12
        ? "Low humectant+additive pool — increase PEG 400 + PPG 725 to ≥ 13 wt% total."
        : "Safely inside Akzo's 13–23.5 wt% film-hardness vs open-nozzle window.",
    howToFix:
      totalFilmPlasticizingLiquidsPct > 24.5
        ? `Cut added PEG 400 / ${coHumectantType} by −${(totalFilmPlasticizingLiquidsPct - 23.5).toFixed(1)}% (Pidifine paste already brings ${inheritedSolidsPct.toFixed(1)}% solids).`
        : totalFilmPlasticizingLiquidsPct < 12
        ? `Add +${(13 - totalFilmPlasticizingLiquidsPct).toFixed(1)}% PEG 400 / ${coHumectantType}.`
        : undefined,
    ifTooLow: "Open nozzle dries and plugs overnight.",
    ifTooHigh: "Plasticizes tinted paint film → sticky doors/windows (fails Blocking Test).",
  });

  // 4. Solids : Non-Volatile Liquids (Akzo Ratio)
  const akzoStatus: CheckStatus =
    solidsToLiquidsWt < 0.8 || solidsToLiquidsWt > 2.75
      ? "FAIL"
      : solidsToLiquidsWt < 1.0 || solidsToLiquidsWt > 2.1
      ? "WARN"
      : "PASS";
  checks.push({
    id: "pidi-akzo",
    label: "Total Solids : All Non-Volatile Liquids (wt)",
    status: akzoStatus,
    valueText: `${solidsToLiquidsWt.toFixed(2)} : 1`,
    targetText: "0.8–2.75 : 1 (ideal 1.0–2.1 : 1)",
    message:
      solidsToLiquidsWt > 2.75
        ? "Too much solid for the liquids — risk of nozzle drying/plugging!"
        : solidsToLiquidsWt < 0.8
        ? "Too much liquid relative to solids — paint film stays soft/tacky!"
        : solidsToLiquidsWt < 1.0 || solidsToLiquidsWt > 2.1
        ? "Inside 0.8–2.75:1 limit (outside 1.0–2.1:1 ideal sweet spot)."
        : "Inside Akzo Nobel's ideal 1.0–2.1:1 weight sweet spot.",
    ifTooLow: "Soft/tacky dried paint film (fails Blocking).",
    ifTooHigh: "Colorant dries inside POS nozzle orifice.",
  });

  // 5. Talc : PEG 400 (Weight Ratio)
  const talcStatus: CheckStatus =
    weights.talc === 0
      ? "PASS"
      : talcToPegWt >= 4.9
      ? "FAIL"
      : talcToPegWt > 3.7
      ? "WARN"
      : "PASS";
  checks.push({
    id: "pidi-talc-peg",
    label: "Added Talc : Added PEG 400 (Weight Ratio)",
    status: talcStatus,
    valueText: weights.peg400 > 0 ? `${talcToPegWt.toFixed(2)} : 1` : "No PEG 400",
    targetText: "< 4.9 : 1 (ideal ≤ 2.45–3.7 : 1)",
    message:
      weights.talc === 0
        ? "0% Talc added — safe for high-solid iron oxides."
        : talcToPegWt >= 4.9
        ? "FAIL: Exceeds Valspar 4.9:1 wt limit — Talc will wick PEG dry at nozzle tip!"
        : talcToPegWt > 3.7
        ? "Slightly above ideal 3.7:1 — run 24 h Sand Trail test."
        : "Safe zone — Talc will not dry out the POS nozzle overnight.",
    ifTooLow: "If pigment < 51% & total extender < 2%, drips/settles.",
    ifTooHigh: "Talc wicks moisture/PEG away → overnight nozzle plug.",
  });

  // 6. Added DELTA-S 5225 (on Added Extenders + Bentone WBS) + Total Surfactant Check
  const extWetDemandMin = weights.talc * 0.05 + weights.kaolin * 0.05 + weights.bentoneWbs * 0.05;
  const extWetDemandMax = weights.talc * 0.1 + weights.kaolin * 0.1 + weights.bentoneWbs * 0.15;
  const dsStatus: CheckStatus =
    totalDispersantEstimatePct > 13
      ? "FAIL"
      : addedExtenderPlusWbsPct > 0 && weights.deltaS5225 < extWetDemandMin * 0.85
      ? "WARN"
      : addedExtenderPlusWbsPct > 0 && weights.deltaS5225 > extWetDemandMax + 1.0
      ? "WARN"
      : "PASS";
  checks.push({
    id: "pidi-ds",
    label: "DELTA-S 5225 (For Added Talc/WBS) + Inherited Surf.",
    status: dsStatus,
    valueText: `Added DS: ${weights.deltaS5225.toFixed(2)}% (Est. Total Surf: ~${totalDispersantEstimatePct.toFixed(1)}%)`,
    targetText: `5–10% DS on Added Talc/WBS (${extWetDemandMin.toFixed(2)}–${extWetDemandMax.toFixed(2)}%) · Total Surf ≤ 13%`,
    message:
      totalDispersantEstimatePct > 13
        ? "Estimated combined surfactant (Added DELTA-S + Pidifine's ~60% non-pig solids) > 13% — watch paint film water resistance!"
        : addedExtenderPlusWbsPct > 0 && weights.deltaS5225 < extWetDemandMin * 0.85
        ? `Added Talc/WBS needs at least ~${extWetDemandMin.toFixed(2)} g DELTA-S 5225 so Bentone WBS & Talc stay wetted without stealing Pidifine's surfactant!`
        : "Properly wets newly added Talc/WBS without excess surfactant overloading.",
    howToFix:
      addedExtenderPlusWbsPct > 0 && weights.deltaS5225 < extWetDemandMin * 0.85
        ? `Set DELTA-S 5225 to ${((extWetDemandMin + extWetDemandMax) / 2).toFixed(2)}% (and click Auto NaOH).`
        : undefined,
    ifTooLow: "Added Talc/WBS steals Pidifine's surfactant → pigment flocculation & thick paste!",
    ifTooHigh: "Exceeds ≤ 13% total surfactant → blistering & poor paint scrub/water resistance.",
  });

  // 7. 25% NaOH Neutralization & pH Bridge
  const naohDiff = Math.abs(weights.naoh25 - expectedNaohPct);
  const naohStatus: CheckStatus =
    naohDiff > 0.25 ? "FAIL" : naohDiff > 0.1 ? "WARN" : "PASS";
  checks.push({
    id: "pidi-naoh",
    label: "25% NaOH (Neutralize DS + Lift pH 6–8 → 8.0–8.5)",
    status: naohStatus,
    valueText: `${weights.naoh25.toFixed(2)} wt% (Target DS ratio: ${expectedNaohPct.toFixed(2)}%)`,
    targetText: `1.5:10 on DELTA-S → Clear Red-Transparent (pH 8.0–8.5)`,
    message:
      naohStatus !== "PASS"
        ? `Adjust 25% NaOH to ${expectedNaohPct.toFixed(2)}% so DELTA-S 5225 turns clear red-transparent before touching pH 6–8 Pidifine paste.`
        : "Matches 1.5:10 neutralization; verify final blended batch pH sits at 8.0–8.8.",
    howToFix:
      naohStatus !== "PASS" ? `Click "Auto NaOH" to set 25% NaOH = ${expectedNaohPct.toFixed(2)}%.` : undefined,
    ifTooLow: "Un-neutralized DELTA-S + pH 6–8 acidic paste flocculates!",
    ifTooHigh: "Excess pH > 9.5 damages organic pigments & pump metals.",
  });

  // 8. Minimum Extender + Bentone WBS when Actual Pigment < 51%
  const minExtStatus: CheckStatus =
    actualPigmentPct < 51 && addedExtenderPlusWbsPct < 2
      ? "FAIL"
      : spec.category === "EASY" && weights.bentoneWbs < 0.3
      ? "WARN"
      : "PASS";
  checks.push({
    id: "pidi-min-ext",
    label: "Min. Added (Talc + Bentone WBS)",
    status: minExtStatus,
    valueText: `${addedExtenderPlusWbsPct.toFixed(2)}% (WBS: ${weights.bentoneWbs.toFixed(2)}%)`,
    targetText: actualPigmentPct < 51 ? "≥ 2 wt% (when pig < 51%)" : "0.3–1.0% WBS (oxides ≥ 51%)",
    message:
      actualPigmentPct < 51 && addedExtenderPlusWbsPct < 2
        ? "FAIL: When pigment < 51%, Akzo requires ≥ 2 wt% clay+extender or raw Pidifine paste drips & settles!"
        : spec.category === "EASY" && weights.bentoneWbs < 0.3
        ? "Dense iron oxide — add 0.3–0.8% Bentone WBS pre-gel against hard canister caking."
        : "Good suspension & nozzle drip control (aim 60–90 KU).",
    ifTooLow: "Raw/thin paste drips from open POS nozzles and settles in canisters.",
    ifTooHigh: "Exceeds 120 KU below 20 °C or dries on tips.",
  });

  // 9. Valspar Total Solids L Check
  const valStatus: CheckStatus =
    valsparEquivRatio > 5.0 ? "FAIL" : valsparEquivRatio > spec.valsparLimitL ? "WARN" : "PASS";
  checks.push({
    id: "pidi-valspar",
    label: `Valspar Equiv. Solids Check (${spec.pigmentCode} L ≤ ${spec.valsparLimitL})`,
    status: valStatus,
    valueText: `Equiv L = ${valsparEquivRatio.toFixed(2)}`,
    targetText: `≤ ${spec.valsparLimitL.toFixed(1)} (hard max 5.0)`,
    message:
      valsparEquivRatio > 5.0
        ? "FAIL: Exceeds Valspar's 5.0 ceiling — high nozzle plugging risk!"
        : valsparEquivRatio > spec.valsparLimitL
        ? `Above ideal ${spec.valsparLimitL} — bump PEG 400 or trim Talc slightly.`
        : "Safely inside Valspar anti-plugging ratio.",
    ifTooLow: "Check Akzo Solids:Liquids ≥ 0.8:1.",
    ifTooHigh: "Rapid nozzle tip drying / plugs.",
  });

  // 10. Water-Base Paints Only vs Universal Compatibility Warning
  checks.push({
    id: "pidi-system",
    label: "Paint System Compatibility (Pidifine TDS = Water-Base)",
    status: paintSystem === "universal" ? "WARN" : weights.coHumectant <= 0 ? "WARN" : "PASS",
    valueText:
      paintSystem === "universal"
        ? "Universal (Water + Alkyd) Selected"
        : `Water-Based Only · ${coHumectantType}: ${weights.coHumectant.toFixed(1)}%`,
    targetText: "Water-Based Paints Only (per Pidilite TDS)",
    message:
      paintSystem === "universal"
        ? "CAUTION: Pidifine PDFs specify 'Application Profile: Water base Paints'. We do not know Pidilite's internal surfactants—ALWAYS run a rub-up test in solventborne alkyd before selling as universal!"
        : weights.coHumectant <= 0
        ? "Add 3–5% PPG 725 (anti-stalactite) or Glycerol (anti-freeze) with PEG 400."
        : `Water-Based Only + PEG 400 + ${coHumectantType} blend — matches Pidilite's TDS and Akzo/Lorama open-nozzle rules.`,
    ifTooLow: "Pure PEG 400 freezes at -15 °C and builds open-nozzle stalactites.",
    ifTooHigh: "Universal alkyd acceptance is NOT guaranteed by Pidilite's TDS.",
  });

  // 11. Talc COA + HEC
  checks.push({
    id: "pidi-talc-hec",
    label: "Talc Particle Size (COA) & Optional HEC",
    status:
      weights.hec > 0.5
        ? "FAIL"
        : (weights.talc > 0 && talcGrade === "2050n") || (weights.hec > 0 && paintSystem === "universal")
        ? "WARN"
        : "PASS",
    valueText: `${weights.talc > 0 ? (talcGrade === "2um" ? "2 µm" : "2050 N (22 µm)") : "0% Talc"} · HEC ${weights.hec.toFixed(2)}%`,
    targetText: "2 µm Talc (D97 9.6 µm) · HEC 0–0.5% (Water-based only)",
    message:
      weights.hec > 0.5
        ? "FAIL: HEC > 0.5% max limit!"
        : weights.talc > 0 && talcGrade === "2050n"
        ? "2050 N (D97 22.1 µm) settles faster and abrades POS pump seals — prefer Micron Talc 2 µm."
        : "Particle size and thickener selection are safe for POS nozzles.",
    ifTooLow: "If organic batch viscosity < 60 KU, add 0.15% HEC (waterborne only) or bump Bentone WBS.",
    ifTooHigh: "> 0.5% HEC or coarse 2050 N clogs valves/seals.",
  });

  const failCount = checks.filter((c) => c.status === "FAIL").length;
  const warnCount = checks.filter((c) => c.status === "WARN").length;
  const passCount = checks.filter((c) => c.status === "PASS").length;

  return {
    actualPigmentPct,
    inheritedSolidsPct,
    inheritedWaterPct,
    freeWaterAddedPct,
    totalWaterPct,
    totalNonWaterCheck,
    totalParticulateSolidsPct,
    totalDispersantEstimatePct,
    totalFilmPlasticizingLiquidsPct,
    addedExtenderPlusWbsPct,
    solidsToLiquidsWt,
    talcToPegWt,
    valsparEquivRatio,
    expectedNaohPct,
    estDensity,
    checks,
    passCount,
    warnCount,
    failCount,
  };
}

export interface PidifineRawEvidence {
  pdfKeyFeatures: string;
  pdfDescription: string;
  brochurePage: "Brochure 1 (Yellows & Reds)" | "Brochure 2 (Reds, Violets, Blues, Greens, Oxides, Black)";
  brochureMarginNote: string;
  derivedCompositionNote: string;
  assumptionFormulationHint: string;
  sdsViscosity30C: string;
  sdsCode?: string;
  sdsPath?: string;
  sdsCompatibilityNote: string;
}

export const PIDIFINE_RAW_EVIDENCE: Record<string, PidifineRawEvidence> = {
  P721: {
    pdfKeyFeatures: "Very high opacity · Excellent Lightfastness and weatherfastness properties",
    pdfDescription:
      "Red iron oxide preparation specially designed for Water base Paint application with higher opacity and excellent lightfastness & weatherfastness.",
    brochurePage: "Brochure 2 (Reds, Violets, Blues, Greens, Oxides, Black)",
    brochureMarginNote: "Hand-marked 'MC' on brochure · Brochure Pigment Content: 67–70% (vs PDF Solids 72–78%).",
    derivedCompositionNote:
      "~68.5% PR101 + ~6.5% non-pigment additives + ~25.0% water (Calculated SG 2.25 vs PDF 2.10–2.16 → zero heavy extender).",
    assumptionFormulationHint:
      "Because P 721 has only a ~6.5% Solids−Pigment gap, we assume it carries light dispersant/humectant and ~25% water with zero mineral clay. At 76% paste dose (~52.1% PR101), inherited additives are only ~4.9% — leaving generous room for 13.5% PEG 400/PPG 725 + 0.6% Bentone WBS (0% Talc) to stop dense SG 5.1 settling.",
    sdsViscosity30C: "Est. ~100–110 KU (inferred from P 701 oxide SDS) · ViscoQC 300: ~900–1,450 mPa·s @ ~200 rpm (RH4)",
    sdsCompatibilityNote:
      "No individual SDS in folder; based on P 701/Pidifine SDS family: Not Hazardous, Protect from frost, avoid Ammonia/Amines/Direct Strong Base.",
  },
  P701: {
    pdfKeyFeatures: "Very high opacity · Excellent Lightfastness and weatherfastness properties",
    pdfDescription:
      "Yellow iron oxide preparation specially designed for Water base Paint application with higher opacity and excellent lightfastness & weatherfastness.",
    brochurePage: "Brochure 2 (Reds, Violets, Blues, Greens, Oxides, Black)",
    brochureMarginNote: "Hand-marked 'MC' on brochure · Brochure Pigment Content: 55–60% (vs PDF Solids 70–76%).",
    derivedCompositionNote:
      "~57.5% PY42 + ~15.5% non-pigment solids + ~27.0% water (Calculated SG 1.80 vs PDF 1.87–1.93 → higher solids/salts or minor clay).",
    assumptionFormulationHint:
      "Notice P 701's big ~15.5% Solids−Pigment gap AND higher-than-predicted SG (1.87–1.93 vs. 1.80): we assume Pidilite packed heavy dispersant salts, non-volatile glycol, or minor clay to keep needle-shaped PY42 flowable. At 84% paste (~48.3% PY42), ~13.0% assumed additives/glycol already ride in — so we cap added PEG/PPG to ~11% total to stay under Akzo's 28% film-softening ceiling!",
    sdsViscosity30C: "100 – 110 KU @ 30 °C (Direct SDS) · ViscoQC 300: ~900–1,450 mPa·s @ ~200 rpm (RH4 ~3,500–4,800 → ~1,000–1,450 at 10→100 rpm)",
    sdsCode: "SDS92514 (2020)",
    sdsPath: "/PDFs/Pidilite Pigment Pastes/sds msds/SDS PIDIFINE YELLOW FINE PASTE  701.pdf",
    sdsCompatibilityNote:
      "SDS Sec. II/III: Iron (III) Oxide monohydrate (CAS 51274-00-1), Not Hazardous. Sec. IX: 100–110 KU (already near 120 KU cold POS limit!). Sec. X: Incompatible with Strong bases, Amines, Ammonia.",
  },
  P709: {
    pdfKeyFeatures: "Brilliant Shade · High tintorial strength · Good weatherfastness in Full shade",
    pdfDescription:
      "Brilliant redder yellow shade with higher tinctorial strength for Water base Paint application; Good weatherfastness in Full shade (Reduction 3).",
    brochurePage: "Brochure 1 (Yellows & Reds)",
    brochureMarginNote: "Hand-marked 'MC · interior' on brochure · Brochure Pigment Content: 23–27% (vs PDF Solids 42–48%).",
    derivedCompositionNote:
      "~25.0% PY74 + ~20.0% non-pigment solids + ~55.0% water (PDF SG 1.13–1.19 > organic calc 1.09 → highest non-pigment solid ratio in line).",
    assumptionFormulationHint:
      "CRITICAL ASSUMPTION FOR PY74: Brochure says 23–27% pigment while PDF says 42–48% % Solid Content — the ~20% gap is the largest in Pidifine! We assume most of that ~20% is polymeric surfactant + non-volatile glycol/humectant (raising SG to 1.16). At 66% paste (~16.5% PY74), you inherit ~13.2% assumed additives + ~36.3% paste water — so we deliberately limit added PEG+PPG (~11–12%) and keep Talc at 10% to avoid breaching 28% combined plasticizers! Check % Solid Content in a lab drying oven (110 °C, 1 h) first.",
    sdsViscosity30C: "Est. 1 – 30 poise (inferred from P 751 azo SDS) · ViscoQC 300: 100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCompatibilityNote:
      "No individual SDS in folder; based on Pidifine organic SDS family (P 751/P 731): Not Hazardous, Protect from frost, avoid Ammonia/Amines/Direct Strong Base.",
  },
  P755: {
    pdfKeyFeatures: "Excellent Lightfastness and weatherfastness properties",
    pdfDescription:
      "Yellow preparation (PY 154) specially designed for Water base Paint application with excellent lightfastness (8/7) and weatherfastness (5/4).",
    brochurePage: "Brochure 1 (Yellows & Reds)",
    brochureMarginNote: "Hand-marked 'exterior' on brochure · Brochure Pigment Content: 30–35% (vs PDF Solids 40–46%).",
    derivedCompositionNote:
      "~32.5% PY154 + ~10.5% non-pigment additives + ~57.0% water (Calculated SG 1.13 matches PDF 1.13–1.19 → zero heavy extender).",
    assumptionFormulationHint:
      "P 755 has a moderate ~10.5% Solids−Pigment gap and exact density match (1.13 vs 1.13–1.19), so we assume zero mineral extender and ~10.5% surfactant/glycol additives + ~57% water. At 56% paste (~18.2% PY154), only ~5.9% inherited additives enter the batch — leaving clean room for 10% Talc 2 µm + 14.5% PEG/PPG.",
    sdsViscosity30C: "Est. 1 – 30 poise (inferred from P 751 organic SDS) · ViscoQC 300: 100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCompatibilityNote:
      "No individual SDS in folder; based on Pidifine organic SDS family: Not Hazardous, Protect from frost, avoid Ammonia/Amines/Direct Strong Base.",
  },
  P783: {
    pdfKeyFeatures: "Reddish Yellow shade · High tintorial strength · Excellent Lightfastness and weatherfastness properties",
    pdfDescription:
      "Reddish yellow (PY 83) preparation with better strength, designed for Water base Paint application.",
    brochurePage: "Brochure 1 (Yellows & Reds)",
    brochureMarginNote: "Hand-marked 'orange-yellow' on brochure · Brochure Pigment Content: 35–40% (vs PDF Solids 41–47%).",
    derivedCompositionNote:
      "~37.5% PY83 + ~6.5% non-pigment additives + ~56.0% water (Calculated SG 1.14 matches PDF 1.13–1.19 → zero extender).",
    assumptionFormulationHint:
      "P 783 shows a lean ~6.5% gap and pure organic density (1.14 vs 1.13–1.19): we assume Pidilite used high-efficiency surfactant with minimal non-volatile humectant + ~56% water. At 48% paste (~18.0% PY83), only ~3.1% assumed additives ride in, so we add full 11% Talc + 15% PEG/PPG for strong open-nozzle protection.",
    sdsViscosity30C: "Est. 1 – 30 poise (inferred from P 751 organic SDS) · ViscoQC 300: 100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCompatibilityNote:
      "No individual SDS in folder; based on Pidifine organic SDS family: Not Hazardous, Protect from frost, avoid Ammonia/Amines/Direct Strong Base.",
  },
  P705: {
    pdfKeyFeatures: "Yellowish Red shade · Good Opacity · High tintorial strength · Excellent Lightfastness and weatherfastness properties",
    pdfDescription:
      "Yellowish Red (PR 254) preparation with good opacity and high tintorial strength for Water base Paint application.",
    brochurePage: "Brochure 2 (Reds, Violets, Blues, Greens, Oxides, Black)",
    brochureMarginNote: "Hand-marked 'MC · exterior' on brochure · Brochure Pigment Content: 43–48% (vs PDF Solids 47–53%).",
    derivedCompositionNote:
      "~45.5% PR254 + ~4.5% non-pigment additives + ~50.0% water (Calculated SG 1.18 aligns with PDF 1.20–1.26 → ultra-pure strong paste).",
    assumptionFormulationHint:
      "P 705 has the tightest gap (~4.5%) in the organic line — we assume an ultra-clean ~45.5% DPP paste with ~4.5% surfactant/glycol and ~50% water. At 42% paste (~19.1% PR254), inherited additives are just ~1.9%, so we formulate freely with 10% Talc + 16% PEG 400/PPG 725 + 1.1% DELTA-S 5225.",
    sdsViscosity30C: "Est. 1 – 30 poise (inferred from P 751 organic SDS) · ViscoQC 300: 100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCompatibilityNote:
      "No individual SDS in folder; based on Pidifine organic SDS family: Not Hazardous, Protect from frost, avoid Ammonia/Amines/Direct Strong Base.",
  },
  P748: {
    pdfKeyFeatures: "Clean, Yellowish Red shade · High tintorial strength and brightness properties",
    pdfDescription:
      "Yellowish Red (PR 112) preparation having clean shade, better strength and brightness for Water base Paints.",
    brochurePage: "Brochure 1 (Yellows & Reds)",
    brochureMarginNote: "Hand-marked 'MC · interior' on brochure · Brochure Pigment Content: 37–42% (vs PDF Solids 48–54%).",
    derivedCompositionNote:
      "~39.5% PR112 + ~11.5% non-pigment additives + ~49.0% water (Calculated SG 1.14 matches PDF 1.12–1.18 → pure pre-dispersed paste).",
    assumptionFormulationHint:
      "P 748 shows a mid-sized ~11.5% gap (assumed ~60% surfactant / ~40% glycol) + ~49% water, confirmed extender-free by SG 1.14 vs 1.12–1.18. Because only 36% paste hits our ~14.2% POS PR112 target, assumed additives total ~4.1% — letting 11% Talc + 15% PEG/PPG pass all Akzo & Valspar limits.",
    sdsViscosity30C: "Est. 1 – 30 poise (inferred from P 751 azo SDS) · ViscoQC 300: 100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCompatibilityNote:
      "No individual SDS in folder; based on P 751 azo SDS: Not Hazardous, Protect from frost, avoid Ammonia/Amines/Direct Strong Base.",
  },
  P751: {
    pdfKeyFeatures: "Bluish Red shade · High tintorial strength",
    pdfDescription:
      "Bluish Red (PR 8) preparation with excellent tintorial strength for Water base Paint application.",
    brochurePage: "Brochure 1 (Yellows & Reds)",
    brochureMarginNote: "Listed as 'Interior red' · Brochure Pigment Content: 35–40% (vs PDF Solids 41–47%).",
    derivedCompositionNote:
      "~37.5% PR8 + ~6.5% non-pigment additives + ~56.0% water (Calculated SG 1.14 matches PDF 1.13–1.19).",
    assumptionFormulationHint:
      "P 751 has a lean ~6.5% additive gap + ~56% assumed water (SG 1.14 matches 1.13–1.19). At 38% paste (~14.3% PR8), only ~2.5% inherited additives enter the batch, giving full headroom to build 11% Talc 2 µm + 0.5% Bentone WBS + 15% PEG/PPG anti-drying protection.",
    sdsViscosity30C: "1 – 30 poise @ 30 °C (Direct SDS) · ViscoQC 300: 100 – 3,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCode: "SDS92514 (2017)",
    sdsPath: "/PDFs/Pidilite Pigment Pastes/sds msds/PIDIFINE RED FINE PASTE P 751.pdf",
    sdsCompatibilityNote:
      "SDS Sec. II/III: Azo pigment (CAS 6410-30-6), Not Hazardous, Non-flammable. Sec. IX: 1–30 poise (100–3,000 cPs). Sec. X: Incompatible with Strong bases, Amines, Ammonia.",
  },
  P765: {
    pdfKeyFeatures: "Greenish Blue shade · High tintorial strength · Excellent Lightfastness and weatherfastness properties",
    pdfDescription:
      "Greener shade blue (PB 15:3) preparation with higher tintorial strength and excellent lightfastness (8/7) & weatherfastness (5/4) for Water base Paints.",
    brochurePage: "Brochure 2 (Reds, Violets, Blues, Greens, Oxides, Black)",
    brochureMarginNote: "Hand-marked 'MC' on brochure · Brochure Pigment Content: 35–40% (vs PDF Solids 40–46%).",
    derivedCompositionNote:
      "~37.5% PB15:3 + ~5.5% non-pigment additives + ~57.0% water (Calculated SG 1.17 matches PDF 1.13–1.19 → zero heavy Talc/filler!).",
    assumptionFormulationHint:
      "P 765's narrow ~5.5% gap and 1.13–1.19 density prove Pidilite put ZERO heavy Talc inside — we assume ~5.5% dispersant/humectant + ~57% water. Because we dilute 29% P 765 to ~10.9% PB15:3, inherited additives are only ~1.6%, so we add 12% Talc 2 µm + 15.8% PEG 400/PPG 725 to beat Phthalo Blue's #1 nozzle-plugging tendency.",
    sdsViscosity30C: "1 – 50 poise @ 30 °C (Direct SDS) · ViscoQC 300: 100 – 5,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCode: "SDS92513 (2020)",
    sdsPath: "/PDFs/Pidilite Pigment Pastes/sds msds/PIDIFINE BLUE FINE PASTE P 765.pdf",
    sdsCompatibilityNote:
      "SDS Sec. II/III: Phthalocyanine pigment (CAS 147-14-8), Not Hazardous, Non-flammable. Sec. IX: 1–50 poise (100–5,000 cPs) — add WBS+Talc to stabilize thin 1-poise lots! Sec. X: Avoid Strong bases, Amines, Ammonia.",
  },
  P731: {
    pdfKeyFeatures: "Mid shade Green dispersion · High % Solid content · High tintorial strength · Excellent Lightfastness and weatherfastness properties",
    pdfDescription:
      "High-solid green (PG 7) preparation with excellent tintorial strength for Water base Paint application.",
    brochurePage: "Brochure 2 (Reds, Violets, Blues, Greens, Oxides, Black)",
    brochureMarginNote: "Hand-marked 'MC' on brochure · Brochure Pigment Content: 50–55% (vs PDF Solids 59–65%).",
    derivedCompositionNote:
      "~52.5% PG7 + ~9.5% non-pigment additives + ~38.0% water (Calculated SG 1.39 sits centered inside PDF 1.36–1.42!).",
    assumptionFormulationHint:
      "P 731 is ultra-concentrated (assumed 52.5% PG7 + 9.5% additives/glycol + 38% water; SG 1.39 matches 1.36–1.42). Using only 22% paste gives ~11.6% PG7 with just ~2.1% assumed additives and ~8.4% paste water — leaving ~47% free water headroom for Talc 2 µm, WBS, PEG/PPG, and extra defoamer.",
    sdsViscosity30C: "1 – 30 poise @ 30 °C (Direct SDS) · ViscoQC 300: 100 – 3,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCode: "SDS92525 (2020)",
    sdsPath: "/PDFs/Pidilite Pigment Pastes/sds msds/PIDIFINE GREEN FINE PASTE  731.pdf",
    sdsCompatibilityNote:
      "SDS Sec. II/III: Phthalocyanine pigment (CAS 1328-53-6), Not Hazardous, Non-flammable. Sec. IX: 1–30 poise (100–3,000 cPs). Sec. X: Avoid Extreme heat & freezing, Strong bases, Amines, Ammonia.",
  },
  P768: {
    pdfKeyFeatures: "High Jetness · High tintorial strength · Excellent Lightfastness and weatherfastness properties",
    pdfDescription:
      "Carbon black (PBk 7) preparation with higher jetness & colour strength (note PDF header typo says 'Blue' on p.1 title, body correctly states Pigment Black 7) for Water base Paints.",
    brochurePage: "Brochure 2 (Reds, Violets, Blues, Greens, Oxides, Black)",
    brochureMarginNote: "Hand-marked 'MC' on brochure · Brochure Pigment Content: 35–40% (vs PDF Solids 41–47%).",
    derivedCompositionNote:
      "~37.5% PBk7 + ~6.5% non-pigment additives + ~56.0% water (Calculated SG 1.22 fits PDF 1.17–1.23!).",
    assumptionFormulationHint:
      "P 768 has a ~6.5% additive gap + ~56% water (calc SG 1.22 fits 1.17–1.23, confirming pure carbon black with no mineral clay). Using 27% paste (~10.1% PBk7) introduces only ~1.8% assumed additives, so we add 13% Talc 2 µm + 0.5% WBS + 15.5% PEG/PPG and skip 90-minute black milling.",
    sdsViscosity30C: "1 – 50 poise @ 30 °C (Direct SDS) · ViscoQC 300: 100 – 5,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCode: "SDS92516 (2020)",
    sdsPath: "/PDFs/Pidilite Pigment Pastes/sds msds/MSDS PIDIFINE BLACK FINE PASTE 768.pdf",
    sdsCompatibilityNote:
      "SDS Sec. II/III: Carbon Black (CAS 1333-86-4), Not Hazardous, Non-flammable. Sec. IX: 1–50 poise (100–5,000 cPs). Sec. VII: Protect from frost & physical damage.",
  },
  P791: {
    pdfKeyFeatures: "Brochure-only grade (No individual PDF in folder) · Lightfastness 7/7 · Weatherfastness 4/4",
    pdfDescription:
      "Pigment Violet 23 (PV 23) Fine Paste listed on Brochure 2 at 10–15% Pigment Content.",
    brochurePage: "Brochure 2 (Reds, Violets, Blues, Greens, Oxides, Black)",
    brochureMarginNote: "Hand-marked 'MC' on brochure · Brochure Pigment Content: 10–15%.",
    derivedCompositionNote:
      "Low 10–15% PV23 concentration matches POS strength closely — verify oven solids (110 °C) and pH on physical sample.",
    assumptionFormulationHint:
      "HIGHEST ASSUMPTION GRADE: Because there is NO PDF in your folder for P 791, we ONLY know Brochure Pigment = 10–15% and L:7/7, W:4/4. We ASSUME ~24% total solids (~11.5% dispersant/glycol gap + ~76% water) and SG ~1.11! At 72% paste (~9.0% PV23), inherited water (~54.7%) leaves only ~7.6% free water room — run a 110 °C oven solids check on P 791 before scaling.",
    sdsViscosity30C: "Est. 1 – 30 poise (inferred from organic SDSs) · ViscoQC 300: 100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
    sdsCompatibilityNote:
      "No individual PDF/SDS in folder; follow Pidifine organic SDS rules: Protect from frost, avoid Ammonia/Amines/Direct Strong Base.",
  },
};

export const PIDIFINE_OTHER_BROCHURE_GRADES = [
  { code: "P 717", ci: "PY 1", pigPct: "35–40%", light: "7 / 6", weather: "4 / 3", note: "Shown on Brochure 1 (not marked MC)" },
  { code: "P 735", ci: "PO 5", pigPct: "33–38%", light: "6 / 5", weather: "3 / 2", note: "Orange shown on Brochure 1 (low weatherfastness)" },
  { code: "P 749", ci: "PR 3", pigPct: "35–40%", light: "7 / 3", weather: "4 / 2", note: "Shown on Brochure 1 (poor reduction fastness)" },
  { code: "P 754", ci: "PR 170", pigPct: "38–43%", light: "6 / 5", weather: "4 / 3", note: "Shown on Brochure 1" },
  { code: "P 747", ci: "PV 19", pigPct: "20–25%", light: "7 / 6", weather: "4 / 4", note: "Shown on Brochure 2" },
  { code: "P 762", ci: "PB 15:0", pigPct: "38–43%", light: "7 / 6", weather: "4 / 4", note: "Brochure 2 hand-marked 'X weak' (skipped in favor of P 765 PB15:3)" },
];
