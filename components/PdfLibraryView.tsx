"use client";

import { useState } from "react";
import AppNavbar from "./AppNavbar";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  FolderOpen,
} from "lucide-react";

interface PdfGuideDetail {
  issueFound: string;
  solution: string;
  pageFocus: string[];
}

interface PdfEntry {
  title: string;
  path: string;
  tag: string;
  summary: string;
  details: PdfGuideDetail;
}

const PDF_GROUPS: { group: string; badge: string; items: PdfEntry[] }[] = [
  {
    group: "1. Delta Technical Docs & Formulations (Start Here)",
    badge: "bg-teal-100 text-teal-800 border-teal-200",
    items: [
      {
        title: "Universal colorants with DELTA-S 5225.pdf",
        path: "/PDFs/delta/Universal colorants with DELTA-S 5225.pdf",
        tag: "MUST READ #1",
        summary:
          "7 pigment formulas + Tips 1–5.6 (exact 6-step mixing order, NaOH clear red-transparent cue, Bentone WBS vs HEC).",
        details: {
          issueFound:
            "Un-neutralized DELTA-S 5225 stays milky/turbid and cannot wet or disperse pigments; Ammonia neutralizer hurts stability in this system.",
          solution:
            "Follow the exact 6-step mixing order: hydrate Bentone WBS/HEC first, add DELTA-S 5225 (turbid), then add 25% NaOH until liquid turns CLEAR RED-TRANSPARENT before adding pigment.",
          pageFocus: [
            "Page 1 (Table): 7 starter recipes (Yellow Oxide, Red Oxide, Violet, Green, Blue, Black, Maroon).",
            "Page 1 (Right — Tips 1–2): Bentone WBS for inorganics vs. HEC for organics.",
            "Page 1 (Right — Tips 3–5.6): Exact 6-step mixing order, water split (90% pre-mix + 10% flush), and NaOH visual check.",
          ],
        },
      },
      {
        title: "DELTA-S 5225 tds_eng.pdf",
        path: "/PDFs/delta/DELTA-S 5225 tds_eng.pdf",
        tag: "MUST READ #2",
        summary:
          "Official TDS: dosages (5–10% inorg., 10–20% org., 1–5% TiO₂, 5–10% bentonite), 1.5:10 NaOH neutralization, 8 formulas.",
        details: {
          issueFound:
            "Polar waterborne colorant ingredients clash with non-polar solventborne alkyd paints unless properly bridged by a fatty-acid polymer.",
          solution:
            "Neutralize DELTA-S 5225 (>98% active, Acid value 44–51) to pH 8.0–8.5 with 1.5 pbw 25% NaOH per 10 pbw additive.",
          pageFocus: [
            "Page 1: Specifications, dosage rules (5–10% inorg., 10–20% org.), and 1.5:10 NaOH neutralization rule.",
            "Page 2: 1–5% on TiO₂, 5–10% on bentonites/thickeners; guiding formulas for PY74, PR166, PB15:3, PR112.",
            "Page 2–3: Guiding formulas for PG7, PR101, PY42, PW6 with OA and BET surface areas.",
          ],
        },
      },
      {
        title: "Formulation 7.pdf",
        path: "/PDFs/delta/Formulation 7.pdf",
        tag: "MUST READ #3",
        summary:
          "VOC-free (<750 ppm) formulas using PEG 200 + TPGME + 15% Kaolin for organics/black and 0% for PR101.",
        details: {
          issueFound:
            "Formulation 6 used MEG (a VOC) and 0% extender. Switching to VOC-free PEG 200 requires lower organic pigment loading + fine extender.",
          solution:
            "Replaces MEG with PEG 200 + TPGME, cuts organic/black pigment to 10–20.5%, and adds 15% Kaolin extender (while keeping PR101 at 63% with 0% Kaolin).",
          pageFocus: [
            "Page 1: Exact VOC-free recipes for PR254, PV23 (BET 59.6), PBk7 (DBP 93), PR101, PY74, and PB15:3.",
          ],
        },
      },
      {
        title: "Formulation 6.pdf",
        path: "/PDFs/delta/Formulation 6.pdf",
        tag: "QUICK READ #4",
        summary:
          "In-plant guiding formulas (MEG-based) comparing DELTA-S 5225 % against pigment OA, BET, and DBP.",
        details: {
          issueFound:
            "High-loading organic concentrates (e.g., 30% PR112) require very high dispersant (17% DELTA-S 5225), which exceeds Akzo Nobel's 13% water-resistance limit.",
          solution:
            "Use this sheet as a reference for pigment OA/BET/DBP demand, and cut pigment % + add Talc 2 µm when adapting for POS machines.",
          pageFocus: [
            "Page 1: 8 in-plant formulas + bottom row showing exact BET, OA, and DBP values for each pigment.",
          ],
        },
      },
      {
        title: "Colorants Universal.pptx.pdf",
        path: "/PDFs/delta/Colorants Universal.pptx.pdf",
        tag: "MUST READ #5",
        summary:
          "2025 lab data: Yellow Oxide, PG7, Printex 300 (90 min to 7 µm), glycol-free TiO₂/PV23, Brookfield & Leneta ΔE.",
        details: {
          issueFound:
            "Carbon Black (Printex 300) is hard to mill and tends to shift/flocculate in alkyd enamel (higher ΔE on rub-out).",
          solution:
            "Grind Printex 300 for 90 min to 7 µm with 0.2% Bentone WBS; use 2.7% DELTA-FC 1590 defoamer on PG7; compare acrylic vs. alkyd ΔE.",
          pageFocus: [
            "Slides 2–3: Delta's dispersing agent packages (Package I, II, III).",
            "Slide 4: Yellow Oxide (1% Bentone WBS, Brookfield 1320 mPa·s, ΔE 0.14/0.25).",
            "Slide 5: PG7 (2.7% defoamer, Brookfield 1864 mPa·s).",
            "Slide 6: Printex 300 Black (0.2% Bentone WBS, 90 min grind to 7 µm).",
            "Slides 7–9: Glycol-free colorants (DELTA-SP 11223) + defoamer selection chart.",
          ],
        },
      },
    ],
  },
  {
    group: "2. Core POS Colorant Patents",
    badge: "bg-indigo-100 text-indigo-800 border-indigo-200",
    items: [
      {
        title: "US20150291821A1 (1).pdf — Akzo Nobel",
        path: "/PDFs/US20150291821A1 (1).pdf",
        tag: "MUST READ #6",
        summary:
          "Open-nozzle POS patent: PEG 400 + PPG 725 anti-stalactite, 60–80 KU, Solids:Liquids 0.8–2.75:1, Two-Base Ex. 1–10.",
        details: {
          issueFound:
            "Earlier PEG-only low-VOC colorants stopped hard plugging, BUT in busy stores (>50 L/month) they formed gelatinous 'stalactites' on open nozzles that deflected drops. Too much humectant/surfactant also made dried paint soft or water-sensitive.",
          solution:
            "Blend PEG 400 + PPG 725 (stops stalactites: rating 4–5 vs 0–1), keep (Humectant+Surfactant) ≤ 28%, Surfactant ≤ 13%, Solids:Liquids 0.8–2.75:1, ≥ 2% clay+extender when pigment < 51%, and 0% polymeric binder.",
          pageFocus: [
            "Pages 1–2: Problem of open-nozzle stalactites & core composition limits.",
            "Pages 3–4: PEG/PPG MW limits, avoid APG/cationics/NPEs/polyamides, ≤ 13% stabiliser, ≤ 28% combined liquids.",
            "Pages 4–5: Target viscosities (LSV 0.3–10 Pa·s, MSV 60–80 KU, HSV), avoid organic thickeners (HEC), ASP 602 extender.",
            "Pages 7–11: Syringe & Build-Up tests + Ex. 1–10 (Two-Base method: Ex. 1/A Extender Base + Strong Bases + Ex. 10 binder warning).",
          ],
        },
      },
      {
        title: "AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf — Valspar",
        path: "/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf",
        tag: "MUST READ #7",
        summary:
          "US 8,822,580 B2: 11-colorant POS array, Extender:Humectant < 2.0 vol, 24 h Sand Trail & Blocking tests.",
        details: {
          issueFound:
            "Stores leave POS dispenser nozzles uncapped overnight (24 h+). Primary organic colors (Blue, Green, Red, Magenta, Yellow) with high talc dried out and plugged orifices; dumping extra PEG caused clear-base paints to stick together ('blocking').",
          solution:
            "Pair ethoxylated surfactants with PEG 300/400 so less PEG is needed, cut Talc on plugging-prone colors (e.g., PB15:2 cut from 19.7 → 11.4 vol%, PR101 cut 5.9 → 0%), and keep Extender:Humectant < 2.0 vol & (Pig+Ext):Humectant < 5.0 vol.",
          pageFocus: [
            "Pages 6–7: Tip drying vs. blocking trade-off explained.",
            "Pages 10–11: Ethoxylated surfactant list, Talc/Kaolin extender rules, Sand Trail Test (24 h), and Blocking Test (ASTM D 4946-89).",
            "Pages 12–14 (Tables 1–12): Full 11-colorant POS array (Original vs. Reformulated) showing exact Sand Trail & Blocking improvements.",
          ],
        },
      },
      {
        title: "pos pigment -2-patent (1).pdf — Glidden",
        path: "/PDFs/pos pigment -2-patent (1).pdf",
        tag: "SKIM #8",
        summary:
          "US 5,340,394: Extender particle size limit (≤ 5 µm for concentrates), PVC 20–45%, PEG 200–600.",
        details: {
          issueFound:
            "Ethylene glycol (EG) and NPEs needed to be replaced for zero-VOC compliance without losing compatibility across latex, alkyd, and zero-VOC paints.",
          solution:
            "Use linear PEG 200–600 (< 0.2% low-MW glycol impurities) with fine extenders ≤ 5 µm and shear-thinning rheology. (Note: Glidden used APGs, which later Akzo Nobel patents advise avoiding.)",
          pageFocus: [
            "Pages 3–4: Why EG/NPEs were replaced & linear PEG 200–600 vehicle rules.",
            "Page 6 (Col. 7): CRITICAL extender size rule (≤ 5 µm for concentrates, never > 15 µm) & PVC 20–45%.",
            "Pages 7–8: Examples 1–6 (Red Oxide, Hansa Yellow 74, TiO₂ ΔE comparisons).",
          ],
        },
      },
      {
        title: "WO2012034208A1 (1) (1).pdf — Lorama",
        path: "/PDFs/WO2012034208A1 (1) (1).pdf",
        tag: "SKIM #9",
        summary:
          "Intermediate 23A (Urea + Glycerol + PEG-400 + Water), -15 °C freeze/thaw, Tables 2.1–2.8 (8 colorants).",
        details: {
          issueFound:
            "EG and DEG act as both humectants AND wetting solvents, allowing high pigment loading—simply replacing them with pure PEG-400 caused poor wetting, short open-air dry time, and froze solid at -15 °C!",
          solution:
            "Synergistic vehicle 'Intermediate 23A' (8% Urea + 6% Water + 53% Glycerol + 33% PEG-400) stays liquid at -15 °C, gives 14+ days open-air dry time, and uses extenders to control pigment strength & cost.",
          pageFocus: [
            "Pages 14–17: Why pure PEG-400 fails alone vs. Urea + Glycerol + PEG-400 synergy.",
            "Pages 18–20: List of extenders/fillers and their 5 roles (rheology, settling, film strength, strength control, cost).",
            "Pages 24–27: Intermediate 23A (Table 1.10) & -15 °C Freeze/Thaw test (Table 1.12: PEG-400 froze solid!).",
            "Pages 28–32: Tables 2.1–2.8 (8 universal colorants with exact pigment vs. extender wt%).",
          ],
        },
      },
      {
        title: "EP2716721A1-Extender for colorants.pdf — Akzo Nobel (EP)",
        path: "/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf",
        tag: "DUPLICATE OF #6",
        summary: "European family member of US20150291821A1 (same rules, stops after Yellow Ex. 3).",
        details: {
          issueFound: "Same Akzo Nobel invention as #6 (open-nozzle stalactite prevention).",
          solution: "Same PEG + PPG + ASP 602 + Attagel 50 solution.",
          pageFocus: ["Pages 1–5: Core claims & rules. Pages 12–14: Ex. 1, Comp. Ex. A, Ex. 2, Ex. 3, Comp. Ex. B."],
        },
      },
      {
        title: "low zero voc machine colorants patent.pdf — Lorama (US Grant)",
        path: "/PDFs/low zero voc machine colorants patent.pdf",
        tag: "DUPLICATE OF #9",
        summary: "US 9,080,030 B2 granted version of WO2012034208A1.",
        details: {
          issueFound: "Same Lorama invention as #9 (replacing EG/DEG and APEs).",
          solution: "Same Intermediate 23A (Urea + Glycerol + PEG-400 + Water) solution.",
          pageFocus: ["Granted US claims at the end; identical tables to WO2012034208A1."],
        },
      },
    ],
  },
  {
    group: "3. Raw Material COAs & Technical Leaflets",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    items: [
      {
        title: "QC_Certificate_MICRON TALC 2 MICRON.PDF",
        path: "/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2 MICRON.PDF",
        tag: "COA — PREFERRED",
        summary: "20 Microns Ltd. (FDTALP30009): D50 = 2.854 µm, D97 = 9.631 µm, OA = 47.2, pH = 9.36.",
        details: {
          issueFound: "Need fine extender < 10 µm Hegman so particles stay suspended and don't abrade POS valves.",
          solution: "D97 = 9.631 µm passes < 10 µm; alkaline slurry pH 9.36 is safe with neutralized DELTA-S 5225.",
          pageFocus: ["Page 1: Check D50 (2.854 µm), D97 (9.631 µm), Oil Absorption (47.20), and 10% Slurry pH (9.36)."],
        },
      },
      {
        title: "QC_Certificate_MICRON TALC 2050 N.PDF",
        path: "/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2050 N.PDF",
        tag: "COA — 5 µm",
        summary: "20 Microns Ltd. (FDTALP30128): SG = 2.76, D50 = 6.245 µm, D97 = 22.132 µm, OA = 42.2, pH = 9.35.",
        details: {
          issueFound: "Marketed as '5 micron' (D50 = 6.245 µm), but D97 cutoff is 22.132 µm — above POS < 10 µm fineness.",
          solution: "Use 2 MICRON for POS colorants; use true SG = 2.76 (not loose bulk density 356 g/L) for volume/weight math.",
          pageFocus: ["Page 1: Specific Gravity (2.76), D97 (22.132 µm), Oil Absorption (42.20), pH (9.35)."],
        },
      },
      {
        title: "BENTONE_WBS.pdf — Elementis",
        path: "/PDFs/Raw Materials/BENTONE_WBS.pdf",
        tag: "LEAFLET",
        summary: "Smectite clay thickener: SG ~2.5, 98% < 53 µm, 8% pre-gel in water (10 min HSD) or powder incorporation.",
        details: {
          issueFound: "Dry clay powder can under-hydrate or leave coarse lumps (98% < 53 µm) if added after surfactants/glycols.",
          solution: "Make an 8% pre-gel in plain water (10 min high speed) OR shear powder in water first before other ingredients, then mill < 10 µm.",
          pageFocus: ["Page 2: Chemical/physical data (SG 2.5, 98% < 53 µm) & Incorporation (8% pre-gel method)."],
        },
      },
      {
        title: "Attagel+50_TDS_30329508_EN.pdf — BASF Attapulgite Clay",
        path: "/PDFs/Raw Materials/thickners/Attagel+50_TDS_30329508_EN.pdf",
        tag: "WATER + ORGANIC",
        summary: "SG 2.4, pH 9.8, 9 µm dry avg — forms thixotropic gels in water AND organic liquids (when paired with surfactant).",
        details: {
          issueFound: "Can Attagel 50 be used only in water or also in solvent/organic liquids?",
          solution: "TDS Page 1 confirms dual capability: gels ionic/non-ionic aqueous systems AND organic liquids with surfactant.",
          pageFocus: ["Page 1: Physical specs (SG 2.4, pH 9.8, 9 µm) + Applications paragraph."],
        },
      },
      {
        title: "Bentone-27.pdf — Elementis Organoclay (Solvent & Polar Systems)",
        path: "/PDFs/Raw Materials/thickners/Bentone-27.pdf",
        tag: "SOLVENT ORGANOCLAY",
        summary: "Modified hectorite (Density 1.80) for medium-to-high polarity solvents, esters, PAGs; needs polar activator + high shear.",
        details: {
          issueFound: "Organoclay won't gel unless polar-activated and sheared properly.",
          solution: "Mix into medium/high polarity vehicle, add polar activator (Acetone / MeOH-H2O / EtOH-H2O / Propylene Carbonate), and mill.",
          pageFocus: ["Pages 1–2: Polarity suitability, incorporation order, & polar activator % table."],
        },
      },
    ],
  },
  {
    group: "4. Easy Formatted Notes, Chart & Word Rulebook",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    items: [
      {
        title: "POS_Machine_Colorants_Master_Rulebook.docx",
        path: "/PDFs/POS_Machine_Colorants_Master_Rulebook.docx",
        tag: "WORD DOC",
        summary: "Editable Word Master Rulebook with weight-only ratios, starting formulas, and lab trial log.",
        details: {
          issueFound: "Needed one printable, editable Word reference combining all 4 patents + Delta sheets.",
          solution: "All Golden Ratios, COA specs, 11-pigment weight limits, QC checklist, and blank Trial Log in one .docx.",
          pageFocus: ["Sections 1–12: Golden Ratios, Talc:PEG 400 weight table, DO NOT USE list, and Editable Lab Log."],
        },
      },
      {
        title: "Architectural_Paint_Tinting_System_Neat_Formatted.docx.pdf",
        path: "/PDFs/easy version of must read patents/Architectural_Paint_Tinting_System_Neat_Formatted.docx.pdf",
        tag: "EASY VERSION",
        summary: "Formatted easy-reading version of Valspar US 8,822,580 B2.",
        details: {
          issueFound: "Dense two-column US patent text is hard to read quickly.",
          solution: "Clean formatted summary of Valspar's tip-drying & blocking patent.",
          pageFocus: ["Review alongside Valspar Tables 2–12 in /patent-book."],
        },
      },
      {
        title: "Colourant_Compositions_Formatted.docx (1).pdf",
        path: "/PDFs/easy version of must read patents/Colourant_Compositions_Formatted.docx (1).pdf",
        tag: "EASY VERSION",
        summary: "Formatted easy-reading version of Akzo Nobel EP2716721A1.",
        details: {
          issueFound: "Dense EP patent layout slows down reading.",
          solution: "Clean formatted summary of Akzo Nobel's open-nozzle patent.",
          pageFocus: ["Review alongside Akzo Nobel Two-Base tables in /patent-book."],
        },
      },
      {
        title: "talc,PEG400 Ratio.png",
        path: "/PDFs/talc,PEG400 Ratio.png",
        tag: "IMAGE",
        summary: "Quick visual reference for Talc : PEG 400 ratio.",
        details: {
          issueFound: "Quick visual check for Talc-to-PEG 400 ratio.",
          solution: "Open in new tab for quick bench reference.",
          pageFocus: ["Single image chart."],
        },
      },
    ],
  },
  {
    group: "5. Industry & Competitor Benchmarks (Viscosity, Hegman, pH & Extender Hints)",
    badge: "bg-sky-100 text-sky-800 border-sky-200",
    items: [
      {
        title: "SOUJANYA- Smartint Machine Colorants.pdf — Viscosity Reference (KU)",
        path: "/PDFs/hints of other companies/SOUJANYA- Smartint Machine Colorants.pdf",
        tag: "VISCOSITY 75 ± 15 KU",
        summary: "16-canister Smartint 1200 Series POS universal colorant TDS showing Stormer KU viscosity & solids specs.",
        details: {
          issueFound: "Beginners often guess Stormer KU viscosity across different organic/inorganic POS canisters.",
          solution: "All 16 POS canisters (PW6, PBk7, PY74, PY83, PY138, PG7, PB15:3, PV23, PR112, PR254, PR122, PY42, PR101, Raw Umber) lock to 75 ± 15 KU (60–90 KU) for uniform POS pump dispensing.",
          pageFocus: ["Page 1: Compare Viscosity (75 ± 15 KU), Specific Gravity, and Solids % across all 16 POS colorants."],
        },
      },
      {
        title: "HEUCOTINT_US_02-23.pdf — Hegman Grind & pH Reference",
        path: "/PDFs/hints of other companies/HEUCOTINT_US_02-23.pdf",
        tag: "HEGMAN 6 · pH 8.3–8.9",
        summary: "Heubach VOC-free/APE-free universal POS colorants showing exact Hegman grind (6) and finished pH (8.3–8.9).",
        details: {
          issueFound: "What finished pH and Hegman grind do commercial VOC-free POS colorants actually run at?",
          solution: "Every one of Heubach's 15 US POS colorants runs at Hegman 6 (≤ 25 µm max coarse spec; aim 6–7 µm / Hegman 7.5 in lab for zero valve wear) and pH 8.3–8.9 (median 8.5).",
          pageFocus: ["Page 3 (Physical Properties table): Check Grind [Hegman] = 6, pH (8.3–8.9), VOC = 0.00 g/L, and Pigment/Vehicle Solids wt%."],
        },
      },
      {
        title: "ColourFal-Zero-Brochure-Standard-Digital-2025.pdf — 900-000 EXT Reference",
        path: "/PDFs/hints of other companies/ColourFal-Zero-Brochure-Standard-Digital-2025.pdf",
        tag: "EXT 900-000 (60% TALC)",
        summary: "Lorama ColourFal Zerø® 2025 brochure — includes 900-000 EXT talc extender (60 wt% solids, SG 1.78).",
        details: {
          issueFound: "How do commercial systems adjust strong base tint strength cleanly without upsetting water balance?",
          solution: "Page 8 specifies 900-000 EXT (Canister EXT, Colour Index: Talc, 60% Solids by Wt, SG 1.78) specifically to adjust tint strength cleanly—matching Valspar's 60.5 wt% Talc extender paste.",
          pageFocus: [
            "Pages 3–4: SmartTint® dry-tip, settling, freeze-thaw & post-tint viscosity drop overview.",
            "Pages 5–7: 400, 475, 500 & 700 POS VOC-free colourant series specs.",
            "Page 8 (950 In-Plant Series): Product Benefits bullet + 900-000 EXT row (Talc, 60 wt% solids, SG 1.78).",
          ],
        },
      },
      {
        title: "Heubach - talc exteneder.pdf — COLANYL® 500 / HOSTATINT™ 500 (MS 531)",
        path: "/PDFs/Heubach - talc exteneder.pdf",
        tag: "MS 531 (60% EXT · 78% SOLIDS)",
        summary: "COLANYL Extender MS 531 (60% extender, 78% total solids, 22% water, density 1.68 g/cm³) & Hostatint MS 532 (55% / 78% / 22% / 1.59 g/cm³).",
        details: {
          issueFound: "How much humectant/dispersant liquid does a commercial 60% extender paste actually hold alongside water?",
          solution: "COLANYL MS 531 holds 60% extender + 78% total solids (= 18% non-volatile humectant/dispersant) + 22% water at 1.68 g/cm³ density.",
          pageFocus: [
            "Page 2 & 4: Extender MS 531 / MS 532 purpose & VOC (< 800 ppm) notes.",
            "Page 3 bottom: COLANYL EXTENDER MS 531 row (60% / 78% / 22% / 1.68).",
            "Page 5 bottom: HOSTATINT EXTENDER MS 532 (55% / 78% / 22% / 1.59) & CC 532 (30% / 61% / 39% / 1.28).",
          ],
        },
      },
    ],
  },
  {
    group: "6. Solvent-Based MC, Alkyd Paints, Aerosil, Bentone 27 & ADD-6245",
    badge: "bg-orange-100 text-orange-900 border-orange-200",
    items: [
      {
        title: "Aerosil_Sipernat (1).pdf — Evonik TI 1251 Silica Guide",
        path: "/PDFs/solvent based/Aerosil_Sipernat (1).pdf",
        tag: "AEROSIL NOT FOR AQUEOUS",
        summary: "Clearly states AEROSIL is not effective in aqueous solutions; recommends AEROSIL R 805 (5% = 60,000 mPa·s) for PEG 400.",
        details: {
          issueFound: "Avoid wasting hydrophilic AEROSIL 200 inside water-based formulations where water disrupts silica H-bonding.",
          solution: "Use AEROSIL 200 in non-polar oils/White Spirit; use hydrophobic AEROSIL R 805 in polar PEG 400 or polar solvent systems.",
          pageFocus: ["Page 3–4 (Table 1 & Fig. 3): Exact quote 'AEROSIL® fumed silica is not an effective thickener for aqueous solutions' + PEG 400 / R 805 table."],
        },
      },
      {
        title: "AEROSIL_R_805_TDS_EN_EN_TDS_PV_52043849_en_GB_WORLD (1).pdf",
        path: "/PDFs/solvent based/AEROSIL_R_805_TDS_EN_EN_TDS_PV_52043849_en_GB_WORLD (1).pdf",
        tag: "PEG 400 / SOLVENT THICKENER",
        summary: "Official TDS: hydrophobic silane-treated fumed silica (BET 125–175 m²/g); solventborne suitable, waterborne not suitable.",
        details: {
          issueFound: "Needed a thickener suitable for polar glycols (PEG 400) and transparent solventborne/epoxy coatings.",
          solution: "AEROSIL R 805 (1.0–2.0% coatings, 2–5% PEG 400) builds anti-settling & transparency without water-sensitivity.",
          pageFocus: ["Page 1: Suitability matrix (waterborne X vs solventborne ✓), BET 125–175 m²/g, 1.0–2.0% dosage."],
        },
      },
      {
        title: "AEROSIL_product_overview_EN_EN_244624.pdf — Evonik Full Portfolio",
        path: "/PDFs/solvent based/AEROSIL_product_overview_EN_EN_244624.pdf",
        tag: "SILICA CATALOG",
        summary: "20-page Evonik catalog comparing hydrophilic AEROSIL (200/300) vs. hydrophobic R-grades (R 805/R 202/R 974) & dispersions.",
        details: {
          issueFound: "Confusing hydrophilic vs hydrophobic AEROSIL grade numbers across systems.",
          solution: "Compare BET, pH, carbon %, and polar vs non-polar system recommendations side by side.",
          pageFocus: ["Pages 6–9: Hydrophilic vs Hydrophobic R-grades specifications table."],
        },
      },
      {
        title: "Solvent Base MC.pdf — Delta Formulations 4 (Alkyd + DELTA-DC 4207 + Aerosil 200)",
        path: "/PDFs/solvent based/Solvent Base MC.pdf",
        tag: "ALKYD MC #4",
        summary: "7 architectural long-oil alkyd (72%) + White Spirit colorants using DELTA-DC 4207 and 0.3–0.5% Aerosil 200 on oxides.",
        details: {
          issueFound: "Architectural solvent alkyd tinters settle rapidly unless fumed silica is tuned for heavy oxides.",
          solution: "Long-oil alkyd (72%) + White Spirit + DELTA-DC 4207 (0.72–2.7%) + Aerosil 200 (0.3–0.5% on PW6/PY42/PR101).",
          pageFocus: ["Page 1: Complete 7-pigment architectural alkyd table."],
        },
      },
      {
        title: "Solvent Base MC-2.pdf — Delta Formulations 5 (Alkyd + DELTA-DC 4002 + Aerosil 200)",
        path: "/PDFs/solvent based/Solvent Base MC-2.pdf",
        tag: "ALKYD MC #5",
        summary: "7 architectural long-oil alkyd (70%) + Exkin 2 + DELTA-DC 4002 formulas with 0.3% Aerosil 200 on PW6, PY42, PR101.",
        details: {
          issueFound: "Alternative Delta dispersant benchmark for long-oil alkyd architectural tinters.",
          solution: "Use DELTA-DC 4002 (1.1–4.0%) + 0.4% Exkin 2 + 0.3% Aerosil 200 for heavy oxides.",
          pageFocus: ["Page 1: Full 7-pigment Formulations 5 table."],
        },
      },
      {
        title: "industrial-solvent-MC.pdf — Delta Formulations 1 (Bentone 27 + DELTA-DC 3011)",
        path: "/PDFs/solvent based/industrial-solvent-MC.pdf",
        tag: "BENTONE 27 + DC 3011",
        summary: "10 industrial Aldehyde (Laropal A81) + MPA + Solvesso 100 colorants using 1.0% Bentone 27 & 0.5% DELTA-S 5745.",
        details: {
          issueFound: "Aromatic/ester industrial solvent concentrates need organoclay + synergist for Blacks/Blues.",
          solution: "Add 1.0% Bentone 27 for PW6/PY42/PR101 anti-settling and 0.5% DELTA-S 5745 synergist for PBk7/PBk6/PB15:2.",
          pageFocus: ["Page 1: Complete 10-pigment industrial solvent Formulations 1 table."],
        },
      },
      {
        title: "Solvent based MC.pdf — Delta Formulations 2 (Bentone 27 + DELTA-DC 3046)",
        path: "/PDFs/solvent based/Solvent based MC.pdf",
        tag: "BENTONE 27 + DC 3046",
        summary: "High-pigment-load industrial Aldehyde/MPA/Solvesso 100 colorants (PW6 69%, PR101 67%) with 1.0% Bentone 27.",
        details: {
          issueFound: "Maximizing industrial solvent colorant loading without viscous paste or settling.",
          solution: "DELTA-DC 3046 (40% active) allows up to 69% PW6 / 67% PR101 alongside 1.0% Bentone 27.",
          pageFocus: ["Page 1: Full 10-pigment Formulations 2 table."],
        },
      },
      {
        title: "low-voc-add-6245.pdf — ADD-6245 Universal Water+Alkyd Bulletin (Bentone 27 + ASP 170)",
        path: "/PDFs/solvent based/low-voc-add-6245.pdf",
        tag: "ADD-6245 + BENTONE 27",
        summary: "13 VOC/APE-free universal PEG 300 colorants for water & alkyd paints, using 0.3–0.4% Bentone 27 & ASP 170.",
        details: {
          issueFound: "Proving fatty-acid polymer dispersants (like DELTA-S 5225 / ADD-6245) accept cleanly into transparent alkyd paints.",
          solution: "Neutralize ADD-6245 with 25% NaOH to pH 8.0–8.5 (5–10% inorg / 10–20% org) + 0.3–0.4% Bentone 27 on oxides/black.",
          pageFocus: ["Pages 1–2: Alkyd drawdown proof + 13 full formulations table."],
        },
      },
      {
        title: "TDS-ADD-6245.pdf — ADD-6245 Official Product Data Sheet",
        path: "/PDFs/solvent based/TDS-ADD-6245.pdf",
        tag: "TDS ADD-6245",
        summary: "Specs & dosage guidelines for ADD-6245 (100% active VOC-free fatty acid polymer for coatings & inks).",
        details: {
          issueFound: "Exact neutralization and dosage range across decorative coatings & flexo/screen inks.",
          solution: "Neutralize to pH 8.0–8.5 in mill-base; 5–10% inorganic, 10–20% organic, 1–5% TiO₂/metallics.",
          pageFocus: ["Pages 1–2: Specifications, coatings & inks dosage guide."],
        },
      },
      {
        title: "Industrial coatings MC- water based.pdf — Delta Formulations 3 (Water Resin-Free + Optigel SH)",
        path: "/PDFs/solvent based/Industrial coatings MC- water based.pdf",
        tag: "INDUSTRIAL WATER #3",
        summary: "7 resin-free industrial waterborne pastes using DELTA-DC 3590 (41.5%) + Optigel SH + DELTA-FC 1525.",
        details: {
          issueFound: "Industrial waterborne pigment concentrate benchmark without alkyd solvent.",
          solution: "Compare DELTA-DC 3590 + Optigel SH against solventborne Formulations 1 & 2.",
          pageFocus: ["Page 1: Full 7-pigment Formulations 3 table."],
        },
      },
      {
        title: "Inks.pdf — Joncryl + DELTA-DC 3590 Pigment Concentrate & Ink Recipes",
        path: "/PDFs/solvent based/Inks.pdf",
        tag: "INK CONCENTRATES",
        summary: "3 high-gloss ink concentrates (PY, PBk, PB) using Joncryl HPD 96 E + DELTA-DC 3590 + DELTA-SC 2580.",
        details: {
          issueFound: "Reference grind & 20°/60° gloss targets for packaging ink pigment concentrates.",
          solution: "Use Joncryl HPD 96 E + 2.9% DELTA-DC 3590 for 2 h bead/roll mill grinds.",
          pageFocus: ["Page 1: Concentrate & let-down ink recipes + gloss results."],
        },
      },
    ],
  },
];

export default function PdfLibraryView() {
  const [openPaths, setOpenPaths] = useState<Record<string, boolean>>({});

  const allPaths = PDF_GROUPS.flatMap((g) => g.items.map((i) => i.path));
  const toggleOne = (path: string) =>
    setOpenPaths((prev) => ({ ...prev, [path]: !prev[path] }));
  const expandAll = () => {
    const next: Record<string, boolean> = {};
    allPaths.forEach((p) => {
      next[p] = true;
    });
    setOpenPaths(next);
  };
  const collapseAll = () => setOpenPaths({});

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="pdfs"
        subtitle={`PDF Library (${allPaths.length} Documents) · Why Read & Exact Page Guides`}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center shrink-0">
              <FolderOpen className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                PDF Library &amp; Source Documents ({allPaths.length})
              </h1>
              <p className="text-[11px] text-slate-500">
                Click &quot;Why Read &amp; Page Guide&quot; on any file to see issues found, solutions &amp; exact page numbers
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={expandAll}
              className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Collapse All
            </button>
          </div>
        </div>
        {PDF_GROUPS.map((grp) => (
          <section
            key={grp.group}
            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
          >
            <div className="px-5 py-3 bg-slate-900 text-white text-sm font-bold">
              {grp.group}
            </div>
            <div className="divide-y divide-slate-100">
              {grp.items.map((item) => {
                const isOpen = Boolean(openPaths[item.path]);
                return (
                  <div key={item.path} className="hover:bg-slate-50/70">
                    <div className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0 flex items-start gap-3">
                        <FileText className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">{item.title}</span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${grp.badge}`}
                            >
                              {item.tag}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{item.summary}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => toggleOne(item.path)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
                            isOpen
                              ? "bg-amber-50 border-amber-300 text-amber-900"
                              : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          Why Read &amp; Page Guide
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <a
                          href={encodeURI(item.path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                        >
                          Open in New Tab <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="mx-5 mb-3 rounded-lg border border-amber-200 bg-amber-50/40 p-3.5 text-xs space-y-2.5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="bg-white border border-red-200 rounded-md p-2.5">
                            <div className="font-bold text-red-900 mb-1">
                              ⚠ Issue / Hidden Insight Found
                            </div>
                            <p className="text-slate-700 leading-relaxed">
                              {item.details.issueFound}
                            </p>
                          </div>
                          <div className="bg-white border border-emerald-200 rounded-md p-2.5">
                            <div className="font-bold text-emerald-900 mb-1">
                              ✓ Solution / Key Takeaway
                            </div>
                            <p className="text-slate-700 leading-relaxed">
                              {item.details.solution}
                            </p>
                          </div>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-md p-2.5">
                          <div className="font-bold text-slate-900 mb-1">
                            📖 Exact Page Numbers &amp; What to Focus On
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                            {item.details.pageFocus.map((pf) => (
                              <li key={pf}>{pf}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
