export type SurfactantSuitability = "UNIVERSAL" | "WATER" | "SOLVENT" | "CO_ADDITIVE";
export type SurfactantSupplier = "DELTA_ADD" | "BYK" | "ELEMENTIS" | "EVONIK";
export type SurfactantIonic = "Anionic" | "Non-Ionic" | "Amphoteric / Salt" | "Polymeric / Mixed" | "Hybrid Carrier";

export interface SurfactantEntry {
  id: string;
  name: string;
  supplier: string;
  supplierGroup: SurfactantSupplier;
  suitability: SurfactantSuitability;
  suitabilityBadge: string;
  ionicType: SurfactantIonic;
  roleClass: string;
  chemistryAndSpecs: string;
  waterVsAlkyd: string;
  pigmentTargets: string;
  dosageGuide: string;
  incorporationAndOrder: string;
  coAdditivesUsed: string;
  warningOrLimit: string;
  pdfLinks: { label: string; path: string }[];
}

export interface SystemSelectionRow {
  system: string;
  badge: string;
  primaryDispersant: string;
  coWetter: string;
  typicalDoseOnPigment: string;
  humectantCarrier: string;
  defoamerAndThickener: string;
  keyRuleOrWatchout: string;
}

export interface DosingRuleCard {
  pigmentGroup: string;
  formulaRule: string;
  examplesFromDocs: string;
  practicalTip: string;
}

export interface DefectFixRow {
  defect: string;
  whatItLooksLike: string;
  rootCause: string;
  howSurfactantOrBaseFixesIt: string;
}

export interface CoAdditiveRow {
  name: string;
  category: "Filler / Extender" | "Thickener / Anti-Settle" | "Defoamer" | "Humectant / Neutralizer";
  chemistryAndRole: string;
  dosageInFolder: string;
  whereSeen: string;
}

export interface RecipeRow {
  pigment: string;
  ci: string;
  pigmentPct: number;
  dispersantPct: number;
  coDispersantPct?: string;
  waterPct: string;
  carrierPct: string;
  neutralizerPct: string;
  defoamerPct: string;
  thickenerFillerPct: string;
  additiveOnPigmentPct: string;
  notes?: string;
}

export interface VendorRecipeSet {
  id: string;
  tabLabel: string;
  title: string;
  supplier: string;
  systemType: "Universal" | "Waterborne" | "Solvent / Alkyd";
  summary: string;
  columns: {
    dispersantLabel: string;
    coDispersantLabel: string;
    carrierLabel: string;
    neutralizerLabel: string;
    defoamerLabel: string;
    thickenerFillerLabel: string;
  };
  rows: RecipeRow[];
  sourcePdf?: { label: string; path: string };
}

export const SURFACTANT_STAGE_GUIDE = [
  {
    step: "1. Wetting (Breaking Surface Tension)",
    agentType: "Wetting Agents / Low-MW Surfactants (< 2,000 g/mol)",
    whatHappens:
      "Dry pigment powders arrive as tight clusters (agglomerates) full of trapped air and adsorbed moisture. Pure water has high surface tension (~72 mN/m), so it beads up on oily/organic pigments instead of soaking inside. Wetting agents rush to the solid-liquid interface and drop surface tension so liquid penetrates into pigment pores and displaces trapped air.",
    examples: "NUOSPERSE® FN 260 / FN 265, NUOSPERSE® 2006, TEGO® Dispers 760 W, DELTA-DC® 4073",
    ifMissing:
      "Powder floats on top of the vortex, extreme air entrapment / foam, high millbase viscosity, and long grinding times.",
  },
  {
    step: "2. Grinding / Mechanical De-agglomeration",
    agentType: "High-Speed Dissolver / Bead Mill / Sand Mill",
    whatHappens:
      "Mechanical shear breaks wetted pigment agglomerates down to primary particles / target Hegman fineness (≥ 7 Hegman / ≤ 12.5 µm for general coatings; ≤ 5–7 µm for machine colorant nozzles like SANTINT A3-Max 0.015 ml valves). Dispersant MUST already be dissolved in the millbase liquid BEFORE adding pigment.",
    examples: "Evonik: 4 h Sand Mill or 1 h High-Speed Disperser + 30 min post-mix + nylon cloth filtration → 75–125 KU",
    ifMissing:
      "Poor color strength, low gloss, nozzle/valve abrasion, and speckling on paint drawdown.",
  },
  {
    step: "3. Stabilization (Stopping Re-Flocculation)",
    agentType: "High-MW Polymeric & Electrosteric Dispersants (5,000–30,000 g/mol)",
    whatHappens:
      "Freshly ground nanoparticles attract each other via van der Waals forces and try to clump right back together (flocculation). Dispersing agents lock onto pigment sites with pigment-affinic anchor groups and hold particles apart using electrical charge repulsion (inorganics) and/or bulky polymer tails extending into water/glycol (organics & blacks).",
    examples: "DELTA-S® 5225, ADD-6245, DISPERBYK®-2060 / 2061 / 190, NUOSPERSE® FX 610 / 2000 / 2008, TEGO® Dispers 750 W",
    ifMissing:
      "Hard settling or gelation in canisters, viscosity drift on 50 °C aging, flooding/floating, and ΔE color shift on rub-out.",
  },
];

export const IONIC_TYPE_GUIDE = [
  {
    ionicClass: "Anionic Surfactants & Polyelectrolytes",
    chargeMechanism: "Negatively charged heads (-COO⁻, -SO₃⁻) create electrostatic double-layer repulsion around pigment particles.",
    bestFor:
      "Inorganic metal oxides & fillers (TiO₂ PW6, Red Oxide PR101, Yellow Oxide PY42, Talc, Kaolin, CaCO₃) — huge viscosity drop at low dose.",
    folderExamples: "DELTA-DC® 4073, DELTA-DC® 4296, NUOSPERSE® 2006, TEGO® Dispers 750 W (slightly anionic), NUOSPERSE® FA 196",
    risksAndRules:
      "Needs alkaline pH stability (typically pH 8.0–9.5); sensitive to multivalent salts (Ca²⁺/Mg²⁺ — always use DM water!) and can lose repulsion or shock in nonpolar solventborne alkyds unless paired with nonionic/amphiphilic chains.",
  },
  {
    ionicClass: "Non-Ionic Wetting & Dispersing Agents",
    chargeMechanism: "Uncharged hydrophilic polyether (EO/PO) tails + hydrophobic hydrocarbon/block chains — zero electrical charge; works by steric & HLB wetting.",
    bestFor:
      "Hydrophobic organic pigments (PY74, PB15:3, PG7, PR112, PR122, PR254), Carbon Black (PBk7), and bridging water-glycol pastes into solvent alkyd bases.",
    folderExamples: "NUOSPERSE® FN 260 / FN 265 (NP-10E replacements), DISPERBYK®-2061, TEGO® Dispers 760 W, NUOSPERSE® FX 365",
    risksAndRules:
      "pH-independent and electrolyte-tolerant. Classic alkylphenol ethoxylates (APEs / NP-10E) are restricted for aquatic toxicity — replace 1:1 with modern labelling-free APEO-free grades like FN 260 / FN 265 / DISPERBYK-2061.",
  },
  {
    ionicClass: "High-MW Steric Copolymers (PU / Polyacrylate / SMA)",
    chargeMechanism: "Multi-point anchoring groups along a 5,000–30,000 g/mol backbone bind tightly even to covalent C–H–O–N organic & carbon surfaces.",
    bestFor:
      "Maximum color strength, gloss, transparency, jetness in Carbon Black, and binder-free / universal concentrates resisting 50 °C aging.",
    folderExamples:
      "DISPERBYK®-190, DISPERBYK®-2060, NUOSPERSE® FX 610 / FX 600 / FX 7500W, DELTA-DC® 3009 / 3011 / 3046 / 3590, DELTA-DC® 4075",
    risksAndRules:
      "Exact dosage on BET/DBP matters (under-dosing = flocculation; extreme over-dosing = slow grind or foam). Polyurethanes reduce viscosity strongly on high-density oxides — pair with clay/rheology modifier to prevent settling.",
  },
  {
    ionicClass: "Amphoteric / Unsaturated Fatty-Acid Polymer Bridges",
    chargeMechanism:
      "Carries BOTH polar amine/carboxylate anchoring groups AND long lipophilic fatty-acid/polyether tails that dissolve nicely in water AND white-spirit alkyds.",
    bestFor:
      "True Universal Machine Colorants (16 architectural colorants tinting both waterborne emulsion & solventborne alkyd enamel with minimal ΔE rub-out).",
    folderExamples: "DELTA-S® 5225, ADD-6245, DELTA-S® 5220, DISPERBYK®-2062 (AV 65 / Amine 65), NUOSPERSE® 2008 (electro-neutral)",
    risksAndRules:
      "DELTA-S® 5225 & ADD-6245 MUST be neutralized in water with 25% NaOH (pH 8.0–8.5) until turbid mix turns clear/red-transparent before adding pigment! Bonus: can be post-added (0.5–1.5%) into white base paint to cure poor color acceptance.",
  },
];

export const DOSING_RULES_FROM_PDFS: DosingRuleCard[] = [
  {
    pigmentGroup: "Inorganic Pigments (TiO₂, Iron Oxides PY42 / PR101)",
    formulaRule: "Active High-MW Dispersant (%) ≈ 10% × Oil Absorption (OA)",
    examplesFromDocs:
      "PR101 Red Oxide (OA = 26 g/100g) → lowest demand (~8.7–10.3% as-supplied in Delta/ADD) · PY42 Yellow Oxide (OA = 34) → ~9.3–14.0% · PW6 TiO₂ (OA = 16) → ~10.8–12.0%.",
    practicalTip: "High specific gravity (SG 4.0–5.1) means low viscosity needs anti-settling clay (0.3–0.4% Bentone/Optigel or 1.6% WBS pre-gel in 40% Extender).",
  },
  {
    pigmentGroup: "Organic Pigments (PY74, PB15:3, PG7, PR112, PR254, PR122, PV23)",
    formulaRule: "Active Dispersant (%) ≈ 50% × BET Surface Area (m²/g) — for BET < 50 m²/g",
    examplesFromDocs:
      "PY74 (BET 17–19) → 16.25–20.6% · PG7 (BET 44) → 25.6% · PB15:3 (BET 57) → 25.6% · PR112 (BET 30) → 56.7% · PR122 / PV23 (difficult HPPs) → 66.7–100% on pigment (+ ASP 170 8–15%).",
    practicalTip: "Check pigment pre-treatment with supplier; HPP organics need longer bead/sand milling and non-ionic wetting co-dispersants.",
  },
  {
    pigmentGroup: "Carbon Blacks (Lamp Black vs. High-Jetness FW200 / Monarch / Printex)",
    formulaRule: "Min. Active Dispersant (%) ≈ 20% × DBP Value (ml/100g)",
    examplesFromDocs:
      "Lamp Black / Printex 300 (DBP ~93) → 25–30% as-supplied (DELTA-S 5225 / ADD-6245) · High-surface FW200 / Monarch → 40–150% as-supplied in BYK-190 / TEGO 750W+760W.",
    practicalTip: "Evonik TDS explicitly warns: NEVER run TEGO Dispers 750 W alone on Carbon Black — always pair 1:1 with non-ionic TEGO Dispers 760 W!",
  },
  {
    pigmentGroup: "90:10 Vehicle Compatibility Pre-Check & NaOH Transparency Cue",
    formulaRule: "90 parts Letdown Vehicle + 10 parts Dispersant (1 h Skandex w/ glass beads) → MUST stay clear",
    examplesFromDocs:
      "Delta Brochure p. 20 recommends 90:10 clarity screening before full grinding. Delta Tip 5.4 & ADD-6245 TDS: mix DELTA-S 5225/ADD-6245 (turbid) → add 25% NaOH (1.5:10 ratio, pH 8.0–8.5) → turns CLEAR red-transparent!",
    practicalTip: "If base paint shows rub-out ΔE > 1.0 even with a good paste, post-add 0.5–1.5% compatibilizer (DELTA-S 5225 / ADD-6245) or 0.3–1.0% NUOSPERSE 2006 / 0.2–0.4% FA 196 into the base paint.",
  },
];

export const DEFECT_FIX_MATRIX: DefectFixRow[] = [
  {
    defect: "Surfactant Stripping & Poor Alkyd Color Acceptance",
    whatItLooksLike:
      "Universal colorant looks great in emulsion latex paint, but gives weak/dull washed-out color in solventborne white alkyd enamel.",
    rootCause:
      "Hydrophobic alkyd resin strips water-soluble surfactants off pigment surfaces, causing pigment re-flocculation right after stirring.",
    howSurfactantOrBaseFixesIt:
      "Use universal electrosteric bridges (DELTA-S 5225, ADD-6245, NUOSPERSE 2008, DISPERBYK-2060/2061/2062). If the base paint itself is starved of surfactant, post-add 0.5–1.5% DELTA-S 5225/5220/ADD-6245 or 0.3–1.0% NUOSPERSE 2006 or 0.2–0.4% FA 196 directly into the white base paint.",
  },
  {
    defect: "Rub-Out Failure (ΔE > 1.0), Flooding & Floating (Benard Cells)",
    whatItLooksLike:
      "Rubbed wet paint film becomes much darker/stronger than unrubbed area; blotchy honeycomb streaks (Benard cells) or uniform surface shade shift.",
    rootCause:
      "Differing pigment mobility/density or weakly anchored dispersant causing fine phthalo/black particles to separate from TiO₂ during solvent/water flash-off.",
    howSurfactantOrBaseFixesIt:
      "Increase high-MW polymeric co-dispersant (FX 610, 750W+760W, DISPERBYK-2060/2061, DC 4075), verify Evonik 5% tint rub-out test (15–20 finger rubs) + Delta ΔE < 0.5–1.0 on Leneta card.",
  },
  {
    defect: "Nozzle 'Stalactites', Crusting & Caking at 50 °C",
    whatItLooksLike:
      "Soft gelatinous stalactite drips hang off busy open POS nozzles or pigment cakes solidly at bottom of canister / loses weight-per-liter stability.",
    rootCause:
      "Pure PEG evaporates/absorbs skin without PPG 725 / Polymeric humectant balance, OR insufficient steric stabilization + anti-settling.",
    howSurfactantOrBaseFixesIt:
      "Use VOC-free polymeric humectants (NUOSPERSE 2000 @ 15%, TEGO Humectant 7005 @ 11%, BYKETOL-PC @ 5%, or PEG 400 + PPG 725 blend) + verify 50 °C × 1-month oven stability & 1:1 water dilution SG delta ≤ 0.05 (Evonik Guidelines).",
  },
  {
    defect: "Excessive Foam, Viscosity Rise During Milling & Pinholes",
    whatItLooksLike:
      "Millbase traps micro-air, loses shearing power in bead mill, viscosity spikes artificially, and cured film shows craters/fisheyes.",
    rootCause:
      "High dosage of low-MW wetting surfactants stabilizes air bubbles unless foam-destabilizing nonionics + proper grind defoamer are used.",
    howSurfactantOrBaseFixesIt:
      "Switch NP-10E to foam-destabilizing NUOSPERSE FN 260/265, split defoamer between Stage A grind & letdown (BYK-1640, TEGO Foamex 8050/810, DELTA-FC 1590/1525, ADD-2524), and avoid over-shearing silicone oils.",
  },
];

export const SYSTEM_SELECTION_MATRIX: SystemSelectionRow[] = [
  {
    system: "Universal Architectural POS (Water + Solvent Alkyd) — Delta / ADD Route",
    badge: "UNIVERSAL · ZERO VOC READY",
    primaryDispersant: "DELTA-S® 5225 (F7 / F6) OR ADD-6245 (PEG 300)",
    coWetter: "DELTA-DC® 4075 (organics/blacks) + DC 4073 (inorganics) OR DELTA-S 95/97 co-neutralizer",
    typicalDoseOnPigment: "Inorg: 8.7–14% · Org: 16–33% · PR112/122/PV23: 57–100%",
    humectantCarrier: "PEG 300 (10–12%) OR TPM + PEG 200 (F7) OR PEG 400 + PPG 725",
    defoamerAndThickener: "DELTA-FC 1525/1590 / ADD-2524 (0.3–1.0%) · Bentone WBS / 27 (0.3–0.4%) · ASP 170 Kaolin (8–15% for PR122/PV23)",
    keyRuleOrWatchout: "Neutralize with 25% NaOH (pH 8.0–8.5) until turbid premix turns clear red-transparent BEFORE pigment.",
  },
  {
    system: "Universal NO-VOC POS — Elementis Route A & Route B",
    badge: "UNIVERSAL · ZERO VOC",
    primaryDispersant: "Route A: NUOSPERSE® FN 260 (or FN 265 1:1) · Route B: NUOSPERSE® 2000 (solo)",
    coWetter: "Route A: FX 610 (1–6.5%) + NUOSPERSE® 2008 (2–3% SB bridge) · Optional: 2006 for base rub-out",
    typicalDoseOnPigment: "Route A: 8–15% tot dispersants · Route B: 13–15% NUOSPERSE® 2000 on total paste",
    humectantCarrier: "Route A: 8.2–12% humectant · Route B: NUOSPERSE® 2000 acts as glycol-replacing humectant!",
    defoamerAndThickener: "0.3–0.5% defoamer · RHEOLATE® FX 1070 (0.3–3.0% on oxides/TiO₂/PR254/black) · ASP 170 (6% on PG36)",
    keyRuleOrWatchout: "Required Additives priority: FN 260 + FX 610 + 2000 + 2008 + RHEOLATE FX 1070 first; 2006 & FN 265 in phase 2.",
  },
  {
    system: "Universal VOC-Free POS — BYK 2060 / 2061 / 2062 Route",
    badge: "UNIVERSAL · VOC-FREE (<1500 ppm)",
    primaryDispersant: "DISPERBYK®-2060 or -2062 (Inorganics & Carbon Black) · DISPERBYK®-2061 (Organics & Carbon Black)",
    coWetter: "Co-blend 2060 + 2061 on difficult PB29 Ultramarine; 10–15% Blanc Fixe micro filler w/ 2061",
    typicalDoseOnPigment: "2060: 1–3% TiO₂, 3–12% inorg · 2061: 10–40% org, 20–50% CB · 2062: 5–10% inorg",
    humectantCarrier: "BYKETOL®-PC (5.0% in 2060) or water/glycol co-solvent",
    defoamerAndThickener: "BYK-1640 split (0.3–0.7% grind + 0.1–0.3% letdown) · OPTIGEL-WX (0.5% in 2060/2062)",
    keyRuleOrWatchout: "APEO-free across 2060/2061/2062; premix additive + water thoroughly before adding pigment.",
  },
  {
    system: "Waterborne Decorative & Binder-Free Concentrates (WB Only)",
    badge: "WATER-BASED · HIGH JETNESS",
    primaryDispersant: "TEGO® Dispers 750 W OR DISPERBYK®-190 OR DELTA-SP 11223 (glycol-free)",
    coWetter: "TEGO® Dispers 760 W (essential w/ 750 W on CB & organics!) · NUOSPERSE® FN 260 + FX 610 (Table 2)",
    typicalDoseOnPigment: "750W: 5–30% inorg / 20–70% org / 40–150% CB · 190: 5–15% inorg / 25–40% org / 70% CB (solids on pig.)",
    humectantCarrier: "TEGO® Humectant 7005 (11%) or PEG 400 (11%) · DELTA-S 5800 · Zero glycol w/ SP 11223",
    defoamerAndThickener: "TEGO Foamex 8050 (0.5%) + ViscoPlus 3030 (0.2–4.4%) + AMP-95 · BYK-021 (1%) + Optigel-WX",
    keyRuleOrWatchout: "DISPERBYK-190 TDS: grind in pure water ONLY (no binders, amines, or co-solvents). TEGO 750W: never solo on Black.",
  },
  {
    system: "Waterborne Industrial / Protective & Flexo Inks",
    badge: "WB INDUSTRIAL & INKS",
    primaryDispersant: "NUOSPERSE® FX 7500W OR FX 365 + FX 600 OR W-33/W-39 OR DELTA-DC® 3590",
    coWetter: "FX 600 lowers millbase viscosity while FX 365 locks stability; 2008 added in resin-containing blends",
    typicalDoseOnPigment: "FX 7500W: 10.8–30% on paste · DC 3590: 2.9% (in Joncryl HPD 96E inks) to 46.6% (resin-free F3)",
    humectantCarrier: "Water + DMAE (0.3–1.0%) or 0–4% PG · or Joncryl HPD 96 E (20%) grinding resin",
    defoamerAndThickener: "DELTA-FC 1525 (0.3–1.0%) + Optigel SH (0.1–1.0%) · DELTA-SC 2580 slip/leveling (1%) in inks",
    keyRuleOrWatchout: "Grind to ≤ 2 h bead/triple-roll for inks; match resin compatibility (Joncryl, baked acrylic, 2K epoxy).",
  },
  {
    system: "Solventborne Architectural (White Spirit Long-Oil Alkyd)",
    badge: "SOLVENT ALKYD · ARCH.",
    primaryDispersant: "DELTA-DC® 4207 (Formulation 4) OR DELTA-DC® 4002 (Formulation 5)",
    coWetter: "Low-MW polar wetting/anchoring groups compatibilized with 70–72% long-oil alkyd resin",
    typicalDoseOnPigment: "DC 4207: 1.53–2.70% on paste (higher on Carbon Black/TiO₂) · DC 4002: 1.1–4.0% on paste",
    humectantCarrier: "Long-oil alkyd resin (70–72% solids, 25–48%) + White Spirit (5.5–50%)",
    defoamerAndThickener: "Aerosil 200 fumed silica (0.3–1.98%) anti-settling + Exkin 2 anti-skinning agent (0.3–0.5%)",
    keyRuleOrWatchout: "Not for waterborne! Keep water 0% and always include anti-skinning agent (Exkin 2) for oxidatively drying alkyd.",
  },
  {
    system: "Solventborne Industrial (Aldehyde Resin / MPA / Solvesso 100)",
    badge: "SOLVENT INDUSTRIAL",
    primaryDispersant: "DELTA-DC® 3011 (F1, 60% PU) OR DELTA-DC® 3046 (F2, 40% PU) OR NUOSPERSE® 9850 / FA 196",
    coWetter: "DELTA-S® 5745 synergist (0.5% on FW200/Black/PR122) · NUOSPERSE FA 196 (1% on CB / TPA)",
    typicalDoseOnPigment: "DC 3011/3046: 2.2–16.6% on paste · NUOSPERSE 9850: 13–25.8% (resin-free) or 2.6–5.0% (w/ aldehyde resin)",
    humectantCarrier: "Aldehyde resin (e.g., Laropal A81 60% in Solvesso 100) + MPA + Solvesso 100",
    defoamerAndThickener: "Bentone 27 (1.0% on TiO₂/oxides/PB15:2) OR BENTONE® SD-2 (0.2–1.0% in Elementis Table 9/10)",
    keyRuleOrWatchout: "High-MW PU dispersants cut viscosity drastically — inorganic oxides need Bentone 27 / SD-2 + polar MPA activation.",
  },
];

export const SURFACTANT_ENTRIES: SurfactantEntry[] = [
  // === DELTA & ADD ADDITIVES ===
  {
    id: "delta-s-5225",
    name: "DELTA-S® 5225",
    supplier: "Delta Specialties (Navi Mumbai, India / Egypt / Canada)",
    supplierGroup: "DELTA_ADD",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL (WATER + SOLVENT ALKYD) · PROJECT BENCHMARK",
    ionicType: "Amphoteric / Salt",
    roleClass: "Primary Fatty-Acid Polymer Dispersant + Base Compatibilizer",
    chemistryAndSpecs:
      "Unsaturated fatty acid-based polymer with polar tertiary amine heads · > 98% active · Acid value 44–51 mg KOH/g · Amine value 45–50 mg KOH/g · Shelf life 5 years",
    waterVsAlkyd:
      "TRUE UNIVERSAL: Disperses all 16 architectural colorants in water/glycol AND bridges polar pastes into nonpolar long-oil alkyd enamels without resin.",
    pigmentTargets: "All pigments: TiO₂, Red/Yellow Oxide, PY74, PB15:3, PG7, PR112, PR166, PR254, PV23, Carbon Black, Bentonite & thickeners (5–10%).",
    dosageGuide:
      "Inorg pigments: 5–10% on pigment · Org pigments: 10–20% (up to 56.7% on PR112) · Post-add in white base paint: 0.5–1.5% on total paint · Metallic/flakes: 1–5%.",
    incorporationAndOrder:
      "Neutralize in water+glycol+defoamer premix with 25% NaOH (1.5 pbw per 10 pbw DELTA-S 5225 → pH 8.0–8.5) until TURBID white mixture turns CLEAR RED-TRANSPARENT before adding pigment.",
    coAdditivesUsed:
      "NaOH 25% (or DELTA-S 95/97 co-neutralizer for extra color), Bentone WBS / Attagel 50 (inorganics), DELTA-FC 1525 / 1590 defoamer, PEG 400 + PPG 725 / TPM + PEG 200 / MEG.",
    warningOrLimit:
      "If under-neutralized (cloudy premix), viscosity stays high and color drops. Post-add 0.5–1.5% into stubborn alkyd white bases to eliminate surfactant-stripping rub-out.",
    pdfLinks: [
      { label: "DELTA-S 5225 TDS", path: "/PDFs/delta/DELTA-S 5225 tds_eng.pdf" },
      { label: "Formulation 6 (MEG)", path: "/PDFs/delta/Formulation 6.pdf" },
      { label: "Formulation 7 (VOC-Free)", path: "/PDFs/delta/Formulation 7.pdf" },
      { label: "2025 Universal PPTX", path: "/PDFs/delta/Colorants Universal.pptx.pdf" },
    ],
  },
  {
    id: "add-6245",
    name: "ADD-6245",
    supplier: "ADD Additives BV (Harderwijk, Netherlands)",
    supplierGroup: "DELTA_ADD",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL (VOC- & APE-FREE PEG 300 ROUTE)",
    ionicType: "Amphoteric / Salt",
    roleClass: "100% Active VOC-Free Fatty-Acid Polymer Dispersant",
    chemistryAndSpecs:
      "Fatty acid-based polymer · 100% active VOC-free & APE-free free-flowing yellow-brown liquid · Shelf life 5 years",
    waterVsAlkyd:
      "TRUE UNIVERSAL: Validated in both waterborne emulsions and transparent alkyd paints (hand-stirred vs. Scandex drawdown test with 18% TiO₂ + 2% oxide colorant).",
    pigmentTargets:
      "Covers 13 MC pigments in PEG 300: PW6 (60%), PY42 (54%), PR101 (63%), PY74 (40%), PY110 (38%), PO36 (33%), PR254 (30%), PR122 (15%), PV23 (10%), PB15:3 (39%), Lamp/Special Black (30%).",
    dosageGuide:
      "Universal MC: 5–10% on inorganic pigments, 10–20% on organics (as-supplied % on paste: 5–10%) · Base post-add: 0.5–1.5% on base paint · NC flexo/screen inks: 1–5% on TiO₂/metallic flakes.",
    incorporationAndOrder:
      "Pre-blend PEG 300 + ADD-6245 + Demi-water → neutralize with 25% NaOH to pH 8.0–8.5 → add ASP 170 (for PR122/PV23) or Bentone 27 (0.3–0.4% for TiO₂/oxides/lamp black) → grind pigment + ADD-2524 + biocide.",
    coAdditivesUsed:
      "PEG 300 (10–12%), NaOH 25% (0.8–2.0%), ASP 170 (8% PR122 / 15% PV23), Bentone 27 (0.3–0.4%), ADD-2524 defoamer (0.15–0.3%), Mergal V684K (0.1%).",
    warningOrLimit:
      "Must use ASP 170 co-additive on PR122 (8%) and PV23 (15%) or viscosity & stability fail; do not omit neutralization step (pH 8.0–8.5).",
    pdfLinks: [
      {
        label: "ADD-6245 TDS",
        path: "/PDFs/surfactants/Delta_ADD/ADD/TDS-ADD-6245.pdf",
      },
      {
        label: "ADD-6245 Low-VOC Bulletin",
        path: "/PDFs/surfactants/Delta_ADD/ADD/low-voc-add-6245.pdf",
      },
      {
        label: "Delta+ADD Master Reference",
        path: "/PDFs/surfactants/Delta_ADD/Add_Delta_formualtions_MASTER.pdf",
      },
    ],
  },
  {
    id: "delta-s-5220",
    name: "DELTA-S® 5220",
    supplier: "Delta Specialties",
    supplierGroup: "DELTA_ADD",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL · INORGANIC & TRANSPARENT OXIDE SPECIALIST",
    ionicType: "Amphoteric / Salt",
    roleClass: "Inorganic Viscosity-Reduction Dispersant & Slurry Bridge",
    chemistryAndSpecs:
      "Unsaturated fatty acid-based polymer (~98% solids, APE-free) with specialized inorganic anchoring groups + oxidative drying unsaturation.",
    waterVsAlkyd:
      "Compatible with BOTH waterborne and solvent-based paints; also effective at 0.5–1.5% post-addition in white bases to prevent color acceptance loss.",
    pigmentTargets: "TiO₂, Iron Oxides (PY42, PR101), Transparent Iron Oxides, Mineral Extenders (Talc/Kaolin/CaCO₃), and Matting Agents.",
    dosageGuide: "Standalone dispersant for high-loading inorganic slurries & pastes (~5–10% on pigment) · 0.5–1.5% base post-addition.",
    incorporationAndOrder: "Pre-mix liquid carrier, neutralize to alkaline clarity if water-based, then disperse high-loading iron oxide / extender / matting slurries.",
    coAdditivesUsed: "Pair with DELTA-DC 4071 / Bentone WBS / Attagel 50 in heavy inorganic slurries; compatible with DELTA-S 5225.",
    warningOrLimit: "Selective toward inorganic pigments & extenders — use DELTA-S 5225 or DELTA-DC 4075 for organic pigments & carbon black.",
    pdfLinks: [
      { label: "Delta Brochure (p. 25)", path: "/PDFs/surfactants/Delta_ADD/Delta/DeltaBrochure.pdf" },
      { label: "2025 Universal PPTX (p. 3)", path: "/PDFs/delta/Colorants Universal.pptx.pdf" },
    ],
  },
  {
    id: "delta-dc-4075-4073-4296",
    name: "DELTA-DC® 4075 · 4073 · 4296 (Package 2 & 3)",
    supplier: "Delta Specialties",
    supplierGroup: "DELTA_ADD",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL · 2025 PACKAGE 2 & 3 TRIALS",
    ionicType: "Polymeric / Mixed",
    roleClass: "Block Copolymer (4075) + Anionic Co-Dispersants (4073 / 4296)",
    chemistryAndSpecs:
      "DC 4075: 90% active block copolymer solution · DC 4073: 50% active anionic surfactant · DC 4296: >98% active anionic surface-active agent (Package 3).",
    waterVsAlkyd:
      "Benchmarked in 2025 PG 7 (32%) and Printex 300 (25%) universal concentrates tinted at 2% into BOTH HPVC Pure Acrylic and Long Alkyd White Enamel.",
    pigmentTargets: "DC 4075: star performer for Organic (PG 7 = 1,230 mPa·s, ΔE 0.69 acrylic) & Carbon Black (Printex 300 = 665 mPa·s) · DC 4073: sole inorganic dispersant or viscosity reducer w/ 4075.",
    dosageGuide: "Equal active benchmark vs. DELTA-S 5225: DC 4075 @ 8.5–11.1% · DC 4073 @ 17–20% (because 50% active) · DC 4296 @ 8.5–10%.",
    incorporationAndOrder: "No NaOH neutralization step needed in Package 2/3 trials (0% NaOH for DC 4075/4073 on PG7 & Printex 300!).",
    coAdditivesUsed: "PG 5%, DELTA-FC 1590 (1.0–2.7%), Bentone WBS (0.2% in Printex 300) or HEC (0.2% legacy).",
    warningOrLimit: "In Printex 300 long alkyd 2% rub-out, DC 4075/4073 showed higher ΔE (3.37–4.03) — watch alkyd acceptance vs. DELTA-S 5225/additive bridge!",
    pdfLinks: [
      { label: "2025 Universal PPTX (p. 2–6)", path: "/PDFs/delta/Colorants Universal.pptx.pdf" },
      { label: "Delta Brochure (p. 23)", path: "/PDFs/surfactants/Delta_ADD/Delta/DeltaBrochure.pdf" },
    ],
  },
  {
    id: "delta-sp-11223-11157",
    name: "DELTA-SP 11223 · DELTA-SP 11157 (+ SP 11241 Defoamer)",
    supplier: "Delta Specialties (2025 Glycol-Free Line)",
    supplierGroup: "DELTA_ADD",
    suitability: "WATER",
    suitabilityBadge: "WATERBORNE GLYCOL-FREE · 60 °C × 200 H TESTED",
    ionicType: "Polymeric / Mixed",
    roleClass: "Glycol-Free Polymeric Dispersant (40% Liquid & 100% Powder)",
    chemistryAndSpecs:
      "SP 11223: 40% active polymeric solution (all pigments) · SP 11157: 100% active polymeric powder (Carbon Black cost-performance) · Paired w/ SP 11241 (100% active silicone defoamer).",
    waterVsAlkyd:
      "Designed for Water-Based GLYCOL-FREE colorants (zero MEG/PG/PEG; water only + Natrosol 0.15% in inorganics). Check solvent alkyd compatibility before claiming universal.",
    pigmentTargets:
      "9 tested glycol-free formulas: FW200 (15%), PR254 (30%), PV23 (30%), PY74 (40%), PG7 (40%), PB15:3 (35%), PY42 (55%), PR101 (60%), PW6 (70%).",
    dosageGuide: "SP 11223 as-supplied on paste: 8.8% TiO₂, 15–20.6% oxides, 22.5–35% organics, 26.3% FW200 + 1.0% SP 11241 defoamer.",
    incorporationAndOrder: "Mix water + preservative + SP 11241 (1%) + SP 11223 (8.8–35%) → grind pigment (add 0.15% Natrosol 250 HBR on oxides/TiO₂). Rub-out ΔE 0.13–0.79!",
    coAdditivesUsed: "DELTA-SP 11241 (1.0%), preservative (0.1%), Natrosol 250 HBR (0.15% for PW6/PY42/PR101).",
    warningOrLimit: "Passes 200 h @ 60 °C stability (e.g. FW200 267→270, PR254 49→30, PY74 63→55, PB15:3 1312→1188 mPa·s). Uses 0% glycol (note: inorganics in PPTX had 0.15% HEC — omit HEC for A3-Max!).",
    pdfLinks: [{ label: "2025 Universal PPTX (p. 7–9)", path: "/PDFs/delta/Colorants Universal.pptx.pdf" }],
  },
  {
    id: "delta-dc-3590",
    name: "DELTA-DC® 3590",
    supplier: "Delta Specialties",
    supplierGroup: "DELTA_ADD",
    suitability: "WATER",
    suitabilityBadge: "WB INDUSTRIAL & WATER-BASED FLEXO INKS",
    ionicType: "Polymeric / Mixed",
    roleClass: "Resin-Free & Joncryl-Compatible WB Polymeric Dispersant",
    chemistryAndSpecs: "~41.5–42% active high-MW polymeric wetting & dispersing agent in water.",
    waterVsAlkyd: "Waterborne industrial coatings (Formulations 3, resin-free) and water-based packaging inks (Joncryl HPD 96E / Joncryl 8052).",
    pigmentTargets: "PW6 (69%), PBk7 FW200/Raven 5000 (15–18%), PY42 (55%), PY83 (39%), PR170 (39%), PR122 (29.8%), Ink Blue PB15:4 (44%).",
    dosageGuide: "Resin-free WB industrial: 8.8% (PW6) to 46.6% (PR122) on paste · With 20% Joncryl HPD 96E (inks): only 2.9% DC 3590!",
    incorporationAndOrder: "Inks: mix Joncryl 96E (20%) + water + DC 3590 (2.9%) + FC 1525 (0.3%) + pigment → 2 h bead mill → post-add water; finish w/ Joncryl 8052 + 1% DELTA-SC 2580 (20° gloss 26–30, 60° gloss 66–67).",
    coAdditivesUsed: "Optigel SH (0.1–1.0% resin-free), DELTA-FC 1525 (0.3–1.0%), DELTA-SC 2580 (1.0% in ink), Joncryl HPD 96E.",
    warningOrLimit: "Waterborne industrial & ink systems only — not formulated for solventborne alkyds.",
    pdfLinks: [
      { label: "Delta Ink Formulations", path: "/PDFs/surfactants/Delta_ADD/Delta/Industrial_Inks/Inks.pdf" },
    ],
  },
  {
    id: "delta-solvent-4207-4002-3011-3046",
    name: "DELTA-DC® 4207 · 4002 · 3011 · 3046 (+ DELTA-S® 5745)",
    supplier: "Delta Specialties",
    supplierGroup: "DELTA_ADD",
    suitability: "SOLVENT",
    suitabilityBadge: "SOLVENTBORNE ALKYD (F4/F5) & ALDEHYDE IND. (F1/F2)",
    ionicType: "Polymeric / Mixed",
    roleClass: "Solventborne Architectural & High-MW PU Industrial Dispersants",
    chemistryAndSpecs:
      "DC 4207 & 4002: Low-MW solvent dispersants (F4/F5 long-oil alkyd) · DC 3011 (60% active PU, F1) & DC 3046 (40% active PU, F2) + DELTA-S 5745 synergist (FW200 / Carbon Black / PR122).",
    waterVsAlkyd:
      "SOLVENTBORNE ONLY: DC 4207/4002 use 70–72% Long-Oil Alkyd + White Spirit; DC 3011/3046 use 60% Aldehyde resin (Laropal A81) + MPA + Solvesso 100.",
    pigmentTargets: "Full SB color arrays: PW6 (60–69%), PY42 (50–55%), PR101 (60–67%), PG7 (23–25%), PB15 / PB15:2 (22–28%), PR112/170, PR122, PO36, PY175, PBk7.",
    dosageGuide: "DC 4207 (F4): 0.72–2.70% · DC 4002 (F5): 1.1–4.0% · DC 3011 (F1): 2.2–12.1% · DC 3046 (F2): 3.4–16.6% (+ 0.5% DELTA-S 5745).",
    incorporationAndOrder: "Pre-mix resin + solvent + dispersant (+ 0.3–1.98% Aerosil 200 or 1.0% Bentone 27 + Exkin 2 anti-skinning in alkyds) before pigment grind.",
    coAdditivesUsed: "Aerosil 200 (0.3–1.98% F4/F5), Exkin 2 anti-skinning (0.3–0.5% F4/F5), Bentone 27 (1.0% F1/F2), DELTA-S 5745 synergist (0.5%).",
    warningOrLimit: "Strict non-aqueous / solventborne formulas — never mix into aqueous Pidifine or 40% water-glycol Universal Extender!",
    pdfLinks: [
      { label: "F1 Ind. Solvent (DC 3011)", path: "/PDFs/solvent based/industrial-solvent-MC.pdf" },
      { label: "F2 Ind. Solvent (DC 3046)", path: "/PDFs/solvent based/Solvent based MC.pdf" },
      { label: "F4 Arch. Alkyd (DC 4207)", path: "/PDFs/solvent based/Solvent Base MC.pdf" },
      { label: "F5 Arch. Alkyd (DC 4002)", path: "/PDFs/solvent based/Solvent Base MC-2.pdf" },
    ],
  },

  // === BYK-CHEMIE ===
  {
    id: "byk-disperbyk-2060",
    name: "DISPERBYK®-2060",
    supplier: "BYK-Chemie GmbH (Wesel, Germany / BYK India Thane)",
    supplierGroup: "BYK",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL INORGANIC & EFFECT SLURRY · APEO-FREE",
    ionicType: "Polymeric / Mixed",
    roleClass: "> 95% Active Copolymer w/ Pigment-Affinic Groups",
    chemistryAndSpecs:
      "> 95% active substance in water · Density 1.09 g/ml · Acid value 5.1 mg KOH/g · APEO-free",
    waterVsAlkyd:
      "Universal binder-free pastes tinting aqueous alkyd emulsions, acrylate/VA/PU/siloxane dispersions AND solventborne long-oil / high-solids / aromatic-free alkyds & TPA.",
    pigmentTargets: "Specifically Inorganics (PW6 65%, PY42 55%, PY184 50%, PO82 55%, PR101 60–65%, PG17 60%, PBr24 65%, PBk33 60%), Carbon Black, & aqueous effect slurries (pairs w/ 2061 for PB29).",
    dosageGuide: "As-supplied on pigment: TiO₂ 1–3% (L-SF 12: 2.0%), Inorganics 3–12% (L-SF 12: 5.0–10.6%), Effect 2–5%, Carbon Black 20–50%.",
    incorporationAndOrder: "Stir before use. Pre-mix Water + BYKETOL-PC (5%) + preservative + BYK-1640 (0.3%) + DISPERBYK-2060 + OPTIGEL-WX (0.5%) BEFORE pigment; post-add 0.2% BYK-1640 + balance water.",
    coAdditivesUsed: "BYKETOL-PC humectant (5.0%), OPTIGEL-WX (0.5% anti-settling), BYK-1640 defoamer (0.3% grind + 0.2% letdown).",
    warningOrLimit: "For pure organic pigments & high-jetness blacks, use DISPERBYK-2061 (or pair 5% 2060 + 5.1% 2061 on Ultramarine PB29).",
    pdfLinks: [
      { label: "2060 TDS", path: "/PDFs/surfactants/BYK/2060 based/TDS_DISPERBYK-2060_EN.pdf" },
      { label: "L-SF 12 Formulations", path: "/PDFs/surfactants/BYK/2060 based/FORMULATION-DISPERBYK-2060_EN.pdf" },
    ],
  },
  {
    id: "byk-disperbyk-2061",
    name: "DISPERBYK®-2061",
    supplier: "BYK-Chemie GmbH (BYK India, Thane)",
    supplierGroup: "BYK",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL ORGANIC & CARBON BLACK · VOC- & APEO-FREE",
    ionicType: "Non-Ionic",
    roleClass: "100% Active Modified Polyether Dispersant",
    chemistryAndSpecs:
      "Modified polyether · 100% active liquid · Density 1.08 g/ml · VOC-free (< 1,500 ppm) & APEO-free",
    waterVsAlkyd:
      "Produces universal glycol-free or glycol-containing organic & carbon black concentrates compatible with aqueous dispersions, waterborne alkyds, AND solvent long-oil alkyd / TPA enamels.",
    pigmentTargets:
      "Organic yellows/oranges/reds/violets/blues/greens (PY74, PY83, PY138, PO5, PO36, PO67, PR112, PR254, PR122, PV19, PB15:2, PB15:4, PG7) and Carbon Blacks (Elftex 415, Raven 410, Lamp Black 101, Monarch 120).",
    dosageGuide: "Organic pigments: 10–40% as-supplied on pigment (L-SF 14: 10–35%) · Carbon blacks: 20–50% on pigment (L-SF 14: 30–40%).",
    incorporationAndOrder: "Pre-mix Water + Preservative + BYK-1640 (0.4–0.7%) + DISPERBYK-2061 (+ 10–15% Blanc Fixe micro filler on hard organics/lamp black) → bead-mill → let down 0.1–0.2% BYK-1640 + balance water.",
    coAdditivesUsed: "Blanc Fixe micro (Venator, 10–15% precipitated BaSO₄ filler for flow/stability), BYK-1640 split defoamer.",
    warningOrLimit: "TDS requires pre-mixing water + 2061 thoroughly before pigment addition; no negative impact on paint drying or viscosity.",
    pdfLinks: [
      { label: "2061 TDS", path: "/PDFs/surfactants/BYK/2060 based/TDS_DISPERBYK-2061_EN.pdf" },
      { label: "L-SF 14 Formulations", path: "/PDFs/surfactants/BYK/2060 based/FORMULATION-DISPERBYK-2061_EN.pdf" },
    ],
  },
  {
    id: "byk-disperbyk-2062",
    name: "DISPERBYK®-2062",
    supplier: "BYK-Chemie GmbH (BYK India, Thane)",
    supplierGroup: "BYK",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL INORGANIC SALT COPOLYMER · VOC/APEO-FREE",
    ionicType: "Amphoteric / Salt",
    roleClass: "100% Active Salt of Copolymer w/ Pigment-Affinic Groups",
    chemistryAndSpecs:
      "Salt of a copolymer · 100% active · Amine value 65 mg KOH/g · Acid value 65 mg KOH/g · Density 1.04 g/ml · Flash point > 150 °C · VOC-free (< 1,500 ppm) & APEO-free",
    waterVsAlkyd:
      "Waterborne & glycol-containing universal concentrates tinting aqueous emulsions/alkyds and solventborne long-oil alkyd coatings (odor-free/high-solids) & TPA.",
    pigmentTargets: "Primarily Inorganic pigments (PW6 65%, PY42 55%, PY184 50%, PR101 60%, PG17 60%, PBk33 60%); also selected organics & blacks.",
    dosageGuide: "L-SF 13 starting formulation: 5.0–10.0% solids on pigment (3.0–5.8% as-supplied on total paste).",
    incorporationAndOrder: "Premix Water + Preservative + BYK-1640 (0.5%) + DISPERBYK-2062 + OPTIGEL-WX (0.5%) → bead/dissolver grind → add 0.2–0.3% BYK-1640 + balance water.",
    coAdditivesUsed: "OPTIGEL-WX (0.5%), BYK-1640 (0.5% grind + 0.2–0.3% letdown).",
    warningOrLimit: "Amine/Acid value = 65/65 balanced salt — test interaction before combining with strongly acidic resins.",
    pdfLinks: [
      { label: "2062 TDS", path: "/PDFs/surfactants/BYK/2060 based/TDS_DISPERBYK-2062_EN.pdf" },
      { label: "L-SF 13 Formulations", path: "/PDFs/surfactants/BYK/2060 based/FORMULATION-DISPERBYK-2062_EN.pdf" },
    ],
  },
  {
    id: "byk-disperbyk-190",
    name: "DISPERBYK®-190",
    supplier: "BYK-Chemie GmbH (BYK India, Thane)",
    supplierGroup: "BYK",
    suitability: "WATER",
    suitabilityBadge: "WB BINDER-FREE STANDARD (ALL PIGMENTS) · VOC-FREE",
    ionicType: "Polymeric / Mixed",
    roleClass: "40% Active Polyether-Modified SMA Steric Dispersant",
    chemistryAndSpecs:
      "Aqueous solution of polyether-modified styrene-maleic anhydride copolymer · 40% NVM in water · Density 1.06 g/cm³ · AV 10 / Amine 1 mg KOH/g · VOC-free (< 1,500 ppm) · Shelf life 60 months",
    waterVsAlkyd:
      "WATERBORNE STANDARD (coatings, printing inks, adhesives) — NOT positioned as solventborne alkyd universal (use 2060/2061/2062 for universal POS!).",
    pigmentTargets: "All aqueous binder-free concentrates: PW6 (70%), PY42 (55%), PR101 (60%), PY74/83/154, PO36, PR170/254/122, PV19/23, PB15:2, PG7, high-surface PBk7 FW200/FW285 (15%) & Monarch 1100 (22%).",
    dosageGuide: "As-supplied on pigment (coatings): TiO₂ 10–12% · Inorganics 20–30% · Organics 30–75% · Carbon Black 130–150% · Fillers 1–3%. (L-SF 4 active solids: 5% PW6 → 70% PBk7!).",
    incorporationAndOrder: "CRITICAL TDS RULE: Grind ONLY in water — WITHOUT binders, amines, or co-solvents! Homogeneously mix 190 + water + 1% BYK-021 (+ 0.5% OPTIGEL-WX for inorg) before pigment.",
    coAdditivesUsed: "BYK-021 defoamer (1.0%), OPTIGEL-WX (0.5% for PW6, PY42, PR101), preservative (0.1%).",
    warningOrLimit: "Store < 50 °C; if turbid/separated below 0 °C, warm to 20 °C and stir. Do not add amines or co-solvents into the grind stage.",
    pdfLinks: [
      { label: "190 TDS", path: "/PDFs/surfactants/BYK/TDS_DISPERBYK-190_EN.pdf" },
      { label: "L-SF 4 Formulations", path: "/PDFs/surfactants/BYK/DISPERBYK-190-FORMULATION.pdf" },
      { label: "DISPERBYK SDS", path: "/PDFs/surfactants/BYK/disperbyk-sds.pdf" },
    ],
  },

  // === ELEMENTIS SPECIALTIES ===
  {
    id: "elementis-nuosperse-2000",
    name: "NUOSPERSE® 2000",
    supplier: "Elementis Specialties",
    supplierGroup: "ELEMENTIS",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL ROUTE B · DISPERSANT + HUMECTANT IN ONE (NO-VOC)",
    ionicType: "Hybrid Carrier",
    roleClass: "73% Active Dispersant + Glycol-Replacing Humectant",
    chemistryAndSpecs:
      "Blend of anionic and non-ionic surfactants combined with humectants in water · 73% active content · Clear liquid · NO-VOC",
    waterVsAlkyd:
      "TRUE UNIVERSAL NO-VOC: Replaces standard ethylene/propylene glycol while maintaining compatibility in both waterborne latex and solventborne alkyd base paints.",
    pigmentTargets: "Full 9-pigment Table 8 set: PR101 (60%), PY42 (60%), PR122 (32%), PB15:4 (40%), PG36 (55%), PR254 (50%), PW6 (60%), PY97 (40%), Special Black 250 (40%).",
    dosageGuide: "Dispersion minimum reached at 2–7.5%, BUT 15–20% (13–15% in Table 8) on total concentrate is needed for full open-time / anti-dry-out resistance without extra glycol!",
    incorporationAndOrder: "Add NUOSPERSE 2000 + water + defoamer (0.5%) BEFORE pigment/extender (no other glycol needed!). Pair w/ RHEOLATE FX 1070 (0.7–3.0%) on PR254, PW6, PY97, Black.",
    coAdditivesUsed: "RHEOLATE FX 1070 (0.7–3.0%), ASP 170 (6% on PG36), optional NUOSPERSE FX 610 (viscosity reducer on CB/hydrophilic pigments) or 2006 / FX 600.",
    warningOrLimit: "Part of Elementis's Top-5 Immediate Procurement List (`Required Addititves.docx`): simple single-additive Route B system.",
    pdfLinks: [
      { label: "NUOSPERSE 2000 Leaflet", path: "/PDFs/surfactants/Elementis/NUOSPERSE_2000.pdf" },
      { label: "Elementis MC Guide (Table 8)", path: "/PDFs/surfactants/Elementis/Elementis MC.pdf" },
    ],
  },
  {
    id: "elementis-nuosperse-2008",
    name: "NUOSPERSE® 2008",
    supplier: "Elementis Specialties",
    supplierGroup: "ELEMENTIS",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL ROUTE A · ELECTRO-NEUTRAL ALKYD BRIDGE · 100% ACTIVE",
    ionicType: "Polymeric / Mixed",
    roleClass: "100% Active NO-VOC Multifunctional Universal Bridge",
    chemistryAndSpecs:
      "Electro-neutral polymeric multi-functional surfactant · 100% active · NO-VOC · Density ~1.04 g/ml · Viscosity ~750 mPa·s @ 25 °C · pH 6.5–7.5 (3% water) · Soluble in water, EG & xylene!",
    waterVsAlkyd:
      "THE CRITICAL SOLVENT-PAINT BRIDGE in Elementis Table 7 (Universal NO-VOC): soluble in BOTH water/glycol and xylene, enabling aqueous concentrates to tint solvent alkyd bases cleanly!",
    pigmentTargets: "Works on acidic, neutral & basic pigments (all 13 Table 7 pigments + TiO₂/inorg/org/black concentrates) and base-paint post-addition.",
    dosageGuide: "Universal/WB pigment concentrates: 1.0–5.0% (Table 7 uses 2.0–3.0%) · Waterborne paints: 0.1–0.5% · W/ NUOSPERSE 2006 [4:1 ratio] for hydrophobic/hydrophilic balance.",
    incorporationAndOrder: "Add prior to grinding stage alongside FN 260 + FX 610 (Table 7), or mix into base paint to stop rub-out and color float.",
    coAdditivesUsed: "NUOSPERSE FN 260 + NUOSPERSE FX 610 (Route A), or 4:1 with NUOSPERSE 2006.",
    warningOrLimit: "Part of Elementis Top-5 Immediate Procurement List (`Required Addititves.docx`): omitting 2008 turns Route A into WB-only instead of Universal!",
    pdfLinks: [
      { label: "NUOSPERSE 2008 TDS", path: "/PDFs/surfactants/Elementis/NUOSPERSE_2008.pdf" },
      { label: "Elementis MC Guide (Table 7)", path: "/PDFs/surfactants/Elementis/Elementis MC.pdf" },
    ],
  },
  {
    id: "elementis-fn260-fn265",
    name: "NUOSPERSE® FN 260 & FN 265",
    supplier: "Elementis Specialties",
    supplierGroup: "ELEMENTIS",
    suitability: "UNIVERSAL",
    suitabilityBadge: "APE-FREE NON-IONIC WETTER · NP-10E 1:1 REPLACEMENT · LOW FOAM",
    ionicType: "Non-Ionic",
    roleClass: "Primary Amphiphilic Nonionic Wetting Agent & Emulsifier",
    chemistryAndSpecs:
      "FN 260: ~100% active clear liquid @ 40 °C, viscosity ~500 mPa·s, pH 5–7, flash >100 °C, EU labelling-free · FN 265: ~90% active in water (~300 mPa·s, density ~1.015), VOC compliant.",
    waterVsAlkyd:
      "Core wetting agent in BOTH Waterborne solvent-free (Table 2) AND Universal NO-VOC (Table 7) colorants. Emulsifies polar/alkyd interfaces without APE aquatic toxicity.",
    pigmentTargets: "Nearly all 13 pigments (highest percentages on hydrophobic organics: PG7 9.5–9.8%, PB15:2/3 5.5–7%, PR122 5.5–8%, PY74 6–7.3%, Monarch 120 7.2%).",
    dosageGuide: "1:1 direct drop-in replacement for NP-10E · 2–15% in pigment concentrates (Table 2/7: 1.5–9.8%) · 0.1–0.6% in coatings.",
    incorporationAndOrder: "Add prior to pigment addition and dispersion. FN 260 & FN 265 are 1:1 interchangeable (stock FN 260 first; FN 265 is phase-2/more fluid 90% in-water version).",
    coAdditivesUsed: "Pairs w/ NUOSPERSE FX 610 (WB) or FX 610 + 2008 (Universal).",
    warningOrLimit: "TDS Key Benefit: DESTABILIZES FOAM → lowers defoamer demand! Note: FN 265 may solidify < 4 °C or haze/layer — warm to room temp/35 °C and stir well before use.",
    pdfLinks: [
      { label: "FN 260 TDS", path: "/PDFs/surfactants/Elementis/NUOSPERSE_FN_260.pdf" },
      { label: "FN 265 TDS", path: "/PDFs/surfactants/Elementis/NUOSPERSE_FN_265.pdf" },
    ],
  },
  {
    id: "elementis-fx610-fx600",
    name: "NUOSPERSE® FX 610 & NUOSPERSE® FX 600",
    supplier: "Elementis Specialties",
    supplierGroup: "ELEMENTIS",
    suitability: "WATER",
    suitabilityBadge: "NO-VOC POLYMERIC CO-DISPERSANTS · WB & UNIVERSAL ROUTE A",
    ionicType: "Polymeric / Mixed",
    roleClass: "25% Active Multifunctional Polymeric Stabilizers",
    chemistryAndSpecs:
      "FX 610: ~25% active, pH 8.5–10.0, < 100 mPa·s (ultra-fluid!), NO-VOC · FX 600: ~25% active, pH 8.5–9.5 (buffers pH), ~1,600 mPa·s, free of organic solvents.",
    waterVsAlkyd:
      "FX 610 is primary co-dispersant in BOTH Table 2 (WB) and Table 7 (Universal w/ FN 260 + 2008), plus waterborne alkyd paints. FX 600 pairs w/ FX 365 for WB industrial/protective.",
    pigmentTargets: "Strong adsorption on TiO₂ (PW6), Iron Oxides (PY42, PR101) AND organics (PR112, PR122, PV19, PV23, PB15, PG7, CB) & extenders.",
    dosageGuide: "FX 610: 1–10% on total concentrate (Table 2/7: 1–10%), 0.5–2% in paints · FX 600: 1–15% on concentrate (Table 4: 1–7%), 0.5–3% in inks.",
    incorporationAndOrder: "Dissolve in aqueous medium BEFORE adding pigments/extenders. Strongly drops millbase viscosity while preventing flocculation.",
    coAdditivesUsed: "FX 610 + FN 260 (+ 2008 for Universal) · FX 600 + FX 365 (+ 2008 in resin-based Table 5).",
    warningOrLimit: "FX 610 is in the Must-Order Top-5 list; FX 600 + FX 365 are only needed if expanding into WB industrial Table 4/5 concentrates.",
    pdfLinks: [
      { label: "FX 610 TDS", path: "/PDFs/surfactants/Elementis/NUOSPERSE_FX_610.pdf" },
      { label: "FX 600 TDS", path: "/PDFs/surfactants/Elementis/NUOSPERSE_FX_600.pdf" },
    ],
  },
  {
    id: "elementis-2006-fa196",
    name: "NUOSPERSE® 2006 & NUOSPERSE® FA 196",
    supplier: "Elementis Specialties",
    supplierGroup: "ELEMENTIS",
    suitability: "UNIVERSAL",
    suitabilityBadge: "COLOR ACCEPTANCE IMPROVERS & SOLVENT / ALKYD BRIDGES",
    ionicType: "Anionic",
    roleClass: "Extreme Surface-Tension Anionic Compatibilizers",
    chemistryAndSpecs:
      "2006: Organic-solvent-free anionic (62–65% anion active, 75–78% dry, ~450 mPa·s, pH 5–7) · FA 196: 100% active anionic soluble in water & most organic solvents (max 1,200 mPa·s, pH 5–6).",
    waterVsAlkyd:
      "2006 prevents paint-base surfactant adsorption in BOTH dispersion & alkyd bases (and pairs 1:4 w/ 2008). FA 196 specializes in solventborne CB/TPA and bridging universal pastes into alkyd paint.",
    pigmentTargets: "2006: Universal color-acceptance rescue & hydrophobic pigment wetting (0.1–1.0%) · FA 196: Carbon black (1%) & thermoplastic acrylics (1%).",
    dosageGuide: "Base paint color acceptance fix: 0.3–1.0% NUOSPERSE 2006 OR 0.2–0.4% NUOSPERSE FA 196 on total paint weight.",
    incorporationAndOrder: "Add into base paint prior to pigment grind for color acceptance, or combine 2006 + 2008 [1:4] / FA 196 + FN 265 in concentrates.",
    coAdditivesUsed: "Ranked in Elementis 'Declining Hydrophilicity' ladder: 2006 → FA 115 → 2008 → FN 265 → FA 196.",
    warningOrLimit: "2006 also solubilizes trace water in polar solvents and lowers spray paint electrical resistance (≤ 1.5%). FA 196 is strong in paint removers (2–6%).",
    pdfLinks: [
      { label: "NUOSPERSE 2006 TDS", path: "/PDFs/surfactants/Elementis/NUOSPERSE_2006.pdf" },
      { label: "NUOSPERSE FA 196 TDS", path: "/PDFs/surfactants/Elementis/NUOSPERSE_FA_196.pdf" },
    ],
  },
  {
    id: "elementis-ind-9850-w33",
    name: "NUOSPERSE® 9850 · W-33 · W-39 · FX 7500W · FX 365",
    supplier: "Elementis Specialties",
    supplierGroup: "ELEMENTIS",
    suitability: "SOLVENT",
    suitabilityBadge: "INDUSTRIAL WATER (7500W / W33 / FX365) & SOLVENT (9850)",
    ionicType: "Polymeric / Mixed",
    roleClass: "Industrial Specialty Concentrates (Marine / Protective / Aldehyde SB)",
    chemistryAndSpecs:
      "FX 7500W: Standalone WB industrial org/CB · W-33 / W-39: Anionic+nonionic polymeric blends · FX 365: Nonionic polymer · 9850: Solventborne industrial MPA / Aldehyde dispersant.",
    waterVsAlkyd:
      "FX 7500W, FX 365 & W-33/W-39 = Waterborne industrial. 9850 = Pure Solventborne industrial (alkyd, alkyd-melamine, epoxy-polyamide w/ MPA & BENTONE SD-2).",
    pigmentTargets: "9850: High-loading SB concentrates up to 80% Kronos 2310 / 70% PR101 / 65% PY42 / 35% PBk7 (Table 9) & 60% Laropal-type Aldehyde resin pastes (Table 10).",
    dosageGuide: "9850 resin-free (Table 9): 13–25.8% (+ 0.3–0.5% BENTONE SD-2) · 9850 w/ 65% aldehyde resin (Table 10): 2.6–5.0% · FX 7500W: 10.8–30%.",
    incorporationAndOrder: "Check `Required Addititves.docx` note: 9850 and W-33/W-39 are outside your Zero-VOC Deco/Universal focus unless moving to SB/WB industrial lines later.",
    coAdditivesUsed: "MPA (Methoxypropylacetate), BENTONE® SD-2 organoclay (0.2–1.0%), Aldehyde/Ketone resin 65% solids.",
    warningOrLimit: "Do not buy 9850 or BENTONE SD-2 for waterborne/universal POS cans — strict industrial solventborne use only.",
    pdfLinks: [
      { label: "Elementis MC Guide (Table 3–10)", path: "/PDFs/surfactants/Elementis/Elementis MC.pdf" },
      { label: "Required Additives Priority", path: "/PDFs/surfactants/Elementis/Required Addititves.docx" },
    ],
  },

  // === EVONIK COATING ADDITIVES ===
  {
    id: "evonik-dispers-750w",
    name: "TEGO® Dispers 750 W",
    supplier: "Evonik Operations GmbH (Essen / Evonik India / DKSH)",
    supplierGroup: "EVONIK",
    suitability: "WATER",
    suitabilityBadge: "HIGH-PERFORMANCE WB & UNIVERSAL PASTES · SOLVENT-FREE",
    ionicType: "Anionic",
    roleClass: "40% Active Slightly Anionic Copolymer Stabilizer",
    chemistryAndSpecs:
      "Aqueous solution of copolymer w/ high pigment-affinity groups · ~40% active · Yellowish clear liquid · pH ~6.5 · Acid value ~15 mg KOH/g · Solvent-free & label-free · 36 mo shelf life",
    waterVsAlkyd:
      "TDS Suitability Matrix: Waterborne, Resin-free & Resin-containing Concentrates & Direct Grind = SUITABLE · Universal Pastes = PARTLY SUITABLE · Pure Solventborne = NOT SUITABLE.",
    pigmentTargets: "All pigment types, with OUTSTANDING stabilization on Inorganics (Red Oxide 4–5%, TiO₂); co-paired 1:1 w/ 760 W on PB15:1, PG7, PR112, Yellows, Magenta & Black.",
    dosageGuide: "As-supplied on pigment: Inorganics 5.0–30.0% · Organics 20.0–70.0% · Carbon Black 40.0–150.0% · Co-grind 0.5–2.0%. Master Recipes: 4–12% on total paste.",
    incorporationAndOrder: "Add to grind BEFORE dispersion. TDS CRITICAL RULE: 'The product should NOT be used as the only wetting & dispersing additive in a grind based on Pigment Black' — always pair with 760 W!",
    coAdditivesUsed: "TEGO Dispers 760 W (4–10%), Humectant 7005 (11%), TEGO ViscoPlus 3030 (0.2–4.4%), TEGO Foamex 8050 (0.5%), AMP-95 (0.2–0.5%), Biocide D6.",
    warningOrLimit: "Check stainless steel compatibility before using uncoated SS tanks for storage/transport. Keep away from freezing. (White formula swaps 750W/760W for 2% 715W + 6% 653).",
    pdfLinks: [
      { label: "750 W TDS", path: "/PDFs/surfactants/Evonik/TDS_SDS/Dispers_750_W_TDS_EN_EN_TDS_PV_52006890_en_GB_WORLD.pdf" },
      { label: "750 W SDS", path: "/PDFs/surfactants/Evonik/TDS_SDS/SDS_750W.pdf" },
      { label: "Evonik 12-Pigment Master", path: "/PDFs/surfactants/Evonik/MASTER_PIGMENT_CONSOLIDATED_DATA.pdf" },
    ],
  },
  {
    id: "evonik-dispers-760w",
    name: "TEGO® Dispers 760 W",
    supplier: "Evonik Operations GmbH (Evonik India / DKSH)",
    supplierGroup: "EVONIK",
    suitability: "WATER",
    suitabilityBadge: "NON-IONIC WETTER & CARBON BLACK JETNESS SPECIALIST · LABEL-FREE",
    ionicType: "Non-Ionic",
    roleClass: "35% Active Non-Ionic Wetting & Co-Dispersing Additive",
    chemistryAndSpecs:
      "Aqueous solution of surface-active substances & polymers w/ high pigment affinity · ~35% active · pH ~8.5 · Clear to slightly hazy liquid · Solvent-free & label-free",
    waterVsAlkyd:
      "Waterborne & Binder-free Pigment Concentrates = SUITABLE · Universal Pastes = SUITABLE (helps waterborne/universal pigment wetting!) · Pure Solventborne = NOT SUITABLE.",
    pigmentTargets: "Primary wetting & viscosity-reduction partner for Organics (PB15:1 10%, PG7 10%, Int. Yellow 10%, Orange 8%, Magenta 8%) and high-jetness Carbon Black (10%).",
    dosageGuide: "Binder-free grinding: 20.0–40.0% calculated on grind · W/ grinding resin: 1.0–5.0%. Master Recipes: 4–10% on total concentrate alongside 4–12% 750 W.",
    incorporationAndOrder: "Add to millbase BEFORE grinding. Combined 750 W + 760 W delivers optimal stabilization, highest color strength, low viscosity, and top rub-out stability.",
    coAdditivesUsed: "TEGO Dispers 750 W, TEGO Humectant 7005 (11%, 100% active VOC-free, ~300 mPa·s), TEGO ViscoPlus 3030, Foamex 8050, AMP-95.",
    warningOrLimit: "Keep away from freezing; Evonik QC spec: 4 h Sand Mill / 1 h HSD → ≥ 7 Hegman, 75–125 KU, 5% white-base wet rub-out, and 1:1 dilution density diff ≤ 0.05 g/ml.",
    pdfLinks: [
      { label: "760 W TDS", path: "/PDFs/surfactants/Evonik/TDS_SDS/Dispers_760_W_TDS_EN_EN_TDS_PV_52006226_en_GB_WORLD.pdf" },
      { label: "Humectant 7005 TDS", path: "/PDFs/surfactants/Evonik/TDS_SDS/Humectant_7005_TDS_EN_EN_TDS_PV_52049251_en_GB_WORLD.pdf" },
      { label: "Evonik Guidelines", path: "/PDFs/surfactants/Evonik/FORMULATIONS/Guidelines.pdf" },
    ],
  },
];

export const CO_ADDITIVES_FROM_FOLDER: CoAdditiveRow[] = [
  {
    name: "ASP® 170 (Hydrous Kaolin)",
    category: "Filler / Extender",
    chemistryAndRole: "Hydrous aluminum silicate extender & rheological stabilizer for tough organics / glycol control",
    dosageInFolder: "8.0% (PR122), 15.0% (PV23), 6.0% (Elementis PG36), 15.0% (Delta F7 PR254/PY74/PV23/PBk7)",
    whereSeen: "ADD-6245 Bulletin, Delta Formulations 7, Elementis Table 8",
  },
  {
    name: "Blanc Fixe micro (Venator)",
    category: "Filler / Extender",
    chemistryAndRole: "Ultrafine synthetic barium sulfate (BaSO₄) spacer filler supporting optical efficiency & mill consistency",
    dosageInFolder: "10.0% (PY74, PR112, PR254, PV19, PB15:4, PG7) · 15.0% (Lamp Black 101)",
    whereSeen: "BYK DISPERBYK-2061 Starting Formulations (L-SF 14)",
  },
  {
    name: "RHEOLATE® FX 1070 (Elementis)",
    category: "Thickener / Anti-Settle",
    chemistryAndRole: "40% active NO-VOC polyether polyurethane associative high-shear (NiSAT) thickener (10–20 Pa·s) — Newtonian flow",
    dosageInFolder: "0.3–3.0% (TiO₂, PY42, PR101, PR254, PY97, Special Black 250; up to 4.0% on PG36 FX600)",
    whereSeen: "Elementis MC Guide (Table 2, 4, 7, 8) + RHEOLATE_FX_1070.pdf",
  },
  {
    name: "TEGO® ViscoPlus 3030 (Evonik)",
    category: "Thickener / Anti-Settle",
    chemistryAndRole: "60% active non-ionic APEO/tin-free polyurethane thickener with strong pseudoplastic (shear-thinning) body",
    dosageInFolder: "0.1–1.5% typical (Master uses 0.2–0.4% most pigments; 2.2–4.4% on Orange/Magenta/PR254)",
    whereSeen: "Evonik Master Matrix + ViscoPlus_3030_TDS.pdf",
  },
  {
    name: "OPTIGEL-WX / OPTIGEL SH & Bentone 27 / SD-2",
    category: "Thickener / Anti-Settle",
    chemistryAndRole: "Clay anti-settling agents: Optigel-WX/SH (aqueous/universal), Bentone 27 (solvent & ADD-6245 oxides), BENTONE SD-2 (MPA SB)",
    dosageInFolder: "0.5% Optigel-WX (BYK 190/2060/2062) · 0.3–0.4% Bentone (ADD-6245) · 1.0% Bentone 27 (Delta F1/F2)",
    whereSeen: "BYK L-SF 4/12/13, ADD-6245, Delta F1/F2/F3, Elementis Table 9/10",
  },
  {
    name: "Aerosil® 200 (Evonik)",
    category: "Thickener / Anti-Settle",
    chemistryAndRole: "Hydrophilic fumed silica thixotrope for solventborne long-oil alkyd concentrates",
    dosageInFolder: "0.3% (F5) to 0.72–1.98% (F4) alongside Exkin 2 anti-skinning",
    whereSeen: "Delta Solvent Base MC F4 (DC 4207) & F5 (DC 4002)",
  },
  {
    name: "BYK-1640 · BYK-021 · TEGO Foamex 8050 · DELTA-FC 1525/1590 · SP 11241 · ADD-2524",
    category: "Defoamer",
    chemistryAndRole: "Process & letdown defoamers across BYK, Evonik, Delta & ADD pigment concentrates",
    dosageInFolder: "0.15–0.3% ADD-2524 · 0.5% Foamex 8050 · 0.5–0.7% BYK-1640 split · 1.0% BYK-021 · 0.5–2.7% FC 1525/1590 / SP 11241",
    whereSeen: "BYK L-SF 4/12/13/14, Evonik Master, Delta F6/F7/2025 PPTX, ADD-6245",
  },
  {
    name: "TEGO Humectant 7005 · BYKETOL-PC · DELTA-S 5800 · NaOH 25% / AMP-95 / DELTA-S 95",
    category: "Humectant / Neutralizer",
    chemistryAndRole: "VOC-free anti-dryout humectants & pH neutralizers (pH 8.0–9.0 activation + open-nozzle stability)",
    dosageInFolder: "7005: 11% (5–15% TDS) · BYKETOL-PC: 5% · NaOH 25%: 0.8–2.6% · AMP-95: 0.2–0.5% · KOH / DMAE: 0.1–1.0%",
    whereSeen: "Evonik TDS/Formulations, BYK L-SF 12, Delta Universal Tips, ADD-6245",
  },
];

export const VENDOR_RECIPE_SETS: VendorRecipeSet[] = [
  {
    id: "delta-add-zero-voc",
    tabLabel: "ADD-6245 & Delta F7 (Zero-VOC Universal)",
    title: "Zero-VOC Universal Concentrates: ADD-6245 (PEG 300) & DELTA-S® 5225 Formulations 7 (TPM + PEG 200)",
    supplier: "ADD Additives Netherlands + Delta Specialties",
    systemType: "Universal",
    summary:
      "Your core Zero-VOC architectural universal recipes (< 750 ppm VOC). Neutralize ADD-6245 or DELTA-S 5225 with 25% NaOH to pH 8.0–8.5 until clear red-transparent before adding pigment.",
    columns: {
      dispersantLabel: "Dispersant %",
      coDispersantLabel: "Special Co-Additive",
      carrierLabel: "Glycol / Humectant %",
      neutralizerLabel: "NaOH 25%",
      defoamerLabel: "Defoamer + Biocide",
      thickenerFillerLabel: "Clay / Filler %",
    },
    rows: [
      { pigment: "TiO₂ (Kronos 2310)", ci: "PW6", pigmentPct: 60.0, dispersantPct: 6.5, coDispersantPct: "ADD-6245", waterPct: "19.8", carrierPct: "PEG300 12.0", neutralizerPct: "1.0", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "0.3 Bentone 27", additiveOnPigmentPct: "10.83%" },
      { pigment: "Yellow Oxide (Bayferrox 3910)", ci: "PY42", pigmentPct: 54.0, dispersantPct: 5.0, coDispersantPct: "ADD-6245", waterPct: "27.5", carrierPct: "PEG300 12.0", neutralizerPct: "0.8", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "0.3 Bentone 27", additiveOnPigmentPct: "9.26%" },
      { pigment: "Red Oxide (Bayferrox 130M)", ci: "PR101", pigmentPct: 63.0, dispersantPct: 5.5, coDispersantPct: "ADD-6245", waterPct: "17.9", carrierPct: "PEG300 12.0", neutralizerPct: "0.8", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "0.4 Bentone 27", additiveOnPigmentPct: "8.73%" },
      { pigment: "Fast Yellow (Irgalite GO)", ci: "PY74", pigmentPct: 40.0, dispersantPct: 6.5, coDispersantPct: "ADD-6245", waterPct: "42.1", carrierPct: "PEG300 10.0", neutralizerPct: "1.0", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "—", additiveOnPigmentPct: "16.25%" },
      { pigment: "Exterior Red (Irgazin 2030)", ci: "PR254", pigmentPct: 30.0, dispersantPct: 9.8, coDispersantPct: "ADD-6245", waterPct: "46.6", carrierPct: "PEG300 12.0", neutralizerPct: "1.2", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "—", additiveOnPigmentPct: "32.67%" },
      { pigment: "Magenta (Cinquasia RT101D)", ci: "PR122", pigmentPct: 15.0, dispersantPct: 10.0, coDispersantPct: "ADD-6245", waterPct: "55.1", carrierPct: "PEG300 10.0", neutralizerPct: "1.5", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "8.0 ASP 170 (mandatory)", additiveOnPigmentPct: "66.67%" },
      { pigment: "Violet (Cromophtal GT)", ci: "PV23", pigmentPct: 10.0, dispersantPct: 10.0, coDispersantPct: "ADD-6245", waterPct: "52.6", carrierPct: "PEG300 10.0", neutralizerPct: "2.0", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "15.0 ASP 170", additiveOnPigmentPct: "100.0%" },
      { pigment: "Fast Blue GS (Irgalite PG)", ci: "PB15:3", pigmentPct: 39.0, dispersantPct: 10.0, coDispersantPct: "ADD-6245", waterPct: "39.1", carrierPct: "PEG300 10.0", neutralizerPct: "1.5", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "—", additiveOnPigmentPct: "25.64%" },
      { pigment: "Black (Lamp Black 101)", ci: "PBk7", pigmentPct: 30.0, dispersantPct: 7.5, coDispersantPct: "ADD-6245", waterPct: "50.6", carrierPct: "PEG300 10.0", neutralizerPct: "1.1", defoamerPct: "0.3 ADD-2524 + 0.1 Bio", thickenerFillerPct: "0.4 Bentone 27", additiveOnPigmentPct: "25.00%" },
      { pigment: "F7 Fast Blue GS (DELTA-S)", ci: "PB15:3", pigmentPct: 39.0, dispersantPct: 10.0, coDispersantPct: "DELTA-S 5225", waterPct: "38.5", carrierPct: "TPM 5 + PEG200 5", neutralizerPct: "1.5", defoamerPct: "1.0 FC 1525", thickenerFillerPct: "—", additiveOnPigmentPct: "25.64%" },
      { pigment: "F7 Red Oxide (DELTA-S)", ci: "PR101", pigmentPct: 63.0, dispersantPct: 6.5, coDispersantPct: "DELTA-S 5225", waterPct: "12.6", carrierPct: "TPM 2.5 + PEG200 13.3", neutralizerPct: "1.0", defoamerPct: "0.8 FC 1525", thickenerFillerPct: "0.3 Anti-Settle", additiveOnPigmentPct: "10.32%" },
      { pigment: "F7 Exterior Red (DELTA-S)", ci: "PR254", pigmentPct: 20.5, dispersantPct: 4.1, coDispersantPct: "DELTA-S 5225", waterPct: "33.0", carrierPct: "TPM 12.5 + PEG200 13", neutralizerPct: "0.9", defoamerPct: "1.0 FC 1525", thickenerFillerPct: "15.0 Kaolin", additiveOnPigmentPct: "20.00%" },
      { pigment: "F7 Fast Yellow (DELTA-S)", ci: "PY74", pigmentPct: 19.4, dispersantPct: 4.0, coDispersantPct: "DELTA-S 5225", waterPct: "35.3", carrierPct: "TPM 12.5 + PEG200 12", neutralizerPct: "0.8", defoamerPct: "1.0 FC 1525", thickenerFillerPct: "15.0 Kaolin", additiveOnPigmentPct: "20.62%" },
    ],
    sourcePdf: { label: "Delta + ADD Master Reference (12 p.)", path: "/PDFs/surfactants/Delta_ADD/Add_Delta_formualtions_MASTER.pdf" },
  },
  {
    id: "delta-f6-2025-trials",
    tabLabel: "Delta F6 & 2025 PG7 / Printex / Glycol-Free",
    title: "Delta F6 In-Plant (MEG) + 2025 Side-by-Side Trials (5225 vs DC 4075 vs DC 4073 vs DC 4296 + SP 11223)",
    supplier: "Delta Specialties",
    systemType: "Universal",
    summary:
      "Formulation 6 (MEG standard) plus 2025 lab head-to-head viscosity & Leneta card rub-out ΔE comparing DELTA-S 5225, DC 4075, DC 4073, DC 4296, and Glycol-Free SP 11223.",
    columns: {
      dispersantLabel: "Delta Dispersant %",
      coDispersantLabel: "Grade / Test",
      carrierLabel: "Glycol %",
      neutralizerLabel: "NaOH 25%",
      defoamerLabel: "Defoamer %",
      thickenerFillerLabel: "Anti-Settle / Visc & ΔE",
    },
    rows: [
      { pigment: "F6 Fast Yellow (OA 37, BET 17)", ci: "PY74", pigmentPct: 40.0, dispersantPct: 6.5, coDispersantPct: "DELTA-S 5225", waterPct: "33.3", carrierPct: "MEG 18.0", neutralizerPct: "1.0", defoamerPct: "1.0 FC 1525 + 0.2 Pres", thickenerFillerPct: "16.25% add/pig", additiveOnPigmentPct: "16.25%" },
      { pigment: "F6 Interior Red (BET 30)", ci: "PR112", pigmentPct: 30.0, dispersantPct: 17.0, coDispersantPct: "DELTA-S 5225", waterPct: "38.2", carrierPct: "MEG 11.0", neutralizerPct: "2.6", defoamerPct: "1.0 FC 1525 + 0.2 Pres", thickenerFillerPct: "56.67% add/pig (high!)", additiveOnPigmentPct: "56.67%" },
      { pigment: "F6 HT Green (BET 44)", ci: "PG7", pigmentPct: 39.0, dispersantPct: 10.0, coDispersantPct: "DELTA-S 5225", waterPct: "32.3", carrierPct: "MEG 16.0", neutralizerPct: "1.5", defoamerPct: "1.0 FC 1525 + 0.2 Pres", thickenerFillerPct: "25.64% add/pig", additiveOnPigmentPct: "25.64%" },
      { pigment: "F6 Yellow Oxide (OA 34)", ci: "PY42", pigmentPct: 55.0, dispersantPct: 7.7, coDispersantPct: "DELTA-S 5225", waterPct: "16.9", carrierPct: "MEG 18.0", neutralizerPct: "1.1", defoamerPct: "0.8 FC 1525 + 0.2 Pres", thickenerFillerPct: "0.3 Anti-Settle · 1,320 mPa·s", additiveOnPigmentPct: "14.00%" },
      { pigment: "F6 Red Oxide (OA 26)", ci: "PR101", pigmentPct: 64.0, dispersantPct: 6.6, coDispersantPct: "DELTA-S 5225", waterPct: "11.8", carrierPct: "MEG 15.3", neutralizerPct: "1.0", defoamerPct: "0.8 FC 1525 + 0.3 Pres", thickenerFillerPct: "0.3 Anti-Settle · 10.31%", additiveOnPigmentPct: "10.31%" },
      { pigment: "2025 PG7 Trial — DC 4075 (90%)", ci: "PG7", pigmentPct: 32.0, dispersantPct: 11.11, coDispersantPct: "Block Copolymer", waterPct: "50.69", carrierPct: "PG 5.0", neutralizerPct: "0", defoamerPct: "1.0 FC 1590", thickenerFillerPct: "1,230 mPa·s · ΔE Acr 0.69 / Alk 1.11", additiveOnPigmentPct: "31.2% act." },
      { pigment: "2025 PG7 Trial — S 5225 (100%)", ci: "PG7", pigmentPct: 32.0, dispersantPct: 10.0, coDispersantPct: "Fatty Acid Poly", waterPct: "48.6", carrierPct: "PG 5.0", neutralizerPct: "1.5", defoamerPct: "2.7 FC 1590", thickenerFillerPct: "1,864 mPa·s · ΔE Acr 1.05 / Alk 1.73", additiveOnPigmentPct: "31.2% act." },
      { pigment: "2025 Printex 300 — DC 4075", ci: "PBk7", pigmentPct: 25.0, dispersantPct: 8.5, coDispersantPct: "Block Copolymer", waterPct: "60.3", carrierPct: "PG 5.0", neutralizerPct: "0", defoamerPct: "1.0 FC 1590", thickenerFillerPct: "0.2 WBS · 665→850 mPa·s · ΔE 0.64/3.37", additiveOnPigmentPct: "30.6% act." },
      { pigment: "2025 Printex 300 — S 5225", ci: "PBk7", pigmentPct: 20.0, dispersantPct: 8.5, coDispersantPct: "Fatty Acid Poly", waterPct: "64.02", carrierPct: "PG 5.0", neutralizerPct: "1.28", defoamerPct: "1.0 FC 1590", thickenerFillerPct: "0.2 WBS · 1,075→1,200 mPa·s (Best Alk ΔE)", additiveOnPigmentPct: "42.5%" },
      { pigment: "2025 Glycol-Free — SP 11223 (PB15:3)", ci: "PB15:3", pigmentPct: 35.0, dispersantPct: 35.0, coDispersantPct: "40% Polymeric", waterPct: "28.9", carrierPct: "0% Glycol!", neutralizerPct: "0", defoamerPct: "1.0 SP 11241 + 0.1 Pres", thickenerFillerPct: "1,312→1,188 mPa·s (200h 60°C) · ΔE 0.48", additiveOnPigmentPct: "40% act." },
      { pigment: "2025 Glycol-Free — SP 11223 (PR101)", ci: "PR101", pigmentPct: 60.0, dispersantPct: 15.0, coDispersantPct: "40% Polymeric", waterPct: "23.75", carrierPct: "0% Glycol!", neutralizerPct: "0", defoamerPct: "1.0 SP 11241 + 0.1 Pres", thickenerFillerPct: "0.15 HEC · 1,620 mPa·s · ΔE 0.63", additiveOnPigmentPct: "10% act." },
    ],
    sourcePdf: { label: "Colorants Universal 2025 PPTX", path: "/PDFs/delta/Colorants Universal.pptx.pdf" },
  },
  {
    id: "evonik-master-12",
    tabLabel: "Evonik Master Matrix (750 W + 760 W)",
    title: "Evonik Waterborne Concentrates: TEGO® Dispers 750 W + 760 W + Humectant 7005 + ViscoPlus 3030",
    supplier: "Evonik Operations GmbH",
    systemType: "Waterborne",
    summary:
      "Complete 12-pigment master sheet. Process via 4 h Sand Mill (or 1 h HSD), Hegman ≥ 7, 75–125 KU, 5% tint rub-out, and 1 month @ 50 °C oven QC. (White swaps 750W/760W for 2% 715W + 6% 653.)",
    columns: {
      dispersantLabel: "Dispers 750 W",
      coDispersantLabel: "Dispers 760 W",
      carrierLabel: "Humectant 7005 / PEG",
      neutralizerLabel: "AMP-95",
      defoamerLabel: "Foamex 8050 + D6",
      thickenerFillerLabel: "ViscoPlus 3030 %",
    },
    rows: [
      { pigment: "Phthalo Blue 15:1", ci: "PB15:1", pigmentPct: 45.0, dispersantPct: 12.0, coDispersantPct: "10.0%", waterPct: "20.5", carrierPct: "7005: 11.0", neutralizerPct: "0.5", defoamerPct: "0.5 + 0.3", thickenerFillerPct: "0.2", additiveOnPigmentPct: "48.9% (as-supp)" },
      { pigment: "PR 112 Red", ci: "PR112", pigmentPct: 35.0, dispersantPct: 10.0, coDispersantPct: "5.0%", waterPct: "37.3", carrierPct: "7005: 11.0", neutralizerPct: "0.3", defoamerPct: "0.5 + 0.2", thickenerFillerPct: "0.2", additiveOnPigmentPct: "42.9%" },
      { pigment: "Magenta (PR122)", ci: "PR122", pigmentPct: 22.0, dispersantPct: 8.0, coDispersantPct: "8.0%", waterPct: "47.5", carrierPct: "7005: 11.0", neutralizerPct: "0.2", defoamerPct: "0.5 + 0.3", thickenerFillerPct: "2.5", additiveOnPigmentPct: "72.7%" },
      { pigment: "Interior Yellow", ci: "PY", pigmentPct: 40.0, dispersantPct: 10.0, coDispersantPct: "10.0%", waterPct: "27.75", carrierPct: "7005: 11.0", neutralizerPct: "0.3", defoamerPct: "0.5 + 0.2", thickenerFillerPct: "0.25", additiveOnPigmentPct: "50.0%" },
      { pigment: "Phthalo Green", ci: "PG7", pigmentPct: 45.0, dispersantPct: 10.0, coDispersantPct: "10.0%", waterPct: "22.7", carrierPct: "7005: 11.0", neutralizerPct: "0.2", defoamerPct: "0.5 + 0.3", thickenerFillerPct: "0.3", additiveOnPigmentPct: "44.4%" },
      { pigment: "PR 254 Exterior Red", ci: "PR254", pigmentPct: 25.0, dispersantPct: 8.0, coDispersantPct: "4.0%", waterPct: "46.9", carrierPct: "7005: 11.0", neutralizerPct: "0.2", defoamerPct: "0.5 + 0.0", thickenerFillerPct: "4.4", additiveOnPigmentPct: "48.0%" },
      { pigment: "Orange", ci: "PO", pigmentPct: 25.0, dispersantPct: 8.0, coDispersantPct: "8.0%", waterPct: "45.0", carrierPct: "7005: 11.0", neutralizerPct: "0.3", defoamerPct: "0.5 + 0.0", thickenerFillerPct: "2.2", additiveOnPigmentPct: "64.0%" },
      { pigment: "Bright Yellow", ci: "PY", pigmentPct: 45.0, dispersantPct: 10.0, coDispersantPct: "4.0%", waterPct: "28.6", carrierPct: "7005: 11.0", neutralizerPct: "0.3", defoamerPct: "0.5 + 0.2", thickenerFillerPct: "0.4", additiveOnPigmentPct: "31.1%" },
      { pigment: "Red Oxide 1 / 2", ci: "PR101", pigmentPct: 65.0, dispersantPct: 4.0, coDispersantPct: "4.0% (or 5+5)", waterPct: "14.8", carrierPct: "7005: 11.0", neutralizerPct: "0.2", defoamerPct: "0.5 + 0.3", thickenerFillerPct: "0.2", additiveOnPigmentPct: "12.3–15.4%" },
      { pigment: "White (TiO₂)", ci: "PW6", pigmentPct: 65.0, dispersantPct: 2.0, coDispersantPct: "6.0% (715W+653)", waterPct: "15.22", carrierPct: "PEG400: 11.0", neutralizerPct: "—", defoamerPct: "0.5 + 0.0", thickenerFillerPct: "0.28", additiveOnPigmentPct: "12.3%" },
      { pigment: "Black (PB7)", ci: "PBk7", pigmentPct: 40.0, dispersantPct: 10.0, coDispersantPct: "10.0%", waterPct: "28.0", carrierPct: "PEG400: 11.0", neutralizerPct: "0.5", defoamerPct: "0.5 + 0.0", thickenerFillerPct: "—", additiveOnPigmentPct: "50.0%" },
    ],
    sourcePdf: { label: "Evonik Consolidated 12-Pigment Sheet", path: "/PDFs/surfactants/Evonik/MASTER_PIGMENT_CONSOLIDATED_DATA.pdf" },
  },
  {
    id: "elementis-universal-wb",
    tabLabel: "Elementis Route A & Route B (NO-VOC Universal)",
    title: "Elementis Universal NO-VOC: Route A (FN 260 + FX 610 + 2008) & Route B (NUOSPERSE® 2000)",
    supplier: "Elementis Specialties",
    systemType: "Universal",
    summary:
      "Two NO-VOC universal architectures from Elementis MC Guide (Table 7 & Table 8). Route A bridges alkyds via NUOSPERSE 2008; Route B uses NUOSPERSE 2000 alone to replace glycol + dispersant.",
    columns: {
      dispersantLabel: "Main Dispersant",
      coDispersantLabel: "Co-Dispersant / Bridge",
      carrierLabel: "Humectant %",
      neutralizerLabel: "KOH",
      defoamerLabel: "Defoamer %",
      thickenerFillerLabel: "RHEOLATE FX 1070 / ASP",
    },
    rows: [
      { pigment: "Route A · Hansa Yellow 2GX70", ci: "PY74", pigmentPct: 45.0, dispersantPct: 6.0, coDispersantPct: "2.0 FX610 + 2.0 2008", waterPct: "34.4", carrierPct: "Hum 10.0", neutralizerPct: "0.2", defoamerPct: "0.4", thickenerFillerPct: "—", additiveOnPigmentPct: "22.2%" },
      { pigment: "Route A · Monarch 120 Black", ci: "PBk7", pigmentPct: 40.0, dispersantPct: 7.2, coDispersantPct: "2.5 FX610 + 3.0 2008", waterPct: "36.7", carrierPct: "Hum 10.0", neutralizerPct: "0.2", defoamerPct: "0.4", thickenerFillerPct: "—", additiveOnPigmentPct: "31.8%" },
      { pigment: "Route A · Silo 3048 Yellow Oxide", ci: "PY42", pigmentPct: 60.0, dispersantPct: 1.5, coDispersantPct: "6.5 FX610 + 2.5 2008", waterPct: "18.2", carrierPct: "Hum 10.0", neutralizerPct: "0.7", defoamerPct: "0.3", thickenerFillerPct: "0.3 FX 1070", additiveOnPigmentPct: "17.5%" },
      { pigment: "Route A · Hostaperm Green GNX", ci: "PG7", pigmentPct: 45.0, dispersantPct: 9.5, coDispersantPct: "1.0 FX610 + 2.0 2008", waterPct: "32.0", carrierPct: "Hum 10.0", neutralizerPct: "0.1", defoamerPct: "0.4", thickenerFillerPct: "—", additiveOnPigmentPct: "27.8%" },
      { pigment: "Route A · Heliogen Blue L7087", ci: "PB15:3", pigmentPct: 45.0, dispersantPct: 5.5, coDispersantPct: "1.0 FX610 + 3.0 2008", waterPct: "32.7", carrierPct: "Hum 12.0", neutralizerPct: "0.4", defoamerPct: "0.4", thickenerFillerPct: "—", additiveOnPigmentPct: "21.1%" },
      { pigment: "Route A · Bayferrox 130M", ci: "PR101", pigmentPct: 65.0, dispersantPct: 3.0, coDispersantPct: "3.0 FX610 + 2.0 2008", waterPct: "16.0", carrierPct: "Hum 10.0", neutralizerPct: "0.4", defoamerPct: "0.3", thickenerFillerPct: "0.3 FX 1070", additiveOnPigmentPct: "12.3%" },
      { pigment: "Route A · Permanent Red FGR", ci: "PR112", pigmentPct: 40.0, dispersantPct: 5.0, coDispersantPct: "5.0 FX610 + 2.0 2008", waterPct: "35.3", carrierPct: "Hum 12.0", neutralizerPct: "0.3", defoamerPct: "0.4", thickenerFillerPct: "—", additiveOnPigmentPct: "30.0%" },
      { pigment: "Route A · Tronox CR-826 TiO₂", ci: "PW6", pigmentPct: 70.0, dispersantPct: 1.5, coDispersantPct: "5.0 FX610 + 2.5 2008", waterPct: "11.5", carrierPct: "Hum 8.2", neutralizerPct: "0.5", defoamerPct: "0.3", thickenerFillerPct: "0.5 FX 1070", additiveOnPigmentPct: "12.9%" },
      { pigment: "Route A · Hostaperm Rosa E WD", ci: "PR122", pigmentPct: 35.0, dispersantPct: 5.5, coDispersantPct: "6.5 FX610 + 2.5 2008", waterPct: "38.0", carrierPct: "Hum 12.0", neutralizerPct: "0.1", defoamerPct: "0.4", thickenerFillerPct: "—", additiveOnPigmentPct: "41.4%" },
      { pigment: "Route A · Irgazin Red 3670 HD", ci: "PR254", pigmentPct: 40.0, dispersantPct: 4.0, coDispersantPct: "3.0 FX610 + 3.0 2008", waterPct: "39.4", carrierPct: "Hum 10.0", neutralizerPct: "0.2", defoamerPct: "0.4", thickenerFillerPct: "—", additiveOnPigmentPct: "25.0%" },
      { pigment: "Route B · Bayferrox 130M (Solo 2000)", ci: "PR101", pigmentPct: 60.0, dispersantPct: 15.0, coDispersantPct: "NUOSPERSE 2000", waterPct: "24.5", carrierPct: "Built-in (0% Gly)", neutralizerPct: "—", defoamerPct: "0.5", thickenerFillerPct: "—", additiveOnPigmentPct: "25.0%" },
      { pigment: "Route B · Hostaperm Green 8G", ci: "PG36", pigmentPct: 55.0, dispersantPct: 15.0, coDispersantPct: "NUOSPERSE 2000", waterPct: "23.5", carrierPct: "Built-in (0% Gly)", neutralizerPct: "—", defoamerPct: "0.5", thickenerFillerPct: "6.0 ASP 170", additiveOnPigmentPct: "27.3%" },
      { pigment: "Route B · Kronos 2310 / Black 250", ci: "PW6 / PBk7", pigmentPct: 60.0, dispersantPct: 15.0, coDispersantPct: "NUOSPERSE 2000", waterPct: "21.5 / 41.5", carrierPct: "Built-in (0% Gly)", neutralizerPct: "—", defoamerPct: "0.5", thickenerFillerPct: "3.0 FX 1070", additiveOnPigmentPct: "25–37.5%" },
    ],
    sourcePdf: { label: "Elementis MC Guide (12 p.)", path: "/PDFs/surfactants/Elementis/Elementis MC.pdf" },
  },
  {
    id: "byk-universal-wb",
    tabLabel: "BYK 2060 / 2061 (Universal) & 190 (WB)",
    title: "BYK Starting Point Formulations: DISPERBYK®-2060 (L-SF 12) · 2061 (L-SF 14) · 190 (L-SF 4)",
    supplier: "BYK-Chemie GmbH",
    systemType: "Universal",
    summary:
      "DISPERBYK-2060 targets inorganic universal pastes (w/ 5% BYKETOL-PC + 0.5% Optigel-WX); DISPERBYK-2061 handles universal organics & blacks (w/ 10–15% Blanc Fixe micro); DISPERBYK-190 is the waterborne binder-free benchmark.",
    columns: {
      dispersantLabel: "DISPERBYK %",
      coDispersantLabel: "Grade",
      carrierLabel: "Humectant / Glycol",
      neutralizerLabel: "Amine/Base",
      defoamerLabel: "Defoamer Split",
      thickenerFillerLabel: "Anti-Settle / Filler",
    },
    rows: [
      { pigment: "Kronos 2190 TiO₂", ci: "PW6", pigmentPct: 65.0, dispersantPct: 1.4, coDispersantPct: "2060 (>95%)", waterPct: "27.5", carrierPct: "BYKETOL-PC 5.0", neutralizerPct: "—", defoamerPct: "0.3+0.2 BYK-1640", thickenerFillerPct: "0.5 Optigel-WX", additiveOnPigmentPct: "2.00% solid" },
      { pigment: "Bayferrox 3910 Yellow Oxide", ci: "PY42", pigmentPct: 55.0, dispersantPct: 4.1, coDispersantPct: "2060 (>95%)", waterPct: "34.8", carrierPct: "BYKETOL-PC 5.0", neutralizerPct: "—", defoamerPct: "0.3+0.2 BYK-1640", thickenerFillerPct: "0.5 Optigel-WX", additiveOnPigmentPct: "7.10% solid" },
      { pigment: "Bayferrox 130M Red Oxide", ci: "PR101", pigmentPct: 65.0, dispersantPct: 4.8, coDispersantPct: "2060 (>95%)", waterPct: "24.1", carrierPct: "BYKETOL-PC 5.0", neutralizerPct: "—", defoamerPct: "0.3+0.2 BYK-1640", thickenerFillerPct: "0.5 Optigel-WX", additiveOnPigmentPct: "7.00% solid" },
      { pigment: "Ultramarine Blue HWR", ci: "PB29", pigmentPct: 55.0, dispersantPct: 2.9, coDispersantPct: "2060 + 2.8% 2061", waterPct: "33.2", carrierPct: "BYKETOL-PC 5.0", neutralizerPct: "—", defoamerPct: "0.3+0.2 BYK-1640", thickenerFillerPct: "0.5 Optigel-WX", additiveOnPigmentPct: "10.1% combo" },
      { pigment: "Hansa Brilliant Yellow 2GX 70", ci: "PY74", pigmentPct: 40.0, dispersantPct: 4.0, coDispersantPct: "2061 (100%)", waterPct: "45.2", carrierPct: "0% Glycol", neutralizerPct: "—", defoamerPct: "0.5+0.2 BYK-1640", thickenerFillerPct: "10.0 Blanc Fixe micro", additiveOnPigmentPct: "10.00% solid" },
      { pigment: "Permanent Red FGR 70", ci: "PR112", pigmentPct: 35.0, dispersantPct: 5.3, coDispersantPct: "2061 (100%)", waterPct: "48.9", carrierPct: "0% Glycol", neutralizerPct: "—", defoamerPct: "0.5+0.2 BYK-1640", thickenerFillerPct: "10.0 Blanc Fixe micro", additiveOnPigmentPct: "15.10% solid" },
      { pigment: "Irgazin Red L 3670 HD", ci: "PR254", pigmentPct: 35.0, dispersantPct: 5.3, coDispersantPct: "2061 (100%)", waterPct: "48.9", carrierPct: "0% Glycol", neutralizerPct: "—", defoamerPct: "0.5+0.2 BYK-1640", thickenerFillerPct: "10.0 Blanc Fixe micro", additiveOnPigmentPct: "15.10% solid" },
      { pigment: "Hostaperm Pink E (PR122)", ci: "PR122", pigmentPct: 20.0, dispersantPct: 4.0, coDispersantPct: "2061 (100%)", waterPct: "75.0", carrierPct: "0% Glycol", neutralizerPct: "—", defoamerPct: "0.7+0.2 BYK-1640", thickenerFillerPct: "—", additiveOnPigmentPct: "20.00% solid" },
      { pigment: "Heliogen Green L 8730", ci: "PG7", pigmentPct: 40.0, dispersantPct: 6.0, coDispersantPct: "2061 (100%)", waterPct: "43.2", carrierPct: "0% Glycol", neutralizerPct: "—", defoamerPct: "0.5+0.2 BYK-1640", thickenerFillerPct: "10.0 Blanc Fixe micro", additiveOnPigmentPct: "15.00% solid" },
      { pigment: "Lamp Black 101 / Monarch 120", ci: "PBk7", pigmentPct: 32.0, dispersantPct: 9.6, coDispersantPct: "2061 (100%)", waterPct: "57.8 (Monarch)", carrierPct: "0% Glycol", neutralizerPct: "—", defoamerPct: "0.4+0.1 BYK-1640", thickenerFillerPct: "15.0 Blanc Fixe (Lamp)", additiveOnPigmentPct: "30.00% solid" },
      { pigment: "WB Only · Monarch 1100 / FW200", ci: "PBk7", pigmentPct: 22.0, dispersantPct: 38.5, coDispersantPct: "190 (40% SMA)", waterPct: "38.4", carrierPct: "0% Glycol", neutralizerPct: "0 (Strict!)", defoamerPct: "1.0 BYK-021", thickenerFillerPct: "—", additiveOnPigmentPct: "70.0% solid" },
    ],
    sourcePdf: { label: "BYK-2061 Universal Formulations (L-SF 14)", path: "/PDFs/surfactants/BYK/2060 based/FORMULATION-DISPERBYK-2061_EN.pdf" },
  },
  {
    id: "solvent-alkyd-sb",
    tabLabel: "Solventborne & Alkyd Concentrates",
    title: "Solventborne & Alkyd Concentrates: Long-Oil Alkyd (F4/F5) + Industrial Aldehyde / MPA (Delta F1/F2 & Elementis 9850)",
    supplier: "Delta Specialties & Elementis",
    systemType: "Solvent / Alkyd",
    summary:
      "True solventborne / alkyd concentrates (ZERO water!). F4 & F5 use 70–72% long-oil alkyd + white spirit + Aerosil 200 + Exkin 2; F1/F2 & Elementis 9850 use Aldehyde resin (60% in Solvesso 100) + MPA + Bentone 27 / SD-2.",
    columns: {
      dispersantLabel: "Solvent Dispersant %",
      coDispersantLabel: "Grade / Synergist",
      carrierLabel: "Resin & Solvent %",
      neutralizerLabel: "Anti-Skin",
      defoamerLabel: "MPA / White Spirit",
      thickenerFillerLabel: "Silica / Organoclay",
    },
    rows: [
      { pigment: "F4 Alkyd Arch · TiO₂ PW6", ci: "PW6", pigmentPct: 60.0, dispersantPct: 1.53, coDispersantPct: "DELTA-DC 4207", waterPct: "Alkyd 72%: 24.97", carrierPct: "Zero Water", neutralizerPct: "0.50", defoamerPct: "WS 12.30%", thickenerFillerPct: "0.72 Aerosil 200", additiveOnPigmentPct: "2.55%" },
      { pigment: "F4 Alkyd Arch · Carbon Black", ci: "PBk7", pigmentPct: 30.0, dispersantPct: 2.70, coDispersantPct: "DELTA-DC 4207", waterPct: "Alkyd 72%: 37.88", carrierPct: "Zero Water", neutralizerPct: "0.50", defoamerPct: "WS 27.88%", thickenerFillerPct: "1.98 Aerosil 200", additiveOnPigmentPct: "9.00%" },
      { pigment: "F5 Alkyd Arch · Yellow Oxide", ci: "PY42", pigmentPct: 50.0, dispersantPct: 3.10, coDispersantPct: "DELTA-DC 4002", waterPct: "Alkyd 70%: 35.4", carrierPct: "Zero Water", neutralizerPct: "0.4 Exkin 2", defoamerPct: "WS 11.1%", thickenerFillerPct: "—", additiveOnPigmentPct: "6.20%" },
      { pigment: "F5 Alkyd Arch · Phthalo Blue", ci: "PB15", pigmentPct: 20.0, dispersantPct: 3.70, coDispersantPct: "DELTA-DC 4002", waterPct: "Alkyd 70%: 30.1", carrierPct: "Zero Water", neutralizerPct: "0.4 Exkin 2", defoamerPct: "WS 45.8%", thickenerFillerPct: "—", additiveOnPigmentPct: "18.50%" },
      { pigment: "F1 SB Ind · FW200 Black", ci: "PBk7", pigmentPct: 11.6, dispersantPct: 12.1, coDispersantPct: "DC 3011 + 0.5 S5745", waterPct: "Aldehyde 60%: 48.3", carrierPct: "MPA 16.9", neutralizerPct: "—", defoamerPct: "Solvesso 100: 16.8", thickenerFillerPct: "—", additiveOnPigmentPct: "104%" },
      { pigment: "F1 SB Ind · Red Oxide 130M", ci: "PR101", pigmentPct: 57.8, dispersantPct: 2.9, coDispersantPct: "DELTA-DC 3011 (60%)", waterPct: "Aldehyde 60%: 26.2", carrierPct: "MPA 6.5", neutralizerPct: "—", defoamerPct: "Solvesso 100: 6.4", thickenerFillerPct: "1.0 Bentone 27 (TiO₂/PY42/PB15:2)", additiveOnPigmentPct: "5.0%" },
      { pigment: "Elem 9850 SB · Kronos 2310", ci: "PW6", pigmentPct: 80.0, dispersantPct: 13.0, coDispersantPct: "NUOSPERSE 9850", waterPct: "Resin-Free", carrierPct: "MPA 6.7", neutralizerPct: "—", defoamerPct: "—", thickenerFillerPct: "0.3 BENTONE SD-2", additiveOnPigmentPct: "16.25%" },
      { pigment: "Elem 9850 SB · Bayferrox 130BM (w/ Resin)", ci: "PR101", pigmentPct: 60.0, dispersantPct: 2.8, coDispersantPct: "NUOSPERSE 9850", waterPct: "Resin 65%: 26.0", carrierPct: "MPA 10.2", neutralizerPct: "—", defoamerPct: "—", thickenerFillerPct: "1.0 BENTONE SD-2", additiveOnPigmentPct: "4.67%" },
    ],
    sourcePdf: { label: "Delta Formulations 4 — Long-Oil Alkyd", path: "/PDFs/solvent based/Solvent Base MC.pdf" },
  },
];
