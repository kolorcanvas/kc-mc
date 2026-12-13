import type { RecipeWeights } from "./colorantsData";
import { FULL_REF_FORMULAS, type FullRefCard } from "./fullReferenceFormulas";
import { VALSPAR_TABLE, type ValsparRow } from "./patentBookData";
import {
  AKZO_EX1_WITH_PPG,
  AKZO_EXA_NO_PPG,
  getValsparPasteBreakdown,
  LORAMA_INT_23A,
  parseCardToRecipe,
  VALSPAR_TALC_PASTE_WT,
  type SubBaseItem,
} from "./pdfLinksAndSubBases";

export type PatentKey = "akzo" | "valspar" | "lorama" | "glidden";

/**
 * Standard laboratory display rank across all formulation tables:
 * 1 = Pigment / Strong Base
 * 2 = Surfactants / Dispersants / Wetting Agents
 * 3 = Neutralizers (NaOH)
 * 4 = Humectants / Anti-drying / Glycols / Intermediate 23A
 * 5 = Extenders & Clay Thickeners
 * 6 = Additives (Defoamer, Biocide, Preservative)
 * 7 = Water / Carrier
 * 9-10 = Summary Metrics & Totals
 */
export function getIngredientRank(name: string): number {
  const n = name.toLowerCase();
  if (n.startsWith("total solid")) return 1;
  if (n.startsWith("total talc")) return 2;
  if (n.startsWith("total")) return n.includes("pig+ext") || n.includes("ratio") ? 9 : 10;
  if (n.includes("ext:hum") || n.includes("tot:hum") || n.includes("voc (g/l)")) return 9;
  if (n === "water" || n.startsWith("water ") || n.includes("demi-water")) return 7;
  if (
    n.includes("defoamer") ||
    n.includes("anti-foaming") ||
    n.includes("dee fo") ||
    n.includes("delta-fc") ||
    n.includes("delta fc") ||
    n.includes("11241") ||
    n.includes("biocide") ||
    n.includes("preservative") ||
    n.includes("kathon") ||
    n.includes("proxel") ||
    n.includes("polyphase") ||
    n.includes("dowicil") ||
    n.includes("styrene-acrylic")
  )
    return 6;
  if (
    n.includes("extender") ||
    n.includes("talc") ||
    n.includes("kaolin") ||
    n.includes("asp 602") ||
    n.includes("attagel") ||
    n.includes("bentone") ||
    n.includes("anti-settling") ||
    n.includes("hec") ||
    n.includes("natrosol")
  )
    return 5;
  if (
    n.includes("humectant") ||
    n.includes("peg") ||
    n.includes("ppg") ||
    n.includes("polyethylene") ||
    n.includes("monoethylene") ||
    n.includes("tripropylene") ||
    n.includes("propylene glycol") ||
    n.includes("mpg") ||
    n.includes("meg") ||
    n.includes("glycerol") ||
    n.includes("glycerine") ||
    n.includes("urea") ||
    n.includes("intermediate 23a") ||
    n.includes("byketol") ||
    n.includes("vehicle") ||
    n.includes("ethylene glycol")
  )
    return 4;
  if (n.includes("naoh") || n.includes("neutral")) return 3;
  if (
    n.includes("surfactant") ||
    n.includes("dispersant") ||
    n.includes("wetting") ||
    n.includes("delta-s") ||
    n.includes("delta-sp 11223") ||
    n.includes("bermodol") ||
    n.includes("dispersogen") ||
    n.includes("yelkin") ||
    n.includes("lecithin") ||
    n.includes("tergitol") ||
    n.includes("pluronic") ||
    n.includes("rhodafac") ||
    n.includes("rhodasurf") ||
    n.includes("soprophor") ||
    n.includes("sma 1440") ||
    n.includes("tamol") ||
    n.includes("atlas") ||
    n.includes("polyglucoside") ||
    n.includes("nonyl phenol")
  )
    return 2;
  if (
    n.includes("pigment") ||
    n.includes("strong base") ||
    n.includes("oxide") ||
    n.includes("yellow") ||
    n.includes("blue") ||
    n.includes("green") ||
    n.includes("magenta") ||
    n.includes("violet") ||
    n.includes("red ") ||
    n.includes("black") ||
    n.includes("tio") ||
    n.includes("pw 6") ||
    n.includes("pr ") ||
    n.includes("py ") ||
    n.includes("pb ") ||
    n.includes("pg ") ||
    n.includes("pv ") ||
    n.includes("pbr ") ||
    n.includes("pbk ") ||
    n.includes("raven") ||
    n.includes("copperas") ||
    n.includes("hansa") ||
    n.includes("quinacridone")
  )
    return 1;
  return 6;
}

// ============================================================================
// 1. AKZO NOBEL (US20150291821A1 / EP2716721A1) — Complete Two-Base Formulations
// ============================================================================

export interface AkzoDetailedStrongBase {
  id: string;
  pigmentId: string;
  exampleRef: string;
  tableRef: string;
  title: string;
  pigmentSummary: string;
  hasInternalExtender: boolean;
  extenderNote?: string;
  millingNote: string;
  items: SubBaseItem[];
  pairedLetdownIds: string[];
}

export interface AkzoLetdownFull {
  id: string;
  pigmentId: string;
  strongBaseId: string;
  exampleRef: string;
  tableRef: string;
  title: string;
  defaultExtType: "ex1" | "exA";
  nozzleRating: string;
  summary: string;
  strongPct: number;
  extPct: number;
  directItems: { name: string; pct: number }[];
  latexAddonPct?: number; // For Ex. 10 (10 parts latex per 100 parts Ex. 3 -> normalized or shown clearly)
}

export const AKZO_DETAILED_STRONG_BASES: AkzoDetailedStrongBase[] = [
  {
    id: "sb-ex2",
    pigmentId: "PY74",
    exampleRef: "Example 2",
    tableRef: "Table 2",
    title: "Organic Yellow Strong Base (PY 74)",
    pigmentSummary: "40.10% Hansa Yellow 74 · 0% Extender (uses Extender Base on let-down)",
    hasInternalExtender: false,
    millingNote: "HSD 1000 rpm (30 min, < 40 °C) → 1× bead mill pass (1 mm glass beads, 1000–1500 rpm).",
    pairedLetdownIds: ["ld-ex3", "ld-exB", "ld-ex10"],
    items: [
      { name: "1274 Hansa Yellow 74 (PY74 Pigment)", pct: 40.1 },
      { name: "Bermodol 2525 (Non-ionic Surfactant)", pct: 2.63 },
      { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 2.63 },
      { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 4.59 },
      { name: "PEG 400 (Humectant)", pct: 3.42 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.682 },
      { name: "Dowicil 75 (Biocide)", pct: 0.254 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.09 },
      { name: "Proxel BD20 (Biocide)", pct: 0.1 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.25 },
      { name: "Water (Carrier)", pct: 45.3 },
    ],
  },
  {
    id: "sb-ex4",
    pigmentId: "PR101",
    exampleRef: "Example 4",
    tableRef: "Table 4",
    title: "Red Oxide Strong Base (PR 101)",
    pigmentSummary: "60.75% Copperas Red R-3098D · 0% Extender inside Strong Base",
    hasInternalExtender: false,
    millingNote: "HSD 1000 rpm (30 min, < 45 °C) — NO bead mill pass needed for soft Red Oxide!",
    pairedLetdownIds: ["ld-ex5"],
    items: [
      { name: "Copperas Red R-3098D (PR101 Pigment)", pct: 60.75 },
      { name: "Bermodol 2532 (Non-ionic Surfactant)", pct: 2.748 },
      { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 7.322 },
      { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 6.645 },
      { name: "Yelkin TS (Lecithin Surfactant)", pct: 1.0 },
      { name: "PEG 400 (Humectant)", pct: 0.541 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.25 },
      { name: "Dowicil 75 (Biocide)", pct: 0.22 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.09 },
      { name: "Proxel BD20 (Biocide)", pct: 0.1 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.25 },
      { name: "Water (Carrier)", pct: 20.084 },
    ],
  },
  {
    id: "sb-ex6",
    pigmentId: "PBk7",
    exampleRef: "Example 6",
    tableRef: "Table 6",
    title: "Black Strong Base (PBk 7 + ASP 602)",
    pigmentSummary: "24.493% Raven 420 Beads + 9.383% ASP 602 Extender inside Strong Base",
    hasInternalExtender: true,
    extenderNote:
      "Uniquely among Akzo's strong bases, Ex. 6 puts 9.383% ASP 602 kaolin directly in the mill base as a grinding aid for Carbon Black beads.",
    millingNote: "HSD 1000 rpm (30 min, < 40 °C) → 3× bead mill passes (1 mm beads, < 43 °C).",
    pairedLetdownIds: ["ld-ex7"],
    items: [
      { name: "Raven 420 Beads (PBk7 Pigment)", pct: 24.493 },
      { name: "Bermodol 2525 (Non-ionic Surfactant)", pct: 4.169 },
      { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 6.988 },
      { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 7.487 },
      { name: "Yelkin TS (Lecithin Surfactant)", pct: 1.603 },
      { name: "PEG 400 (Humectant)", pct: 8.644 },
      { name: "ASP 602 (Kaolin Extender)", pct: 9.383 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.3 },
      { name: "Dowicil 75 (Biocide)", pct: 0.314 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.09 },
      { name: "Proxel BD20 (Biocide)", pct: 0.1 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.25 },
      { name: "Water (Carrier)", pct: 36.179 },
    ],
  },
  {
    id: "sb-ex8",
    pigmentId: "PR122",
    exampleRef: "Example 8",
    tableRef: "Table 8",
    title: "Magenta Strong Base (PR 122)",
    pigmentSummary: "29.40% Quinacridone Magenta R122 · 0% Extender inside Strong Base",
    hasInternalExtender: false,
    millingNote: "HSD 1000 rpm (30 min, < 40 °C) → 3× bead mill passes (1 mm glass beads, 1000–1500 rpm).",
    pairedLetdownIds: ["ld-ex9"],
    items: [
      { name: "Quinacridone Magenta R122 (PR122 Pigment)", pct: 29.4 },
      { name: "Bermodol 2532 (Non-ionic Surfactant)", pct: 4.58 },
      { name: "Yelkin TS (Lecithin Surfactant)", pct: 6.06 },
      { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 4.37 },
      { name: "PEG 400 (Humectant)", pct: 5.18 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.3 },
      { name: "Dowicil 75 (Biocide)", pct: 0.294 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.09 },
      { name: "Proxel BD20 (Biocide)", pct: 0.094 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.235 },
      { name: "Water (Carrier)", pct: 49.4 },
    ],
  },
];

// Explicit detailed Extender Bases with separate biocide lines (matching Table 1 exactly)
export const AKZO_EX1_DETAILED: SubBaseItem[] = [
  { name: "Bermodol 2532 (Non-ionic Surfactant)", pct: 1.08 },
  { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 1.53 },
  { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 0.791 },
  { name: "PPG 725 (Humectant / Anti-stalactite)", pct: 10.2 },
  { name: "PEG 400 (Humectant)", pct: 3.41 },
  { name: "ASP 602 (Kaolin Extender)", pct: 20.1 },
  { name: "Attagel 50 (Rheology Clay)", pct: 6.73 },
  { name: "DEE FO PI-35 (Defoamer)", pct: 0.055 },
  { name: "Dowicil 75 (Biocide)", pct: 0.182 },
  { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.09 },
  { name: "Proxel BD20 (Biocide)", pct: 0.1 },
  { name: "Polyphase PW40 (Biocide)", pct: 0.25 },
  { name: "Water (Carrier)", pct: 55.5 },
];

export const AKZO_EXA_DETAILED: SubBaseItem[] = [
  { name: "Bermodol 2532 (Non-ionic Surfactant)", pct: 1.19 },
  { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 1.68 },
  { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 0.87 },
  { name: "PEG 400 (Humectant)", pct: 0.79 },
  { name: "ASP 602 (Kaolin Extender)", pct: 22.1 },
  { name: "Attagel 50 (Rheology Clay)", pct: 7.4 },
  { name: "DEE FO PI-35 (Defoamer)", pct: 0.06 },
  { name: "Dowicil 75 (Biocide)", pct: 0.2 },
  { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.09 },
  { name: "Proxel BD20 (Biocide)", pct: 0.1 },
  { name: "Polyphase PW40 (Biocide)", pct: 0.25 },
  { name: "Water (Carrier)", pct: 65.3 },
];

export const AKZO_LETDOWNS_FULL: AkzoLetdownFull[] = [
  {
    id: "ld-ex3",
    pigmentId: "PY74",
    strongBaseId: "sb-ex2",
    exampleRef: "Example 3",
    tableRef: "Table 3",
    title: "Organic Yellow Colorant (WITH PPG 725)",
    defaultExtType: "ex1",
    nozzleRating: "4–5 / 5 (PASS — Zero Stalactites)",
    summary: "Final ~20.8% PY74 · ~5.9% ASP 602 · ~2.0% Attagel 50 · PEG 400 + PPG 725 blend.",
    strongPct: 51.8,
    extPct: 29.2,
    directItems: [
      { name: "PPG 725 (Humectant / Anti-stalactite)", pct: 6.72 },
      { name: "PEG 400 (Humectant)", pct: 2.24 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.027 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.009 },
      { name: "Proxel BD20 (Biocide)", pct: 0.011 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.027 },
      { name: "Water (Carrier)", pct: 10.0 },
    ],
  },
  {
    id: "ld-exB",
    pigmentId: "PY74",
    strongBaseId: "sb-ex2",
    exampleRef: "Comparative Example B",
    tableRef: "Table 3 (Control)",
    title: "Organic Yellow Control (NO PPG — PEG Only)",
    defaultExtType: "exA",
    nozzleRating: "0–1 / 5 (FAIL — Heavy Tip Stalactite)",
    summary: "Proves why PPG is essential: same PY74 colorant with 13.9% PEG 400 & 0% PPG blocks open nozzles.",
    strongPct: 51.7,
    extPct: 34.2,
    directItems: [
      { name: "PEG 400 (Humectant)", pct: 13.9 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.027 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.013 },
      { name: "Proxel BD20 (Biocide)", pct: 0.014 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.035 },
    ],
  },
  {
    id: "ld-ex5",
    pigmentId: "PR101",
    strongBaseId: "sb-ex4",
    exampleRef: "Example 5",
    tableRef: "Table 5",
    title: "Red Oxide Colorant (WITH PPG 725)",
    defaultExtType: "ex1",
    nozzleRating: "4–5 / 5 (PASS — Clean Tip)",
    summary: "Final ~38.9% PR101 · ~6.5% ASP 602 · ~2.2% Attagel 50.",
    strongPct: 63.97,
    extPct: 32.2,
    directItems: [
      { name: "PPG 725 (Humectant / Anti-stalactite)", pct: 1.1 },
      { name: "PEG 400 (Humectant)", pct: 0.4 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.003 },
      { name: "Proxel BD20 (Biocide)", pct: 0.004 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.01 },
      { name: "Water (Carrier)", pct: 2.313 },
    ],
  },
  {
    id: "ld-ex7",
    pigmentId: "PBk7",
    strongBaseId: "sb-ex6",
    exampleRef: "Example 7",
    tableRef: "Table 7",
    title: "Black Colorant (WITH PPG 725)",
    defaultExtType: "ex1",
    nozzleRating: "4–5 / 5 (PASS — Clean Tip)",
    summary:
      "Final ~6.26% PBk7 · ~15.82% ASP 602 (2.40% from Strong Base + 13.42% from Extender Base!) · ~4.49% Attagel 50.",
    strongPct: 25.574,
    extPct: 66.782,
    directItems: [
      { name: "PPG 725 (Humectant / Anti-stalactite)", pct: 3.98 },
      { name: "PEG 400 (Humectant)", pct: 1.327 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.007 },
      { name: "Proxel BD20 (Biocide)", pct: 0.008 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.022 },
      { name: "Water (Carrier)", pct: 2.3 },
    ],
  },
  {
    id: "ld-ex9",
    pigmentId: "PR122",
    strongBaseId: "sb-ex8",
    exampleRef: "Example 9",
    tableRef: "Table 9",
    title: "Magenta Colorant (WITH PPG 725)",
    defaultExtType: "ex1",
    nozzleRating: "4–5 / 5 (PASS — Clean Tip)",
    summary: "Final ~8.85% PR122 · ~10.37% ASP 602 · ~3.47% Attagel 50.",
    strongPct: 30.1,
    extPct: 51.6,
    directItems: [
      { name: "PPG 725 (Humectant / Anti-stalactite)", pct: 4.81 },
      { name: "PEG 400 (Humectant)", pct: 1.6 },
      { name: "Kathon LXE / LX 1.5% (Biocide)", pct: 0.017 },
      { name: "Proxel BD20 (Biocide)", pct: 0.021 },
      { name: "Polyphase PW40 (Biocide)", pct: 0.053 },
      { name: "Water (Carrier)", pct: 12.8 },
    ],
  },
  {
    id: "ld-ex10",
    pigmentId: "PY74",
    strongBaseId: "sb-ex2",
    exampleRef: "Example 10",
    tableRef: "p. 11 (Binder Warning)",
    title: "Organic Yellow + 10 pts Latex Binder Control",
    defaultExtType: "ex1",
    nozzleRating: "2 / 5 (DEGRADED — Binder Film Build-up)",
    summary:
      "100 parts Ex. 3 Organic Yellow + 10 parts styrene-acrylic latex (50% solids, Tg 30°C) normalized to 100 wt%. Rating fell from 4–5 down to 2!",
    strongPct: Number(((51.8 / 110) * 100).toFixed(2)),
    extPct: Number(((29.2 / 110) * 100).toFixed(2)),
    latexAddonPct: Number(((10 / 110) * 100).toFixed(2)),
    directItems: [
      { name: "PPG 725 (Humectant / Anti-stalactite)", pct: Number(((6.72 / 110) * 100).toFixed(2)) },
      { name: "PEG 400 (Humectant)", pct: Number(((2.24 / 110) * 100).toFixed(2)) },
      { name: "Styrene-Acrylic Latex Binder (50% solids, Tg 30°C)", pct: Number(((10 / 110) * 100).toFixed(2)) },
      { name: "DEE FO PI-35 (Defoamer)", pct: Number(((0.027 / 110) * 100).toFixed(3)) },
      { name: "Biocides (Kathon+Proxel+PW40)", pct: Number(((0.047 / 110) * 100).toFixed(3)) },
      { name: "Water (Carrier)", pct: Number(((10 / 110) * 100).toFixed(2)) },
    ],
  },
];

// Helper to normalize Akzo strong + extender letdown breakdown columns
export function expandAkzoColumns(
  letdown: AkzoLetdownFull,
  strongBase: AkzoDetailedStrongBase,
  extType: "ex1" | "exA"
) {
  const extItems = extType === "ex1" ? AKZO_EX1_DETAILED : AKZO_EXA_DETAILED;
  const allNames: string[] = [];
  const addName = (n: string) => {
    if (!allNames.includes(n)) allNames.push(n);
  };
  strongBase.items.forEach((i) => addName(i.name));
  extItems.forEach((i) => addName(i.name));
  letdown.directItems.forEach((i) => addName(i.name));

  const mapFrom = (items: { name: string; pct: number }[], scale: number) => {
    const m: Record<string, number> = {};
    items.forEach((i) => {
      m[i.name] = (m[i.name] || 0) + (i.pct * scale) / 100;
    });
    return m;
  };

  const sMap = mapFrom(strongBase.items, letdown.strongPct);
  const eMap = mapFrom(extItems, letdown.extPct);
  const dMap: Record<string, number> = {};
  letdown.directItems.forEach((i) => {
    dMap[i.name] = (dMap[i.name] || 0) + i.pct;
  });

  const rows = allNames
    .map((name) => {
      const strong = sMap[name] || 0;
      const extender = eMap[name] || 0;
      const direct = dMap[name] || 0;
      return {
        name,
        strong,
        extender,
        direct,
        total: strong + extender + direct,
      };
    })
    .filter((r) => r.total > 0.0005)
    .sort((a, b) => getIngredientRank(a.name) - getIngredientRank(b.name));

  return rows;
}

export function akzoExpandedToRecipe(
  letdown: AkzoLetdownFull,
  strongBase: AkzoDetailedStrongBase,
  extType: "ex1" | "exA"
): { recipe: RecipeWeights; coHum: "PPG 725" | "Glycerol" } {
  const rows = expandAkzoColumns(letdown, strongBase, extType);
  const out: RecipeWeights = {
    pigment: 0,
    talc: 0,
    kaolin: 0,
    bentoneWbs: 0,
    hec: 0,
    deltaS5225: 0,
    naoh25: 0,
    peg400: 0,
    coHumectant: 0,
    defoamer: 0,
    biocide: 0,
  };
  rows.forEach((r) => {
    const l = r.name.toLowerCase();
    if (l.includes("pigment")) out.pigment += r.total;
    else if (l.includes("asp 602")) out.kaolin += r.total;
    else if (l.includes("attagel")) out.bentoneWbs += r.total;
    else if (l.includes("ppg 725")) out.coHumectant += r.total;
    else if (l.includes("peg 400")) out.peg400 += r.total;
    else if (l.includes("defoamer")) out.defoamer += r.total;
    else if (l.includes("biocide")) out.biocide += r.total;
    else if (l.includes("surfactant") || l.includes("wetting")) out.deltaS5225 += r.total;
  });
  (Object.keys(out) as (keyof RecipeWeights)[]).forEach((k) => {
    out[k] = Number(out[k].toFixed(2));
  });
  return { recipe: out, coHum: "PPG 725" };
}

// ============================================================================
// 2. VALSPAR (US 8,822,580 B2) — All 11 POS Colorants (Tables 2–12) + Talc Extender Paste (wt%)
// ============================================================================

export interface ValsparFormulaEntry {
  id: string;
  pigmentId: string;
  tableRef: string;
  title: string;
  card: FullRefCard;
  summary?: ValsparRow;
}

const VALSPAR_KEYS: { id: string; pigmentId: string; tableNum: string; colorantMatch: string }[] = [
  { id: "val-t2", pigmentId: "PY74", tableNum: "Table 2", colorantMatch: "Yellow (AXN" },
  { id: "val-t3", pigmentId: "PY74_65", tableNum: "Table 3", colorantMatch: "Medium Yellow" },
  { id: "val-t4", pigmentId: "PG7", tableNum: "Table 4", colorantMatch: "Phthalo Green" },
  { id: "val-t5", pigmentId: "PB153", tableNum: "Table 5", colorantMatch: "Phthalo Blue" },
  { id: "val-t6", pigmentId: "PR112", tableNum: "Table 6", colorantMatch: "Organic Red" },
  { id: "val-t7", pigmentId: "PR122", tableNum: "Table 7", colorantMatch: "Magenta" },
  { id: "val-t8", pigmentId: "PBr7", tableNum: "Table 8", colorantMatch: "Raw Umber" },
  { id: "val-t9", pigmentId: "PW6", tableNum: "Table 9", colorantMatch: "White (KX" },
  { id: "val-t10", pigmentId: "PR101", tableNum: "Table 10", colorantMatch: "Red Oxide" },
  { id: "val-t11", pigmentId: "PY42", tableNum: "Table 11", colorantMatch: "Yellow Oxide" },
  { id: "val-t12", pigmentId: "PBk7", tableNum: "Table 12", colorantMatch: "Lamp Black" },
  { id: "val-p12", pigmentId: "EXT_TALC60", tableNum: "p. 12", colorantMatch: "" },
];

export const VALSPAR_PATENT_FORMULAS: ValsparFormulaEntry[] = VALSPAR_KEYS.map((k) => {
  const cards = FULL_REF_FORMULAS[k.pigmentId] || [];
  const card = cards.find((c) => c.source.toLowerCase().includes("valspar"))!;
  const summary = k.colorantMatch
    ? VALSPAR_TABLE.find((r) => r.colorant.startsWith(k.colorantMatch))
    : undefined;
  return {
    id: k.id,
    pigmentId: k.pigmentId,
    tableRef: k.tableNum,
    title:
      k.pigmentId === "EXT_TALC60"
        ? "Talc Extender Paste (Reformulated — p. 12)"
        : summary?.colorant || card.docRef,
    card,
    summary,
  };
});

// ============================================================================
// 3. LORAMA (WO2012034208A1 / US 9,080,030 B2) — Vehicles + Tables 2.1–2.8
// ============================================================================

export interface LoramaVehicleFormula {
  id: string;
  name: string;
  tableRef: string;
  note: string;
  isWinner: boolean;
  items: { name: string; pct: number }[];
}

export const LORAMA_VEHICLES: LoramaVehicleFormula[] = [
  {
    id: "int-22",
    name: "Intermediate 22",
    tableRef: "Table 1.7",
    note: "Observed cloudy (urea didn't fully dissolve without water).",
    isWinner: false,
    items: [
      { name: "Urea (Humectant)", pct: 5.0 },
      { name: "Glycerol (Humectant)", pct: 55.0 },
      { name: "PEG-400 (Humectant)", pct: 40.0 },
    ],
  },
  {
    id: "int-23",
    name: "Intermediate 23",
    tableRef: "Table 1.8",
    note: "Added 4.8% Water — remained fluid at -15 °C (72 h).",
    isWinner: false,
    items: [
      { name: "Urea (Humectant)", pct: 4.8 },
      { name: "Glycerol (Humectant)", pct: 52.4 },
      { name: "PEG-400 (Humectant)", pct: 38.0 },
      { name: "Water (Carrier)", pct: 4.8 },
    ],
  },
  {
    id: "int-24",
    name: "Intermediate 24",
    tableRef: "Table 1.9",
    note: "Added 3.0% Byketol PC co-humectant; fluid at -15 °C.",
    isWinner: false,
    items: [
      { name: "Urea (Humectant)", pct: 4.8 },
      { name: "Glycerol (Humectant)", pct: 52.4 },
      { name: "PEG-400 (Humectant)", pct: 35.0 },
      { name: "Byketol PC (BYK Co-humectant)", pct: 3.0 },
      { name: "Water (Carrier)", pct: 4.8 },
    ],
  },
  {
    id: "int-23a",
    name: "Intermediate 23A (OPTIMIZED)",
    tableRef: "Table 1.10",
    note: "Crystal clear liquid! Lowest cost & superior evaporation stability at 80 °C; used in all Tables 2.1–2.8.",
    isWinner: true,
    items: LORAMA_INT_23A.map((x) => ({ name: x.name, pct: x.pct })),
  },
];

export interface LoramaColorantEntry {
  id: string;
  pigmentId: string;
  tableRef: string;
  title: string;
  card: FullRefCard;
}

const LORAMA_KEYS: { id: string; pigmentId: string; tableRef: string; title: string }[] = [
  { id: "lor-2.1", pigmentId: "PR112", tableRef: "Table 2.1", title: "Organic Red (PR188 + PV19)" },
  { id: "lor-2.2", pigmentId: "PBk7", tableRef: "Table 2.2", title: "Black (Carbon Black PBk7)" },
  { id: "lor-2.3", pigmentId: "PY74_65", tableRef: "Table 2.3", title: "Medium Yellow (PY74 + PY65)" },
  { id: "lor-2.4", pigmentId: "PG7", tableRef: "Table 2.4", title: "Phthalo Green (PG7)" },
  { id: "lor-2.5", pigmentId: "PR122", tableRef: "Table 2.5", title: "Magenta (PR122)" },
  { id: "lor-2.6", pigmentId: "PB153", tableRef: "Table 2.6", title: "Phthalo Blue (PB15:1)" },
  { id: "lor-2.7", pigmentId: "PY42", tableRef: "Table 2.7", title: "Yellow Oxide (PY42)" },
  { id: "lor-2.8", pigmentId: "PR101", tableRef: "Table 2.8", title: "Red Oxide (PR101)" },
];

export const LORAMA_PATENT_FORMULAS: LoramaColorantEntry[] = LORAMA_KEYS.map((k) => {
  const cards = FULL_REF_FORMULAS[k.pigmentId] || [];
  const card = cards.find((c) => c.source.toLowerCase().includes("lorama"))!;
  return { ...k, card };
});

// ============================================================================
// 4. GLIDDEN (US 5,340,394) — All 5 Examples (Ex. 1, 2, 3, 7, 8 — wt%)
// ============================================================================

export interface GliddenExample {
  id: string;
  pigmentId: string;
  exampleRef: string;
  title: string;
  vehicleOptions: string;
  pvcZeroVoc: string;
  pvcControlEg: string;
  weightLbsGal: string;
  pigmentExtWtPct: string;
  vocEgControlGpl: string;
  note: string;
  lines: { item: string; zeroVocPct: number; egControlPct: number }[];
}

export const GLIDDEN_PATENT_FORMULAS: GliddenExample[] = [
  {
    id: "glid-ex1",
    pigmentId: "PBk7",
    exampleRef: "Example 1 (p. 9)",
    title: "Carbon Black Tint Concentrate (PBk 7 + Clay)",
    vehicleOptions: "PEG 200 / PEG 300 / PEG 400 (Zero-VOC)",
    pvcZeroVoc: "42.74%",
    pvcControlEg: "64.15%",
    weightLbsGal: "12.44 lb/gal (1.49 g/cm³)",
    pigmentExtWtPct: "44.81 wt%",
    vocEgControlGpl: "410 g/L (EG) → 0 g/L (PEG)",
    note: "Zero-VOC replacement for DRAMATONE Black. ΔE vs EG control in latex & alkyd bases ≤ 0.60.",
    lines: [
      { item: "Pigment Black (PBk 7)", zeroVocPct: 5.31, egControlPct: 5.31 },
      { item: "Alkyl Polyglucoside (APG, Non-ionic)", zeroVocPct: 5.0, egControlPct: 0.0 },
      { item: "Nonyl Phenol Ethoxylate (NPE — VOC/banned)", zeroVocPct: 0.0, egControlPct: 5.0 },
      { item: "Co-surfactants (Sorbitol blend)", zeroVocPct: 3.14, egControlPct: 3.14 },
      { item: "Soya Lecithin (Surfactant)", zeroVocPct: 3.03, egControlPct: 3.03 },
      { item: "Vehicle (PEG 200 / 300 / 400 vs. EG)", zeroVocPct: 20.0, egControlPct: 20.0 },
      { item: "Glycerine (Humectant)", zeroVocPct: 3.0, egControlPct: 3.0 },
      { item: "Extender Pigment (Clay)", zeroVocPct: 39.5, egControlPct: 39.5 },
      { item: "Biocide (Preservative)", zeroVocPct: 0.3, egControlPct: 0.3 },
      { item: "Water (Carrier)", zeroVocPct: 20.72, egControlPct: 20.72 },
    ],
  },
  {
    id: "glid-ex2",
    pigmentId: "PR101",
    exampleRef: "Example 2 (pp. 9–10)",
    title: "Red Oxide Tint Concentrate (PR 101 + Clay)",
    vehicleOptions: "PEG 200 / PEG 300 / PEG 400 (Zero-VOC)",
    pvcZeroVoc: "34.24%",
    pvcControlEg: "69.99%",
    weightLbsGal: "15.77 lb/gal (1.89 g/cm³)",
    pigmentExtWtPct: "59.77 wt%",
    vocEgControlGpl: "435 g/L (EG) → 0 g/L (PEG)",
    note: "Lower APG (2.5%) + Lecithin (2.5%) keeps PVC at 34.24% because non-volatile PEG stays in film.",
    lines: [
      { item: "Red Oxide (PR 101 Pigment)", zeroVocPct: 33.77, egControlPct: 33.77 },
      { item: "Alkyl Polyglucoside (APG, Non-ionic)", zeroVocPct: 2.5, egControlPct: 0.0 },
      { item: "Nonyl Phenol Ethoxylate (NPE — VOC/banned)", zeroVocPct: 0.0, egControlPct: 2.5 },
      { item: "Co-surfactants", zeroVocPct: 2.2, egControlPct: 2.2 },
      { item: "Soya Lecithin (Surfactant)", zeroVocPct: 2.5, egControlPct: 2.5 },
      { item: "Vehicle (PEG 200 / 300 / 400 vs. EG)", zeroVocPct: 18.0, egControlPct: 18.0 },
      { item: "Glycerine (Humectant)", zeroVocPct: 2.5, egControlPct: 2.5 },
      { item: "Extender Pigment (Clay)", zeroVocPct: 26.0, egControlPct: 26.0 },
      { item: "Biocide (Preservative)", zeroVocPct: 0.25, egControlPct: 0.25 },
      { item: "Water (Carrier)", zeroVocPct: 12.28, egControlPct: 12.28 },
    ],
  },
  {
    id: "glid-ex3",
    pigmentId: "PY74",
    exampleRef: "Example 3 (p. 10)",
    title: "Hansa Yellow 74 Tint Concentrate (PY 74 + Clay)",
    vehicleOptions: "PEG 200 / PEG 300 / PEG 400 (Zero-VOC)",
    pvcZeroVoc: "42.31%",
    pvcControlEg: "60.37%",
    weightLbsGal: "11.13 lb/gal (1.33 g/cm³)",
    pigmentExtWtPct: "43.00 wt%",
    vocEgControlGpl: "444 g/L (EG) → 0 g/L (PEG)",
    note: "PEG 300/400 gave ΔE 0.03–0.35 in Latex Y3418 and 0.38–0.39 in Zero-VOC Y7800.",
    lines: [
      { item: "Hansa Yellow 74 (PY 74 Pigment)", zeroVocPct: 20.0, egControlPct: 20.0 },
      { item: "Alkyl Polyglucoside (APG, Non-ionic)", zeroVocPct: 7.0, egControlPct: 0.0 },
      { item: "Nonyl Phenol Ethoxylate (NPE — VOC/banned)", zeroVocPct: 0.0, egControlPct: 7.0 },
      { item: "Co-surfactants", zeroVocPct: 1.4, egControlPct: 1.4 },
      { item: "Vehicle (PEG 200 / 300 / 400 vs. EG)", zeroVocPct: 23.0, egControlPct: 23.0 },
      { item: "Glycerine (Humectant)", zeroVocPct: 2.0, egControlPct: 2.0 },
      { item: "Extender Pigment (Clay)", zeroVocPct: 23.0, egControlPct: 23.0 },
      { item: "Biocide (Preservative)", zeroVocPct: 0.3, egControlPct: 0.3 },
      { item: "Water (Carrier)", zeroVocPct: 23.3, egControlPct: 23.3 },
    ],
  },
  {
    id: "glid-ex7",
    pigmentId: "PR101",
    exampleRef: "Example 7 (p. 12)",
    title: "High-Concentration Red Oxide (No Clay, 66.3% PR 101)",
    vehicleOptions: "PEG 400 (Zero-VOC)",
    pvcZeroVoc: "45.12%",
    pvcControlEg: "61.05%",
    weightLbsGal: "18.80 lb/gal (2.25 g/cm³)",
    pigmentExtWtPct: "66.30 wt%",
    vocEgControlGpl: "295.82 g/L (EG) → 0 g/L (PEG)",
    note: "High-load oxide concentrate (0% extender clay); matches Valspar/Lorama pattern of omitting extender on PR101.",
    lines: [
      { item: "Red Oxide (PR 101 Pigment)", zeroVocPct: 66.3, egControlPct: 66.3 },
      { item: "Alkyl Polyglucoside (APG, Non-ionic)", zeroVocPct: 3.0, egControlPct: 0.0 },
      { item: "Nonyl Phenol Ethoxylate (NPE — VOC/banned)", zeroVocPct: 0.0, egControlPct: 3.0 },
      { item: "Co-surfactants", zeroVocPct: 5.5, egControlPct: 5.5 },
      { item: "Soya Lecithin (Surfactant)", zeroVocPct: 2.0, egControlPct: 2.0 },
      { item: "Vehicle (PEG 400 vs. EG)", zeroVocPct: 10.0, egControlPct: 10.0 },
      { item: "Glycerine (Humectant)", zeroVocPct: 2.5, egControlPct: 2.5 },
      { item: "Biocide (Preservative)", zeroVocPct: 0.25, egControlPct: 0.25 },
      { item: "Water (Carrier)", zeroVocPct: 10.45, egControlPct: 10.45 },
    ],
  },
  {
    id: "glid-ex8",
    pigmentId: "PY74",
    exampleRef: "Example 8 (p. 12)",
    title: "High-Concentration Exterior Yellow (63% PVC, No Clay)",
    vehicleOptions: "PEG 400 (Zero-VOC)",
    pvcZeroVoc: "62.92%",
    pvcControlEg: "73.74%",
    weightLbsGal: "10.18 lb/gal (1.22 g/cm³)",
    pigmentExtWtPct: "45.30 wt%",
    vocEgControlGpl: "204.88 g/L (EG) → 0 g/L (PEG)",
    note: "Demonstrates claim boundary up to ~63% PVC using PEG 400 (10%) without extender clay.",
    lines: [
      { item: "Hansa Yellow 74 (PY 74 Pigment)", zeroVocPct: 45.3, egControlPct: 45.3 },
      { item: "Alkyl Polyglucoside (APG, Non-ionic)", zeroVocPct: 6.0, egControlPct: 0.0 },
      { item: "Nonyl Phenol Ethoxylate (NPE — VOC/banned)", zeroVocPct: 0.0, egControlPct: 6.0 },
      { item: "Co-surfactants", zeroVocPct: 2.9, egControlPct: 2.9 },
      { item: "Vehicle (PEG 400 vs. EG)", zeroVocPct: 10.0, egControlPct: 10.0 },
      { item: "Glycerine (Humectant)", zeroVocPct: 3.0, egControlPct: 3.0 },
      { item: "Biocide (Preservative)", zeroVocPct: 0.3, egControlPct: 0.3 },
      { item: "Water (Carrier)", zeroVocPct: 32.5, egControlPct: 32.5 },
    ],
  },
];

export function gliddenToRecipe(ex: GliddenExample): { recipe: RecipeWeights; coHum: "PPG 725" | "Glycerol" } {
  const out: RecipeWeights = {
    pigment: 0,
    talc: 0,
    kaolin: 0,
    bentoneWbs: 0,
    hec: 0,
    deltaS5225: 0,
    naoh25: 0,
    peg400: 0,
    coHumectant: 0,
    defoamer: 0,
    biocide: 0,
  };
  for (const line of ex.lines) {
    const l = line.item.toLowerCase();
    const val = line.zeroVocPct;
    if (val <= 0 || l.includes("water")) continue;
    if (l.includes("pigment black") || l.includes("red oxide") || l.includes("hansa yellow")) {
      out.pigment += val;
    } else if (l.includes("extender pigment")) {
      out.kaolin += val;
    } else if (l.includes("vehicle")) {
      out.peg400 += val;
    } else if (l.includes("glycerine")) {
      out.coHumectant += val;
    } else if (l.includes("biocide")) {
      out.biocide += val;
    } else if (
      l.includes("polyglucoside") ||
      l.includes("co-surfactant") ||
      l.includes("lecithin")
    ) {
      out.deltaS5225 += val;
    }
  }
  (Object.keys(out) as (keyof RecipeWeights)[]).forEach((k) => {
    out[k] = Number(out[k].toFixed(2));
  });
  return { recipe: out, coHum: "Glycerol" };
}

export interface GradingStep {
  grade: string;
  label: string;
  meaning: string;
  status: "pass" | "warn" | "fail";
}

export interface PatentGradingRubric {
  title: string;
  methodSummary: string;
  targetPass: string;
  scale: GradingStep[];
}

export const AKZO_GRADING_RUBRIC: PatentGradingRubric = {
  title: "Akzo Nobel 0–5 Nozzle Build-Up Grading Scale (Col. 7, ¶¶ 0103–0112)",
  methodSummary:
    "30 mL colorant de-aerated under vacuum into a B. Braun 30 mL syringe (15 mm × 2 mm ID open nozzle pointing downward at 25 °C). Dispense 5 mL every hour (6 dispenses total) and inspect nozzle tip build-up after each dispense.",
  targetPass: "Grade 4 to 5 / 5 (Zero stalactite or angled spray)",
  scale: [
    { grade: "5", label: "Nothing on nozzle (BEST)", meaning: "Completely clean nozzle tip after 6 × 5 mL dispenses.", status: "pass" },
    { grade: "4", label: "Wet drop on nozzle", meaning: "Moist droplet stays liquid — does NOT dry or build up.", status: "pass" },
    { grade: "3", label: "Build-up falls off", meaning: "Tip crusts lightly, breaks off, causes angled dispense.", status: "warn" },
    { grade: "2", label: "Slightly dried build-up", meaning: "Partially dried collar; Ex. 10 (w/ 10% latex) fell to Grade 2.", status: "warn" },
    { grade: "1", label: "Stalactite build-up", meaning: "Hard hanging tail / angled dispense (Comp. Ex. B w/o PPG).", status: "fail" },
    { grade: "0", label: "Thick build-up / blocked", meaning: "Completely plugged orifice (WORST).", status: "fail" },
  ],
};

export const VALSPAR_GRADING_RUBRIC: PatentGradingRubric = {
  title: "Valspar Testing & Grading Basis (Col. 11–12 & Tables 1–12)",
  methodSummary:
    "Two mandatory tests on every colorant in the 11-canister array: (1) Sand Trail Test: 0.08 mm (3 mil) wet drawdown at 24 °C / 50% RH; sand sprinkled every 30–60 min to measure open wet time. (2) ASTM D 4946-89 Blocking Resistance: 9 vol% colorant in clear waterborne paint (Tg 10–20 °C), 6 mil dry 7 days, pressed face-to-face at 50 °C (120 °F).",
  targetPass: "Sand Trail ≥ 24 h + Blocking Rating ≥ 4 (on 1–10 ASTM scale) + Low Theoretical VOC",
  scale: [
    { grade: "≥ 24 h", label: "Sand Trail Time (PASS)", meaning: "Sand still sticks after 24 h → uncapped POS nozzle won't crust/plug overnight.", status: "pass" },
    { grade: "< 24 h", label: "Sand Trail (PLUG RISK)", meaning: "Before conversion, 7 Table 1 colorants failed in <1 h to 7 h (Orifice plugs).", status: "fail" },
    { grade: "6–10 / 10", label: "ASTM Blocking (Good–Ideal)", meaning: "Zero or trace tack at 120 °F (Reformulated Valspar scored 5–7; White/PG7/PY42 hit 7).", status: "pass" },
    { grade: "4–5 / 10", label: "ASTM Blocking (Acceptable)", meaning: "Minimum patent pass (≥ 4) without tacky door/window sticking (Table 2 Yellow = 4).", status: "warn" },
    { grade: "1–3 / 10", label: "ASTM Blocking (FAIL)", meaning: "Excess PEG plasticizes paint binder → surfaces stick and peel apart.", status: "fail" },
  ],
};

export const LORAMA_GRADING_RUBRIC: PatentGradingRubric = {
  title: "Lorama Compatibility, Freeze/Thaw & 14-Day Canister Tests (Tables 1.12, 3.2, 4.1–4.2)",
  methodSummary:
    "(1) Freeze/Thaw at -15 °C for 72 h vs pure PEG-400. (2) Rub-up compatibility at 10 wt% across 10 waterborne & solvent-alkyd base paints (graded None / Slight / Poor). (3) Uncapped POS canister dispensing over 0, 4, 7, and 14 days vs commercial VOC-free controls.",
  targetPass: "Fluid at -15 °C · Rub-Up = None · Smooth dispensing at 14 days (up to 21 days)",
  scale: [
    { grade: "Fluid", label: "-15 °C (72 h) Freeze/Thaw", meaning: "Pure PEG-400 froze solid; Int. 23A (8% Urea + 6% H₂O + 53% Glyc + 33% PEG) stayed liquid.", status: "pass" },
    { grade: "None", label: "Rub-Up Flocculation", meaning: "Zero color shift when finger-rubbed across latex & alkyd drawdowns.", status: "pass" },
    { grade: "14 Days Clean", label: "Canister Open Nozzle", meaning: "Smooth dispensing after 14 days uncapped vs commercial VOC-free (plugged completely by Day 14).", status: "pass" },
  ],
};

export const GLIDDEN_GRADING_RUBRIC: PatentGradingRubric = {
  title: "Glidden Color Acceptance (ΔE) & Zero-VOC Evaluation (Examples 4–6)",
  methodSummary:
    "Each PEG 200 / 300 / 400 + APG concentrate (Ex. 1–3) was tinted into Latex Y3418, Alkyd Y4618, and Zero-VOC Latex Y7800 and compared spectrophotometrically against the legacy Ethylene Glycol + NPE DRAMATONE control (target ΔE ≤ 1.0 CIE Lab).",
  targetPass: "ΔE ≤ 1.0 · PVC 20–45% · 0 g/L VOC (down from 205–444 g/L)",
  scale: [
    { grade: "ΔE ≤ 1.0", label: "Color Strength Match", meaning: "PEG 200/300/400 matched EG control cleanly across waterborne & alkyd bases.", status: "pass" },
    { grade: "20–45% PVC", label: "Preferred Rheology Window", meaning: "Shear-thinning flow on Cowles / vertical sand mills (claim limit up to 70% PVC).", status: "pass" },
    { grade: "0 g/L VOC", label: "Full EG Elimination", meaning: "Removed 205–444 g/L VOC; later patents warn to swap APG surfactant for DELTA-S 5225.", status: "warn" },
  ],
};

export interface AkzoEvalStory {
  grade: string;
  gradeStatus: "pass" | "warn" | "fail";
  beforeAfter: string;
}

export const AKZO_EVAL_STORIES: Record<string, AkzoEvalStory> = {
  "sb-ex2": {
    grade: "Paired Ex. 3 = 4–5 / 5 (vs Comp. Ex. B = 0–1 / 5)",
    gradeStatus: "pass",
    beforeAfter:
      "40.1% PY74 Strong Base (0% extender) by itself lacks clay/PPG; letting down with Ex. 1 (With PPG) scored 4–5/5, whereas Comp. Ex. A + PEG-only (Ex. B) scored 0–1/5.",
  },
  "sb-ex4": {
    grade: "Paired Ex. 5 = 4–5 / 5",
    gradeStatus: "pass",
    beforeAfter:
      "60.75% PR101 Strong Base needed zero bead milling (HSD only <45 °C); blending 63.97% with 32.2% Ex. 1 Extender Base held open-nozzle score at 4–5/5.",
  },
  "sb-ex6": {
    grade: "Paired Ex. 7 = 4–5 / 5",
    gradeStatus: "pass",
    beforeAfter:
      "Added 9.383% ASP 602 kaolin inside Strong Base to aid 3× bead milling of Raven 420 Carbon Black; paired with 66.78% Ex. 1 Extender Base scored 4–5/5.",
  },
  "sb-ex8": {
    grade: "Paired Ex. 9 = 4–5 / 5",
    gradeStatus: "pass",
    beforeAfter:
      "29.4% PR122 Strong Base (3× bead mill); letting down 30.1% with 51.6% Ex. 1 Extender Base + PPG 725 gave 4–5/5 open-nozzle rating.",
  },
  "ld-ex3": {
    grade: "Awarded Grade: 4–5 / 5 (Clean wet drop / nothing on nozzle)",
    gradeStatus: "pass",
    beforeAfter:
      "Before (Comp. Ex. B, 0% PPG 725): Grade 0–1 / 5 stalactite blockage. After replacing part of PEG 400 with PPG 725 (6.72% direct + 2.98% via Ex. 1): Grade jumped to 4–5 / 5.",
  },
  "ld-exB": {
    grade: "Awarded Grade: 0–1 / 5 (Heavy stalactite / angled dispense — FAIL)",
    gradeStatus: "fail",
    beforeAfter:
      "Control test proving why PPG is essential: used Comp. Ex. A Extender (No PPG) + 13.9% PEG 400 only → gelled stalactite on open nozzle (dropped to 0–1 / 5 vs Ex. 3's 4–5 / 5).",
  },
  "ld-ex5": {
    grade: "Awarded Grade: 4–5 / 5 (Clean tip across 6 × 5 mL dispenses)",
    gradeStatus: "pass",
    beforeAfter:
      "63.97% PR101 Strong Base + 32.20% Ex. 1 Extender (PPG 725 + PEG 400 blend) passed all 6 hourly syringe dispenses at 4–5 / 5 with zero nozzle plugging.",
  },
  "ld-ex7": {
    grade: "Awarded Grade: 4–5 / 5 (Clean tip across 6 × 5 mL dispenses)",
    gradeStatus: "pass",
    beforeAfter:
      "Even at 15.82% total ASP 602 kaolin (from Strong + Extender base) + 4.49% Attagel 50, the PPG 725 + PEG 400 liquid ratio kept Solids:Liquids inside 0.8–2.75:1 → 4–5 / 5.",
  },
  "ld-ex9": {
    grade: "Awarded Grade: 4–5 / 5 (Clean tip across 6 × 5 mL dispenses)",
    gradeStatus: "pass",
    beforeAfter:
      "30.10% PR122 Strong Base + 51.60% Ex. 1 Extender Base + extra PPG 725 (4.81%) & PEG 400 (1.60%) prevented fast quinacridone tip-drying → 4–5 / 5.",
  },
  "ld-ex10": {
    grade: "Awarded Grade: 2 / 5 (Slightly dried build-up / angled dispense — WARN)",
    gradeStatus: "warn",
    beforeAfter:
      "Before (Ex. 3, 0% latex binder): 4–5 / 5. After spiking 10 parts styrene-acrylic latex (50% solids, Tg 30 °C) into 100 parts Ex. 3: Grade dropped to 2 / 5 (never add binder to POS colorants!).",
  },
};

export interface ValsparStory {
  vocBefore: string;
  vocAfter: string;
  blockingAwarded: string;
  sandBefore: string;
  sandAfter: string;
  story: string;
}

export const VALSPAR_STORY_MAP: Record<string, ValsparStory> = {
  "val-t2": {
    vocBefore: "24.6",
    vocAfter: "1.1",
    blockingAwarded: "4 / 10 (Pass ≥ 4)",
    sandBefore: "1 h (Plugged)",
    sandAfter: "24 h (Pass)",
    story:
      "Before: Table 1 plugged in 1 h (24.6 g/L VOC from 5.0 vol% Lutensol XP-50 & 1.8 vol% Aerosol TR-70S). After: Switched to VOC-free Rhodasurf BC-630 + Soprophor TS-10, raised PEG 300 (5.7 → 7.9 wt%), cutting Ext:Hum (1.9 → 1.6 vol) → 24 h Sand Trail & Blocking 4/10.",
  },
  "val-t3": {
    vocBefore: "18.1",
    vocAfter: "0.7",
    blockingAwarded: "6 / 10 (Good)",
    sandBefore: "< 1 h (Worst)",
    sandAfter: "> 24 h (Pass)",
    story:
      "Before: Failed in < 1 h (18.1 g/L VOC, 15.9 wt% Talc). After: Slashed Talc by > 50% (15.9 → 6.8 wt%), raised PEG 300 (6.1 → 7.2 wt%), replaced Lutensol/Aerosol TR-70S with Soprophor TS-10 + Rhodafac RS-710 + Rhodasurf BC-630 → jumped from < 1 h to > 24 h, Blocking 6/10.",
  },
  "val-t4": {
    vocBefore: "20.6",
    vocAfter: "0.1",
    blockingAwarded: "7 / 10 (Best)",
    sandBefore: "> 7 h (Failed 24 h)",
    sandAfter: "24 h (Pass)",
    story:
      "Before: Dried around > 7 h (20.6 g/L VOC from 7.3 vol% Lutensol XP-50). After: Replaced Lutensol with Rhodafac RS-710 + Soprophor TS-10 + Rhodasurf BC-630 and boosted PEG 300 (6.8 → 8.6 wt%, lowering Ext:Hum 1.7 → 1.4 vol) → 24 h Sand Trail, top 7/10 Blocking, 0.1 g/L VOC.",
  },
  "val-t5": {
    vocBefore: "20.3",
    vocAfter: "0.3",
    blockingAwarded: "6 / 10 (Good)",
    sandBefore: "1 h (Plugged)",
    sandAfter: "24 h (Pass)",
    story:
      "Before: #1 Phthalo Blue plugger (1 h at 39.5 wt% Talc, 20.3 g/L VOC). After: Cut Talc by 37% (39.5 → 25.0 wt%), raised PEG 300 (7.8 → 10.3 wt%), swapped Lutensol XP-50 for Rhodasurf BC-630 + Rhodafac RS-710 (Ext:Hum 2.3 → 1.0 vol) → 24 h Sand Trail, Blocking 6/10.",
  },
  "val-t6": {
    vocBefore: "16.7",
    vocAfter: "1.1",
    blockingAwarded: "6 / 10 (Good)",
    sandBefore: "6 h (Plugged)",
    sandAfter: "> 24 h (Pass)",
    story:
      "Before: 6 h Sand Trail (28.6 wt% Talc, 16.7 g/L VOC). After: Reduced Talc (28.6 → 19.8 wt%, Ext:Hum 1.4 → 1.1 vol) and replaced 3.7 vol% Lutensol XP-50 with Soprophor TS-10 + Rhodasurf BC-630 → > 24 h Sand Trail, Blocking 6/10, VOC 1.1 g/L.",
  },
  "val-t7": {
    vocBefore: "16.5",
    vocAfter: "0.2",
    blockingAwarded: "6 / 10 (Good)",
    sandBefore: "< 2 h (Plugged)",
    sandAfter: "> 24 h (Pass)",
    story:
      "Before: Plugged in < 2 h (only 5.7 wt% PEG 300, 16.5 g/L VOC). After: Nearly doubled PEG 300 (5.7 → 10.6 wt% / 6.6 → 12.2 vol%) and replaced Lutensol XP-50 with Soprophor TS-10 + Rhodafac RS-710 + Rhodasurf BC-630 → > 24 h Sand Trail, Blocking 6/10, 0.2 g/L VOC.",
  },
  "val-t8": {
    vocBefore: "4.2",
    vocAfter: "0.1",
    blockingAwarded: "5 / 10 (Pass)",
    sandBefore: "< 2 h (Plugged)",
    sandAfter: "24 h (v. slight)",
    story:
      "Before: Raw Umber plugged in < 2 h (heavy 10.8 vol% Dry Lecithin). After: Switched to 5.6 vol% liquid Soy Lecithin + Rhodasurf BC-630 + Rhodafac RS-710, trimmed Talc (25.2 → 22.8 wt%) & raised PEG 300 (8.8 → 10.7 wt%) → 24 h Sand Trail, Blocking 5/10.",
  },
  "val-t9": {
    vocBefore: "4.4",
    vocAfter: "0.0",
    blockingAwarded: "7 / 10 (Best)",
    sandBefore: "> 24 h",
    sandAfter: "> 24 h (0 VOC)",
    story:
      "Before: Already > 24 h Sand Trail, but carried 4.4 g/L VOC (0.6 vol% Lutensol XP-50). After: Swapped Lutensol for Rhodasurf BC-630 and Dry Lecithin for Soy Lecithin → 0.0 g/L VOC, > 24 h Sand Trail, top 7/10 Blocking.",
  },
  "val-t10": {
    vocBefore: "4.4",
    vocAfter: "0.0",
    blockingAwarded: "6 / 10 (Good)",
    sandBefore: "> 24 h",
    sandAfter: "> 24 h (0 VOC)",
    story:
      "Before: Red Oxide had 6.3 wt% Talc & 12.6 wt% PEG 300 (4.4 g/L VOC). After: Cut Talc completely to 0.0 wt% AND reduced PEG 300 (12.6 → 7.7 wt%) so Blocking stayed high (6/10), swapping Pluronic/Lutensol for Tergitol 15-S-9 + Rhodafac RS-710 + SMA 1440 H + Atlas G-3300 → 0.0 g/L VOC.",
  },
  "val-t11": {
    vocBefore: "10.2",
    vocAfter: "0.0",
    blockingAwarded: "7 / 10 (Best)",
    sandBefore: "> 24 h",
    sandAfter: "> 24 h (0 VOC)",
    story:
      "Before: Yellow Oxide already had 0.0% Talc and > 24 h Sand Trail, but 10.2 g/L VOC. After: Switched to VOC-free Tergitol 15-S-9 / Tamol 731 / Dry Lecithin grades and kept 0.0% Talc → 0.0 g/L VOC, > 24 h Sand Trail, top 7/10 Blocking.",
  },
  "val-t12": {
    vocBefore: "23.5",
    vocAfter: "0.2",
    blockingAwarded: "5 / 10 (Pass)",
    sandBefore: "> 24 h",
    sandAfter: "> 24 h (0.2 VOC)",
    story:
      "Before: Lamp Black had 23.5 g/L VOC (Lutensol XP-50 6.7 vol% + Pluronic 17R4 6.0 vol% + Tergitol 15-S-5 3.1 vol%). After: Switched to Tergitol 15-S-7 + Rhodafac RS-710 + Rhodasurf BC-630 + Atlas G-3300 → slashed VOC to 0.2 g/L, > 24 h Sand Trail, Blocking 5/10.",
  },
  "val-p12": {
    vocBefore: "Contains 3.27 vol% Lutensol XP-50",
    vocAfter: "VOC-free Rhodasurf BC-630",
    blockingAwarded: "Used as Extender Paste in Tables 2–9 & 12",
    sandBefore: "Table 1 Paste: 32.9 vol% Talc",
    sandAfter: "Ref. Paste: 35.8 vol% Talc (60.5 wt%)",
    story:
      "PDF p. 12 / Col. 13: Table 1 Extender Paste used 32.9 vol% Talc, 5.96 vol% PEG 300, 3.27 vol% VOC Lutensol XP-50, 3.0 vol% Soy Lecithin. Reformulated Extender Paste raised Talc to 35.8 vol% (60.5 wt%) and replaced Lutensol XP-50 with 3.0 vol% (1.9 wt%) VOC-free Rhodasurf BC-630.",
  },
};

export interface LoramaEvalStory {
  freezeThaw: string;
  rubUp: string;
  canisterTest: string;
  story: string;
}

export const LORAMA_EVAL_STORIES: Record<string, LoramaEvalStory> = {
  "lor-2.1": {
    freezeThaw: "-15 °C Fluid (Int. 23A)",
    rubUp: "Table 3.2: All 10 Bases Tested",
    canisterTest: "14+ Days Open Air Design",
    story:
      "Replaced VOC EG/DEG + APEs with 26% Intermediate 23A + 28% extender. Organic Red blends 7.2% PR188 + 3.0% PV19 cleanly across waterborne & alkyd bases without rub-up flocculation.",
  },
  "lor-2.2": {
    freezeThaw: "-15 °C Fluid (Int. 23A)",
    rubUp: "9/10 None · 1 Slight (Alkyd 006)",
    canisterTest: "Extender 29% balances dosing",
    story:
      "Before (pure PEG-400): froze solid at -15 °C & high viscosity. Using 24% Int. 23A + 29% extender dispersed 9% Carbon Black smoothly across all 10 paints.",
  },
  "lor-2.3": {
    freezeThaw: "-15 °C Fluid (Int. 23A)",
    rubUp: "10/10 None (All Bases)",
    canisterTest: "11.4% VOC/APE-free surf.",
    story:
      "High pigment loading (30% total: 12% PY74 + 18% PY65) + 24% Int. 23A + 19.4% extender achieved zero rub-up flocculation across every latex and alkyd base.",
  },
  "lor-2.4": {
    freezeThaw: "-15 °C Fluid (Int. 23A)",
    rubUp: "10/10 None (All Bases)",
    canisterTest: "38% Extender controls strength",
    story:
      "10.4% PG7 required the highest extender (38.0%) + 21% Int. 23A to keep universal dosing strength standardized and freeze-thaw stable.",
  },
  "lor-2.5": {
    freezeThaw: "-15 °C Fluid (Int. 23A)",
    rubUp: "10/10 None (All Bases)",
    canisterTest: "33% Extender + 23% Int. 23A",
    story:
      "9.0% PR122 Magenta + 33% extender + 23% Int. 23A matched commercial VOC colorants without viscosity drop issues in latex or alkyd.",
  },
  "lor-2.6": {
    freezeThaw: "-15 °C Fluid (Int. 23A)",
    rubUp: "Table 3.1/3.4 Comparable",
    canisterTest: "32% Extender + 18% Int. 23A",
    story:
      "Strong Phthalo Blue (6.4% PB15:1) balanced with 32% extender and only 18% Int. 23A + 35.5% water for crisp universal tinting.",
  },
  "lor-2.7": {
    freezeThaw: "-15 °C Fluid (Int. 23A)",
    rubUp: "10/10 None (All Bases)",
    canisterTest: "Table 4.1: Clean Day 14 (Control Blocked)",
    story:
      "Before (Commercial VOC-Free control, Table 4.1): leaked & dried Day 4, squirted sideways Day 7, plugged chunks Day 14. Lorama Yellow Oxide dispensed smoothly through Day 14 (2% extender + 17% Int. 23A).",
  },
  "lor-2.8": {
    freezeThaw: "-15 °C Fluid (Int. 23A)",
    rubUp: "9/10 None · 1 Slight (Alkyd 006)",
    canisterTest: "Table 4.2: Clean Day 14 (Control Blocked)",
    story:
      "Before (Commercial VOC-Free control, Table 4.2): hard to dispense by Day 4, completely blocked nozzle by Day 14. Lorama Red Oxide (60% PR101, 0% extender, 14% Int. 23A) dispensed cleanly at Day 14.",
  },
};

export const GLIDDEN_EVAL_STORIES: Record<string, { deltaESummary: string; story: string }> = {
  "glid-ex1": {
    deltaESummary: "Ex. 4 ΔE (PEG 400): Latex 0.59 · Alkyd 0.60 · Zero-VOC 0.28 (all < 1.0!)",
    story:
      "Before (EG + 5% NPE): 410 g/L VOC, 64.15% PVC. After (PEG 200/300/400 + 5% APG): 0 g/L VOC, 42.74% PVC, matching DRAMATONE shade within ΔE ≤ 0.60 across latex, alkyd & zero-VOC paint.",
  },
  "glid-ex2": {
    deltaESummary: "Ex. 5 ΔE (PEG 400): Latex 0.29 · Alkyd 1.02 (PEG 300: 0.46) · Zero-VOC 0.17",
    story:
      "Before (EG + 2.5% NPE): 435 g/L VOC, 69.99% PVC. After (PEG 300/400 + 2.5% APG): 0 g/L VOC, 34.24% PVC — non-volatile PEG contributes to binder volume, keeping PVC inside 20–45% sweet spot.",
  },
  "glid-ex3": {
    deltaESummary: "Ex. 6 ΔE (PEG 400): Latex 0.35 · Alkyd 0.47 · Zero-VOC 0.39 (all < 0.5!)",
    story:
      "Before (EG + 7% NPE): 444 g/L VOC, 60.37% PVC. After (PEG 200/300/400 + 7% APG): 0 g/L VOC, 42.31% PVC with near-identical shade acceptance (ΔE 0.03–0.59).",
  },
  "glid-ex7": {
    deltaESummary: "High-Solids Red Oxide (66.3% PR101 · 0% Clay · PVC 45.12%)",
    story:
      "Before (EG + 3% NPE): 295.82 g/L VOC, 61.05% PVC. After (10% PEG 400 + 3% APG): 0 g/L VOC, 45.12% PVC — works for both latex and alkyd bases without extender.",
  },
  "glid-ex8": {
    deltaESummary: "High-PVC Exterior Yellow (45.3% PY74 · 0% Clay · PVC 62.92%)",
    story:
      "Before (EG + 6% NPE): 204.88 g/L VOC, 73.74% PVC. After (10% PEG 400 + 6% APG): 0 g/L VOC, 62.92% PVC (upper limit of Glidden's 20–70% PVC claim).",
  },
};

export {
  AKZO_EX1_WITH_PPG,
  AKZO_EXA_NO_PPG,
  getValsparPasteBreakdown,
  LORAMA_INT_23A,
  parseCardToRecipe,
  VALSPAR_TALC_PASTE_WT,
};
