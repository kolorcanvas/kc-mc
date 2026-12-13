import { DENSITIES, PigmentSpec, RecipeWeights, WEIGHT_FACTORS } from "./colorantsData";

export type CheckStatus = "PASS" | "WARN" | "FAIL";

export interface CheckResult {
  id: string;
  label: string;
  status: CheckStatus;
  valueText: string;
  targetText: string;
  message: string;
  howToFix?: string;
  ifTooLow: string;
  ifTooHigh: string;
}

export interface RecipeEvaluation {
  waterPct: number;
  totalSolidsPct: number;
  totalHumectantPct: number;
  humectantPlusDispersantPct: number;
  solidsToLiquidsWt: number;
  talcToPegWt: number;
  valsparEquivRatio: number;
  expectedNaohPct: number;
  deltaSOnPigmentPct: number;
  checks: CheckResult[];
  failCount: number;
  warnCount: number;
  passCount: number;
}

export function evaluateRecipe(
  pigment: PigmentSpec,
  recipe: RecipeWeights,
  talcGrade: "2um" | "2050n",
  coHumectantType: "PPG 725" | "Glycerol",
  paintSystem: "water" | "universal" = "water"
): RecipeEvaluation {
  const nonWater =
    recipe.pigment +
    recipe.talc +
    recipe.kaolin +
    recipe.bentoneWbs +
    recipe.hec +
    recipe.deltaS5225 +
    recipe.naoh25 +
    recipe.peg400 +
    recipe.coHumectant +
    recipe.defoamer +
    recipe.biocide;

  const waterPct = Number((100 - nonWater).toFixed(2));
  const totalSolidsPct = recipe.pigment + recipe.talc + recipe.kaolin + recipe.bentoneWbs;
  const totalHumectantPct = recipe.peg400 + recipe.coHumectant;
  const humectantPlusDispersantPct = totalHumectantPct + recipe.deltaS5225;
  const solidsToLiquidsWt = humectantPlusDispersantPct > 0 ? totalSolidsPct / humectantPlusDispersantPct : 99;
  const talcToPegWt = recipe.peg400 > 0 ? recipe.talc / recipe.peg400 : recipe.talc > 0 ? 99 : 0;
  const fPig = pigment.typicalSG / DENSITIES.peg400;
  const valsparEquivRatio =
    totalHumectantPct > 0
      ? (recipe.pigment / fPig +
          recipe.talc / WEIGHT_FACTORS.talc +
          recipe.kaolin / WEIGHT_FACTORS.kaolin +
          recipe.bentoneWbs / WEIGHT_FACTORS.bentoneWbs) /
        totalHumectantPct
      : 99;
  const expectedNaohPct = Number((recipe.deltaS5225 * 0.15).toFixed(2));
  const clayPlusExt = recipe.talc + recipe.kaolin + recipe.bentoneWbs;
  const isExtConcentrate = pigment.id === "EXT_TALC60" || (recipe.pigment === 0 && clayPlusExt > 0);
  const deltaSOnPigmentPct =
    recipe.pigment > 0
      ? (recipe.deltaS5225 / recipe.pigment) * 100
      : clayPlusExt > 0
      ? (recipe.deltaS5225 / clayPlusExt) * 100
      : 0;

  const checks: CheckResult[] = [];

  // 1. Water balance check
  checks.push({
    id: "water",
    label: "Batch Total / Water Balance",
    status: waterPct < 5 ? "FAIL" : waterPct < 12 ? "WARN" : "PASS",
    valueText: `Water: ${waterPct.toFixed(2)}%`,
    targetText: "≥ 12% water (Total = 100%)",
    message:
      waterPct < 0
        ? `Formula exceeds 100% by ${Math.abs(waterPct).toFixed(2)}% — reduce solids or liquids!`
        : waterPct < 12
        ? "Very little water left — batch may be too thick to mill or pump."
        : "Plenty of water balance for pre-mix (90%) and post-grind flush (10%).",
    ifTooLow: "Over 100% total or thick un-pumpable paste; cannot dissolve/hydrate Bentone WBS properly.",
    ifTooHigh: "Too watery → settling, low tinting strength, and dripping from open nozzles.",
  });

  // 2. Talc : PEG 400 weight ratio
  const talcStatus: CheckStatus =
    recipe.talc === 0
      ? "PASS"
      : talcToPegWt >= 4.9
      ? isExtConcentrate
        ? "WARN"
        : "FAIL"
      : talcToPegWt > 3.7
      ? "WARN"
      : "PASS";
  const talcFix =
    talcStatus !== "PASS"
      ? `Currently ${recipe.talc.toFixed(1)}% Talc ÷ ${recipe.peg400.toFixed(1)}% PEG 400 = ${talcToPegWt.toFixed(2)}:1. To reach 3.7:1, decrease Talc by ${(recipe.talc - 3.7 * recipe.peg400).toFixed(1)}% OR increase PEG 400 by ${(recipe.talc / 3.7 - recipe.peg400).toFixed(1)}%.`
      : undefined;
  checks.push({
    id: "talc-peg",
    label: "Talc : PEG 400 (Weight Ratio)",
    status: talcStatus,
    valueText: recipe.peg400 > 0 ? `${talcToPegWt.toFixed(2)} : 1` : "No PEG 400",
    targetText: isExtConcentrate ? "< 4.9 : 1 if neat (higher OK for blend paste)" : "< 4.9 : 1 (ideal ≤ 2.45–3.7 : 1)",
    message:
      recipe.talc === 0
        ? "No talc used — zero talc-wicking risk at the nozzle tip."
        : talcToPegWt >= 4.9
        ? isExtConcentrate
          ? "Concentrate Paste Mode: OK when blended 15–25% into Strong Bases + extra PEG; raise PEG 400 to ≥ 12.5% if dispensing neat."
          : "EXCEEDS Valspar limit (4.9:1 wt) — high risk of overnight nozzle plugging!"
        : talcToPegWt > 3.7
        ? "Above ideal 3.7:1 wt — watch nozzle tip closely in 24 h Sand Trail test."
        : "Safe zone — talc will not wick humectant dry at the POS nozzle.",
    howToFix: talcFix,
    ifTooLow: "If pigment < 51% and total clay+extender < 2%, colorant may drip or settle.",
    ifTooHigh: "Talc absorbs liquid at the tip → dries hard and plugs uncapped POS nozzles.",
  });

  // 3. Akzo Nobel Solids : (Humectant + DELTA-S 5225) weight ratio
  const akzoStatus: CheckStatus =
    solidsToLiquidsWt < 0.8 || solidsToLiquidsWt > 2.75
      ? isExtConcentrate && solidsToLiquidsWt > 2.75
        ? "WARN"
        : "FAIL"
      : solidsToLiquidsWt < 1.0 || solidsToLiquidsWt > 2.1
      ? "WARN"
      : "PASS";
  let akzoFix: string | undefined;
  if (solidsToLiquidsWt > 2.1) {
    const needLiq = totalSolidsPct / 2.1 - humectantPlusDispersantPct;
    const cutSolids = totalSolidsPct - 2.1 * humectantPlusDispersantPct;
    akzoFix = `Currently ${totalSolidsPct.toFixed(1)}% Solids ÷ ${humectantPlusDispersantPct.toFixed(1)}% (Hum+DS) = ${solidsToLiquidsWt.toFixed(2)}:1. To reach 2.1:1: increase Humectant/DELTA-S by +${needLiq.toFixed(2)}% OR decrease Solids (Pig/Talc/Clay) by −${cutSolids.toFixed(2)}%.`;
  } else if (solidsToLiquidsWt < 1.0) {
    const needSolids = 1.0 * humectantPlusDispersantPct - totalSolidsPct;
    const cutLiq = humectantPlusDispersantPct - totalSolidsPct / 1.0;
    akzoFix = `Currently ${totalSolidsPct.toFixed(1)}% Solids ÷ ${humectantPlusDispersantPct.toFixed(1)}% (Hum+DS) = ${solidsToLiquidsWt.toFixed(2)}:1. To reach 1.0:1: increase Solids (Pig/Talc/Clay) by +${needSolids.toFixed(2)}% OR decrease Humectant/DELTA-S by −${cutLiq.toFixed(2)}%.`;
  }
  checks.push({
    id: "akzo-ratio",
    label: "Solids : (Humectant + DELTA-S 5225)",
    status: akzoStatus,
    valueText: `${solidsToLiquidsWt.toFixed(2)} : 1`,
    targetText: isExtConcentrate ? "0.8–2.75 : 1 when let-down" : "0.8–2.75 : 1 (ideal 1.0–2.1 : 1)",
    message:
      solidsToLiquidsWt < 0.8
        ? "Too much liquid relative to solids — dried paint film will be too soft!"
        : solidsToLiquidsWt > 2.75
        ? isExtConcentrate
          ? "Normal for 60% Extender Paste Concentrate — balance with extra PEG/PPG during Strong Base let-down."
          : "Too much solid relative to liquid — high risk of nozzle drying & blockage!"
        : solidsToLiquidsWt < 1.0 || solidsToLiquidsWt > 2.1
        ? "Acceptable (inside 0.8–2.75:1), though outside the 1.0–2.1:1 sweet spot."
        : "Right in Akzo Nobel's ideal sweet spot (1.0–2.1:1 wt).",
    howToFix: akzoFix,
    ifTooLow: "Final tinted paint film stays soft, tacky, and easily damaged/blocked.",
    ifTooHigh: "Colorant dries inside or at the nozzle outlet, causing plugs/inaccurate dosing.",
  });

  // 4. Combined Humectant + DELTA-S 5225 <= 28%
  const humDsStatus: CheckStatus =
    humectantPlusDispersantPct > 28
      ? "FAIL"
      : humectantPlusDispersantPct > 24
      ? "WARN"
      : humectantPlusDispersantPct < 10
      ? "WARN"
      : "PASS";
  const humDsFix =
    humectantPlusDispersantPct > 24
      ? `Currently ${totalHumectantPct.toFixed(1)}% Humectant + ${recipe.deltaS5225.toFixed(1)}% DELTA-S = ${humectantPlusDispersantPct.toFixed(1)}%. Decrease Humectant or DELTA-S by −${(humectantPlusDispersantPct - 23.5).toFixed(1)}% to hit the 23.5% ideal ceiling.`
      : humectantPlusDispersantPct < 10
      ? `Currently ${humectantPlusDispersantPct.toFixed(1)}%. Increase PEG 400 / ${coHumectantType} by +${(13 - humectantPlusDispersantPct).toFixed(1)}% to reach at least 13%.`
      : undefined;
  checks.push({
    id: "hum-ds",
    label: "Combined Humectant + DELTA-S 5225",
    status: humDsStatus,
    valueText: `${humectantPlusDispersantPct.toFixed(1)} wt%`,
    targetText: "≤ 28 wt% (ideal 13–23.5 wt%)",
    message:
      humectantPlusDispersantPct > 28
        ? "EXCEEDS 28 wt% ceiling — dried paint film will be soft and fail blocking!"
        : humectantPlusDispersantPct > 24
        ? "Approaching 28 wt% max — run ASTM D 4946-89 Blocking Test."
        : humectantPlusDispersantPct < 10
        ? "Very low humectant+dispersant — tip may dry out quickly in open nozzles."
        : "Well balanced — protects open nozzles without softening paint film.",
    howToFix: humDsFix,
    ifTooLow: "Short open time → nozzle crusting and hard plugs overnight.",
    ifTooHigh: "Plasticizes paint binder → soft film, slow drying, sticking/blocking.",
  });

  // 5. DELTA-S 5225 alone <= 13% AND Delta TDS % on pigment (or extender in concentrate mode)
  const isInorganic = pigment.category === "EASY" || pigment.id === "PW6" || isExtConcentrate;
  const tdsPctRange: [number, number] = isInorganic ? [5, 10] : [10, 20];
  const extAllowance = isExtConcentrate
    ? 0
    : recipe.talc * 0.05 + recipe.kaolin * 0.05 + recipe.bentoneWbs * 0.1;
  const activeSolidBasis = isExtConcentrate ? clayPlusExt : recipe.pigment;
  const dsTdsMin = (activeSolidBasis * tdsPctRange[0]) / 100;
  const dsTdsMaxWithExt = (activeSolidBasis * tdsPctRange[1]) / 100 + extAllowance;

  const dsStatus: CheckStatus =
    recipe.deltaS5225 > 13
      ? "FAIL"
      : recipe.deltaS5225 > dsTdsMaxWithExt + 0.5 || recipe.deltaS5225 < dsTdsMin * 0.85
      ? "WARN"
      : "PASS";
  const dsFix =
    recipe.deltaS5225 > 13
      ? `Reduce DELTA-S 5225 by −${(recipe.deltaS5225 - 13).toFixed(2)}% (and re-run Auto NaOH).`
      : recipe.deltaS5225 > dsTdsMaxWithExt + 0.5
      ? `Delta TDS suggests ${tdsPctRange[0]}–${tdsPctRange[1]}% on ${isExtConcentrate ? "talc/extender" : "pigment"} (${((activeSolidBasis * tdsPctRange[1]) / 100).toFixed(2)} g)${extAllowance > 0 ? ` + ~${extAllowance.toFixed(2)} g ext/WBS` : ""} = ${dsTdsMaxWithExt.toFixed(2)} g max.`
      : recipe.deltaS5225 < dsTdsMin * 0.85
      ? `Below Delta TDS ${tdsPctRange[0]}% min (${dsTdsMin.toFixed(2)} g). Raise DELTA-S 5225 by +${(dsTdsMin - recipe.deltaS5225).toFixed(2)} g (and click Auto NaOH).`
      : undefined;
  checks.push({
    id: "delta-s",
    label: "DELTA-S 5225 Dispersant Alone",
    status: dsStatus,
    valueText: `${recipe.deltaS5225.toFixed(2)} wt% (${deltaSOnPigmentPct.toFixed(1)}% on ${isExtConcentrate ? "talc/ext" : "pig"})`,
    targetText: isExtConcentrate
      ? `≤ 13 wt% · TDS: 5–10% on Talc/Extender (${dsTdsMin.toFixed(1)}–${dsTdsMaxWithExt.toFixed(1)}g)`
      : `≤ 13 wt% · TDS: ${tdsPctRange[0]}–${tdsPctRange[1]}% on pig (+~${extAllowance.toFixed(1)}g ext/WBS)`,
    message:
      recipe.deltaS5225 > 13
        ? "EXCEEDS 13 wt% max! Will cause poor water resistance & blistering in dried paint."
        : recipe.deltaS5225 > dsTdsMaxWithExt + 0.5
        ? `Above Delta TDS ${tdsPctRange[1]}% on pigment + extender allowance (only needed for ultra-high BET like PV23/PR112/PBk7).`
        : recipe.deltaS5225 < dsTdsMin * 0.85
        ? "Below Delta TDS minimum — watch for thick paste, poor wetting, or flocculation."
        : "Matches Delta TDS guideline + extender wetting and Akzo's ≤ 13 wt% limit.",
    howToFix: dsFix,
    ifTooLow: "Poor wetting, thick grinding paste, weak color strength, settling/flocculation.",
    ifTooHigh: "Ruins dried paint water resistance (blistering), increases foaming & cost.",
  });

  // 6. 25% NaOH neutralization (1.5 g per 10 g DELTA-S 5225)
  const naohDiff = Math.abs(recipe.naoh25 - expectedNaohPct);
  const naohStatus: CheckStatus =
    naohDiff > 0.35 ? "FAIL" : naohDiff > 0.15 ? "WARN" : "PASS";
  checks.push({
    id: "naoh",
    label: "25% NaOH Neutralization (1.5 : 10)",
    status: naohStatus,
    valueText: `${recipe.naoh25.toFixed(2)} wt%`,
    targetText: `${expectedNaohPct.toFixed(2)} wt% (pH 8.0–8.5)`,
    message:
      recipe.naoh25 < expectedNaohPct - 0.15
        ? `Under-neutralized by ${(expectedNaohPct - recipe.naoh25).toFixed(2)} g — liquid may stay turbid!`
        : recipe.naoh25 > expectedNaohPct + 0.15
        ? `Slightly above 1.5:10 ratio — check final batch pH stays ≤ 9.0 (talc slurry is pH 9.35).`
        : "Matches Delta's exact 1.5:10 rule (turbid → clear red-transparent).",
    howToFix:
      naohStatus !== "PASS"
        ? `Click "Auto NaOH" to set 25% NaOH to ${expectedNaohPct.toFixed(2)}% (1.5 g per 10 g of ${recipe.deltaS5225.toFixed(2)}% DELTA-S).`
        : undefined,
    ifTooLow: "DELTA-S 5225 stays milky/inactive → thick paste, poor dispersion, settling.",
    ifTooHigh: "High pH (> 9.5) harms stability, sensitive organics, and metal dispenser parts.",
  });

  // 7. Minimum Clay + Extender when pigment < 51%
  const minExtStatus: CheckStatus =
    recipe.pigment < 51 && clayPlusExt < 2
      ? "FAIL"
      : pigment.category === "EASY" && recipe.bentoneWbs < 0.3
      ? "WARN"
      : "PASS";
  checks.push({
    id: "min-ext",
    label: "Min. (Extender + Bentone WBS)",
    status: minExtStatus,
    valueText: `${clayPlusExt.toFixed(2)} wt% (WBS: ${recipe.bentoneWbs.toFixed(2)}%)`,
    targetText:
      recipe.pigment < 51 ? "≥ 2 wt% (when pig < 51%)" : "0.3–1.0% WBS (oxides ≥ 51%)",
    message:
      recipe.pigment < 51 && clayPlusExt < 2
        ? "FAIL: Akzo Nobel requires ≥ 2 wt% (clay + extender) whenever pigment < 51%!"
        : pigment.category === "EASY" && recipe.bentoneWbs < 0.3
        ? "Dense iron oxide — recommend at least 0.3–1.0% Bentone WBS against hard settling."
        : "Adequate body/suspension to prevent canister settling and nozzle dripping.",
    ifTooLow: "Viscosity too low → drips/leaks from open nozzles & pigments sink.",
    ifTooHigh: "Excess viscosity, slow pumping, heavier pump wear, and tip drying.",
  });

  // 8. Valspar Total Solids check (weight-converted)
  const valStatus: CheckStatus =
    valsparEquivRatio > 5.0
      ? isExtConcentrate
        ? "WARN"
        : "FAIL"
      : valsparEquivRatio > pigment.valsparLimitL
      ? "WARN"
      : "PASS";
  checks.push({
    id: "valspar-total",
    label: `Valspar Solids Check (${pigment.code}, L ≤ ${pigment.valsparLimitL})`,
    status: valStatus,
    valueText: `Equiv L = ${valsparEquivRatio.toFixed(2)}`,
    targetText: isExtConcentrate ? `≤ ${pigment.valsparLimitL.toFixed(1)} when let-down` : `≤ ${pigment.valsparLimitL.toFixed(1)} (max 5.0)`,
    message:
      valsparEquivRatio > 5.0
        ? isExtConcentrate
          ? "Concentrate Mode: OK for blending 15–25% into Strong Bases (raise humectant if loading neat)."
          : "EXCEEDS Valspar's 5.0 ceiling — severe risk of overnight nozzle plugging!"
        : valsparEquivRatio > pigment.valsparLimitL
        ? `Above ideal ${pigment.valsparLimitL} for ${pigment.code} — increase humectant or reduce talc/pigment.`
        : "Comfortably inside Valspar's weight-converted anti-plugging limit.",
    ifTooLow: "Check Akzo Solids:Liquids ratio so film doesn't turn soft.",
    ifTooHigh: "Too much total solid per unit humectant → fast tip crusting & orifice plugs.",
  });

  // 9. Co-humectant (stalactite / freeze-thaw check)
  checks.push({
    id: "co-humectant",
    label: `Co-Humectant (${coHumectantType}) Blend`,
    status: recipe.coHumectant <= 0 ? "WARN" : "PASS",
    valueText: `PEG 400: ${recipe.peg400.toFixed(1)}% + ${coHumectantType}: ${recipe.coHumectant.toFixed(1)}%`,
    targetText: "Blend recommended (e.g., 7:3 to 3:7)",
    message:
      recipe.coHumectant <= 0
        ? "Pure PEG 400 freezes solid at -15 °C (Lorama) and can form stalactites on open nozzles (Akzo)."
        : coHumectantType === "PPG 725"
        ? "PEG 400 + PPG 725 matches Akzo Nobel's anti-stalactite open-nozzle blend!"
        : "PEG 400 + Glycerol improves freeze/thaw stability and reduces cost (Lorama approach).",
    ifTooLow: "Pure PEG 400 freezes at -15 °C and builds gelatinous stalactites on open nozzles.",
    ifTooHigh: "Over 20–25% total humectant softens the dried paint film.",
  });

  // 10. Talc grade particle size check
  checks.push({
    id: "talc-grade",
    label: "Talc Particle Size Check (COA)",
    status: recipe.talc > 0 && talcGrade === "2050n" ? "WARN" : "PASS",
    valueText: recipe.talc === 0 ? "None used" : talcGrade === "2um" ? "2 MICRON (D97: 9.63 µm)" : "2050 N (D97: 22.13 µm)",
    targetText: "D97 < 10 µm (Glidden ≤ 5 µm ideal)",
    message:
      recipe.talc === 0
        ? "No talc selected."
        : talcGrade === "2050n"
        ? "CAUTION: 2050 N has D97 = 22.1 µm — higher risk of canister settling and pump seal wear."
        : "MICRON TALC 2 MICRON fits inside the < 10 µm Hegman target.",
    ifTooLow: "Finer talc has slightly higher oil absorption (47.2 vs 42.2 g/100g) — watch viscosity.",
    ifTooHigh: "Particles > 15–20 µm settle faster and abrade POS dispensing valves/seals.",
  });

  // 11. HEC (Cellulosic Thickener) Check — depends on Water-Based Only vs Universal mode
  const hecStatus: CheckStatus =
    recipe.hec > 0.5
      ? "FAIL"
      : recipe.hec > 0 && paintSystem === "universal"
      ? "WARN"
      : "PASS";
  checks.push({
    id: "hec",
    label: "HEC Cellulosic Thickener (Natrosol 250 HBR)",
    status: hecStatus,
    valueText: `${recipe.hec.toFixed(2)} wt%`,
    targetText:
      paintSystem === "water"
        ? "0–0.5% OK (typ. 0.15–0.2% waterborne)"
        : "0% (universal) · Max ≤ 0.5% (waterborne only)",
    message:
      recipe.hec > 0.5
        ? "FAIL: Exceeds 0.5% max limit — causes excessive viscosity and poor POS pumping!"
        : recipe.hec > 0 && paintSystem === "universal"
        ? "CAUTION (Akzo Nobel EP2716721A1 / US20150291821A1): Cellulosic thickeners like HEC should NOT be used for solventborne / alkyd paints! Switch to Water-Based Only mode if not tinting alkyds."
        : recipe.hec > 0 && paintSystem === "water"
        ? "Valid in Water-Based Only mode! Combining 0.15–0.2% HEC + Bentone WBS boosts elasticity & anti-settling (Elementis leaflet)."
        : "0% HEC — valid for both waterborne and solventborne systems.",
    howToFix:
      recipe.hec > 0.5
        ? `Reduce HEC by −${(recipe.hec - 0.2).toFixed(2)}% (typical Delta level is 0.15–0.20%, hard max 0.50%).`
        : recipe.hec > 0 && paintSystem === "universal"
        ? "Set HEC to 0% and use Bentone WBS instead, OR switch Paint System to 'Water-Based Only'."
        : undefined,
    ifTooLow:
      paintSystem === "water"
        ? "If organic pigment viscosity is too thin without Bentone WBS, add 0.15–0.20% HEC."
        : "0% is preferred when tinting both water-based and solvent-based (alkyd) paints.",
    ifTooHigh:
      "> 0.5% causes excess viscosity, poor pumping, and incompatibility in solvent-based paints.",
  });

  const failCount = checks.filter((c) => c.status === "FAIL").length;
  const warnCount = checks.filter((c) => c.status === "WARN").length;
  const passCount = checks.filter((c) => c.status === "PASS").length;

  return {
    waterPct,
    totalSolidsPct,
    totalHumectantPct,
    humectantPlusDispersantPct,
    solidsToLiquidsWt,
    talcToPegWt,
    valsparEquivRatio,
    expectedNaohPct,
    deltaSOnPigmentPct,
    checks,
    failCount,
    warnCount,
    passCount,
  };
}
