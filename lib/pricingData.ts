import { PIDIFINE_PASTES } from "./pidifineData";

export type PricingCategory =
  | "Pidifine Paste"
  | "Dispersant & Wetting"
  | "Defoamer"
  | "Thickener & Clay"
  | "Pigment & Extender"
  | "Humectant & Carrier"
  | "Alkali & Biocide"
  | "Slip & Surface Additive";

export type PriceQuoteStatus = "Quoted / Invoiced" | "Pending Quote";

export interface MaterialPriceRecord {
  _id?: string;
  slug: string;
  code: string;
  name: string;
  category: PricingCategory;
  originalCompany: string; // Original manufacturer / brand (e.g. "Pidilite (Pidifine)", "Elementis", "Harmony Additives")
  pigmentOrSpec: string;
  supplier: string;
  packSizeKg: number | null;
  packNote: string;
  baseRatePerKg: number | null; // Excl. GST in INR (₹/kg)
  gstPct: number; // default 18
  quoteStatus: PriceQuoteStatus;
  invoiceOrRef: string;
  quotedDate: string;
  sourceDocPath: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export const PRICING_CATEGORIES: ReadonlyArray<PricingCategory> = [
  "Dispersant & Wetting",
  "Defoamer",
  "Thickener & Clay",
  "Pidifine Paste",
  "Pigment & Extender",
  "Slip & Surface Additive",
  "Humectant & Carrier",
  "Alkali & Biocide",
];

export const PRICING_CATEGORY_LABELS: Record<PricingCategory, string> = {
  "Dispersant & Wetting": "Surfactants, Wetting & Dispersants",
  Defoamer: "Defoamers",
  "Thickener & Clay": "Thickeners & Rheology Clays",
  "Pidifine Paste": "Pidifine Pigment Pastes",
  "Pigment & Extender": "Pigments & Extenders",
  "Slip & Surface Additive": "Slip & Surface Additives",
  "Humectant & Carrier": "Humectants & Carriers",
  "Alkali & Biocide": "Alkali & Biocide",
};

export function getPricingCategoryLabel(cat: PricingCategory): string {
  return PRICING_CATEGORY_LABELS[cat] || cat;
}

export function inferOriginalCompany(item: {
  originalCompany?: string;
  code?: string;
  name?: string;
  supplier?: string;
  category?: string;
}): string {
  if (item.originalCompany && item.originalCompany.trim()) {
    return item.originalCompany.trim();
  }
  const haystack = `${item.code || ""} ${item.name || ""} ${item.supplier || ""}`.toLowerCase();
  if (item.category === "Pidifine Paste" || /pidifine|pidicryl|pidilite/.test(haystack)) {
    return "Pidilite (Pidifine)";
  }
  if (/harmony|wd\s*5235|df\s*5118|df\s*5196|df\s*5796/.test(haystack)) {
    return "Harmony Additives";
  }
  if (/elementis|nuosperse|bentone|rheolate|dapro/.test(haystack)) {
    return "Elementis";
  }
  if (/disperbyk|\bbyk\b/.test(haystack)) {
    return "BYK";
  }
  if (/evonik|\btego\b|foamex|viscoplus/.test(haystack)) {
    return "Evonik";
  }
  if (/delta-s|delta specialties/.test(haystack)) {
    return "Delta Specialties";
  }
  if (/add-6245|add additives/.test(haystack)) {
    return "ADD Additives";
  }
  if (/attagel|\bbasf\b/.test(haystack)) {
    return "BASF";
  }
  if (/himadri|coloren|printex|orion/.test(haystack)) {
    return "Himadri / Orion";
  }
  if (/levaslip|borchers/.test(haystack)) {
    return "Borchers / Specialty";
  }
  if (/hawk|silveron/.test(haystack)) {
    return "Hawk / Silveron";
  }
  if (/micron talc|talc-/.test(haystack)) {
    return "Micron Talc";
  }
  return item.supplier?.trim() || "Industrial / Local";
}

export const PRICING_SOURCE_DOCS = [
  {
    title: "Rangsangam Tax Invoice #RINC/25-26/1949 (13-Dec-2025)",
    supplier: "Rangsangam Inc, Secunderabad",
    summary: "Pidifine Pink (P-722) @ ₹900/kg + 18% GST · Pidifine Yellow (P-783) @ ₹600/kg + 18% GST (5 kg packs, Ex Godown)",
    path: "/PDFs/prices/Rangsangam-13-12-25.pdf",
    badge: "INVOICE · 13-DEC-25",
  },
  {
    title: "Rangsangam Tax Invoice #RINC/25-26/1872 (04-Dec-2025)",
    supplier: "Rangsangam Inc, Secunderabad",
    summary: "Pidifine Violet (P-791) @ ₹720/kg + 18% GST · Pidifine Red (P-748) @ ₹520/kg + 18% GST (5 kg packs, Ex Godown)",
    path: "/PDFs/prices/rangsangam-04-12-25.pdf",
    badge: "INVOICE · 04-DEC-25",
  },
  {
    title: "Handwritten Market Rate Sheet (26-Dec-2026)",
    supplier: "Elementis · BYK · Himadri · Lab Notes",
    summary: "FX 7600 W ₹610 · FX 600 ₹730 · FN 265 ₹900 · Rheolate HX 6050 ₹410 · Himadri Coloren 45 ₹310 · Hawk/Silveron HEC ₹500 · Levaslip 879 ₹3,200 · DAPRO AP 7010 ₹300 · FA 179 ₹900 · Bentone WBS ₹230/₹275",
    path: "/PDFs/prices/WhatsApp Image 2026-12-26 at 09.31.28.jpeg",
    badge: "RATE SHEET · 26-DEC-26",
  },
];

// Confirmed Rangsangam invoice prices keyed by Pidifine ID
const PIDIFINE_QUOTED_PRICES: Record<
  string,
  {
    baseRatePerKg: number;
    gstPct: number;
    packSizeKg: number;
    packNote: string;
    supplier: string;
    invoiceOrRef: string;
    quotedDate: string;
    sourceDocPath: string;
    notes: string;
  }
> = {
  P783: {
    baseRatePerKg: 600,
    gstPct: 18,
    packSizeKg: 5,
    packNote: "5 kg pack (Ex Godown)",
    supplier: "Rangsangam Inc (Secunderabad)",
    invoiceOrRef: "RINC/25-26/1949 (HSN 32041719)",
    quotedDate: "2025-12-13",
    sourceDocPath: "/PDFs/prices/Rangsangam-13-12-25.pdf",
    notes: "5 kg = ₹3,000 base + ₹540 GST (18%) = ₹3,540 landed (₹708/kg incl. GST).",
  },
  P791: {
    baseRatePerKg: 720,
    gstPct: 18,
    packSizeKg: 5,
    packNote: "5 kg pack (Ex Godown)",
    supplier: "Rangsangam Inc (Secunderabad)",
    invoiceOrRef: "RINC/25-26/1872 (HSN 32041740)",
    quotedDate: "2025-12-04",
    sourceDocPath: "/PDFs/prices/rangsangam-04-12-25.pdf",
    notes: "5 kg = ₹3,600 base + ₹648 GST (18%) = ₹4,248 landed (₹849.60/kg incl. GST).",
  },
  P748: {
    baseRatePerKg: 520,
    gstPct: 18,
    packSizeKg: 5,
    packNote: "5 kg pack (Ex Godown)",
    supplier: "Rangsangam Inc (Secunderabad)",
    invoiceOrRef: "RINC/25-26/1872 (HSN 32041739)",
    quotedDate: "2025-12-04",
    sourceDocPath: "/PDFs/prices/rangsangam-04-12-25.pdf",
    notes: "5 kg = ₹2,600 base + ₹468 GST (18%) = ₹3,068 landed (₹613.60/kg incl. GST).",
  },
};

type SeedPriceInput = Omit<
  MaterialPriceRecord,
  "_id" | "originalCompany" | "createdAt" | "updatedAt"
> & {
  originalCompany?: string;
};

const OTHER_SEED_PRICES: SeedPriceInput[] = [
  // Extra Pidifine grade found on Rangsangam Invoice 13-Dec-25 (not in original 12-grade TDS folder)
  {
    slug: "pidifine-p722-pink",
    code: "P 722",
    name: "Pidifine Pink Fine Paste (P-722)",
    category: "Pidifine Paste",
    pigmentOrSpec: "Magenta / Pink (HSN 32041739)",
    supplier: "Rangsangam Inc (Secunderabad)",
    packSizeKg: 5,
    packNote: "5 kg pack (Ex Godown)",
    baseRatePerKg: 900,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "RINC/25-26/1949",
    quotedDate: "2025-12-13",
    sourceDocPath: "/PDFs/prices/Rangsangam-13-12-25.pdf",
    notes: "5 kg = ₹4,500 base + ₹810 GST (18%) = ₹5,310 landed (₹1,062/kg incl. GST).",
  },

  // Dispersants, Wetting & Surface Additives (Quoted + Library)
  {
    slug: "price-delta-s-5225",
    code: "DELTA-S 5225",
    name: "DELTA-S® 5225 Universal Dispersant",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "> 98% Active Fatty-Acid Polymer · Universal Benchmark",
    supplier: "Delta Specialties (India)",
    packSizeKg: null,
    packNote: "60 kg / 200 kg drum (Standard)",
    baseRatePerKg: 1050,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Direct Quote (₹1,050 + GST)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/delta/DELTA-S 5225 tds_eng.pdf",
    notes: "Core project benchmark dispersant (₹1,239/kg incl. 18% GST). Pre-neutralize 10:1.5 with 25% NaOH.",
  },
  {
    slug: "price-disperbyk-2061",
    code: "DISPERBYK-2061",
    name: "DISPERBYK®-2061 (Universal Organics & Carbon Black)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "100% Active Modified Polyether · VOC/APEO-Free",
    supplier: "BYK India Pvt. Ltd. (Thane)",
    packSizeKg: null,
    packNote: "Commercial Quote",
    baseRatePerKg: 1950,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Direct Quote (₹1,950 + GST)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/surfactants/BYK/2060 based/TDS_DISPERBYK-2061_EN.pdf",
    notes: "₹2,301/kg incl. 18% GST. Universal organic & carbon black concentrates.",
  },
  {
    slug: "price-disperbyk-2062",
    code: "DISPERBYK-2062",
    name: "DISPERBYK®-2062 (Universal Inorganics Salt Copolymer)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "100% Active Copolymer Salt · VOC/APEO-Free",
    supplier: "BYK India Pvt. Ltd. (Thane)",
    packSizeKg: null,
    packNote: "Commercial Quote",
    baseRatePerKg: 1750,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Direct Quote (₹1,750 + GST)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/surfactants/BYK/2060 based/TDS_DISPERBYK-2062_EN.pdf",
    notes: "₹2,065/kg incl. 18% GST. Universal inorganic concentrates.",
  },
  {
    slug: "price-disperbyk-190",
    code: "DISPERBYK-190",
    name: "DISPERBYK®-190 (Waterborne Binder-Free Benchmark)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "40% Active SMA Copolymer in Water · VOC-Free",
    supplier: "BYK India Pvt. Ltd. (Thane)",
    packSizeKg: null,
    packNote: "Commercial Quote",
    baseRatePerKg: 1550,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Direct Quote (₹1,550 + GST)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/surfactants/BYK/TDS_DISPERBYK-190_EN.pdf",
    notes: "₹1,829/kg incl. 18% GST. Pure water grind only (no binders/amines/glycols).",
  },
  {
    slug: "price-nuosperse-fx-7600w",
    code: "NUOSPERSE FX 7600 W",
    name: "NUOSPERSE® FX 7600 W (New Pigment Paste Sample)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "New Elementis Market Product · Polymeric Paste Dispersant",
    supplier: "Elementis Specialties",
    packSizeKg: 25,
    packNote: "25 kg pack (Lab sample in hand)",
    baseRatePerKg: 610,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Rate Sheet + Lab Sample",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/prices/WhatsApp Image 2026-12-26 at 09.31.28.jpeg",
    notes: "New market product sample for pigment pastes @ ₹610/kg + GST (25 kg pack). Very cost-competitive vs imports!",
  },
  {
    slug: "price-nuosperse-fn-265",
    code: "NUOSPERSE FN 265",
    name: "NUOSPERSE® FN 265 (APE-Free Non-Ionic Wetter)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "90% Active Non-Ionic NP-10E Replacement",
    supplier: "Elementis Specialties",
    packSizeKg: 200,
    packNote: "200 kg drum",
    baseRatePerKg: 900,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Rate Sheet (₹900/kg, 200 kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/surfactants/Elementis/NUOSPERSE_FN_265.pdf",
    notes: "1:1 alternative to FN 260; foam-destabilizing nonionic wetting agent.",
  },
  {
    slug: "price-nuosperse-fx-600",
    code: "NUOSPERSE FX 600",
    name: "NUOSPERSE® FX 600 (Polymeric Millbase Dispersant)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "~25% Active Multifunctional Polymer · VOC-Free",
    supplier: "Elementis Specialties",
    packSizeKg: null,
    packNote: "Standard drum quote",
    baseRatePerKg: 730,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Rate Sheet (₹730/kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/surfactants/Elementis/NUOSPERSE_FX_600.pdf",
    notes: "Millbase viscosity reducer; pairs with FX 365 for WB industrial & gloss paints.",
  },
  {
    slug: "price-nazin-fa-179",
    code: "FA 179 (Nazin)",
    name: "Nazin / Elementis FA 179 (0.2% Dosage)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "Color Acceptance / Wetting Additive (0.2% dosage)",
    supplier: "Elementis / Distributor Sheet",
    packSizeKg: 25,
    packNote: "25 kg pack",
    baseRatePerKg: 900,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Rate Sheet (₹900/kg, 25 kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/prices/WhatsApp Image 2026-12-26 at 09.31.28.jpeg",
    notes: "Handwritten note: 0.2% dosage @ ₹900/kg + GST in 25 kg pack.",
  },
  {
    slug: "price-levaslip-879",
    code: "LEVASLIP 879",
    name: "Levaslip® 879 (Polysiloxane Surface Slip / Leveling)",
    category: "Slip & Surface Additive",
    pigmentOrSpec: "Polysiloxane Surface Control & Slip Agent",
    supplier: "Elementis / Borchers / Specialty Quote",
    packSizeKg: 25,
    packNote: "25 kg pack",
    baseRatePerKg: 3200,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Direct Quote + Rate Sheet (25 kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/prices/WhatsApp Image 2026-12-26 at 09.31.28.jpeg",
    notes: "₹3,200/kg + 18% GST = ₹3,776/kg incl. GST (25 kg pack; 0.1% dosage noted in sheet).",
  },
  {
    slug: "price-add-6245",
    code: "ADD-6245",
    name: "ADD-6245 Universal VOC-Free Dispersant",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "100% Active Fatty-Acid Polymer",
    supplier: "ADD Additives BV (Netherlands)",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Delta_ADD/ADD/TDS-ADD-6245.pdf",
    notes: "Update once distributor quote arrives.",
  },
  {
    slug: "price-disperbyk-2060",
    code: "DISPERBYK-2060",
    name: "DISPERBYK®-2060 (Universal Inorganics & Effect)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "> 95% Active Copolymer · APEO-Free",
    supplier: "BYK India Pvt. Ltd. (Thane)",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/BYK/2060 based/TDS_DISPERBYK-2060_EN.pdf",
    notes: "Ask BYK India for current ₹/kg rate alongside 2061 & 2062.",
  },
  {
    slug: "price-nuosperse-fn-260",
    code: "NUOSPERSE FN 260",
    name: "NUOSPERSE® FN 260 (Non-Ionic NP-10E Replacement)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "100% Active · Priority #1 Elementis List",
    supplier: "Elementis Specialties",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Elementis/NUOSPERSE_FN_260.pdf",
    notes: "Primary nonionic wetter in Elementis Route A; FN 265 (₹900/kg) is 1:1 substitute.",
  },
  {
    slug: "price-nuosperse-fx-610",
    code: "NUOSPERSE FX 610",
    name: "NUOSPERSE® FX 610 (Universal Co-Dispersant)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "25% Active NO-VOC Polymer",
    supplier: "Elementis Specialties",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Elementis/NUOSPERSE_FX_610.pdf",
    notes: "Pairs with FN 260 + 2008 in Elementis Route A Universal.",
  },
  {
    slug: "price-nuosperse-2000",
    code: "NUOSPERSE 2000",
    name: "NUOSPERSE® 2000 (Dispersant + Humectant Hybrid)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "73% Active NO-VOC Carrier + Dispersant",
    supplier: "Elementis Specialties",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Elementis/NUOSPERSE_2000.pdf",
    notes: "Standalone Universal Route B (replaces glycol completely at 15%).",
  },
  {
    slug: "price-nuosperse-2008",
    code: "NUOSPERSE 2008",
    name: "NUOSPERSE® 2008 (Electro-Neutral Alkyd Bridge)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "100% Active NO-VOC Bridge",
    supplier: "Elementis Specialties",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Elementis/NUOSPERSE_2008.pdf",
    notes: "Essential solvent-alkyd compatibility bridge in Route A.",
  },
  {
    slug: "price-tego-dispers-750w",
    code: "TEGO DISPERS 750W",
    name: "TEGO® Dispers 750 W (Polymeric Dispersant)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "40% Active · Evonik India / DKSH",
    supplier: "Evonik India / DKSH",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Evonik/TDS_SDS/Dispers_750_W_TDS_EN_EN_TDS_PV_52006890_en_GB_WORLD.pdf",
    notes: "Update quote when Evonik pricing arrives.",
  },
  {
    slug: "price-tego-dispers-760w",
    code: "TEGO DISPERS 760W",
    name: "TEGO® Dispers 760 W (Non-Ionic Co-Dispersant)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "35% Active · Evonik India / DKSH",
    supplier: "Evonik India / DKSH",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Evonik/TDS_SDS/Dispers_760_W_TDS_EN_EN_TDS_PV_52006226_en_GB_WORLD.pdf",
    notes: "Required 1:1 co-dispersant with 750 W on Carbon Blacks.",
  },
  {
    slug: "price-pidicryl-6300j",
    code: "PIDICRYL 6300 J",
    name: "Pidicryl 6300 J (Sodium Polyacrylate Dispersant)",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "45% Solids Inorganic/Talc Dispersant",
    supplier: "Pidilite Industries",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/pidilite,harmony ingredients/Pidicryl 6300 J - TDS (1).pdf",
    notes: "Inorganic Talc/TiO₂ dispersant.",
  },
  {
    slug: "price-harmony-wd-5235",
    code: "WD 5235",
    name: "Harmony Additive WD 5235",
    category: "Dispersant & Wetting",
    pigmentOrSpec: "40–45% Sulfonate/Carboxylate Dispersant",
    supplier: "Harmony Additives",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/pidilite,harmony ingredients/TDS_-_ADDITIVE_WD_5235.PDF",
    notes: "Local Harmony inorganic dispersant.",
  },

  // Defoamers (Quoted + Library)
  {
    slug: "price-byk-022",
    code: "BYK-022",
    name: "BYK-022 (VOC-Free Silicone/Polyglycol Defoamer)",
    category: "Defoamer",
    pigmentOrSpec: "VOC-Free (< 1,500 ppm) · High-Shear Grind",
    supplier: "BYK India Pvt. Ltd. (Thane)",
    packSizeKg: null,
    packNote: "Commercial Quote",
    baseRatePerKg: 1750,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Direct Quote (₹1,750 + GST)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/Defoamers/TDS__BYK-022__EN.pdf",
    notes: "₹2,065/kg incl. 18% GST. Add in Stage A high-shear Talc grind.",
  },
  {
    slug: "price-dapro-ap-7010",
    code: "DAPRO AP 7010",
    name: "DAPRO® AP 7010 (Mineral Oil + Wax Defoamer)",
    category: "Defoamer",
    pigmentOrSpec: "≥ 96% Active · 170 kg Barrel",
    supplier: "Elementis Specialties",
    packSizeKg: 170,
    packNote: "170 kg barrel",
    baseRatePerKg: 300,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Rate Sheet (₹300/kg, 170 kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/Defoamers/Defoamer_DAPRO_AP_7010_TDS_E.pdf",
    notes: "Matte/higher PVC waterborne systems (skip for high-gloss POS; good economy option @ ₹354/kg incl. GST).",
  },
  {
    slug: "price-tego-foamex-810",
    code: "FOAMEX 810",
    name: "TEGO® Foamex 810 (Universal Grind Defoamer)",
    category: "Defoamer",
    pigmentOrSpec: "100% Active · Lab Sample in Hand",
    supplier: "Evonik India / DKSH",
    packSizeKg: null,
    packNote: "Lab sample · pending ₹/kg",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Lab Sample",
    quotedDate: "",
    sourceDocPath: "/PDFs/Defoamers/TEGO Foamex 810_EVONIK_TDS.pdf",
    notes: "#1 Universal Stage-A grind defoamer sample in lab; awaiting India price quote.",
  },
  {
    slug: "price-tego-foamex-16",
    code: "FOAMEX 16",
    name: "TEGO® Foamex 16 (Waterborne Gloss Defoamer)",
    category: "Defoamer",
    pigmentOrSpec: "100% Active · Zero-D4 SDS · Sample in Hand",
    supplier: "Evonik India / DKSH",
    packSizeKg: null,
    packNote: "Lab sample · pending ₹/kg",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Lab Sample",
    quotedDate: "",
    sourceDocPath: "/PDFs/Defoamers/TDS TEGO Foamex_16_TDS_EN_EN_TDS_PV_52056570_en_GB_WORLD.pdf",
    notes: "#1 Waterborne gloss-safe sample in lab; awaiting India price quote.",
  },
  {
    slug: "price-harmony-df-51181",
    code: "DF 51181 / 5118",
    name: "Harmony Additive DF 51181 (Mineral Oil Defoamer — In Stock)",
    category: "Defoamer",
    pigmentOrSpec: "100% Active Mineral Oil + Alcohol Ethoxylate · SG 0.82",
    supplier: "Harmony Additives",
    packSizeKg: null,
    packNote: "Large pack in stock",
    baseRatePerKg: 234,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Direct Quote (₹234 + GST)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/Defoamers/TDS_-_ADDITIVE_DF_51181.PDF",
    notes: "₹234/kg + 18% GST = ₹276.12/kg incl. GST. Mineral oil defoamer in stock; ask Harmony for DF 5196 & DF 5796 quotes too.",
  },
  {
    slug: "price-harmony-df-5196",
    code: "DF 5196",
    name: "Harmony Additive DF 5196 (Organomodified Silicone)",
    category: "Defoamer",
    pigmentOrSpec: "Best Local Organomodified Indian Defoamer",
    supplier: "Harmony Additives",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/Defoamers/TDS_-_ADDITIVE_DF_5196.PDF",
    notes: "Recommended Indian local upgrade for raw pigment bead milling.",
  },

  // Thickeners & Rheology Clays (Quoted + Library)
  {
    slug: "price-bentone-wbs",
    code: "BENTONE WBS",
    name: "Bentone® WBS (Pure White Smectite Clay)",
    category: "Thickener & Clay",
    pigmentOrSpec: "100% Active Smectite · Used @ 8% Pre-Gel (1.6% in Talc Base)",
    supplier: "Elementis Specialties",
    packSizeKg: 25,
    packNote: "25 kg bag",
    baseRatePerKg: 275,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Latest Quote ₹275 + GST (Prev note ₹230/kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/Raw Materials/BENTONE_WBS.pdf",
    notes: "₹324.50/kg incl. 18% GST at latest ₹275/kg quote (earlier 25 kg sheet note listed ₹230/kg @ 0.3% in paint). At 1.6% dose in 40% Talc Base = ₹5.19/kg base clay cost!",
  },
  {
    slug: "price-rheolate-hx-6050",
    code: "RHEOLATE HX 6050",
    name: "RHEOLATE® HX 6050 (Associative Low-Shear Thickener)",
    category: "Thickener & Clay",
    pigmentOrSpec: "200 kg barrel (Note on sheet: vs FX 1070 PU thickener)",
    supplier: "Elementis Specialties",
    packSizeKg: 200,
    packNote: "200 kg barrel",
    baseRatePerKg: 410,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Rate Sheet (₹410/kg, 200 kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/prices/WhatsApp Image 2026-12-26 at 09.31.28.jpeg",
    notes: "₹410/kg + 18% GST = ₹483.80/kg incl. GST (200 kg barrel).",
  },
  {
    slug: "price-hawk-silveron-hec",
    code: "HAWK / SILVERON HEC",
    name: "Hawk / Silveron HEC (Low-Viscosity Cellulosic, 0.1% dose)",
    category: "Thickener & Clay",
    pigmentOrSpec: "Low-Viscosity HEC · ⚠️ Omit for A3-Max / Universal POS",
    supplier: "Market Quote (Rate Sheet)",
    packSizeKg: null,
    packNote: "Market quote",
    baseRatePerKg: 500,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Rate Sheet (₹500/kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/prices/WhatsApp Image 2026-12-26 at 09.31.28.jpeg",
    notes: "₹500/kg + 18% GST (₹590/kg incl. GST). Akzo EP2716721A1 mandates 0% HEC for Universal POS & A3-Max; keep only for closed non-universal paints.",
  },
  {
    slug: "price-attagel-50",
    code: "ATTAGEL 50",
    name: "Attagel® 50 (Attapulgite Thickener Clay)",
    category: "Thickener & Clay",
    pigmentOrSpec: "Hydrated Magnesium Aluminum Silicate",
    supplier: "BASF",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/Raw Materials/thickners/Attagel+50_TDS_30329508_EN.pdf",
    notes: "AkzoNobel patent clay reference.",
  },
  {
    slug: "price-rheolate-fx-1070",
    code: "RHEOLATE FX 1070",
    name: "RHEOLATE® FX 1070 (40% PU High-Shear NiSAT)",
    category: "Thickener & Clay",
    pigmentOrSpec: "NO-VOC Urethane Thickener (0.5–3.0%)",
    supplier: "Elementis Specialties",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Elementis/RHEOLATE_FX_1070.pdf",
    notes: "Recommended Elementis Top-5 rheology modifier.",
  },
  {
    slug: "price-viscoplus-3030",
    code: "VISCOPLUS 3030",
    name: "TEGO® ViscoPlus 3030 (60% Non-Ionic PU Thickener)",
    category: "Thickener & Clay",
    pigmentOrSpec: "APEO/Tin-Free Pseudoplastic Thickener",
    supplier: "Evonik India / DKSH",
    packSizeKg: null,
    packNote: "Pending quote",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "Reference TDS",
    quotedDate: "",
    sourceDocPath: "/PDFs/surfactants/Evonik/TDS_SDS/ViscoPlus_3030_TDS_EN_EN_TDS_PV_52006753_en_GB_WORLD.pdf",
    notes: "Used across Evonik 12-pigment master concentrates.",
  },

  // Pigments, Extenders & Carriers
  {
    slug: "price-himadri-coloren-45",
    code: "COLOREN 45 / PRINTEX 35",
    name: "Himadri Coloren 45 / Printex 35 (Carbon Black Powder)",
    category: "Pigment & Extender",
    pigmentOrSpec: "PBk 7 Carbon Black Dry Pigment Powder",
    supplier: "Himadri Specialty / Orion",
    packSizeKg: null,
    packNote: "Standard bag",
    baseRatePerKg: 310,
    gstPct: 18,
    quoteStatus: "Quoted / Invoiced",
    invoiceOrRef: "Rate Sheet (₹310/kg)",
    quotedDate: "2026-12-26",
    sourceDocPath: "/PDFs/prices/WhatsApp Image 2026-12-26 at 09.31.28.jpeg",
    notes: "₹310/kg + 18% GST = ₹365.80/kg incl. GST for raw pigment grind.",
  },
  {
    slug: "price-talc-2um",
    code: "TALC-2UM",
    name: "Micronized Hydrophobic Talc (2 µm Production Grade)",
    category: "Pigment & Extender",
    pigmentOrSpec: "D50 1.98 µm · D97 9.63 µm · OA 47.20",
    supplier: "Micron Talc COA Lot",
    packSizeKg: 25,
    packNote: "25 kg / 50 kg bag · pending ₹/kg",
    baseRatePerKg: null,
    gstPct: 5,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "COA in Library",
    quotedDate: "",
    sourceDocPath: "/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2 MICRON.PDF",
    notes: "Check GST slab (5% mineral or 18%) and enter exact ₹/kg landed talc rate.",
  },
  {
    slug: "price-talc-2050n",
    code: "TALC-2050N",
    name: "Micronized Talc 2050 N (5 µm Benchmark Grade)",
    category: "Pigment & Extender",
    pigmentOrSpec: "D50 4.30 µm · D97 19.63 µm",
    supplier: "Micron Talc COA Lot",
    packSizeKg: 25,
    packNote: "Pending ₹/kg",
    baseRatePerKg: null,
    gstPct: 5,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "COA in Library",
    quotedDate: "",
    sourceDocPath: "/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2050 N.PDF",
    notes: "Archived 5 µm comparison talc.",
  },
  {
    slug: "price-peg-400",
    code: "PEG-400",
    name: "Polyethylene Glycol 400 (PEG 400)",
    category: "Humectant & Carrier",
    pigmentOrSpec: "100% Non-Volatile Humectant (16% in Extender Base)",
    supplier: "Industrial / India Supplier",
    packSizeKg: 225,
    packNote: "Drum / carboy · pending ₹/kg",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "",
    quotedDate: "",
    sourceDocPath: "",
    notes: "Enter exact ₹/kg purchase rate.",
  },
  {
    slug: "price-ppg-725",
    code: "PPG-725",
    name: "Polypropylene Glycol 725 (Anti-Stalactite Co-Humectant)",
    category: "Humectant & Carrier",
    pigmentOrSpec: "100% Non-Volatile (6% in Extender Base)",
    supplier: "Industrial / India Supplier",
    packSizeKg: 200,
    packNote: "Drum · pending ₹/kg",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "",
    quotedDate: "",
    sourceDocPath: "",
    notes: "Enter exact ₹/kg purchase rate.",
  },
  {
    slug: "price-naoh-25",
    code: "NAOH-25",
    name: "Sodium Hydroxide 25% Aqueous Solution",
    category: "Alkali & Biocide",
    pigmentOrSpec: "1.5:10 DELTA-S Neutralizer",
    supplier: "Lab / Industrial Grade",
    packSizeKg: 50,
    packNote: "Carboy · pending ₹/kg",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "",
    quotedDate: "",
    sourceDocPath: "",
    notes: "Or calculate from caustic soda flakes @ ₹/kg × 0.25.",
  },
  {
    slug: "price-biocide-in-can",
    code: "BIOCIDE",
    name: "In-Can Preservative / Biocide (MIT/BIT)",
    category: "Alkali & Biocide",
    pigmentOrSpec: "Zero-VOC / Formaldehyde-Free (0.2% dose)",
    supplier: "India Supplier",
    packSizeKg: 25,
    packNote: "Can / carboy · pending ₹/kg",
    baseRatePerKg: null,
    gstPct: 18,
    quoteStatus: "Pending Quote",
    invoiceOrRef: "",
    quotedDate: "",
    sourceDocPath: "",
    notes: "Enter exact ₹/kg purchase rate.",
  },
];

export function buildSeedMaterialPrices(): MaterialPriceRecord[] {
  const now = new Date().toISOString();

  const pidifinePriceSeeds: SeedPriceInput[] = PIDIFINE_PASTES.map((p) => {
    const quoted = PIDIFINE_QUOTED_PRICES[p.id];
    if (quoted) {
      return {
        slug: `pidifine-${p.id.toLowerCase()}`,
        code: p.pidifineCode,
        name: `${p.name} (${p.pigmentCode})`,
        category: "Pidifine Paste",
        pigmentOrSpec: `${p.pigmentCode} · Brochure ${p.brochurePigmentRange} / Solids ${p.pdfSolidsRange} · SG ${p.midDensity}`,
        supplier: quoted.supplier,
        packSizeKg: quoted.packSizeKg,
        packNote: quoted.packNote,
        baseRatePerKg: quoted.baseRatePerKg,
        gstPct: quoted.gstPct,
        quoteStatus: "Quoted / Invoiced",
        invoiceOrRef: quoted.invoiceOrRef,
        quotedDate: quoted.quotedDate,
        sourceDocPath: quoted.sourceDocPath,
        notes: quoted.notes,
      };
    }

    return {
      slug: `pidifine-${p.id.toLowerCase()}`,
      code: p.pidifineCode,
      name: `${p.name} (${p.pigmentCode})`,
      category: "Pidifine Paste",
      pigmentOrSpec: `${p.pigmentCode} · Brochure ${p.brochurePigmentRange} / Solids ${p.pdfSolidsRange} · SG ${p.midDensity}`,
      supplier: "Rangsangam Inc / Pidilite Dealer",
      packSizeKg: 5,
      packNote: "Standard 5 kg / 20 kg pack · Update price",
      baseRatePerKg: null,
      gstPct: 18,
      quoteStatus: "Pending Quote",
      invoiceOrRef: "Click Edit to enter ₹/kg quote",
      quotedDate: "",
      sourceDocPath: p.pdfPath,
      notes: "Enter base rate ₹/kg (+18% GST) as soon as supplier quote or invoice arrives.",
    };
  });

  return [...pidifinePriceSeeds, ...OTHER_SEED_PRICES].map((item) => ({
    ...item,
    originalCompany: inferOriginalCompany(item),
    createdAt: now,
    updatedAt: now,
  }));
}
