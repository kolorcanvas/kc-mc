import type { ExpandedWeightsSnapshot, ExperimentRecord } from "./experimentTypes";
import { createEmptyOutputs } from "./experimentTypes";
import { evaluatePidifineRecipe, PIDIFINE_PASTES } from "./pidifineData";
import {
  DEFAULT_EXTENDER_BLENDS,
  expandExtenderBlendToWeights,
  EXTENDER_BASE_PRESETS,
} from "./pidifineExtenderData";

export function buildSeedMasterBaseExperiments(): ExperimentRecord[] {
  const now = new Date().toISOString();
  const base40 = EXTENDER_BASE_PRESETS[0]; // 40% Talc + 1.6% Bentone WBS
  const dummySpec = PIDIFINE_PASTES[8]; // used only for snapshot structure; targetScope = master-extender-base

  const baseBlend = {
    pasteWt: 0,
    extenderBaseWt: 100,
    extraPeg400: 0,
    extraCoHumectant: 0,
    extraWbs: 0,
    extraWbsPreGel: 0,
    extraHec: 0,
    extraDeltaS: 0,
    extraNaoh: 0,
    extraDefoamer: 0,
    extraBiocide: 0,
  };

  const expanded: ExpandedWeightsSnapshot = {
    pasteWt: 0,
    talc: base40.talc,
    kaolin: base40.kaolin,
    bentoneWbs: base40.bentoneWbs,
    hec: 0,
    deltaS5225: base40.deltaS5225,
    naoh25: base40.naoh25,
    peg400: base40.peg400,
    coHumectant: base40.coHumectant,
    defoamer: base40.defoamer,
    biocide: base40.biocide,
    freeWaterAddedPct: 31.0,
    totalWaterPct: 31.0,
    actualPigmentPct: 0,
    totalParticulateSolidsPct: Number((base40.talc + base40.bentoneWbs).toFixed(2)),
    totalFilmPlasticizingLiquidsPct: Number(
      (base40.peg400 + base40.coHumectant + base40.deltaS5225).toFixed(2)
    ),
    solidsToLiquidsWt: 1.6,
    talcToPegWt: Number((base40.talc / base40.peg400).toFixed(2)),
    theoreticalSg: 1.38,
    passCount: 11,
    warnCount: 0,
    failCount: 0,
  };

  const baseOutputs2um = createEmptyOutputs("RH4");
  baseOutputs2um.measuredSg = 1.38;
  baseOutputs2um.measuredPh = 9.1;
  baseOutputs2um.hegmanUnits = 7.0;
  baseOutputs2um.hegmanUm = 12.5;
  baseOutputs2um.appearanceNotes =
    "Silky white paste · smooth pouring · 100% inside Colanyl MS 531 commercial window (1,000–2,000 mPa·s across 40–100 rpm).";
  baseOutputs2um.visco24h = {
    measuredAt: "Lab Scan 83 MCB 7.0 @ 30 °C",
    spindle: "RH4",
    cup: "200 mL (70 mm groove)",
    tempC: 30,
    points: [
      { rpm: 10, viscMpas: 4560, torquePct: 22.8 },
      { rpm: 20, viscMpas: 2780, torquePct: 27.8 },
      { rpm: 30, viscMpas: 2106, torquePct: 31.6 },
      { rpm: 40, viscMpas: 1765, torquePct: 35.3 },
      { rpm: 50, viscMpas: 1544, torquePct: 38.6 },
      { rpm: 60, viscMpas: 1397, torquePct: 41.9 },
      { rpm: 70, viscMpas: 1283, torquePct: 44.9 },
      { rpm: 80, viscMpas: 1200, torquePct: 48.0 },
      { rpm: 90, viscMpas: 1131, torquePct: 50.9 },
      { rpm: 100, viscMpas: 1074, torquePct: 53.7 },
    ],
    ratio10to100: 4.25,
    notes: "Full 40-100 rpm scan stayed strictly inside 1,000–2,000 mPa·s (Colanyl MS 531 window).",
  };

  const baseOutputs5um = createEmptyOutputs("RH4");
  baseOutputs5um.measuredSg = 1.38;
  baseOutputs5um.measuredPh = 9.0;
  baseOutputs5um.hegmanUnits = 6.2;
  baseOutputs5um.hegmanUm = 22.0;
  baseOutputs5um.appearanceNotes =
    "COA 2050 N D97 = 22.132 µm; Hegman streaks near crystal top-size ~20–22 µm. Thins below 1,000 mPa·s at 80–100 rpm (891.6 @ 100 rpm).";
  baseOutputs5um.visco24h = {
    measuredAt: "Lab Scan 84 MCB 7.1 @ 30 °C",
    spindle: "RH4",
    cup: "200 mL (70 mm groove)",
    tempC: 30,
    points: [
      { rpm: 10, viscMpas: 3640, torquePct: 18.2 },
      { rpm: 20, viscMpas: 2280, torquePct: 22.8 },
      { rpm: 30, viscMpas: 1753, torquePct: 26.3 },
      { rpm: 40, viscMpas: 1465, torquePct: 29.3 },
      { rpm: 50, viscMpas: 1284, torquePct: 32.1 },
      { rpm: 60, viscMpas: 1160, torquePct: 34.8 },
      { rpm: 70, viscMpas: 1068, torquePct: 37.4 },
      { rpm: 80, viscMpas: 997.1, torquePct: 39.9 },
      { rpm: 90, viscMpas: 933.5, torquePct: 42.0 },
      { rpm: 100, viscMpas: 891.6, torquePct: 44.6 },
    ],
    ratio10to100: 4.08,
    notes: "Drops slightly below Colanyl MS 531 1,000 mPa·s floor at 80–100 rpm.",
  };

  const exp2um: ExperimentRecord = {
    batchCode: "MC-BASE-40-2UM-83MCB",
    title: "40% Talc 2 µm + 1.6% Bentone WBS Master Extender Base (83 MCB 7.0)",
    studioPage: "pidifine-extender",
    targetScope: "master-extender-base",
    verdict: "Pass",
    operatorName: "Lab Benchmark",
    experimentDate: "2026-12-18",
    pasteId: "MASTER-BASE",
    pasteCode: "40% TALC BASE",
    pasteName: dummySpec.name,
    pigmentCode: "TALC-2UM",
    extenderBase: { ...base40 },
    blend: baseBlend,
    batchSizeG: 1000,
    talcGrade: "2um",
    coHumectantType: "PPG 725",
    paintSystem: "water",
    preGelConcPct: 8,
    usePreGel: true,
    expandedWeights: expanded,
    rawMaterialLots: [],
    hsdRpm: 1000,
    hsdMinutes: 15,
    maxBatchTempC: 30,
    wbsPreGelAgeHours: 48,
    processNotes: "8% Bentone WBS pre-gel + 10:1.5 NaOH-neutralized DELTA-S 5225 + 40% Talc 2 µm.",
    outputs: baseOutputs2um,
    observations:
      "Production Winner: 10 rpm = 4,560 mPa·s (+25.3% stronger anti-settling hold vs 5 µm) and 100 rpm = 1,074 mPa·s (100% inside Colanyl MS 531 1,000–2,000 mPa·s window across 40–100 rpm).",
    nextAction: "Approved Master Extender Base drum for all Organic & Black Pidifine pastes.",
    attachments: [],
    r2Prefix: "Machine Colorants/experiments/MC-BASE-40-2UM-83MCB/",
    r2JsonKey: "Machine Colorants/experiments/MC-BASE-40-2UM-83MCB/record.json",
    createdAt: now,
    updatedAt: now,
  };

  const exp5um: ExperimentRecord = {
    batchCode: "MC-BASE-40-2050N-84MCB",
    title: "40% Talc 5 µm (2050 N) + 1.6% Bentone WBS Extender Base (84 MCB 7.1)",
    studioPage: "pidifine-extender",
    targetScope: "master-extender-base",
    verdict: "Benchmark",
    operatorName: "Lab Comparison",
    experimentDate: "2026-12-18",
    pasteId: "MASTER-BASE",
    pasteCode: "40% TALC BASE",
    pasteName: dummySpec.name,
    pigmentCode: "TALC-2050N",
    extenderBase: { ...base40 },
    blend: baseBlend,
    batchSizeG: 1000,
    talcGrade: "2050n",
    coHumectantType: "PPG 725",
    paintSystem: "water",
    preGelConcPct: 8,
    usePreGel: true,
    expandedWeights: expanded,
    rawMaterialLots: [],
    hsdRpm: 1000,
    hsdMinutes: 15,
    maxBatchTempC: 30,
    wbsPreGelAgeHours: 48,
    processNotes: "Same 40% formula using coarser 5 µm 2050 N Talc (COA D50 6.245 µm, D97 22.132 µm).",
    outputs: baseOutputs5um,
    observations:
      "Thins to 997.1 @ 80 rpm and 891.6 mPa·s @ 100 rpm (below 1,000 floor). Hegman ~20–22 µm confirms 100% dispersion down to 2050 N's true crystal D97.",
    nextAction: "Retain as 5 µm reference benchmark; use 2 µm Talc for production.",
    attachments: [],
    r2Prefix: "Machine Colorants/experiments/MC-BASE-40-2050N-84MCB/",
    r2JsonKey: "Machine Colorants/experiments/MC-BASE-40-2050N-84MCB/record.json",
    createdAt: now,
    updatedAt: now,
  };

  return [exp2um, exp5um];
}

export function buildSeedCommercialBenchmarks(): ExperimentRecord[] {
  const now = new Date().toISOString();
  const base40 = EXTENDER_BASE_PRESETS[0];
  const p765 = PIDIFINE_PASTES.find((p) => p.id === "P765") ?? PIDIFINE_PASTES[8];

  const apOutputs = createEmptyOutputs("RH4");
  apOutputs.measuredPh = null;
  apOutputs.appearanceNotes =
    "Asian Paints Deep Blue Machine Colorant (63 ap Deep Blue) @ 25.5 °C · Spindle RH4.";
  apOutputs.visco24h = {
    measuredAt: "Asian Paints 63 ap Deep Blue @ 25.5 °C",
    spindle: "RH4",
    cup: "200 mL (70 mm groove)",
    tempC: 25.5,
    points: [
      { rpm: 10, viscMpas: 3480, torquePct: 17.4 },
      { rpm: 20, viscMpas: 2230, torquePct: 22.3 },
      { rpm: 30, viscMpas: 1726, torquePct: 25.9 },
      { rpm: 40, viscMpas: 1490, torquePct: 29.8 },
      { rpm: 50, viscMpas: 1316, torquePct: 32.9 },
      { rpm: 60, viscMpas: 1194, torquePct: 35.8 },
      { rpm: 70, viscMpas: 1100, torquePct: 38.5 },
      { rpm: 80, viscMpas: 1025, torquePct: 41.0 },
      { rpm: 90, viscMpas: 964.6, torquePct: 43.4 },
      { rpm: 100, viscMpas: 913.6, torquePct: 45.7 },
    ],
    ratio10to100: 3.81,
    notes: "Full RH4 scan (17.4% to 45.7% Torque): 40 rpm 1,490 · 60 rpm 1,194 · 70 rpm 1,100 · 80 rpm 1,025 · 90 rpm 964.6 mPa·s.",
  };

  const apDeepBlue: ExperimentRecord = {
    batchCode: "AP-63-DEEPBLUE-255C",
    title: "Asian Paints Deep Blue (63 ap Deep Blue @ 25.5 °C) — Commercial Reference",
    studioPage: "pidifine-extender",
    targetScope: "commercial-benchmark",
    commercialBrand: "Asian Paints",
    commercialProductName: "63 ap Deep Blue",
    verdict: "Benchmark",
    operatorName: "Market Scan",
    experimentDate: "2026-12-19",
    pasteId: "P765",
    pasteCode: p765.pidifineCode,
    pasteName: p765.name,
    pigmentCode: p765.pigmentCode,
    extenderBase: { ...base40 },
    blend: {
      pasteWt: 0,
      extenderBaseWt: 0,
      extraPeg400: 0,
      extraCoHumectant: 0,
      extraWbs: 0,
      extraWbsPreGel: 0,
      extraHec: 0,
      extraDeltaS: 0,
      extraNaoh: 0,
      extraDefoamer: 0,
      extraBiocide: 0,
    },
    batchSizeG: 200,
    talcGrade: "2um",
    coHumectantType: "PPG 725",
    paintSystem: "water",
    preGelConcPct: 8,
    usePreGel: false,
    expandedWeights: {
      pasteWt: 0,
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
      freeWaterAddedPct: 0,
      totalWaterPct: 0,
      actualPigmentPct: 0,
      totalParticulateSolidsPct: 0,
      totalFilmPlasticizingLiquidsPct: 0,
      solidsToLiquidsWt: 0,
      talcToPegWt: 0,
      theoreticalSg: 1.16,
      passCount: 11,
      warnCount: 0,
      failCount: 0,
    },
    rawMaterialLots: [],
    hsdRpm: null,
    hsdMinutes: null,
    maxBatchTempC: 25.5,
    wbsPreGelAgeHours: null,
    processNotes: "Commercial ready-to-dispense POS machine canister colorant sample scanned on ViscoQC 300 RH4.",
    outputs: apOutputs,
    observations:
      "Golden commercial benchmark for Phthalo Blue (PB15:3 / P 765): 10 rpm = 3,480 mPa·s (rest hold), 30 rpm = 1,726 mPa·s (mid), 100 rpm = 913.6 mPa·s (pump), Ratio 3.81 : 1.",
    nextAction: "Compare our factory P 765 PB15:3 colorant curves directly against these 10/30/100 rpm targets.",
    attachments: [],
    r2Prefix: "Machine Colorants/experiments/AP-63-DEEPBLUE-255C/",
    r2JsonKey: "Machine Colorants/experiments/AP-63-DEEPBLUE-255C/record.json",
    createdAt: now,
    updatedAt: now,
  };

  return [apDeepBlue];
}

export function getExtenderViewRecipeSummary(pasteId: string) {
  const spec = PIDIFINE_PASTES.find((p) => p.id === pasteId) ?? PIDIFINE_PASTES[0];
  const base40 = EXTENDER_BASE_PRESETS[0];
  const blend = DEFAULT_EXTENDER_BLENDS[spec.id] ?? DEFAULT_EXTENDER_BLENDS.P765;
  const weights = expandExtenderBlendToWeights(blend, base40, 8);
  const evalRes = evaluatePidifineRecipe(
    spec,
    weights,
    spec.defaultAssumedPigmentPct,
    spec.defaultAssumedSolidsPct,
    "2um",
    "PPG 725",
    "water",
    { preDispersedBase: blend.extenderBaseWt >= 10 }
  );
  return { spec, base40, blend, weights, evalRes };
}
