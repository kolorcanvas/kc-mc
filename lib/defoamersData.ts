export type DefoamerSuitability = "UNIVERSAL" | "WATER" | "MATTE" | "CAUTION";

export interface DefoamerEntry {
  id: string;
  name: string;
  supplier: string;
  tier: "INDIAN" | "IMPORTED" | "IN_STOCK";
  inLabStatus: "In Lab Sample" | "In Stock" | "TDS In Library" | "India Market Ref";
  suitability: DefoamerSuitability;
  suitabilityBadge: string;
  chemistryAndSpecs: string;
  waterVsSolvent: string;
  preDispersedRole: string;
  rawPigmentGrindRole: string;
  priceAndEconomics: string;
  warningOrLimit: string;
  pdfLinks: { label: string; path: string }[];
}

export interface DefoamerProcessRow {
  scenario: string;
  shearLevel: string;
  recommendedDefoamer: string;
  dosage: string;
  howToAdd: string;
  avoidThis: string;
}

export const DEFOAMER_ENTRIES: DefoamerEntry[] = [
  {
    id: "tego-foamex-810",
    name: "TEGO® Foamex 810",
    supplier: "Evonik India (Mumbai/Thane) · DKSH India",
    tier: "IMPORTED",
    inLabStatus: "In Lab Sample",
    suitability: "UNIVERSAL",
    suitabilityBadge: "UNIVERSAL (WATER + SOLVENT ALKYD) · IN LAB SAMPLE",
    chemistryAndSpecs:
      "100% active solvent-free polyether siloxane copolymer + fumed silica · SG ~1.0 g/cm³ · 500–1,250 mPa·s",
    waterVsSolvent:
      "Waterborne: SUITABLE (full) · Solventborne: PARTLY SUITABLE (Soluble in Mineral Spirits; Partly in Butyl Acetate & Ethanol).",
    preDispersedRole:
      "Stage A Bulk Talc Grind (0.3–0.6% inside 40% Extender Base). Too hydrophobic for low-shear Stage B unless paired with compatible let-down defoamer.",
    rawPigmentGrindRole:
      "#1 Universal Bead-Mill Grind Defoamer: survives 3× MagCe bead milling (< 10 µm + DELTA-S 5225 + WBS/Attagel 50) at 0.5–0.8% (up to 1.5–2.5% on PG 7); kills macro- & micro-foam.",
    priceAndEconomics:
      "Imported specialty tier (~$10–13+ USD/kg wholesale baseline + distributor markup); verify current India quote. Stir drum before use.",
    warningOrLimit:
      "2019 US MSDS flags 0.1–<1% D4 (CAS 556-67-2, Repr. Cat. 2) — verify current Evonik India SDS for low-D4 status. Also keep Stage B let-down to high-compatibility emulsions.",
    pdfLinks: [
      { label: "Evonik 810 TDS", path: "/PDFs/Defoamers/TEGO Foamex 810_EVONIK_TDS.pdf" },
      {
        label: "Evonik 810 MSDS",
        path: "/PDFs/Defoamers/TEGO FOAMEX 810_MSDS_Rev dt.03.15.2019_Version 1.0.pdf",
      },
    ],
  },
  {
    id: "tego-foamex-16",
    name: "TEGO® Foamex 16",
    supplier: "Evonik India (Mumbai/Thane) · DKSH India",
    tier: "IMPORTED",
    inLabStatus: "In Lab Sample",
    suitability: "WATER",
    suitabilityBadge: "WATERBORNE ALL-PVC GLOSS · IN LAB SAMPLE",
    chemistryAndSpecs:
      "100% active solvent-free polyethersiloxanes + organic polymers + fumed silica · SG 0.91–1.01 · 150–1,000 mPa·s",
    waterVsSolvent:
      "Waterborne: SUITABLE (low- to medium-PVC gloss through matte) · Solventborne: NOT SUITABLE on TDS (though partly soluble in Mineral Spirits).",
    preDispersedRole:
      "Stage A Talc Grind (0.2–0.6%). Broad compatibility makes it much safer in low-PVC high-gloss waterborne acrylic tint bases.",
    rawPigmentGrindRole:
      "#1 Waterborne-Only Bead-Mill Defoamer (0.3–0.8% in premix before MagCe milling). Cleanest 2024 GHS SDS with zero D4 hazard flag.",
    priceAndEconomics:
      "Imported Evonik concentrate (~0.2–0.6% typical dose); check Evonik/DKSH India price alongside Foamex 810.",
    warningOrLimit:
      "TDS marks Solventborne as NOT Suitable and Let-Down as Partly Suitable (high shear needed). Test 8% tint in solvent alkyd before claiming universal.",
    pdfLinks: [
      {
        label: "Foamex 16 TDS",
        path: "/PDFs/Defoamers/TDS TEGO Foamex_16_TDS_EN_EN_TDS_PV_52056570_en_GB_WORLD.pdf",
      },
      { label: "Foamex 16 MSDS", path: "/PDFs/Defoamers/MSDS TEGO FOAMEX 16.pdf" },
    ],
  },
  {
    id: "byk-022",
    name: "BYK-022",
    supplier: "BYK India Pvt. Ltd. (Thane, Maharashtra)",
    tier: "IMPORTED",
    inLabStatus: "TDS In Library",
    suitability: "WATER",
    suitabilityBadge: "VOC-FREE (<1500 PPM) WATERBORNE · QUOTED INDIA RATE",
    chemistryAndSpecs:
      "Modified polysiloxanes + polyether + hydrophobic particles in Polyglycol · SG 1.00 g/ml (0.995) · VOC-free (< 1500 ppm) · Non-hazardous GHS",
    waterVsSolvent:
      "Aqueous coatings (PVC 18–25 high-gloss), printing inks, OPVs & adhesives. Not rated for pure solventborne paints (test alkyd gloss separately).",
    preDispersedRole:
      "Stage A High-Shear Talc Grind (0.3–0.8%). Polyglycol carrier matches your PEG 400 / PPG 725 matrix and prevents top oil separation.",
    rawPigmentGrindRole:
      "Strong macro- & micro-foam killer inside high-shear bead-mill grinds (0.2–0.8%). Do NOT add neat at low-shear let-down.",
    priceAndEconomics:
      "QUOTED INDIA PRICE: ₹1,750/kg + 18% GST (= ₹2,065/kg) → 0.3% in finished colorant adds only ₹5.25/kg ex-GST (₹6.20 incl. GST)!",
    warningOrLimit:
      "TDS WARNING: 'Due to its high incompatibility, the defoamer must be incorporated at high shear forces... Otherwise, defects may occur.' Never pour neat into Stage B.",
    pdfLinks: [
      { label: "BYK-022 TDS", path: "/PDFs/Defoamers/TDS__BYK-022__EN.pdf" },
      { label: "BYK-022 SDS", path: "/PDFs/Defoamers/SDS__BYK-022__SDS_AU_EN.pdf" },
    ],
  },
  {
    id: "harmony-df-5196",
    name: "Additive DF 5196",
    supplier: "Harmony Additives Pvt. Ltd. (Mumbai / Umargam)",
    tier: "INDIAN",
    inLabStatus: "TDS In Library",
    suitability: "WATER",
    suitabilityBadge: "INDIAN ORGANOMODIFIED SILICONE · STAGE B WINNER",
    chemistryAndSpecs:
      "Milky white non-ionic organomodified silicone derivative emulsion · APEO-free · SG 0.99 ± 0.05 · pH 6.5 ± 1.0 · Dispersible in aqueous systems",
    waterVsSolvent:
      "Aqueous paints, printing inks, binders & clear OPVs (high-gloss clear compatibility). No solventborne claim on TDS — test alkyd tolerance.",
    preDispersedRole:
      "#1 Domestic Pick for Stage A + Stage B! Excellent alkali resistance (pH 9.0–9.5 NaOH safe), deaeration, flow & Stage-B water dispersibility (0.3–1.5%).",
    rawPigmentGrindRole:
      "Best used as a low-shear post-mill let-down deaerator (0.2–0.5%) paired with a 100% silica-concentrate grind defoamer like TEGO 810 on heavy PG 7.",
    priceAndEconomics:
      "Domestic Indian manufacturing pricing (much lower ₹/kg than imports, though check % active solids vs 100% concentrates since TDS recommends 0.3–1.5%).",
    warningOrLimit:
      "Milky emulsion (higher dose needed than 100% oil concentrates); request exact % active solids, SDS, VOC ppm, and verify alkyd gloss drawdown.",
    pdfLinks: [{ label: "DF 5196 TDS", path: "/PDFs/Defoamers/TDS_-_ADDITIVE_DF_5196.PDF" }],
  },
  {
    id: "harmony-df-5796",
    name: "Additive DF 5796 (100% Active)",
    supplier: "Harmony Additives Pvt. Ltd. (Mumbai / Umargam)",
    tier: "INDIAN",
    inLabStatus: "TDS In Library",
    suitability: "WATER",
    suitabilityBadge: "100% ACTIVE INDIAN CONCENTRATE · 0.05–0.50%",
    chemistryAndSpecs:
      "100% active opaque hazy viscous liquid based on advanced hydrophobic polymers · Non-ionic · APEO-free · SG 0.99 ± 0.05 · pH 6.5 ± 1.0 · Water-dispersible",
    waterVsSolvent:
      "Water-dispersible across coatings, inks & emulsions; wide pH & temperature stability (supports 50 °C oven aging!). No solventborne data on TDS.",
    preDispersedRole:
      "Low-dose Stage A grind + Stage B persistence (0.05–0.50%); SG 0.99 resists floating/layering in POS canisters.",
    rawPigmentGrindRole:
      "Promising domestic Stage-A grind concentrate candidate (0.1–0.5%) — compare side-by-side against TEGO 810/16 on SG air-trap & Hegman.",
    priceAndEconomics:
      "Domestic Indian pricing + tiny 0.05–0.50% dosage gives very low batch cost per kg.",
    warningOrLimit:
      "IMPORTANT: Harmony's web catalog classifies DF 5796 in its silicone/polymer family and TDS does NOT state 'silicone-free' or VOC ppm. Always test 8% gloss + alkyd craters!",
    pdfLinks: [{ label: "DF 5796 TDS", path: "/PDFs/Defoamers/TDS_-_ADDITIVE_DF_5796.PDF" }],
  },
  {
    id: "byk-017-024",
    name: "BYK-017 & BYK-024",
    supplier: "BYK India Pvt. Ltd. (Thane, Maharashtra)",
    tier: "IMPORTED",
    inLabStatus: "India Market Ref",
    suitability: "WATER",
    suitabilityBadge: "PIGMENT CONCENTRATE & HIGH-GLOSS GOLD STANDARDS",
    chemistryAndSpecs:
      "BYK-017: >98% active polysiloxanes + hydrophobic solids (SG 1.02) · BYK-024: ≥96% active in polyglycol (SG 1.01, VOC-free <1500 ppm)",
    waterVsSolvent:
      "Built for aqueous pigment concentrates, glycol pastes (BYK-017) and high-gloss emulsions / OPVs (BYK-024). Safer gloss let-down than BYK-022.",
    preDispersedRole:
      "BYK-024 (0.1–0.4%) is one of the cleanest Stage-B / high-gloss microfoam killers; BYK-017 (0.2–0.8%) prevents canister micro-air inside glycol pastes.",
    rawPigmentGrindRole:
      "BYK-017 is specifically engineered by BYK for bead-milled aqueous pigment concentrates + glycol slurries with 0.015 ml SANTINT air-free accuracy.",
    priceAndEconomics:
      "Imported BYK premium tier (similar range to BYK-022 ₹1,750+GST; ~₹4–6/kg finished colorant at 0.25–0.35%).",
    warningOrLimit:
      "Verify alkyd gloss compatibility if tinting solvent enamels; check local BYK Thane MOQ (typically 25 kg carboy).",
    pdfLinks: [],
  },
  {
    id: "tego-822-825-foamstar",
    name: "TEGO® Foamex 822 / 825 & BASF FoamStar® ST 2420",
    supplier: "Evonik India / DKSH · BASF India / Somu Group / Prakash Chemicals",
    tier: "IMPORTED",
    inLabStatus: "India Market Ref",
    suitability: "WATER",
    suitabilityBadge: "LOW-SHEAR STAGE B EMULSION & SILICONE-FREE STAR POLYMER",
    chemistryAndSpecs:
      "TEGO 822/825: 20% active (~26% NVC) aqueous polyether-siloxane emulsion (SG 0.9–1.1) · FoamStar ST 2420: 100% active hyper-branched star polymer (SG 0.86, VOC < 0.5%)",
    waterVsSolvent:
      "Waterborne & low-VOC architectural systems (FoamStar ST 2420 meets <100 g/L VOC & EPA Method 24 <0.5 wt%).",
    preDispersedRole:
      "TEGO 822/825 are water-based emulsions made explicitly to pair with TEGO 810 for easy low-shear Stage B mixing without fisheyes.",
    rawPigmentGrindRole:
      "FoamStar ST 2420 handles low-VOC pigment grinding & micro-air release with near-zero silicone crater risk in gloss paints.",
    priceAndEconomics:
      "Imported specialty tier; note TEGO 822/825 are 20% active (need ~3–4× the weight of 100% Foamex 810/16).",
    warningOrLimit:
      "Always pair low-shear Stage B emulsions (822/825) cleanly via pre-mixing in Step 1 water + PEG.",
    pdfLinks: [],
  },
  {
    id: "harmony-df-5tm94-regional",
    name: "Harmony DF 5TM 94 & Indian Regional EO-PO / Polyether Lines",
    supplier: "Harmony Additives · Zeel (ZEELCHEM) · Rossari Biotech · Micro Polymer",
    tier: "INDIAN",
    inLabStatus: "India Market Ref",
    suitability: "WATER",
    suitabilityBadge: "SILICONE-FREE INDIAN ALTERNATIVES",
    chemistryAndSpecs:
      "DF 5TM 94: 100% mineral-oil-free & silicone-free POP/POE polyether copolymer (clear, SG 0.99, pH 6.0, water-soluble)",
    waterVsSolvent:
      "Water-soluble / waterborne coatings & emulsion systems (zero silicone contamination risk).",
    preDispersedRole:
      "DF 5TM 94 works cleanly as a low-shear Stage-B deaerator/wetting helper (0.5–2.0%) because it is 100% water-soluble.",
    rawPigmentGrindRole:
      "Milder foam knockdown than fumed-silica siloxanes during heavy Talc/PG 7 grinding; best as a secondary let-down helper.",
    priceAndEconomics:
      "Domestic Indian cost-effective pricing (available in 35–50 kg carboys across Mumbai / Gujarat hubs).",
    warningOrLimit:
      "Require signed TDS + VOC data from regional vendors before ordering bulk carboys.",
    pdfLinks: [],
  },
  {
    id: "dapro-ap-7010",
    name: "DAPRO® AP 7010",
    supplier: "Elementis Specialties",
    tier: "IMPORTED",
    inLabStatus: "TDS In Library",
    suitability: "MATTE",
    suitabilityBadge: "WATERBORNE MATTE / HIGH-PVC ONLY",
    chemistryAndSpecs:
      "≥96% active ultra-fine wax dispersion in Mineral Oil (50–100% paraffinic distillates) + small special silicone · SG 0.80–0.86 · 600–4,000 mPa·s · Flash >175 °C",
    waterVsSolvent:
      "Waterborne only (TDS: 'Universal waterborne applications') — NOT for solventborne. Creams rapidly in plain water.",
    preDispersedRole:
      "Mill base only (0.2–0.5%); TDS explicitly restricts let-down addition to higher-PVC (matte) wall paints.",
    rawPigmentGrindRole:
      "Good drum shelf stability vs plain mineral oil, but wax/oil carrier risks gloss drop & floating in low-PVC gloss POS tints.",
    priceAndEconomics:
      "₹300/kg + 18% GST (₹354/kg incl. GST) in 170 kg barrel; GHS Non-Hazardous (18-month shelf life).",
    warningOrLimit:
      "Skip for glossy Universal POS machine colorants; suited mainly to matte/eggshell architectural paints.",
    pdfLinks: [
      { label: "DAPRO AP 7010 TDS", path: "/PDFs/Defoamers/Defoamer_DAPRO_AP_7010_TDS_E.pdf" },
      { label: "DAPRO AP 7010 SDS", path: "/PDFs/Defoamers/DAPROTSAP7010_MTR_UGHS_EN.pdf" },
    ],
  },
  {
    id: "harmony-df-51181",
    name: "Additive DF 51181 (TDS: Additive DF 5118)",
    supplier: "Harmony Additives Pvt. Ltd. (Mumbai / Umargam)",
    tier: "IN_STOCK",
    inLabStatus: "In Stock",
    suitability: "MATTE",
    suitabilityBadge: "IN STOCK · TEMP R&D GRIND TRIALS ONLY",
    chemistryAndSpecs:
      "100% active Silicone-free, APEO-free Mineral Oil + Alcohol Ethoxylate + hydrophobic matter · SG 0.82 ± 0.05 · pH 7.0 ± 1.0",
    waterVsSolvent:
      "Waterborne & aliphatic hydrocarbon emulsions (mild acid to high alkalinity pH 9.5 safe). NOT guaranteed VOC-free (no BP > 250 °C / VOC cert).",
    preDispersedRole:
      "Usable at 0.2–0.3% ONLY for temporary bench Talc-grind trials (shake well!). Weaker on fine micro-air inside Bentone WBS.",
    rawPigmentGrindRole:
      "Temporary R&D matte grind trials only — NOT recommended for finished commercial universal POS canisters.",
    priceAndEconomics:
      "₹234/kg + 18% GST (₹276.12/kg incl. GST) — lowest domestic mineral-oil ₹/kg; already in your warehouse.",
    warningOrLimit:
      "TDS Note 1: 'Material tends to separate out in layers on long standing — Shake well before use.' Low SG 0.82 risks floating/oiling in canisters + gloss haze.",
    pdfLinks: [{ label: "DF 51181 TDS", path: "/PDFs/Defoamers/TDS_-_ADDITIVE_DF_51181.PDF" }],
  },
  {
    id: "ases-silicone-as",
    name: "Silicone Defoamer AS (ASES)",
    supplier: "ASES (In Stock — Image Only)",
    tier: "IN_STOCK",
    inLabStatus: "In Stock",
    suitability: "CAUTION",
    suitabilityBadge: "IN STOCK · DO NOT USE WITHOUT TDS + GLOSS TEST",
    chemistryAndSpecs:
      "Unverified (silicone-defoamer-ases.avif image only — likely generic PDMS industrial silicone emulsion)",
    waterVsSolvent:
      "Unverified — generic PDMS emulsions typically separate in PEG/water and repel solvent alkyd resins.",
    preDispersedRole:
      "HOLD — do NOT use in Pidifine or Talc batches until supplier sends coating-grade TDS/MSDS.",
    rawPigmentGrindRole:
      "DO NOT put into bead mills (risks cross-contaminating MagCe ceramic beads & mill chambers with crater-forming PDMS oil!).",
    priceAndEconomics:
      "Already on hand in larger pack (suitable only for non-critical ETP / washing if generic PDMS).",
    warningOrLimit:
      "SEVERE CRATER / FISHEYE / PINHOLE RISK in high-gloss waterborne & solvent alkyd paints when tinted at 1–8%.",
    pdfLinks: [],
  },
];

export const DEFOAMER_PROCESS_MATRIX: DefoamerProcessRow[] = [
  {
    scenario: "1. Pre-Dispersed Pastes — Stage A Bulk Talc Grind (40% Talc 2 µm + 8% WBS Pre-Gel)",
    shearLevel: "High Shear (1,000+ rpm HSD, 15 min)",
    recommendedDefoamer: "TEGO® Foamex 810 (Universal) or TEGO® 16 / BYK-022 (Waterborne) or Harmony DF 5796/5196 trial",
    dosage: "0.6–1.0% in Extender Base (split 0.6–0.7% Stage A premix + 0.2–0.3% post-WBS)",
    howToAdd: "Add directly to DM Water + PEG/PPG + neutralized DELTA-S 5225 BEFORE adding Talc 2 µm powder.",
    avoidThis: "Unverified PDMS emulsions (ASES AS) or forgetting to shake mineral oil (DF 51181 layers out).",
  },
  {
    scenario: "2. Pre-Dispersed Pastes — Stage B Low-Shear Blending (Pidifine Paste + Extender Base)",
    shearLevel: "Low Shear (500–800 rpm, 15 min; NO bead mill)",
    recommendedDefoamer: "Default 0% extra! (Add BYK-017/024, TEGO® 825/16, FoamStar ST 2420, or Harmony DF 5196 / 5TM 94 only if P731/P765/P768 foams)",
    dosage: "0.0% default (0.1–0.3% trim ONLY if SG drops > 0.02–0.03 g/cm³)",
    howToAdd: "Pre-disperse inside Stage B Step 1 (Free DM Water + Extra PEG 400 + PPG 725) — NEVER pour neat onto thick paste!",
    avoidThis: "Pouring high-incompatibility grind defoamers (BYK-022 / TEGO 810) neat at 500 rpm → fish-eyes & craters!",
  },
  {
    scenario: "3. Future Raw-Pigment Bead Milling — True Universal (Water + Solvent Alkyd Paints)",
    shearLevel: "Intense Mill Shear (0.9/1.1 mm MagCe Ceramic Beads, 1–3× passes < 40 °C)",
    recommendedDefoamer: "Evonik TEGO® Foamex 810 (Premix) + optional compatible let-down (TEGO 825/16 or BYK-024 or Harmony DF 5196)",
    dosage: "0.5–0.8% oxides/organics · 1.5–2.5% heavy PG 7 (+ 0.1–0.3% let-down if needed)",
    howToAdd: "Mix grind defoamer into liquid premix BEFORE adding dry pigment + Bentone WBS / Attagel 50.",
    avoidThis: "Bentone 27 in plain water (use Bentone WBS / Attagel 50 for water-glycol Universal!) or plain mineral oil in gloss alkyds.",
  },
  {
    scenario: "4. Future Raw-Pigment Bead Milling — Waterborne Gloss / Zero-D4 Priority",
    shearLevel: "Intense Mill Shear (MagCe Beads)",
    recommendedDefoamer: "TEGO® Foamex 16 or BYK-017 / BYK-024 or BASF FoamStar® ST 2420",
    dosage: "0.3–0.8% in mill premix",
    howToAdd: "Add in premix before dry pigment & DELTA-S 5225 grind; test 8% gloss white acrylic rub-out.",
    avoidThis: "Excess (>1.2%) incompatible silicone or mixing low-PVC gloss tints with DAPRO AP 7010 wax.",
  },
];
