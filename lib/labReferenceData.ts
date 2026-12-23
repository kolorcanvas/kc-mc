export interface TroubleshootingItem {
  id: string;
  category: "Grinding" | "Nozzle & Dispensing" | "Stability" | "Paint Film";
  symptom: string;
  likelyCauses: string[];
  exactFixes: string[];
}

export const TROUBLESHOOTING_ITEMS: TroubleshootingItem[] = [
  {
    id: "thick-paste",
    category: "Grinding",
    symptom: "Paste turned thick like toothpaste while grinding",
    likelyCauses: [
      "DELTA-S 5225 was NOT neutralized to pH 8.0–8.5 (still turbid/milky).",
      "Pigment loading is too high for a VOC-free PEG system (or oil absorption is high).",
      "Not enough dispersant for pigment + talc + Bentone WBS surface area.",
      "Mill temperature climbed above 40–45 °C (thickening organics like PY154/PY83/PR254).",
    ],
    exactFixes: [
      "Check pH immediately — add 25% NaOH (1.5 g per 10 g DELTA-S 5225) until liquid phase is clear red-transparent.",
      "Use the Mid-Batch Correction Helper: add +0.5–1.0% DELTA-S 5225 (+ proportional 25% NaOH), keeping total ≤ 13 wt%.",
      "If water % is below 12%, add a small flush of DM water and check cooling water (< 40 °C).",
    ],
  },
  {
    id: "heavy-foam",
    category: "Grinding",
    symptom: "Heavy foaming / trapped air bubbles during HSD or bead milling",
    likelyCauses: [
      "Defoamer too low (especially for PG7 — Delta used 1.5–2.7% defoamer!).",
      "Impeller tip speed creating a deep vortex that pulls air into the batch.",
      "High surfactant dosage (DELTA-S 5225 > 10%) increases foam.",
    ],
    exactFixes: [
      "Add defoamer (e.g., DELTA-FC 1590) in small increments (+0.3–0.5% at a time).",
      "Raise or lower the HSD blade slightly to collapse the vortex; run slow stir (200–300 rpm) after milling to release air.",
      "De-aerate samples before running the Open-Nozzle Syringe test or viscosity readings.",
    ],
  },
  {
    id: "nozzle-drip",
    category: "Nozzle & Dispensing",
    symptom: "Colorant drips or leaks slowly from open POS nozzles",
    likelyCauses: [
      "Low-shear viscosity (LSV) or medium-shear viscosity (MSV < 40–60 KU) is too low.",
      "Pigment < 51 wt% with less than 2 wt% combined clay + extender (Akzo rule).",
      "Bentone WBS not hydrated properly (added too late or not sheared enough).",
    ],
    exactFixes: [
      "Increase Bentone WBS by +0.2–0.4% using an 8% pre-gel in water (best shear-thinning fix without choking high-shear pumping).",
      "Do NOT dump extra talc randomly — talc raises drying risk at the tip.",
      "Target Stormer MSV = 60–80 KU (LSV = 0.65–4.0 Pa·s) | ViscoQC 300 RH3/RH4: 650–4,000 (10 rpm) → ~350–950 mPa·s (100 rpm).",
    ],
  },
  {
    id: "nozzle-plug",
    category: "Nozzle & Dispensing",
    symptom: "Nozzle tip dries into a hard crust or plugs overnight (24 h)",
    likelyCauses: [
      "Talc : PEG 400 ratio is too high (talc wicks liquid away from the tip).",
      "Total humectant is too low (< 10–12%) or VOC glycols (MEG/MPG) evaporated.",
      "Accidental polymeric binder/latex contamination (even 5–10% ruins open time).",
      "Plugging-prone primary color (PB15:3, PG7, PR122, PR112, PY74).",
    ],
    exactFixes: [
      "Cut Talc % (e.g., Valspar cut PB15:3 talc from 19.7% → 11.4% and PR101 from 5.9% → 0%).",
      "Raise non-volatile humectant (PEG 400 + PPG 725 or Glycerol) into the 15–18% range.",
      "Keep Talc : PEG 400 weight ratio ≤ 2.45–3.7 : 1 and confirm 0% polymeric binder.",
    ],
  },
  {
    id: "stalactite",
    category: "Nozzle & Dispensing",
    symptom: "Soft, gelatinous 'stalactite' builds up on nozzle tip and deflects drops",
    likelyCauses: [
      "Using pure PEG 400 alone with NO PPG 725 co-humectant (Akzo Nobel Comp. Ex. B problem).",
      "High dispensing volume on open nozzles without tap/valve seals.",
    ],
    exactFixes: [
      "Replace ~50–70% of PEG 400 with PPG 725 (Akzo ratio PEG:PPG from 8:2 to 2:8, ideal 7:3 to 3:7).",
      "Re-test with the 6 × 5 mL hourly open-syringe dispense test (aim for rating 4–5/5).",
    ],
  },
  {
    id: "hard-settling",
    category: "Stability",
    symptom: "Pigment sinks into a hard cake at the bottom after 3–7 days",
    likelyCauses: [
      "Dense inorganic oxide (PR101 SG 5.10, PY42 SG 4.05) without enough Bentone WBS.",
      "Using coarse Talc 2050 N (D97 = 22.13 µm) instead of 2 MICRON (D97 = 9.63 µm).",
      "Low-shear viscosity (LSV) < 0.3–0.65 Pa·s (< 300–650 mPa·s on ViscoQC 300 @ 10 rpm).",
    ],
    exactFixes: [
      "Add/increase Bentone WBS to 0.5–1.0% (use an 8% pre-gel for full smectite activation).",
      "Switch to MICRON TALC 2 MICRON and ensure Hegman grind is < 10 µm.",
      "Remember to add 5–10% DELTA-S 5225 on the weight of bentonite for proper wetting.",
    ],
  },
  {
    id: "rubout-shift",
    category: "Paint Film",
    symptom: "Color changes when finger-rubbed on Leneta card (ΔE > 1.0)",
    likelyCauses: [
      "Pigment flocculation or under-grinding (common with PBk7 and PB15:3 in solventborne alkyd).",
      "Insufficient DELTA-S 5225 wetting agent during the mill-base step.",
      "Incompatible organic thickener (excess HEC) clashing with alkyd resin.",
    ],
    exactFixes: [
      "Check Hegman fineness — mill organics to < 7–10 µm and Carbon Black (PBk7) to ≤ 7 µm.",
      "Increase DELTA-S 5225 slightly (+0.5–1.0%) during grinding (keep total ≤ 13 wt%).",
      "Replace HEC with Bentone WBS and re-test 2% rub-out in BOTH acrylic emulsion and alkyd enamel.",
    ],
  },
  {
    id: "soft-blocking",
    category: "Paint Film",
    symptom: "Tinted clear/deep-base paint film stays soft, tacky, or sticks together (fails Blocking)",
    likelyCauses: [
      "Combined (Humectant + DELTA-S 5225) exceeds 28 wt% (Akzo Nobel ceiling).",
      "Solids : (Humectant + DELTA-S 5225) weight ratio dropped below 0.8:1.",
      "Over-dosed humectant (PEG/PPG/Glycerol) plasticizing the binder.",
    ],
    exactFixes: [
      "Lower total humectant so (Humectant + DELTA-S) stays inside 13–23.5 wt% (hard max 28 wt%).",
      "Raise solids (pigment or fine talc) slightly so Solids:Liquids stays between 1.0:1 and 2.1:1.",
      "Re-run ASTM D 4946-89 Blocking Test (9 vol% in clear base, 50 °C) — aim for ≥ 4/10.",
    ],
  },
  {
    id: "water-blister",
    category: "Paint Film",
    symptom: "Dried paint film blisters or softens quickly under a water drop",
    likelyCauses: [
      "Surfactant / DELTA-S 5225 exceeds 13 wt% (e.g., copying Delta Form. 6 PR112 at 17% DS!).",
      "Too much water-soluble glycol remaining in the film.",
    ],
    exactFixes: [
      "Cap DELTA-S 5225 strictly at ≤ 13 wt% — cut pigment % in half and add 12% Talc 2 µm instead.",
      "Run the overnight Water Spot test alongside a known good commercial colorant.",
    ],
  },
  {
    id: "freeze-solid",
    category: "Stability",
    symptom: "Colorant turned solid or heavily gelled in cold storage / winter",
    likelyCauses: [
      "Pure PEG 400 alone freezes solid at -15 °C (proven in Lorama Table 1.12).",
    ],
    exactFixes: [
      "Blend PEG 400 with Glycerol (e.g., Lorama Intermediate 23A) or PPG 725 to keep fluid in cold temperatures.",
    ],
  },
];

export interface GlossaryTerm {
  term: string;
  plainMeaning: string;
  whyItMatters: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: "Extender / Filler",
    plainMeaning: "A cheap, colorless mineral powder (like Talc or Kaolin clay) that adds no opacity or hue.",
    whyItMatters: "Builds body/viscosity in low-pigment colors, prevents settling/dripping, standardizes tinting strength, and lowers cost.",
  },
  {
    term: "SG (Specific Gravity) vs. Loose Bulk Density",
    plainMeaning: "SG (g/cm³) is the true density of solid mineral particles without air. Loose bulk density (g/L) includes air trapped between powder grains.",
    whyItMatters: "ALWAYS use True SG (e.g., Talc = 2.76 g/cm³) for volume-to-weight conversions—never loose bulk density (338–356 g/L).",
  },
  {
    term: "PSD D(50) and D(97)",
    plainMeaning: "Particle size distribution. D(50) = 50% of particles are smaller than this; D(97) = 97% are smaller than this.",
    whyItMatters: "Even if D(50) looks fine (6.2 µm), a high D(97) (22.1 µm in 2050 N) means coarse grit that settles and wears POS pump seals.",
  },
  {
    term: "Hegman Gauge (µm)",
    plainMeaning: "A metal scraper block that measures the largest unground particle/agglomerate left in a wet colorant.",
    whyItMatters: "POS colorants should pass < 10 µm (and ≤ 7 µm for Carbon Black PBk7) for smooth color development and zero nozzle abrasion.",
  },
  {
    term: "OA (Oil Absorption, g/100 g)",
    plainMeaning: "How many grams of oil/liquid it takes to just wet 100 g of dry powder into a stiff paste.",
    whyItMatters: "Higher OA (e.g., Talc 2 µm = 47.2 vs 2050 N = 42.2) means the powder soaks up more liquid → higher viscosity and higher tip-drying risk.",
  },
  {
    term: "BET Surface Area (m²/g)",
    plainMeaning: "Total microscopic surface area of 1 gram of pigment powder.",
    whyItMatters: "High-BET pigments (PB15:3 = 57, PG7 = 44) need MUCH more DELTA-S 5225 dispersant than low-BET pigments (PY74 = 14–19).",
  },
  {
    term: "DBP Value (m³/100 g)",
    plainMeaning: "Liquid absorption test specifically used for Carbon Black (PBk7).",
    whyItMatters: "Printex / PBk7 has extreme liquid absorption (DBP = 93), so pigment loading must stay low (10–20%) with good dispersant.",
  },
  {
    term: "Neutralization (DELTA-S 5225)",
    plainMeaning: "Reacting the acid groups in DELTA-S 5225 with 25% NaOH (1.5 g per 10 g DELTA-S) to reach pH 8.0–8.5.",
    whyItMatters: "Un-neutralized DELTA-S 5225 looks milky/turbid and does not work. When properly neutralized, it turns CLEAR RED-TRANSPARENT.",
  },
  {
    term: "Pre-Gel (8% Bentone WBS)",
    plainMeaning: "Pre-mixing 8 g of Bentone WBS in 92 g of plain water at high speed for 10 min before adding to your batch.",
    whyItMatters: "Activates the smectite clay completely for smoother, more reliable anti-settling performance in small lab batches.",
  },
  {
    term: "LSV / MSV / HSV",
    plainMeaning: "Low-, Medium-, and High-Shear Viscosity (resting in canister / stirring & pouring / pumping fast through a nozzle).",
    whyItMatters: "Good POS colorants are shear-thinning: thick at rest (LSV 0.65–4 Pa·s = 650–4,000 mPa·s on ViscoQC 10 rpm, MSV 60–80 KU) and thin when pumped (HSV 0.02–0.7 Pa·s = 20–700 mPa·s @ 10,000 s⁻¹; ViscoQC 100 rpm ~350–950 mPa·s).",
  },
  {
    term: "KU (Krebs Units)",
    plainMeaning: "Standard paint-industry viscosity unit measured on a Stormer viscometer at 25 °C.",
    whyItMatters: "Akzo Nobel's sweet spot for POS machine colorants is 60–80 KU (~140–480 mPa·s @ 200 rpm; ViscoQC RH3/RH4 curve ~1,200–3,500 at 10 rpm → ~350–950 mPa·s at 100 rpm). Too low = dripping; too high = pump strain.",
  },
  {
    term: "Thixotropy (Shear-Thinning)",
    plainMeaning: "Thick when sitting still, turns fluid when stirred or pumped, then rebuilds thickness when left alone.",
    whyItMatters: "Stops settling and dripping inside the canister while still allowing fast, accurate pump dispensing.",
  },
  {
    term: "Flocculation & Rub-Out (ΔE)",
    plainMeaning: "Pigment particles clumping together after mixing into paint. Tested by finger-rubbing half a wet Leneta drawdown and measuring color shift (ΔE).",
    whyItMatters: "ΔE < 1.0 means stable dispersion. High ΔE means the pigment is poorly wetted or incompatible with that base paint.",
  },
  {
    term: "Blocking Resistance (ASTM D 4946-89)",
    plainMeaning: "Whether two dried painted surfaces stick together when pressed face-to-face (e.g., a painted door closing on its frame).",
    whyItMatters: "Too much non-volatile humectant softens the film and fails blocking (target ≥ 4/10, ideally 6–9).",
  },
  {
    term: "Stalactite Build-Up",
    plainMeaning: "A partly dried, gelatinous icicle that forms around an open POS nozzle tip over repeated dispenses.",
    whyItMatters: "Deflects dispensed drops and traps unknown colorant—ruining paint shade accuracy. Fixed by adding PPG 725.",
  },
  {
    term: "VOC (Volatile Organic Compound)",
    plainMeaning: "Organic liquids that evaporate at room temperature (vapor pressure > 1.3 N/m² at 25 °C or boiling point < 250 °C in EU).",
    whyItMatters: "EG, DEG, MEG, and MPG are VOCs. PEG 200/400, PPG 725, and Glycerol are non-volatile (zero-VOC).",
  },
];
