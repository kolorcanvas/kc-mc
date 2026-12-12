export interface IngredientRow {
  name: string;
  source?: string;
  role: string;
  ex1?: string;
  ex2?: string;
}

// === AKZO NOBEL (US20150291821A1 / EP2716721A1) ===
export const AKZO_EXTENDER_BASES: IngredientRow[] = [
  { name: "Water", role: "Carrier", ex1: "55.50", ex2: "65.30" },
  { name: "PPG 725", source: "Bayer", role: "Humectant (anti-stalactite)", ex1: "10.20", ex2: "0.00" },
  { name: "PEG 400", source: "Dow", role: "Humectant", ex1: "3.41", ex2: "0.79" },
  { name: "DEE FO PI-35", source: "Munzing", role: "Defoamer", ex1: "0.055", ex2: "0.060" },
  { name: "Bermodol 2532", source: "AkzoNobel", role: "Surfactant (non-ionic)", ex1: "1.08", ex2: "1.19" },
  { name: "Bermodol 2543", source: "AkzoNobel", role: "Surfactant (non-ionic)", ex1: "1.53", ex2: "1.68" },
  { name: "Dispersogen LFH", source: "Clariant", role: "Wetting Agent (anionic)", ex1: "0.791", ex2: "0.870" },
  { name: "Dowicil 75", source: "Dow", role: "Biocide", ex1: "0.182", ex2: "0.200" },
  { name: "ASP 602", source: "BASF", role: "Kaolin Extender Pigment", ex1: "20.10", ex2: "22.10" },
  { name: "Attagel 50", source: "BASF", role: "Rheology Modifying Clay", ex1: "6.73", ex2: "7.40" },
  { name: "Kathon LXE / LX 1.5%", source: "Dow", role: "Biocide", ex1: "0.090", ex2: "0.090" },
  { name: "Proxel BD20", source: "Lonza", role: "Biocide", ex1: "0.100", ex2: "0.100" },
  { name: "Polyphase PW40", source: "Troy", role: "Biocide", ex1: "0.250", ex2: "0.250" },
];

export interface AkzoStrongBase {
  id: string;
  title: string;
  tableRef: string;
  pigmentName: string;
  millingNote: string;
  rows: { name: string; role: string; parts: number }[];
}

export const AKZO_STRONG_BASES: AkzoStrongBase[] = [
  {
    id: "yellow",
    title: "Ex. 2 — Organic Yellow Strong Base",
    tableRef: "Table 2 (US20150291821A1)",
    pigmentName: "Hansa Yellow 74 (40.1%)",
    millingNote: "HSD 1000 rpm (30 min, < 40 °C) → 1× pass bead mill (1 mm glass beads, 1000–1500 rpm).",
    rows: [
      { name: "Water", role: "Carrier", parts: 45.3 },
      { name: "PEG 400", role: "Humectant", parts: 3.42 },
      { name: "DEE FO PI-35", role: "Defoamer", parts: 0.682 },
      { name: "Bermodol 2525", role: "Surfactant", parts: 2.63 },
      { name: "Bermodol 2543", role: "Surfactant", parts: 2.63 },
      { name: "Dispersogen LFH", role: "Wetting Agent", parts: 4.59 },
      { name: "Hansa Yellow 74", role: "Yellow Pigment", parts: 40.1 },
      { name: "Biocides (Dowicil + Kathon + Proxel + PW40)", role: "Biocide blend", parts: 0.694 },
    ],
  },
  {
    id: "redoxide",
    title: "Ex. 4 — Red Oxide Strong Base",
    tableRef: "Table 4 (US20150291821A1)",
    pigmentName: "Copperas Red R-3098D (60.75%)",
    millingNote: "HSD 1000 rpm (30 min, < 45 °C) — NO bead mill required for iron oxide!",
    rows: [
      { name: "Water", role: "Carrier", parts: 20.084 },
      { name: "PEG 400", role: "Humectant", parts: 0.541 },
      { name: "DEE FO PI-35", role: "Defoamer", parts: 0.25 },
      { name: "Bermodol SPS 2532", role: "Surfactant", parts: 2.748 },
      { name: "Bermodol SPS 2543", role: "Surfactant", parts: 7.322 },
      { name: "Dispersogen LFH", role: "Wetting Agent", parts: 6.645 },
      { name: "Yelkin TS (Lecithin)", role: "Surfactant", parts: 1.0 },
      { name: "Copperas Red R-3098D", role: "Red Oxide Pigment", parts: 60.75 },
      { name: "Biocides (Dowicil + Kathon + Proxel + PW40)", role: "Biocide blend", parts: 0.66 },
    ],
  },
  {
    id: "black",
    title: "Ex. 6 — Black Strong Base",
    tableRef: "Table 6 (US20150291821A1)",
    pigmentName: "Raven 420 Beads (24.49%) + ASP 602 (9.38%)",
    millingNote: "HSD 1000 rpm (30 min, < 40 °C) → 3× passes bead mill (1 mm beads, < 43 °C).",
    rows: [
      { name: "Water", role: "Carrier", parts: 36.179 },
      { name: "PEG 400", role: "Humectant", parts: 8.644 },
      { name: "DEE FO PI-35", role: "Defoamer", parts: 0.3 },
      { name: "Yelkin TS", role: "Surfactant", parts: 1.603 },
      { name: "Dispersogen LFH", role: "Wetting Agent", parts: 7.487 },
      { name: "Bermodol SPS 2525", role: "Surfactant", parts: 4.169 },
      { name: "Bermodol SPS 2543", role: "Surfactant", parts: 6.988 },
      { name: "ASP 602", role: "Extender", parts: 9.383 },
      { name: "Raven 420 Beads", role: "Black Pigment", parts: 24.493 },
      { name: "Biocides (Dowicil + Kathon + Proxel + PW40)", role: "Biocide blend", parts: 0.754 },
    ],
  },
  {
    id: "magenta",
    title: "Ex. 8 — Magenta Strong Base",
    tableRef: "Table 8 (US20150291821A1)",
    pigmentName: "Quinacridone Magenta R122 (29.4%)",
    millingNote: "HSD 1000 rpm (30 min, < 40 °C) → 3× passes bead mill (1 mm beads, 1000–1500 rpm).",
    rows: [
      { name: "Water", role: "Carrier", parts: 49.4 },
      { name: "PEG 400", role: "Humectant", parts: 5.18 },
      { name: "DEE FO PI-35", role: "Defoamer", parts: 0.3 },
      { name: "Bermodol SPS 2532", role: "Surfactant", parts: 4.58 },
      { name: "Yelkin TS", role: "Surfactant", parts: 6.06 },
      { name: "Dispersogen LFH", role: "Wetting Agent", parts: 4.37 },
      { name: "Quinacridone Magenta R122", role: "Magenta Pigment", parts: 29.4 },
      { name: "Biocides (Dowicil + Kathon + Proxel + PW40)", role: "Biocide blend", parts: 0.713 },
    ],
  },
];

export interface AkzoLetdown {
  id: string;
  label: string;
  tableRef: string;
  hasPpg: boolean;
  nozzleRating: string;
  finalSummary: string;
  ingredients: { name: string; pct: number; role: string }[];
}

export const AKZO_LETDOWNS: AkzoLetdown[] = [
  {
    id: "ex3",
    label: "Ex. 3 — Organic Yellow (WITH PPG)",
    tableRef: "Table 3",
    hasPpg: true,
    nozzleRating: "4–5 / 5 (BEST)",
    finalSummary: "Final: ~20.8% PY74 · 5.9% ASP 602 · 2.0% Attagel 50",
    ingredients: [
      { name: "Ex. 2 Yellow Strong Base", pct: 51.8, role: "Pigment Base" },
      { name: "Ex. 1 Extender Base (with PPG)", pct: 29.2, role: "Extender Base" },
      { name: "Water", pct: 10.0, role: "Let-down" },
      { name: "PPG 725", pct: 6.72, role: "Humectant (anti-stalactite)" },
      { name: "PEG 400", pct: 2.24, role: "Humectant" },
      { name: "Defoamer + Biocides", pct: 0.074, role: "Additives" },
    ],
  },
  {
    id: "exB",
    label: "Comp. Ex. B — Organic Yellow (NO PPG)",
    tableRef: "Table 3 (Control)",
    hasPpg: false,
    nozzleRating: "0–1 / 5 (STALACTITE / BLOCKED!)",
    finalSummary: "No PPG 725 — demonstrates why PPG is needed on open nozzles!",
    ingredients: [
      { name: "Ex. 2 Yellow Strong Base", pct: 51.7, role: "Pigment Base" },
      { name: "Comp. Ex. A Extender Base (NO PPG)", pct: 34.2, role: "Extender Base" },
      { name: "PEG 400", pct: 13.9, role: "Humectant ONLY" },
      { name: "Defoamer + Biocides", pct: 0.089, role: "Additives" },
    ],
  },
  {
    id: "ex5",
    label: "Ex. 5 — Red Oxide (WITH PPG)",
    tableRef: "Table 5",
    hasPpg: true,
    nozzleRating: "4–5 / 5 (BEST)",
    finalSummary: "Final: ~38.9% PR101 · 6.5% ASP 602 · 2.2% Attagel 50",
    ingredients: [
      { name: "Ex. 4 Red Oxide Strong Base", pct: 63.97, role: "Pigment Base" },
      { name: "Ex. 1 Extender Base (with PPG)", pct: 32.2, role: "Extender Base" },
      { name: "Water", pct: 2.313, role: "Let-down" },
      { name: "PPG 725", pct: 1.1, role: "Humectant" },
      { name: "PEG 400", pct: 0.4, role: "Humectant" },
      { name: "Biocides", pct: 0.017, role: "Preservative" },
    ],
  },
  {
    id: "ex7",
    label: "Ex. 7 — Black (WITH PPG)",
    tableRef: "Table 7",
    hasPpg: true,
    nozzleRating: "4–5 / 5 (BEST)",
    finalSummary: "Final: ~6.3% PBk7 · 15.8% ASP 602 · 4.5% Attagel 50",
    ingredients: [
      { name: "Ex. 1 Extender Base (with PPG)", pct: 66.782, role: "Extender Base" },
      { name: "Ex. 6 Black Strong Base", pct: 25.574, role: "Pigment Base" },
      { name: "PPG 725", pct: 3.98, role: "Humectant" },
      { name: "Water", pct: 2.3, role: "Let-down" },
      { name: "PEG 400", pct: 1.327, role: "Humectant" },
      { name: "Biocides", pct: 0.037, role: "Preservative" },
    ],
  },
  {
    id: "ex9",
    label: "Ex. 9 — Magenta (WITH PPG)",
    tableRef: "Table 9",
    hasPpg: true,
    nozzleRating: "4–5 / 5 (BEST)",
    finalSummary: "Final: ~8.9% PR122 · 10.4% ASP 602 · 3.5% Attagel 50",
    ingredients: [
      { name: "Ex. 1 Extender Base (with PPG)", pct: 51.6, role: "Extender Base" },
      { name: "Ex. 8 Magenta Strong Base", pct: 30.1, role: "Pigment Base" },
      { name: "Water", pct: 12.8, role: "Let-down" },
      { name: "PPG 725", pct: 4.81, role: "Humectant" },
      { name: "PEG 400", pct: 1.6, role: "Humectant" },
      { name: "Biocides", pct: 0.091, role: "Preservative" },
    ],
  },
];

// === VALSPAR (US 8,822,580 B2 — Tables 2–12) ===
export interface ValsparRow {
  colorant: string;
  table: string;
  origPig: string;
  refPig: string;
  origTalc: string;
  refTalc: string;
  origPeg: string;
  refPeg: string;
  extHumRatio: string;
  totHumRatio: string;
  blocking: string;
  sandOrig: string;
  sandRef: string;
  vocRef: string;
}

export const VALSPAR_TABLE: ValsparRow[] = [
  { colorant: "Yellow (AXN, PY74)", table: "T2", origPig: "12.8", refPig: "13.6", origTalc: "12.9", refTalc: "15.0", origPeg: "6.8", refPeg: "9.4", extHumRatio: "1.9 → 1.6", totHumRatio: "3.8 → 3.0", blocking: "4", sandOrig: "1 h", sandRef: "24 h", vocRef: "1.1" },
  { colorant: "Medium Yellow (T)", table: "T3", origPig: "28.1", refPig: "31.6", origTalc: "7.3", refTalc: "3.0", origPeg: "6.6", refPeg: "7.8", extHumRatio: "1.1 → 0.4", totHumRatio: "5.4 → 4.5", blocking: "6", sandOrig: "<1 h", sandRef: ">24 h", vocRef: "0.7" },
  { colorant: "Phthalo Green (D, PG7)", table: "T4", origPig: "7.4", refPig: "6.5", origTalc: "13.8", refTalc: "14.9", origPeg: "8.2", refPeg: "10.4", extHumRatio: "1.7 → 1.4", totHumRatio: "2.6 → 2.1", blocking: "7", sandOrig: ">7 h", sandRef: "24 h", vocRef: "0.1" },
  { colorant: "Phthalo Blue (E, PB15:2)", table: "T5", origPig: "6.1", refPig: "6.1", origTalc: "19.7", refTalc: "11.4", origPeg: "8.7", refPeg: "11.5", extHumRatio: "2.3 → 1.0", totHumRatio: "3.0 → 1.5", blocking: "6", sandOrig: "1 h", sandRef: "24 h", vocRef: "0.3" },
  { colorant: "Organic Red (S)", table: "T6", origPig: "7.3", refPig: "7.3", origTalc: "11.4", refTalc: "8.6", origPeg: "8.3", refPeg: "7.9", extHumRatio: "1.4 → 1.1", totHumRatio: "2.2 → 2.0", blocking: "6", sandOrig: "6 h", sandRef: ">24 h", vocRef: "1.1" },
  { colorant: "Magenta (M, PR122)", table: "T7", origPig: "5.6", refPig: "5.8", origTalc: "11.1", refTalc: "13.9", origPeg: "6.6", refPeg: "12.2", extHumRatio: "1.7 → 1.1", totHumRatio: "2.5 → 1.6", blocking: "6", sandOrig: "<2 h", sandRef: ">24 h", vocRef: "0.2" },
  { colorant: "Raw Umber (L, PBr7)", table: "T8", origPig: "7.9", refPig: "8.1", origTalc: "11.1", refTalc: "11.6", origPeg: "10.9", refPeg: "13.3", extHumRatio: "1.0 → 0.9", totHumRatio: "1.8 → 1.5", blocking: "5", sandOrig: "<2 h", sandRef: "24 h", vocRef: "0.1" },
  { colorant: "White (KX, PW6)", table: "T9", origPig: "27.0", refPig: "26.3", origTalc: "6.4", refTalc: "8.1", origPeg: "16.3", refPeg: "15.8", extHumRatio: "0.4 → 0.5", totHumRatio: "2.0 → 2.2", blocking: "7", sandOrig: ">24 h", sandRef: ">24 h", vocRef: "0.0" },
  { colorant: "Red Oxide (F, PR101)", table: "T10", origPig: "23.0", refPig: "20.6", origTalc: "5.9", refTalc: "0.0", origPeg: "21.0", refPeg: "12.8", extHumRatio: "0.3 → 0.0", totHumRatio: "1.4 → 1.6", blocking: "6", sandOrig: ">24 h", sandRef: ">24 h", vocRef: "0.0" },
  { colorant: "Yellow Oxide (C, PY42)", table: "T11", origPig: "24.2", refPig: "24.9", origTalc: "0.0", refTalc: "0.0", origPeg: "21.2", refPeg: "21.9", extHumRatio: "0.0 → 0.0", totHumRatio: "1.1 → 1.1", blocking: "7", sandOrig: ">24 h", sandRef: ">24 h", vocRef: "0.0" },
  { colorant: "Lamp Black (B, PBk7)", table: "T12", origPig: "7.0", refPig: "7.1", origTalc: "6.4", refTalc: "11.9", origPeg: "7.0", refPeg: "8.0", extHumRatio: "0.9 → 1.5", totHumRatio: "1.9 → 2.4", blocking: "5", sandOrig: ">24 h", sandRef: ">24 h", vocRef: "0.2" },
];

// === LORAMA (WO2012034208A1 — Tables 2.1–2.8) ===
export interface PatentTakeaway {
  point: string;
  reason: string;
  ifIgnored: string;
}

export interface PatentHighlightBlock {
  problem: string;
  solution: string;
  takeaways: PatentTakeaway[];
}

export const PATENT_HIGHLIGHTS: Record<"akzo" | "valspar" | "lorama" | "glidden", PatentHighlightBlock> = {
  akzo: {
    problem:
      "Low-VOC colorants using only PEG stopped hard nozzle drying, BUT in busy stores with open nozzles (>50 L/month dispensed) they formed a partly dried gelatinous 'stalactite' build-up on the nozzle tip that deflected drops and ruined color accuracy.",
    solution:
      "Use a modular Two-Base system (Extender Base + Strong Base) with a non-volatile PEG + PPG humectant blend (e.g., PEG 400 + PPG 725) and inorganic rheology clay + fine extender, while keeping polymeric binders and excess surfactants out.",
    takeaways: [
      {
        point: "Blend PEG 400 + PPG 725 (ratio 8:2 to 2:8, ideal 7:3 to 3:7)",
        reason: "PPG 725 prevents the partly dried gelatinous build-up ('stalactite') that pure PEG 400 forms on open nozzles.",
        ifIgnored: "Nozzle rating drops from 4–5/5 down to 0–1/5 (angled dispense, wasted colorant, wrong paint shade).",
      },
      {
        point: "Solids : (Humectant + Stabiliser) = 0.8:1 to 2.75:1 (wt)",
        reason: "Balances open-nozzle anti-drying against dried paint film hardness.",
        ifIgnored: "Too high → dries/blocks nozzles. Too low → dried paint film stays soft and easily damaged.",
      },
      {
        point: "Combined (Humectant + Stabiliser) ≤ 28 wt% (pref. 13–23.5%)",
        reason: "Non-volatile liquids stay in the final paint film forever and plasticize the binder.",
        ifIgnored: "Final dried coating becomes unacceptably soft, tacky, and easily scratched.",
      },
      {
        point: "Stabilising Agent (surfactant) ≤ 13 wt%",
        reason: "Enough to wet & stabilize pigments across waterborne and solventborne paints without hurting film durability.",
        ifIgnored: "Poor water resistance and early blistering in the dried paint film.",
      },
      {
        point: "Min. (Clay + Extender) ≥ 2 wt% when Pigment < 51 wt%",
        reason: "Provides enough viscosity and body in low-pigment colorants stored in unstirred canisters.",
        ifIgnored: "Colorant leaks/drips from open nozzles and pigments settle, ruining dosing reproducibility.",
      },
      {
        point: "Free of polymeric binder (0% ideal; never > 5 wt%)",
        reason: "Binders form a film right at the air-exposed nozzle exit.",
        ifIgnored: "Example 10 showed adding 10% latex dropped the nozzle build-up score from 4–5 down to 2.",
      },
    ],
  },
  valspar: {
    problem:
      "When paint stores leave POS dispenser nozzles uncapped overnight (24 h+), low-VOC colorants—especially primary organic colors (Blue, Green, Red, Magenta, Yellow)—dry out and plug orifices. Adding extra humectant to stop plugging causes paint films made with clear bases to become sticky ('blocking').",
    solution:
      "Balance polyalkylene glycol humectant (PEG 300/400) + ethoxylated surfactants + reduced talc extender across the entire 11-colorant array so every colorant passes both a 24 h Sand Trail Test AND ASTM D 4946-89 Blocking Resistance ≥ 4.",
    takeaways: [
      {
        point: "Extender : Humectant < 2.0 vol (ideal ≤ 1.0–1.5 for primaries)",
        reason: "Extender (talc) absorbs/wicks liquid; keeping extender low relative to humectant keeps the tip moist for 24+ h.",
        ifIgnored: "Inorganic/organic tips crust over and plug uncapped nozzles (e.g., PB15:2 plugged in 1 h at 19.7% talc; fixed to 24 h at 11.4% talc!).",
      },
      {
        point: "(Prime Pigment + Extender) : Humectant < 5.0 vol (ideal < 3.0)",
        reason: "Total dry solids control how much liquid is available at the exposed nozzle orifice.",
        ifIgnored: "Too much total solid per humectant → rapid drying, hard plugs, spraying at an angle, or internal line ruptures.",
      },
      {
        point: "High humectant + ethoxylated surfactant lets you lower extender",
        reason: "Ethoxylated surfactants act synergistically with PEG so you need LESS total humectant to achieve 24 h open time.",
        ifIgnored: "Relying on humectant alone forces high PEG levels that make tinted clear-base paints sticky.",
      },
      {
        point: "Cap humectant for Blocking Resistance (ASTM D 4946-89 ≥ 4)",
        reason: "Clear/deep bases accept up to 9–10 vol% colorant; too much non-evaporating glycol stays in the film.",
        ifIgnored: "Two painted surfaces (like doors/windows) stick together and peel when separated.",
      },
      {
        point: "Inorganic Oxides (PR101, PY42) need 0% Talc",
        reason: "Oxides already contain high solids and naturally resist tip drying (> 24 h).",
        ifIgnored: "Adding unnecessary talc only increases drying risk and viscosity (Valspar cut PR101 talc from 5.9% → 0%).",
      },
    ],
  },
  lorama: {
    problem:
      "Conventional universal colorants relied on ethylene glycol (EG) / diethylene glycol (DEG) and APE surfactants—which are toxic/VOC. Simply replacing EG/DEG with pure PEG-400 gave poor dispersing efficiency, short open-air dry time, nozzle clogging, and froze solid in cold storage (-15 °C).",
    solution:
      "Replace EG/DEG with a low-cost, synergistic VOC-free & APE-free dispersing vehicle ('Intermediate 23A'): 8% Urea + 6% Water + 53% Glycerol + 33% PEG-400, paired with extenders to balance pigment strength and cost.",
    takeaways: [
      {
        point: "Why EG/DEG allowed higher pigment loading than PEG alone",
        reason: "EG and DEG act as both humectant AND strong wetting/dispersing solvents, allowing very high pigment loading without thick pastes.",
        ifIgnored: "Switching straight to PEG without extra surfactants/extenders yields poor wetting, high viscosity, and short open time.",
      },
      {
        point: "Pure PEG-400 freezes solid at -15 °C (72 h test)",
        reason: "PEG-400 alone crystallizes in cold climates/warehouses.",
        ifIgnored: "Colorant solidifies during winter transport or cold storage; blending Glycerol + Urea keeps it fluid.",
      },
      {
        point: "Synergy of Urea + Glycerol + PEG-400 (Intermediate 23A)",
        reason: "Achieves 14+ days open-air dry time and evaporation profile matching 60/40 EG/DEG—with zero VOC.",
        ifIgnored: "Using glycerol alone can cause tackiness and slow film drying; the balanced blend avoids that.",
      },
      {
        point: "Extender controls pigment strength, rheology & cost",
        reason: "Organics/blacks (6–10% pigment) get 28–38% extender; iron oxides (58–60% pigment) get only 0–2% extender.",
        ifIgnored: "Strong organic colorants become too thin, settle, or are too concentrated to dose accurately.",
      },
    ],
  },
  glidden: {
    problem:
      "Early 1990s tinting concentrates depended on ethylene glycol (toxic, high VOC) and nonyl phenol ethoxylates (aquatic toxicity), and manufacturers needed a drop-in zero-VOC replacement compatible with existing latex, alkyd, and zero-VOC paints.",
    solution:
      "Use linear low-MW polyethylene glycols (PEG 200–600, essentially free of volatile low-MW glycols) with shear-thinning rheology and strictly fine extender particle size.",
    takeaways: [
      {
        point: "Extender particle size ≤ 5 µm (never > 15 µm) for colorants",
        reason: "Concentrated colorants must stay suspended in unstirred canisters and pass through small metering nozzles without abrasion.",
        ifIgnored: "Coarser particles (like 2050 N at D97 = 22.1 µm) settle faster and wear out POS pump valves/seals.",
      },
      {
        point: "PVC (Pigment Volume Concentration) 20–45% preferred (max 70%)",
        reason: "Balances color strength, flowability, and shear-thinning behavior on Cowles dissolvers and sand mills.",
        ifIgnored: "Too low → weak/watery colorant; too high → poor flow and difficult milling.",
      },
      {
        point: "Keep low-MW glycol impurities (EG/DEG/TEG) < 0.2 wt%",
        reason: "Ensures true zero-VOC compliance.",
        ifIgnored: "Impure PEG grades secretly add VOCs and cause faster tip drying.",
      },
      {
        point: "Historical Caution: APG surfactant (updated by later patents)",
        reason: "Glidden (1994) used alkyl polyglycosides (APG) as a replacement for NPEs.",
        ifIgnored: "Newer Akzo Nobel patents warn APG has poor stability, high viscosity, and yellow tint—use DELTA-S 5225 instead.",
      },
    ],
  },
};

export interface LoramaRow {
  colorant: string;
  table: string;
  pigment: string;
  int23a: number;
  water: number;
  surfactantPkg: number;
  extender: number;
  naoh: number;
  other: number;
}

export const LORAMA_TABLE: LoramaRow[] = [
  { colorant: "Organic Red", table: "2.1", pigment: "7.2% PR188 + 3.0% PV19 (10.2%)", int23a: 26.0, water: 30.0, surfactantPkg: 5.2, extender: 28.0, naoh: 0.2, other: 0.4 },
  { colorant: "Black", table: "2.2", pigment: "9.0% PBk7", int23a: 24.0, water: 28.8, surfactantPkg: 8.4, extender: 29.0, naoh: 0.3, other: 0.5 },
  { colorant: "Medium Yellow", table: "2.3", pigment: "12% PY74 + 18% PY65 (30.0%)", int23a: 24.0, water: 14.6, surfactantPkg: 11.4, extender: 19.4, naoh: 0.2, other: 0.4 },
  { colorant: "Phthalo Green", table: "2.4", pigment: "10.4% PG7", int23a: 21.0, water: 21.8, surfactantPkg: 8.2, extender: 38.0, naoh: 0.2, other: 0.4 },
  { colorant: "Magenta", table: "2.5", pigment: "9.0% PR122", int23a: 23.0, water: 26.2, surfactantPkg: 8.2, extender: 33.0, naoh: 0.2, other: 0.4 },
  { colorant: "Phthalo Blue", table: "2.6", pigment: "6.4% PB15:1", int23a: 18.0, water: 35.5, surfactantPkg: 7.5, extender: 32.0, naoh: 0.2, other: 0.4 },
  { colorant: "Yellow Oxide", table: "2.7", pigment: "58.0% PY42", int23a: 17.0, water: 14.9, surfactantPkg: 7.4, extender: 2.0, naoh: 0.3, other: 0.4 },
  { colorant: "Red Oxide", table: "2.8", pigment: "60.0% PR101", int23a: 14.0, water: 19.2, surfactantPkg: 6.2, extender: 0.0, naoh: 0.2, other: 0.4 },
];
