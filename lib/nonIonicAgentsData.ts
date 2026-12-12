export type VocTier = "TIER_A" | "TIER_B" | "TIER_C";
export type PigmentFit = "INORGANIC" | "ORGANIC" | "UNIVERSAL";

export interface NonIonicAgent {
  id: string;
  grade: string;
  supplier: string;
  indiaAccess: string;
  tier: VocTier;
  tierLabel: string;
  chemicalClass: string;
  formAndActive: string;
  pigmentFit: PigmentFit;
  pigmentTargets: string;
  typicalDosage: string;
  roleAndBenefits: string;
  cautionOrBuyCheck: string;
}

export interface IndianManufacturer {
  name: string;
  location: string;
  keyChemistries: string;
  buyerNote: string;
}

export const VOC_TIER_META: Record<
  VocTier,
  { badge: string; rowTint: string; title: string; subtitle: string }
> = {
  TIER_A: {
    badge: "bg-emerald-100 text-emerald-900 border-emerald-300",
    rowTint: "bg-emerald-50/20",
    title: "Tier A — VOC-Free & APEO-Free (Safest DELTA-S Match)",
    subtitle:
      "100% active or pure water-borne polymers/surfactants with 0 added solvents (< 750 ppm / < 1–3 g/L EPA 24). Safe for zero/low-VOC POS lines.",
  },
  TIER_B: {
    badge: "bg-amber-100 text-amber-900 border-amber-300",
    rowTint: "bg-amber-50/20",
    title: "Tier B — APEO-Free · Check EPA 24 Volatiles on COA",
    subtitle:
      "Strictly APEO-free without co-solvents, based on fatty/tridecyl/secondary alcohols. Usually non-VOC under Method 24 — verify batch residual % & cloud point.",
  },
  TIER_C: {
    badge: "bg-red-100 text-red-900 border-red-300",
    rowTint: "bg-red-50/40",
    title: "Tier C — AVOID / FAILS VOC-Free or APEO-Free",
    subtitle:
      "Contains alkylphenol ethoxylates (NP/OP) or added VOC solvents (EG, Butoxyethanol, IPA, MPG). Do NOT buy for VOC-free / APEO-free POS colorants.",
  },
};

export const QUICK_BUY_PICKS = [
  {
    title: "1. Best All-Rounder Co-Wetter (With DELTA-S 5225)",
    pick: "Rhodasurf® BC-630  (or Tergitol™ 15-S-9 / 100% Active TDA-8/9)",
    tier: "APEO-Free · Valspar POS Verified (0.3–1.1 g/L VOC)",
    useFor: "PR101, PY42, Talc 2 µm, PY74, PR112 — fast dry-powder wetting & NPE-free compatibility.",
    dosage: "1.0–3.0 wt% of colorant (keep DELTA-S 5225 + Non-ionic ≤ 13 wt%).",
  },
  {
    title: "2. Hard Organics & Carbon Black Upgrade",
    pick: "TEGO® Dispers 760 W  ·  DISPERBYK®-192  ·  Dispersogen® PTS  ·  Soprophor® TS-10 / BSU",
    tier: "Tier A — Strictly VOC-Free & APEO-Free",
    useFor: "PB15:3, PG7, PR122, PR254, PV23, PBk7 — drops mill viscosity & prevents rub-out / flocculation.",
    dosage: "1.5–4.0 wt% co-dispersant/wetter alongside DELTA-S 5225 (≤ 13 wt% combined).",
  },
  {
    title: "3. Dynamic Air-Release / Anti-Microfoam Helper",
    pick: "Surfynol® 440 or 465  (or Pluronic® 17R4)",
    tier: "Tier A — 100% Active · Zero Added Solvent · APEO-Free",
    useFor: "Hard organic dry powders that trap air/foam during high-speed bead milling.",
    dosage: "0.3–0.8 wt% on batch (465 is fully water-soluble; 440 is extra low-foam).",
  },
];

export const NON_IONIC_AGENTS: NonIonicAgent[] = [
  {
    id: "tego-760w",
    grade: "TEGO® Dispers 760 W",
    supplier: "Evonik India",
    indiaAccess: "Evonik India (Mumbai / Delhi / Distributors)",
    tier: "TIER_A",
    tierLabel: "TIER A · VOC-Free & APEO-Free",
    chemicalClass: "Non-ionic polymeric wetting & dispersing agent",
    formAndActive: "~35% active in Water (pH ~8.5) · Solvent-free",
    pigmentFit: "ORGANIC",
    pigmentTargets: "PBk7 (Carbon Black), PG7, PB15:3, PR122, PR254, PV23",
    typicalDosage: "5–15% on pigment (as co-dispersant; stay ≤ 13% total surf.)",
    roleAndBenefits:
      "Delivers sharp viscosity reduction, maximum jetness/color strength, and long-term steric stability without solvents or label hazards.",
    cautionOrBuyCheck: "Note ~35% solids in water — factor its 65% water into batch DM water balance.",
  },
  {
    id: "disperbyk-192",
    grade: "DISPERBYK®-192",
    supplier: "BYK India",
    indiaAccess: "BYK India / IMCD India (Mumbai, Pune, Hubs)",
    tier: "TIER_A",
    tierLabel: "TIER A · VOC-Free & APEO-Free",
    chemicalClass: "Polyether copolymer with pigment-affinic groups (Non-ionic)",
    formAndActive: "100% active liquid · Solvent-free",
    pigmentFit: "ORGANIC",
    pigmentTargets: "Universal pigment pastes, organic concentrates & effect pigments",
    typicalDosage: "2–10% on pigment / 1–3 wt% co-wetter",
    roleAndBenefits:
      "Industry standard 100%-active VOC-free & solvent-free non-ionic polymeric stabilizer; stops flocculation cleanly.",
    cautionOrBuyCheck: "Also look at BYK-190 (slightly anionic) if testing purely water-based bases without alkyd need.",
  },
  {
    id: "dispersogen-pts",
    grade: "Dispersogen® PTS",
    supplier: "Clariant India",
    indiaAccess: "Clariant India / Azelis / Safic-Alcan India",
    tier: "TIER_A",
    tierLabel: "TIER A · VOC-Free & APEO-Free",
    chemicalClass: "Non-ionic surfactant-based wetting & dispersing polymer",
    formAndActive: "Preservative-free · Low/Zero-VOC grade",
    pigmentFit: "ORGANIC",
    pigmentTargets: "Hard Organics (PY74, PR112, PR122, PB15:3) & Carbon Black (PBk7)",
    typicalDosage: "10–30% on organic pigment alone (reduce if paired with DELTA-S)",
    roleAndBenefits:
      "High pigment solids with low free-flowing viscosity; specifically built for POS & in-plant architectural colorants.",
    cautionOrBuyCheck: "Confirm exact active % & preservative-free spec on Clariant India TDS.",
  },
  {
    id: "surfynol-440-465",
    grade: "Surfynol® 440 / Surfynol® 465",
    supplier: "Evonik India",
    indiaAccess: "Evonik India / National Distributors",
    tier: "TIER_A",
    tierLabel: "TIER A · Zero-Solvent VOC-Free & APEO-Free",
    chemicalClass: "Ethoxylated Acetylenic Diol (4 EO / 10 EO non-ionic Gemini)",
    formAndActive: "100% active liquid · No added solvent (bp ~291 °C)",
    pigmentFit: "ORGANIC",
    pigmentTargets: "Co-wetter for hydrophobic Organics, PBk7 & micro-grinds",
    typicalDosage: "0.2–0.8 wt% of total colorant",
    roleAndBenefits:
      "Drops dynamic surface tension rapidly inside dry agglomerates with near-zero foam during bead milling (465 is fully water-soluble; 440 is extra low-foam).",
    cautionOrBuyCheck: "Use 440/465 or 104 Z ONLY — NEVER buy solvent-cut Surfynol 104E/104BC/104PA.",
  },
  {
    id: "bermodol-sps",
    grade: "Bermodol® SPS 2525 / 2532 / 2543",
    supplier: "Nouryon (ex-AkzoNobel)",
    indiaAccess: "Nouryon India / Specialty Paint Importers",
    tier: "TIER_A",
    tierLabel: "TIER A · VOC-Free & APEO-Free (Patent Std.)",
    chemicalClass: "Fatty acid amide ethoxylates (Universal non-ionic stabilizers)",
    formAndActive: "High-active liquid (water/paste compatible)",
    pigmentFit: "UNIVERSAL",
    pigmentTargets: "All POS pigments (PR101, PY42, PY74, PR122, PBk7, ASP 602 / Talc)",
    typicalDosage: "1.5–7.5 wt% of batch (paired with anionic wetting agent)",
    roleAndBenefits:
      "Core stabilizers in Akzo Nobel open-nozzle POS patent (< 3 g/L VOC); bridge waterborne & alkyd base compatibility without stalactite plugging.",
    cautionOrBuyCheck: "Confirm current Nouryon India availability or equivalent coco/oleyl amide ethoxylates.",
  },
  {
    id: "pluronic-17r4",
    grade: "Pluronic® 17R4 / L-35",
    supplier: "BASF India",
    indiaAccess: "BASF India / Brenntag / Azelis India",
    tier: "TIER_A",
    tierLabel: "TIER A · VOC-Free & APEO-Free",
    chemicalClass: "EO / PO Reverse Block Copolymer (Non-ionic)",
    formAndActive: "100% active liquid",
    pigmentFit: "UNIVERSAL",
    pigmentTargets: "PY74, PB15:3, PR122, PBk7 & Extender Bases",
    typicalDosage: "1.0–6.0 wt% of batch",
    roleAndBenefits:
      "Ultra-low foam during high-speed milling; heavily proven in Valspar's US 8,822,580 POS tables for nozzle stability.",
    cautionOrBuyCheck: "Does not give strong dispersing torque alone — always pair with DELTA-S 5225.",
  },
  {
    id: "soprophor-ts10",
    grade: "Soprophor® TS-10 / BSU  &  Emulsogen® TS 160",
    supplier: "Syensqo (Solvay) / Clariant India",
    indiaAccess: "Syensqo / Clariant / Azelis / Mumbai & Gujarat hubs",
    tier: "TIER_A",
    tierLabel: "TIER A · APEO-Free & Non-Volatile",
    chemicalClass: "Tristyrylphenol (TSP) Ethoxylates",
    formAndActive: "100% active / viscous liquid (~13 HLB)",
    pigmentFit: "ORGANIC",
    pigmentTargets: "PB15:3, PG7, PR122, PR254, PV23, PY74 (rub-out prone colors)",
    typicalDosage: "1.0–4.0 wt% of batch (co-stabilizer)",
    roleAndBenefits:
      "Bulky 3-styrene aromatic anchor locks tightly onto hydrophobic organic crystals, stopping flocculation and base-paint color rub-out (ΔE).",
    cautionOrBuyCheck: "Insist on neat / water grade (avoid agro versions containing aromatic hydrocarbon solvents).",
  },
  {
    id: "rhodasurf-bc630",
    grade: "Rhodasurf® BC-630",
    supplier: "Syensqo (Solvay)",
    indiaAccess: "Syensqo India / Azelis / Specialty Distributors",
    tier: "TIER_B",
    tierLabel: "TIER B · APEO-Free · ~0.3–1.1 g/L VOC in Valspar",
    chemicalClass: "Tridecyl Alcohol Ethoxylate (TDA, non-ionic)",
    formAndActive: "100% active liquid",
    pigmentFit: "UNIVERSAL",
    pigmentTargets: "PR101, PY42, Talc 2 µm, PB15:3, PY74",
    typicalDosage: "1.0–5.0 wt% of batch",
    roleAndBenefits:
      "Proven NPE-free workhorse in Valspar US 8,822,580 reformulations — replaces higher-VOC surfactants cleanly while preventing tip crusting.",
    cautionOrBuyCheck: "Check EPA Method 24 % non-volatile on batch TDS to confirm minimal trace free alcohol.",
  },
  {
    id: "tergitol-15s9",
    grade: "Tergitol™ 15-S-9  /  TMN-100X",
    supplier: "Dow Chemical",
    indiaAccess: "K.K. Chem India / Brenntag India / Dow Distributors",
    tier: "TIER_B",
    tierLabel: "TIER B · APEO-Free · Check EPA 24 Volatiles",
    chemicalClass: "Secondary / Branched Alcohol Ethoxylate",
    formAndActive: "100% or 90% active (check TMN aqueous cut)",
    pigmentFit: "INORGANIC",
    pigmentTargets: "PR101, PY42, PW6, Talc, plus easy/medium organics (PY74, PR112)",
    typicalDosage: "1.0–3.0 wt% of batch",
    roleAndBenefits:
      "Very fast wetting of dry mineral pigments and talc; direct biodegradable replacement for banned NP-9 / NP-10.",
    cautionOrBuyCheck: "Request Dow Method 24 data; confirm cloud point (~60 °C for 15-S-9) fits summer storage.",
  },
  {
    id: "lutensol-to8",
    grade: "Lutensol® TO 8  (prefer over XP-50)",
    supplier: "BASF India",
    indiaAccess: "BASF India / Nationwide Distributors",
    tier: "TIER_B",
    tierLabel: "TIER B · APEO-Free · High Flash >130 °C",
    chemicalClass: "Saturated Isotridecyl Alcohol Ethoxylate (8 EO)",
    formAndActive: "100% active liquid (< 0.1 hPa vapor pressure)",
    pigmentFit: "INORGANIC",
    pigmentTargets: "Inorganic oxides, Kaolin/Talc slurries, PY74",
    typicalDosage: "1.0–3.0 wt% of batch",
    roleAndBenefits:
      "Reliable commodity-scale alcohol ethoxylate for pigment & extender pre-wetting.",
    cautionOrBuyCheck: "Prefer 8+ EO grades (TO 8) over shorter Guerbet cuts (XP-50) for lowest EPA 24 weight loss.",
  },
  {
    id: "indian-neat-tda-fae",
    grade: "Domestic 100% Active TDA / FAE / TSP Ethoxylates",
    supplier: "Sterling, Viswaat, Galaxy, Harmony (Additive EM), Venus",
    indiaAccess: "Direct factories across Mumbai, Vapi, Ankleshwar, Goa",
    tier: "TIER_B",
    tierLabel: "TIER B · APEO-Free ONLY IF Ordered Neat (0% Solvent)",
    chemicalClass: "Fatty / Tridecyl Alcohol Ethoxylates & Tristyrylphenol Ethoxylates",
    formAndActive: "Must specify 100% active OR Water-only (NO MPG/IPA/EG)",
    pigmentFit: "UNIVERSAL",
    pigmentTargets: "PR101, PY42, Talc Extender Bases & Co-wetting Organics",
    typicalDosage: "1.0–3.0 wt% of batch",
    roleAndBenefits:
      "Fast local delivery, easy drum quantities, and 30–50% lower raw material cost than imported specialties.",
    cautionOrBuyCheck: "Mandatory RFQ note: '100% APEO/NPEO-free, 0% added glycol/solvent, provide Method 24 / GC VOC sheet.'",
  },
  {
    id: "avoid-apeo",
    grade: "NP-9 / NP-10 · IGEPAL® CO-630 · Triton™ X-100 · Unitop-100 / X-100",
    supplier: "Various local traders",
    indiaAccess: "Widely sold locally unless you ask specifically for APEO-free",
    tier: "TIER_C",
    tierLabel: "TIER C · FAILS — Contains Banned APEO / NPEO",
    chemicalClass: "Nonylphenol / Octylphenol Ethoxylates",
    formAndActive: "100% liquid or aqueous",
    pigmentFit: "UNIVERSAL",
    pigmentTargets: "N/A — DO NOT USE in eco-compliant POS systems",
    typicalDosage: "0 wt% (Avoid)",
    roleAndBenefits: "Historically cheap strong wetters, now phased out globally for aquatic toxicity.",
    cautionOrBuyCheck: "Ask specifically to replace NP-9/Unitop-100 with TDA-8/9 or Secondary Alcohol Ethoxylates.",
  },
  {
    id: "avoid-solvent-surfynol",
    grade: "Surfynol® 104E / 104BC / 104PA · MPG-diluted Local Wetters",
    supplier: "Various",
    indiaAccess: "Commonly stocked industrial variants",
    tier: "TIER_C",
    tierLabel: "TIER C · FAILS — Contains VOC Carrier Solvents",
    chemicalClass: "Solvent-diluted Acetylenic Diols or Blended Surfactants",
    formAndActive: "Cut with Ethylene Glycol (104E), Butoxyethanol (104BC), IPA (104PA), or MPG",
    pigmentFit: "ORGANIC",
    pigmentTargets: "N/A — DO NOT USE for VOC-free POS colorants",
    typicalDosage: "0 wt% (Avoid)",
    roleAndBenefits: "Pre-liquefied with volatile solvents for ease of pouring.",
    cautionOrBuyCheck: "Switch to Surfynol 440, 465, or 104 Z to stay truly solvent-free and VOC-free.",
  },
];

export const INDIAN_MANUFACTURERS: IndianManufacturer[] = [
  {
    name: "Sterling Auxiliaries Pvt. Ltd.",
    location: "Mumbai / Gujarat",
    keyChemistries: "Fatty Alcohol Ethoxylates, EO/PO Alkoxylates, Tristyrylphenol (TSP) Ethoxylates",
    buyerNote: "Good domestic alternative for both alcohol ethoxylates and TSP organic stabilizers.",
  },
  {
    name: "Unitop Chemicals Pvt. Ltd. (Rossari Biotech)",
    location: "Mumbai / Dahej / Silvassa",
    keyChemistries: "Tridecyl & Fatty Alcohol Ethoxylates, custom pigment wetter-dispersants",
    buyerNote: "Avoid legacy alkylphenol codes (Unitop-100 / X-100); request APEO-free alcohol ethoxylate grades.",
  },
  {
    name: "Viswaat Chemicals Ltd.",
    location: "Navi Mumbai / Ambernath",
    keyChemistries: "Fatty Alcohol Ethoxylates, Tridecyl Alcohol Ethoxylates, pigment grinding wetters",
    buyerNote: "Dedicated coating & pigment-processing surfactant lines in drum/IBC quantities.",
  },
  {
    name: "Galaxy Surfactants Ltd.",
    location: "Navi Mumbai / Taloja / Tarapur",
    keyChemistries: "Linear Fatty Alcohol Ethoxylates (bio-based C12–C14 / C12–C18 EO cuts)",
    buyerNote: "High batch consistency; strong for large-volume extender & inorganic oxide wetting.",
  },
  {
    name: "Venus Ethoxyethers / Esteem Industries",
    location: "Goa / Maharashtra",
    keyChemistries: "APEO-free modified alcohol ethoxylates & polymeric tinter co-dispersants",
    buyerNote: "Tailored directly for Indian tinter & aqueous pigment paste formulators.",
  },
  {
    name: "Harmony Additives Pvt. Ltd.",
    location: "Mumbai, Maharashtra",
    keyChemistries: "APEO-free alkoxylated fatty alcohol wetting agents (Additive EM series)",
    buyerNote: "Biodegradable, low-foam coating/ink wetting additives without VOC solvents.",
  },
];

export const BUYER_RFQ_CHECKLIST = [
  {
    check: "1. Confirm 'APEO-Free / NPEO-Free' in Writing",
    why: "Many cheap generic wetters in India still contain NP-9 / OPE — verify TDS + COA clearly states 0% APEO.",
  },
  {
    check: "2. Confirm '0% Added Solvent / Glycol' (Method 24 or ISO 11890-2)",
    why: "Ensure 100% active OR pure water only — no hidden MPG, EG, IPA, or butyl glycol that voids VOC-free claims.",
  },
  {
    check: "3. Check Cloud Point (> 50–60 °C) & HLB (12–15)",
    why: "Too low a cloud point causes haze/separation when bead mill temperature hits ~40 °C or during hot Indian summers.",
  },
  {
    check: "4. Keep Total (DELTA-S 5225 + Non-Ionic) ≤ 13 wt% of Colorant",
    why: "Akzo Nobel patent shows > 13 wt% combined surfactant ruins dried paint water resistance and causes blistering.",
  },
];
