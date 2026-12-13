export function getPdfUrl(docRef: string, source: string): string | null {
  const s = `${source} ${docRef}`.toLowerCase();
  if (s.includes("formulation 7")) return encodeURI("/PDFs/delta/Formulation 7.pdf");
  if (s.includes("formulation 6")) return encodeURI("/PDFs/delta/Formulation 6.pdf");
  if (s.includes("universal colorants with delta-s 5225") || s.includes("delta universal"))
    return encodeURI("/PDFs/delta/Universal colorants with DELTA-S 5225.pdf");
  if (s.includes("colorants universal.pptx") || s.includes("delta pptx"))
    return encodeURI("/PDFs/delta/Colorants Universal.pptx.pdf");
  if (s.includes("delta-s 5225 tds") || s.includes("delta-s® 5225"))
    return encodeURI("/PDFs/delta/DELTA-S 5225 tds_eng.pdf");
  if (s.includes("us20150291821") || s.includes("akzo"))
    return encodeURI("/PDFs/US20150291821A1 (1).pdf");
  if (s.includes("ep2716721"))
    return encodeURI("/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf");
  if (s.includes("8,822,580") || s.includes("valspar"))
    return encodeURI("/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf");
  if (s.includes("wo2012034208") || s.includes("lorama"))
    return encodeURI("/PDFs/WO2012034208A1 (1) (1).pdf");
  if (s.includes("5,340,394") || s.includes("glidden"))
    return encodeURI("/PDFs/pos pigment -2-patent (1).pdf");
  if (s.includes("bentone 27") || s.includes("bentone-27"))
    return encodeURI("/PDFs/Raw Materials/thickners/Bentone-27.pdf");
  if (s.includes("attagel"))
    return encodeURI("/PDFs/Raw Materials/thickners/Attagel+50_TDS_30329508_EN.pdf");
  if (s.includes("bentone")) return encodeURI("/PDFs/Raw Materials/BENTONE_WBS.pdf");
  if (s.includes("2 micron")) return encodeURI("/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2 MICRON.PDF");
  if (s.includes("2050")) return encodeURI("/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2050 N.PDF");
  if (s.includes("soujanya") || s.includes("smartint"))
    return encodeURI("/PDFs/hints of other companies/SOUJANYA- Smartint Machine Colorants.pdf");
  if (s.includes("heucotint") || s.includes("heubach") || s.includes("hueck"))
    return encodeURI("/PDFs/hints of other companies/HEUCOTINT_US_02-23.pdf");
  if (s.includes("colourfal") || s.includes("colorfall") || s.includes("900-000"))
    return encodeURI("/PDFs/hints of other companies/ColourFal-Zero-Brochure-Standard-Digital-2025.pdf");
  if (s.includes("colanyl") || s.includes("ms 531") || s.includes("ms 532") || s.includes("talc exteneder"))
    return encodeURI("/PDFs/Heubach - talc exteneder.pdf");
  if (s.includes("aerosil_r_805") || s.includes("r 805"))
    return encodeURI("/PDFs/solvent based/AEROSIL_R_805_TDS_EN_EN_TDS_PV_52043849_en_GB_WORLD (1).pdf");
  if (s.includes("aerosil_sipernat") || s.includes("ti 1251"))
    return encodeURI("/PDFs/solvent based/Aerosil_Sipernat (1).pdf");
  if (s.includes("formulations 4") || s.includes("4207"))
    return encodeURI("/PDFs/solvent based/Solvent Base MC.pdf");
  if (s.includes("formulations 5") || s.includes("4002"))
    return encodeURI("/PDFs/solvent based/Solvent Base MC-2.pdf");
  if (s.includes("formulations 1") || s.includes("3011"))
    return encodeURI("/PDFs/solvent based/industrial-solvent-MC.pdf");
  if (s.includes("formulations 2") || s.includes("3046"))
    return encodeURI("/PDFs/solvent based/Solvent based MC.pdf");
  if (s.includes("add-6245"))
    return encodeURI("/PDFs/solvent based/low-voc-add-6245.pdf");
  return null;
}

export interface SubBaseItem {
  name: string;
  pct: number; // out of 100% of that sub-base
}

export const AKZO_EX1_WITH_PPG: SubBaseItem[] = [
  { name: "Water (Carrier)", pct: 55.5 },
  { name: "PPG 725 (Humectant / Anti-stalactite)", pct: 10.2 },
  { name: "PEG 400 (Humectant)", pct: 3.41 },
  { name: "DEE FO PI-35 (Defoamer)", pct: 0.055 },
  { name: "Bermodol 2532 (Non-ionic Surfactant)", pct: 1.08 },
  { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 1.53 },
  { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 0.791 },
  { name: "ASP 602 (Kaolin Extender)", pct: 20.1 },
  { name: "Attagel 50 (Rheology Clay)", pct: 6.73 },
  { name: "Biocides (Dowicil+Kathon+Proxel+PW40)", pct: 0.622 },
];

export const AKZO_EXA_NO_PPG: SubBaseItem[] = [
  { name: "Water (Carrier)", pct: 65.3 },
  { name: "PEG 400 (Humectant)", pct: 0.79 },
  { name: "DEE FO PI-35 (Defoamer)", pct: 0.06 },
  { name: "Bermodol 2532 (Non-ionic Surfactant)", pct: 1.19 },
  { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 1.68 },
  { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 0.87 },
  { name: "ASP 602 (Kaolin Extender)", pct: 22.1 },
  { name: "Attagel 50 (Rheology Clay)", pct: 7.4 },
  { name: "Biocides (Dowicil+Kathon+Proxel+PW40)", pct: 0.64 },
];

export const AKZO_STRONG_BASE_MAP: Record<string, { label: string; items: SubBaseItem[] }> = {
  PR101: {
    label: "Ex. 4 Red Oxide Strong Base",
    items: [
      { name: "Water (Carrier)", pct: 20.084 },
      { name: "PEG 400 (Humectant)", pct: 0.541 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.25 },
      { name: "Bermodol 2532 (Non-ionic Surfactant)", pct: 2.748 },
      { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 7.322 },
      { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 6.645 },
      { name: "Yelkin TS (Lecithin Surfactant)", pct: 1.0 },
      { name: "Copperas Red R-3098D (PR101 Pigment)", pct: 60.75 },
      { name: "Biocides (Dowicil+Kathon+Proxel+PW40)", pct: 0.66 },
    ],
  },
  PY74: {
    label: "Ex. 2 Yellow Strong Base",
    items: [
      { name: "Water (Carrier)", pct: 45.3 },
      { name: "PEG 400 (Humectant)", pct: 3.42 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.682 },
      { name: "Bermodol 2525 (Non-ionic Surfactant)", pct: 2.63 },
      { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 2.63 },
      { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 4.59 },
      { name: "Hansa Yellow 74 (PY74 Pigment)", pct: 40.1 },
      { name: "Biocides (Dowicil+Kathon+Proxel+PW40)", pct: 0.694 },
    ],
  },
  PR122: {
    label: "Ex. 8 Magenta Strong Base",
    items: [
      { name: "Water (Carrier)", pct: 49.4 },
      { name: "PEG 400 (Humectant)", pct: 5.18 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.3 },
      { name: "Bermodol 2532 (Non-ionic Surfactant)", pct: 4.58 },
      { name: "Yelkin TS (Lecithin Surfactant)", pct: 6.06 },
      { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 4.37 },
      { name: "Quinacridone Magenta (PR122 Pigment)", pct: 29.4 },
      { name: "Biocides (Dowicil+Kathon+Proxel+PW40)", pct: 0.713 },
    ],
  },
  PBk7: {
    label: "Ex. 6 Black Strong Base",
    items: [
      { name: "Water (Carrier)", pct: 36.179 },
      { name: "PEG 400 (Humectant)", pct: 8.644 },
      { name: "DEE FO PI-35 (Defoamer)", pct: 0.3 },
      { name: "Yelkin TS (Lecithin Surfactant)", pct: 1.603 },
      { name: "Dispersogen LFH (Anionic Wetting Agent)", pct: 7.487 },
      { name: "Bermodol 2525 (Non-ionic Surfactant)", pct: 4.169 },
      { name: "Bermodol 2543 (Non-ionic Surfactant)", pct: 6.988 },
      { name: "ASP 602 (Kaolin Extender)", pct: 9.383 },
      { name: "Raven 420 Beads (PBk7 Pigment)", pct: 24.493 },
      { name: "Biocides (Dowicil+Kathon+Proxel+PW40)", pct: 0.754 },
    ],
  },
};

export const LORAMA_INT_23A: SubBaseItem[] = [
  { name: "Urea (Humectant / Co-solvent)", pct: 8.0 },
  { name: "Water (Carrier)", pct: 6.0 },
  { name: "Glycerol (Humectant / Anti-freeze)", pct: 53.0 },
  { name: "PEG-400 (Humectant)", pct: 33.0 },
];

/**
 * Valspar Reformulated Talc Extender Paste (US 8,822,580 B2, PDF p. 12 / Col. 13, converted to wt%)
 * Orig: 35.8 vol% Talc, 5.8 vol% PEG 300, 3.0 vol% Rhodasurf BC-630, 3.0 vol% Soy Lecithin, 52.4 vol% Water+Biocide
 */
export const VALSPAR_TALC_PASTE_WT: SubBaseItem[] = [
  { name: "Talc (Extender)", pct: 60.5 },
  { name: "PEG 300 (Humectant)", pct: 4.0 },
  { name: "Rhodasurf BC-630 (Non-ionic Surf.)", pct: 1.9 },
  { name: "Soy Lecithin (Co-surfactant)", pct: 1.9 },
  { name: "Water + Biocide (balance)", pct: 31.7 },
];

export const VALSPAR_PASTE_WT_PCT_BY_TABLE: Record<string, { pasteWtPct: number; pasteVolPct: number }> = {
  "Table 2": { pasteWtPct: 22.0, pasteVolPct: 18.0 },
  "Table 3": { pasteWtPct: 11.2, pasteVolPct: 8.5 },
  "Table 4": { pasteWtPct: 36.1, pasteVolPct: 29.9 },
  "Table 5": { pasteWtPct: 24.5, pasteVolPct: 18.8 },
  "Table 6": { pasteWtPct: 26.1, pasteVolPct: 19.1 },
  "Table 7": { pasteWtPct: 15.3, pasteVolPct: 12.1 },
  "Table 8": { pasteWtPct: 9.9, pasteVolPct: 8.5 },
  "Table 9": { pasteWtPct: 18.7, pasteVolPct: 22.6 },
  "Table 12": { pasteWtPct: 34.3, pasteVolPct: 26.9 },
};

export interface ValsparExpandedPasteResult {
  tableKey: string;
  pasteWtPct: number;
  pasteVolPct: number;
  rows: { item: string; directPct: number; fromPastePct: number; totalPct: number }[];
}

export function getValsparPasteBreakdown(
  docRef: string,
  lines: { item: string; qty: string }[]
): ValsparExpandedPasteResult | null {
  const match = Object.keys(VALSPAR_PASTE_WT_PCT_BY_TABLE).find((k) =>
    docRef.includes(`(${k})`) || docRef.includes(k)
  );
  if (!match) return null;
  const { pasteWtPct, pasteVolPct } = VALSPAR_PASTE_WT_PCT_BY_TABLE[match];

  const rows: { item: string; directPct: number; fromPastePct: number; totalPct: number }[] = [];
  for (const l of lines) {
    const lower = l.item.toLowerCase();
    if (
      lower.startsWith("total") ||
      lower.includes("ext:hum") ||
      lower.includes("voc")
    ) {
      continue;
    }
    const totalPct = parseFloat(l.qty);
    if (!Number.isFinite(totalPct)) continue;

    let pasteRatio = 0;
    if (lower.includes("talc")) pasteRatio = 0.605;
    else if (lower.includes("peg 300")) pasteRatio = 0.04;
    else if (lower.includes("rhodasurf bc-630")) pasteRatio = 0.019;
    else if (lower.includes("lecithin")) pasteRatio = 0.019;
    else if (lower.startsWith("water")) pasteRatio = 0.317;

    const fromPastePct = Math.min(totalPct, Number((pasteWtPct * pasteRatio).toFixed(2)));
    const directPct = Math.max(0, Number((totalPct - fromPastePct).toFixed(2)));
    rows.push({ item: l.item, directPct, fromPastePct, totalPct });
  }

  return { tableKey: match, pasteWtPct, pasteVolPct, rows };
}

import type { RecipeWeights } from "./colorantsData";
import type { FullRefCard } from "./fullReferenceFormulas";

export const AKZO_LETDOWN_SPLITS: Record<
  string,
  { strongPct: number; extPct: number; extraWater: number; extraPpg: number; extraPeg: number; extraAdd: number }
> = {
  PR101: { strongPct: 63.97, extPct: 32.2, extraWater: 2.313, extraPpg: 1.1, extraPeg: 0.4, extraAdd: 0.017 },
  PY74: { strongPct: 51.8, extPct: 29.2, extraWater: 10.0, extraPpg: 6.72, extraPeg: 2.24, extraAdd: 0.074 },
  PR122: { strongPct: 30.1, extPct: 51.6, extraWater: 12.8, extraPpg: 4.81, extraPeg: 1.6, extraAdd: 0.091 },
  PBk7: { strongPct: 25.574, extPct: 66.782, extraWater: 2.3, extraPpg: 3.98, extraPeg: 1.327, extraAdd: 0.037 },
};

export function parseCardToRecipe(
  pigmentId: string,
  card: FullRefCard,
  extWithPpg: boolean
): { recipe: RecipeWeights; coHumectantType: "PPG 725" | "Glycerol" } {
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
  let coHumectantType: "PPG 725" | "Glycerol" = "PPG 725";
  const r2 = (n: number) => Number(n.toFixed(2));

  // 1. Akzo Nobel expanded two-base
  const split = AKZO_LETDOWN_SPLITS[pigmentId];
  const strong = AKZO_STRONG_BASE_MAP[pigmentId];
  if (card.source.toLowerCase().includes("akzo") && split && strong) {
    const extItems = extWithPpg ? AKZO_EX1_WITH_PPG : AKZO_EXA_NO_PPG;
    const addItem = (name: string, val: number) => {
      const l = name.toLowerCase();
      if (l.includes("pigment")) out.pigment += val;
      else if (l.includes("asp 602")) out.kaolin += val;
      else if (l.includes("attagel")) out.bentoneWbs += val;
      else if (l.includes("ppg 725")) out.coHumectant += val;
      else if (l.includes("peg 400")) out.peg400 += val;
      else if (l.includes("defoamer")) out.defoamer += val;
      else if (l.includes("biocide")) out.biocide += val;
      else if (l.includes("surfactant") || l.includes("wetting")) out.deltaS5225 += val;
    };
    strong.items.forEach((i) => addItem(i.name, (i.pct * split.strongPct) / 100));
    extItems.forEach((i) => addItem(i.name, (i.pct * split.extPct) / 100));
    out.coHumectant += split.extraPpg;
    out.peg400 += split.extraPeg;
    out.biocide += split.extraAdd;
    (Object.keys(out) as (keyof RecipeWeights)[]).forEach((k) => {
      out[k] = r2(out[k]);
    });
    return { recipe: out, coHumectantType: "PPG 725" };
  }

  // 2. Delta, Lorama, or Valspar wt% (conv.) cards
  for (const line of card.lines) {
    const l = line.item.toLowerCase();
    const val = parseFloat(line.qty);
    if (!Number.isFinite(val) || l.startsWith("total") || l.includes("ext:hum") || l.includes("voc"))
      continue;
    if (l.includes("water") || l.includes("demi-water")) continue;

    if (l.startsWith("total solid")) continue;
    if (l.includes("non-volatile humectant + dispersant")) {
      out.peg400 += val - 4.0;
      out.deltaS5225 += 3.6;
      out.naoh25 += 0.54;
    } else if (l.includes("intermediate 23a")) {
      coHumectantType = "Glycerol";
      out.peg400 += (val * 33) / 100;
      out.coHumectant += (val * 61) / 100; // 53% Glycerol + 8% Urea
    } else if (l.includes("kaolin")) {
      out.kaolin += val;
    } else if (l.includes("talc") || l.includes("extender")) {
      out.talc += val;
    } else if (l.includes("bentone") || l.includes("anti-settling")) {
      out.bentoneWbs += val;
    } else if (l.includes("hec") || l.includes("natrosol")) {
      out.hec += val;
    } else if (l.includes("naoh")) {
      out.naoh25 += val;
    } else if (l.includes("defoamer") || l.includes("anti-foaming") || l.includes("11241")) {
      out.defoamer += val;
    } else if (l.includes("biocide") || l.includes("preservative")) {
      out.biocide += val;
    } else if (l.includes("glycerol") || l.includes("tripropylene") || l.includes("ppg")) {
      if (l.includes("glycerol")) coHumectantType = "Glycerol";
      out.coHumectant += val;
    } else if (
      l.includes("peg") ||
      l.includes("polyethylene") ||
      l.includes("monoethylene") ||
      l.includes("mpg") ||
      l.includes("propylene glycol")
    ) {
      out.peg400 += val;
    } else if (
      l.includes("delta-s") ||
      l.includes("11223") ||
      l.includes("surfactant") ||
      l.includes("dispersant") ||
      l.includes("pluronic") ||
      l.includes("tergitol") ||
      l.includes("rhod") ||
      l.includes("soprophor") ||
      l.includes("lecithin") ||
      l.includes("sma") ||
      l.includes("tamol") ||
      l.includes("atlas")
    ) {
      out.deltaS5225 += val;
    } else if (
      l.includes("pigment") ||
      l.includes("oxide") ||
      l.includes("tio") ||
      l.includes("violet") ||
      l.includes("red 48:2") ||
      l.includes("printex") ||
      l.includes("py ") ||
      l.includes("pr ") ||
      l.includes("pb ") ||
      l.includes("pg ")
    ) {
      out.pigment += val;
    }
  }

  (Object.keys(out) as (keyof RecipeWeights)[]).forEach((k) => {
    out[k] = r2(out[k]);
  });
  return { recipe: out, coHumectantType };
}
