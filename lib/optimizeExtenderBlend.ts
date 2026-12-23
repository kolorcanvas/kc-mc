import {
  estimateBlendedViscosity,
  type BlendViscosityEstimate,
} from "./evaluateViscosity";
import type { ViscoQcScan } from "./experimentTypes";
import {
  evaluatePidifineRecipe,
  PIDIFINE_PASTES,
  type PidifineEvaluation,
  type PidifineSpec,
} from "./pidifineData";
import {
  expandExtenderBlendToWeights,
  type ExtenderBaseFormula,
  type PidifineExtenderBlend,
} from "./pidifineExtenderData";

export const SDS_FALLBACK_VISC_BY_ID: Record<string, number> = {
  P701: 2150,
  P721: 2600,
  P731: 1500,
  P751: 1500,
  P765: 2200,
  P768: 2200,
};

export interface OptimizeBlendInput {
  spec: PidifineSpec;
  extenderBase: ExtenderBaseFormula;
  assumedPigmentPct?: number;
  assumedSolidsPct?: number;
  talcGrade?: "2um" | "2050n";
  coHumectantType?: "PPG 725" | "Glycerol";
  paintSystem?: "water" | "universal";
  preGelConcPct?: number;
  prefer2umExtenderBase?: boolean;
  pasteRecordedScan?: ViscoQcScan | null;
  extenderRecordedScan?: ViscoQcScan | null;
}

export interface OptimizedBlendResult {
  blend: PidifineExtenderBlend;
  recipeEval: PidifineEvaluation;
  viscEstimate: BlendViscosityEstimate;
  score: number;
  summary: string;
}

function buildBlendWithTrim(
  spec: PidifineSpec,
  extenderBase: ExtenderBaseFormula,
  pasteWt: number,
  extWt: number,
  extraPeg400: number,
  extraCoHumectant: number,
  extraWbsPreGel: number,
  preGelConcPct: number
): PidifineExtenderBlend {
  const isOxide = spec.category === "EASY";
  const addedWbsOnly = (extraWbsPreGel * preGelConcPct) / 100;
  const addedTalcAndWbs = (extenderBase.talc * extWt) / 100 + (extenderBase.bentoneWbs * extWt) / 100;
  // Extra DELTA-S needed if 0% extender base on Oxides or extra WBS pre-gel added
  const extraDeltaS =
    extWt < 4 && isOxide
      ? Number(Math.max(0.25, addedWbsOnly * 0.5).toFixed(2))
      : Number((addedWbsOnly * 0.12).toFixed(2));
  const extraNaoh = Number((extraDeltaS * 0.15).toFixed(2));
  const extraDefoamer = Number(
    Math.max(0, 0.5 - (extenderBase.defoamer * extWt) / 100).toFixed(2)
  );
  const extraBiocide = Number(
    Math.max(0, 0.2 - (extenderBase.biocide * extWt) / 100).toFixed(2)
  );

  // Skip pre-check if zero talc+WBS
  void addedTalcAndWbs;

  return {
    pasteWt: Number(pasteWt.toFixed(1)),
    extenderBaseWt: Number(extWt.toFixed(1)),
    extraPeg400: Number(extraPeg400.toFixed(2)),
    extraCoHumectant: Number(extraCoHumectant.toFixed(2)),
    extraWbs: 0,
    extraWbsPreGel: Number(extraWbsPreGel.toFixed(2)),
    extraHec: 0,
    extraDeltaS,
    extraNaoh,
    extraDefoamer,
    extraBiocide,
  };
}

export function optimizePidifineExtenderBlend(
  input: OptimizeBlendInput
): OptimizedBlendResult {
  const {
    spec,
    extenderBase,
    assumedPigmentPct = spec.defaultAssumedPigmentPct,
    assumedSolidsPct = spec.defaultAssumedSolidsPct,
    talcGrade = "2um",
    coHumectantType = "PPG 725",
    paintSystem = "water",
    preGelConcPct = 8,
    prefer2umExtenderBase = true,
    pasteRecordedScan = null,
    extenderRecordedScan = null,
  } = input;

  const ctx = {
    spec,
    extenderBase,
    assumedPigmentPct,
    assumedSolidsPct,
    talcGrade,
    coHumectantType,
    paintSystem,
    preGelConcPct,
    pasteRecordedScan,
    extenderRecordedScan,
  };

  // Low-tint 25% ready base uses a 1..5% straight dilution
  if (extenderBase.id === "low-tint-25") {
    let best: OptimizedBlendResult | null = null;
    for (let pasteWt = 1.0; pasteWt <= 5.0; pasteWt += 0.5) {
      const blend: PidifineExtenderBlend = {
        pasteWt: Number(pasteWt.toFixed(1)),
        extenderBaseWt: Number((100 - pasteWt).toFixed(1)),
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
      const scored = scoreCandidate(blend, ctx);
      if (!best || scored.score > best.score) best = scored;
    }
    return best!;
  }

  const [pMin, pMax] = spec.targetPosPigmentRange;
  const pasteMin = Math.max(12, Math.ceil(((pMin + 0.05) / assumedPigmentPct) * 100 * 2) / 2);
  const pasteMax = Math.min(86, Math.floor((pMax / assumedPigmentPct) * 100 * 2) / 2);
  const pasteMid = Number(((pasteMin + pasteMax) / 2).toFixed(1));

  // Coarse grid (~5 paste steps × 6 ext steps × 5 peg × 3 ppg × 4 preGel ≈ 1,800 cheap checks)
  const pasteCoarse = Array.from(
    new Set([
      pasteMin,
      Number((pasteMin + (pasteMid - pasteMin) * 0.5).toFixed(1)),
      pasteMid,
      Number((pasteMid + (pasteMax - pasteMid) * 0.5).toFixed(1)),
      pasteMax,
    ])
  ).filter((p) => p >= 12 && p <= 88);

  const isOxide = spec.category === "EASY";
  const extCoarse: number[] = isOxide
    ? prefer2umExtenderBase
      ? [5.0, 6.0, 7.5, 4.0, 0.0]
      : [0.0, 5.0]
    : [15, 20, 25, 27.5, 30, 32.5, 35].filter(
        (x) => extenderBase.talc === 0 || (extenderBase.talc * x) / 100 <= 15.5
      );

  const preGelCoarse = [0, 2.0, 4.0, 6.0];
  const pegCoarse = isOxide ? [2.0, 4.5, 7.5, 10.5, 12.5, 14.0] : [0, 2.5, 5.0, 7.5, 9.5];
  const coHumCoarse = [0, 2.0, 4.0];

  let best: OptimizedBlendResult | null = null;

  for (const pasteWt of pasteCoarse) {
    for (const extWt of extCoarse) {
      if (pasteWt + extWt > 96) continue;
      for (const extraPeg400 of pegCoarse) {
        for (const extraCoHumectant of coHumCoarse) {
          for (const extraWbsPreGel of preGelCoarse) {
            if (pasteWt + extWt + extraPeg400 + extraCoHumectant + extraWbsPreGel > 99) continue;
            const addedTalc = (extenderBase.talc * extWt) / 100;
            const totalPeg = (extenderBase.peg400 * extWt) / 100 + extraPeg400;
            if (addedTalc > 0 && totalPeg > 0 && addedTalc / totalPeg >= 4.7) continue;

            const blend = buildBlendWithTrim(
              spec,
              extenderBase,
              pasteWt,
              extWt,
              extraPeg400,
              extraCoHumectant,
              extraWbsPreGel,
              preGelConcPct
            );
            const res = scoreCandidate(blend, ctx);
            if (!best || res.score > best.score) best = res;
          }
        }
      }
    }
  }

  // Stage 2: Coordinate-descent local refinement around coarse winner (fast, < 5 ms)
  if (best) {
    let improved = true;
    let iter = 0;
    while (improved && iter < 4) {
      improved = false;
      iter++;
      const cur = best.blend;
      const pasteNbrs = [cur.pasteWt - 1, cur.pasteWt - 0.5, cur.pasteWt, cur.pasteWt + 0.5, cur.pasteWt + 1].filter(
        (v) => v >= Math.max(10, pasteMin - 1) && v <= Math.min(88, pasteMax + 1)
      );
      const extNbrs = isOxide
        ? [cur.extenderBaseWt]
        : [cur.extenderBaseWt - 2.5, cur.extenderBaseWt, cur.extenderBaseWt + 2.5].filter(
            (v) => v >= 12.5 && v <= 40
          );
      const pegNbrs = [cur.extraPeg400 - 1, cur.extraPeg400 - 0.5, cur.extraPeg400, cur.extraPeg400 + 0.5, cur.extraPeg400 + 1].filter(
        (v) => v >= 0 && v <= 15
      );
      const coNbrs = [
        cur.extraCoHumectant - 1,
        cur.extraCoHumectant - 0.5,
        cur.extraCoHumectant,
        cur.extraCoHumectant + 0.5,
        cur.extraCoHumectant + 1,
      ].filter((v) => v >= 0 && v <= 8);
      const wbsNbrs = [
        (cur.extraWbsPreGel ?? 0) - 1,
        (cur.extraWbsPreGel ?? 0) - 0.5,
        cur.extraWbsPreGel ?? 0,
        (cur.extraWbsPreGel ?? 0) + 0.5,
        (cur.extraWbsPreGel ?? 0) + 1,
      ].filter((v) => v >= 0 && v <= 8);

      // Vary along pairs cleanly to refine exact ratio & viscosity
      for (const p of pasteNbrs) {
        for (const e of extNbrs) {
          for (const g of pegNbrs) {
            const blend = buildBlendWithTrim(
              spec,
              extenderBase,
              p,
              e,
              g,
              cur.extraCoHumectant,
              cur.extraWbsPreGel ?? 0,
              preGelConcPct
            );
            const res = scoreCandidate(blend, ctx);
            if (res.score > best.score + 0.01) {
              best = res;
              improved = true;
            }
          }
        }
      }
      for (const c of coNbrs) {
        for (const w of wbsNbrs) {
          const blend = buildBlendWithTrim(
            spec,
            extenderBase,
            best.blend.pasteWt,
            best.blend.extenderBaseWt,
            best.blend.extraPeg400,
            c,
            w,
            preGelConcPct
          );
          const res = scoreCandidate(blend, ctx);
          if (res.score > best.score + 0.01) {
            best = res;
            improved = true;
          }
        }
      }
    }
  }

  return best!;
}

function scoreCandidate(
  blend: PidifineExtenderBlend,
  ctx: {
    spec: PidifineSpec;
    extenderBase: ExtenderBaseFormula;
    assumedPigmentPct: number;
    assumedSolidsPct: number;
    talcGrade: "2um" | "2050n";
    coHumectantType: "PPG 725" | "Glycerol";
    paintSystem: "water" | "universal";
    preGelConcPct: number;
    pasteRecordedScan: ViscoQcScan | null;
    extenderRecordedScan: ViscoQcScan | null;
  }
): OptimizedBlendResult {
  const weights = expandExtenderBlendToWeights(blend, ctx.extenderBase, ctx.preGelConcPct);
  const recipeEval = evaluatePidifineRecipe(
    ctx.spec,
    weights,
    ctx.assumedPigmentPct,
    ctx.assumedSolidsPct,
    ctx.talcGrade,
    ctx.coHumectantType,
    ctx.paintSystem,
    {
      preDispersedBase: blend.extenderBaseWt >= 10,
      lowTintMode: ctx.extenderBase.id === "low-tint-25",
      lowTintPasteWt: blend.pasteWt,
    }
  );

  const viscEstimate = estimateBlendedViscosity({
    pasteCode: ctx.spec.pidifineCode,
    pasteWtPct: blend.pasteWt,
    pasteRecordedScan: ctx.pasteRecordedScan,
    pasteFallbackSdsViscMpas: SDS_FALLBACK_VISC_BY_ID[ctx.spec.id] ?? 1800,
    extenderBaseWtPct: blend.extenderBaseWt,
    extenderBaseName: ctx.extenderBase.name,
    extenderBaseWbsPct: ctx.extenderBase.bentoneWbs,
    extenderRecordedScan: ctx.extenderRecordedScan,
    totalWbsPct: weights.bentoneWbs,
    totalTalcPct: weights.talc,
    totalPeg400Pct: weights.peg400,
    totalCoHumectantPct: weights.coHumectant,
    coHumectantType: ctx.coHumectantType,
    totalDeltaSPct: weights.deltaS5225,
    freeWaterPct: Math.max(0, recipeEval.freeWaterAddedPct),
    hecPct: weights.hec,
  });

  const ve = viscEstimate.evaluation;
  const est = viscEstimate.estimated25C;

  // Heavy penalty for any FAIL or WARN in either Recipe Guardrails OR Viscosity Estimator
  let score = 100000;
  score -= recipeEval.failCount * 12000 + recipeEval.warnCount * 650;
  score -= ve.failCount * 12000 + ve.warnCount * 650;

  // Reward ideal Viscosity sweet spots (10 rpm 1,800-3,200; 100 rpm 550-920; Shear 3.3-4.3; 74-84 KU)
  score -= Math.abs(est.vis10 - 2450) * 0.04;
  score -= Math.abs(est.vis100 - 740) * 0.08;
  score -= Math.abs(est.shearRatio10to100 - 3.7) * 45;
  score -= Math.abs(est.estimatedRoomKu - 78) * 10;

  // Reward ideal Recipe sweet spots
  const [pMin, pMax] = ctx.spec.targetPosPigmentRange;
  const pMid = (pMin + pMax) / 2;
  score -= Math.abs(recipeEval.actualPigmentPct - pMid) * 18;
  score -= Math.abs(recipeEval.totalFilmPlasticizingLiquidsPct - 18.5) * 8;
  score -= Math.abs(recipeEval.solidsToLiquidsWt - 1.45) * 30;
  if (blend.extenderBaseWt >= 5 && blend.extenderBaseWt <= 32.5) score += 25;

  const totalPass = recipeEval.passCount + ve.passCount;
  const totalChecks = recipeEval.checks.length + ve.checks.length;
  const summary = `${totalPass}/${totalChecks} checks passing · ${blend.pasteWt}% ${ctx.spec.pidifineCode} + ${blend.extenderBaseWt}% ${ctx.talcGrade === "2um" ? "2 µm" : "5 µm"} Base → Pred. ${est.vis10.toLocaleString()}→${est.vis100.toLocaleString()} mPa·s (${est.estimatedRoomKu} KU)`;

  return {
    blend,
    recipeEval,
    viscEstimate,
    score: Number(score.toFixed(2)),
    summary,
  };
}

export function auditAllPidifinePastes(input: Omit<OptimizeBlendInput, "spec">) {
  return PIDIFINE_PASTES.map((spec) => ({
    spec,
    optimized: optimizePidifineExtenderBlend({ ...input, spec }),
  }));
}
