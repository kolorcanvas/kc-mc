import type { ViscoQcScan } from "./experimentTypes";

export type ViscosityProfileMode =
  | "extender40"
  | "finishedOrganic"
  | "finishedOxide"
  | "lowTint1pct";

export type ViscCheckStatus = "PASS" | "WARN" | "FAIL";

export interface ViscCheckResult {
  id: string;
  label: string;
  status: ViscCheckStatus;
  valueText: string;
  targetText: string;
  message: string;
  howToFix?: string;
  ifTooLow: string;
  ifTooHigh: string;
}

export interface ViscosityPointInput {
  rpm: number;
  viscMpas: number | null;
  torquePct: number | null;
}

export interface ViscosityEvaluationInput {
  mode: ViscosityProfileMode;
  spindle?: "RH2" | "RH3" | "RH4" | "RH5" | "RH6" | "RH7";
  tempC?: number | null;
  points: ViscosityPointInput[];
  visco0h10Rpm?: number | null;
  roomKu?: number | null;
  coldKu?: number | null;
  hotKu?: number | null;
  agedTop10Rpm?: number | null;
  agedBottom10Rpm?: number | null;
  recovery10Rpm?: number | null;
  ovenWeightLossG?: number | null;
  basePaintKuDrop?: number | null;
  openCup24hShiftPct?: number | null;
  a3MaxShotErrorPct?: number | null;
  batchSizeG?: number;
  preGelConcPct?: number;
}

export interface TrimRecommendation {
  status: "OK" | "THICKEN" | "THIN" | "TITRATE_DISPERSANT";
  headline: string;
  steps: string[];
  recommendedWbsActivePct?: number;
  recommendedPreGelG?: number;
  recommendedWaterG?: number;
}

export interface ViscosityEvaluation {
  vis10: number | null;
  vis30: number | null;
  vis50: number | null;
  vis100: number | null;
  vis10At25C: number | null;
  vis100At25C: number | null;
  shearRatio10to100: number | null;
  yieldBreak10to30: number | null;
  tailSlope50to100: number | null;
  powerLawN: number | null;
  powerLawK: number | null;
  projected300Rpm: number | null;
  minTorquePct: number | null;
  maxTorquePct: number | null;
  wbs24hBuildPct: number | null;
  predicted24hRoomKuFrom0h: number | null;
  topDriftPct: number | null;
  bottomToTopRatio: number | null;
  recoveryPct: number | null;
  checks: ViscCheckResult[];
  passCount: number;
  warnCount: number;
  failCount: number;
  trimPlan: TrimRecommendation;
}

export function normalizeViscosityTo25C(
  viscMpas: number | null,
  tempC: number | null | undefined
): number | null {
  if (viscMpas == null || !Number.isFinite(viscMpas) || viscMpas <= 0) return null;
  if (tempC == null || !Number.isFinite(tempC)) return Number(viscMpas.toFixed(1));
  // ~2.4% change per °C (matches ~11-13% shift between 25.5 °C and 30 °C lab tests)
  const adjusted = viscMpas * Math.exp(0.024 * (tempC - 25));
  return Number(adjusted.toFixed(1));
}

function getPt(points: ViscosityPointInput[], rpm: number): ViscosityPointInput | undefined {
  return points.find((p) => Math.abs(p.rpm - rpm) < 0.5 && p.viscMpas != null);
}

function fitPowerLaw(points: ViscosityPointInput[]) {
  const valid = points.filter(
    (p) => p.rpm > 0 && p.viscMpas != null && Number(p.viscMpas) > 0
  );
  if (valid.length < 3) {
    return { n: null, k: null, projected300Rpm: null };
  }
  const xs = valid.map((p) => Math.log(p.rpm));
  const ys = valid.map((p) => Math.log(Number(p.viscMpas)));
  const nPts = xs.length;
  const meanX = xs.reduce((a, b) => a + b, 0) / nPts;
  const meanY = ys.reduce((a, b) => a + b, 0) / nPts;
  let num = 0;
  let den = 0;
  for (let i = 0; i < nPts; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    den += (xs[i] - meanX) ** 2;
  }
  if (den <= 1e-9) return { n: null, k: null, projected300Rpm: null };
  const slope = num / den; // slope = n - 1
  const intercept = meanY - slope * meanX;
  const n = Number((slope + 1).toFixed(2));
  const k = Number(Math.exp(intercept).toFixed(1));
  const projected300Rpm = Number(Math.exp(intercept + slope * Math.log(300)).toFixed(1));
  return { n, k, projected300Rpm };
}

export function evaluateViscosity(input: ViscosityEvaluationInput): ViscosityEvaluation {
  const {
    mode,
    spindle = "RH4",
    tempC = 25,
    points,
    visco0h10Rpm = null,
    roomKu = null,
    coldKu = null,
    hotKu = null,
    agedTop10Rpm = null,
    agedBottom10Rpm = null,
    recovery10Rpm = null,
    ovenWeightLossG = null,
    basePaintKuDrop = null,
    openCup24hShiftPct = null,
    a3MaxShotErrorPct = null,
    batchSizeG = 100,
    preGelConcPct = 8,
  } = input;

  const p10 = getPt(points, 10)?.viscMpas ?? null;
  const p30 = getPt(points, 30)?.viscMpas ?? null;
  const p50 = getPt(points, 50)?.viscMpas ?? null;
  const p100 = getPt(points, 100)?.viscMpas ?? null;

  const vis10At25C = normalizeViscosityTo25C(p10, tempC);
  const vis100At25C = normalizeViscosityTo25C(p100, tempC);

  const shearRatio10to100 =
    p10 != null && p100 != null && p100 > 0 ? Number((p10 / p100).toFixed(2)) : null;
  const yieldBreak10to30 =
    p10 != null && p30 != null && p30 > 0 ? Number((p10 / p30).toFixed(2)) : null;
  const tailSlope50to100 =
    p50 != null && p100 != null && p100 > 0 ? Number((p50 / p100).toFixed(2)) : null;

  const { n: powerLawN, k: powerLawK, projected300Rpm } = fitPowerLaw(points);

  const torques = points
    .map((p) => p.torquePct)
    .filter((t): t is number => t != null && Number.isFinite(t));
  const minTorquePct = torques.length ? Math.min(...torques) : null;
  const maxTorquePct = torques.length ? Math.max(...torques) : null;

  const wbs24hBuildPct =
    p10 != null && visco0h10Rpm != null && visco0h10Rpm > 0
      ? Number((((p10 - visco0h10Rpm) / visco0h10Rpm) * 100).toFixed(1))
      : null;

  const predicted24hRoomKuFrom0h =
    roomKu != null && visco0h10Rpm != null && p10 == null
      ? Number((roomKu * 1.15).toFixed(1))
      : null;

  const topDriftPct =
    p10 != null && agedTop10Rpm != null && p10 > 0
      ? Number((((agedTop10Rpm - p10) / p10) * 100).toFixed(1))
      : null;
  const bottomToTopRatio =
    agedBottom10Rpm != null && agedTop10Rpm != null && agedTop10Rpm > 0
      ? Number((agedBottom10Rpm / agedTop10Rpm).toFixed(2))
      : null;
  const recoveryPct =
    recovery10Rpm != null && p10 != null && p10 > 0
      ? Number(((recovery10Rpm / p10) * 100).toFixed(1))
      : null;

  const checks: ViscCheckResult[] = [];
  const isBase40 = mode === "extender40";
  const isOxide = mode === "finishedOxide";

  // 1. 10 rpm Rest Viscosity (AkzoNobel LSV & Settling Hold)
  if (p10 != null) {
    const minLsv = isBase40 ? 2500 : isOxide ? 2000 : 1200;
    const hardFloor = isBase40 ? 1800 : 650;
    const maxLsv = isBase40 ? 6000 : isOxide ? 4500 : 3500;
    const status: ViscCheckStatus =
      p10 < (isBase40 ? 1500 : 500) || p10 > 6000
        ? "FAIL"
        : p10 < minLsv || p10 > maxLsv
          ? "WARN"
          : "PASS";
    checks.push({
      id: "lsv-10rpm",
      label: isBase40
        ? "10 rpm Drum Storage Hold (40% Talc LSV)"
        : "10 rpm Canister Rest Hold (AkzoNobel LSV)",
      status,
      valueText: `${p10.toLocaleString()} mPa·s${
        vis10At25C != null && tempC !== 25 ? ` (${vis10At25C.toLocaleString()} @ 25 °C)` : ""
      }`,
      targetText: isBase40
        ? "2,500 – 5,000 mPa·s (2 µm base = 4,560)"
        : isOxide
          ? "2,000 – 4,500 mPa·s (Akzo Pref ≤ 6,000)"
          : "1,200 – 3,500 mPa·s (Floor ≥ 650 · Akzo EP2716721A1 LSV ≤ 6,000)",
      message:
        status === "PASS"
          ? "Strong anti-settling Bentone gel at rest while staying inside AkzoNobel EP2716721A1 LSV ceiling (≤ 6,000 mPa·s)."
          : p10 < hardFloor
            ? "Too fluid at rest — heavy Talc / oxide pigments will settle via Stokes' Law and tips may drip."
            : p10 > 6000
              ? "Exceeds AkzoNobel EP2716721A1 6,000 mPa·s LSV ceiling — high start-up pressure & inaccurate first drop."
              : "Borderline rest gel — verify 24 h rebuild and 7-day 50–55 °C jar settling.",
      howToFix:
        p10 < minLsv
          ? `Boost 8% Bentone WBS Pre-Gel by +0.15–0.25% active (+${((0.2 / preGelConcPct) * batchSizeG).toFixed(2)} g pre-gel per ${batchSizeG} g).`
          : p10 > maxLsv
            ? "Trim Bentone WBS by 0.15–0.25% or adjust free DM water / 40% base dilution."
            : undefined,
      ifTooLow: "Talc & heavy oxides sink in canister; open nozzles drip onto cans.",
      ifTooHigh: "SANTINT A3-Max / POS first-drop pressure spike and poor pump refill (Akzo LSV warning).",
    });
  }

  // 2. 30–50 rpm Mid-Shear Mixing (Colanyl + AP Deep Blue + Delta Lab Mid-Range Ref)
  const midSpeed = p30 ?? p50;
  const midLabel = p30 != null ? "30 rpm" : "50 rpm";
  if (midSpeed != null) {
    const lowM = isBase40 ? 1100 : 500;
    const highM = isBase40 ? 2400 : 1850;
    const status: ViscCheckStatus =
      midSpeed < (isBase40 ? 900 : 350) || midSpeed > (isBase40 ? 2800 : 2200)
        ? "FAIL"
        : midSpeed < lowM || midSpeed > highM
          ? "WARN"
          : "PASS";
    checks.push({
      id: "msv-mid",
      label: `${midLabel} Mid-Shear Stirring (AP Deep Blue & Delta Mid-Range Ref)`,
      status,
      valueText: `${midSpeed.toLocaleString()} mPa·s`,
      targetText: isBase40
        ? "1,100 – 2,200 mPa·s (Colanyl MS 531 zone)"
        : "500 – 1,850 mPa·s (AP Blue 1,726 · Delta cup ref 1,075–1,864)",
      message:
        status === "PASS"
          ? "Stirs smoothly inside canister paddles without vortexing or trapping micro-air."
          : midSpeed < lowM
            ? "Watery mid-shear — higher risk of syneresis and splashing during recirculation."
            : "Sludgy mid-shear — traps air bubbles on HSD/canister paddles.",
      ifTooLow: "Clear water puddle / syneresis separates more easily during slow paddles.",
      ifTooHigh: "Traps persistent air foam causing volumetric short-shots on A3-Max.",
    });
  }

  // 3. 100 rpm Pumpability Ceiling (AkzoNobel EP2716721A1 HSV Scaled + A3-Max Valve Flow)
  if (p100 != null) {
    const minP = isBase40 ? 1000 : 250;
    const maxP = isBase40 ? 2000 : isOxide ? 1100 : 950;
    const status: ViscCheckStatus =
      p100 < (isBase40 ? 750 : 200) || p100 > (isBase40 ? 2500 : 1200)
        ? "FAIL"
        : p100 < minP || p100 > maxP
          ? "WARN"
          : "PASS";
    checks.push({
      id: "hsv-100rpm",
      label: isBase40
        ? "100 rpm Drum Transfer Flow (Colanyl 1,000–2,000)"
        : "100 rpm Dispenser Valve Flow (Akzo HSV Proxy · A3-Max)",
      status,
      valueText: `${p100.toLocaleString()} mPa·s${
        vis100At25C != null && tempC !== 25 ? ` (${vis100At25C.toLocaleString()} @ 25 °C)` : ""
      }`,
      targetText: isBase40
        ? "1,000 – 2,000 mPa·s (2 µm = 1,074)"
        : `300 – ${maxP} mPa·s (AP Blue = 913.6 · Ceiling ≤ 1,100)`,
      message:
        status === "PASS"
          ? "Thins effortlessly under piston stroke — clean shutoff and low valve seal wear."
          : p100 > maxP
            ? "Too thick at high speed! Risks winter < 20 °C > 120 KU pump choke and seal wear."
            : "Too runny under pump pressure — risk of piston seal bypass & tip spitting.",
      howToFix:
        p100 > maxP
          ? "Ensure 0% HEC cellulosic thickener; cut Bentone WBS slightly or dilute with DM water/PEG."
          : undefined,
      ifTooLow: "Piston seal leakage and erratic droplet spatter at valve shutoff.",
      ifTooHigh: "Valve overload, seal wear, and winter pump starvation (> 120 KU).",
    });
  }

  // 4. Shear-Thinning Ratio (10 rpm ÷ 100 rpm)
  if (shearRatio10to100 != null) {
    const status: ViscCheckStatus =
      shearRatio10to100 < 2.2
        ? "FAIL"
        : shearRatio10to100 < 3.0 || shearRatio10to100 > 5.5
          ? "WARN"
          : "PASS";
    checks.push({
      id: "shear-ratio",
      label: "Shear-Thinning Ratio (10 rpm ÷ 100 rpm)",
      status,
      valueText: `${shearRatio10to100.toFixed(2)} : 1`,
      targetText: "3.0 : 1 to 5.0 : 1 (40% 2 µm = 4.25 · AP Blue = 3.81)",
      message:
        status === "PASS"
          ? "Ideal Bentone WBS card-house profile: solid gel at rest, smooth fluid when pumped."
          : shearRatio10to100 < 3.0
            ? "Too Newtonian / flat! Either lacks Bentone gel at 10 rpm OR overloaded with HEC."
            : "Very sharp thixotropic snap — verify first-drop weight accuracy after 24 h idle.",
      howToFix:
        shearRatio10to100 < 3.0
          ? "Remove any HEC (keep 0% HEC) and use pre-hydrated 8% Bentone WBS gel + 2 µm Talc."
          : undefined,
      ifTooLow: "Either powders settle rapidly OR pump struggles at high shear.",
      ifTooHigh: "Gel re-forms so fast/stiff that micro-shots (< 0.2 mL) may hang on first trigger.",
    });
  }

  // 5. Two-Segment Curve Shape (Yield Break 10÷30 & Tail Flatten 50÷100)
  if (yieldBreak10to30 != null && tailSlope50to100 != null) {
    const shapeOk = yieldBreak10to30 >= 1.75 && tailSlope50to100 >= 1.2 && tailSlope50to100 <= 1.75;
    checks.push({
      id: "curve-shape",
      label: "2-Stage Curve Shape (10→30 Break vs 50→100 Tail)",
      status: shapeOk ? "PASS" : "WARN",
      valueText: `Break ${yieldBreak10to30}:1 · Tail ${tailSlope50to100}:1`,
      targetText: "Break 1.85–2.4:1 · Tail 1.25–1.60:1",
      message: shapeOk
        ? "Clay gel breaks early at low speed (clean pump suction) and glides evenly through valves."
        : yieldBreak10to30 < 1.75
          ? "Sluggish initial yield break — inspect Bentone gel age (>= 48 h) or DELTA-S wetting."
          : "Steep tail slope — verify 100 rpm stays below ceiling without polymeric drag.",
      ifTooLow: "Poor initial suction into A3-Max pump pistons.",
      ifTooHigh: "Check whether polymer/surfactant is causing high-speed drag.",
    });
  }

  // 6. Power-Law Flow Index (n) & 300 rpm Extrapolation
  if (powerLawN != null) {
    const status: ViscCheckStatus =
      powerLawN >= 0.85 ? "FAIL" : powerLawN < 0.25 || powerLawN > 0.58 ? "WARN" : "PASS";
    checks.push({
      id: "power-law",
      label: "Power-Law Shear Index (n) & 300 rpm Valve Projection",
      status,
      valueText: `n = ${powerLawN.toFixed(2)} · Est @ 300 rpm: ${projected300Rpm ?? "—"} mPa·s`,
      targetText: "n = 0.30 – 0.52 (n < 1 = shear-thinning · 0% HEC)",
      message:
        status === "PASS"
          ? `True pseudoplastic Bentone curve (n = ${powerLawN.toFixed(2)}) — projects clean ~${projected300Rpm} mPa·s inside valves.`
          : powerLawN >= 0.85
            ? "Near-Newtonian / shear-thickening! Will either settle fast or jam valves."
            : "Outside ideal 0.30–0.52 shear index — review Bentone vs. liquid ratio.",
      ifTooLow: "Excessively shear-thinning gel (can show syneresis/channeling).",
      ifTooHigh: "Flat/Newtonian flow — settles at rest or drags inside dispenser orifices.",
    });
  }

  // 7. ViscoQC Torque % & Spindle Window Check
  if (minTorquePct != null && maxTorquePct != null) {
    const status: ViscCheckStatus =
      minTorquePct < 10 || maxTorquePct > 95
        ? "FAIL"
        : minTorquePct < 15 || maxTorquePct > 85
          ? "WARN"
          : "PASS";
    checks.push({
      id: "torque-window",
      label: `ViscoQC 300 Torque % Window (Spindle ${spindle})`,
      status,
      valueText: `${minTorquePct.toFixed(1)}% – ${maxTorquePct.toFixed(1)}%`,
      targetText: "15% – 85% across 10 → 100 rpm (Never < 10% or > 95% EEEE)",
      message:
        status === "PASS"
          ? `${spindle} is right in its sweet calibration band — reliable readings across all speeds.`
          : minTorquePct < 15
            ? `Low torque (${minTorquePct.toFixed(1)}%) — switch from ${spindle} down to RH3 (or RH2) so readings are crisp!`
            : `High torque (${maxTorquePct.toFixed(1)}%) — switch up to RH4 / RH5 before hitting EEEE overload!`,
      ifTooLow: "< 10% torque has high sensor noise — wrong low-speed numbers.",
      ifTooHigh: "> 95% hits EEEE overload and cuts off high-rpm readings.",
    });
  }

  // 8. Stormer KU 3-Temperature Gate
  if (roomKu != null || coldKu != null || hotKu != null) {
    const roomOk = roomKu == null || (roomKu >= 60 && roomKu <= 90);
    const coldOk = coldKu == null || coldKu <= 120;
    const hotOk = hotKu == null || hotKu >= 60;
    const roomIdeal = roomKu == null || (roomKu >= 70 && roomKu <= 85);
    const coldIdeal = coldKu == null || coldKu <= 90;

    const kuFail = !coldOk || !hotOk || (roomKu != null && (roomKu < 55 || roomKu > 105));
    const kuWarn = !kuFail && (!roomOk || !roomIdeal || !coldIdeal);
    const status: ViscCheckStatus = kuFail ? "FAIL" : kuWarn ? "WARN" : "PASS";

    checks.push({
      id: "stormer-3temp",
      label: "Stormer KU (Room / Cold < 20 °C / Hot 45–50 °C)",
      status,
      valueText: `Rm ${roomKu ?? "—"} · Cold ${coldKu ?? "—"} · Hot ${hotKu ?? "—"} KU`,
      targetText: "Rm 70–85 KU (60–90) · Cold ≤ 120 KU · Hot ≥ 60 KU",
      message:
        status === "PASS"
          ? "Maintains dispenser stability across both Indian summer heat and cold winter mornings."
          : !coldOk
            ? "CRITICAL: Cold < 20 °C crossed 120 KU — SANTINT A3-Max / POS piston pumps will starve & mis-dose (Akzo MSV Pref ≤ 120 KU)!"
            : !hotOk
              ? "CRITICAL: Hot 45–50 °C dropped < 60 KU — nozzles will drip & Talc will sink!"
              : "Works in range, though tightening Room KU into 70–85 gives safer winter margin.",
      ifTooLow: "< 60 KU causes tip drip & rapid powder settling in warm canisters.",
      ifTooHigh: "> 120 KU stalls dispenser pumps & traps persistent mixing air.",
    });
  }

  // 9. 0 h -> 24 h WBS Rebuild Check
  if (wbs24hBuildPct != null) {
    const status: ViscCheckStatus =
      wbs24hBuildPct < -5 || wbs24hBuildPct > 35
        ? "WARN"
        : "PASS";
    checks.push({
      id: "wbs-24h-build",
      label: "0 h → 24 h Bentone WBS Rebuild Check (Delta Rule: +11.6% to +22.7%)",
      status,
      valueText: `${wbs24hBuildPct >= 0 ? "+" : ""}${wbs24hBuildPct}% (${visco0h10Rpm} → ${p10} mPa·s)`,
      targetText: "+5% to +25% overnight climb (never lock KU at 0 h!)",
      message:
        wbs24hBuildPct >= 5
          ? "Bentone WBS platelets finished building house-of-cards mesh cleanly overnight."
          : "Minimal overnight build — verify pre-gel hydration (>= 48 h) or excess PEG inhibition.",
      ifTooLow: "Gel not rebuilding after shear — watch 7-day settling closely.",
      ifTooHigh: "Excessive post-build (> +35%) risks creeping past 120 KU in winter.",
    });
  }

  // 10. Shelf / 7-Day Oven Aging & Settlement Check
  if (topDriftPct != null || bottomToTopRatio != null || recoveryPct != null) {
    const hardFail =
      (topDriftPct != null && (topDriftPct < -40 || topDriftPct > 30)) ||
      (bottomToTopRatio != null && bottomToTopRatio > 4.0) ||
      (recoveryPct != null && recoveryPct < 85);
    const softWarn =
      !hardFail &&
      ((topDriftPct != null && Math.abs(topDriftPct) > 15) ||
        (bottomToTopRatio != null && bottomToTopRatio > 1.35) ||
        (recoveryPct != null && recoveryPct < 92));
    const status: ViscCheckStatus = hardFail ? "FAIL" : softWarn ? "WARN" : "PASS";

    checks.push({
      id: "shelf-aging",
      label: "Shelf / 50–55 °C Oven Stability (Top Drift · Bottom Cushion · 30 s Recovery)",
      status,
      valueText: `Top ${topDriftPct != null ? `${topDriftPct >= 0 ? "+" : ""}${topDriftPct}%` : "—"} · Btm/Top ${
        bottomToTopRatio != null ? `${bottomToTopRatio}×` : "—"
      } · Recov ${recoveryPct != null ? `${recoveryPct}%` : "—"}`,
      targetText: "Top ±15% · Bottom/Top ≤ 1.3× · 30 s Stir Recovery 90–110%",
      message:
        status === "PASS"
          ? "No settling, bleeding, syneresis, or hard caking detected after aging."
          : topDriftPct != null && topDriftPct < -40
            ? "Severe top thinning (-40% to -80%): check for Amber Oil (PPG/DELTA-S bleeding) or Water Syneresis!"
            : recoveryPct != null && recoveryPct < 85
              ? "Irreversible Hard Settlement / Caking! Gentle stirring did NOT recover Day-1 viscosity."
              : "Soft sedimentation detected (2×–4× bottom cushion, recoverable) — boost 8% WBS Pre-Gel +0.15–0.25%.",
      howToFix:
        recoveryPct != null && recoveryPct < 85
          ? "Run 0% WBS DELTA-S 5225 Titration first and verify 2 µm Talc (Hegman < 10 µm)."
          : topDriftPct != null && topDriftPct < -15
            ? "Add +0.15–0.25% active Bentone WBS Pre-Gel (if oil bleed, cut PPG 725 / cap DELTA-S <= 13%)."
            : undefined,
      ifTooLow: "Top watery puddle / oil bleed causes off-shade light tinting.",
      ifTooHigh: "Water evaporated from jar (verify Weight Loss < 0.5 g) or heat flocculation.",
    });
  }

  // 11. Downstream Paint Compatibility & A3-Max Shot Precision
  if (basePaintKuDrop != null || openCup24hShiftPct != null || a3MaxShotErrorPct != null || ovenWeightLossG != null) {
    const paintFail =
      (basePaintKuDrop != null && basePaintKuDrop > 10) ||
      (openCup24hShiftPct != null && Math.abs(openCup24hShiftPct) > 25) ||
      (a3MaxShotErrorPct != null && Math.abs(a3MaxShotErrorPct) > 3.0) ||
      (ovenWeightLossG != null && ovenWeightLossG > 0.5);
    const paintWarn =
      !paintFail &&
      ((basePaintKuDrop != null && basePaintKuDrop > 6) ||
        (openCup24hShiftPct != null && Math.abs(openCup24hShiftPct) > 15));
    const status: ViscCheckStatus = paintFail ? "FAIL" : paintWarn ? "WARN" : "PASS";
    checks.push({
      id: "downstream-qc",
      label: "Base Paint Drop (< 10 KU) · Open Cup 24h · A3-Max Shot Error",
      status,
      valueText: `Paint Δ ${basePaintKuDrop ?? "—"} KU · Open ${
        openCup24hShiftPct ?? "—"
      }% · Shot ${a3MaxShotErrorPct ?? "—"}%`,
      targetText: "Paint Drop < 10 KU · Open Shift ≤ ±15% · Shot Error ≤ ±3.0%",
      message:
        status === "PASS"
          ? "Maintains wall-paint roller thickness, open-nozzle wetness, and dispenser shot precision."
          : "Exceeds Sherwin-Williams / SANTINT A3-Max tolerances — inspect free surfactant/humectant load or canister degassing.",
      ifTooLow: "Open-air jump > +30% = nozzle tips skin/crust (raise PEG+PPG toward 16–20%).",
      ifTooHigh: "Paint drop > 10 KU = excess free surfactant (> 13%) or humectant (> 22–28%).",
    });
  }

  const passCount = checks.filter((c) => c.status === "PASS").length;
  const warnCount = checks.filter((c) => c.status === "WARN").length;
  const failCount = checks.filter((c) => c.status === "FAIL").length;

  // Build Actionable Trim Calculator Plan
  const trimPlan: TrimRecommendation = (() => {
    if (
      (recoveryPct != null && recoveryPct < 85) ||
      (bottomToTopRatio != null && bottomToTopRatio > 4.0)
    ) {
      return {
        status: "TITRATE_DISPERSANT",
        headline: "Do NOT add thickener yet — Hard Caking / Wetting failure detected!",
        steps: [
          "Gentle 30 s stirring failed to recover Day-1 viscosity (irreversible cake or flocculation).",
          "Run the 15-min DELTA-S 5225 Flow-Point Titration at 0% Bentone WBS first, then add 10–15% safety buffer.",
          "Check Hegman grind < 10 µm (switch 5 µm 2050N → 2 µm Talc if settling persists).",
        ],
      };
    }

    const needsThicker =
      (p10 != null && p10 < (isBase40 ? 2200 : 1000)) ||
      (roomKu != null && roomKu < 60) ||
      (hotKu != null && hotKu < 60) ||
      (topDriftPct != null && topDriftPct <= -15 && topDriftPct >= -40);

    const needsThinner =
      (coldKu != null && coldKu > 120) ||
      (roomKu != null && roomKu > 90) ||
      (p100 != null && p100 > (isBase40 ? 2000 : 1100)) ||
      (p10 != null && p10 > 6000);

    if (needsThicker && !needsThinner) {
      const gapHigh = (p10 != null && p10 < 650) || (roomKu != null && roomKu < 55);
      const activeAddPct = gapHigh ? 0.25 : 0.15;
      const preGelG = Number(((activeAddPct / Math.max(1, preGelConcPct)) * batchSizeG).toFixed(2));
      return {
        status: "THICKEN",
        headline: `Too Thin / Settling Risk → Stir in +${activeAddPct.toFixed(2)}% active Bentone WBS (+${preGelG} g of ${preGelConcPct}% Pre-Gel per ${batchSizeG} g)`,
        recommendedWbsActivePct: activeAddPct,
        recommendedPreGelG: preGelG,
        steps: [
          `Weigh ${preGelG} g of pre-hydrated (>= 48 h) ${preGelConcPct}% Bentone WBS Pre-Gel into your ${batchSizeG} g batch.`,
          `Blend 10 min @ 600–800 rpm (zero dry powder addition directly into finished paste).`,
          `Wait 24 h for clay platelet rebuild (+11.6% to +22.7%) before locking final Stormer KU & 10 rpm reading.`,
        ],
      };
    }

    if (needsThinner) {
      const excessKu = Math.max(
        roomKu != null && roomKu > 85 ? roomKu - 82 : 0,
        coldKu != null && coldKu > 120 ? (coldKu - 105) * 0.6 : 0
      );
      const waterPctTrim = Number(Math.min(6, Math.max(1.5, excessKu * 0.22)).toFixed(2));
      const waterG = Number(((waterPctTrim / 100) * batchSizeG).toFixed(2));
      return {
        status: "THIN",
        headline: `Too Thick / Pump Risk → Let down gradually with +${waterG} g DM Water (or Water:PEG 80:20) per ${batchSizeG} g`,
        recommendedWaterG: waterG,
        steps: [
          `Add ${waterG} g free DM water (in 2 small steps) and stir 5 min @ 500–700 rpm.`,
          `Re-verify Cold < 20 °C stays <= 120 KU (goal <= 90 KU) and Hot 45–50 °C stays >= 60 KU.`,
          `Never reduce Bentone WBS to zero or drop 10 rpm below 650 mPa·s (1,200 ideal).`,
        ],
      };
    }

    return {
      status: "OK",
      headline: "Rheology & Pumpability Profile Looks Balanced — No Urgent Trim Needed",
      steps: [
        "Hold batch 24 h (if freshly mixed) and confirm 10→100 rpm + Stormer KU stability.",
        "Run 7-day sealed glass jar @ 50–55 °C + Rub-Out ΔE2000 test before commercial release.",
      ],
    };
  })();

  return {
    vis10: p10,
    vis30: p30,
    vis50: p50,
    vis100: p100,
    vis10At25C,
    vis100At25C,
    shearRatio10to100,
    yieldBreak10to30,
    tailSlope50to100,
    powerLawN,
    powerLawK,
    projected300Rpm,
    minTorquePct,
    maxTorquePct,
    wbs24hBuildPct,
    predicted24hRoomKuFrom0h,
    topDriftPct,
    bottomToTopRatio,
    recoveryPct,
    checks,
    passCount,
    warnCount,
    failCount,
    trimPlan,
  };
}

// ── Pre-Mix Blend Dilution Viscosity Estimator (Using Real Recorded DB Curves) ─

export interface BlendViscositySourceInput {
  pasteCode: string;
  pasteWtPct: number;
  pasteRecordedScan?: ViscoQcScan | null;
  pasteFallbackSdsViscMpas?: number; // used ONLY when user hasn't recorded ViscoQC scan yet in Raw Materials
  extenderBaseWtPct: number;
  extenderBaseName: string;
  extenderBaseWbsPct: number; // e.g. 1.6 in 40% Universal Base
  extenderRecordedScan?: ViscoQcScan | null; // e.g. MC-BASE-40-2UM-83MCB (4560 -> 1074 @ 30C)
  totalWbsPct: number;
  totalTalcPct: number;
  totalPeg400Pct: number;
  totalCoHumectantPct: number;
  coHumectantType: "PPG 725" | "Glycerol";
  totalDeltaSPct: number;
  freeWaterPct: number;
  hecPct: number;
}

export interface BlendViscosityEstimate {
  hasLivePasteScan: boolean;
  hasLiveExtenderScan: boolean;
  recommendedSpindle: "RH3" | "RH4";
  estimated25C: {
    vis10: number;
    vis30: number;
    vis50: number;
    vis100: number;
    shearRatio10to100: number;
    estimatedRoomKu: number;
  };
  lowBand10: number;
  highBand10: number;
  evaluation: ViscosityEvaluation;
  notes: string[];
}

function interpScanSpeed(scan: ViscoQcScan | null | undefined, rpm: number): number | null {
  if (!scan?.points?.length) return null;
  const pt = scan.points.find((p) => p.rpm === rpm && p.viscMpas != null);
  return pt?.viscMpas ?? null;
}

export function estimateBlendedViscosity(input: BlendViscositySourceInput): BlendViscosityEstimate {
  // 1. Extender Base 25°C reference (real 40% 2µm default if DB not yet passed: 4560 / 2106 / 1544 / 1074 @ 30°C)
  const extTemp = input.extenderRecordedScan?.tempC ?? 30;
  const ext10Raw = interpScanSpeed(input.extenderRecordedScan, 10) ?? 4560;
  const ext30Raw = interpScanSpeed(input.extenderRecordedScan, 30) ?? 2106;
  const ext50Raw = interpScanSpeed(input.extenderRecordedScan, 50) ?? 1544;
  const ext100Raw = interpScanSpeed(input.extenderRecordedScan, 100) ?? 1074;

  const ext10_25 = normalizeViscosityTo25C(ext10Raw, extTemp) ?? 5140;
  const ext30_25 = normalizeViscosityTo25C(ext30Raw, extTemp) ?? 2375;
  const ext50_25 = normalizeViscosityTo25C(ext50Raw, extTemp) ?? 1740;
  const ext100_25 = normalizeViscosityTo25C(ext100Raw, extTemp) ?? 1210;

  // 2. Pidifine Paste 25°C reference (real incomingViscoQc if recorded in Raw Materials, else shear-thinning SDS baseline)
  const hasLivePasteScan = Boolean(
    input.pasteRecordedScan?.points?.some((p) => p.viscMpas != null)
  );
  const pasteTemp = input.pasteRecordedScan?.tempC ?? 28;
  const sdsBase = input.pasteFallbackSdsViscMpas ?? 1800;
  const paste10_25 =
    normalizeViscosityTo25C(interpScanSpeed(input.pasteRecordedScan, 10), pasteTemp) ??
    sdsBase * 1.4;
  const paste30_25 =
    normalizeViscosityTo25C(interpScanSpeed(input.pasteRecordedScan, 30), pasteTemp) ??
    sdsBase * 0.72;
  const paste50_25 =
    normalizeViscosityTo25C(interpScanSpeed(input.pasteRecordedScan, 50), pasteTemp) ??
    sdsBase * 0.54;
  const paste100_25 =
    normalizeViscosityTo25C(interpScanSpeed(input.pasteRecordedScan, 100), pasteTemp) ??
    sdsBase * 0.38;

  // 3. Liquid carrier phase viscosity (PEG 400 ~100, PPG 725 ~125, Water ~1.0, DELTA-S ~150)
  const liquidPhasePct =
    Math.max(1, input.freeWaterPct + input.totalPeg400Pct + input.totalCoHumectantPct + input.totalDeltaSPct);
  const logLiquid =
    (input.freeWaterPct * Math.log(1.0) +
      input.totalPeg400Pct * Math.log(100) +
      input.totalCoHumectantPct * Math.log(input.coHumectantType === "PPG 725" ? 125 : 950) +
      input.totalDeltaSPct * Math.log(150)) /
    liquidPhasePct;
  const carrierBaseMpas = Math.exp(logLiquid); // ~2 to 9 mPa.s depending on water:PEG

  // 4. Colloidal dilution + Bentone WBS platelet network scaling (strictly 0 extender contribution when extenderBaseWtPct === 0)
  const pasteShare = Math.min(0.95, Math.max(0, input.pasteWtPct / 100));
  const extShare = Math.min(0.99, Math.max(0, input.extenderBaseWtPct / 100));
  const activeDilution = Math.max(0.58, Math.min(1.18, 1.0 - (input.freeWaterPct - 25) * 0.0085));
  const wbsTargetFactor = Math.pow(Math.max(0.15, input.totalWbsPct) / 0.48, 0.58);
  const hecBoost = 1 + input.hecPct * 2.2;
  const carrierMultiplier = Math.min(1.38, Math.max(0.68, Math.pow(carrierBaseMpas / 4.2, 0.32)));

  const blendSpeed = (extV: number, pasteV: number, wbsSpeedWeight: number) => {
    const extPart =
      extShare <= 0.001
        ? 0
        : extV * Math.pow(extShare, 0.72) * (0.65 + 0.35 * wbsTargetFactor);
    const pastePart =
      pasteShare <= 0.001
        ? 0
        : pasteV * Math.pow(pasteShare, 0.92);
    const wbsExtraGain =
      1 + Math.max(-0.35, Math.min(0.85, (wbsTargetFactor - 1) * wbsSpeedWeight));
    const combined =
      (extPart + pastePart) * activeDilution * wbsExtraGain * carrierMultiplier * hecBoost;
    return Math.round(Math.max(80, combined));
  };

  const vis10 = blendSpeed(ext10_25, paste10_25, 0.72);
  const vis30 = blendSpeed(ext30_25, paste30_25, 0.48);
  const vis50 = blendSpeed(ext50_25, paste50_25, 0.38);
  const vis100 = blendSpeed(ext100_25, paste100_25, 0.24);
  const shearRatio10to100 = Number((vis10 / Math.max(1, vis100)).toFixed(2));

  // Mid-shear Stormer KU correlation calibrated against 40% Talc & AP Deep Blue (1,726 -> 80–82 KU)
  const rawKu = Math.round(38 + 41 * Math.log10(Math.max(60, vis30) / 140));
  const estimatedRoomKu = Math.min(135, Math.max(45, rawKu));

  const isOxide = /P701|P721/i.test(input.pasteCode);
  const recommendedSpindle: "RH3" | "RH4" =
    isOxide || vis10 >= 2200 || vis100 >= 750 ? "RH4" : "RH3";
  const spindleConst = recommendedSpindle === "RH4" ? 5 : 10; // Torque% = visc / (20000/rpm) * 100

  const evaluation = evaluateViscosity({
    mode: isOxide ? "finishedOxide" : "finishedOrganic",
    spindle: recommendedSpindle,
    tempC: 25,
    points: [
      { rpm: 10, viscMpas: vis10, torquePct: Number(((vis10 / 1000) * spindleConst).toFixed(1)) },
      { rpm: 30, viscMpas: vis30, torquePct: Number(((vis30 / 333.33) * spindleConst).toFixed(1)) },
      { rpm: 50, viscMpas: vis50, torquePct: Number(((vis50 / 200) * spindleConst).toFixed(1)) },
      { rpm: 100, viscMpas: vis100, torquePct: Number(((vis100 / 100) * spindleConst).toFixed(1)) },
    ],
    roomKu: estimatedRoomKu,
  });

  const notes: string[] = [];
  if (!hasLivePasteScan) {
    notes.push(
      `${input.pasteCode} has no ViscoQC 300 curve saved yet in Raw Materials & Lots — estimate uses TDS/SDS shear-thinning baseline. Record its incoming curve in /raw-materials for exact prediction!`
    );
  } else {
    notes.push(`Using live recorded ViscoQC 300 curve for ${input.pasteCode} from Raw Materials & Lots.`);
  }
  if (input.extenderRecordedScan && extShare > 0.001) {
    notes.push(
      `Anchored to recorded ${input.extenderBaseName} scan (${ext10Raw} → ${ext100Raw} mPa·s @ ${extTemp} °C, normalized to 25 °C) · Suggested Lab Spindle: ${recommendedSpindle}.`
    );
  } else if (extShare <= 0.001) {
    notes.push(
      `0% Extender Base mode active (Oxide pre-gel formula) · Suggested Lab Spindle: ${recommendedSpindle}.`
    );
  }
  if (input.totalWbsPct < 0.32 && input.freeWaterPct > 35) {
    notes.push(
      `Low active WBS (${input.totalWbsPct.toFixed(2)}%) with high free water (${input.freeWaterPct.toFixed(1)}%) — consider +0.15% WBS Pre-Gel if 10 rpm drops below 1,200 mPa·s.`
    );
  }

  return {
    hasLivePasteScan,
    hasLiveExtenderScan: Boolean(input.extenderRecordedScan),
    recommendedSpindle,
    estimated25C: {
      vis10,
      vis30,
      vis50,
      vis100,
      shearRatio10to100,
      estimatedRoomKu,
    },
    lowBand10: Math.round(vis10 * 0.82),
    highBand10: Math.round(vis10 * 1.18),
    evaluation,
    notes,
  };
}
