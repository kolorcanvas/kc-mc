export function getPdfUrl(docRef: string, source: string): string | null {
  const s = `${source} ${docRef}`.toLowerCase();
  if (s.includes("formulation 7")) return encodeURI("/PDFs/delta/Formulation 7.pdf");
  if (s.includes("formulation 6")) return encodeURI("/PDFs/delta/Formulation 6.pdf");
  if (s.includes("universal colorants with delta-s 5225") || s.includes("delta universal"))
    return encodeURI("/PDFs/delta/Universal colorants with DELTA-S 5225.pdf");
  if (s.includes("colorants universal.pptx") || s.includes("delta pptx"))
    return encodeURI("/PDFs/delta/Colorants Universal.pptx.pdf");
  if (s.includes("delta-s 5225 tds")) return encodeURI("/PDFs/delta/DELTA-S 5225 tds_eng.pdf");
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
  if (s.includes("bentone")) return encodeURI("/PDFs/Raw Materials/BENTONE_WBS.pdf");
  if (s.includes("2 micron")) return encodeURI("/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2 MICRON.PDF");
  if (s.includes("2050")) return encodeURI("/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2050 N.PDF");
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

export const AKZO_LETDOWN_SPLITS: Record<
  string,
  { strongPct: number; extPct: number; extraWater: number; extraPpg: number; extraPeg: number; extraAdd: number }
> = {
  PR101: { strongPct: 63.97, extPct: 32.2, extraWater: 2.313, extraPpg: 1.1, extraPeg: 0.4, extraAdd: 0.017 },
  PY74: { strongPct: 51.8, extPct: 29.2, extraWater: 10.0, extraPpg: 6.72, extraPeg: 2.24, extraAdd: 0.074 },
  PR122: { strongPct: 30.1, extPct: 51.6, extraWater: 12.8, extraPpg: 4.81, extraPeg: 1.6, extraAdd: 0.091 },
  PBk7: { strongPct: 25.574, extPct: 66.782, extraWater: 2.3, extraPpg: 3.98, extraPeg: 1.327, extraAdd: 0.037 },
};
