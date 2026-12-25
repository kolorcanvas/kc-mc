export type ViscosityDocTabId =
  | "akzo"
  | "valspar"
  | "sherwin"
  | "rohm"
  | "glidden"
  | "corob"
  | "santint"
  | "viscoqc";

export interface ViscosityDocPdfLink {
  label: string;
  href: string;
  note?: string;
}

export interface ViscosityDocTakeaway {
  point: string;
  reason: string;
  ifIgnored: string;
}

export interface ViscosityDocPageStep {
  pages: string;
  section: string;
  whatToGrab: string;
}

export interface ViscosityDocKeyTerm {
  term: string;
  fullName?: string;
  plainMeaning: string;
  whyItMatters: string;
}

export interface ViscosityDocViscoqcRow {
  patentMetric: string;
  viscoqcSetup: string;
  targetInYourCup: string;
  watchout: string;
}

export interface ViscosityDocGuide {
  id: ViscosityDocTabId;
  shortLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  badges: { text: string; tone: "emerald" | "amber" | "sky" | "indigo" }[];
  pdfs: ViscosityDocPdfLink[];
  problem: string;
  solution: string;
  keyTerms?: ViscosityDocKeyTerm[];
  viscoqcTranslation?: {
    title: string;
    cupAndSpindleNote: string;
    screenPreview?: {
      speed: string;
      organicTarget: string;
      oxideTarget: string;
      meaning: string;
    }[];
    keepInMind?: string[];
    rows: ViscosityDocViscoqcRow[];
  };
  zeroHecDeepDive?: {
    eyebrow: string;
    title: string;
    summary: string;
    goodLabel: string;
    goodPoints: string[];
    badLabel: string;
    badPoints: string[];
    reasons: {
      title: string;
      source: string;
      explanation: string;
      shopImpact: string;
    }[];
    ruleFooter: string;
  };
  dispersantTitrationDeepDive?: {
    eyebrow: string;
    title: string;
    summary: string;
    zones: {
      zone: string;
      tone: "rose" | "emerald" | "amber";
      behavior: string;
      screenClue: string;
      verdict: string;
    }[];
    steps: {
      step: string;
      action: string;
      detail: string;
    }[];
    exampleTitle: string;
    exampleNote: string;
    exampleRows: {
      dosePct: string;
      reading50rpm: string;
      physicalState: string;
      decision: string;
    }[];
    rawVsPidifine: {
      title: string;
      body: string;
    }[];
  };
  takeaways: ViscosityDocTakeaway[];
  howToRead: ViscosityDocPageStep[];
}

export const VISCOSITY_DOC_GUIDES: Record<ViscosityDocTabId, ViscosityDocGuide> = {
  akzo: {
    id: "akzo",
    shortLabel: "AkzoNobel (EP · WO11)",
    eyebrow: "EP 2 716 721 A1 · WO 2011/151277 A1 · US 2015/0291821 A1 — AKZO NOBEL COATINGS",
    title: "3-Zone POS Viscosity Architecture (LSV · MSV · HSV) & Open-Nozzle Anti-Stalactite System",
    subtitle:
      "Defines exact target viscosities at rest (0.01 s⁻¹), mixing (Stormer KU), and valve shear (10,000 s⁻¹), plus why PEG + PPG + Clay + Extender keeps open POS nozzles clean without ruining dried paint film.",
    badges: [
      { text: "LSV: 0.65–4.0 Pa·s", tone: "emerald" },
      { text: "MSV: 60–80 KU", tone: "sky" },
      { text: "HSV: 0.02–0.4 Pa·s", tone: "indigo" },
    ],
    pdfs: [
      {
        label: "Open EP 2 716 721 A1 PDF",
        href: "/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf",
        note: "18 pages · Adds PPG co-humectant + HSV split",
      },
      {
        label: "Open WO 2011/151277 A1 PDF",
        href: "/PDFs/Must Read patents/WO2011151277A1.pdf",
        note: "30 pages · Earlier 2011 LSV/MSV/HSV parent filing",
      },
      {
        label: "Open US 2015/0291821 A1 PDF",
        href: "/PDFs/US20150291821A1 (1).pdf",
        note: "US grant equivalent (= WO 2014/053522 A1)",
      },
    ],
    problem:
      "Low-VOC colorants using water + single glycols either dried into hard crusts on open dispenser nozzles or (when using pure PEG 400 in high-throughput stores > 50 L/month) formed a partly dried gelatinous 'stalactite' that deflected drops. Meanwhile, cutting solids or thickeners made pigments settle in canisters and leak from open tips — while organic thickeners like HEC spiked high-shear viscosity (HSV) and wore out dispenser pumps.",
    solution:
      "Formulate a strictly binder-free, shear-thinning colorant pairing non-volatile PEG + PPG liquid (1–26%), anionic/nonionic stabilizing surfactant (2–13%, ≤ 13%), inorganic rheology clay (Attagel/Bentone, 0–8%), and mineral extender (0–20%) — locked into 3 shear windows: LSV 0.65–4.0 Pa·s (650–4,000 mPa·s), Stormer MSV 60–80 KU, and HSV 0.02–0.1 Pa·s (< 40% pigment) or 0.5–0.7 Pa·s (> 40% pigment).",
    keyTerms: [
      {
        term: "LSV (0.01 s⁻¹ Return Curve)",
        fullName: "Low-Shear Viscosity",
        plainMeaning:
          "How thick the colorant becomes when sitting almost completely still inside a canister or hanging at the tip of an open nozzle after pumping stops ('return curve' = measuring thickness as speed slows back down to near-zero 0.01 s⁻¹).",
        whyItMatters:
          "Needs 0.65–4.0 Pa·s (= 650–4,000 mPa·s) so heavy pigments (Red Oxide SG 5.1, Talc SG 2.75) stay suspended without caking and nozzles don't drip.",
      },
      {
        term: "MSV (Stormer KU @ 25 °C)",
        fullName: "Mid-Shear Viscosity",
        plainMeaning:
          "Thickness at medium stirring speed — measured by dipping a flat 2-blade Stormer paddle spinning at 200 rpm into the cup after 1 minute.",
        whyItMatters:
          "Controls whether canister stirrer paddles mix evenly without trapping air AND whether paste feeds into the SANTINT A3-Max piston chamber cleanly (target 60–80 KU, max ≤ 120 KU in cold weather).",
      },
      {
        term: "HSV (10,000 s⁻¹ ISO 2884)",
        fullName: "High-Shear Viscosity",
        plainMeaning:
          "Thickness when squeezed violently fast through a tiny valve gap or dispenser nozzle (like pushing toothpaste or ketchup hard through a narrow cap).",
        whyItMatters:
          "Must drop low (20–100 mPa·s for < 40% pigment; 500–700 mPa·s for > 40% pigment) so micro-shots fire fast without wearing out pump seals. Organic cellulosics like HEC stay thick here (> 800–1,000 mPa·s) and choke valves!",
      },
      {
        term: "Cone & Plate Method (ISO 2884 / TA AR 1500ex)",
        fullName: "High-Shear Lab Rheometer Geometry",
        plainMeaning:
          "A precision lab instrument that sandwiches a single drop of colorant in a microscopic paper-thin gap (50–500 µm) between a flat plate and a shallow cone so it can spin up to 10,000 s⁻¹ without flinging paste out.",
        whyItMatters:
          "Your Anton Paar ViscoQC 300 uses open-cup disc spindles (RH3 / RH4) instead of a cone-and-plate — so it prints '---' for Shear Rate 1/s and cannot reach 10,000 s⁻¹ directly. Use 100 rpm + 3.0–5.0:1 Shear Ratio + 0% HEC as your exact shop proxy (see table below).",
      },
      {
        term: "Gelatinous 'Stalactite' Build-up",
        fullName: "Nozzle-Tip Semi-Dry Crust",
        plainMeaning:
          "Using pure PEG 400 humectant stops hard rock crusts, but in busy shops it forms a soft gummy icicle ('stalactite') hanging off the open nozzle that bends tiny drops sideways into the wrong paint can.",
        whyItMatters:
          "Adding hydrophobic PPG 725 alongside PEG 400 (7:3 to 3:7, or your 16% PEG + 6% PPG master base) jumps Akzo's nozzle cleanliness rating from 0–1/5 (Fail) up to 4–5/5 (Clean).",
      },
      {
        term: "Solids : (Humectant + Stabilizer) & Pendulum Hardness",
        fullName: "Dried Paint Film Hardness Check (75 µm film)",
        plainMeaning:
          "PEG 400, PPG 725, and surfactants NEVER evaporate — they stay inside the dried wall paint forever like soft oil. Pendulum Hardness checks how hard or soft a 75 µm dried tinted paint feels.",
        whyItMatters:
          "Keeping combined Humectant + Surfactant ≤ 24–28 wt% (and Surfactant ≤ 13 wt%) stops finished wall paint from staying sticky, soft, or easily scratched.",
      },
      {
        term: "SMC 10 (RH3) & SMC 20 (RH4) — ViscoQC 300-R Only",
        fullName: "Spindle Multiplier Constant (NOT an Akzo Patent Term)",
        plainMeaning:
          "Calibration factor inside Anton Paar ViscoQC 300-R spindles (RH2 = 4.0, RH3 = 10.0, RH4 = 20.0, RH5 = 40.0) converting Torque % into mPa·s via Vis. mPa·s = Torque % × SMC × 100 ÷ rpm.",
        whyItMatters:
          "Added here only to map Akzo's lab numbers onto your shop ViscoQC 300-R: use RH3 (SMC 10) for thinner organics and RH4 (SMC 20) for thicker 40% Talc / AP Deep Blue / oxides.",
      },
    ],
    viscoqcTranslation: {
      title: "How AkzoNobel's Cone-and-Plate & Stormer Specs Translate to YOUR ViscoQC 300 (RH3 / RH4 + 200 mL Cup)",
      cupAndSpindleNote:
        "Your lab setup: Anton Paar ViscoQC 300-R + RH3 (SMC = 10 · light organics / 25% Base) or RH4 (SMC = 20 · heavy oxides / 40% Base / AP Deep Blue) inside your calibrated 200 mL R&D cup (70 mm liquid depth, 60–73 mm ID, Guard R optional per Manual Table 12). Fill to exact 70 mm so liquid sits cleanly on the spindle shaft groove, tilt disc 45° to avoid bubbles, wait 24 h before final QC, and hold Torque % inside 15–85%.",
      screenPreview: [
        {
          speed: "10 rpm (30 s · Rest / LSV)",
          organicTarget: "1,200–3,500 mPa·s (RH3: 12–35% Tq)",
          oxideTarget: "2,500–4,600 mPa·s (RH4: 12.5–23% Tq · AP Blue: 3,480)",
          meaning: "Anti-settling overnight hold (= Akzo 0.01 s⁻¹ LSV).",
        },
        {
          speed: "30 rpm (Canister Stir)",
          organicTarget: "700–1,800 mPa·s (RH3: 21–54% Tq)",
          oxideTarget: "1,400–2,200 mPa·s (RH4: 21–33% Tq · AP Blue: 1,726)",
          meaning: "Paddle circulation & air-free swirl check.",
        },
        {
          speed: "50 rpm (Mid Flow / MSV)",
          organicTarget: "500–1,300 mPa·s (RH3: 25–65% Tq)",
          oxideTarget: "1,000–1,650 mPa·s (RH4: 25–41% Tq · AP Blue: 1,316)",
          meaning: "Pairs with 60–90 KU Stormer pump intake.",
        },
        {
          speed: "100 rpm (Valve / HSV Proxy)",
          organicTarget: "250–850 mPa·s (RH3: 25–85% Tq)",
          oxideTarget: "500–1,100 mPa·s (RH4: 25–55% Tq · AP Blue: 913.6)",
          meaning: "Must thin 3.0–5.0 : 1 vs. 10 rpm with 0% HEC!",
        },
      ],
      keepInMind: [
        "ViscoQC shows Vis. mPa·s (which is 1:1 with cPs, and 1,000× Pa·s) — Ignore mm²/s when comparing against Akzo/COROB!",
        "Your ViscoQC RH3/RH4 cannot physically spin 10,000 s⁻¹, so verify HSV safely via 100 rpm ≤ 1,100 mPa·s + Shear Ratio (10÷100) ≥ 3.0 : 1 + strictly 0% HEC.",
        "Wait 24 hours after HSD dispersion (+11.6–22.7% WBS build) and check lab temperature (every 5 °C cooler reads ~10–15% higher mPa·s).",
      ],
      rows: [
        {
          patentMetric: "LSV (0.01 s⁻¹ return curve): 650–4,000 mPa·s (0.65–4.0 Pa·s)",
          viscoqcSetup: "ViscoQC 300 @ 10 rpm · 30 s hold (= 5.0 revolutions) after 24 h rest",
          targetInYourCup:
            "Organics / 25% Base (RH3): 1,200–3,500 mPa·s (12–35% Tq) · Heavy Oxides / AP Deep Blue / 40% Base (RH4): 2,000–4,600 mPa·s (10–23% Tq; AP Deep Blue = 3,480 mPa·s @ 17.4% Tq)",
          watchout:
            "< 10% Torque on RH4 (< 2,000 mPa·s @ 10 rpm)? Switch down to RH3 so Tq% doubles (12–35%). Below ~650–1,000 mPa·s @ 10 rpm → settling risk!",
        },
        {
          patentMetric: "MSV (Stormer @ 25 °C): 60–80 KU (Pref. 60–120 KU)",
          viscoqcSetup: "Your Stormer KU Meter @ 25–30 °C (plus ViscoQC 300 @ 30–50 rpm mid-curve)",
          targetInYourCup:
            "Stormer: 60–90 KU (ideal 70–85 KU; cold < 20 °C must stay ≤ 120 KU) · ViscoQC 30–50 rpm: ~500–1,850 mPa·s finished paste (AP Deep Blue = 1,726 → 1,316 mPa·s on RH4)",
          watchout:
            "Never judge viscosity straight off hot HSD mixer — wait 24 h (+11.6% to +22.7% WBS build). Every 5 °C cooler reads ~10–15% thicker!",
        },
        {
          patentMetric: "HSV (10,000 s⁻¹ ISO 2884 Cone & Plate): 20–100 or 500–700 mPa·s",
          viscoqcSetup:
            "ViscoQC 300 @ 100 rpm (RH3 for < 850 mPa·s · RH4 for 500–1,700 mPa·s) + Shear Ratio (10 ÷ 100 rpm) + 0% HEC check",
          targetInYourCup:
            "100 rpm: 250–950 mPa·s finished colorants (AP Deep Blue = 913.6 mPa·s @ 45.7% Tq; 40% Talc 2 µm drum = 1,074 mPa·s @ 53.7% Tq) · Ratio (10 ÷ 100 rpm) = 3.0–5.0 : 1",
          watchout:
            "Because RH3/RH4 cannot spin 10,000 s⁻¹, you MUST keep 0% HEC/cellulosic thickeners: inorganic Bentone WBS drops cleanly all the way to 10,000 s⁻¹ whenever Ratio ≥ 3.0 : 1.",
        },
        {
          patentMetric: "Beaker Geometry & Speed Limits on ViscoQC 300 (Manual §8.1.1 / Table 12)",
          viscoqcSetup: "200 mL cup (70 mm fill · 60–73 mm ID) vs 600 mL standard beaker (83 mm ID)",
          targetInYourCup:
            "Groove mark submerged squarely at 70 mm · ≥ 10 mm floor clearance · Torque 15–85% across 10 → 100 rpm · 24 h 10 rpm recovery check",
          watchout:
            "Never use RH2 in your 200 mL cup without Guard R in a 600 mL beaker! Stick to RH3 & RH4; if 100 rpm torque < 10% on RH3, note thinness or switch to 600 mL + Guard R + RH2.",
        },
      ],
    },
    zeroHecDeepDive: {
      eyebrow: "CRITICAL FORMULATION & VISCOMETER SAFETY RULE · EP 2 716 721 A1 ¶0042 & ¶0044",
      title: "Why HEC (Natrosol / Cellulosic Thickener) Must Stay Strictly 0% in Akzo-Spec & A3-Max Universal Colorants",
      summary:
        "Even though HEC is common in wall paints and in-plant waterborne mixes, AkzoNobel's POS patent explicitly avoids cellulosic thickeners. Worse still, your ViscoQC 300 (RH3 / RH4 up to 100 rpm) cannot see the hidden 10,000 s⁻¹ valve jam caused by HEC — which is why enforcing 0% HEC is mandatory whenever using 100 rpm as your HSV proxy.",
      goodLabel: "✅ Inorganic Clay (Bentone WBS / Attagel 50) — HOW IT WORKS",
      goodPoints: [
        "Tiny rigid platelets stack like a loose 'house of cards' at rest (10 rpm = 1,200–4,600 mPa·s), holding SG 5.1 Red Oxide & Talc up effortlessly.",
        "Under violent valve shear (10,000 s⁻¹), platelets flip flat and slide past each other immediately → HSV drops cleanly to 20–100 mPa·s (< 40% pigment) or 500–700 mPa·s (> 40% pigment).",
        "Works identically in BOTH waterborne latex and solventborne alkyd paints (zero gel clumps).",
        "100% mineral inorganic clay — bacteria and enzymes can NEVER eat or degrade it in hot summer storage.",
      ],
      badLabel: "❌ Organic Cellulosic Polymer (HEC / Natrosol 250 HBR) — WHY IT FAILS",
      badPoints: [
        "Long, tangled polymeric chains stretch and lock together inside tight dispenser orifices → HSV spikes > 0.8–1.0 Pa·s (800–1,000+ mPa·s) at 10,000 s⁻¹!",
        "Looks acceptable at slow ViscoQC 10 rpm, yet makes high-speed pumping sluggish/impossible and causes rapid piston-seal wear (EP ¶0042).",
        "Insoluble in mineral spirits / alkyd paints → precipitates as stringy gel lumps & hazy specks if used universally (EP ¶0044).",
        "Natural sugar-backbone cellulose feeds bacteria/enzymes in warm canisters → sudden > -20% viscosity crash across all speeds!",
      ],
      reasons: [
        {
          title: "1. Hidden 10,000 s⁻¹ Valve Choking & Piston Seal Wear (Why ViscoQC Can't Catch It!)",
          source: "AkzoNobel EP 2 716 721 A1 ¶0042 (p. 5)",
          explanation:
            "Your ViscoQC 300 with RH3/RH4 tops out at 100 rpm (low-to-mid shear), whereas Akzo's ISO 2884 cone-and-plate tests 10,000 s⁻¹ inside the valve exit. Long tangled HEC molecules fail to thin out cleanly at 10,000 s⁻¹ — keeping true high-shear viscosity above 0.8–1.0 Pa·s even when 100 rpm looks passable.",
          shopImpact:
            "Akzo ¶0042 warns literally: 'Too high a HSV will make pumping the colorant impossible and give problems of excessive rates of pump wear.' Inside your SANTINT A3-Max 0.015 ml Hummingbird nozzle, HEC accelerates P1.1 seal wear and chokes tiny micro-shots.",
        },
        {
          title: "2. Breaks Universal Compatibility in Solventborne / Alkyd Basepaints",
          source: "AkzoNobel EP 2 716 721 A1 ¶0044 (p. 5)",
          explanation:
            "Akzo ¶0044 specifies: 'The colorant is preferably free of organic rheology modifiers to ensure compatibility with both aqueous and solventborne basepaints. Examples of organic rheology modifiers include the cellulosics...'",
          shopImpact:
            "HEC cannot dissolve in alkyd enamels or mineral spirits — adding an HEC-thickened colorant into solvent paint creates floating gel strings, poor color acceptance, and rub-out streaks.",
        },
        {
          title: "3. Trapped Micro-Air Bubbles During A3-Max 100% Timed Recirculation",
          source: "SANTINT A3-Max P1.1 Volumetric Spec (a3-e.pdf)",
          explanation:
            "Cellulose thickeners raise the continuous viscosity of the water phase even while moving, holding onto tiny micro-air bubbles whipped in during HSD milling or A3-Max timed recirculation.",
          shopImpact:
            "Because P1.1 doses purely by volume (0.015 ml min shot, no weight scale), compressible micro-air inside the cylinder shrinks shot volume and causes ±5–15% tint drift.",
        },
        {
          title: "4. Tough Plastic-Like Dry Film Skin on Open Dispenser Tips",
          source: "POS Open-Nozzle Anti-Crust Rule",
          explanation:
            "Unlike inorganic mineral clay + Talc 2 µm + liquid PEG/PPG humectant (which never crosslinks or skins), dried HEC forms a tough, stringy cellulosic film wherever air hits the nozzle orifice.",
          shopImpact:
            "Causes tip skinning, angled side-squirting drops, and stubborn crust buildup around the nozzle collar.",
        },
        {
          title: "5. Bacterial / Cellulase Enzyme Attack Over Hot Storage (> -20% Drop)",
          source: "50–60 °C Heat-Aging & Tropical Storage QC",
          explanation:
            "HEC is chemically modified plant cellulose. In warm Indian ambient stores (35–50 °C), trace microbes or cellulase enzymes cleave HEC polymer chains apart permanently.",
          shopImpact:
            "After weeks on the shelf, ViscoQC shows a sudden > -20% viscosity drop across ALL speeds (10 → 100 rpm), followed by hard pigment caking at the bottom of the canister.",
        },
      ],
      ruleFooter:
        "Strict Lab Rule: For ALL Universal / Akzo-Spec / SANTINT A3-Max POS colorants, enforce 0% HEC — build 100% of your resting & shear-thinning structure with Bentone WBS (or Attagel 50) + 2 µm Talc. (In non-universal, waterborne-only emergency mixes like Delta Slide 8 closed drums, never exceed 0.15–0.20% HEC.)",
    },
    takeaways: [
      {
        point: "LSV (0.01 s⁻¹ return curve): 0.65–4.0 Pa·s (= 650–4,000 mPa·s · Allowed 0.3–10.0)",
        reason: "Creates a loose internal clay network at rest so heavy oxides and talc never settle in unstirred canisters.",
        ifIgnored: "Below 0.3–0.65 Pa·s → pigments cake hard & colorant leaks from open nozzles. Above 6–10 Pa·s → high start-up pressure causes bad first drops.",
      },
      {
        point: "MSV (Stormer @ 25 °C): 60–80 KU (Preferred 60–120 KU · Allowed 40–150 KU)",
        reason: "Maintains uniform canister stirring and consistent pump chamber intake at room temperature.",
        ifIgnored: "Below 60 KU → dripping from open tips. Above 120 KU → requires excessive pumping pressure and stalls pumps in winter.",
      },
      {
        point: "HSV Split @ 10,000 s⁻¹ (ISO 2884 Cone & Plate): < 40% pig = 20–100 mPa·s · > 40% pig = 500–700 mPa·s",
        reason: "Ensures colorants thin drastically inside tiny dispenser valves so micro-shots fire fast without wearing piston seals.",
        ifIgnored: "Using cellulosic thickeners (HEC) pushes HSV > 0.8–1.0 Pa·s (800–1,000 mPa·s), making pumping sluggish/impossible and accelerating seal wear.",
      },
      {
        point: "Minimum (Clay + Extender) ≥ 2 wt% whenever Colour Pigment < 51 wt% (¶0050)",
        reason: "Low-solid organic colorants lack particulate body and collapse in viscosity without clay/extender support.",
        ifIgnored: "Colorant runs too watery inside canisters, leaks out of nozzles, and fails dispensing repeatability.",
      },
      {
        point: "Solids : (Humectant + Stabiliser) = 0.8 to 2.75 : 1 & Combined ≤ 24–28 wt%",
        reason: "Balances open-nozzle non-drying with dried paint film pendulum hardness (tested at 75 µm dry film).",
        ifIgnored: "Too low solids or > 24–28% non-volatile liquids leaves final paint permanently soft, tacky, and slow-drying.",
      },
    ],
    howToRead: [
      {
        pages: "EP p. 1 & p. 2 (¶0001–0011)",
        section: "Claim Ratios & Open-Nozzle Problem",
        whatToGrab: "Read exact weight limits (PEG+PPG 1–26%, Surfactant 2–13%, Clay 0–8%, Extender 0–20%) and why open nozzles plug or drip.",
      },
      {
        pages: "EP p. 4–6 (¶0038–0057)",
        section: "Exact LSV / MSV / HSV Specs & Instruments",
        whatToGrab: "Lists TA AR 1500ex (40 mm flat plate, 500 µm gap), Stormer KU (1 min @ 25 °C), and ISO 2884 Cone & Plate @ 10,000 s⁻¹ plus Clay ≥ 2% rule.",
      },
      {
        pages: "EP p. 11 (¶0104–0114)",
        section: "Shop QC Methods (Syringe, Sand Dry & Pendulum)",
        whatToGrab: "Learn how Akzo runs the 6 × 5 mL open-syringe test, 3-hole 100 µm glass Sand Dry test, and 75 µm Pendulum Hardness.",
      },
      {
        pages: "EP p. 12–16 & WO 2011/151277",
        section: "Ex. 1–4 vs. Comp. Ex. A & B (Stormer 67–90 KU)",
        whatToGrab: "Compare Ex. 1 (With PPG: 67 KU, Pass) vs Comp. A (No Humectant: 90 KU, Fail) vs Comp. B (No PPG: 82 KU, stalactite fail). WO2011151277 is the 2011 predecessor without mandatory PPG.",
      },
    ],
  },

  valspar: {
    id: "valspar",
    shortLabel: "Valspar (11655372 · 9040624)",
    eyebrow: "US 11,655,372 B2 (2023) · US 9,040,624 B2 · US 8,822,580 B2 — VALSPAR / SWIMC",
    title: "Low-Viscosity (< 1,000 cPs) Reactive Diluents, Bead Mill Grind Rules & 11-Colorant Array",
    subtitle:
      "Shows why conventional PEG 400 + surfactant crashes latex paint viscosity (-69 cPs), defines < 1,000 cPs concentrates via Brookfield @ 20 rpm & Anton Paar MCR 302, and reveals exact bead-milling temperatures.",
    badges: [
      { text: "Low-Visc: < 1,000 cPs @ 20 rpm", tone: "emerald" },
      { text: "Beads: 0.8–1.25 mm ZrO₂", tone: "indigo" },
      { text: "Sand Trail ≥ 24 h", tone: "amber" },
    ],
    pdfs: [
      {
        label: "Open US 11,655,372 B2 PDF",
        href: "/PDFs/Must Read patents/US11655372.pdf",
        note: "28 pages (2023) · Reactive diluents < 1,000 cPs & Table 5 paint drop",
      },
      {
        label: "Open US 9,040,624 B2 PDF",
        href: "/PDFs/Must Read patents/US9040624.pdf",
        note: "21 pages · Bead mill 100–110 °F, 50 °C aging, KU & ICI drop",
      },
      {
        label: "Open US 8,822,580 B2 PDF",
        href: "/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf",
        note: "11 POS Colorants + 60.5% Talc Extender + Sand Trail",
      },
    ],
    problem:
      "In US 11,655,372 Table 5, adding 5% conventional PEG 400 + alcohol ethoxylate (NOVEL 23E7) to a latex base paint (133.8 cPs) crashed base viscosity by -69.0 cPs (down to 64.8 cPs!). Meanwhile in US 9,040,624 and US 8,822,580, removing volatile glycols caused tip drying, poor alkyd compatibility, and 60–140 KU pump issues.",
    solution:
      "US 11,655,372 replaces non-reactive glycols with low-viscosity (< 1,000 cPs @ 25 °C) crosslinking reactive diluents that crosslink into the paint film (cutting viscosity change to just -4.2 cPs in Table 5!). US 9,040,624 uses high-MW polyamide + phosphate ester + maleic anhydride Na salt milled to Hegman 6 at 100–110 °F (38–43 °C), passing 50 °C 14-day oven stability.",
    keyTerms: [
      {
        term: "Brookfield #2 @ 20 rpm / MCR 302 @ 100 s⁻¹",
        fullName: "Valspar Low-Viscosity Qualification",
        plainMeaning:
          "Measuring neat liquid carriers/diluents or unthickened mill concentrates at moderate 20 rpm stirring speed (25 °C).",
        whyItMatters:
          "Confirms any neat reactive diluent or fluid mill concentrate stays < 1,000 cPs (= < 1,000 mPa·s) so bead mills don't starve or overheat.",
      },
      {
        term: "Minimum Viscosity Demand Point",
        fullName: "Dispersant Titration Curve",
        plainMeaning:
          "Adding DELTA-S 5225 step-by-step while watching viscosity drop until adding more surfactant stops lowering thickness.",
        whyItMatters:
          "Right where viscosity hits bottom is your exact optimal dispersant dose — overdosing beyond this adds cost and hurts paint water resistance.",
      },
      {
        term: "Sand Trail ≥ 24 h (Open Time)",
        fullName: "Nozzle Anti-Crust Drying Test",
        plainMeaning:
          "Leaving tiny colorant trails exposed to air for 24 h (or dropping sand grains onto drying spots) to check whether a solid skin blocks flow.",
        whyItMatters:
          "Valspar passes ≥ 24 h open time by balancing humectant + cutting Talc (0% in heavy oxides, 11–15% in organics).",
      },
    ],
    viscoqcTranslation: {
      title: "Valspar Tests Translated to Your ViscoQC 300 (RH3 / RH4 + 200 mL Cup) & Stormer KU",
      cupAndSpindleNote:
        "Brookfield centipoise (cPs) is 1:1 identical to mPa·s on your ViscoQC 300 screen. Use RH3 (10–100 rpm) for low-viscosity organic concentrates / 25% Base and RH4 for high-solid TiO₂ (115 KU) or Red/Yellow Oxide pastes.",
      screenPreview: [
        {
          speed: "20 rpm (Neat Mill Liquid Spec)",
          organicTarget: "< 1,000 mPa·s (RH3: < 20% Tq · also test 50–100 rpm)",
          oxideTarget: "Pre-extender millbase < 1,500–2,000 mPa·s (RH4: 15–20% Tq)",
          meaning: "Valspar's rule so bead-mill grinds stay thin & cool (< 43 °C).",
        },
        {
          speed: "10 rpm (30 s · Finished Colorant)",
          organicTarget: "1,200–2,800 mPa·s (RH3: 12–28% Tq · Black ~68 KU)",
          oxideTarget: "2,500–4,600 mPa·s (RH4: 12.5–23% Tq · White ~115 KU)",
          meaning: "Finished POS resting body (Table 14 spans 68–134 KU).",
        },
        {
          speed: "50 rpm (Mid Shear)",
          organicTarget: "450–1,100 mPa·s (RH3: 22–55% Tq)",
          oxideTarget: "1,000–1,650 mPa·s (RH4: 25–41% Tq)",
          meaning: "Must recover within ±15% after 50 °C × 14-day oven test.",
        },
        {
          speed: "100 rpm (Pump / Pour Check)",
          organicTarget: "250–750 mPa·s (RH3: 25–75% Tq)",
          oxideTarget: "500–1,100 mPa·s (RH4: 25–55% Tq)",
          meaning: "Confirms Ratio 3.0–5.0 : 1 and no post-aging thickening.",
        },
      ],
      keepInMind: [
        "Valspar proved conventional PEG 400 + surfactant dropped latex paint viscosity by -69 cPs — keep total Humectant + Surfactant ≤ 23.5–28% in finished colorants.",
        "When measuring < 500 mPa·s fluid grinds on RH3, 20 rpm drops below 10% Torque (noisy!) — switch straight up to 50 or 100 rpm on RH3 so Torque sits cleanly inside 15–85%.",
        "Always chill 50 °C × 14-day aged jars back to 25 °C before placing them under ViscoQC 300, and check Delta / Minimum Viscosity Demand during dispersant titration.",
      ],
      rows: [
        {
          patentMetric: "US 11,655,372 Low-Visc Concentrates: < 1,000 cPs @ 20 rpm (25 °C)",
          viscoqcSetup: "ViscoQC 300 @ 20 rpm (RH3: 15–85% Tq = 750–4,250 mPa·s · RH4: 1,500–8,500 mPa·s)",
          targetInYourCup:
            "For fluid intermediates/grinds (< 1,000 mPa·s): RH3 @ 20 rpm reads < 20% Tq; verify also @ 50–100 rpm (RH3 covers 300–1,700 mPa·s @ 50 rpm) so Tq% ≥ 15%.",
          watchout:
            "Neat thin liquids (60–300 cPs) give < 10% Tq on RH3/RH4 @ 20 rpm — spin up to 100 rpm (RH3 15% Tq = 150 mPa·s) or use 600 mL beaker + Guard R + RH2.",
        },
        {
          patentMetric: "US 11,655,372 Table 14 Colorant Array: 68–134 KU + US 9,040,624 50 °C × 14 d",
          viscoqcSetup: "Stormer KU @ 25 °C (plus ViscoQC 10 → 100 rpm Day-1 vs Day-14 after 50 °C oven)",
          targetInYourCup:
            "Carbon Black / thin organics ~65–80 KU (1,000–2,000 mPa·s @ 10 rpm) · TiO₂ / heavy oxides ~80–115 KU (stay ≤ 120 KU cold!)",
          watchout:
            "After 14 days at 50 °C, cool cup back to 25 °C before placing on ViscoQC 300 (every 5 °C warm bias hides ~10–15% true thickness!).",
        },
      ],
    },
    dispersantTitrationDeepDive: {
      eyebrow: "DISPERSANT DEMAND TITRATION (DANIEL FLOW POINT) · US 11,655,372 EX. 1–5 & YOUR VISCOQC 300",
      title: "How to Calculate the Exact DELTA-S 5225 (Surfactant) Loading Any Pigment or Talc Needs — Using Your ViscoQC 300",
      summary:
        "Different powders demand wildly different dispersant doses (for example, 2 µm Talc has 47.20 g/100g Oil Absorption vs. 42.20 g/100g for 5 µm 2050 N — needing +11.8% more wetting!). Instead of guessing %, paint chemists run a 15-minute Dispersant Titration Curve on a ViscoQC 300: add neutralized DELTA-S 5225 step-by-step until paste viscosity hits rock bottom ('Minimum Viscosity Demand Point'). Right at that bottom + a 10–15% milling buffer is your exact required surfactant load.",
      zones: [
        {
          zone: "Zone 1: Under-Dosed (Flocculated / Falsely Thick)",
          tone: "rose",
          behavior:
            "Without enough DELTA-S 5225, bare pigment grains stay uncoated, clump together like wet sand, and trap free water inside the clumps.",
          screenClue:
            "ViscoQC 300 reads artificially HIGH (> 4,000–6,000+ mPa·s). Adding +0.5% DS drops viscosity sharply (-25% to -60% at once!).",
          verdict: "NOT ENOUGH YET — keep adding +0.5% steps!",
        },
        {
          zone: "Zone 2: Minimum Viscosity Demand Point ✅ (THE SWEET SPOT)",
          tone: "emerald",
          behavior:
            "Every pigment surface is 100% coated (deflocculated), releasing all trapped water so particles slide freely past each other.",
          screenClue:
            "ViscoQC 300 @ 50 or 100 rpm hits its lowest mPa·s reading — the next +0.5% DS lowers viscosity by < 5% (curve flattens).",
          verdict: "STOP ADDING! Dose = Minimum Point + 10–15% cushion.",
        },
        {
          zone: "Zone 3: Over-Dosed (Free Excess Surfactant)",
          tone: "amber",
          behavior:
            "Extra unbound DELTA-S floats loose in water, wastes cost, whips foam on HSD blades, and migrates into wall paint.",
          screenClue:
            "Viscosity stops falling or nudges slightly BACK UP, micro-foam appears, and tinted wall paint suffers > 10–15 KU drop!",
          verdict: "TOO HIGH — trim back to Minimum + 10–15% (stay ≤ 13 wt% total).",
        },
      ],
      steps: [
        {
          step: "Step 1 · Pre-Mix Neutralized DELTA-S Working Stock",
          action: "Mix 100 g DELTA-S 5225 + 15 g 25% NaOH (10 : 1.5 ratio, + optional 85 g DM Water for easy pouring).",
          detail:
            "Stir until 100% clear red-transparent (pH 8.0–8.5). Keep track of active DELTA-S wt% (50% stock means adding 2.0 g stock supplies 1.0 g active DELTA-S).",
        },
        {
          step: "Step 2 · Prepare a 200 g Test Slurry (STRICTLY 0% Bentone WBS!)",
          action: "Weigh DM Water (+ PEG/PPG/Defoamer) + your target % dry Pigment or 2 µm Talc in your 200 mL cup.",
          detail:
            "CRITICAL: Leave Bentone WBS at 0% during this test! Bentone WBS deliberately builds clay gel thickness, which hides the pigment's true viscosity drop. Add WBS only AFTER you lock your DELTA-S load.",
        },
        {
          step: "Step 3 · Titrate in +0.5% Active DELTA-S Steps",
          action: "Start low (e.g. 1.0% DS), mix 3–5 min @ 500–800 rpm, pause 1–2 min for bubbles, and read ViscoQC 300 @ 50 or 100 rpm.",
          detail:
            "Use RH3 or RH4 (stay inside 15–85% Torque). Record Vis. mPa·s at ONE fixed speed (50 rpm or 100 rpm) after each +0.5% DS addition (+1.0 g active per 200 g batch).",
        },
        {
          step: "Step 4 · Calculate Your Production Surfactant Load",
          action: "Optimal Formula Dose = Minimum Viscosity Point + 10–15% Bead-Mill Safety Cushion (stay ≤ 13 wt% total).",
          detail:
            "Why the +10–15% cushion? High-speed HSD/bead milling breaks apart fresh particle surfaces that need slightly more wetting. Example: Minimum at 3.5% DS + ~14% cushion = 4.0% DELTA-S 5225 (exact dose in your 40% Talc Master Base!).",
        },
      ],
      exampleTitle: "Illustrative Lab Log — 40% Talc 2 µm Slurry (0% WBS · 200 g Batch · ViscoQC @ 50 rpm)",
      exampleNote:
        "Illustrative reading pattern showing how a real titration curve drops, bottoms out, and flattens (exact numbers vary with Talc/pigment % and water level):",
      exampleRows: [
        {
          dosePct: "1.0% active DS (2.0 g)",
          reading50rpm: "> 4,000 mPa·s (muddy / stiff)",
          physicalState: "Under-dosed & flocculated — water trapped in Talc clumps",
          decision: "Keep adding (+0.5% / +1.0%)",
        },
        {
          dosePct: "2.0% active DS (4.0 g)",
          reading50rpm: "1,850 mPa·s (-54% drop!)",
          physicalState: "Wetting rapidly — trapped water releasing fast",
          decision: "Keep adding (+0.5% steps)",
        },
        {
          dosePct: "3.0% active DS (6.0 g)",
          reading50rpm: "680 mPa·s (-63% drop)",
          physicalState: "Nearly fully coated, smooth shiny flow",
          decision: "Add 1 more +0.5% check",
        },
        {
          dosePct: "3.5% active DS (7.0 g)",
          reading50rpm: "490 mPa·s ← MINIMUM POINT",
          physicalState: "100% deflocculated — every Talc platelet cleanly wetted",
          decision: "✅ SWEET SPOT FOUND!",
        },
        {
          dosePct: "4.0% active DS (8.0 g)",
          reading50rpm: "485 mPa·s (< 1% change)",
          physicalState: "Flat plateau — includes your +10–15% milling buffer",
          decision: "✅ LOCK 4.0% DS (+ Add WBS now)",
        },
        {
          dosePct: "4.5% active DS (9.0 g)",
          reading50rpm: "515 mPa·s (nudges UP +6%)",
          physicalState: "Over-dosed — excess free surfactant + extra foam risk",
          decision: "❌ Do not go here — stop at 3.5–4.0%",
        },
      ],
      rawVsPidifine: [
        {
          title: "1. When Formulating Raw Dry Pigments / 2 µm Talc / TiO₂ / Oxides",
          body: "ALWAYS run this 15-minute titration before bead milling or HSD production whenever switching pigment brand, micron size, or solids %. It prevents both under-wetted hard caking AND wasteful > 13% over-dosing.",
        },
        {
          title: "2. When Using Pre-Milled Pidifine Pastes (P 765, P 709, P 721, etc.)",
          body: "Pidifine pastes already contain factory dispersant (~5–10% inside the paste). Run titration ONLY on your Talc Extender Base (40% or 25% Base) — then for the blended Pidifine + Extender batch, add a small +0.3–0.5% DS trim only if 24 h ViscoQC still shows flocculated spike or Hegman > 10 µm.",
        },
      ],
    },
    takeaways: [
      {
        point: "Fluid Concentrates / Diluents Defined as < 1,000 cPs (US 11,655,372 · Brookfield #2 @ 20 rpm / Anton Paar MCR 302 @ 100 s⁻¹)",
        reason: "Keeps reactive carrier/dispersant fluid enough to mill and pump effortlessly even at low 20 rpm speeds.",
        ifIgnored: "Liquid intermediates > 1,000–3,000 cPs stall mill intake and require heating (like 'cold cream' Scaffold F).",
      },
      {
        point: "Conventional 2.5% PEG 400 + 2.5% Ethoxylate Crashed Base Paint -69.0 cPs (US 11,655,372 Table 5)",
        reason: "Proves why your combined Humectant + Surfactant ceiling (≤ 23.5–28% colorant, ≤ 13% surf) is mandatory when using standard PEG 400.",
        ifIgnored: "Tinting white/deep latex paints causes dramatic post-tint thinning, sagging, and soft tacky films.",
      },
      {
        point: "Grind Media & Mill Cooling Spec (US 9,040,624 P.16): 0.8–1.25 mm ZrO₂ or 2 mm Glass @ 100–110 °F (38–43 °C)",
        reason: "Matches your exact 0.9/1.1 mm MagCe ZrO₂ beads and strict < 40–43 °C chiller rule to hit Hegman 6–7 in 1–2 passes.",
        ifIgnored: "Overheating above 45 °C breaks dispersant adsorption and re-agglomerates pigments.",
      },
      {
        point: "Storage Stability & Array Range (US 9,040,624 P.18 & US 11,655,372 Table 14): 50 °C × 14 days · White 115 KU / Black 68 KU",
        reason: "Confirms high-solid TiO₂ concentrates (55.4% PW6) run thicker (115 KU) while low-solid Blacks (8.95% PBk7) sit right at 68 KU.",
        ifIgnored: "Skipping 14-day 50 °C oven aging hides delayed heat separation or KU drift.",
      },
    ],
    howToRead: [
      {
        pages: "US 11,655,372 (2023) · Ex. 1–5",
        section: "Reactive Diluent Viscosities & Pigment Wetting Curve",
        whatToGrab: "See how Valspar plots viscosity reduction as wetting agent increases until reaching 'minimum viscosity' — the exact dosage point!",
      },
      {
        pages: "US 11,655,372 · Tables 5, 6 & 14",
        section: "Latex/Alkyd Viscosity Drop & 14-Colorant Array KU",
        whatToGrab: "Read Table 5 (-69.0 cPs PEG/Surfactant drop vs -4.2 cPs reactive) and Table 14 (68–134 KU array + > 24 h Sand Trail).",
      },
      {
        pages: "US 9,040,624 · P.12 & P.16–19",
        section: "Universal Colorants, Milling Temp & KU/ICI Tests",
        whatToGrab: "Check P.16 (0.8–1.25 mm ZrO₂ beads, 100–110 °F chiller, Hegman 6) and P.17–18 (Ex. 1–5 formulas + 50 °C 14-day stability).",
      },
      {
        pages: "US 8,822,580 · Tables 4–11",
        section: "Talc Cuts & Blocking/Sand Trail Grades",
        whatToGrab: "See where Valspar cuts Talc (0% on PR101/PY42, 11–15% on organics) to hit ≥ 24 h open time and Blocking 4–7.",
      },
    ],
  },

  sherwin: {
    id: "sherwin",
    shortLabel: "Sherwin-Williams (WO23 · WO16)",
    eyebrow: "WO 2023/250065 A1 · WO 2016/040641 A1 — THE SHERWIN-WILLIAMS COMPANY",
    title: "Stopping Post-Tint Paint Viscosity Crash (< 10 KU Drop), 60 °C Stability & COROB MODULA HF Limits",
    subtitle:
      "Explains why small dual-surfactant packages ruin HEUR-thickened base paints, sets the strict < 10 KU paint-drop standard, 60 °C < 5 KU shelf-drift rule, and cites COROB MODULA HF (< 0.3 cm³) dispenser precision.",
    badges: [
      { text: "Paint Drop: < 10 KU (max < 15–20)", tone: "emerald" },
      { text: "60 °C / 6 wk Drift: < 5 KU", tone: "amber" },
      { text: "MODULA HF: < 0.3 cm³", tone: "sky" },
    ],
    pdfs: [
      {
        label: "Open WO 2023/250065 A1 PDF",
        href: "/PDFs/Must Read patents/WO2023250065A1.pdf",
        note: "46 pages · Polymeric polyether dispersants stopping NovoColor II KU drop",
      },
      {
        label: "Open WO 2016/040641 A1 PDF",
        href: "/PDFs/Must Read patents/WO2016040641A1.pdf",
        note: "31 pages · 60 °C aging (< 5 KU), freeze-thaw (< 10 KU) & COROB MODULA HF",
      },
    ],
    problem:
      "Prior universal colorants (including commercial NovoColor™ II) used low-molecular-weight (< 1,000 g/mol) hydrophobic + hydrophilic surfactant pairs. When added to modern latex base paints thickened with HEUR associative thickeners, those small mobile surfactants out-competed the HEUR thickener micelles — crashing finished paint viscosity by > 10–25 KU and ruining block/tack resistance!",
    solution:
      "WO 2023/250065 replaces low-MW dual surfactants (< 1,000 Da) with higher-MW modified polyether dispersants bearing pigment-affinic groups (e.g. DISPERBYK-182/184) that anchor tightly onto the pigment instead of stripping paint thickeners — cutting paint KU drop by > 50% (staying < 10 KU across 12 colors). WO 2016/040641 pairs lecithin + Tamol 731 + Tergitol 15-S-5 and locks 60 °C shelf drift < 5 KU.",
    keyTerms: [
      {
        term: "HEUR Associative Thickener & Post-Tint KU Drop",
        fullName: "Hydrophobically Modified Ethoxylated Urethane",
        plainMeaning:
          "Modern wall paint thickeners form little oil-loving bridges between latex paint droplets. Cheap small surfactants (< 1,000 Da) from colorant break those bridges apart, suddenly thinning the wall paint when tinted.",
        whyItMatters:
          "Sherwin requires final paint drop < 10 KU at full deep-tone load (8–12 oz/gal). Keeping your Surfactant ≤ 13% and using polymeric DELTA-S 5225 protects paint body!",
      },
      {
        term: "60 °C (140 °F) Shelf Drift & Freeze-Thaw",
        fullName: "Accelerated Stability & Cold Shock",
        plainMeaning:
          "Storing sealed colorant jars in a 60 °C oven for 6 weeks simulates months of hot warehouse storage; Freeze-Thaw freezes solid overnight and thaws 3 times.",
        whyItMatters:
          "Hot drift must stay < 5 KU and freeze-thaw drift < 10 KU so shop canisters never gel solid or separate.",
      },
    ],
    viscoqcTranslation: {
      title: "Running Sherwin's Stability & Tint-Drop Checks on Your Stormer KU + ViscoQC 300",
      cupAndSpindleNote:
        "Measure colorant stability in your 200 mL R&D cup (70 mm fill, RH3/RH4 @ 10 → 100 rpm) AND measure base paint before/after tinting in a standard paint pint on Stormer KU.",
      screenPreview: [
        {
          speed: "10 rpm (Day-1 vs. 60 °C / 6 wk)",
          organicTarget: "1,200–3,500 mPa·s (RH3: 12–35% Tq · Drift ≤ ±15%)",
          oxideTarget: "2,500–4,600 mPa·s (RH4: 12.5–23% Tq · Drift ≤ ±15%)",
          meaning: "No bottom hard cake or gel freeze after hot aging or 3× freeze-thaw.",
        },
        {
          speed: "30 → 50 rpm (Mid Curve Drift)",
          organicTarget: "500–1,600 mPa·s (RH3: 20–65% Tq · ≤ ±5 KU Stormer)",
          oxideTarget: "1,000–2,200 mPa·s (RH4: 25–41% Tq · ≤ ±5 KU Stormer)",
          meaning: "Matches Sherwin's < 5 KU 60 °C aging & < 10 KU freeze-thaw cap.",
        },
        {
          speed: "100 rpm (MODULA HF Pump Check)",
          organicTarget: "250–850 mPa·s (RH3: 25–85% Tq)",
          oxideTarget: "500–1,050 mPa·s (RH4: 25–52% Tq)",
          meaning: "Supports micro-shots down to < 0.3 cm³ without cavitation.",
        },
        {
          speed: "In-Paint Check (8–12 oz/gal)",
          organicTarget: "Stormer Paint Drop < 10 KU (RH4 paint 10 rpm stays stable)",
          oxideTarget: "Stormer Paint Drop < 10 KU (Zero HEUR thickener collapse)",
          meaning: "Checks whether excess surfactant thinned your wall paint!",
        },
      ],
      keepInMind: [
        "Even if your colorant passes 75 KU & 3,000 mPa·s inside its 200 mL cup, dosing 10% into white/deep latex paint can still crash the paint by 15–25 KU if free low-MW surfactant is too high.",
        "Always check BOTH: (1) Colorant mPa·s drift in your 200 mL cup after 50–60 °C aging (keep within ±15% of 24 h baseline), AND (2) Base paint KU drop before vs. after tinting (< 10 KU).",
        "Cool aged jars cleanly to 25 °C and fill squarely to the 70 mm groove mark before running Day-7 / Day-42 comparisons.",
      ],
      rows: [
        {
          patentMetric: "60 °C × 6 wk Aging (< 5 KU drift) & 3× Freeze-Thaw (< 10 KU drift)",
          viscoqcSetup: "Measure Day-1 (24 h) @ 25 °C → age sealed jar @ 50–60 °C → cool to 25 °C → ViscoQC 10 → 100 rpm + Stormer KU",
          targetInYourCup:
            "Stormer drift ≤ ±5 KU · ViscoQC 10 rpm & 100 rpm stay within ±15% of Day-1 (24 h) curve with zero hard bottom bed.",
          watchout:
            "Never stir aggressively or measure hot straight out of the 60 °C oven — cool to 25 °C first, check top vs. bottom consistency gently, then scan.",
        },
        {
          patentMetric: "Post-Tint Paint KU Drop (< 10 KU after 8–12 oz/gal tinting)",
          viscoqcSetup: "Stormer KU on untinted white/deep latex paint vs. tinted paint + optional ViscoQC 10 rpm check",
          targetInYourCup:
            "White/deep paint Stormer drop < 10 KU (ideal < 5 KU) after 10 min shaker mixing.",
          watchout:
            "If paint loses > 10–15 KU, you over-dosed free surfactant or water (> 13% surf / > 28% humectant+surf).",
        },
      ],
    },
    takeaways: [
      {
        point: "Post-Tint Paint Viscosity Drop Rule (¶0049 / ¶0088 / ¶043): < 10 KU Preferred (Max < 15–20 KU)",
        reason: "Tested by tinting base paints at max volume (8–12 oz/gal) and measuring ASTM D562 Stormer KU before vs. after shaking.",
        ifIgnored: "Final tinted wall paint becomes watery, loses sag resistance and hiding coverage, and feels cheap in the can.",
      },
      {
        point: "Free Low-MW Surfactant Trap (WO 2023/250065 ¶0008, ¶0071)",
        reason: "Unbound small surfactants (< 1,000 Da) migrate into base paint and strip HEUR associative thickener bridges.",
        ifIgnored: "Even if the colorant itself reads 75 KU in its canister, adding 10% to base paint drops the paint from 95 KU down to < 75 KU!",
      },
      {
        point: "Accelerated Shelf & Freeze Stability (WO 2016/040641 ¶068–071): 60 °C (140 °F) × 6 wks < 5 KU · 3× Freeze-Thaw < 10 KU",
        reason: "Verifies that polymer/clay gel structure won't thicken into un-pumpable mud in summer warehouses or winter frost.",
        ifIgnored: "Colorant drifts out of dispenser range during shipping and causes mistints.",
      },
      {
        point: "Dispenser Micro-Dosing Target (¶044 / ¶074): COROB MODULA HF 1/192 fl oz (0.153 cm³) / < 0.3 cm³",
        reason: "High-strength stable rheology lets modern valves meter ultra-small fractional shots accurately.",
        ifIgnored: "Requires manual shade correction and wastes base paint on mistints.",
      },
    ],
    howToRead: [
      {
        pages: "WO2023/250065 · ¶0006–0009 & ¶0064",
        section: "Why Small Surfactants Crash HEUR Paints",
        whatToGrab: "Best 1-page explanation in paint literature of how < 1,000 Da surfactants steal HEUR sites — and how polymeric dispersants fix it.",
      },
      {
        pages: "WO2023/250065 · ¶0046–0050",
        section: "Shop Test Protocols (Rub-Up ΔE & Viscosity Drop)",
        whatToGrab: "Read exact 1-min vs 15-min shaker rub-up ΔE (< 1.0) and ASTM D562 KU drop test recipe.",
      },
      {
        pages: "WO2023/250065 · Examples 2–10",
        section: "NovoColor II Benchmark vs. Inventive Drop Counts",
        whatToGrab: "See how SW tracks '[drops 5–10 KU, drops > 10 KU]' across all 12 universal hues.",
      },
      {
        pages: "WO2016/040641 · ¶041–044 & ¶068–074",
        section: "COROB MODULA HF Spec + 60 °C / Freeze-Thaw Caps",
        whatToGrab: "Grab exact 140 °F (60 °C) < 5 KU drift and 3-cycle freeze-thaw < 10 KU pass criteria.",
      },
    ],
  },

  rohm: {
    id: "rohm",
    shortLabel: "Rohm & Haas + Lorama",
    eyebrow: "US 7,125,919 B2 (ROHM & HAAS) · US 9,080,030 B2 / WO 2012/034208 A1 (LORAMA)",
    title: "Brookfield 6 rpm + Stormer KU Paint Stability & ±2% Post-Tint Consistency",
    subtitle:
      "Shows Rohm & Haas measuring LSV (Brookfield 6 rpm in mPa·s) + MSV (Stormer KU) to cut a -27 KU paint crash nearly in half, alongside Lorama's Intermediate 23A keeping post-tint viscosity within ±2.0%.",
    badges: [
      { text: "US 7,125,919: -15 vs -27 KU", tone: "indigo" },
      { text: "Brookfield 6 rpm = mPa·s", tone: "sky" },
      { text: "Lorama: ±2.0% Paint Visc.", tone: "emerald" },
    ],
    pdfs: [
      {
        label: "Open US 7,125,919 B2 PDF",
        href: "/PDFs/Must Read patents/US7125919.pdf",
        note: "11 pages (Rohm & Haas) · HEUR thickener + cyclodextrin shield",
      },
      {
        label: "Open US 9,080,030 B2 (Lorama) PDF",
        href: "/PDFs/low zero voc machine colorants patent.pdf",
        note: "Intermediate 23A universal resin keeping ±2% paint viscosity",
      },
    ],
    problem:
      "In US 7,125,919 (Table 4.3 & Ex. 13C–17), dosing 12 oz/gal (93.7 ml/L) of surfactant-rich colorant into a HEUR-thickened paint or textured EIFS coating dropped Stormer viscosity by -27 KU (from 114 KU down to 86 KU), causing poor trowel release and severe sag!",
    solution:
      "Rohm & Haas added an associative thickener (Acrysol RM-8 / RM-825) shielded inside methyl-β-cyclodextrin directly into the colorant (cutting the crash from -27 KU to -15 KU and holding trowel viscosity at 120 KU). Separately, Lorama (US 9,080,030) added polysaccharide-modified alkyd Intermediate 23A to maintain post-tint viscosity within ±2.0% across both latex and alkyd paints.",
    keyTerms: [
      {
        term: "ASTM D2196 (Brookfield 6 rpm) = mPa·s",
        fullName: "Low-RPM Rotational Hold Test",
        plainMeaning:
          "Measuring thick rest resistance using a slow 6 rpm disc spindle — identical in concept to your ViscoQC 300 10 rpm low-shear test (1 cPs = 1 mPa·s).",
        whyItMatters:
          "Reveals paint sag and pigment settling even when a 200 rpm Stormer KU test looks normal.",
      },
      {
        term: "Cyclodextrin Shielding (1:1 Mole Ratio)",
        fullName: "Caged Associative Thickener Trick",
        plainMeaning:
          "Wrapping oily Acrysol RM-8 thickener tips inside sugar-ring cyclodextrin cages inside the colorant so the colorant stays thin in canisters, then unlocking inside paint.",
        whyItMatters:
          "Explains why you should never dump raw Acrysol/HEUR straight into waterborne POS pastes without balancing surfactant shock.",
      },
    ],
    viscoqcTranslation: {
      title: "Rohm & Haas 6 rpm & Lorama ±2% Checks on Your ViscoQC 300 (RH3 / RH4)",
      cupAndSpindleNote:
        "ViscoQC 300-R uses the exact same rotational disc principle as ASTM D2196 Brookfield; remember Manual p. 30 requires ≥ 20 s hold above 5 rpm (your 30 s hold at 10 rpm = 5 full revolutions!).",
      screenPreview: [
        {
          speed: "6 rpm / 10 rpm (ASTM D2196 LSV)",
          organicTarget: "1,200–3,500 mPa·s (RH3 @ 10 rpm: 12–35% Tq)",
          oxideTarget: "2,500–4,600 mPa·s (RH4 @ 10 rpm: 12.5–23% Tq)",
          meaning: "Replaces Brookfield 6 rpm check cleanly (= mPa·s exact!).",
        },
        {
          speed: "30 → 50 rpm (Mid Shear)",
          organicTarget: "500–1,600 mPa·s (RH3: 20–65% Tq)",
          oxideTarget: "1,000–2,200 mPa·s (RH4: 25–41% Tq)",
          meaning: "Monitors whether paste thins evenly without lumps.",
        },
        {
          speed: "100 rpm (Pumpability)",
          organicTarget: "250–850 mPa·s (RH3: 25–85% Tq)",
          oxideTarget: "500–1,100 mPa·s (RH4: 25–55% Tq)",
          meaning: "Proves associative thickener didn't over-thicken paste.",
        },
        {
          speed: "Tinted Base Paint (12 oz/gal)",
          organicTarget: "Lorama Target: ±2.0% Visc. (Stormer drop < 10 KU)",
          oxideTarget: "Rohm Target: Hold ≥ 100–120 KU (stop sag @ 86 KU!)",
          meaning: "Test base paint on Stormer KU + ViscoQC 10 rpm before & after tint.",
        },
      ],
      keepInMind: [
        "Rohm & Haas proved Brookfield centipoise = mPa·s ('mPas') — no conversion factor needed on your ViscoQC 300!",
        "Manual p. 30 warns: if testing at ≤ 5 rpm, wait ≥ 60 s per reading; running 10 rpm with a 30 s hold hits 5 full revolutions twice as fast with less noise.",
        "Never dump raw HEUR thickeners (like Acrysol RM-8) straight into colorants — rely on Bentone WBS + Talc 2 µm so colorants stay pumpable AND protect final paint sag.",
      ],
      rows: [
        {
          patentMetric: "ASTM D2196 (6 rpm in mPa·s)",
          viscoqcSetup: "ViscoQC 300 @ 6 rpm (wait ≥ 20 s / 1 rev) or standard 10 rpm (30 s = 5 rev) in 200 mL cup",
          targetInYourCup:
            "Keep RH3 (10 rpm 1,200–3,500 mPa·s) or RH4 (10 rpm 2,000–4,600 mPa·s) inside 15–85% Tq.",
          watchout:
            "Note Manual p. 30: at ≤ 5 rpm wait ≥ 60 s before reading! Using 10 rpm with 30 s hold is faster and cleaner for daily QC.",
        },
        {
          patentMetric: "12 oz/gal Post-Tint Drop (-15 KU vs -27 KU · ±2% Lorama)",
          viscoqcSetup: "Stormer KU + ViscoQC 10 rpm on tinted base paint (10% colorant load)",
          targetInYourCup:
            "Keep tinted base paint within ±2–5 KU (max < 10 KU drop) so paint doesn't sag below 90 KU.",
          watchout:
            "Heavy deep-tone doses (8–12 oz/gal) expose excess surfactant instantly.",
        },
      ],
    },
    takeaways: [
      {
        point: "Direct ASTM D2196 Brookfield (6 rpm) = mPa·s + ASTM D562 Stormer KU (US 7,125,919 P.4)",
        reason: "Explicitly equates Brookfield centipoise directly to millipascal-seconds ('mPas') for low-shear resting body.",
        ifIgnored: "Checking only Stormer KU without low-rpm rotational viscosity misses sag failure in thick architectural coatings.",
      },
      {
        point: "Worst-Case Tint Load Test @ 12 oz/gal (93.7 ml/L or 20.5 g / 100 g base paint · P.8–9)",
        reason: "Deep-tone architectural bases take up to 10–12 oz/gal colorant — where surfactant shock hits hardest.",
        ifIgnored: "Pastel 1 oz/gal shades pass QC while deep-tone shop tints sag off walls at 86 KU.",
      },
      {
        point: "Cyclodextrin Complexation Insight (P.5, 1:1 to 1.1:1 mole ratio)",
        reason: "Captures free hydrophobe tails inside a ring molecule inside the colorant so the colorant itself stays pumpable until mixed into paint.",
        ifIgnored: "Putting naked HEUR thickener straight into colorant spikes viscosity before dispensing.",
      },
      {
        point: "Lorama ±2.0% Post-Tint Consistency Target (US 9,080,030 Figs. 1–2, Ex. 3.3)",
        reason: "Shows commercial target for universal tints in both waterborne acrylic and solventborne alkyd bases.",
        ifIgnored: "Excess free water/glycol or anionic surfactant triggers severe thinning in one paint system.",
      },
    ],
    howToRead: [
      {
        pages: "US 7,125,919 · P.2–4",
        section: "Background Problem & ASTM Viscosity Test Setup",
        whatToGrab: "Read how associative thickeners get stripped by colorant surfactants and exact ASTM D2196 (6 rpm) & D562 (KU) specs.",
      },
      {
        pages: "US 7,125,919 · P.8–10",
        section: "Tables 3.1, 4.2, 4.3 & Examples 13C–17",
        whatToGrab: "Compare Table 4.3 (-15 KU vs -27 KU) and Ex. 13C–17 (114 KU control vs 86 KU 'significant sag' vs 120 KU 'slight sag').",
      },
      {
        pages: "US 9,080,030 (Lorama)",
        section: "Intermediate 23A & Post-Tint Charts",
        whatToGrab: "Review how Lorama balances zero-VOC universal compatibility while keeping viscosity deviation within ±2%.",
      },
    ],
  },

  glidden: {
    id: "glidden",
    shortLabel: "Glidden (US 5,340,394)",
    eyebrow: "US 5,340,394 — THE GLIDDEN COMPANY (Saved as pos pigment -2-patent (1).pdf)",
    title: "True 300 s⁻¹ Dispenser Nozzle Shear Rate, 15-Min Thixotropic Recovery & ±3% Micro-Shot Accuracy",
    subtitle:
      "The classic dispenser engineering patent calculating the exact shear rate inside a 3 mm POS tinting nozzle (300 s⁻¹), defining low-vs-high shear stress recovery (Carri-Med), and proving ±3.0% micro-shot accuracy.",
    badges: [
      { text: "Fillers/Talc: ≤ 5 µm", tone: "emerald" },
      { text: "TiO₂: 0.2–0.4 µm (< 1 µm)", tone: "sky" },
      { text: "Nozzle: 300 s⁻¹ · 15-min Recov.", tone: "indigo" },
      { text: "Dose Accuracy: ±3.0%", tone: "amber" },
    ],
    pdfs: [
      {
        label: "Open US 5,340,394 (Glidden) PDF",
        href: "/PDFs/pos pigment -2-patent (1).pdf#page=6",
        note: "Saved in public/PDFs/ · Opens P. 6 (Col. 7–8: PSD, PVC & 15-min Carri-Med)",
      },
    ],
    problem:
      "Conventional in-plant pigment dispersions (using ethylene glycol + APEO nonylphenol ethoxylates or oversized fillers > 5 µm) failed in point-of-sale tri-valve piston dispensers because they stayed too stiff under valve actuation, splashed during Cowles/sand milling, lagged in 15-minute thixotropic recovery after dispensing, or drifted > ±3% across repeated tiny 4/64 fl oz (~1.85 ml) shop shots.",
    solution:
      "Formulated NPE-free Zero-VOC concentrates using C8–C16 alkyl polyglycoside surfactants (HLB 10–14, 2.5–7% on pigment), locked white opacifiers (RI > 1.8 rutile TiO₂) to 0.2–0.4 µm (< 1 µm, 30–60% solids) and fillers/Talc strictly to ≤ 5 µm (5–50% solids, 20–45% PVC, 10–30% water), verified 300 s⁻¹ flow + 15-minute Carri-Med recovery (5,000 vs. 35k–100k dyne-cm), and held 3×/day micro-shots within ±3.0% weight.",
    keyTerms: [
      {
        term: "Opacifying TiO₂ (< 1 µm: 0.2–0.4 µm)",
        fullName: "High Refractive Index (> 1.8) Rule · Col. 7",
        plainMeaning:
          "Rutile/anatase TiO₂ hides surfaces because its refractive index is > 1.8; Glidden requires a weight-average particle size of 0.2–0.4 µm (< 1 µm) at 30–60% dry solids.",
        whyItMatters:
          "Oversized or agglomerated TiO₂ loses hiding strength and settles rapidly in machine canisters.",
      },
      {
        term: "Fillers / Extenders Strictly ≤ 5 µm (vs. ≤ 15 µm in Paint)",
        fullName: "Non-Opacifying Inert Particle Cap · Col. 7",
        plainMeaning:
          "Inert low-RI fillers (Talc, Kaolin, Silica, Mica, Barytes, CaCO₃ at 5–50% dry solids) can be up to 15 µm in wall paint, but MUST NOT be larger than 5 µm in concentrated machine colorants!",
        whyItMatters:
          "Directly validates why we choose 2 µm Talc (D50 2.85 µm, D97 9.63 µm) over coarse 5 µm 2050 N (D50 6.25 µm, D97 22.1 µm) for zero valve abrasion & smooth Hegman ≥ 7.",
      },
      {
        term: "PVC (20–45%) · Water (10–30%) · APG (HLB 10–14)",
        fullName: "Zero-VOC Formula Window · Col. 5–7",
        plainMeaning:
          "Pigment Volume Content sits cleanly at 20–45% (up to 70% max), total water at 10–30 wt%, and NPE-free C8–C16 alkyl polyglycoside surfactant (HLB 10–14) at 2.5–7% on pigment.",
        whyItMatters:
          "Gives a shear-thinning paste safe for Cowles dissolvers / vertical sand mills (no splashing, high rest body).",
      },
      {
        term: "300 s⁻¹ Nozzle Shear Rate (3 mm Orifice)",
        fullName: "Real Dispenser Orifice Shear · Col. 7–8",
        plainMeaning:
          "How fast liquid layers rub past each other specifically inside a 3 mm tinting dispenser nozzle tip during a real dispense stroke.",
        whyItMatters:
          "Shows that your pump doesn't just need low viscosity at slow stirring — it must stay fluid at high piston speeds too.",
      },
      {
        term: "15-Minute Thixotropic Recovery",
        fullName: "Post-Dispense Rebuild Speed · Col. 8 (PDF P. 6)",
        plainMeaning:
          "After the pump pushes and breaks the paste gel thin, how quickly it snaps back to a thick rest state once the valve closes.",
        whyItMatters:
          "If recovery takes hours instead of ≤ 15 min, colorant drips off the nozzle tip right after dispensing busy orders!",
      },
      {
        term: "Carri-Med Stress Sweep (dyne/cm²)",
        fullName: "Controlled-Stress Rheometer",
        plainMeaning:
          "Applies increasing pushing force (stress = dyne/cm²; note 10 dyne/cm² = 1 N/m² = 1 Pa) rather than fixed rpm.",
        whyItMatters:
          "Demonstrates Yield Stress: resting paste resists 5,000 dyne-cm (298 dyne/cm²) gentle gravity/creep, then flows freely up to 35,000–100,000 dyne-cm.",
      },
    ],
    viscoqcTranslation: {
      title: "How to Mimic Glidden's Recovery & Shot Tests Using Your ViscoQC 300 + SANTINT A3-Max",
      cupAndSpindleNote:
        "Even though ViscoQC 300 open-cup RH3/RH4 doesn't print Stress N/m² ('---'), you can test thixotropic recovery cleanly with a 2-step Time/Speed Scan in your 200 mL cup!",
      screenPreview: [
        {
          speed: "Up-Curve: 10 → 100 rpm",
          organicTarget: "1,200–3,500 → 250–850 mPa·s (RH3: 12–85% Tq)",
          oxideTarget: "2,500–4,600 → 500–1,100 mPa·s (RH4: 12.5–55% Tq)",
          meaning: "Simulates nozzle opening up to 300 s⁻¹ pump flow.",
        },
        {
          speed: "Down-Curve: 100 → 10 rpm (Instant)",
          organicTarget: "10 rpm returns ≥ 70–85% of Up-Curve 10 rpm",
          oxideTarget: "10 rpm returns ≥ 70–85% of Up-Curve 10 rpm",
          meaning: "Checks Hysteresis Loop — too low = slow recovery & tip drip!",
        },
        {
          speed: "15-Min Rest Recovery (10 rpm)",
          organicTarget: "1,100–3,300 mPa·s (RH3: ~Day-1 rest hold)",
          oxideTarget: "2,200–4,400 mPa·s (RH4: ~Day-1 rest hold)",
          meaning: "Proves Glidden's 15-min rest recovery so nozzles stop dripping.",
        },
        {
          speed: "A3-Max Shot Weight Check",
          organicTarget: "10 × 1 ml shots within ±3.0% weight (SG ~1.15–1.35)",
          oxideTarget: "10 × 1 ml shots within ±3.0% weight (SG ~1.65–2.10)",
          meaning: "Real dispenser confirmation matching ±3.0% 4/64 oz test.",
        },
      ],
      keepInMind: [
        "Open-cup RH3/RH4 shows '---' for Rate 1/s and Stress N/m² — don't panic, that is normal for open beakers! Run the 10 → 100 → 10 rpm loop instead.",
        "Wait 15 minutes untouched after the 100 rpm spin, then re-read 10 rpm: Bentone WBS should snap back toward your Day-1 resting mPa·s quickly.",
        "If 100 rpm rises instead of falls (dilatant), paste will lock Glidden's 3 mm nozzle AND your SANTINT A3-Max piston!",
      ],
      rows: [
        {
          patentMetric: "300 s⁻¹ Flow + Carri-Med High-vs-Low Stress",
          viscoqcSetup: "ViscoQC 300 Up-Curve 10 → 100 rpm + Down-Curve 100 → 10 rpm",
          targetInYourCup:
            "Smooth drop 10 → 100 rpm (Ratio 3.0–5.0:1; 100 rpm ≤ 1,000 mPa·s). Down-curve 10 rpm returns ≥ 70–85% of Up-curve 10 rpm.",
          watchout:
            "If 100 rpm climbs instead of drops = dilatant valve lock; if down-curve drops > 50% and stays watery = slow recovery / drip risk.",
        },
        {
          patentMetric: "15-Minute Recovery & ±3.0% Micro-Shot Weight Check",
          viscoqcSetup: "After 100 rpm spin, let cup sit 15 min untouched → re-measure 10 rpm (RH3/RH4) + weigh 10 shots on A3-Max",
          targetInYourCup:
            "After 15 min, 10 rpm recovers near Day-1 rest hold; 10 × 1 ml A3-Max shots on scale stay within ±3.0% of target SG weight.",
          watchout:
            "Shot weights jumping randomly > ±3% usually means trapped micro-bubbles from excessive stirring or cold paste > 120 KU.",
        },
      ],
    },
    takeaways: [
      {
        point: "Opacifying Pigments (Rutile TiO₂ · RI > 1.8): 0.2–0.4 µm (< 1 µm) @ 30–60% Solids (Col. 7 / PDF P. 6)",
        reason: "Sub-micron 0.2–0.4 µm TiO₂ maximizes hiding power without rapid canister sedimentation.",
        ifIgnored: "Coarse > 1 µm TiO₂ agglomerates sink fast and lose white tint strength.",
      },
      {
        point: "Fillers / Extenders (Talc, Kaolin, Silica, Barytes): STRICTLY ≤ 5 µm for Colorants (Col. 7 / PDF P. 6)",
        reason: "Wall paint allows up to 15 µm fillers, but concentrated POS colorants need ≤ 5 µm (5–50% dry solids) to pass tiny dispenser valves — proving why 2 µm Talc beats 5 µm 2050 N!",
        ifIgnored: "Fillers > 5 µm (like 5 µm 2050 N w/ D97 = 22.1 µm) score lower Hegman, wear piston seals, and scratch glossy paint.",
      },
      {
        point: "PVC 20–45% (up to 70%) · Total Water 10–30 wt% · APG Surfactant 2.5–7% BOP, HLB 10–14 (Col. 5–7)",
        reason: "Keeps paste shear-thinning so Cowles/sand mills run splash-free yet hold high rest body.",
        ifIgnored: "Wrong PVC or low surfactant causes splashing, flocculation, or APEO/VOC non-compliance.",
      },
      {
        point: "Real POS Nozzle Shear Rate = 300 s⁻¹ (Col. 7–8 / PDF P. 6 · Tri-Valve Piston + 3 mm Orifice)",
        reason: "Bridges the gap between static cup rest (0.01 s⁻¹) and extreme lab cone-and-plate (10,000 s⁻¹), showing what the pump actually feels.",
        ifIgnored: "Testing only single-point 10 rpm or 20 rpm misses shear-thickening jams inside the 3 mm nozzle.",
      },
      {
        point: "15-Minute Thixotropic Recovery Test (Col. 8 / PDF P. 6 · Carri-Med 25 °C: 5,000 vs 35,000–100,000 dyne-cm)",
        reason: "Ensures paste thins during the stroke and recovers full anti-drip/anti-settling gel within 15 minutes back in the canister.",
        ifIgnored: "Slow recovery causes trailing tip drips after busy tinting runs.",
      },
      {
        point: "Repeatability Benchmark: ±3.0% Weight Accuracy on 4/64 fl oz (~1.85 ml) Shots (Col. 8 / PDF P. 6)",
        reason: "Sets the golden lab balance check you can run right on your SANTINT A3-Max (dispense 10 micro-shots onto an analytical scale!).",
        ifIgnored: "Air bubbles or thick intake resistance create silent ±5–15% shade drift across retail paint cans.",
      },
    ],
    howToRead: [
      {
        pages: "PDF Page 5 (Col. 5–6)",
        section: "APG Nonionic Surfactant (C8–C16 · HLB 10–14 · 2.5–7% BOP)",
        whatToGrab: "Read how NPE-free C8–C16 alkyl polyglycoside surfactants work at 2.5–7% based on dry pigment weight.",
      },
      {
        pages: "PDF Page 6 (Col. 7 Top)",
        section: "0.2–0.4 µm TiO₂ (< 1 µm), ≤ 5 µm Filler Cap, PVC (20–45%) & Water (10–30%)",
        whatToGrab: "Exact particle-size limits separating wall paint fillers (≤ 15 µm) from POS colorant fillers (≤ 5 µm) + Cowles/sand mill shear-thinning note.",
      },
      {
        pages: "PDF Page 6 (Col. 7–8)",
        section: "3 mm Nozzle (300 s⁻¹), 15-Min Carri-Med Recovery & ±3.0% Shots",
        whatToGrab: "Grab the exact 300 s⁻¹ orifice math, '15 minutes' Carri-Med equilibration rest recovery, and ±3.0% 4/64 oz accuracy standard.",
      },
    ],
  },

  corob: {
    id: "corob",
    shortLabel: "COROB (8 Machine PDFs)",
    eyebrow: "COROB N15J · N15B · T300 · T500 · MODULA V/VG — ALL 8 ENGLISH BROCHURES & TDSs",
    title: "Official COROB Production & Retail Dispenser Caps (2,000 / 6,000 cPs) & Pump Technologies",
    subtitle:
      "Every rheology constraint printed across COROB's Novaflow diaphragm systems, Turntable NoPurge Pistons (Dynamic Speed Control), and MODULA BPG/Gear hybrid lines.",
    badges: [
      { text: "N15J [LV] ≤ 2,000 cPs", tone: "amber" },
      { text: "N15J [HV] / N15B ≤ 6,000 cPs", tone: "emerald" },
      { text: "T300 / T500 DSC Pistons", tone: "sky" },
    ],
    pdfs: [
      { label: "N15J Brochure PDF", href: "/PDFs/Must Read patents/Brochure-NOVAFLOW_N15J_v02.pdf", note: "2,000 [LV] / 6,000 [HV] cPs max" },
      { label: "N15B Brochure PDF", href: "/PDFs/Must Read patents/Brochure-NOVAFLOW_N15B_v02.pdf", note: "6,000 cPs max pail/drum" },
      { label: "T300 Brochure PDF", href: "/PDFs/Must Read patents/Brochure-T300-v02.pdf", note: "NPP500P + Dynamic Speed Control" },
      { label: "T300 TDS (Apr 2026)", href: "/PDFs/Must Read patents/T300_TDS_n.05_April_2026.pdf", note: "0.5 l/min · 40 ml · 0.051 cc min" },
      { label: "T500 Brochure PDF", href: "/PDFs/Must Read patents/Brochure-T500-v01.pdf", note: "NPP1000M heavy-duty turntable" },
      { label: "T500 TDS (Apr 2026)", href: "/PDFs/Must Read patents/T500_TDS_n.02_April_2026.pdf", note: "1.0 l/min · 70 ml · POM/10L SS" },
      { label: "MODULA Brochure PDF", href: "/PDFs/Must Read patents/Brochure-MODULA-v11.pdf", note: "Up to 32 canisters · VG-SIM" },
      { label: "MODULA V/VG TDS", href: "/PDFs/Must Read patents/MODULA_V-VG_TDS_n.03_February_2023.pdf", note: "BPG 0.4 / Gear 0.16–1.0 l/min + INV" },
    ],
    problem:
      "Colorant viscosities vary sharply by pigment chemistry and temperature. Traditional fixed-speed dispensers either starve/cavitate on thick winter pastes (> 120 KU), lose accuracy on thin high-flow lines, or waste liters of expensive colorant on daily purge cycles.",
    solution:
      "COROB pairs explicit viscosity hardware ceilings on diaphragm batch dispensers (2,000 cPs [LV] and 6,000 cPs [HV] on N15J/N15B) with Dynamic Speed Control (DSC) on T300/T500 NoPurge Piston pumps (automatically slowing/adapting stroke speed to paste rheology) and Integrated Nozzle Valves (INV) with recirculation on MODULA.",
    keyTerms: [
      {
        term: "[LV] 2,000 cPs vs. [HV] 6,000 cPs",
        fullName: "Low-Viscosity vs. High-Viscosity Hardware Caps",
        plainMeaning:
          "COROB's maximum pumpable viscosity ceiling printed directly on diaphragm dispenser datasheets (remember 1 cPs = 1 mPa·s exact!).",
        whyItMatters:
          "Even though [HV] caps at 6,000 mPa·s, pump suction slows dramatically near the ceiling — keep 100 rpm ViscoQC ≤ 1,000–1,500 mPa·s for fast retail dispensing.",
      },
      {
        term: "DSC (Dynamic Speed Control) & NPP",
        fullName: "NoPurge Piston + Adaptive Stroke",
        plainMeaning:
          "A piston dispenser that seals tight against air so it doesn't waste colorant purging every morning, while automatically adjusting motor speed for thicker vs. thinner pigments.",
        whyItMatters:
          "Requires shear-thinning colorants cleanly inside 60–90 KU (≤ 120 KU cold) with zero trapped air bubbles.",
      },
    ],
    viscoqcTranslation: {
      title: "Checking COROB 2,000 / 6,000 cPs Machine Ceilings on Your ViscoQC 300 (RH3 / RH4)",
      cupAndSpindleNote:
        "COROB specs quote cPs (= mPa·s exact). Use your 100 rpm ViscoQC 300 reading for pump flow against 2,000 mPa·s, and your 10 rpm resting reading against 6,000 mPa·s.",
      screenPreview: [
        {
          speed: "10 rpm (Rest vs [HV] 6,000 Cap)",
          organicTarget: "1,200–3,500 mPa·s (RH3: 12–35% Tq · Well below 6,000!)",
          oxideTarget: "2,500–4,600 mPa·s (RH4: 12.5–23% Tq · Max < 6,000 cold)",
          meaning: "Even chilled < 20 °C, rest suction must stay < 6,000 mPa·s.",
        },
        {
          speed: "30 → 50 rpm (Intake Flow)",
          organicTarget: "500–1,600 mPa·s (RH3: 20–65% Tq)",
          oxideTarget: "1,000–2,200 mPa·s (RH4: 25–41% Tq)",
          meaning: "Smooth piston chamber fill without vacuum bubbles.",
        },
        {
          speed: "100 rpm (Pump vs [LV] 2,000 Cap)",
          organicTarget: "250–850 mPa·s (RH3: 25–85% Tq)",
          oxideTarget: "500–1,100 mPa·s (RH4: 25–55% Tq · Safely < 2,000!)",
          meaning: "Ideal < 1,500 mPa·s so winter drift doesn't cross 2,000 mPa·s.",
        },
        {
          speed: "Shear Ratio (10 ÷ 100 rpm)",
          organicTarget: "3.0–5.0 : 1 (Zero dilatant spike)",
          oxideTarget: "3.0–5.0 : 1 (AP Deep Blue = 3.81 : 1)",
          meaning: "Satisfies COROB TDS Footnote '*' rheological requirement.",
        },
      ],
      keepInMind: [
        "COROB's 2,000 cPs [LV] and 6,000 cPs [HV] limits are exact 1:1 mPa·s numbers on your ViscoQC 300 screen.",
        "Never run a colorant right up at 1,800–2,000 mPa·s @ 100 rpm at 30 °C — when winter arrives (< 20 °C), it jumps +20–30% past 2,000 mPa·s and starves the pump.",
        "Always check Torque % across ALL steps (15–85%): if Torque crosses 90–100% (EEEE), step up from RH3 to RH4 immediately.",
      ],
      rows: [
        {
          patentMetric: "COROB [LV] 2,000 cPs Max (Pump Flow Ceiling)",
          viscoqcSetup: "ViscoQC 300 @ 100 rpm (RH3 for light pastes · RH4 for heavy bases)",
          targetInYourCup:
            "Stay comfortably below 1,500 mPa·s @ 100 rpm (RH4 = ≤ 75% Tq · e.g., AP Deep Blue = 913.6 mPa·s @ 45.7% Tq; 40% Talc 2 µm = 1,074 mPa·s @ 53.7% Tq).",
          watchout:
            "If 100 rpm exceeds ~1,700 mPa·s on RH4 (> 85% Tq) at room temp, winter cooling (< 20 °C) will push it past 2,000 mPa·s and trigger cavitation!",
        },
        {
          patentMetric: "COROB [HV] 6,000 cPs Max (At-Rest Suction Ceiling)",
          viscoqcSetup: "ViscoQC 300 @ 10 rpm after 24 h rest (RH4 SMC = 20 · also test chilled jar < 20 °C)",
          targetInYourCup:
            "Room temp 10 rpm = 1,200–4,600 mPa·s (RH4 6–23% Tq; RH3 12–46% Tq). Even chilled < 20 °C must stay < 6,000 mPa·s (RH4 ≤ 30% Tq)!",
          watchout:
            "Exceeding 6,000 mPa·s at 10 rpm starves pump chambers on startup and causes air-pocket under-dosing.",
        },
      ],
    },
    takeaways: [
      {
        point: "N15J [LV] Max 2,000 cPs (= mPa·s) · N15J [HV] & N15B Max 6,000 cPs (P.2 Tech Tables)",
        reason: "Explicit ceiling printed right on COROB's Novaflow N15J and N15B diaphragm-pump specs (1/4\" DN6 & 1/2\" DN12 lines).",
        ifIgnored: "Pastes exceeding 2,000 [LV] or 6,000 mPa·s [HV] fail to draw cleanly from drums/pails and lose ±0.5–1 g accuracy.",
      },
      {
        point: "T300 (0.5 l/min · 40 ml NPP500P) & T500 (1.0 l/min · 70 ml NPP1000M) · Min 1/576 fl oz (0.051 cc)",
        reason: "NoPurge Piston (NPP) + Dynamic Speed Control (DSC) compensates for cold thickening and cuts waste/mistints.",
        ifIgnored: "Exceeding ~120 KU in winter still exceeds suction capacity; keep cold 100 rpm ViscoQC < 1,500–2,000 mPa·s.",
      },
      {
        point: "Footnote '*' on ALL COROB TDSs: Flow Rate & Min Shot 'Highly Affected by Rheological Properties'",
        reason: "Even 5G electronics & DSC cannot fix poorly formulated Newtonian/dilatant pastes or micro-foam.",
        ifIgnored: "Quoted 0.051 cc / 0.026 cc min shots and 0.5–1.0 l/min speed only hold when colorants shear-thin 3.0–5.0:1.",
      },
      {
        point: "POM (Acetalic Resin) & Stainless Steel Canisters + Auto Brush / Cap / INV Recirculation",
        reason: "POM resists waterborne pH 8.0–9.0 + PEG/PPG cleanly; MODULA INV valves recirculate colorant behind sealed nozzles.",
        ifIgnored: "Solventborne specials require SS canisters, and zero-recirculation open lines need ≥ 15% non-volatile PEG+PPG.",
      },
    ],
    howToRead: [
      {
        pages: "N15J P.2 & N15B P.2",
        section: "Product Viscosity Limits (2,000 vs 6,000 CPS)",
        whatToGrab: "Look at the 'Product viscosity' row in each Technical Data table — exact hard pump limits in cPs (= mPa·s).",
      },
      {
        pages: "T300 Brochure P.1–2 & TDS P.1",
        section: "DSC + NPP500P (40 ml) Piston Spec",
        whatToGrab: "Read how DSC adapts piston speed dynamically + POM canisters (1.5/2.3/4.3 L) + 0.051 cc min shot.",
      },
      {
        pages: "T500 TDS P.1",
        section: "NPP1000M (70 ml) 1.0 l/min High-Volume Spec",
        whatToGrab: "Compare T500's 32-canister capacity & 10 L Stainless Steel option vs T300.",
      },
      {
        pages: "MODULA Brochure P.5–6 & TDS P.1",
        section: "BPG Bellows vs Gear vs INV Recirculation",
        whatToGrab: "Notice Water [w], Universal & Solvent [s] compatibility and 1/1152 (0.026 cc) LAB gear micro-dosing.",
      },
    ],
  },

  santint: {
    id: "santint",
    shortLabel: "SANTINT (A3-Max · A3 · A2)",
    eyebrow: "SANTINT A3-MAX (Your Machine) · A3 / A3-HUMMINGBIRD · A2-HUMMINGBIRD — ZHENGZHOU SANHUA",
    title: "Your Shop Dispenser Hardware: P1.1 Piston, 0.015 ml Hummingbird Nozzle & 100% Z-VOC Recirculation",
    subtitle:
      "Complete technical manual & brochure guide for your actual shop SANTINT A3-Max (32 canisters, 900 ml/min, 0.015 ml min shot) compared against A3-Hummingbird and A2-Hummingbird.",
    badges: [
      { text: "A3-Max Min: 0.015 ml (1/2000Y)", tone: "indigo" },
      { text: "Flow: 900 · Eff: 300 ml/min", tone: "emerald" },
      { text: "100% Z-VOC Recirculation", tone: "sky" },
    ],
    pdfs: [
      { label: "Open A3-Max Brochure PDF", href: "/PDFs/Must Read patents/a3-max-e.pdf", note: "2 pages · Your shop machine (32 canisters, P1.1)" },
      { label: "Open A3 / A3-HB Brochure PDF", href: "/PDFs/Must Read patents/a3-e.pdf", note: "2 pages · States 'Suitable for Z-VOC Colorant'" },
      { label: "Open A2-HB Brochure PDF", href: "/PDFs/Must Read patents/a2-hb-e.pdf", note: "2 pages · Calibration-Free P1.1 (60 ml)" },
      { label: "Open A2-100% Parts Manual PDF", href: "/PDFs/Must Read patents/A2-100pct-Parts-Manual.pdf", note: "Exploded pump, valve & seal diagrams" },
    ],
    problem:
      "Zero-VOC / Low-VOC universal colorants evaporate water rapidly around nozzles if left stagnant, condensing crust and blocking small valves — while dual-speed micro-dispensing down to 1/2000Y (0.015 ml) is destroyed by coarse particles (> 15–20 µm), trapped micro-bubbles, or over-thick winter pastes.",
    solution:
      "SANTINT equips A3-Max with a calibration-free P1.1 volumetric piston pump + Double Pump Double Nozzle (Hummingbird Technology, 0.015 ml min shot, 900 ml/min flow / 300 ml/min efficiency) + timed 100% Recirculation Technology (circulating colorant continuously back to POM/SS canisters so Z-VOC colorants stay non-condensing, purge-free, and wet).",
    viscoqcTranslation: {
      title: "Exact ViscoQC 300 & Stormer QC Checklist Before Filling Your SANTINT A3-Max Canisters",
      cupAndSpindleNote:
        "SANTINT brochures do not print a single cPs number because P1.1 is volumetric ('*It depends on the product property'). Here is the exact ViscoQC 300 + Stormer window proven to feed P1.1 (0.015 ml Hummingbird) smoothly:",
      screenPreview: [
        {
          speed: "10 rpm (30 s · Canister Rest)",
          organicTarget: "1,200–3,500 mPa·s (RH3: 12–35% Tq)",
          oxideTarget: "2,500–4,600 mPa·s (RH4: 12.5–23% Tq · AP Blue: 3,480)",
          meaning: "Holds pigment overnight between timed Z-VOC recirculation cycles.",
        },
        {
          speed: "30 → 50 rpm (Recirculation Flow)",
          organicTarget: "500–1,600 mPa·s (RH3: 20–65% Tq · 65–85 KU)",
          oxideTarget: "1,000–2,200 mPa·s (RH4: 25–41% Tq · 75–90 KU)",
          meaning: "Feeds P1.1 piston intake smoothly up to 900 ml/min flow.",
        },
        {
          speed: "100 rpm (0.015 ml Shot Flow)",
          organicTarget: "250–850 mPa·s (RH3: 25–85% Tq)",
          oxideTarget: "500–1,100 mPa·s (RH4: 25–55% Tq · AP Blue: 913.6)",
          meaning: "Low resistance inside Double-Pump Hummingbird nozzle!",
        },
        {
          speed: "24 h De-Aeration & Hegman",
          organicTarget: "2 µm Talc · Hegman ≥ 7 · Ratio 3.0–5.0 : 1",
          oxideTarget: "2 µm Talc · Hegman ≥ 7 · Cold ≤ 120 KU",
          meaning: "Protects P1.1 O-rings/valves and keeps SG dosing accurate.",
        },
      ],
      keepInMind: [
        "Always calibrate the exact Specific Gravity (SG, 1.13–2.10) inside SANTINT software after filling — P1.1 doses by volume (ml), not weight!",
        "Never pour freshly milled foamy paste into A3-Max canisters: wait 24 h for air micro-bubbles to rise and Bentone WBS gel to lock.",
        "Use 2 µm Talc (Hegman ≥ 7) rather than 5 µm 2050 N (D97 = 22.1 µm) to keep the 0.015 ml Hummingbird valves abrasion-free.",
      ],
      rows: [
        {
          patentMetric: "P1.1 Suction & 900 ml/min Dual-Speed Delivery",
          viscoqcSetup: "ViscoQC 300 @ 100 rpm (RH3 or RH4, 25–30 °C) + Stormer KU (Room & < 20 °C)",
          targetInYourCup:
            "100 rpm: 250–950 mPa·s (max ≤ 1,500 mPa·s; AP Deep Blue = 913.6 mPa·s @ 45.7% Tq RH4) · Stormer: 60–90 KU (≤ 120 KU cold).",
          watchout:
            "If batch > 120 KU in winter (< 20 °C), P1.1 starves on suction stroke and doses air!",
        },
        {
          patentMetric: "100% Timed Recirculation & 0.015 ml Nozzle Anti-Drip",
          viscoqcSetup: "ViscoQC 300 @ 10 rpm (24 h after mixing) + Shear Ratio (10 ÷ 100 rpm)",
          targetInYourCup:
            "10 rpm: 1,200–3,500 mPa·s (organics) or 2,000–4,600 mPa·s (oxides) · Shear Ratio = 3.0–5.0 : 1 · 24 h de-aeration + Hegman ≥ 7 (2 µm Talc).",
          watchout:
            "Never fill freshly milled foamy paste straight into A3-Max — wait 24 h for micro-bubbles to clear and Bentone WBS gel to set.",
        },
      ],
    },
    takeaways: [
      {
        point: "Hummingbird 0.015 ml (1/2000Y) Double-Pump Nozzle → Strict 2 µm Talc + 24 h De-Aeration",
        reason: "A 0.015 ml micro-drop is smaller than a pinhead; coarse 5 µm 2050 N (D97 = 22.1 µm) or air bubbles skew volume dosing.",
        ifIgnored: "Coarse grit wears P1.1 valve seals and compressible micro-air ruins pastel tint repeatability.",
      },
      {
        point: "Footnote '*It depends on the product property' on Flow (900 ml/min), Eff (300 ml/min) & 0.015 ml",
        reason: "P1.1 is volumetric (no scale load-cell under the paint can); paste must flow cleanly into the piston chamber on suction.",
        ifIgnored: "Cold thickening > 120 KU starves piston fill; forgetting exact batch SG (1.13–2.1) in Santint software drifts shades.",
      },
      {
        point: "100% Timed Recirculation ('Suitable for Z-VOC Colorant' · a3-e.pdf P.2)",
        reason: "Recirculation replaces wasteful purging — Bentone WBS (0.40–0.65%) shears smoothly during recirculation and gels back at rest.",
        ifIgnored: "Using 0% WBS drips between cycles; overloading > 0.2% HEC traps air during timed recirculation.",
      },
      {
        point: "Canister Setup: Up to 32 POM (2.3/3.5/6/12L) & 3.8L Stainless Steel (SS) Positions",
        reason: "Acetal POM handles waterborne pH 8.0–9.0 + PEG/PPG safely; optional 3.8L SS fits heavy oxides or solvent grades.",
        ifIgnored: "Do not put strong aromatic/ketone solvents into POM plastic canisters.",
      },
    ],
    howToRead: [
      {
        pages: "a3-max-e.pdf · P.1",
        section: "SANTINT India Hub (Bhiwandi, Maharashtra) & Global Support",
        whatToGrab: "Note your local India service address (Print World Industrial Complex, Bhiwandi 421302 · nick@santint.com).",
      },
      {
        pages: "a3-max-e.pdf · P.2",
        section: "Exact A3-Max Canister Layouts & P1.1 Specs",
        whatToGrab: "Review 12 / 16 / 24 / 32 canister configurations, 900 ml/min flow, 0.015 ml min shot, 350W power, and '*' footnote.",
      },
      {
        pages: "a3-e.pdf · P.2",
        section: "100% Recirculation Z-VOC Explanation",
        whatToGrab: "Read Feature #4 explaining how timed recirculation keeps Z-VOC colorants non-condensing without purging.",
      },
      {
        pages: "A2-100pct-Parts-Manual.pdf",
        section: "Internal Valve, Piston Seal & Recirculation Tubes",
        whatToGrab: "Use the exploded assembly drawings to understand why clean 2 µm pigments + non-abrasive Hegman ≥ 7 protect O-rings/valves.",
      },
    ],
  },

  viscoqc: {
    id: "viscoqc",
    shortLabel: "ViscoQC 300-R (Manual)",
    eyebrow: "C78IB007EN-B INSTRUCTION MANUAL (40 pp.) · C78IP001EN-L BROCHURE — ANTON PAAR",
    title: "Your Exact Lab Viscometer: Toolmaster™, 600 mL vs. 250 mL Beakers, RH2–RH7 Spindles & Bearing Care",
    subtitle:
      "Distills the 40-page Anton Paar ViscoQC 300 manual into shop-floor rules: exact groove immersion, 5-revolution equilibration time, TruGuard™ Table 12 rules, TruSine™ bearing checks, and Appendix D errors.",
    badges: [
      { text: "Model: ViscoQC 300-R (0.7187 mNm)", tone: "indigo" },
      { text: "Spindles: RH2–RH7 (190846)", tone: "emerald" },
      { text: "5-Rev Rule (≥ 20 s / 60 s)", tone: "sky" },
    ],
    pdfs: [
      { label: "Open Instruction Manual (40 pp.)", href: "/PDFs/viscoqc 300/C78IB007EN-B_ViscoQC300__InstrManual.pdf", note: "Complete SOP, Table 12 guards & Error codes" },
      { label: "Open Spindle Data PDL (pp. 71–76)", href: "/PDFs/viscoqc 300/Spindle data.pdf", note: "Exact RH2–RH7 Mat. Nos., Ø mm, SMC, SRC/YMC & Min/Max Pa·s" },
      { label: "Open Brookfield Spindle Chart", href: "/PDFs/viscoqc 300/Brookfield spindle.pdf", note: "1:1 RV-2..RV-7 ↔ RH2–RH7 & LV/HA/HB spring mapping" },
      { label: "Open ViscoQC Series Brochure", href: "/PDFs/viscoqc 300/C78IP001EN-L_Brochure_ViscoQC_Series_screen.pdf", note: "L/R/H spring torques & software overview" },
      { label: "Open Annotated 200 mL Cup Photo", href: "/PDFs/viscoqc 300/cup_200ml_annotated.png", note: "Your 250 mL cup dimensions (70 mm fill)" },
    ],
    problem:
      "Operators often misread Brookfield/Anton Paar rotational numbers by dipping shallower or deeper than the shaft groove, rushing low-rpm reads before 5 revolutions complete, clamping RH2 in small cups without Guard R, or letting dried pigment contaminate the Toolmaster™ magnetic chuck.",
    solution:
      "Follow Section 8.1.1 (groove mark + ≥ 10 mm bottom clearance + tilted bubble-free disc entry), Table 12 (Guard R mandatory on RH1/RH2, optional on RH3–RH7), the 5-Revolution Rule (p. 30: > 5 rpm ≥ 20 s, < 5 rpm ≥ 60 s), and sideways magnetic spindle removal + TruSine™ bearing checks.",
    viscoqcTranslation: {
      title: "Quick Reference: Exact Vis. mPa·s & Torque % Windows Inside Your 200 mL R&D Cup (RH3 vs. RH4)",
      cupAndSpindleNote:
        "Master formula on your ViscoQC 300-R screen: mPa·s = Torque % × SMC × 100 ÷ rpm (RH3 SMC = 10 · RH4 SMC = 20). Always keep Torque % inside 15–85% across 10 → 100 rpm inside your 200 mL cup filled to 70 mm!",
      screenPreview: [
        {
          speed: "10 rpm (30 s = 5.0 Revs)",
          organicTarget: "RH3 Valid (15–85% Tq): 1,500–8,500 mPa·s",
          oxideTarget: "RH4 Valid (15–85% Tq): 3,000–17,000 mPa·s",
          meaning: "If RH4 drops < 10% Tq (< 2,000 mPa·s), swap down to RH3!",
        },
        {
          speed: "30 rpm (30 s = 15 Revs)",
          organicTarget: "RH3 Valid (15–85% Tq): 500–2,833 mPa·s",
          oxideTarget: "RH4 Valid (15–85% Tq): 1,000–5,667 mPa·s",
          meaning: "Mid-speed sweet spot where both RH3 & RH4 read super cleanly.",
        },
        {
          speed: "50 rpm (30 s = 25 Revs)",
          organicTarget: "RH3 Valid (15–85% Tq): 300–1,700 mPa·s",
          oxideTarget: "RH4 Valid (15–85% Tq): 600–3,400 mPa·s",
          meaning: "Checks pump chamber intake flow cleanly.",
        },
        {
          speed: "100 rpm (30 s = 50 Revs)",
          organicTarget: "RH3 Valid (15–85% Tq): 150–850 mPa·s",
          oxideTarget: "RH4 Valid (15–85% Tq): 300–1,700 mPa·s",
          meaning: "RH4 handles AP Deep Blue (913.6) & 40% Talc (1,074) easily!",
        },
      ],
      keepInMind: [
        "Always check Torque % FIRST: < 10% Tq is noisy/unreliable; > 95% Tq triggers 'EEEE' overload. Ideal window is 15–85% Tq.",
        "Fill your 200 mL cup exactly to 70 mm (bottom of the vertical top grooves) so the spindle shaft groove is submerged and floor gap stays ≥ 10 mm.",
        "Note Manual p. 19 & 20: Uncouple Toolmaster™ spindles by tilting SIDEWAYS (never yank straight down!), wipe the magnetic chip clean, and NEVER calibrate with RH7.",
      ],
      rows: [
        {
          patentMetric: "Choosing RH3 vs. RH4 Before Starting a Scan",
          viscoqcSetup: "Use TruMode™ or start at 10 → 100 rpm; check Torque % at both 10 rpm and 100 rpm",
          targetInYourCup:
            "RH3 (SMC 10): 25% Ready Base, Phthalo Blue/Green, Violets, Blacks, Thin Yellows · RH4 (SMC 20): 40% Talc Base, AP Deep Blue, Red/Yellow Oxides, TiO₂",
          watchout:
            "If 100 rpm on RH3 hits > 85–95% Tq (> 850–950 mPa·s), swap up to RH4. If 10 rpm on RH4 sits < 10–15% Tq (< 2,000–3,000 mPa·s), swap down to RH3.",
        },
        {
          patentMetric: "Why mm²/s Matches mPa·s on Your Screen",
          viscoqcSetup: "ViscoQC default Density = 1.0000 g/cm³ (Manual p. 21)",
          targetInYourCup:
            "Watch 'Vis. mPa·s' ONLY — Dynamic Viscosity (mPa·s) is 100% accurate even without entering batch SG!",
          watchout:
            "Only 'mm²/s' (Kinematic) depends on Density (mPa·s ÷ SG). Never confuse mm²/s with mPa·s!",
        },
        {
          patentMetric: "Brookfield RV-2..RV-7 & SRC=--- / YMC=--- Translation (PDL pp. 71–76)",
          viscoqcSetup: "Brookfield RV-2..RV-7 === Anton Paar RH2..RH7 (identical cP/mPa·s spans on ViscoQC 300-R)",
          targetInYourCup:
            "Delta 'SP3' = your RH3 (100–200K mPa·s, SMC 10) · Delta 'SP4' = your RH4 (200–400K mPa·s, SMC 20). RH2–RH7 print SRC=--- & YMC=--- because relative disc spindles have no shear-rate constant or vane yield constant.",
          watchout:
            "Patents using Brookfield LV (#61–64) use a 10× softer LV spring — match Viscosity mPa·s & keep RH3/RH4 torque inside 15–85% rather than copying spindle number blindly.",
        },
      ],
    },
    takeaways: [
      {
        point: "Groove Mark = Exact Calibration Depth + ≥ 10 mm Floor Clearance (Section 8.1.1, p. 28–29)",
        reason: "Both too-shallow (-10% to -40%) and too-deep (+5% to +20%) dipping corrupt calibration; < 10 mm bottom gap squeezes flow.",
        ifIgnored: "Every batch reads randomly off by 10–40%, making Day-1 vs Day-7 comparisons meaningless.",
      },
      {
        point: "5-Revolution Rule Before Recording (p. 30): > 5 rpm: ≥ 20 s · < 5 rpm: ≥ 60 s",
        reason: "Your 30-second hold (`00:00:30`) at 10 rpm equals exactly 5.0 revolutions — giving steady equilibrium!",
        ifIgnored: "Taking an instant 2-second snap at 10 rpm catches initial startup spike instead of true viscosity.",
      },
      {
        point: "Guard R Optional for RH3–RH7, Required for RH1/RH2 (Table 12, p. 35)",
        reason: "Confirms your RH3 & RH4 spindles can test cleanly inside your 250 mL (`200 mL @ 70 mm`) R&D cup without Guard R.",
        ifIgnored: "Using RH2 in a 250 mL cup without Guard R inside a 600 mL (`83 mm`) beaker creates heavy wall/geometry errors.",
      },
      {
        point: "Tilt Sideways to Remove Spindles & Run TruSine™ (p. 7, 19, 32)",
        reason: "Protects the ultra-low-friction point jewel bearing; TruSine™ passes cleanly when final torque ends at 0.0–0.5%.",
        ifIgnored: "Yanking straight down bends bearings; dried paint on the Toolmaster™ chip triggers Error 12/13.",
      },
    ],
    howToRead: [
      {
        pages: "Manual P. 7, 10 & 19",
        section: "Supplied Parts (RH2–RH7), Level/Zero & Sideways Removal",
        whatToGrab: "Verify your 190846 RH2–RH7 set (RH1 190052 optional) and proper sideways uncoupling.",
      },
      {
        pages: "Manual P. 20–21 & 23–25",
        section: "Calibration (SCF), 7 Measurement Modes & TruMode™",
        whatToGrab: "Learn Speed Scan (SpS), Time Scan (TiS), Density default (1.000 only affects mm²/s, NOT mPa·s!), and TruMode 80% search.",
      },
      {
        pages: "Manual P. 28–32",
        section: "Beaker Size (600 mL / 500 mL), Groove Mark, 5-Rev & Cleaning",
        whatToGrab: "Exact SOP for angled bubble-free dipping, 5 revolutions wait, and Toolmaster™ ethanol wipe.",
      },
      {
        pages: "Manual P. 34–39 (Appendices A, B & D)",
        section: "Torque Ranges (Table 7), Guard Rules (Table 12) & Error Codes",
        whatToGrab: "Keep ViscoQC 300-R torque inside 10–100% (ideal 15–85%), never calibrate w/ RH7 (p. 20), and decode E01/E20/E24 alerts.",
      },
    ],
  },
};
