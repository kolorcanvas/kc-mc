export type MixingMethodKey = "delta" | "akzo" | "valspar" | "lorama" | "glidden" | "compare";

export interface MixingStep {
  pctRange: string; // e.g., "0% → 20%"
  phaseTitle: string;
  action: string;
  ingredientsAdded: string;
  rpmOrEquipment: string;
  duration: string;
  tempAndCue: string;
  watchout?: string;
}

export interface MixingTrack {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  totalDuration: string;
  equipment: string;
  beadsAndPasses: string;
  tempMax: string;
  steps: MixingStep[];
}

export const LAB_MEDIA_NOTE = {
  patentSpec: "1.0 mm Glass Beads @ 1000–1500 rpm (Akzo Nobel US20150291821A1, Ex. 2, 6, 8)",
  yourLabMedia:
    "MagCe Ceramic Beads (Zirconium Oxide Powder, Brown) — Size: 0.9 / 1.1 mm · Bulk Density: 3.8 kg/L",
  conversionTip:
    "Your 0.9/1.1 mm beads match Akzo's 1.0 mm diameter spec directly. Because Zirconium Oxide ceramic (3.8 kg/L bulk) is ~2.4× heavier than glass beads (~1.5 kg/L), it imparts higher shear energy per collision and eliminates glass-chip wear—check Hegman after 1–2 passes on hard organics and watch cooling water closely so batch temp never exceeds 40–43 °C.",
};

// ============================================================================
// 1. DELTA-S 5225 + YOUR LAB SETUP (0 → 100 SOP)
// ============================================================================
export const DELTA_MIXING_TRACKS: MixingTrack[] = [
  {
    id: "delta-inorganic",
    badge: "TRACK A · EASY INORGANICS (PR101, PY42, PW6) & TALC PASTE",
    title: "High-Solids Oxides & 60% Talc Extender Paste — HSD Only",
    subtitle: "Soft dense minerals wet easily; no bead-mill passes required.",
    totalDuration: "~40–50 min total",
    equipment: "High-Speed Cowles Disperser (HSD)",
    beadsAndPasses: "0 bead-mill passes (HSD 1000–1500 rpm only)",
    tempMax: "< 45–50 °C",
    steps: [
      {
        pctRange: "0% → 15%",
        phaseTitle: "Phase 1 — Liquid Vehicle & Defoamer Pre-Mix",
        action: "Charge 90% of total DM Water (hold 10% back for final flush!), add PEG 400 + PPG 725 (or Glycerol) + Defoamer (DELTA-FC 1590).",
        ingredientsAdded: "90% DM Water · PEG 400 · PPG 725 · Defoamer",
        rpmOrEquipment: "Cowles HSD @ 400–500 rpm",
        duration: "3 min",
        tempAndCue: "25 °C · Uniform clear liquid, zero surface foam",
      },
      {
        pctRange: "15% → 30%",
        phaseTitle: "Phase 2 — Bentone WBS Clay Hydration",
        action: "Sprinkle Bentone WBS (0.3–1.0%) into the water/glycol vortex under medium shear to swell clay platelets (OR add equivalent 8% Bentone WBS pre-gel).",
        ingredientsAdded: "Bentone WBS (optional HEC ≤ 0.2% only if waterborne-only)",
        rpmOrEquipment: "HSD @ 800–1000 rpm",
        duration: "5 min (10 min if making 8% pre-gel)",
        tempAndCue: "Smooth, lump-free hazy thixotropic gel",
        watchout: "Skip HEC completely if tinting solventborne alkyds (Akzo ¶0048).",
      },
      {
        pctRange: "30% → 45%",
        phaseTitle: "Phase 3 — DELTA-S 5225 Addition & NaOH Activation",
        action: "Add DELTA-S 5225 slowly (mix 2 min → turns completely turbid/milky). Then add 25% NaOH solution (1.5 g per 10.0 g DELTA-S) slowly and mix 5 min.",
        ingredientsAdded: "DELTA-S 5225 (100% active) → 25% NaOH solution",
        rpmOrEquipment: "HSD @ 500–700 rpm",
        duration: "2 min + 5 min = 7 min",
        tempAndCue: "Visual Cue: Milky/turbid → CLEAR RED-TRANSPARENT (pH 8.0–8.5)",
        watchout: "Do NOT add pigment until clear red-transparent; NEVER use Ammonia.",
      },
      {
        pctRange: "45% → 85%",
        phaseTitle: "Phase 4 — Gradual Oxide / Talc Addition & High-Shear Grind",
        action: "Sift in Red/Yellow Oxide (or Micron Talc 2 µm) in 2 portions while stirring slowly, then ramp Cowles HSD to full tip speed.",
        ingredientsAdded: "PR101 / PY42 / PW6 (+ 2 µm Talc if used)",
        rpmOrEquipment: "HSD @ 1000–1500 rpm (0 bead passes)",
        duration: "20–30 min",
        tempAndCue: "Hegman ≥ 6 (< 7–10 µm) · Temp < 45–50 °C",
      },
      {
        pctRange: "85% → 100%",
        phaseTitle: "Phase 5 — 10% Rinse Water, Biocide & Vacuum De-Aeration",
        action: "Drop speed to 500 rpm. Rinse vessel walls with remaining 10% DM Water + post-add Biocide. Pull vacuum to remove air.",
        ingredientsAdded: "10% Held-Back DM Water · Biocide",
        rpmOrEquipment: "Stirrer @ 500 rpm + Vacuum De-Aerator",
        duration: "10 min",
        tempAndCue: "Final pH 8.0–9.0 · 60–90 KU (75 ± 15 KU) [ViscoQC 300 RH4: ~2,000–4,000 (10 rpm) → ~500–950 mPa·s (100 rpm)] · Bubble-free",
      },
    ],
  },
  {
    id: "delta-medium",
    badge: "TRACK B · MEDIUM ORGANICS (PY74, PY154, PY83, PR254)",
    title: "Monoazo / DPP Yellows & Reds — HSD Pre-Mix + 1× Ceramic Bead Pass",
    subtitle: "Moderate oil-absorption organics; 1 bead pass hits < 7–10 µm cleanly.",
    totalDuration: "~60–75 min total",
    equipment: "HSD Pre-Disperser → Horizontal/Vertical Bead Mill",
    beadsAndPasses: "1× pass · Your 0.9/1.1 mm MagCe ZrO₂ Ceramic (ref: 1 mm glass)",
    tempMax: "< 40 °C (strictly avoid re-agglomeration / crystal growth!)",
    steps: [
      {
        pctRange: "0% → 40%",
        phaseTitle: "Phases 1–3 — Liquids, Clay Hydration & DELTA-S Neutralization",
        action: "Pre-mix 80–90% DM Water + PEG 400 + PPG 725 + Defoamer (3 min) → hydrate 0.2–0.5% Bentone WBS (5 min) → mix DELTA-S 5225 (2 min turbid) → neutralize with 25% NaOH (5 min → clear red-transparent, pH 8.0–8.5).",
        ingredientsAdded: "80–90% DM Water · Glycols · Defoamer · Bentone WBS · DELTA-S 5225 · NaOH 25%",
        rpmOrEquipment: "HSD @ 500 → 800 rpm",
        duration: "15 min",
        tempAndCue: "pH 8.0–8.5 · Clear red-transparent liquid before pigment",
      },
      {
        pctRange: "40% → 65%",
        phaseTitle: "Phase 4A — Pigment + Talc 2 µm Wet-In (HSD Mill Base)",
        action: "Feed Organic Pigment (15–22%) + Micron Talc 2 µm (10–14%) slowly at 500 rpm until completely wetted, then run HSD for pre-dispersion.",
        ingredientsAdded: "PY74 / PY154 / PY83 / PR254 + Micron Talc 2 µm",
        rpmOrEquipment: "HSD @ 1000 rpm (Cooling jacket ON)",
        duration: "30 min",
        tempAndCue: "Slurry smooth, zero dry dust · Temp < 40 °C",
      },
      {
        pctRange: "65% → 85%",
        phaseTitle: "Phase 4B — Bead Milling (1× Pass)",
        action: "Pass the cooled HSD mill base ONCE through the bead mill loaded with your 0.9/1.1 mm MagCe Ceramic Beads.",
        ingredientsAdded: "No new additives (mill base only)",
        rpmOrEquipment: "Bead Mill @ 1000–1500 rpm · 0.9/1.1 mm MagCe ZrO₂ Beads (3.8 kg/L)",
        duration: "1× Pass (~15–20 min)",
        tempAndCue: "Hegman ≥ 6–7 (< 7–10 µm) · Discharge < 40 °C",
        watchout: "Your 3.8 kg/L ZrO₂ beads generate heat faster than 1.5 kg/L glass beads—keep chiller water running!",
      },
      {
        pctRange: "85% → 100%",
        phaseTitle: "Phase 5 — Let-Down Flush, Biocide, Cool & De-Aerate",
        action: "Wash beads/mill lines with remaining 10–20% held-back DM Water, add Biocide + any post-add defoamer drop, stir gently, and vacuum de-aerate.",
        ingredientsAdded: "10–20% Rinse DM Water · Biocide",
        rpmOrEquipment: "Low-shear stirrer @ 500 rpm + Vacuum",
        duration: "10 min",
        tempAndCue: "pH 8.0–9.0 · 60–90 KU [ViscoQC 300 RH3/RH4: ~1,200–3,500 (10 rpm) → ~350–950 mPa·s (100 rpm)] · Clean ±3% dispense repeatability",
      },
    ],
  },
  {
    id: "delta-hard",
    badge: "TRACK C · HARD ORGANICS & BLACK (PB15:3, PG7, PR122, PV23, PBk7)",
    title: "Phthalos, Quinacridone, Violet 23 & Carbon Black — Multi-Pass Milling",
    subtitle: "Tiny primary crystals (BET 44–60+ m²/g) require high shear energy & cooling.",
    totalDuration: "~90–120 min total",
    equipment: "HSD Pre-Disperser → Chilled Bead Mill",
    beadsAndPasses: "2–3× passes · Your 0.9/1.1 mm MagCe ZrO₂ (or 90 min bench mill per Delta PPTX)",
    tempMax: "< 40 °C (< 43 °C max for Carbon Black PBk7)",
    steps: [
      {
        pctRange: "0% → 40%",
        phaseTitle: "Phases 1–3 — Higher-Wetness Vehicle + Higher Defoamer",
        action: "Mix 80% DM Water + PEG 400 (11–13%) + PPG 725 (4–5%) + extra Defoamer (1.0–1.5%; 2.7% for PG7 if foaming) → hydrate Bentone WBS → add DELTA-S 5225 (3–5%, max ≤ 10%) → neutralize with 25% NaOH to pH 8.0–8.5.",
        ingredientsAdded: "80% DM Water · Glycols · Higher Defoamer · Bentone WBS · DELTA-S · NaOH",
        rpmOrEquipment: "HSD @ 500 → 800 rpm",
        duration: "15 min",
        tempAndCue: "Clear red-transparent solution · zero foam",
      },
      {
        pctRange: "40% → 60%",
        phaseTitle: "Phase 4A — Pre-Dispersion (With Talc 2 µm Grinding Aid)",
        action: "Slowly wet in hard pigment (8–15%) + Talc 2 µm (10–12%; helps break carbon black / phthalo agglomerates just like Akzo Ex. 6). Run HSD pre-mix.",
        ingredientsAdded: "PB15:3 / PG7 / PR122 / PV23 / PBk7 + Micron Talc 2 µm",
        rpmOrEquipment: "HSD @ 1000 rpm",
        duration: "30 min",
        tempAndCue: "Keep < 40 °C · Homogeneous thick slurry",
      },
      {
        pctRange: "60% → 85%",
        phaseTitle: "Phase 4B — Chilled Multi-Pass Bead Milling",
        action: "Run 1st pass and check Hegman. Run 2nd and 3rd passes (Delta PPTX Printex 300 needed 90 min total grind to reach 7 µm; Akzo Ex. 6/8 needed 3× 1 mm glass bead passes).",
        ingredientsAdded: "Add 10% hold-back water mid-mill ONLY if viscosity spikes above pumpable paste",
        rpmOrEquipment: "Chilled Bead Mill @ 1000–1500 rpm · 0.9/1.1 mm MagCe ZrO₂ Beads",
        duration: "2–3× passes (or ~60–90 min recirculating to ≤ 7 µm)",
        tempAndCue: "Target Hegman 6.5–7 (≤ 7 µm) · STRICT < 40–43 °C",
        watchout: "Over-heating > 45 °C or over-grinding causes sensitive organics/phthalos to re-flocculate!",
      },
      {
        pctRange: "85% → 100%",
        phaseTitle: "Phase 5 — Gradual Let-Down, Flush Water, Biocide & De-Aeration",
        action: "Follow Akzo Ex. 9 anti-shock practice: add final 10–20% rinse Water + any post-add PPG/PEG + Biocide gently at low RPM, verify KU (60–90 KU | ViscoQC RH3: ~1,200–2,500 @ 10 rpm → ~350–750 mPa·s @ 100 rpm) & pH (8.0–9.0), vacuum de-aerate.",
        ingredientsAdded: "10–20% Rinse DM Water · Biocide",
        rpmOrEquipment: "Lab Stirrer @ 500–800 rpm + Vacuum",
        duration: "15 min",
        tempAndCue: "Pass rub-up test & 24 h Sand Trail · Zero air bubbles",
      },
    ],
  },
];

// ============================================================================
// 2. AKZO NOBEL (US20150291821A1 / EP2716721A1) — Complete Patent 0 → 100
// ============================================================================
export const AKZO_MIXING_TRACKS: MixingTrack[] = [
  {
    id: "akzo-extender",
    badge: "STAGE A · EXAMPLE 1 / COMP. EX. A (EXTENDER BASE)",
    title: "Master Extender Base (ASP 602 + Attagel 50 Clay) — Two Water Additions",
    subtitle: "Prepared once in bulk and stored to let down all pigment Strong Bases.",
    totalDuration: "~40 min total",
    equipment: "High Speed Disperser (HSD) ONLY (no bead mill)",
    beadsAndPasses: "0 bead-mill passes",
    tempMax: "< 50 °C during clay dispersion",
    steps: [
      {
        pctRange: "0% → 25%",
        phaseTitle: "Stage 1A — Partial Water + Surfactants + First Biocide",
        action: "Add 33.6 pts Water (out of 55.5 total), 10.2 pts PPG 725, 3.41 pts PEG 400, 0.055 pts DEE FO PI-35, Bermodol 2532 & 2543, Dispersogen LFH, and Dowicil 75 to clean dry HSD vessel.",
        ingredientsAdded: "60% of Water · PPG 725 · PEG 400 · Defoamer · Surfactants · Dowicil 75",
        rpmOrEquipment: "HSD slow stir @ 500 rpm",
        duration: "5 min",
        tempAndCue: "Uniform surfactant/glycol solution",
      },
      {
        pctRange: "25% → 65%",
        phaseTitle: "Stage 1B — Incorporate Clay + Extender at High Speed",
        action: "Add 20.1 pts ASP 602 (kaolin) + 6.73 pts Attagel 50 (attapulgite clay). Once wetted, increase impeller speed to 1000 rpm.",
        ingredientsAdded: "ASP 602 Kaolin (20.1%) · Attagel 50 Clay (6.73%)",
        rpmOrEquipment: "HSD @ 1000 rpm",
        duration: "15 min",
        tempAndCue: "Ensure Temp < 50 °C · Check Hegman Gauge < 10 µm!",
      },
      {
        pctRange: "65% → 100%",
        phaseTitle: "Stage 2 — Second Water Dilution + Sensitive Biocides + Flush",
        action: "Slow HSD to 500 rpm, add 21.4 pts Water → ramp back to 1000 rpm for 10 min → add Kathon LXE, Proxel BD20, Polyphase PW40 + 0.50 pts water flush → stir 10 min.",
        ingredientsAdded: "21.4 + 0.50 pts Water · Kathon LXE · Proxel BD20 · Polyphase PW40",
        rpmOrEquipment: "HSD @ 500 rpm → 1000 rpm",
        duration: "10 min + 10 min = 20 min",
        tempAndCue: "Smooth shear-thinning extender base ready for storage",
      },
    ],
  },
  {
    id: "akzo-strong",
    badge: "STAGE B · EXAMPLES 2, 4, 6 & 8 (PIGMENT STRONG BASES)",
    title: "Strong Base Grinding — Oxide (HSD) vs. Yellow (1×) vs. Black/Magenta (3×)",
    subtitle: "Exact patent RPMs, split additions, bead size, and heat ceilings per pigment.",
    totalDuration: "55–90 min per strong base",
    equipment: "HSD Pre-Mix + 1 mm Glass Bead Mill (for Organics & Black)",
    beadsAndPasses: "Ex. 4 PR101: 0 passes | Ex. 2 PY74: 1× | Ex. 6 PBk7 & Ex. 8 PR122: 3× (1 mm glass beads)",
    tempMax: "< 40 °C (Yellow/Magenta/Black HSD) · < 43 °C (Black bead mill) · < 45 °C (Red Oxide)",
    steps: [
      {
        pctRange: "0% → 25%",
        phaseTitle: "Pre-Mix Millbase Liquids (No Pigment Yet)",
        action: "Charge partial water (Ex. 2: 37/45.3; Ex. 4: 10/20.1; Ex. 6: 20.7/36.2; Ex. 8: 43.3/49.4) + PEG 400 + Defoamer + Bermodol/Dispersogen/Yelkin surfactants + Dowicil 75 + partial Kathon.",
        ingredientsAdded: "50–88% of Water · PEG 400 · Surfactants · Defoamer · First Biocides",
        rpmOrEquipment: "HSD @ ~500 rpm",
        duration: "10 min",
        tempAndCue: "Even surfactant dispersion before adding dry pigment",
      },
      {
        pctRange: "25% → 55%",
        phaseTitle: "Pigment Charging & HSD Pre-Dispersion",
        action:
          "Ex. 2 (40.1% PY74) & Ex. 8 (29.4% PR122): charge all pigment → 1000 rpm. Ex. 4 (60.75% PR101): split pigment in 2 halves with water flushes (30.8 + 2.74 H₂O, then 30.0 + 2.41 H₂O). Ex. 6 (Black): add 9.38% ASP 602 kaolin + 24.5% Raven 420 + 14.97 H₂O + 0.1 defoamer.",
        ingredientsAdded: "Dry Pigment (+ ASP 602 grinding aid in Ex. 6 Black)",
        rpmOrEquipment: "HSD @ 1000 rpm",
        duration: "30 min",
        tempAndCue: "Temp < 40 °C (< 45 °C allowed for Ex. 4 PR101)",
      },
      {
        pctRange: "55% → 85%",
        phaseTitle: "Stage 2 — Bead Milling (By Pigment Class)",
        action:
          "Ex. 4 Red Oxide: SKIP bead mill completely! Ex. 2 Organic Yellow: 1× pass through bead mill. Ex. 6 Black & Ex. 8 Magenta: 3× passes through bead mill using 1 mm glass beads (or your 0.9/1.1 mm MagCe ZrO₂ beads).",
        ingredientsAdded: "Mill base slurry only",
        rpmOrEquipment: "Bead Mill @ 1000–1500 rpm · 1 mm Glass Beads",
        duration: "0 passes (PR101) · 1× (PY74) · 3× (PBk7, PR122)",
        tempAndCue: "Keep < 43 °C on Black bead mill · Check fine Hegman (< 10 µm)",
      },
      {
        pctRange: "85% → 100%",
        phaseTitle: "Stage 3 — Post-Mill Water Flush & Remaining Biocides",
        action: "Move milled strong base to standard laboratory stirrer; add remaining water (Ex. 4: 4.94 pts; Ex. 6: 0.526 pts; Ex. 8: 6.08 pts) + Proxel BD20 + Polyphase PW40 + remaining Kathon.",
        ingredientsAdded: "Final Water Flush + Proxel BD20 + Polyphase PW40 + Kathon",
        rpmOrEquipment: "Standard Laboratory Stirrer",
        duration: "10 min (15 min for Ex. 4 PR101)",
        tempAndCue: "Finished Strong Base concentrated for let-down blending",
      },
    ],
  },
  {
    id: "akzo-letdown",
    badge: "STAGE C · EXAMPLES 3, 5, 7, 9 (FINAL COLORANT LET-DOWN)",
    title: "Blending Strong Base + Extender Base + PPG 725/PEG 400 + De-Aeration",
    subtitle: "Gentle blending prevents pigment shock; Ex. 9 Magenta uses 4 staged waves (3 hours).",
    totalDuration: "20 min (Yellow/Black) to 180 min (Magenta)",
    equipment: "Standard Laboratory Stirrer + Vacuum Centrifuge",
    beadsAndPasses: "0 milling steps (post-grind let-down blending only)",
    tempMax: "25 °C ambient · Final de-aeration required",
    steps: [
      {
        pctRange: "0% → 45%",
        phaseTitle: "Ex. 3 Yellow / Ex. 7 Black — Direct Let-Down (10 min)",
        action: "At 500 rpm stir Strong Base (51.8% Yellow or 25.6% Black) + Ex. 1 Extender Base (29.2% Yellow or 66.8% Black) + PPG 725 + PEG 400 + Water (10 min @ 500 rpm for Ex. 3; 10 min @ 1000 rpm for Ex. 7).",
        ingredientsAdded: "Strong Base + Extender Base + PPG 725 + PEG 400 + Water",
        rpmOrEquipment: "Lab Stirrer @ 500 rpm (Ex. 3) / 1000 rpm (Ex. 7)",
        duration: "10 min",
        tempAndCue: "Even shade, zero flocculation",
      },
      {
        pctRange: "45% → 85%",
        phaseTitle: "Ex. 5 Red Oxide & Ex. 9 Magenta — Staged Anti-Shock Let-Down",
        action:
          "Ex. 5 adds Extender Base in 3 splits (17.6 → strong → 8.6 → humectants → 6.0 ext). Ex. 9 Magenta adds in 4 slow stages with 60-min @ 1000 rpm intervals between Extender Base + PEG/PPG additions to avoid osmotic pigment shock.",
        ingredientsAdded: "Split Extender Base + Strong Base + Humectants + Water",
        rpmOrEquipment: "Lab Stirrer @ 500 rpm feed → 1000 rpm mix",
        duration: "60 min × 3 stages (Ex. 9 Magenta)",
        tempAndCue: "Prevents quinacridone flocking during let-down",
      },
      {
        pctRange: "85% → 100%",
        phaseTitle: "Final Biocide Top-Up & Vacuum De-Aeration",
        action: "Add final trace Kathon/Proxel/Polyphase + DEE FO PI-35 (stir 10 min). Vacuum-centrifuge to remove entrained air bubbles before syringe/canister dispensing.",
        ingredientsAdded: "Post-add Biocides + trace Defoamer",
        rpmOrEquipment: "Lab Stirrer + Vacuum Centrifuge",
        duration: "10 min + Vacuum",
        tempAndCue: "Passes 0–5 Nozzle Build-Up Test at Grade 4–5 / 5!",
      },
    ],
  },
];

// ============================================================================
// 3. VALSPAR (US 8,822,580 B2) — Paste + Pigment + Blocking/Sand QC (0 → 100)
// ============================================================================
export const VALSPAR_MIXING_TRACKS: MixingTrack[] = [
  {
    id: "valspar-process",
    badge: "VALSPAR · US 8,822,580 B2 (COL. 11–13 & TABLES 1–12)",
    title: "Two-Stream Method: Pre-Dispersed Talc Paste + Pigment Grind",
    subtitle: "Valspar pre-makes a 35.8 vol% (60.5 wt%) Talc Paste, then blends with prime pigment + surfactants + optional free dry talc.",
    totalDuration: "Continuous Paste + Grind + 24 h / 7-day QC",
    equipment: "High-Speed Disperser / Mill (compatible with HASE base paints)",
    beadsAndPasses: "Dispersion to smooth POS grade; pre-disperse extender paste cleanly",
    tempMax: "24 °C / 50% RH (Sand Trail test condition)",
    steps: [
      {
        pctRange: "0% → 30%",
        phaseTitle: "Phase 1 — Prepare Talc Extender Paste (Col. 13, PDF p. 12)",
        action: "Disperse 35.8 vol% (60.5 wt%) Talc in 52.4 vol% (31.7 wt%) Water + 5.8 vol% (4.0 wt%) PEG 300 + 3.0 vol% (1.9 wt%) VOC-free Rhodasurf BC-630 + 3.0 vol% (1.9 wt%) Soy Lecithin (+ minor biocide/mildewcide).",
        ingredientsAdded: "Talc 60.5% · PEG 300 4.0% · Rhodasurf BC-630 1.9% · Soy Lecithin 1.9% · Water 31.7%",
        rpmOrEquipment: "Disperser / HSD (25–50 vol% pumpable paste)",
        duration: "Mill until uniform grit-free extender paste",
        tempAndCue: "Valspar swapped VOC Lutensol XP-50 → VOC-free Rhodasurf BC-630 here!",
      },
      {
        pctRange: "30% → 70%",
        phaseTitle: "Phase 2 — Disperse Prime Pigment + Synergistic Surfactants + Talc Split",
        action: "Combine prime pigment with PEG 300, ethoxylated anionic phosphate (Rhodafac RS-710) + non-ionics (Rhodasurf BC-630 / Soprophor TS-10 / Pluronic 17R4 / Tergitol 15-S-9) + Lecithin, Extender Paste, and (except T3/T9/T10/T11) extra free Talc.",
        ingredientsAdded: "Prime Pigment + Surfactants + PEG 300 + Extender Paste (± Free Talc)",
        rpmOrEquipment: "High-Shear Disperser / Mill",
        duration: "Standard pigment grind cycle",
        tempAndCue: "Keep Ext:Hum < 2.0 vol (< 4.9 wt) & Tot:Hum < 5.0 vol",
        watchout: "Red Oxide (T10) & Yellow Oxide (T11) get 0% paste & 0% free talc!",
      },
      {
        pctRange: "70% → 100%",
        phaseTitle: "Phase 3 — Sand Trail & ASTM Blocking Gatekeeping",
        action: "Draw 0.08 mm (3 mil) wet film at 24 °C / 50% RH; sprinkle sand hourly up to 24 h. Mix 9 vol% into clear waterborne paint (Tg 10–20 °C), dry 7 days (6 mil), press at 50 °C (120 °F).",
        ingredientsAdded: "Finished colorant sample (QC batch)",
        rpmOrEquipment: "3-mil Wire-Wound Rod + Leneta Chart + 50 °C Oven",
        duration: "24 h Sand Trail + 7-day Cure / Blocking",
        tempAndCue: "PASS = Sand Trail ≥ 24 h AND Blocking ≥ 4 / 10!",
      },
    ],
  },
];

// ============================================================================
// 4. LORAMA & GLIDDEN (0 → 100)
// ============================================================================
export const LORAMA_GLIDDEN_TRACKS: MixingTrack[] = [
  {
    id: "lorama-process",
    badge: "LORAMA · US 9,080,030 B2 / WO2012034208A1 (TABLES 1.7–1.12 & 2.1–2.8)",
    title: "Two-Stage Process: Clear Intermediate 23A Vehicle First → Universal Grind",
    subtitle: "Critical trick: Urea MUST have 4.8–6% water to dissolve crystal-clear into Glycerol + PEG-400.",
    totalDuration: "Clear vehicle prep + standard pigment grind",
    equipment: "Mixer for Int. 23A + Pigment Mill / Disperser + SpeedMixer QC",
    beadsAndPasses: "Standard pigment grind to full development (rub-up = None)",
    tempMax: "-15 °C freeze-thaw verified (72 h) · 80 °C evaporation curve tested",
    steps: [
      {
        pctRange: "0% → 30%",
        phaseTitle: "Stage 1 — Dissolve Intermediate 23A Vehicle Until Clear (Table 1.10)",
        action: "Blend 8.0 wt% Urea + 6.0 wt% Water + 53.0 wt% Glycerol + 33.0 wt% PEG-400 until completely clear (in Table 1.7 without water, Urea stayed cloudy!).",
        ingredientsAdded: "Urea (8%) · Water (6%) · Glycerol (53%) · PEG-400 (33%)",
        rpmOrEquipment: "Agitated Tank / Stirrer",
        duration: "Mix until crystal clear",
        tempAndCue: "Completely clear homogeneous liquid (survives -15 °C for 72 h)",
      },
      {
        pctRange: "30% → 80%",
        phaseTitle: "Stage 2 — Pigment + Extender + VOC/APE-Free Surfactants (Tables 2.1–2.8)",
        action: "Charge Water (14.6–35.5%), Intermediate 23A (14–26%), VOC/APE-free surfactant pkg (lecithin + secondary alcohol ethoxylates/phosphate esters), NaOH (10–15% w/v), defoamer, Pigment, and Extender (0% for PR101; 2% PY42; 19–38% for organics/black). Grind to target shade.",
        ingredientsAdded: "Water · Int. 23A · Surfactants · NaOH · Defoamer · Pigment · Extender",
        rpmOrEquipment: "Disperser / Bead Mill",
        duration: "Until rub-up shows zero undeveloped colorant",
        tempAndCue: "Viscosity balanced for canister stability (no dripping/settling)",
      },
      {
        pctRange: "80% → 100%",
        phaseTitle: "Stage 3 — Preservative, Rub-Up (10 Bases) & 14-Day Open Canister QC",
        action: "Post-add Preservative (0.2%). Test 10 wt% colorant in 10 latex & alkyd bases (SpeedMixer 30 sec @ 2000 rpm), check finger rub-up & 14-day uncapped POS nozzle.",
        ingredientsAdded: "Preservative (0.2%)",
        rpmOrEquipment: "Post-mix + FlackTek SpeedMixer (30 s @ 2000 rpm)",
        duration: "14-day open canister validation (up to 21 days)",
        tempAndCue: "Zero rub-up shift + smooth Day-14 dispensing",
      },
    ],
  },
  {
    id: "glidden-process",
    badge: "GLIDDEN · US 5,340,394 (COL. 4–8 & EXAMPLES 1–8)",
    title: "Low-Energy Shear-Thinning Process: Cowles Dissolver + Vertical Sand Mill",
    subtitle: "Verify low-MW glycol purity (< 0.2% EG/DEG/TEG), keep PVC 20–45%, and ≤ 5 µm extenders.",
    totalDuration: "Low-energy dissolver + vertical sand mill pass",
    equipment: "Cowles Dissolver & Vertical Sand Mill (plus Red Devil Shaker QC)",
    beadsAndPasses: "Vertical sand mill; no splashing thanks to shear-thinning flow",
    tempMax: "25 °C cone & plate rheology check",
    steps: [
      {
        pctRange: "0% → 25%",
        phaseTitle: "Stage 1 — Verify Glycol Impurity & Pre-Mix Vehicle",
        action: "Check linear PEG 200/300/400 COA has < 0.2 wt% volatile EG/DEG/TEG. Pre-mix PEG (10–23%) + Water (10–33%) + Glycerine (2–3%) + Surfactants (note: Glidden used APG in 1994; use DELTA-S 5225 today!).",
        ingredientsAdded: "Pure PEG 200/300/400 · Water · Glycerine · Surfactants",
        rpmOrEquipment: "Cowles Dissolver",
        duration: "Pre-mix wetting stage",
        tempAndCue: "No splashing; clean surfactant wetting",
      },
      {
        pctRange: "25% → 80%",
        phaseTitle: "Stage 2 — Shear-Thinning Grind (20–45% PVC, Extender ≤ 5 µm)",
        action: "Add Clay extender (≤ 5 µm ideal, max 15 µm) + Pigment to hit 20–45% PVC (max 70%). Disperse on Cowles dissolver and pass through vertical sand mill.",
        ingredientsAdded: "Fine Clay Extender (≤ 5 µm) + Prime Pigment",
        rpmOrEquipment: "Cowles Dissolver → Vertical Sand Mill",
        duration: "Disperse to target tint strength",
        tempAndCue: "Shear-thinning curve (high viscosity at rest, flows smoothly at 300 s⁻¹ nozzle shear!)",
      },
      {
        pctRange: "80% → 100%",
        phaseTitle: "Stage 3 — Red Devil 5-Min Tint Test & ±3.0% Dispense Check",
        action: "Add Biocide (0.25–0.30%). Shake colorant in Y3418 latex / Y4618 alkyd / Y7800 Zero-VOC base for 5 min on Red Devil shaker (6 mil Leneta drawdown) and check 4/64 fl. oz. canister shots are within ±3.0% weight.",
        ingredientsAdded: "Biocide (0.25–0.30%)",
        rpmOrEquipment: "Red Devil Paint Shaker (5 min) + Tri-Valve Pump (3 mm orifice)",
        duration: "5 min shaker + 3-day dispense test",
        tempAndCue: "ΔE ≤ 1.0 · Dispense accuracy ±3.0% · 0 g/L VOC",
      },
    ],
  },
];

// ============================================================================
// 5. SIDE-BY-SIDE CROSS-PATENT PROCESS MATRIX
// ============================================================================
export interface ProcessMatrixRow {
  aspect: string;
  deltaSetup: string;
  akzo: string;
  valspar: string;
  lorama: string;
  glidden: string;
}

export const PROCESS_COMPARISON_MATRIX: ProcessMatrixRow[] = [
  {
    aspect: "Phases / Streams",
    deltaSetup: "1-pot 5-phase SOP (2-base optional on /two-base)",
    akzo: "2-Base modular (Extender Base + Strong Base + Staged Let-Down)",
    valspar: "2-Stream (Pre-made Talc Paste + Pigment/Free-Talc Grind)",
    lorama: "2-Stage (Clear Int. 23A Vehicle first → Universal Grind)",
    glidden: "1-pot Cowles Dissolver → Vertical Sand Mill",
  },
  {
    aspect: "Water Holdback / Split",
    deltaSetup: "90% water upfront · 10% held back for flush after grind",
    akzo: "50–80% water upfront · 20–40% held back until post-grind + 0.5% flush",
    valspar: "Part inside Talc Paste (52.4 vol%), balance in final array",
    lorama: "6% water inside Int. 23A (clears Urea) + 14.6–35.5% mill water",
    glidden: "10–33 wt% total water (shear-thinning slurry)",
  },
  {
    aspect: "Clay / Surfactant Activation",
    deltaSetup: "Hydrate Bentone WBS (5 min) → DELTA-S (2 min) → NaOH 25% (5 min → red-clear pH 8.0–8.5)",
    akzo: "HSD clay (1000 rpm, 15 min) separately in Extender Base; Bermodol+Dispersogen+Yelkin",
    valspar: "Combine anionic phosphate (RS-710) + non-ionics (BC-630/TS-10/15-S-9) + Lecithin",
    lorama: "Dissolve Urea+Water+Glycerol+PEG-400 crystal-clear before surfactant & pigment",
    glidden: "Check PEG < 0.2% EG/DEG; APG (warned against today → use DELTA-S)",
  },
  {
    aspect: "Pigment Addition",
    deltaSetup: "Slow gradual addition; split high oxides into 2 portions",
    akzo: "Single charge for organics; 2 split halves + water flushes for PR101; + ASP 602 aid for PBk7",
    valspar: "Add prime pigment with extender paste ± free dry talc",
    lorama: "Add pigment + dry extender (0% oxides, 19–38% organics/black)",
    glidden: "Charge clay (≤ 5 µm) + pigment to 20–45% PVC (max 70%)",
  },
  {
    aspect: "Grinding Media & Passes",
    deltaSetup: "Inorganics: HSD only (0 passes) · Med. Org: 1× · Hard/Black: 2–3× w/ 0.9/1.1 mm MagCe ZrO₂",
    akzo: "1 mm glass beads (1000–1500 rpm): Oxides 0× · Yellow 1× · Black/Magenta 3×",
    valspar: "Pre-mill extender paste + grind prime pigment to smooth POS fineness",
    lorama: "Disperse/mill until rub-up across 10 paints shows None",
    glidden: "Cowles Dissolver → Vertical Sand Mill (low-energy equipment)",
  },
  {
    aspect: "Milling Time & Temps",
    deltaSetup: "30 min HSD + bead passes (< 40 °C organics; < 45 °C oxides); Printex 300 90 min → 7 µm",
    akzo: "15–30 min HSD (< 40–50 °C) + 1–3× bead (< 43 °C) + up to 3× 60 min Magenta let-down",
    valspar: "Ambient milling; Sand Trail run at 24 °C / 50% RH; Blocking 7 d + 50 °C",
    lorama: "Standard mill; -15 °C (72 h) freeze-thaw & 80 °C evaporation tests",
    glidden: "25 °C cone & plate rheology; 5 min Red Devil shaker paint test",
  },
  {
    aspect: "Biocide & Finish Timing",
    deltaSetup: "Post-add Biocide with final 10% rinse water (10 min low shear) + vacuum",
    akzo: "Dowicil/partial Kathon in Stage 1; Proxel + Polyphase + rest Kathon LAST + Vacuum Centrifuge",
    valspar: "Minor biocide/mildewcide inside extender paste & final formula",
    lorama: "0.2 wt% Preservative post-added cleanly; tested 14 days uncapped",
    glidden: "0.25–0.30 wt% Biocide; ±3.0% volumetric dispense check",
  },
];
