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

export interface ClayQuickCompareRow {
  thickener: string;
  chemistry: string;
  hydrationMedium: string;
  universalCompatible: string;
  typicalDoseAndSpec: string;
  patentAndProjectRef: string;
}

export const CLAY_AND_HEC_QUICK_MATRIX: ClayQuickCompareRow[] = [
  {
    thickener: "BENTONE® WBS (Smectite Clay)",
    chemistry: "Beneficiated Smectite Clay · SG 2.5 · Wet 8% Gel < 0.2 µm platelets (dry 98% < 53 µm)",
    hydrationMedium: "Water / Water-Glycol (MUST pre-hydrate as 8% DM-water Pre-Gel ≥ 48 h)",
    universalCompatible: "✅ YES — Water-Glycol Universal (tints Waterborne Latex + Solvent Alkyd cleanly)",
    typicalDoseAndSpec: "1.6% in 40% Talc 2 µm Base (MC-BASE-40-2UM) · 0.2–1.0% in finished tints · +11.6–22.7% 24 h gel rebuild",
    patentAndProjectRef: "BENTONE_WBS.pdf · AkzoNobel EP 2 716 721 A1 ¶0042–0044 · Delta Universal · 40% Talc Extender",
  },
  {
    thickener: "ATTAGEL® 50 (Attapulgite Clay)",
    chemistry: "Hydrated Magnesium Aluminum Silicate · SG 2.4 · 86% solids · Wet shear < 0.1 µm needles (dry 9 µm)",
    hydrationMedium: "Water (including high-salt/ionic pastes) OR organic liquid via surfactant + high shear",
    universalCompatible: "✅ YES — Dual Bridge (Water-Glycol Universal + surfactant-aided organic systems)",
    typicalDoseAndSpec: "6.73% in Akzo Ex. 1 Extender Base → ~1.4–2.29% in final Universal POS colorants",
    patentAndProjectRef: "Attagel+50_TDS_30329508_EN.pdf · AkzoNobel US 2015/0291821 A1 (Ex. 1–9) · Delta Tip 1",
  },
  {
    thickener: "BENTONE® 27 (Organophilic Clay)",
    chemistry: "Organically modified Hectorite Clay · SG 1.80 · Moisture ≤ 3%",
    hydrationMedium: "Pure Solvent / Medium-High Polarity Resin (Solvesso 100 / MPA / Ester / PAG) + Polar Activator — does NOT hydrate in plain water",
    universalCompatible: "⚠️ Solvent MC (/solvent-mc) & ADD-6245/PEG 300 ONLY (NOT for plain water/Talc extender!)",
    typicalDoseAndSpec: "1.0% in Solvesso 100 / MPA alkyd-aldehyde MC · 0.3–0.4% in ADD-6245 PEG 300 oxides",
    patentAndProjectRef: "Bentone-27.pdf · industrial-solvent-MC.pdf (#1) · Solvent based MC.pdf (#2) · low-voc-add-6245.pdf",
  },
  {
    thickener: "HEC (Hydroxyethyl Cellulose · Natrosol™ 250 HBR)",
    chemistry: "Non-ionic Cellulosic Organic Polymer (long-chain sugar backbone)",
    hydrationMedium: "Water-Based Only (cannot dissolve in mineral spirits or solvent alkyd paints)",
    universalCompatible: "❌ NO (0% MANDATORY for Universal POS & SANTINT A3-Max 0.015 ml valves!)",
    typicalDoseAndSpec: "0% for Akzo-spec / Universal / A3-Max · (Legacy Delta closed waterborne-only sheets used 0.15–0.20%)",
    patentAndProjectRef: "AkzoNobel EP 2 716 721 A1 ¶0042 (10,000 s⁻¹ pump wear) & ¶0044 (zero organic/cellulosic rule)",
  },
];

export const WATER_BASED_THICKENERS: ThickenerEntry[] = [
  {
    id: "hec-natrosol",
    name: "HEC (Hydroxyethyl Cellulose · e.g. Natrosol™ 250 HBR) — 0% Rule for Universal / A3-Max",
    supplier: "Ashland / Generic Cellulosic",
    medium: "WATER",
    mediumBadge: "⚠️ WATER-ONLY · 0% FOR UNIVERSAL / A3-MAX",
    chemistryAndSpecs: "Non-ionic water-soluble organic cellulosic polymer thickener",
    dosageInMc: "0.00% for Universal & A3-Max · (Legacy Delta water-only ref: 0.15–0.20%)",
    whereUsedInProject:
      "AkzoNobel EP 2 716 721 A1 ¶0042 & ¶0044 (bans organic cellulosics!) · Legacy waterborne-only refs: Universal colorants with DELTA-S 5225.pdf (0.20%) & Colorants Universal PPTX (P5: 0.20%, P8: 0.15%)",
    pigmentTarget:
      "Closed in-plant water-only mixes if emergency body is needed — NEVER Universal POS or 0.015 ml SANTINT A3-Max",
    incorporationAndTips:
      "If ever used in a closed non-universal waterborne batch, pre-hydrate in DM water before pigments; NEVER exceed 0.20%. Prefer 0% HEC + Bentone WBS / Attagel 50.",
    warningOrLimit:
      "AKZO EP 2 716 721 A1 ¶0042 & ¶0044: Even when ViscoQC 100 rpm looks normal, HEC stays > 0.8–1.0 Pa·s at 10,000 s⁻¹ valve exit (wearing A3-Max 0.015 ml seals), precipitates as gel lumps in alkyd paints, traps micro-air, skins tips, and loses > -20% viscosity via bacteria/enzymes.",
    pdfLinks: [
      {
        label: "Akzo EP 2 716 721 A1 (0% HEC)",
        path: "/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf",
      },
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
    name: "BENTONE® WBS (Pure White Smectite Clay + 8% Pre-Gel)",
    supplier: "Elementis Specialties",
    medium: "WATER",
    mediumBadge: "WATER & UNIVERSAL POS WINNER",
    chemistryAndSpecs:
      "Beneficiated smectite clay · 100% active · SG ~2.5 · Dry 98% < 53 µm → Wet 8% Gel < 0.2 µm exfoliated platelets",
    dosageInMc: "1.6% inside 40% Talc 2 µm Base · 0.2–1.0 wt% in finished colorants · 0% HEC!",
    whereUsedInProject:
      "BENTONE_WBS.pdf · AkzoNobel EP 2 716 721 A1 (¶0042–0044) · MC-BASE-40-2UM (83 MCB 7.0) · Universal colorants with DELTA-S 5225.pdf (1.0% PR101/PY42)",
    pigmentTarget:
      "Water-glycol Universal Machine Colorants (waterborne + solvent alkyd safe): Heavy oxides (PR101, PY42, PW6) & 40% Talc 2 µm Extender Base",
    incorporationAndTips:
      "MANDATORY: Make an 8% Pre-Gel in pure DM water (< 10 ppm TDS) and age ≥ 48 h so platelets exfoliate to < 0.2 µm before dosing! Collapses flat at 10,000 s⁻¹ nozzle shear (20–100 or 500–700 mPa·s) with zero valve wear or alkyd clash.",
    warningOrLimit:
      "Never add dry powder straight into glycol/surfactant without pre-hydration or >48 h aging (raw agglomerates reach 53 µm and gel rebuild shifts viscosity +11.6–22.7% overnight).",
    pdfLinks: [
      {
        label: "BENTONE WBS Leaflet",
        path: "/PDFs/Raw Materials/BENTONE_WBS.pdf",
      },
      {
        label: "Akzo EP 2 716 721 A1",
        path: "/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf",
      },
      {
        label: "Delta Universal Sheet",
        path: "/PDFs/delta/Universal colorants with DELTA-S 5225.pdf",
      },
    ],
  },
  {
    id: "attagel-50-water",
    name: "ATTAGEL® 50 (Attapulgite Needle Clay)",
    supplier: "BASF",
    medium: "BOTH",
    mediumBadge: "BOTH WATER-GLYCOL UNIVERSAL & SURFACTANT SOLVENT",
    chemistryAndSpecs:
      "Hydrated magnesium aluminum silicate · 86% solids (14% free moisture) · SG 2.4 · pH 9.8 (DI water) · Dry avg 9 µm → Wet shear < 0.1 µm needles",
    dosageInMc: "6.73 wt% in Akzo US20150291821 Ex. 1 Extender Base → ~1.4–2.29 wt% in final Universal POS colorants",
    whereUsedInProject:
      "AkzoNobel US 2015/0291821 A1 (Ex. 1–9) · Delta Universal Tips (Tip 1: Bentone WBS, Attagel 50, Falgel 60) · Attagel 50 TDS",
    pigmentTarget:
      "Water-glycol Universal POS colorants (especially high-ionic / salty organic pastes where smectite softens) + heavy oxides & ASP 602/Talc bases",
    incorporationAndTips:
      "Dry 9 µm bundles shear mechanically into < 0.1 µm needles in water/ionic pastes (500–1000 rpm HSD). Tolerates ionic electrolytes better than smectite; in organic liquids, disperse with surfactant.",
    warningOrLimit:
      "Bentone WBS (8% Pre-Gel) gives higher rest yield torque (T₀%) per % wt; count Attagel + Talc/Kaolin together in Total Clay + Extender (minimum ≥ 2 wt% when Pigment < 51%).",
    pdfLinks: [
      {
        label: "Attagel 50 TDS",
        path: "/PDFs/Raw Materials/thickners/Attagel+50_TDS_30329508_EN.pdf",
      },
      {
        label: "Akzo US 2015/0291821 A1",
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
    name: "BENTONE® 27 (Organophilic Hectorite — Solvent MC / PAG Only)",
    supplier: "Elementis Specialties",
    medium: "SOLVENT",
    mediumBadge: "SOLVENT & MEDIUM-HIGH POLARITY (/solvent-mc)",
    chemistryAndSpecs:
      "Organically modified hectorite clay · Density 1.80 g/cm³ · Creamy white powder · Moisture ≤ 3%",
    dosageInMc:
      "1.0 wt% in Solvesso 100/MPA industrial MCs (/solvent-mc) · 0.3–0.4 wt% in ADD-6245/PEG 300 oxides · 5–8% in pure oil greases",
    whereUsedInProject:
      "Bentone-27.pdf · industrial-solvent-MC.pdf (#1) · Solvent based MC.pdf (#2) · low-voc-add-6245.pdf (PEG 300 + ADD-6245)",
    pigmentTarget:
      "Pure solvent-borne resin MCs (Laropal A81, MPA, Solvesso 100, esters) & PAG/ADD-6245 oxides: PW6, PY42, PR101, Lamp Black 101",
    incorporationAndTips:
      "Requires high shear + a polar activator (Bentone-27.pdf p. 2: Acetone 25–40%, Methanol/H₂O 7–20%, Ethanol/H₂O 12–28%, or Propylene Carbonate 8–25% on clay weight). Does NOT hydrate in plain water.",
    warningOrLimit:
      "Do NOT use in water-glycol Talc bases (use Bentone WBS or Attagel 50 instead!). Also NOT for pure non-polar White Spirit without polar activator (use Bentone 34/38 or Aerosil 200).",
    pdfLinks: [
      {
        label: "BENTONE 27 TDS",
        path: "/PDFs/Raw Materials/thickners/Bentone-27.pdf",
      },
      {
        label: "Industrial Solvent MC #1",
        path: "/PDFs/solvent based/industrial-solvent-MC.pdf",
      },
      {
        label: "ADD-6245 PEG 300 Bulletin",
        path: "/PDFs/solvent based/low-voc-add-6245.pdf",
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
    colorantSystem: "Water-Based / Universal POS Colorant (Water + Alkyd · A3-Max 0.015 ml)",
    pigmentType: "Organics & Carbon Black (PB15:3, PG7, PR122, PY74, PBk7)",
    recommendedThickener: "Bentone® WBS (0.2–0.5% via 8% Pre-Gel) or Attagel® 50 (1.4–2.2%) — 0% HEC!",
    dosage: "0.2–0.5% WBS (0% HEC!)",
    doNotUse: "HEC / Cellulosics (EP 2 716 721 A1 bans for valve wear, alkyd lumps, micro-air & spoilage) · AEROSIL 200 · Bentone 27",
    reference: "AkzoNobel EP 2 716 721 A1 ¶0042–0044 + US 2015/0291821 A1",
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
