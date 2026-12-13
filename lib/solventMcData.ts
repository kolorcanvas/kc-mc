export interface SolventThickener {
  name: string;
  supplier: string;
  chemistry: string;
  bestMedium: string;
  aqueousWarning: string;
  dosage: string;
  targetPigments: string;
  pdfRef: string;
}

export interface SolventSurfactant {
  product: string;
  supplier: string;
  chemistryAndActive: string;
  paintSystemFit: string;
  dosage: string;
  keyRole: string;
  pdfRef?: string;
}

export interface SolventFormulaTable {
  id: string;
  title: string;
  pdfFile: string;
  subtitle: string;
  pigments: string[];
  colorIndices: string[];
  rows: { ingredient: string; values: string[] }[];
  notes: string;
}

export const SOLVENT_THICKENERS: SolventThickener[] = [
  {
    name: "AEROSIL® 200",
    supplier: "Evonik (Degussa)",
    chemistry: "Hydrophilic Fumed Silica (SiO₂, BET ~200 m²/g, pH 3.7–4.5)",
    bestMedium: "Non-polar solvents, White Spirit, Long-oil Alkyds (70–72% solid), Mineral/Paraffin Oils",
    aqueousWarning:
      "NOT effective for aqueous solutions (water H-bonds break its 3D silica network). Use only in non-polar solvent systems.",
    dosage: "0.30–0.50 wt% in alkyd MC oxides · 2–3% in paraffin/silicone oils",
    targetPigments: "Heavy inorganics only: PW6 (TiO₂), PY42 (Yellow Oxide), PR101 (Red Oxide). 0% in organics/carbon black.",
    pdfRef: "/PDFs/solvent based/Solvent Base MC.pdf",
  },
  {
    name: "AEROSIL® R 805",
    supplier: "Evonik",
    chemistry: "Hydrophobic Fumed Silica treated with Organosilane (BET 125–175 m²/g, Carbon 4.5–6.5%, pH 3.5–5.5)",
    bestMedium: "Polar liquids — ESPECIALLY PEG 400 (clear 60,000 mPa·s gel at 5%), polar solventborne coatings, automotive clears & epoxies",
    aqueousWarning:
      "TDS Suitability: Waterborne = NOT suitable · Solventborne / Radiation / 1K & 2K = Suitable.",
    dosage: "1.0–2.0 wt% in coatings · 2–5 wt% in pure PEG 400 mixtures (Fig. 3)",
    targetPigments: "Transparent/clear coats, polar glycol/ester bases, epoxy & PEG 400 rheology control.",
    pdfRef: "/PDFs/solvent based/AEROSIL_R_805_TDS_EN_EN_TDS_PV_52043849_en_GB_WORLD (1).pdf",
  },
  {
    name: "AEROSIL® R 202 / R 974",
    supplier: "Evonik",
    chemistry: "Hydrophobic Fumed Silica (Polydimethylsiloxane / DDS treated)",
    bestMedium: "Polar synthetic oils, vegetable/triglyceride oils, alkyl benzoates & polar resins",
    aqueousWarning:
      "Hydrophobic — resists water wetting; built for non-aqueous polar resin & oil vehicles.",
    dosage: "3.0–6.0 wt% in polar synthetic/vegetable oils",
    targetPigments: "Alternative hydrophobic fumed silica for polar alkyd / ester mediums when R 805 is unavailable.",
    pdfRef: "/PDFs/solvent based/Aerosil_Sipernat (1).pdf",
  },
  {
    name: "BENTONE® 27",
    supplier: "Elementis",
    chemistry: "Organoclay (Stearalkonium / organically modified hectorite for medium-to-high polarity solvents)",
    bestMedium: "Aromatic/oxygenated solvents (Solvesso 100 + MPA / Aldehyde resin Laropal A81) AND PEG 300 / ADD-6245 universal concentrates",
    aqueousWarning:
      "Organophilic clay (cannot substitute Bentone WBS directly in high-water waterborne bases; requires polar activator/shearing in solvent or glycol).",
    dosage: "1.0 wt% in Solvesso/MPA industrial MC · 0.30–0.40 wt% in ADD-6245 universal pastes",
    targetPigments: "Anti-settling for heavy inorganics & blacks: PW6, PY42, PR101, Lamp Black 101.",
    pdfRef: "/PDFs/solvent based/industrial-solvent-MC.pdf",
  },
  {
    name: "Bentone® WBS (Water-Based Contrast)",
    supplier: "Elementis",
    chemistry: "Beneficiated hydrophilic smectite clay (100% active)",
    bestMedium: "Water-based Zero-VOC POS machine colorants (hydrate in DM water or 8% pre-gel)",
    aqueousWarning:
      "Water-swelling clay — NOT for pure white-spirit or Solvesso 100 solvent-based MCs (use Bentone 27 or Aerosil 200/R 805 in solvent MCs).",
    dosage: "0.2–1.0 wt% in water-based POS colorants",
    targetPigments: "All aqueous POS colorants; replace with Bentone 27 / Aerosil in solvent systems.",
    pdfRef: "/PDFs/Raw Materials/BENTONE_WBS.pdf",
  },
];

export const SOLVENT_SURFACTANTS: SolventSurfactant[] = [
  {
    product: "DELTA-DC® 4207",
    supplier: "Delta Specialties",
    chemistryAndActive: "Solventborne wetting & dispersing additive for long-oil alkyd colorants",
    paintSystemFit: "Solvent-Based Architectural Coatings (Long-oil alkyd 72% solid + White Spirit)",
    dosage: "0.72–2.70 wt% of batch (1.2% on TiO₂, 4.5% on PR101, ~5.5–7% on organics)",
    keyRole: "Primary dispersant in Formulations 4 architectural alkyd colorants alongside Aerosil 200.",
    pdfRef: "/PDFs/solvent based/Solvent Base MC.pdf",
  },
  {
    product: "DELTA-DC® 4002",
    supplier: "Delta Specialties",
    chemistryAndActive: "Solventborne polymeric wetting & dispersing additive",
    paintSystemFit: "Solvent-Based Architectural Coatings (Long-oil alkyd 70% solid + White Spirit + Exkin 2)",
    dosage: "1.1–4.0 wt% of batch (1.8% on TiO₂, ~6% on PR101/PY42, 12–25% on organics/PBk7)",
    keyRole: "Enables pumpable long-oil alkyd TinTer pastes in Formulations 5 with Aerosil 200.",
    pdfRef: "/PDFs/solvent based/Solvent Base MC-2.pdf",
  },
  {
    product: "DELTA-DC® 3011 (60%) & DELTA-DC® 3046 (40%)",
    supplier: "Delta Specialties",
    chemistryAndActive: "High-molecular-weight industrial polymeric dispersants (60% / 40% active)",
    paintSystemFit: "Industrial Solvent-Based Coatings (Laropal A81 Aldehyde Resin + MPA + Solvesso 100)",
    dosage: "2.2–12.1% (DC 3011) · 3.4–16.6% (DC 3046) by batch weight",
    keyRole: "Resin-compatible grinding of industrial pigments (PW6, PR170, PR122, PO36, PY175, PB15:2, PBk7).",
    pdfRef: "/PDFs/solvent based/industrial-solvent-MC.pdf",
  },
  {
    product: "DELTA-S® 5745 (Synergist)",
    supplier: "Delta Specialties",
    chemistryAndActive: "Pigment synergist co-dispersant",
    paintSystemFit: "Industrial Solvent-Based MCs (Aldehyde / MPA / Solvesso 100)",
    dosage: "0.50 wt% fixed addition (specifically for PBk7, PBk6, PB15:2)",
    keyRole: "Anchors polymeric dispersants onto non-polar Carbon Black and Phthalo Blue surfaces to drop paste viscosity.",
    pdfRef: "/PDFs/solvent based/Solvent based MC.pdf",
  },
  {
    product: "ADD-6245 (Similar to DELTA-S 5225)",
    supplier: "ADD Additives BV",
    chemistryAndActive: "Fatty acid-based polymer (100% active, VOC-free, APEO-free)",
    paintSystemFit: "Universal VOC-Free Colorants compatible with BOTH Waterborne AND Alkyd Solvent Paints (pH 8.0–8.5 w/ NaOH)",
    dosage: "5.0–10.0% on inorganics · 10.0–20.0% on organics · 0.5–1.5% post-add in base paint",
    keyRole:
      "Makes polar universal pastes mix cleanly into non-polar solvent alkyds with zero rub-out color shift.",
    pdfRef: "/PDFs/solvent based/low-voc-add-6245.pdf",
  },
  {
    product: "Soya Lecithin / Dry Lecithin (e.g. Yelkin® TS)",
    supplier: "ADM / Food-Industrial Lecithin Suppliers",
    chemistryAndActive: "Natural zwitterionic phospholipid co-surfactant (oil- & water-bridging)",
    paintSystemFit: "Universal POS Colorants going into Solventborne Long/Medium-Oil Alkyds",
    dosage: "1.0–6.0 wt% of colorant (Akzo Ex. 4/8: 1.0–6.06% · Valspar: 1.9–5.7% · Lorama)",
    keyRole:
      "Standard universal bridge in patents: prevents pigment flocculation, flooding & rub-out failure when water/PEG colorants hit alkyd enamel.",
    pdfRef: "/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf",
  },
  {
    product: "DELTA-DC® 4071",
    supplier: "Delta Specialties",
    chemistryAndActive: "Alkylol ammonium salt of a high-MW acidic polymer",
    paintSystemFit: "Alkyd & Latex Anti-Flood / Anti-Float Dispersant",
    dosage: "Inorganic: 0.5–2.0% · Organic: 2.5–5.0% (as supplied)",
    keyRole: "Stops floating, flooding & hard settling in alkyds while boosting latex color acceptance.",
  },
  {
    product: "Bermodol® SPS 2525 / 2532 / 2543 & Rhodasurf® BC-630",
    supplier: "Nouryon / Syensqo",
    chemistryAndActive: "Fatty acid amide ethoxylates & Tridecyl alcohol ethoxylates (APEO-free non-ionics)",
    paintSystemFit: "Universal Water + Alkyd Solvent Paint Compatibility",
    dosage: "1.5–7.5 wt% paired with anionic wetter/dispersant",
    keyRole:
      "Proven in Akzo Nobel & Valspar patents to stabilize colorants across solvent alkyd and water latex bases.",
    pdfRef: "/PDFs/US20150291821A1 (1).pdf",
  },
];

export const SOLVENT_FORMULA_TABLES: SolventFormulaTable[] = [
  {
    id: "form4",
    title: "Formulations 4 — Architectural Alkyd Solvent MC (DELTA-DC® 4207 + Aerosil 200)",
    pdfFile: "/PDFs/solvent based/Solvent Base MC.pdf",
    subtitle: "Long-oil alkyd (72% solid) + White Spirit · 7 Architectural POS Colorants (wt%)",
    pigments: [
      "Titanium Dioxide",
      "Carbon Black",
      "Iron Oxide Yellow",
      "Iron Oxide Red",
      "Phthalo Blue",
      "Phthalo Green",
      "Organic Red",
    ],
    colorIndices: ["PW 6", "PBk 7", "PY 42", "PR 101", "PB 15", "PG 7", "PR 112"],
    rows: [
      { ingredient: "Pigment", values: ["60.00", "28.00", "50.00", "60.00", "28.00", "25.00", "30.00"] },
      { ingredient: "DELTA-DC® 4207", values: ["0.72", "1.98", "1.80", "2.70", "1.53", "1.62", "1.62"] },
      { ingredient: "Anti-skinning agent", values: ["0.50", "0.50", "0.50", "0.50", "0.50", "0.50", "0.50"] },
      { ingredient: "Aerosil® 200 (Degussa)", values: ["0.30", "—", "0.40", "0.50", "—", "—", "—"] },
      { ingredient: "Long-oil alkyd (72% solid)", values: ["25.00", "45.00", "35.00", "30.00", "45.00", "45.00", "30.00"] },
      { ingredient: "White spirit", values: ["13.48", "24.52", "12.30", "6.30", "24.97", "27.88", "37.88"] },
      { ingredient: "Total weight", values: ["100.00", "100.00", "100.00", "100.00", "100.00", "100.00", "100.00"] },
    ],
    notes: "Notice Aerosil 200 (0.3–0.5%) is used ONLY in the heavy inorganic oxides/TiO₂ (PW6, PY42, PR101).",
  },
  {
    id: "form5",
    title: "Formulations 5 — Architectural Alkyd Solvent MC (DELTA-DC® 4002 + Aerosil 200)",
    pdfFile: "/PDFs/solvent based/Solvent Base MC-2.pdf",
    subtitle: "Long-oil alkyd (70% solid) + White Spirit + Exkin 2 · 7 Architectural Colorants (wt%)",
    pigments: ["TiO₂ White", "Carbon Black", "Yellow Oxide", "Barium Lithol", "Red Oxide", "Phthalo Blue", "Phthalo Green"],
    colorIndices: ["PW 6", "PBk 7", "PY 42", "PR 49:1", "PR 101", "PB 15", "PG 7"],
    rows: [
      { ingredient: "Pigment", values: ["60.0", "16.0", "50.0", "20.0", "60.0", "23.0", "18.5"] },
      { ingredient: "DELTA-DC® 4002", values: ["1.1", "4.0", "2.8", "3.1", "3.7", "2.9", "2.8"] },
      { ingredient: "Exkin 2 (anti-skinning)", values: ["0.4", "0.4", "0.4", "0.4", "0.4", "0.4", "0.4"] },
      { ingredient: "Aerosil® 200", values: ["0.3", "—", "0.3", "—", "0.3", "—", "—"] },
      { ingredient: "Long-oil alkyd (70% solid)", values: ["26.1", "33.8", "35.4", "30.0", "30.1", "47.8", "28.3"] },
      { ingredient: "White spirit", values: ["12.1", "45.8", "11.1", "46.5", "5.5", "25.9", "50.0"] },
      { ingredient: "Total weight", values: ["100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0"] },
    ],
    notes: "Again, Aerosil 200 (0.3%) appears strictly on PW6, PY42, and PR101; Exkin 2 (0.4%) stops skinning in cans.",
  },
  {
    id: "form1",
    title: "Formulations 1 — Industrial Solvent MC (DELTA-DC® 3011 + Bentone 27 + DELTA-S 5745)",
    pdfFile: "/PDFs/solvent based/industrial-solvent-MC.pdf",
    subtitle: "Aldehyde resin (Laropal A81 60% in Solvesso 100) + MPA + Solvesso 100 · 10 Industrial Colorants (wt%)",
    pigments: [
      "Kronos 2310",
      "Color Black FW 200",
      "Special Black 100",
      "Bayferrox Yellow 3920",
      "Hostaperm Yellow H6G",
      "Novoperm Orange HL70",
      "Bayferrox Red 130M",
      "Novoperm Red F3RK 70",
      "Hostaperm Rosa E",
      "Heliogen Blue L7072D",
    ],
    colorIndices: ["PW 6", "PBk 7", "PBk 6", "PY 42", "PY 175", "PO 36", "PR 101", "PR 170", "PR 122", "PB 15:2"],
    rows: [
      { ingredient: "Pigment", values: ["62.9", "11.6", "33.2", "52.9", "28.5", "35.6", "57.8", "31.5", "18.8", "21.2"] },
      { ingredient: "DELTA-DC® 3011 (60% active)", values: ["2.2", "5.9", "12.1", "3.1", "9.3", "11.9", "2.9", "5.9", "6.4", "7.1"] },
      { ingredient: "DELTA-S® 5745 (Synergist)", values: ["—", "0.5", "0.5", "—", "—", "—", "—", "—", "—", "0.5"] },
      { ingredient: "Bentone 27", values: ["1.0", "—", "—", "1.0", "—", "—", "1.0", "—", "—", "—"] },
      { ingredient: "Aldehyde resin (60% in Solvesso 100)", values: ["22.6", "48.3", "36.4", "26.2", "34.7", "34.4", "25.5", "36.8", "41.2", "41.7"] },
      { ingredient: "Methoxypropylacetate (MPA)", values: ["5.6", "16.9", "8.9", "8.5", "13.8", "9.0", "6.5", "12.9", "16.8", "14.9"] },
      { ingredient: "Solvesso 100", values: ["5.7", "16.8", "8.9", "8.4", "13.7", "9.0", "6.4", "12.9", "16.7", "14.8"] },
      { ingredient: "Total weight", values: ["100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0"] },
    ],
    notes: "Bentone 27 (1.0%) stops hard settling in PW6, PY42, PR101; DELTA-S 5745 (0.5%) aids PBk7, PBk6, PB15:2.",
  },
  {
    id: "form2",
    title: "Formulations 2 — Industrial Solvent MC (DELTA-DC® 3046 + Bentone 27 + DELTA-S 5745)",
    pdfFile: "/PDFs/solvent based/Solvent based MC.pdf",
    subtitle: "Aldehyde resin (Laropal A81 60% in Solvesso 100) + MPA + Solvesso 100 · High-Load (wt%)",
    pigments: [
      "Kronos 2310",
      "Color Black FW 200",
      "Special Black 100",
      "Bayferrox Yellow 3920",
      "Hostaperm Yellow H6G",
      "Novoperm Orange HL70",
      "Bayferrox Red 130M",
      "Novoperm Red F3RK 70",
      "Hostaperm Rosa E",
      "Heliogen Blue L7072D",
    ],
    colorIndices: ["PW 6", "PBk 7", "PBk 6", "PY 42", "PY 175", "PO 36", "PR 101", "PR 170", "PR 122", "PB 15:2"],
    rows: [
      { ingredient: "Pigment", values: ["69.0", "14.0", "29.0", "55.0", "31.0", "33.5", "67.0", "38.5", "22.0", "22.0"] },
      { ingredient: "DELTA-DC® 3046 (40% active)", values: ["3.4", "11.8", "12.9", "4.2", "15.4", "16.6", "4.8", "10.2", "8.9", "12.4"] },
      { ingredient: "DELTA-S® 5745 (Synergist)", values: ["—", "0.5", "0.5", "—", "—", "—", "—", "—", "—", "0.5"] },
      { ingredient: "Bentone 27", values: ["1.0", "—", "—", "1.0", "—", "—", "1.0", "—", "—", "—"] },
      { ingredient: "Aldehyde resin (60% in Solvesso 100)", values: ["17.0", "33.9", "31.5", "20.6", "25.4", "24.5", "18.0", "24.5", "28.5", "24.5"] },
      { ingredient: "Methoxypropylacetate (MPA)", values: ["4.8", "19.9", "13.1", "9.6", "14.1", "12.7", "4.6", "13.4", "20.3", "20.3"] },
      { ingredient: "Solvesso 100", values: ["4.8", "19.9", "13.0", "9.6", "14.1", "12.7", "4.6", "13.4", "20.3", "20.3"] },
      { ingredient: "Total weight", values: ["100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0"] },
    ],
    notes: "Higher pigment loading (e.g. PW6 69%, PR101 67%, PR122 22%) using DELTA-DC 3046 (40% active) + Bentone 27 (1.0%).",
  },
  {
    id: "add6245",
    title: "ADD-6245 — VOC/APE-Free Universal Colorants (Water + Alkyd Paints, w/ Bentone 27)",
    pdfFile: "/PDFs/solvent based/low-voc-add-6245.pdf",
    subtitle: "PEG 300 + ADD-6245 (NaOH to pH 8.0–8.5) + ASP 170 / Bentone 27 · 13 Universal Pastes (wt%)",
    pigments: [
      "Irgazin Yellow 2RLT",
      "Irgazin Orange 2037",
      "Irgazin Red 2030",
      "Cromophtal Violet GT",
      "Cinquasia Red RT 101 D",
      "Irgalite Blue PG",
      "Kronos 2310 (PW6)",
      "Bayferrox Yellow 3910",
      "Bayferrox Red 130M",
      "Irgazin Yellow 2094",
      "Lamp Black 101",
      "Special Black 100",
      "Irgalite Yellow GO",
    ],
    colorIndices: [
      "PY",
      "PO",
      "PR",
      "PV",
      "PR",
      "PB",
      "PW 6",
      "PY 42",
      "PR 101",
      "PY",
      "PBk 7",
      "PBk 7",
      "PY",
    ],
    rows: [
      {
        ingredient: "Pigment",
        values: ["38.0", "33.0", "30.0", "10.0", "15.0", "39.0", "60.0", "54.0", "63.0", "60.0", "30.0", "30.0", "40.0"],
      },
      {
        ingredient: "ADD-6245 (Fatty acid polymer)",
        values: ["6.2", "9.5", "9.8", "10.0", "10.0", "10.0", "6.5", "5.0", "5.5", "6.0", "7.5", "8.0", "6.5"],
      },
      {
        ingredient: "NaOH (25% in H₂O → pH 8.0–8.5)",
        values: ["1.0", "1.4", "1.2", "2.0", "1.5", "1.5", "1.0", "0.8", "0.8", "0.8", "1.1", "1.2", "1.0"],
      },
      {
        ingredient: "PEG 300",
        values: ["12.0", "10.0", "12.0", "10.0", "10.0", "10.0", "12.0", "12.0", "12.0", "12.0", "10.0", "10.0", "10.0"],
      },
      {
        ingredient: "ASP 170 (Kaolin Extender)",
        values: ["—", "—", "—", "15.0", "8.0", "—", "—", "—", "—", "—", "—", "—", "—"],
      },
      {
        ingredient: "Bentone 27 (Anti-settling)",
        values: ["—", "—", "—", "—", "—", "—", "0.3", "0.3", "0.4", "—", "0.4", "—", "—"],
      },
      {
        ingredient: "ADD-2524 (Defoamer)",
        values: ["0.3", "0.15", "0.3", "0.3", "0.3", "0.3", "0.3", "0.3", "0.3", "0.15", "0.3", "0.15", "0.3"],
      },
      {
        ingredient: "Mergal V684K (Biocide)",
        values: ["0.1", "0.1", "0.1", "0.1", "0.1", "0.1", "0.1", "0.1", "0.1", "0.1", "0.1", "0.1", "0.1"],
      },
      {
        ingredient: "Demi-Water",
        values: ["42.4", "45.85", "46.6", "52.6", "55.1", "39.1", "19.8", "27.5", "17.9", "20.95", "50.6", "50.55", "42.1"],
      },
      {
        ingredient: "Total",
        values: ["100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0", "100.0"],
      },
    ],
    notes:
      "Demonstrates ADD-6245 (alkyd-compatible fatty acid polymer, 5–10% inorg / 10–20% org) + Bentone 27 (0.3–0.4%) on PW6, PY42, PR101, Lamp Black 101 + ASP 170 on Violet/Red.",
  },
];
