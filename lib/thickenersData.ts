export type ThickenerMedium = "WATER" | "SOLVENT" | "BOTH";

export interface ThickenerEntry {
  id: string;
  name: string;
  supplier: string;
  medium: ThickenerMedium;
  mediumBadge: string;
  chemistryAndSpecs: string;
  dosageInMc: string;
  whereUsedInProject: string;
  pigmentTarget: string;
  incorporationAndTips: string;
  warningOrLimit: string;
  pdfLinks: { label: string; path: string }[];
}

export interface ThickenerDecisionRow {
  colorantSystem: string;
  pigmentType: string;
  recommendedThickener: string;
  dosage: string;
  doNotUse: string;
  reference: string;
}

export const WATER_BASED_THICKENERS: ThickenerEntry[] = [
  {
    id: "hec-natrosol",
    name: "HEC (Hydroxyethyl Cellulose · e.g. Natrosol™ 250 HBR)",
    supplier: "Ashland / Generic Cellulosic",
    medium: "WATER",
    mediumBadge: "WATER-BASED ONLY",
    chemistryAndSpecs: "Non-ionic water-soluble cellulosic polymer thickener",
    dosageInMc: "0.15–0.20 wt% typical · 0.50 wt% HARD MAX",
    whereUsedInProject:
      "Universal colorants with DELTA-S 5225.pdf (0.20% in PB15:3, PG7, PY74, PBk7) · Colorants Universal PPTX (P5: 0.20%, P8: 0.15%)",
    pigmentTarget:
      "Organic & Carbon Black water-based colorants (where clay/extender alone gives too low KU viscosity)",
    incorporationAndTips:
      "Pre-hydrate under agitation in DM water before adding pigment/talc; adjust pH carefully (alkaline pH accelerates HEC hydration).",
    warningOrLimit:
      "Cannot be used for solventborne alkyd paints (Akzo Nobel warns organic thickeners clash in alkyd bases & raise high-shear viscosity). Keep ≤ 0.5% max.",
    pdfLinks: [
      {
        label: "Delta Universal Sheet",
        path: "/PDFs/delta/Universal colorants with DELTA-S 5225.pdf",
      },
      {
        label: "Delta PPTX (P5/P8)",
        path: "/PDFs/delta/Colorants Universal.pptx.pdf",
      },
    ],
  },
  {
    id: "bentone-wbs",
    name: "BENTONE® WBS",
    supplier: "Elementis Specialties",
    medium: "WATER",
    mediumBadge: "WATER-BASED (UNIVERSAL-SAFE)",
    chemistryAndSpecs:
      "Beneficiated smectite clay · 100% active · SG ~2.5 · 98% < 53 µm (must mill < 10 µm)",
    dosageInMc: "0.2–1.0 wt% in colorants · 2.5 wt% in Master Extender Base",
    whereUsedInProject:
      "BENTONE_WBS.pdf · Universal colorants with DELTA-S 5225.pdf (1.0% in PR101/PY42) · Colorants Universal PPTX (P6: 0.2%)",
    pigmentTarget:
      "Heavy iron oxides (PR101, PY42), TiO₂ (PW6), & Universal waterborne colorants without alkyd clash",
    incorporationAndTips:
      "Make an 8% pre-gel in plain DM water (10 min HSD) OR shear powder into water first before surfactants/glycols. Wet with 5–10% DELTA-S 5225 on clay weight.",
    warningOrLimit:
      "Must be fully hydrated in water first and milled below < 7–10 µm (raw powder has particles up to 53 µm).",
    pdfLinks: [
      {
        label: "BENTONE WBS Leaflet",
        path: "/PDFs/Raw Materials/BENTONE_WBS.pdf",
      },
      {
        label: "Delta Universal Sheet",
        path: "/PDFs/delta/Universal colorants with DELTA-S 5225.pdf",
      },
    ],
  },
  {
    id: "attagel-50-water",
    name: "ATTAGEL® 50 (Attapulgite Clay)",
    supplier: "BASF",
    medium: "BOTH",
    mediumBadge: "BOTH WATER & ORGANIC/SOLVENT",
    chemistryAndSpecs:
      "Hydrated magnesium aluminum silicate · SG 2.4 · pH 9.8 (DI water) · Dry avg 9 µm · Free moisture 14%",
    dosageInMc: "6.73 wt% in Akzo Extender Base → ~2.17–2.29 wt% in final POS colorants",
    whereUsedInProject:
      "Akzo Nobel US20150291821A1 (Ex. 1–9) · Delta Universal Tips (Tip 1: Bentone WBS, Attagel 50, Falgel 60) · Attagel 50 TDS",
    pigmentTarget:
      "Universal & water-based POS Extender Bases (with ASP 602 / Talc), heavy oxides, & surfactant-dispersed organic systems",
    incorporationAndTips:
      "Forms colloidal thixotropic gels in ionic AND non-ionic aqueous solutions (shear in water at 500–1000 rpm). In organic liquids, disperse with an appropriate surfactant.",
    warningOrLimit:
      "Count Attagel + Talc/Kaolin together in Total Clay + Extender (minimum ≥ 2 wt% when Pigment < 51%; watch Total Solids 20–40 wt%).",
    pdfLinks: [
      {
        label: "Attagel 50 TDS",
        path: "/PDFs/Raw Materials/thickners/Attagel+50_TDS_30329508_EN.pdf",
      },
      {
        label: "Akzo US20150291821A1",
        path: "/PDFs/US20150291821A1 (1).pdf",
      },
    ],
  },
  {
    id: "optigel-bentone-ew",
    name: "OPTIGEL® SH / Optigel Types & BENTONE® EW",
    supplier: "BYK / Elementis",
    medium: "WATER",
    mediumBadge: "WATER-BASED CLAY",
    chemistryAndSpecs:
      "Hydrophilic bentonite / activated smectite & phyllosilicate mineral clays",
    dosageInMc: "1.0 wt% (Optigel SH in Formulations 3) · 0.5–3.0 wt% (Bentone EW)",
    whereUsedInProject:
      "Industrial coatings MC- water based.pdf (Formulations 3: 1.0% Optigel SH) · Akzo US20150291821 (¶0042) · Lorama WO2012034208A1 (p. 11 Bentone EW)",
    pigmentTarget:
      "Resin-free waterborne industrial & universal colorants (PBk7, PY42, PY83, PR170, PR122)",
    incorporationAndTips:
      "Form shear-thinning mineral networks in water without plasticizing paint film or softening blocking resistance.",
    warningOrLimit:
      "Hydrate thoroughly in water under high shear; check finished KU after 24 h (clay gels continue building body overnight).",
    pdfLinks: [
      {
        label: "Industrial Water MC #3",
        path: "/PDFs/solvent based/Industrial coatings MC- water based.pdf",
      },
      {
        label: "Lorama WO2012034208A1",
        path: "/PDFs/WO2012034208A1 (1) (1).pdf",
      },
    ],
  },
  {
    id: "laponite-falgel",
    name: "LAPONITE® RD / RDS & Falgel 60 / Geltone",
    supplier: "BYK / Specialty Clay Suppliers",
    medium: "WATER",
    mediumBadge: "WATER-BASED SYNTHETIC / MINERAL",
    chemistryAndSpecs:
      "Laponite: Synthetic layered hectorite (sub-micron, clear gel) · Falgel 60 / Geltone: Anti-settling clay",
    dosageInMc: "0.2–2.0 wt% in waterborne/universal pastes",
    whereUsedInProject:
      "Akzo Nobel US20150291821A1 (¶0042 names Laponite RD / RDS) · Universal colorants with DELTA-S 5225.pdf (Tip 1 & Step 5.2)",
    pigmentTarget:
      "Clear or pastel-sensitive aqueous colorants where minimal turbidity/yellowing is required",
    incorporationAndTips:
      "Laponite RDS contains a peptizer for rapid cold-water dispersion at higher solids without premature gelling.",
    warningOrLimit:
      "Avoid high electrolyte shock before Laponite hydrates completely in DM water.",
    pdfLinks: [
      {
        label: "Akzo US20150291821A1",
        path: "/PDFs/US20150291821A1 (1).pdf",
      },
      {
        label: "Delta Universal Sheet",
        path: "/PDFs/delta/Universal colorants with DELTA-S 5225.pdf",
      },
    ],
  },
];

export const SOLVENT_BASED_THICKENERS: ThickenerEntry[] = [
  {
    id: "aerosil-200",
    name: "AEROSIL® 200",
    supplier: "Evonik (Degussa)",
    medium: "SOLVENT",
    mediumBadge: "PURELY SOLVENT-BASED",
    chemistryAndSpecs:
      "Hydrophilic Fumed Silica (SiO₂ > 99.8%, BET 175–225 m²/g, pH 3.7–4.5)",
    dosageInMc: "0.30–0.50 wt% in alkyd MC oxides · 2–3 wt% in mineral/silicone oils",
    whereUsedInProject:
      "Solvent Base MC.pdf (Formulations 4: 0.3–0.5%) · Solvent Base MC-2.pdf (Formulations 5: 0.3%) · Aerosil_Sipernat (1).pdf (p. 3–4)",
    pigmentTarget:
      "Solvent-based long-oil alkyd MCs (White Spirit): PW6 (0.3%), PY42 (0.3–0.4%), PR101 (0.3–0.5%). Keep 0% in organics.",
    incorporationAndTips:
      "Forms strong 3D H-bonded silica networks in non-polar solvents (White Spirit, mineral oil, non-polar resins). Shear well to disperse aggregates.",
    warningOrLimit:
      "EVONIK WARNING (Aerosil_Sipernat p. 4): 'AEROSIL® fumed silica is not an effective thickener for aqueous solutions.' Water breaks its 3D network.",
    pdfLinks: [
      {
        label: "Aerosil_Sipernat TI 1251",
        path: "/PDFs/Raw Materials/thickners/Aerosil_Sipernat (1).pdf",
      },
      {
        label: "Solvent Base MC #4",
        path: "/PDFs/solvent based/Solvent Base MC.pdf",
      },
    ],
  },
  {
    id: "aerosil-r805",
    name: "AEROSIL® R 805 (Recommended for PEG 400 & Polar Solvents)",
    supplier: "Evonik",
    medium: "SOLVENT",
    mediumBadge: "SOLVENT & POLAR PEG 400",
    chemistryAndSpecs:
      "Hydrophobic organosilane-treated fumed silica · BET 125–175 m²/g · Carbon 4.5–6.5% · pH 3.5–5.5 · Tamped density ~60 g/L",
    dosageInMc: "1.0–2.0 wt% in solventborne coatings · 2–5 wt% in pure PEG 400",
    whereUsedInProject:
      "AEROSIL_R_805_TDS...pdf (p. 1) · Aerosil_Sipernat (1).pdf (p. 4 Table 1 & Fig. 3: 5% in PEG 400 = ~60,000 mPa·s clear gel)",
    pigmentTarget:
      "Polar PEG 400 bases, transparent solventborne car OEM / industrial coats, and epoxy systems",
    incorporationAndTips:
      "Surface organosilane treatment gives high transparency and prevents H-bond collapse in polar glycols/esters where hydrophilic AEROSIL 200 fails.",
    warningOrLimit:
      "Official TDS Suitability Matrix (p. 1): Waterborne = NOT suitable · Solventborne / 1-pack / 2-pack / Radiation = Suitable.",
    pdfLinks: [
      {
        label: "AEROSIL R 805 TDS",
        path: "/PDFs/Raw Materials/thickners/AEROSIL_R_805_TDS_EN_EN_TDS_PV_52043849_en_GB_WORLD (1).pdf",
      },
      {
        label: "Aerosil_Sipernat TI 1251",
        path: "/PDFs/Raw Materials/thickners/Aerosil_Sipernat (1).pdf",
      },
    ],
  },
  {
    id: "aerosil-r202-r974",
    name: "AEROSIL® R 202 / AEROSIL® R 974 & Other R-Grades",
    supplier: "Evonik",
    medium: "SOLVENT",
    mediumBadge: "PURELY SOLVENT / OIL SYSTEMS",
    chemistryAndSpecs:
      "Hydrophobic fumed silicas (PDMS / DDS surface-treated) · R 202 / R 974 / R 812 / R 7200",
    dosageInMc: "3.0–6.0 wt% in polar synthetic oils, triglycerides & ester binders",
    whereUsedInProject:
      "Aerosil_Sipernat (1).pdf (p. 3–6) · AEROSIL_product_overview_EN_EN_244624.pdf (p. 8–9)",
    pigmentTarget:
      "Polar solvent resins, synthetic/vegetable oil vehicles, alkyl benzoates, & epoxy/silicone dispersions",
    incorporationAndTips:
      "Note Evonik rule (p. 6): More hydrophobic silicas take longer shear time to rebuild viscosity in non-polar oils, but stabilize polar oils effectively.",
    warningOrLimit:
      "Hydrophobic AEROSIL grades are water-repellent (R 812 S / R 202 even form 'Dry Water' powders) — do NOT use as standard aqueous paint thickeners.",
    pdfLinks: [
      {
        label: "AEROSIL Overview Catalog",
        path: "/PDFs/Raw Materials/thickners/AEROSIL_product_overview_EN_EN_244624.pdf",
      },
      {
        label: "Aerosil_Sipernat TI 1251",
        path: "/PDFs/Raw Materials/thickners/Aerosil_Sipernat (1).pdf",
      },
    ],
  },
  {
    id: "bentone-27",
    name: "BENTONE® 27",
    supplier: "Elementis Specialties",
    medium: "SOLVENT",
    mediumBadge: "SOLVENT & MEDIUM-HIGH POLARITY",
    chemistryAndSpecs:
      "Organically modified hectorite clay · Density 1.80 g/cm³ · Creamy white powder · Moisture ≤ 3%",
    dosageInMc:
      "1.0 wt% in Solvesso 100/MPA industrial MCs · 0.3–0.4 wt% in ADD-6245/PEG 300 oxides · 5–8% in pure oil greases",
    whereUsedInProject:
      "Bentone-27.pdf · industrial-solvent-MC.pdf (1.0%) · Solvent based MC.pdf (1.0%) · low-voc-add-6245.pdf (0.3–0.4%)",
    pigmentTarget:
      "Medium-to-high polarity solvents (MPA, Solvesso 100, esters, polyalkylene glycols): PW6, PY42, PR101, Lamp Black 101",
    incorporationAndTips:
      "Requires high shear + a polar activator (Bentone-27.pdf p. 2: Acetone 25–40%, Methanol/H₂O 7–20%, Ethanol/H₂O 12–28%, or Propylene Carbonate 8–25% on clay weight).",
    warningOrLimit:
      "Organophilic clay — NOT for pure white-spirit low-polarity systems without polar activator (use Bentone 34/38 or Aerosil 200 in pure white spirit).",
    pdfLinks: [
      {
        label: "BENTONE 27 TDS",
        path: "/PDFs/Raw Materials/thickners/Bentone-27.pdf",
      },
      {
        label: "Industrial Solvent MC #1",
        path: "/PDFs/solvent based/industrial-solvent-MC.pdf",
      },
    ],
  },
  {
    id: "attagel-50-solvent",
    name: "ATTAGEL® 50 (Dual Solvent / Organic Liquid Role)",
    supplier: "BASF",
    medium: "BOTH",
    mediumBadge: "BOTH WATER & ORGANIC/SOLVENT",
    chemistryAndSpecs:
      "Inert powdered attapulgite (SG 2.4, avg 9 µm) — forms gel mechanically via needle-like crystal interlocking",
    dosageInMc: "0.5–3.0 wt% in organic liquid vehicles (dispersed with surfactant)",
    whereUsedInProject: "Attagel+50_TDS_30329508_EN.pdf (p. 1 Applications note)",
    pigmentTarget:
      "Both aqueous AND organic solvent/surfactant liquid systems requiring sag & syneresis control",
    incorporationAndTips:
      "Per BASF TDS p. 1: 'In most organic liquid systems, Attagel 50 can impart thickening and suspension when dispersed with an appropriate surfactant.'",
    warningOrLimit:
      "Requires mechanical shear + surfactant wetting in organic liquids to separate needle bundles properly.",
    pdfLinks: [
      {
        label: "Attagel 50 TDS",
        path: "/PDFs/Raw Materials/thickners/Attagel+50_TDS_30329508_EN.pdf",
      },
    ],
  },
];

export const THICKENER_DECISION_MATRIX: ThickenerDecisionRow[] = [
  {
    colorantSystem: "Water-Based POS Colorant (Water Paints Only)",
    pigmentType: "Hard Organics / Carbon Black (PB15:3, PG7, PR122, PBk7)",
    recommendedThickener: "Bentone® WBS (0.2–0.5%) + optional HEC ≤ 0.2% (max 0.5%)",
    dosage: "0.2–0.5% WBS + 0–0.2% HEC",
    doNotUse: "AEROSIL 200 / R 805 (fails in water) · Bentone 27 (needs solvent activator)",
    reference: "Delta Universal Sheet + Formulator Studio",
  },
  {
    colorantSystem: "Water-Based / Universal POS Colorant (Water + Alkyd)",
    pigmentType: "Heavy Inorganic Oxides (PR101, PY42, PW6)",
    recommendedThickener: "Bentone® WBS (0.5–1.0%) OR Attagel® 50 / Optigel® SH (1–2.3%)",
    dosage: "0.5–1.0% WBS (0% HEC!)",
    doNotUse: "HEC / Cellulosics (clash with alkyd bases) · AEROSIL 200",
    reference: "Akzo Nobel US20150291821 + BENTONE WBS TDS",
  },
  {
    colorantSystem: "Water-Based Industrial Resin-Free MC",
    pigmentType: "PBk7, PY42, PY83, PR170, PR122",
    recommendedThickener: "Optigel® SH (or Bentone® EW / Laponite® RDS)",
    dosage: "1.0 wt%",
    doNotUse: "AEROSIL fumed silica",
    reference: "Industrial coatings MC- water based.pdf (Form. 3)",
  },
  {
    colorantSystem: "Long-Oil Alkyd + White Spirit MC (Non-Polar Solvent)",
    pigmentType: "PW6, PY42, PR101 (0% in organics)",
    recommendedThickener: "AEROSIL® 200",
    dosage: "0.30–0.50 wt%",
    doNotUse: "HEC / Bentone WBS (water-only)",
    reference: "Solvent Base MC.pdf (#4) & Solvent Base MC-2.pdf (#5)",
  },
  {
    colorantSystem: "Aldehyde Resin + MPA + Solvesso 100 (Medium-High Polarity Solvent)",
    pigmentType: "PW6, PY42, PR101 (0% in organics/blacks)",
    recommendedThickener: "Bentone® 27 (+ Polar Activator)",
    dosage: "1.0 wt%",
    doNotUse: "Water-based HEC / Bentone WBS",
    reference: "industrial-solvent-MC.pdf (#1) & Solvent based MC.pdf (#2)",
  },
  {
    colorantSystem: "Pure PEG 400 Gel / Polar Epoxy / Solvent Clear",
    pigmentType: "Polar vehicle / transparent dispersions",
    recommendedThickener: "AEROSIL® R 805 (or Bentone® 27 in PAG)",
    dosage: "1.0–2.0% (coatings) · 2–5% (PEG 400)",
    doNotUse: "AEROSIL 200 (much weaker in PEG 400)",
    reference: "Aerosil_Sipernat (1).pdf p. 4 + AEROSIL R 805 TDS",
  },
];
