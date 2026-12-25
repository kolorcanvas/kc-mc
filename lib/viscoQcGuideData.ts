export interface ViscoQcSpindleDetail {
  spindle: string;
  matNo: string;
  inBox: string;
  brookfieldEq: string;
  geometryAndDims: string;
  smcR: number;
  smcH: string;
  srcAndYmc: string;
  minMaxR: string;
  maxAt100RpmR: string;
  guardRule: string;
  projectUse: string;
  rowTone: "muted" | "primary" | "default";
}

export const VISCOQC_SPINDLE_PROFILES: ReadonlyArray<ViscoQcSpindleDetail> = [
  {
    spindle: "RH1",
    matNo: "190052 (Optional)",
    inBox: "Optional (Slot 7 empty)",
    brookfieldEq: "RV-1 (Optional)",
    geometryAndDims: "Hollow cylinder/disc Ø ~56.26 mm × 22.48 mm H (~133 mm overall length)",
    smcR: 2.0,
    smcH: "2.0",
    srcAndYmc: "SRC: --- · YMC: ---",
    minMaxR: "~20 – 40,000 mPa·s (0.02 – 40 Pa·s)",
    maxAt100RpmR: "200 mPa·s (@100% Tq)",
    guardRule: "Guard R (191718) REQUIRED",
    projectUse: "Not needed for POS pastes; only for ultra-thin <100 mPa·s washes strictly inside a 600 mL / 83 mm beaker.",
    rowTone: "muted",
  },
  {
    spindle: "RH2",
    matNo: "190053",
    inBox: "✅ Included (Set 190846)",
    brookfieldEq: "RV-2",
    geometryAndDims: "AISI 316L Disc Ø 46.93 mm × 1.6 mm · Shaft 140 mm · Tip 26.97 mm below disc · Groove 49.23 mm",
    smcR: 4.0,
    smcH: "4.049",
    srcAndYmc: "SRC: --- · YMC: ---",
    minMaxR: "0.1 – 80 Pa·s (100 – 80,000 mPa·s) · Footnote d: Min 100 mPa·s @ >40 rpm!",
    maxAt100RpmR: "400 mPa·s (@100% Tq)",
    guardRule: "Guard R (191718) REQUIRED on R",
    projectUse: "Use ONLY in 600 mL beaker for thin 1% ready base (<15% Tq on RH3). Do NOT run <100 mPa·s above 40 rpm (turbulent flow limit).",
    rowTone: "default",
  },
  {
    spindle: "RH3",
    matNo: "190054",
    inBox: "✅ Included (Set 190846)",
    brookfieldEq: "RV-3 (Delta SP3)",
    geometryAndDims: "AISI 316L Disc Ø 34.69 mm × 1.6 mm · Shaft 140 mm · Tip 26.97 mm below disc · Groove 49.23 mm",
    smcR: 10.0,
    smcH: "10.0",
    srcAndYmc: "SRC: --- · YMC: ---",
    minMaxR: "0.1 (@100 rpm) – 200 (@0.5 rpm) Pa·s (100 – 200,000 mPa·s)",
    maxAt100RpmR: "1,000 mPa·s (@100% Tq)",
    guardRule: "Guard optional (no sig. effect)",
    projectUse: "PRIMARY spindle for ALL 12 25% Ready Bases + organic POS pastes (P765, P731, P748, P751, P705, P791) & Delta SP3 refs.",
    rowTone: "primary",
  },
  {
    spindle: "RH4",
    matNo: "190055",
    inBox: "✅ Included (Set 190846)",
    brookfieldEq: "RV-4 (Delta SP4)",
    geometryAndDims: "AISI 316L Disc Ø 27.30 mm × 1.6 mm · Shaft 140 mm · Tip 26.97 mm below disc · Groove 49.23 mm",
    smcR: 20.0,
    smcH: "20.0",
    srcAndYmc: "SRC: --- · YMC: ---",
    minMaxR: "0.2 (@100 rpm) – 400 (@0.5 rpm) Pa·s (200 – 400,000 mPa·s)",
    maxAt100RpmR: "2,000 mPa·s (@100% Tq)",
    guardRule: "Guard optional (no sig. effect)",
    projectUse: "PRIMARY for 40% Talc Drums (83/84 MCB), AP Deep Blue (17.4–45.7% Tq), Red/Yellow Oxides, Yellows (P709/P755/P783) & Delta SP4.",
    rowTone: "primary",
  },
  {
    spindle: "RH5",
    matNo: "190056",
    inBox: "✅ Included (Set 190846)",
    brookfieldEq: "RV-5",
    geometryAndDims: "AISI 316L Disc Ø 21.14 mm × 1.6 mm · Shaft 140 mm · Tip 26.97 mm below disc · Groove 49.23 mm",
    smcR: 40.0,
    smcH: "40.0",
    srcAndYmc: "SRC: --- · YMC: ---",
    minMaxR: "0.4 (@100 rpm) – 800 (@0.5 rpm) Pa·s (400 – 800,000 mPa·s)",
    maxAt100RpmR: "4,000 mPa·s (@100% Tq)",
    guardRule: "Guard optional (no sig. effect)",
    projectUse: "Heavy 60% Talc concentrates, thick bottom-30% settling decants, or cold <20 °C stiff pastes.",
    rowTone: "default",
  },
  {
    spindle: "RH6",
    matNo: "190057",
    inBox: "✅ Included (Set 190846)",
    brookfieldEq: "RV-6",
    geometryAndDims: "AISI 316L Disc Ø 14.62 mm × 1.6 mm · Shaft 140 mm · Tip 30.17 mm below disc · Groove 49.23 mm",
    smcR: 100.0,
    smcH: "100.0",
    srcAndYmc: "SRC: --- · YMC: ---",
    minMaxR: "1.0 (@100 rpm) – 2,000 (@0.5 rpm) Pa·s (1,000 – 2,000,000 mPa·s)",
    maxAt100RpmR: "10,000 mPa·s (@100% Tq)",
    guardRule: "Guard optional (no sig. effect)",
    projectUse: "8% Bentone WBS Pre-Gel (31,000 → 3,269 mPa·s @ 25 °C) or 5% AEROSIL® R 805 PEG 400 gels (~60,000 mPa·s).",
    rowTone: "default",
  },
  {
    spindle: "RH7",
    matNo: "190248",
    inBox: "✅ Included (Set 190846)",
    brookfieldEq: "RV-7",
    geometryAndDims: "AISI 316L Straight Rod Ø 3.176 mm (no disc) · Shaft 140 mm · Groove 50.37 / 55.17 mm",
    smcR: 400.0,
    smcH: "400.0",
    srcAndYmc: "SRC: --- · YMC: ---",
    minMaxR: "4.0 (@100 rpm) – 8,000 (@0.5 rpm) Pa·s (4,000 – 8,000,000 mPa·s)",
    maxAt100RpmR: "40,000 mPa·s (@100% Tq)",
    guardRule: "Guard optional (NEVER calibrate w/ RH7, p. 20)",
    projectUse: "Ultra-stiff putties & heavy AEROSIL gels only; too narrow surface area for thin POS colorants.",
    rowTone: "default",
  },
];

export interface BrookfieldMappingRow {
  antonPaar: string;
  brookfieldRv: string;
  rvSpanCps: string;
  brookfieldHaSpan: string;
  brookfieldHbVsViscoH: string;
  note: string;
}

export const BROOKFIELD_EQUIVALENCE_TABLE: ReadonlyArray<BrookfieldMappingRow> = [
  {
    antonPaar: "RH1 (Optional, 190052)",
    brookfieldRv: "RV-1 / SP1 (Optional)",
    rvSpanCps: "100 – 20K cP (0.5–100 rpm)",
    brookfieldHaSpan: "200 – 40K cP (2× RV)",
    brookfieldHbVsViscoH: "HB: 800 – 160K (8× RV)",
    note: "Seldom needed unless scanning watery <100 cP rinses.",
  },
  {
    antonPaar: "RH2 (190053, SMC 4)",
    brookfieldRv: "RV-2 / SP2",
    rvSpanCps: "100 – 80K cP",
    brookfieldHaSpan: "200 – 160K cP",
    brookfieldHbVsViscoH: "HB / ViscoQC-H: 800 – 640K",
    note: "Matches 1% thin bases; keep ≥100 mPa·s above 40 rpm.",
  },
  {
    antonPaar: "RH3 (190054, SMC 10)",
    brookfieldRv: "RV-3 / SP3",
    rvSpanCps: "100 – 200K cP",
    brookfieldHaSpan: "200 – 400K cP",
    brookfieldHbVsViscoH: "HB / ViscoQC-H: 800 – 1.6M",
    note: "Delta's PG 7 (1,864 @ 30 rpm) & Carbon Black SP3 scans map 1:1 to RH3!",
  },
  {
    antonPaar: "RH4 (190055, SMC 20)",
    brookfieldRv: "RV-4 / SP4",
    rvSpanCps: "200 – 400K cP",
    brookfieldHaSpan: "400 – 800K cP",
    brookfieldHbVsViscoH: "HB / ViscoQC-H: 1.6K – 3.2M",
    note: "Delta's PY 42 Oxide (1,320 @ 60 rpm) & your 40% Talc 2 µm scan map 1:1 to RH4!",
  },
  {
    antonPaar: "RH5 (190056, SMC 40)",
    brookfieldRv: "RV-5 / SP5",
    rvSpanCps: "400 – 800K cP",
    brookfieldHaSpan: "800 – 1.6M cP",
    brookfieldHbVsViscoH: "HB / ViscoQC-H: 3.2K – 6.4M",
    note: "Matches high-solid 60% Talc pastes.",
  },
  {
    antonPaar: "RH6 (190057, SMC 100)",
    brookfieldRv: "RV-6 / SP6",
    rvSpanCps: "1K – 2M cP",
    brookfieldHaSpan: "2K – 4M cP",
    brookfieldHbVsViscoH: "HB / ViscoQC-H: 8K – 16M",
    note: "Used for your 8% Bentone WBS Pre-Gel (31,000 → 3,269 mPa·s).",
  },
  {
    antonPaar: "RH7 (190248, SMC 400)",
    brookfieldRv: "RV-7 / SP7",
    rvSpanCps: "4K – 8M cP",
    brookfieldHaSpan: "8K – 16M cP",
    brookfieldHbVsViscoH: "HB / ViscoQC-H: 32K – 64M",
    note: "Pin spindle for heavy gels/putties.",
  },
];

export interface BrookfieldLvRow {
  lvSpindle: string;
  rangeCps: string;
  vsYourUnit: string;
}

export const BROOKFIELD_LV_WARNING_ROWS: ReadonlyArray<BrookfieldLvRow> = [
  {
    lvSpindle: "LV-1 (#61)",
    rangeCps: "15 – 20K cP (0.3–60 rpm)",
    vsYourUnit: "Uses ~10× softer LV spring (matches ViscoQC 300-L); 15 cP too thin for RH3/RH4.",
  },
  {
    lvSpindle: "LV-2 (#62) / LV-2C",
    rangeCps: "50 – 100K cP (cylindrical LV-2C calculates shear rate)",
    vsYourUnit: "Match actual mPa·s on RH2/RH3 (>100 mPa·s) rather than copying #62 spindle number.",
  },
  {
    lvSpindle: "LV-3 (#63) / LV-3C",
    rangeCps: "200 – 400K cP (cylindrical LV-3C calculates shear rate)",
    vsYourUnit: "Run on RH3/RH4 by matching viscosity mPa·s & keeping Torque 15–85%.",
  },
  {
    lvSpindle: "LV-4 (#64) · LV-5 (#65)",
    rangeCps: "LV-4: 1K – 2M cP · LV-5 (optional): 2K – 4M cP",
    vsYourUnit: "Runs cleanly on RH4 / RH5 / RH6 at matching mPa·s.",
  },
];

export interface OtherViscometerRow {
  instrument: string;
  geometryAndUnits: string;
  shearRange: string;
  whereSeenInProject: string;
  howToCompareWithViscoQc300: string;
}

export const OTHER_VISCOMETERS_COMPARISON: ReadonlyArray<OtherViscometerRow> = [
  {
    instrument: "Anton Paar ViscoQC 300-R (Your Lab Unit)",
    geometryAndUnits: "Open-cup disc spindles RH2–RH7 (0.7187 mNm R spring) · mPa·s (= cP), mm²/s, Torque %",
    shearRange: "0.5 – 250 rpm (10 → 100 rpm standard ramp; SRC = --- on disc spindles)",
    whereSeenInProject: "All in-house Raw Material & Experiment scans (83 MCB, 84 MCB, 8% WBS, AP Deep Blue 3,480 → 913.6 mPa·s)",
    howToCompareWithViscoQc300: "Baseline standard! Keep Torque 15–85% (10–100% limits), 70 mm cup groove fill, wait 5 revolutions (30 s @ 10 rpm).",
  },
  {
    instrument: "Brookfield AMETEK (RVT / DV-E / LV / HA / HB)",
    geometryAndUnits: "Disc/cylinder spindles (RV2–7, LV1–5 #61–65) · cP (= 1:1 mPa·s!)",
    shearRange: "0.5–100 rpm (RV/HA/HB) · 0.3–60 rpm (LV)",
    whereSeenInProject: "Delta TDS sheets (SP3 @ 30 rpm, SP4 @ 60 rpm), Colanyl / Valspar / Rohm & Haas datasheets",
    howToCompareWithViscoQc300: "RV-2..7 === RH2..RH7 exact 1:1 match! Ignore LV spring numbers (#61–64); match cP = mPa·s cleanly.",
  },
  {
    instrument: "Krebs / Stormer Viscometer (ASTM D562)",
    geometryAndUnits: "Offset standard paddle @ constant 200 rpm · Krebs Units (KU)",
    shearRange: "Fixed ~200 rpm paddle (~30–50 s⁻¹ wall-paint brushing/pumping proxy)",
    whereSeenInProject: "AkzoNobel (60–80 KU, max 120 KU), Soujanya Smartint (75 ± 15 KU), Valspar (68–134 KU), Pidifine P701 SDS (100–110 KU)",
    howToCompareWithViscoQc300: "Formula in parser: Est. KU = 38 + 41 × log10(max(60, vis30)/140). 10 rpm sits higher than KU cP due to WBS shear-thinning.",
  },
  {
    instrument: "ISO 2884 Cone & Plate / ICI Rheometer (10,000 s⁻¹)",
    geometryAndUnits: "Precision narrow cone gap · Dynamic mPa·s / Pa·s @ exact Shear Rate (s⁻¹)",
    shearRange: "True 10,000 s⁻¹ (nozzle/valve exit shear) + Bohlin/Haake 0.01 s⁻¹ & 300 s⁻¹",
    whereSeenInProject: "AkzoNobel EP 2 716 721 A1 (HSV 20–100 or 500–700 mPa·s @ 10,000 s⁻¹) · Glidden (300 s⁻¹)",
    howToCompareWithViscoQc300: "ViscoQC RH3/RH4 tops out at ~100–250 rpm & cannot spin 10,000 s⁻¹. Proxy = 100 rpm (350–950 mPa·s) + Ratio 3–5:1 + STRICT 0% HEC!",
  },
  {
    instrument: "Ford Cup (B4) / Zahn Efflux Gravity Cups",
    geometryAndUnits: "Orifice funnel timed in Seconds → Kinematic Viscosity (mm²/s = cSt = mPa·s ÷ SG)",
    shearRange: "Gravity drain only (~100–300 s⁻¹ low pressure)",
    whereSeenInProject: "Legacy factory paint checks & ViscoQC screen 'v mm²/s' kinematic column",
    howToCompareWithViscoQc300: "Do NOT use mm²/s or Ford cups for SANTINT piston pumps (SG 1.13 vs 2.1 oxides skews gravity cups — always track Vis. mPa·s!).",
  },
];

export interface KrebsReferenceRow {
  kuRange: string;
  approxCpsAt200Rpm: string;
  sourceOrStage: string;
  verdict: string;
  tone: "warn" | "good" | "bad" | "info";
}

export const KREBS_STORMER_ROWS: ReadonlyArray<KrebsReferenceRow> = [
  {
    kuRange: "< 60 KU",
    approxCpsAt200Rpm: "< 140 – 190 mPa·s",
    sourceOrStage: "Too Thin / Hot 50 °C Failure Floor",
    verdict: "Open-nozzle dripping, weeping & rapid settling — unacceptable even at 45–50 °C summer warehouse.",
    tone: "bad",
  },
  {
    kuRange: "60 – 80 KU",
    approxCpsAt200Rpm: "~140 – 480 mPa·s",
    sourceOrStage: "AkzoNobel EP 2 716 721 A1 MSV Target (25 °C)",
    verdict: "Akzo's sweet spot for smooth suction + quick open-nozzle cutoff.",
    tone: "good",
  },
  {
    kuRange: "70 – 85 KU (Spec 75 ± 15 KU)",
    approxCpsAt200Rpm: "~230 – 550 mPa·s",
    sourceOrStage: "Soujanya Smartint 1200 (All 16 Canisters)",
    verdict: "YOUR PRIMARY ROOM-TEMP TARGET — leaves cold-winter margin so viscosity never exceeds 120 KU.",
    tone: "good",
  },
  {
    kuRange: "83 – 86 KU",
    approxCpsAt200Rpm: "ViscoQC 30 rpm: 1,753 → 2,106 mPa·s",
    sourceOrStage: "Your Measured 40% Talc Bases (84 MCB 5µm = 83 KU · 83 MCB 2µm = 86 KU)",
    verdict: "Before blending with watery/thin Pidifine paste — hits right inside 60–90 KU once thinned!",
    tone: "info",
  },
  {
    kuRange: "90 – 105 KU",
    approxCpsAt200Rpm: "~600 – 1,400 mPa·s",
    sourceOrStage: "Upper Room Cap / Pidifine P 701 SDS (100–110 KU @ 30 °C)",
    verdict: "Upper room limit for ready POS tints; raw Pidifine P 701 Yellow drum sits at 100–110 KU before dilution.",
    tone: "warn",
  },
  {
    kuRange: "> 120 KU (Valspar > 134 KU)",
    approxCpsAt200Rpm: "> 2,000 – 2,600 mPa·s",
    sourceOrStage: "Hard Pump-Stall Ceiling (< 20 °C Cold Shock)",
    verdict: "Pistons cavitate, SANTINT P1.1 volumetric accuracy fails, & winter dosing stalls!",
    tone: "bad",
  },
];
