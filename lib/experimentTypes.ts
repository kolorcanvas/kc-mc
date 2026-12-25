import type { ExtenderBaseFormula, PidifineExtenderBlend } from "./pidifineExtenderData";

export type StudioPageType = "pidifine-extender" | "pidifine-1pct";
export type TargetScopeType =
  | "master-extender-base"
  | "finished-colorant"
  | "commercial-benchmark";
export type ExperimentVerdict = "In Progress" | "Pass" | "Needs Trim" | "Fail" | "Benchmark";

export interface ViscoQcPoint {
  rpm: number;
  viscMpas: number | null;
  torquePct: number | null;
}

export interface ViscoQcCustomPoint {
  pointIndex: number;
  step?: number | null;
  rpm: number | null;
  viscMpas: number | null;
  torquePct: number | null;
  kinViscCorrected?: number | null; // Strictly eta (mPa.s) / lab SG -> mm^2/s (never uses Anton Paar default density=1)
  shearRate?: number | null;
  shearStress?: number | null;
  strain?: string;
  torqueRedPct?: number | null;
  runtime?: string;
  status?: string;
  rawPointFields?: Record<string, string>;
}

export interface ViscoQcDerivatives {
  sampleDensityUsedGcm3: number | null;
  kinVisc10Mm2s: number | null;
  kinVisc100Mm2s: number | null;
  powerLawK: number | null; // consistency index at 1 rpm (mPa.s)
  powerLawN: number | null; // flow index n (<1 shear thinning, ~0 yield gel, 1 Newtonian)
  powerLawR2: number | null;
  zeroRpmTorqueInterceptPct: number | null; // Bingham yield torque intercept T0%
  torqueSlopePctPer100Rpm: number | null;
  ratio10to30: number | null;
  ratio10to50: number | null;
  ratio50to100: number | null;
  vis10At25C: number | null;
  vis100At25C: number | null;
  pred200RpmMpas: number | null;
  pred250RpmMpas: number | null;
  pred300RpmMpas: number | null;
  estStormerKu: number | null;
  minTorquePct: number | null;
  maxTorquePct: number | null;
  fullScale10RpmMpas: number | null;
  fullScale100RpmMpas: number | null;
  recommendedSpindle: string | null;
  hasDilatancy: boolean;
}

export interface ViscoQcScan {
  measuredAt?: string; // e.g., "0h cooled", "24h baseline", "48h undisturbed", "72h undisturbed", "Oven 7d cooled"
  spindle: "RH2" | "RH3" | "RH4" | "RH5" | "RH6" | "RH7";
  cup: string; // e.g., "200 mL (70 mm groove)" or "600 mL + Guard R"
  tempC: number | null;
  points: ViscoQcPoint[]; // typically 10, 20, 30, 50, 100 rpm
  ratio10to100?: number | null; // auto-computed or stored
  notes?: string;
  // Direct Anton Paar ViscoQC 300 USB V-Collect metadata
  deviceType?: string;
  deviceSerial?: string;
  swVersion?: string;
  sampleUid?: string;
  sampleName?: string;
  batchNo?: string;
  capturedAt?: string; // Start Date/Time from ViscoQC
  operatorUser?: string;
  methodName?: string;
  measMode?: string;
  msUid?: string;
  smc?: number | null;
  scf?: number | null;
  src?: number | null;
  ymc?: number | null;
  instrumentDensity?: number | null;
  sampleDensityGcm3?: number | null;
  totalRuntimeSec?: number | null;
  derivatives?: ViscoQcDerivatives | null;
  extraPoints?: ViscoQcCustomPoint[];
  extraFields?: Record<string, string>;
  emptyFieldKeys?: string[];
  totalFieldsPerBlock?: number;
  rawStreamText?: string;
}

export interface R2Attachment {
  key: string; // Strictly inside "Machine Colorants/..."
  url: string; // "/api/r2-file?key=..."
  name: string;
  sizeBytes: number;
  contentType: string;
  tag: "ViscoQC" | "Hegman" | "Jar Aging" | "CSV" | "TDS" | "COA" | "SDS" | "Other";
  uploadedAt: string;
}

export interface LinkedDocumentSpec {
  label: string;
  docType: "TDS" | "COA" | "SDS" | "Brochure" | "Other";
  path: string;
}

export type RawMaterialCategory =
  | "Pidifine Paste"
  | "Extender"
  | "Rheology Clay"
  | "Dispersant"
  | "Alkali"
  | "Humectant"
  | "Defoamer"
  | "Biocide"
  | "Solvent / Water";

export interface RawMaterialRecord {
  _id?: string;
  slug: string; // unique e.g. "p765-pb15-3" or "micro-talc-2um"
  code: string; // e.g. "P 765" or "TALC-2UM"
  name: string;
  category: RawMaterialCategory;
  supplier: string;
  lotNumber: string;
  receivedDate: string;

  // Company TDS / COA / SDS Specifications
  tdsPigmentPct: string; // e.g. "35–40%"
  tdsSolidsPct: string; // e.g. "40–46%"
  tdsDensityRange: string; // e.g. "1.13–1.19 g/cm³"
  tdsPhRange: string; // e.g. "6 to 8"
  tdsParticleSize: string; // e.g. "D50 1.98 µm · D97 9.63 µm"
  tdsOilAbsorption: string; // e.g. "47.20 g/100g"
  tdsViscositySpec: string; // e.g. "280–650 mPa·s (RH3 @ 30 rpm)"
  tdsLightfastness: string; // optional e.g. "Full 8 / Red 7"
  tdsWeatherfastness: string; // optional e.g. "Full 5 / Red 4"
  sdsHighlights?: string; // physical/chemical SDS summary (e.g. water-miscible, no Ammonia, SDS viscosity)
  existingPdfPath: string; // local built-in path under /PDFs/... if available
  linkedDocs?: LinkedDocumentSpec[]; // multiple local docs (TDS + COA + SDS/MSDS + Brochure)
  safetyAndHandlingNotes: string; // e.g. "10:1.5 NaOH pre-neutralize" or "Zero Ammonia"

  // User Lab-Measured Incoming Lot QC
  measuredSg: number | null;
  measuredSolidsPct: number | null;
  measuredPh: number | null;
  measuredMoisturePct: number | null;
  preGelMadeDate?: string; // e.g. "2026-12-22T09:00" — Date & Time of 8% WBS Pre-Gel making
  preGelAgeHours: number | null; // especially for Bentone WBS 8% Pre-Gel (> 48 h)
  incomingViscoQc?: ViscoQcScan | null;
  viscoHistory?: ViscoQcScan[]; // Archived / time-series ViscoQC scans for multi-day deviation tracking
  thermalProfile?: ThermalCalibrationProfile | null;

  // R2 Files & Mirror
  attachments: R2Attachment[];
  r2Prefix: string; // "Machine Colorants/raw-materials/<slug>/"
  r2JsonKey?: string;
  updatedAt: string;
  createdAt: string;
}

export interface ThermalCalibrationProfile {
  refTemp1C: number;
  refTemp2C: number;
  betaByRpm: Record<number, number>; // per-RPM Arrhenius slope beta (1/°C)
  meanBetaPerC: number;
  pctPerCAt10?: number | null;
  pctPerCAt100?: number | null;
  calibratedAt: string;
  sourceNote?: string;
}

export type CommercialColorFamily =
  | "Reds"
  | "Yellows"
  | "Blues & Violets"
  | "Greens"
  | "Blacks"
  | "Whites (TiO2)"
  | "Extender / Other";

export interface CommercialColorantRecord {
  _id?: string;
  slug: string; // e.g. "ap-63-deep-blue-pb15-3"
  code: string; // e.g. "AP-63-DB"
  brand: string; // e.g. "Asian Paints", "Berger", "Soujanya Smartint"
  productName: string; // e.g. "63 ap Deep Blue"
  colorFamily: CommercialColorFamily;
  pigmentIndex: string; // e.g. "PB15:3", "PR101", "PY42", "PY74", "PG7", "PBk7", "PW6"
  batchNumber: string; // e.g. "AP-B26-041"
  mfgDate?: string;
  acquiredDate: string;

  // Manufacturer Datasheet Specs (when available)
  tdsPigmentPct: string;
  tdsSolidsPct: string;
  tdsDensityRange: string;
  tdsPhRange: string;
  tdsViscositySpec: string;
  sdsHighlights: string;
  existingPdfPath?: string;
  linkedDocs?: LinkedDocumentSpec[];
  safetyAndHandlingNotes: string;

  // Lab-Measured QC Properties
  measuredSg: number | null;
  measuredPh: number | null;
  measuredSolidsPct: number | null;
  measuredPigmentPct: number | null;
  hegmanUnits: number | null;
  hegmanUm: number | null;

  // Multi-Temperature / Multi-Batch ViscoQC 300 Scans (unlimited runs per commercial tin)
  viscoScans: ViscoQcScan[];
  thermalProfile?: ThermalCalibrationProfile | null;

  // Spectrophotometer Reflectance, K/S & CIELAB Report (via Kc-spectro HMAC bridge)
  opticalReport?: OpticalStabilityReport | null;

  // R2 Files & JSON Mirror
  attachments: R2Attachment[];
  r2Prefix: string; // "Machine Colorants/commercial-colorants/<slug>/"
  r2JsonKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RawMaterialLotSnapshot {
  materialId?: string;
  slug: string;
  code: string;
  name: string;
  category: RawMaterialCategory;
  lotNumber: string;
  measuredSg: number | null;
  measuredSolidsPct: number | null;
  measuredPh: number | null;
}

export interface ExpandedWeightsSnapshot {
  pasteWt: number;
  talc: number;
  kaolin: number;
  bentoneWbs: number;
  hec: number;
  deltaS5225: number;
  naoh25: number;
  peg400: number;
  coHumectant: number;
  defoamer: number;
  biocide: number;
  freeWaterAddedPct: number;
  totalWaterPct: number;
  actualPigmentPct: number;
  totalParticulateSolidsPct: number;
  totalFilmPlasticizingLiquidsPct: number;
  solidsToLiquidsWt: number;
  talcToPegWt: number;
  theoreticalSg: number;
  passCount: number;
  warnCount: number;
  failCount: number;
}

export interface QcCheckpointLog {
  id: string;
  stageLabel: string; // e.g. "6 h", "36 h", "5 Days", "1 Month Shelf", "Post-Oven"
  testedAt: string; // ISO date/datetime e.g. "2026-12-24T14:30"
  conditionType:
    | "Undisturbed Top"
    | "After 30s Stir"
    | "Post-Oven"
    | "Ambient Check"
    | "Bottom 30% Decant";
  tempC: number | null;
  stormerKu: number | null;
  measuredPh: number | null;
  hegmanUnits: number | null;
  hegmanUm: number | null;
  syneresisObserved:
    | "None"
    | "Clear Water Puddle"
    | "Amber/Yellow Oil (PPG Bleed)"
    | "Skin / Crust";
  viscoQc: ViscoQcScan | null;
  notes: string;
}

export interface ExperimentOutputs {
  // 1. Physical QC
  measuredSg: number | null;
  measuredPh: number | null;
  hegmanUm: number | null;
  hegmanUnits: number | null; // 0–8
  appearanceNotes: string;

  // 2. Stormer KU
  stormerRoomKu: number | null;
  stormerRoomTempC: number | null;
  stormerColdKu: number | null; // < 20 °C
  stormerColdTempC?: number | null;
  stormerHotKu: number | null; // 45–50 °C
  stormerHotTempC?: number | null;

  // 3. ViscoQC 300 Curves (200 mL cup @ 70 mm groove)
  visco0h?: ViscoQcScan | null; // Fresh / cooled right after HSD
  visco24h?: ViscoQcScan | null; // True Day-1 baseline (after +11-22% WBS rebuild)

  // 3B. Flexible Unlimited Time-Series QC Checkpoints (Any Date / Hour / Future Check)
  customCheckpoints?: QcCheckpointLog[];

  // 4. Undisturbed Room-Temp Idle Stability (Top 70 mm, Zero Stirring Before Test)
  idle48hTop10Rpm: number | null;
  idle72hTop10Rpm: number | null;
  syneresisObserved: "None" | "Clear Water Puddle" | "Amber/Yellow Oil (PPG Bleed)" | "Skin / Crust";

  // 5. Accelerated Sealed Glass Jar Oven Aging (50–55 °C, cooled to 25 °C before check)
  ovenDays: number | null; // 7 or 14
  ovenTempC: number | null; // e.g. 52
  ovenWeightLossG: number | null; // target < 0.5 g
  ovenTopSurface: "Clean / Uniform" | "Clear Water Layer" | "Amber Oil Bleed" | "Dry Crust";
  ovenTop10Rpm: number | null;
  ovenSpatulaBottomProbe: "Clean / Liquid to Floor" | "Soft Fluffy Pillow" | "Hard Putty / Cake";
  ovenBottom30Decant10Rpm: number | null;
  ovenRecovery30sStir10Rpm: number | null;

  // 6. Open-Air / Paint & SANTINT A3-Max Shop Checks
  openTip18hScore: number | null; // 0–5
  openCup24hShiftPct: number | null; // target <= +-15%
  basePaintKuBefore: number | null;
  basePaintKuAfter: number | null;
  basePaintKuDrop: number | null; // target < 10 KU
  film75umDryTack: "Hard / Non-Tacky" | "Slight Tack" | "Permanently Tacky";
  a3MaxTenShotTargetG: number | null;
  a3MaxTenShotActualG: number | null;
  a3MaxShotErrorPct: number | null; // target <= +-3.0%

  // 7. Optical & Spectrophotometer Stability (via Kc-spectro HMAC Bridge)
  opticalStability?: OpticalStabilityReport | null;
}

export type OpticalStageRole =
  | "day0"
  | "day1"
  | "idle48h"
  | "idle72h"
  | "aged"
  | "top"
  | "bottom"
  | "rubout"
  | "unrubbed"
  | "benchmark"
  | "other";

export interface OpticalCurvePoint {
  nm: number;
  R?: number;
  ks?: number;
  deltaPct?: number;
}

export interface OpticalLab {
  L: number;
  a: number;
  b: number;
}

export interface OpticalDeltaLab {
  dL: number;
  da: number;
  db: number;
}

export type IlluminantKey = "D65" | "A" | "TL84";

export interface OpticalDay0Summary {
  label: string;
  stageRole: OpticalStageRole | string;
  sourceName: string;
  specularMode: "SCI" | "SCE";
  labByIlluminant: Record<IlluminantKey, OpticalLab>;
  hexByIlluminant: Record<IlluminantKey, string>;
  peakAbsorptionNm: number;
  peakKs: number;
  tintingStrengthPct: number;
  reflectanceCurve: Array<{ nm: number; R: number }>;
  ksCurve: Array<{ nm: number; ks: number }>;
}

export interface OpticalStabilityStageResult {
  id: string;
  label: string;
  stageRole: OpticalStageRole | string;
  sourceName: string;
  labByIlluminant: Record<IlluminantKey, OpticalLab>;
  hexByIlluminant: Record<IlluminantKey, string>;
  deltaEByIlluminant: Record<IlluminantKey, number>;
  deltaLabByIlluminant: Record<IlluminantKey, OpticalDeltaLab>;
  weightedDeltaE: number;
  metamerismIndex: number;
  observerMetamerismIndex?: number;
  tintingStrengthPct: number;
  peakAbsorptionNm: number;
  peakSampleKs: number;
  verdict: "Pass" | "Warn" | "Fail";
  illuminantWarnings: string[];
  diagnosis: string[];
  reflectanceCurve: Array<{ nm: number; R: number }>;
  ksCurve: Array<{ nm: number; ks: number }>;
  residualCurve: Array<{ nm: number; deltaPct: number }>;
}

export interface OpticalStabilityReport {
  protocol: {
    engine: string;
    filmThicknessMicrons: number;
    physicalFailureDeltaE: number;
    specularMode: "SCI" | "SCE";
    glossLevel: string;
    saundersonK1: number;
    saundersonK2: number;
    wavelengths: number[];
  };
  analyzedAt: string;
  overallVerdict: "Pass" | "Warn" | "Fail";
  maxDeltaED65: number;
  topVsBottomDeltaE: number | null;
  rubOutDeltaE: number | null;
  day0: OpticalDay0Summary;
  stages: OpticalStabilityStageResult[];
}

export interface ExperimentRecord {
  _id?: string;
  batchCode: string; // e.g. "MC-EXT40-P765-001"
  title: string;
  studioPage: StudioPageType;
  targetScope: TargetScopeType;
  commercialBrand?: string; // e.g. "Asian Paints", "Berger", "Colanyl"
  commercialProductName?: string; // e.g. "63 ap Deep Blue"
  verdict: ExperimentVerdict;
  operatorName: string;
  experimentDate: string; // YYYY-MM-DD

  // Recipe Input Snapshot (allows 1-Click Reload into Calculator)
  pasteId: string;
  pasteCode: string;
  pasteName: string;
  pigmentCode: string;
  extenderBase: ExtenderBaseFormula;
  blend: PidifineExtenderBlend;
  batchSizeG: number;
  talcGrade: "2um" | "2050n";
  coHumectantType: "PPG 725" | "Glycerol";
  paintSystem: "water" | "universal";
  preGelConcPct: number;
  usePreGel: boolean;
  expandedWeights: ExpandedWeightsSnapshot;

  // Active Raw Material Lot Traceability
  rawMaterialLots: RawMaterialLotSnapshot[];

  // Process & Dispersion Notes
  hsdRpm: number | null;
  hsdMinutes: number | null;
  maxBatchTempC: number | null;
  wbsPreGelAgeHours: number | null;
  processNotes: string;

  // Measured Lab Outputs
  outputs: ExperimentOutputs;

  // Conclusions & Next Action for AI/Team
  observations: string;
  nextAction: string;

  // R2 Files & JSON Backup Mirror
  attachments: R2Attachment[];
  r2Prefix: string; // "Machine Colorants/experiments/<batchCode>/"
  r2JsonKey?: string;
  createdAt: string;
  updatedAt: string;
}

export const STANDARD_VISCOQC_RPMS = [
  10, 20, 30, 40, 50, 60, 70, 80, 90, 100,
] as const;

export function createEmptyViscoQcScan(
  spindle: ViscoQcScan["spindle"] = "RH4",
  measuredAt = "24h baseline"
): ViscoQcScan {
  return {
    measuredAt,
    spindle,
    cup: "200 mL (70 mm groove)",
    tempC: 25,
    points: STANDARD_VISCOQC_RPMS.map((rpm) => ({
      rpm,
      viscMpas: null,
      torquePct: null,
    })),
    ratio10to100: null,
    notes: "",
  };
}

export function normalizeViscoQcScan(
  scan?: ViscoQcScan | null,
  defaultSpindle: ViscoQcScan["spindle"] = "RH4",
  defaultLabel = "24h baseline"
): ViscoQcScan {
  const base = createEmptyViscoQcScan(defaultSpindle, defaultLabel);
  if (!scan) return base;
  const byRpm = new Map(scan.points?.map((p) => [p.rpm, p]) || []);
  return {
    ...base,
    ...scan,
    points: STANDARD_VISCOQC_RPMS.map((rpm) => ({
      rpm,
      viscMpas: byRpm.get(rpm)?.viscMpas ?? null,
      torquePct: byRpm.get(rpm)?.torquePct ?? null,
    })),
    ratio10to100: computeRatio10to100(scan),
  };
}

export function computeRatio10to100(scan?: ViscoQcScan | null): number | null {
  if (!scan?.points?.length) return null;
  const p10 = scan.points.find((p) => p.rpm === 10)?.viscMpas;
  const p100 = scan.points.find((p) => p.rpm === 100)?.viscMpas;
  if (p10 && p100 && p100 > 0) {
    return Number((p10 / p100).toFixed(2));
  }
  return null;
}

export function createEmptyOutputs(defaultSpindle: ViscoQcScan["spindle"] = "RH4"): ExperimentOutputs {
  return {
    measuredSg: null,
    measuredPh: null,
    hegmanUm: null,
    hegmanUnits: null,
    appearanceNotes: "",
    stormerRoomKu: null,
    stormerRoomTempC: 25,
    stormerColdKu: null,
    stormerColdTempC: 18,
    stormerHotKu: null,
    stormerHotTempC: 48,
    visco0h: createEmptyViscoQcScan(defaultSpindle, "0h cooled"),
    visco24h: createEmptyViscoQcScan(defaultSpindle, "24h baseline"),
    customCheckpoints: [],
    idle48hTop10Rpm: null,
    idle72hTop10Rpm: null,
    syneresisObserved: "None",
    ovenDays: 7,
    ovenTempC: 52,
    ovenWeightLossG: null,
    ovenTopSurface: "Clean / Uniform",
    ovenTop10Rpm: null,
    ovenSpatulaBottomProbe: "Clean / Liquid to Floor",
    ovenBottom30Decant10Rpm: null,
    ovenRecovery30sStir10Rpm: null,
    openTip18hScore: null,
    openCup24hShiftPct: null,
    basePaintKuBefore: null,
    basePaintKuAfter: null,
    basePaintKuDrop: null,
    film75umDryTack: "Hard / Non-Tacky",
    a3MaxTenShotTargetG: null,
    a3MaxTenShotActualG: null,
    a3MaxShotErrorPct: null,
  };
}
