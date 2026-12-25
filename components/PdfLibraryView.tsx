"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AppNavbar from "./AppNavbar";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  FolderOpen,
  Search,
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

const PDF_GROUPS: { id: string; group: string; badge: string; items: PdfEntry[] }[] = [
  {
    id: "delta",
    group: "1. Delta Technical Docs & Formulations (Start Here)",
    badge: "bg-teal-100 text-teal-800 border-teal-200",
    items: [
      {
        title: "Universal colorants with DELTA-S 5225.pdf",
        path: "/PDFs/delta/Universal colorants with DELTA-S 5225.pdf",
        tag: "MUST READ #1",
        summary:
          "7 pigment formulas + Tips 1–5.6 (exact 6-step mixing order, NaOH clear red-transparent cue, Bentone WBS vs HEC, viscosity tips).",
        details: {
          issueFound:
            "Un-neutralized DELTA-S 5225 stays milky/turbid and cannot wet or disperse pigments; Ammonia neutralizer destabilizes universal systems.",
          solution:
            "Follow exact 6-step mixing order: hydrate Bentone WBS (or 8% pre-gel) first, add DELTA-S 5225 (turbid), then add 25% NaOH until CLEAR RED-TRANSPARENT before adding pigment. (Note: Use 0% HEC for Akzo/Universal POS specs.)",
          pageFocus: [
            "Page 1 (Table): 7 starter recipes (Yellow Oxide, Red Oxide, Violet, Green, Blue, Black, Maroon) + 0.5–1.0% defoamer.",
            "Page 1 (Right — Tips 1–2): Bentone WBS / Attagel 50 / Falgel 60 anti-settling clays vs. legacy HEC note.",
            "Page 1 (Right — Tips 3–5.6): Exact 6-step mixing order, 90% pre-mix + 10% flush water split, and NaOH visual check.",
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
            "Neutralize DELTA-S 5225 (>98% active, Acid value 44–51) to pH 8.0–8.5 with 1.5 pbw 25% NaOH per 10 pbw additive. Over- or under-dosing creates Daniel Flow viscosity spikes (> 20% drift).",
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
          "VOC-free (<750 ppm) formulas using PEG 200 + TPGME + 15% Kaolin for organics/black and 0% Kaolin for PR101.",
        details: {
          issueFound:
            "Formulation 6 used MEG (a VOC) and 0% extender. Switching to VOC-free PEG 200 requires lower organic pigment loading + fine extender.",
          solution:
            "Replaces MEG with PEG 200 + TPGME, cuts organic/black pigment to 10–20.5%, and adds 15% Kaolin extender (while keeping PR101 at 63% with 0% Kaolin so high-SG oxides stay inside pumpable viscosity).",
          pageFocus: [
            "Page 1: Exact VOC-free recipes for PR254, PV23 (BET 59.6), PBk7 (DBP 93), PR101, PY74, and PB15:3 + 0.8% DELTA-FC 1525.",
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
            "High-loading organic concentrates (e.g., 30% PR112) require very high dispersant (17% DELTA-S 5225), which exceeds Akzo Nobel's 13% water-resistance limit and softens wall paints.",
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
        tag: "MUST READ #5 · VISCOSITY",
        summary:
          "2025 lab data: Brookfield SP3/SP4 (= ViscoQC RH3/RH4): PY42 1,320 mPa·s (60 rpm SP4), PG7 1,864 mPa·s (30 rpm SP3 w/ 2.7% FC 1590).",
        details: {
          issueFound:
            "Shows why mid-range Brookfield speeds (30 & 60 rpm on SP3/SP4) match your ViscoQC 300-R RH3/RH4 curves directly — and why grinding dry PG7 needs heavy defoaming (2.7% DELTA-FC 1590) to stop micro-air inflation.",
          solution:
            "Map Delta SP3 directly to ViscoQC RH3 (SMC 10) and SP4 to RH4 (SMC 20). Target 1,075–1,864 mPa·s @ 30–60 rpm as reference mid-shear flow; grind Printex 300 90 min to 7 µm w/ 0.2% Bentone WBS.",
          pageFocus: [
            "Slides 2–3: Delta dispersing packages (Package I, II, III).",
            "Slide 4: Yellow Oxide (1% Bentone WBS, Brookfield SP4 @ 60 rpm = 1,320 mPa·s, ΔE 0.14 acrylic / 0.25 alkyd).",
            "Slide 5: PG7 (2.7% DELTA-FC 1590 defoamer, Brookfield SP3 @ 30 rpm = 1,864 mPa·s).",
            "Slide 6: Printex 300 Black (0.2% Bentone WBS, 90 min grind to 7 µm, Brookfield SP3 @ 30 rpm = 1,075 mPa·s).",
            "Slides 7–9: Glycol-free colorants (DELTA-SP 11223) + defoamer selection chart.",
          ],
        },
      },
    ],
  },
  {
    id: "core-patents",
    group: "2. Core POS Colorant Patents (Open-Nozzle, Viscosity & Extenders)",
    badge: "bg-indigo-100 text-indigo-800 border-indigo-200",
    items: [
      {
        title: "US20150291821A1 (1).pdf — Akzo Nobel",
        path: "/PDFs/US20150291821A1 (1).pdf",
        tag: "MUST READ #6 · 0% HEC",
        summary:
          "Open-nozzle POS patent: PEG 400 + PPG 725 anti-stalactite, 60–80 KU, LSV 0.65–4.0 Pa·s, HSV 10,000 s⁻¹, STRICT 0% HEC, Attagel 50.",
        details: {
          issueFound:
            "PEG-only colorants formed gelatinous 'stalactites' on open nozzles; organic thickeners (HEC) choke 10,000 s⁻¹ micro-valves (> 0.8–1.0 Pa·s HSV), wear piston seals (¶0042), and precipitate as gel lumps in alkyds (¶0044).",
          solution:
            "Blend PEG 400 + PPG 725, keep (Humectant+Surfactant) ≤ 28%, Surfactant ≤ 13%, Solids:Liquids 0.8–2.75:1, and enforce 0% HEC using Bentone WBS or Attagel 50 (6.73% in Ex. 1 Extender → ~2.2% in finished colorant).",
          pageFocus: [
            "Pages 1–2: Problem of open-nozzle stalactites & core composition limits.",
            "Pages 3–4: PEG/PPG MW limits, avoid APG/cationics/NPEs/polyamides, ≤ 13% stabiliser, ≤ 28% combined liquids.",
            "Pages 4–5 (EP ¶0038–0057): Target LSV (0.65–4.0 Pa·s), MSV (60–80 KU), HSV (10,000 s⁻¹: 20–100 or 500–700 mPa·s), & 0% HEC rule!",
            "Pages 7–11: Syringe & Build-Up tests + Ex. 1–10 (Two-Base method: Ex. 1/A Extender Base + Strong Bases).",
          ],
        },
      },
      {
        title: "AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf — Valspar",
        path: "/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf",
        tag: "MUST READ #7 · VISCOSITY",
        summary:
          "US 8,822,580 B2: 11-colorant POS array (68–134 KU ref, < 1,000 cPs concentrates), Extender:Humectant < 2.0 vol, 24 h Sand Trail.",
        details: {
          issueFound:
            "Uncapped POS nozzles (24 h+) plug on high-talc organic tints, while excess PEG causes paint film 'blocking'. Concentrates > 1,000 cPs @ 20 rpm risk difficult pumping.",
          solution:
            "Pair ethoxylated surfactants (Rhodasurf BC-630) with PEG 300/400, cut Talc on plugging-prone colors (PR101 = 0% Talc!), keep Extender:Humectant < 2.0 vol, and aim 60–90 KU (never > 120 KU cold).",
          pageFocus: [
            "Pages 6–7: Tip drying vs. blocking trade-off explained.",
            "Pages 10–11: Ethoxylated surfactants, Talc/Kaolin extender rules, Sand Trail (24 h), and Blocking Test (ASTM D 4946-89).",
            "Pages 12–14 (Tables 1–12): Full 11-colorant POS array + viscosity/blocking/Sand Trail proof.",
          ],
        },
      },
      {
        title: "pos pigment -2-patent (1).pdf — Glidden",
        path: "/PDFs/pos pigment -2-patent (1).pdf",
        tag: "SKIM #8 · 300 s⁻¹ FLOW",
        summary:
          "US 5,340,394: 300 s⁻¹ dispenser nozzle shear rate, 15-min thixotropic recovery, ±3.0% micro-shot accuracy, ≤ 5 µm filler limit.",
        details: {
          issueFound:
            "Needed true nozzle shear-rate verification (~300 s⁻¹ inside a 3 mm nozzle), rapid 15-min rest recovery so pigment doesn't settle between tints, and ±3.0% volumetric dosing accuracy.",
          solution:
            "Use fine extenders ≤ 5 µm (never > 15 µm), PVC 20–45%, Water 10–30%, and test 10 → 100 → 10 rpm recovery on ViscoQC after 15 min + 10-shot scale weighment (±3.0%) on SANTINT A3-Max.",
          pageFocus: [
            "Pages 3–4: Replacing EG/NPEs with linear PEG 200–600 (< 0.2% low-MW impurities).",
            "Page 6 (Col. 7 Top): ≤ 5 µm filler limit, PVC 20–45%, Water 10–30%.",
            "Page 6 (Col. 7–8): 3 mm nozzle (300 s⁻¹), Carri-Med stress test, 15-min recovery & ±3.0% micro-shot dosing check.",
          ],
        },
      },
      {
        title: "WO2012034208A1 (1) (1).pdf — Lorama",
        path: "/PDFs/WO2012034208A1 (1) (1).pdf",
        tag: "SKIM #9 · ±2% PAINT VISC",
        summary:
          "Intermediate 23A (Urea + Glycerol + PEG-400 + Water), -15 °C freeze/thaw liquid, ±2.0% post-tint paint viscosity, Tables 2.1–2.8.",
        details: {
          issueFound:
            "Pure PEG-400 freezes solid at -15 °C and poorly wets some pigments without EG/DEG, while high-surfactant tints crash wall paint viscosity.",
          solution:
            "Intermediate 23A (8% Urea + 6% Water + 53% Glycerol + 33% PEG-400) stays pumpable down to -15 °C, holds 14+ days open-air dry, and keeps post-tint latex/alkyd viscosity within ±2.0%.",
          pageFocus: [
            "Pages 14–17: Why pure PEG-400 fails alone vs. Urea + Glycerol + PEG-400 synergy.",
            "Pages 18–20: Extender roles (rheology, settling, film strength, tint strength, cost).",
            "Pages 24–27: Intermediate 23A (Table 1.10) & -15 °C Freeze/Thaw test (Table 1.12).",
            "Pages 28–32: Tables 2.1–2.8 (8 universal colorants with exact pigment vs. extender wt%).",
          ],
        },
      },
      {
        title: "EP2716721A1-Extender for colorants.pdf — Akzo Nobel (EP)",
        path: "/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf",
        tag: "MUST READ · 0% HEC",
        summary:
          "Exact AkzoNobel LSV (0.65–4.0 Pa·s), MSV (60–80 KU), HSV (10,000 s⁻¹), & ¶0042 / ¶0044 mandatory 0% HEC rule.",
        details: {
          issueFound:
            "Explicitly states in ¶0042 & ¶0044 why high-shear valve choke (> 0.8–1.0 Pa·s @ 10,000 s⁻¹) wears pump seals and why organic/cellulosic thickeners (HEC) fail in solvent alkyd paints.",
          solution:
            "Check Pages 4–6 (¶0038–0057) for Akzo's complete 3-zone viscosity blueprint and enforce 0% HEC with Bentone WBS / Attagel 50.",
          pageFocus: [
            "Pages 1–2 (¶0001–0011): Claim ratios & open-nozzle stalactite problem.",
            "Pages 4–6 (¶0038–0057): Exact LSV / MSV / HSV specs, ISO 2884 10,000 s⁻¹ test, & ¶0042/¶0044 zero-HEC rule.",
            "Pages 11–16 (¶0104–0114 & Ex. 1–3): Syringe build-up, Stormer 67–90 KU examples & Comp. Ex. A/B failures.",
          ],
        },
      },
      {
        title: "low zero voc machine colorants patent.pdf — Lorama (US Grant)",
        path: "/PDFs/low zero voc machine colorants patent.pdf",
        tag: "US 9,080,030 B2",
        summary: "Granted US version of WO2012034208A1 keeping post-tint viscosity within ±2.0% across latex & alkyd bases.",
        details: {
          issueFound: "Zero-VOC replacement for EG/DEG without post-tint paint viscosity crash.",
          solution: "Polysaccharide-modified alkyd + Intermediate 23A keeps ±2.0% post-tint stability.",
          pageFocus: ["Granted US claims + post-tint viscosity retention charts matching WO2012034208A1."],
        },
      },
    ],
  },
  {
    id: "raw-coas",
    group: "3. Raw Material COAs, Talc & Rheology Clays (Thickeners)",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    items: [
      {
        title: "QC_Certificate_MICRON TALC 2 MICRON.PDF",
        path: "/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2 MICRON.PDF",
        tag: "COA — PRODUCTION WINNER",
        summary:
          "20 Microns Ltd. (FDTALP30009): D50 = 2.854 µm (lot) / 1.98 µm, D97 = 9.631 µm, OA = 47.2, pH 9.36. 40% + 1.6% WBS = 4,560 → 1,074 mPa·s!",
        details: {
          issueFound:
            "+11.8% higher Oil Absorption (47.20 vs 42.20) than 2050 N requires full 10% DELTA-S 5225 wetting on Talc weight + Hegman ≥ 7.0 (≤ 12.5 µm).",
          solution:
            "Bench-proven Winner (83 MCB 7.0): 40% Talc 2 µm + 1.6% WBS hits 4,560 (10 rpm) → 1,074 mPa·s (100 rpm @ 30 °C RH4, 4.25:1) — staying 100% inside Colanyl MS 531 (1,000–2,000 mPa·s across 40–100 rpm) & protecting 0.015 ml A3-Max valves.",
          pageFocus: ["Page 1: D50 (2.854 µm), D97 (9.631 µm), Oil Absorption (47.20), 10% Slurry pH (9.36)."],
        },
      },
      {
        title: "QC_Certificate_MICRON TALC 2050 N.PDF",
        path: "/PDFs/Raw Materials/QC_Certificate_MICRON TALC 2050 N.PDF",
        tag: "COA — 5 µm BENCHMARK",
        summary:
          "20 Microns Ltd. (FDTALP30128): SG = 2.76, D50 = 6.245 µm, D97 = 22.132 µm, OA = 42.2. 40% base drops < 1,000 (3,640 → 891.6 mPa·s).",
        details: {
          issueFound:
            "Marketed as '5 micron', but D97 top-size hits 22.132 µm (Hegman ~6.2 streaks) and 40% base (84 MCB 7.1) drops below 1,000 mPa·s at 80–100 rpm (997.1 / 933.5 / 891.6 mPa·s) with 20.2% weaker rest hold.",
          solution:
            "Retain as archived 5 µm comparison benchmark (MC-BASE-40-5UM); use 2 µm Talc for production so valves never wear and viscosity stays > 1,000 mPa·s.",
          pageFocus: ["Page 1: Specific Gravity (2.76), D97 (22.132 µm), Oil Absorption (42.20), pH (9.35)."],
        },
      },
      {
        title: "MICRON TALC 2050.pdf — 20 Microns Product TDS",
        path: "/PDFs/Raw Materials/MICRON TALC 2050.pdf",
        tag: "TALC 2050 TDS",
        summary: "General product specification sheet for Micron Talc 2050 grade.",
        details: {
          issueFound: "Reference spec alongside lot COA QC_Certificate_MICRON TALC 2050 N.PDF.",
          solution: "Always verify D97 and Oil Absorption from the batch COA before adjusting dispersant demand.",
          pageFocus: ["Page 1: General grade properties and chemical purity."],
        },
      },
      {
        title: "BENTONE_WBS.pdf — Elementis",
        path: "/PDFs/Raw Materials/BENTONE_WBS.pdf",
        tag: "PRIMARY CLAY · 8% PRE-GEL",
        summary:
          "Beneficiated smectite clay: SG ~2.5, 98% < 53 µm dry → < 0.2 µm exfoliated platelets after ≥ 48 h 8% DM-water pre-gel (31,000 → 3,269 mPa·s RH6).",
        details: {
          issueFound:
            "Dry powder has particles up to 53 µm and rebuilds +11.6% to +22.7% viscosity over 24 h post-HSD if not pre-hydrated.",
          solution:
            "Mandatory: Make an 8% WBS Pre-Gel in pure DM water (< 10 ppm TDS) and hydrate ≥ 48 h before dosing. Rebuilds yield T₀% cleanly, collapses flat at 10,000 s⁻¹ (0% HEC needed!), and never degrades biologically.",
          pageFocus: ["Page 2: Chemical/physical data (SG 2.5, 98% < 53 µm) & Incorporation (8% pre-gel method)."],
        },
      },
      {
        title: "Attagel+50_TDS_30329508_EN.pdf — BASF Attapulgite Clay",
        path: "/PDFs/Raw Materials/thickners/Attagel+50_TDS_30329508_EN.pdf",
        tag: "WATER + ORGANIC DUAL",
        summary:
          "SG 2.4, 86% solids, pH 9.8, 9 µm dry → < 0.1 µm wet-sheared needles (Brookfield 700 cPs TDS). Used at 6.73% in Akzo US20150291821 Ex. 1!",
        details: {
          issueFound:
            "Needed high-ionic-tolerance inorganic clay alternative to Bentone WBS (6.73% in Akzo Ex. 1 Extender → ~1.4–2.29% in finished POS colorants).",
          solution:
            "TDS Page 1 confirms dual capability: gels ionic/non-ionic aqueous systems via < 0.1 µm interlocking needles AND organic liquids when dispersed with surfactant.",
          pageFocus: ["Page 1: Physical specs (SG 2.4, pH 9.8, 9 µm avg, +325 mesh 0.015%, Brookfield 700 cPs) & Applications."],
        },
      },
      {
        title: "Bentone-27.pdf — Elementis Organoclay (Solvent & Polar Systems)",
        path: "/PDFs/Raw Materials/thickners/Bentone-27.pdf",
        tag: "SOLVENT ORGANOCLAY",
        summary:
          "Organophilic hectorite (SG 1.80, moisture ≤ 3%) for pure Solvent MC (/solvent-mc: 1.0%) & ADD-6245/PEG 300 (0.3–0.4%) — NOT plain water!",
        details: {
          issueFound:
            "Unlike Bentone WBS & Attagel 50, Bentone 27 is organophilic — it does NOT hydrate in plain water and needs a polar activator in solvents.",
          solution:
            "Use Bentone WBS / Attagel 50 for water-glycol Universal colorants; reserve Bentone 27 for dedicated Solvent MC (Solvesso 100 / MPA + Acetone/Propylene Carbonate activator) or ADD-6245 PEG 300 oxides.",
          pageFocus: ["Pages 1–2: Polarity suitability, incorporation order, & polar activator % table."],
        },
      },
    ],
  },
  {
    id: "notes",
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
          solution: "Clean formatted summary of Valspar's tip-drying, viscosity & blocking patent.",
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
          solution: "Clean formatted summary of Akzo Nobel's open-nozzle & LSV/MSV/HSV patent.",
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
    id: "benchmarks",
    group: "5. Industry & Competitor Benchmarks (Viscosity, Hegman, pH & Extender Hints)",
    badge: "bg-sky-100 text-sky-800 border-sky-200",
    items: [
      {
        title: "SOUJANYA- Smartint Machine Colorants.pdf — Viscosity Reference (KU)",
        path: "/PDFs/hints of other companies/SOUJANYA- Smartint Machine Colorants.pdf",
        tag: "VISCOSITY 75 ± 15 KU",
        summary: "16-canister Smartint 1200 Series POS universal colorant TDS locking EVERY canister to 75 ± 15 KU (60–90 KU).",
        details: {
          issueFound: "Beginners often guess Stormer KU viscosity across different organic/inorganic POS canisters.",
          solution: "All 16 POS canisters (PW6, PBk7, PY74, PY83, PY138, PG7, PB15:3, PV23, PR112, PR254, PR122, PY42, PR101, Raw Umber) lock to 75 ± 15 KU (70–85 KU sweet spot) so pumps never stall cold (< 20 °C) or drip hot (50 °C).",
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
          solution: "Every one of Heubach's 15 US POS colorants runs at Hegman 6 (≤ 25 µm max coarse spec; aim ≥ 7.0 / ≤ 12.5 µm in lab for SANTINT 0.015 ml safety) and pH 8.3–8.9 (median 8.5).",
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
          solution: "Page 8 specifies 900-000 EXT (Canister EXT, Colour Index: Talc, 60% Solids by Wt, SG 1.78) — seeded in Market POS Refs (/commercial-colorants).",
          pageFocus: [
            "Pages 3–4: SmartTint® dry-tip, settling, freeze-thaw & post-tint viscosity drop overview.",
            "Pages 5–7: 400, 475, 500 & 700 POS VOC-free colourant series specs.",
            "Page 8 (950 In-Plant Series): 900-000 EXT row (Talc, 60 wt% solids, SG 1.78).",
          ],
        },
      },
      {
        title: "Heubach - talc exteneder.pdf — COLANYL® 500 / HOSTATINT™ 500 (MS 531)",
        path: "/PDFs/Heubach - talc exteneder.pdf",
        tag: "MS 531 (60% EXT · 78% SOLIDS)",
        summary: "COLANYL Extender MS 531 (60% extender, 78% total solids, 22% water, density 1.68 g/cm³) & Hostatint MS 532 (55% / 78% / 1.59).",
        details: {
          issueFound: "How much humectant/dispersant liquid does a commercial 60% extender paste hold alongside water?",
          solution: "COLANYL MS 531 holds 60% extender + 78% total solids (= 18% non-volatile polyglycol/dispersant) + 22% water at 1.68 g/cm³ density. Pairs with Sudarshan's 1.0–2.0 Pa·s (1,000–2,000 mPa·s) spec!",
          pageFocus: [
            "Page 2 & 4: Extender MS 531 / MS 532 purpose & VOC (< 800 ppm) notes.",
            "Page 3 bottom: COLANYL EXTENDER MS 531 row (60% / 78% / 22% / 1.68).",
            "Page 5 bottom: HOSTATINT EXTENDER MS 532 (55% / 78% / 22% / 1.59) & CC 532 (30% / 61% / 39% / 1.28).",
          ],
        },
      },
      {
        title: "Colanyl Extender MS 531 - Sudarshan Chemical Industries Limited_.pdf",
        path: "/PDFs/colonyl extender/Colanyl Extender MS 531 - Sudarshan Chemical Industries Limited_.pdf",
        tag: "1,000–2,000 mPa·s BENCHMARK",
        summary: "Sudarshan / Clariant TDS setting the 1.0–2.0 Pa·s (= 1,000–2,000 mPa·s) @ 25–30 °C commercial extender viscosity benchmark & pH 9.5.",
        details: {
          issueFound: "Your 40% Talc 2 µm base (83 MCB 7.0) stays 1,765 → 1,074 mPa·s (40–100 rpm) — 100% inside MS 531's 1,000–2,000 mPa·s corridor, whereas 5 µm 2050 N drops to 891.6 mPa·s!",
          solution: "Use 1,000–2,000 mPa·s (plus LSV 2,500–5,000 @ 10 rpm) as your factory extender corridor in Market POS Refs (/commercial-colorants).",
          pageFocus: [
            "Page 1–2: Viscosity 1.0–2.0 Pa·s (= 1,000–2,000 mPa·s), Density 1.30–1.40, pH 9.5, & waterborne/universal tinting note.",
          ],
        },
      },
    ],
  },
  {
    id: "solvent-mc",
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
          pageFocus: ["Page 3–4 (Table 1 & Fig. 3): Exact quote 'AEROSIL® fumed silica is not an effective thickener for aqueous solutions' + PEG 400 / R 805 table (5% = 60,000 mPa·s)."],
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
  {
    id: "visco-dispensers",
    group: "7. Additional Viscosity Patents & Dispenser Machines (SANTINT + COROB)",
    badge: "bg-purple-100 text-purple-900 border-purple-200",
    items: [
      {
        title: "WO2011151277A1.pdf — AkzoNobel 3-Zone LSV / MSV / HSV & 0% HEC",
        path: "/PDFs/Must Read patents/WO2011151277A1.pdf",
        tag: "VISCOSITY PATENT · AKZO",
        summary: "Earlier AkzoNobel publication defining 0.3–10 Pa·s LSV (0.01 s⁻¹), 60–80 KU MSV, 10,000 s⁻¹ HSV, and zero-cellulosic rule.",
        details: {
          issueFound: "Needed exact viscosity ceilings at rest, pumping, and valve exit so universal canisters never settle, stall, or clog.",
          solution: "Use LSV 0.65–4.0 Pa·s, MSV 60–80 KU (≤ 120 KU), HSV < 0.7 Pa·s @ 10,000 s⁻¹ (via 0% HEC + Bentone WBS / Attagel 50).",
          pageFocus: [
            "Pages 3–5: LSV / MSV / HSV limits & 0% organic cellulosic thickener rule.",
            "Pages 10–15: Viscosity & settling test tables across organic & oxide universal colorants.",
          ],
        },
      },
      {
        title: "US11655372.pdf — Valspar 2023 (< 1,000 cPs @ 20 rpm · Surfactant Titration · 68–134 KU)",
        path: "/PDFs/Must Read patents/US11655372.pdf",
        tag: "VISCOSITY · DANIEL FLOW",
        summary: "Reactive diluents & low-viscosity concentrates (< 1,000 cPs @ 20 rpm), Daniel Flow surfactant titration, & 14-colorant 68–134 KU table.",
        details: {
          issueFound: "How do you know exact minimum DELTA-S 5225 demand for a new pigment or Talc without under-wetting (thick paste) or over-dosing (soft paint)?",
          solution: "Ex. 1–5 teach incremental Dispersant Demand Titration (stop right after minimum viscosity plateau); Table 14 benchmarks 14 POS tints (68–134 KU) + latex/alkyd drop checks.",
          pageFocus: [
            "Ex. 1–5: Daniel Flow Point dispersant titration curve (exact DELTA-S 5225 dosing method).",
            "Tables 5, 6 & 14: < 1,000 cPs @ 20 rpm concentrate limits, post-tint KU drop & 14-colorant KU array.",
          ],
        },
      },
      {
        title: "US9040624.pdf — Valspar (50 °C × 14-Day Oven Aging & Universal Colorant Array)",
        path: "/PDFs/Must Read patents/US9040624.pdf",
        tag: "HEAT AGING · 50 °C × 14 D",
        summary: "Proves sealed 50 °C × 14-day heat-aging protocol alongside Room vs. Aged KU drift & tinting stability.",
        details: {
          issueFound: "Ambient 24 h stability can hide slow pigment/clay flocculation that shows up weeks later in Indian summer warehouses.",
          solution: "Seal glass jar cleanly (prevent water loss!) and hold 50 °C × 14 days (US 9,040,624 pp. 12, 16–19); verify < 10–15% drift and full 30 s hand-stir recovery.",
          pageFocus: [
            "Pages 12 & 16–19: 50 °C × 14-day heat-aging viscosity & separation protocols + universal array formulas.",
          ],
        },
      },
      {
        title: "WO2023250065A1.pdf — Sherwin-Williams (< 10 KU Post-Tint Paint Crash)",
        path: "/PDFs/Must Read patents/WO2023250065A1.pdf",
        tag: "PAINT DROP < 10 KU",
        summary: "46 pp. patent stopping >10–25 KU HEUR base-paint viscosity crashes by anchoring polymeric dispersants (cutoff < 10 KU drop).",
        details: {
          issueFound: "Small mobile surfactants (< 1,000 Da) strip HEUR associative thickeners inside retail base paints even when the colorant itself reads 75 KU.",
          solution: "Keep Surfactant ≤ 13% using polymeric wetting agents (DELTA-S 5225 / DISPERBYK-type) and test 8–12 oz/gal tint into latex base paint (must drop < 10 KU).",
          pageFocus: [
            "¶0008 & ¶0071: Low-MW surfactant HEUR stripping mechanism & < 10 KU acceptance bar across 12 colors.",
          ],
        },
      },
      {
        title: "WO2016040641A1.pdf — Sherwin-Williams (60 °C × 6 wk < 5 KU & MODULA HF)",
        path: "/PDFs/Must Read patents/WO2016040641A1.pdf",
        tag: "60 °C < 5 KU · FREEZE",
        summary: "31 pp. universal colorant patent setting 60 °C × 6-week drift < 5 KU, 3× Freeze-Thaw < 10 KU, and COROB MODULA HF (< 0.3 cm³) rules.",
        details: {
          issueFound: "Summer shipping/storage (> 50–60 °C) and cold cycles can gel or crash low-VOC tinters out of dispenser tolerance.",
          solution: "Validate 60 °C (sealed) < 5 KU shift and freeze-thaw < 10 KU shift using lecithin/non-ionic/anionic polymer dispersion.",
          pageFocus: [
            "¶044, ¶068–074: 60 °C × 6-week (< 5 KU) & 3× Freeze-Thaw (< 10 KU) protocols + COROB MODULA micro-dosing limits.",
          ],
        },
      },
      {
        title: "US7125919.pdf — Rohm & Haas (ASTM D2196 6 rpm = mPa·s & -15 vs -27 KU)",
        path: "/PDFs/Must Read patents/US7125919.pdf",
        tag: "6 RPM · POST-TINT",
        summary: "11 pp. patent linking Brookfield 6 rpm mPa·s + Stormer KU sag at 12 oz/gal worst-case deep-tone loading (-27 KU crash cut to -15 KU).",
        details: {
          issueFound: "Checking Stormer KU alone without low-rpm rotational viscosity (6–10 rpm) misses sagging in heavy architectural & EIFS tints.",
          solution: "Check both 10 rpm ViscoQC mPa·s AND 12 oz/gal worst-case tint drop in deep-tone base paints.",
          pageFocus: [
            "Pages 2–4: ASTM D2196 (Brookfield 6 rpm = mPa·s) & ASTM D562 (Stormer KU) test methods.",
            "Pages 8–10 (Tables 3.1, 4.2, 4.3, Ex. 13C–17): 114 KU control vs 86 KU sag vs 120 KU stabilized.",
          ],
        },
      },
      {
        title: "a3-max-e.pdf — SANTINT A3-Max POS Dispenser (YOUR LAB/SHOP MACHINE)",
        path: "/PDFs/Must Read patents/a3-max-e.pdf",
        tag: "YOUR MACHINE · 0.015 ML",
        summary: "2 pp. official brochure for SANTINT A3-Max: P1.1 piston, 0.015 ml min shot, 900 ml/min flow, 32 POM/SS canisters, 100% recirculation.",
        details: {
          issueFound: "P1.1 is strictly volumetric (no load-cell under the can) with tiny 0.015 ml Hummingbird nozzles — compressible air or >120 KU starves piston fill!",
          solution: "Use 2 µm Talc (Hegman ≥ 7.0), wait 24 h for micro-bubbles to clear, enter exact batch SG in Santint software, and lock 70–85 KU (≤ 120 KU cold).",
          pageFocus: [
            "Page 1: SANTINT India Service Hub (Bhiwandi, Maharashtra · nick@santint.com).",
            "Page 2: 12/16/24/32 canister specs, P1.1 0.015 ml min shot, 900 ml/min flow & '*depends on product property' footnote.",
          ],
        },
      },
      {
        title: "a3-e.pdf — SANTINT A3 / A3-Hummingbird (Z-VOC Recirculation Spec)",
        path: "/PDFs/Must Read patents/a3-e.pdf",
        tag: "SANTINT A3 · Z-VOC",
        summary: "Explains SANTINT's '100% Timed Recirculation' explicitly rated 'Suitable for Z-VOC Colorant' without nozzle purging.",
        details: {
          issueFound: "Timed recirculation prevents zero-VOC drying, BUT > 0.2% HEC traps micro-air bubbles inside recirculating lines.",
          solution: "Enforce 0% HEC + 0.40–0.65% Bentone WBS + PEG/PPG so recirculation stays bubble-free and resets gel at rest.",
          pageFocus: ["Page 2: Feature #4 (100% Timed Recirculation Z-VOC spec) & A3-HB 0.01 ml nozzle data."],
        },
      },
      {
        title: "a2-hb-e.pdf & A2-100pct-Parts-Manual.pdf — SANTINT A2 / Internal P1.1 Valve Manual",
        path: "/PDFs/Must Read patents/A2-100pct-Parts-Manual.pdf",
        tag: "SANTINT PARTS MANUAL",
        summary: "Exploded internal P1.1 piston, valve seals, recirculation tubes & Hummingbird drawings explaining why 2 µm D97 < 10 µm matters.",
        details: {
          issueFound: "Coarse 5 µm Talc (D97 22.1 µm) or dried polymer skins abrade P1.1 O-rings and choke narrow recirculation passages.",
          solution: "Inspect valve geometry here to enforce Hegman ≥ 7.0 (≤ 12.5 µm) and 0% HEC on every production batch.",
          pageFocus: ["Exploded valve assembly & piston seal drawings throughout Parts Manual (plus a2-hb-e.pdf overview)."],
        },
      },
      {
        title: "COROB Retail Dispensers (T300 / T500 / MODULA V-VG Brochures & TDSs)",
        path: "/PDFs/Must Read patents/MODULA_V-VG_TDS_n.03_February_2023.pdf",
        tag: "COROB RETAIL TDS",
        summary: "Links to COROB MODULA TDS (also see T300_TDS_n.05, T500_TDS_n.02 & brochures) benchmarking gear/bellows pumps & < 0.3 cm³ dosing.",
        details: {
          issueFound: "How do commercial retail COROB machines (T300 NPP500P, T500 NPP1000M, MODULA V/VG) compare against SANTINT A3-Max?",
          solution: "See /viscosity-docs?tab=corob for all 8 COROB brochures/TDS side-by-side (Note: Brochure-NOVAFLOW_N15J_v02.pdf & N15B_v02.pdf in folder are IN-PLANT factory machines ONLY — NOT retail POS dispensers).",
          pageFocus: [
            "T300_TDS_n.05_April_2026.pdf / T500_TDS_n.02_April_2026.pdf: Piston pumps.",
            "MODULA_V-VG_TDS_n.03_February_2023.pdf & Brochure-MODULA-v11.pdf: BPG bellows, gear & INV recirculation.",
            "Brochure-NOVAFLOW_N15J_v02.pdf (Ref only): In-plant factory 2,000 / 6,000 cPs spec — do NOT confuse with retail POS.",
          ],
        },
      },
    ],
  },
  {
    id: "viscoqc",
    group: "8. Anton Paar ViscoQC 300, Spindles, Brookfield & Lab Scans",
    badge: "bg-cyan-100 text-cyan-900 border-cyan-200",
    items: [
      {
        title: "C78IB007EN-B_ViscoQC300__InstrManual.pdf — Official 40-Page Manual",
        path: "/PDFs/viscoqc 300/C78IB007EN-B_ViscoQC300__InstrManual.pdf",
        tag: "MANUAL · 40 PP.",
        summary: "Your ViscoQC 300-R (0.7187 mNm) SOP: groove immersion, 5-revolution rule, Guard R Table 12, TruSine™, Toolmaster™ & Error codes.",
        details: {
          issueFound: "Shallow/deep dipping skews readings -10% to +20%; rushed low-rpm snaps read high; yanking magnetic spindles down damages jewel bearings.",
          solution: "Always dip 45° to the shaft groove, hold ≥ 20–30 s (5 revolutions @ 10 rpm), tilt SIDEWAYS to uncouple, and verify TruSine 0.0–0.5%.",
          pageFocus: [
            "Pages 7, 10, 19: RH2–RH7 set (190846), RH1 optional (190052), & sideways removal.",
            "Pages 20–25: SCF, Density default 1.0000 (mm²/s only!), Speed Scan (SpS), & TruMode™.",
            "Pages 28–39: Groove mark (§8.1.1), 5-Rev rule (p. 30), Guard Table 12 (p. 35), Error codes.",
          ],
        },
      },
      {
        title: "Spindle data.pdf — Anton Paar Official PDL (pp. 71–76 · RH2–RH7)",
        path: "/PDFs/viscoqc 300/Spindle data.pdf",
        tag: "SPINDLE PDL · RH2–RH7",
        summary: "Exact Mat. Nos. (190053–190248), AISI 316L dims (140 mm, 1.6 mm disc), SMC (4–400), SRC/YMC=---, & RH2 100 mPa·s turbulent floor.",
        details: {
          issueFound: "Why does USB export print SRC: 0 and YMC: 0, and why does RH2 read inaccurately below 100 mPa·s at > 40 rpm?",
          solution: "Footnotes b & c confirm SRC/YMC are unavailable for relative disc spindles; Footnote d limits RH2 to ≥ 100 mPa·s at > 40 rpm to avoid turbulent eddies. ViscoQC-R requires Guard R (191718) on RH2.",
          pageFocus: [
            "Pages 1–6 (PDL pp. 71–76): Individual CAD drawings, Ø mm, SMC, & R vs H min/max Pa·s tables for RH2 through RH7.",
          ],
        },
      },
      {
        title: "Brookfield spindle.pdf — AMETEK Brookfield Spindle Chart (LV / RV / HA / HB)",
        path: "/PDFs/viscoqc 300/Brookfield spindle.pdf",
        tag: "BROOKFIELD 1:1 MAP",
        summary: "Proves Brookfield RV-2..RV-7 === Anton Paar RH2..RH7 (1:1 cP/mPa·s spans!), while LV (#61–65) uses a ~10× softer spring.",
        details: {
          issueFound: "Delta TDSs cite Brookfield SP3 / SP4, while some US patents cite LV-3 (#63) or HA/HB series.",
          solution: "Translate Delta SP3 ↔ RH3 (SMC 10) and SP4 ↔ RH4 (SMC 20) 1:1! On LV patents, match actual mPa·s & keep RH3/RH4 torque 15–85% instead of copying LV spindle #.",
          pageFocus: [
            "Page 1 Top: LV Spindles (#61–65, 0.3–60 rpm) · Page 1 Bottom: RV / HA (2× RV) / HB (8× RV) 1–7 chart.",
          ],
        },
      },
      {
        title: "C78IP001EN-L_Brochure_ViscoQC_Series_screen.pdf — Series Brochure",
        path: "/PDFs/viscoqc 300/C78IP001EN-L_Brochure_ViscoQC_Series_screen.pdf",
        tag: "BROCHURE",
        summary: "ViscoQC 100 vs 300 capabilities, L/R/H spring torques, V-Collect software & Peltier/Pt100 probe options.",
        details: {
          issueFound: "Clarifies hardware differences between R (0.7187 mNm) vs L and H spring models and V-Collect export options.",
          solution: "See /viscoqc-300 for the interactive Torque % & Est. KU calculator built from these specs.",
          pageFocus: ["Complete series comparison & L/R/H torque specifications."],
        },
      },
      {
        title: "cup_200ml_annotated.png & asian_paints_deep_blue_25.5C.jpg — Lab Cup & AP Scan",
        path: "/PDFs/viscoqc 300/cup_200ml_annotated.png",
        tag: "200 ML CUP · AP BLUE",
        summary: "Your 250 mL R&D Cup (200 mL @ 70 mm, 73→60 mm ID) + Asian Paints Deep Blue 63 scan (3,480 → 913.6 mPa·s RH4 @ 25.5 °C).",
        details: {
          issueFound: "Saved 60% batch volume (200 mL vs 500 mL ISO beaker) while verifying RH4 has ~18.9 mm wall gap and benchmark AP 63 Deep Blue runs 3,480 → 913.6 mPa·s (3.81:1 ratio).",
          solution: "Fill cleanly to 70 mm (notch wet!), keep RH2 out of 200 mL cups, and see asian_paints_deep_blue_25.5C.jpg inside Market POS Refs.",
          pageFocus: ["Cup dimensions photo + /PDFs/viscosity results/asian_paints_deep_blue_25.5C.jpg scan."],
        },
      },
    ],
  },
  {
    id: "defoamers",
    group: "9. Defoamers Library (/PDFs/Defoamers/ — Water, Universal & In-Stock)",
    badge: "bg-indigo-100 text-indigo-900 border-indigo-200",
    items: [
      {
        title: "TEGO Foamex 810_EVONIK_TDS.pdf & 2019 MSDS (Sample In Lab)",
        path: "/PDFs/Defoamers/TEGO Foamex 810_EVONIK_TDS.pdf",
        tag: "⭐ #1 UNIVERSAL GRIND",
        summary: "100% Polyether siloxane copolymer + fumed silica (SG ~1.0): Waterborne SUITABLE + Solventborne PARTLY SUITABLE (Mineral Spirits soluble).",
        details: {
          issueFound: "Need a bead-mill & Talc grind defoamer that removes both macro- & micro-foam AND tolerates solvent alkyd enamels.",
          solution: "Use 0.3–0.6% in Stage A Talc grind or 0.5–0.8% (1.5–2.5% PG7) in raw-pigment MagCe bead milling; pair with compatible let-down emulsion if needed in Stage B. (Verify latest low-D4 India SDS vs 2019 US MSDS.)",
          pageFocus: [
            "TDS Page 1: Suitability circles (Waterborne ●, Solventborne ◐), Mineral Spirits ● solubility, 0.1–1.0% dose.",
            "MSDS (/PDFs/Defoamers/TEGO FOAMEX 810_MSDS_Rev dt.03.15.2019_Version 1.0.pdf): §3 flags 0.1–<1% D4.",
          ],
        },
      },
      {
        title: "TDS TEGO Foamex_16_TDS_EN_EN_TDS_PV_52056570_en_GB_WORLD.pdf & MSDS (Sample In Lab)",
        path: "/PDFs/Defoamers/TDS TEGO Foamex_16_TDS_EN_EN_TDS_PV_52056570_en_GB_WORLD.pdf",
        tag: "⭐ WATERBORNE GLOSS",
        summary: "100% Polyether siloxanes + organic polymers + fumed silica (SG 0.91–1.01), broad all-PVC gloss compatibility & zero D4 hazard flag.",
        details: {
          issueFound: "Need a clean-SDS grinding defoamer safe in low-PVC high-gloss waterborne architectural paints.",
          solution: "Great #1 waterborne-only grind defoamer (0.2–0.6%); TDS marks Solventborne Not Suitable, so test 8% alkyd tint before using universally.",
          pageFocus: [
            "TDS Page 1: Suitability (Waterborne ●, Solventborne grey), PVC compatibility & 0.1–1.0% dose.",
            "MSDS (/PDFs/Defoamers/MSDS TEGO FOAMEX 16.pdf): GHS Not Classified (clean!).",
          ],
        },
      },
      {
        title: "TDS__BYK-022__EN.pdf & SDS (Quoted ₹1,750/kg + 18% GST)",
        path: "/PDFs/Defoamers/TDS__BYK-022__EN.pdf",
        tag: "VOC-FREE <1500 PPM",
        summary: "Modified polysiloxanes + hydrophobic solids in Polyglycol (SG 1.00, VOC-free < 1,500 ppm, ~₹5.25/kg @ 0.3% colorant dose).",
        details: {
          issueFound: "Polyglycol carrier blends seamlessly with PEG 400/PPG 725, BUT high incompatibility causes craters if poured neat at low shear!",
          solution: "MUST add under high shear in Stage A Talc/bead-mill grind (0.2–0.8%); GHS Non-Hazardous. Also compare BYK-017 / BYK-024 in /defoamers.",
          pageFocus: [
            "TDS Pages 1–2: PVC 18–25 high-gloss, 0.05–0.8% coatings / 0.2–1.0% inks, high-shear warning.",
            "SDS (/PDFs/Defoamers/SDS__BYK-022__SDS_AU_EN.pdf): Non-hazardous; 0.995 g/cm³.",
          ],
        },
      },
      {
        title: "TDS_-_ADDITIVE_DF_5196.PDF — Harmony Organomodified Silicone",
        path: "/PDFs/Defoamers/TDS_-_ADDITIVE_DF_5196.PDF",
        tag: "⭐ BEST INDIAN STAGE B",
        summary: "Milky aqueous organomodified silicone (SG 0.99, pH 6.5, APEO-free, 0.3–1.5%) with alkali resistance, deaeration & OPV gloss flow.",
        details: {
          issueFound: "Water-dispersible Indian defoamer needed for Stage B low-shear Pidifine blending without mineral-oil top layering.",
          solution: "Alkali-resistant (safe @ pH 9.0–9.5 NaOH!) & OPV gloss compatible. Ask Harmony for % active solids, VOC ppm, & test 8% alkyd tolerance.",
          pageFocus: ["Page 1: Organomodified silicone specs (SG 0.99, pH 6.5), alkali resistance, deaeration & 0.3–1.5% dose."],
        },
      },
      {
        title: "TDS_-_ADDITIVE_DF_5796.PDF — Harmony 100% Active Defoamer",
        path: "/PDFs/Defoamers/TDS_-_ADDITIVE_DF_5796.PDF",
        tag: "INDIAN 100% CONC.",
        summary: "100% active advanced hydrophobic polymer concentrate (SG 0.99, pH 6.5, APEO-free, 0.05–0.50%), wide pH & temp stability.",
        details: {
          issueFound: "Low-dose 100% domestic alternative that tolerates 50 °C oven heat & high pH without floating (SG 0.99).",
          solution: "Trial at 0.1–0.5% vs TEGO 810. Note: Listed under Harmony's silicone/polymer family (does NOT claim silicone-free) — run 8% gloss crater test!",
          pageFocus: ["Page 1: 100% active concentrate, SG 0.99, wide temp/pH stability & 0.05–0.50% dosage."],
        },
      },
      {
        title: "TDS_-_ADDITIVE_DF_51181.PDF — Harmony Mineral Oil (In Stock)",
        path: "/PDFs/Defoamers/TDS_-_ADDITIVE_DF_51181.PDF",
        tag: "IN STOCK · R&D ONLY",
        summary: "100% Silicone-free, APEO-free Mineral Oil + alcohol ethoxylate (SG 0.82 ± 0.05, 0.1–0.3%); Note 1 warns of layer separation!",
        details: {
          issueFound: "Already in stock for R&D trials, BUT mineral oil separates on standing (SG 0.82 floats), misses micro-air, & has no VOC-free cert.",
          solution: "Shake well and use ONLY for temporary bench Talc-grind trials — not commercial universal POS cans. Note: uses Alcohol Ethoxylate to replace APEOs.",
          pageFocus: ["Page 1: Technical specs (SG 0.82), 0.1–0.3% split dosing & Note 1 layer-separation warning."],
        },
      },
      {
        title: "Defoamer_DAPRO_AP_7010_TDS_E.pdf & SDS (Elementis)",
        path: "/PDFs/Defoamers/Defoamer_DAPRO_AP_7010_TDS_E.pdf",
        tag: "MATTE / HIGH PVC",
        summary: "≥96% active ultra-fine wax in Mineral Oil + small silicone (SG 0.80–0.86, 0.2–0.5%); restricted to high-PVC matte waterborne paints.",
        details: {
          issueFound: "Creams rapidly in plain water and TDS limits let-down exclusively to higher-PVC matte coatings.",
          solution: "Skip for glossy Universal POS machine colorants (use TEGO 810/16 or BYK-022/017/024 or Harmony DF 5196 instead).",
          pageFocus: [
            "TDS Pages 1–2: Chemical props & high-PVC let-down restriction.",
            "SDS (/PDFs/Defoamers/DAPROTSAP7010_MTR_UGHS_EN.pdf): 50–100% paraffinic distillates, flash >175 °C.",
          ],
        },
      },
      {
        title: "silicone-defoamer-ases.avif — ASES Generic Silicone (In Stock Image Only)",
        path: "/PDFs/Defoamers/silicone-defoamer-ases.avif",
        tag: "❌ DO NOT USE BLINDLY",
        summary: "Product thumbnail only (no TDS/SDS attached); unverified generic PDMS silicone emulsions risk severe gloss/alkyd craters.",
        details: {
          issueFound: "No TDS or SDS in folder to confirm polyether modification or active content.",
          solution: "Hold out of colorant batches & MagCe bead mills unless supplier provides coating TDS and batch passes 8% gloss crater drawdown.",
          pageFocus: ["See complete comparison & star ratings on /defoamers."],
        },
      },
    ],
  },
  {
    id: "pidifine-additives",
    group: "10. Pidilite Pidifine Pastes (11 TDS + 5 SDS/MSDS) & Local Dispersants",
    badge: "bg-rose-100 text-rose-900 border-rose-200",
    items: [
      {
        title: "Pidicryl 6300 J - TDS (1).pdf — Pidilite Dispersant",
        path: "/PDFs/pidilite,harmony ingredients/Pidicryl 6300 J - TDS (1).pdf",
        tag: "INORG. DISPERSANT",
        summary: "Sodium polyacrylate 45 ± 1% solids, 0.1–5.0 Poise (10–500 mPa·s), APEO/Ammonia/Formaldehyde-free, pH 6.3–7.7.",
        details: {
          issueFound: "Strong inorganic dispersant for Talc/clay/TiO₂ (effective pH 5–12, > 80 °C), but needs an APEO-free non-ionic wetter on hydrophobic Talc.",
          solution: "Dose 1.5–3.0% on Talc + pair with non-ionic wetter (or stick with 10% neutralized DELTA-S 5225).",
          pageFocus: ["Page 1: Solids 45%, viscosity 0.1–5.0 Ps, pH 6.3–7.7 & APEO/Ammonia-free guarantee."],
        },
      },
      {
        title: "TDS_-_ADDITIVE_WD_5235.PDF — Harmony Dispersant",
        path: "/PDFs/pidilite,harmony ingredients/TDS_-_ADDITIVE_WD_5235.PDF",
        tag: "FILLER DISPERSANT",
        summary: "Carboxylate/sulfonate copolymer (SG 1.22, pH 7.0 ± 1.0, APEO-free) at 0.5–2.0% on pigments & fillers.",
        details: {
          issueFound: "Alternative APEO-free aqueous dispersant for inorganic pigments/fillers.",
          solution: "Combine with an APEO-free non-ionic wetter if testing in hydrophobic Talc 2 µm.",
          pageFocus: ["Page 1: Specific gravity 1.22, pH 7.0 ± 1.0, & 0.5–2.0% dosage."],
        },
      },
      {
        title: "pidinon-voaa-pdf.pdf — Pidinon VOAA (AVOID — APEO Class!)",
        path: "/PDFs/pidilite,harmony ingredients/pidinon-voaa-pdf.pdf",
        tag: "❌ AVOID — APEO RISK",
        summary: "Alkyl aryl polyglycol ether (HLB 13.1, 98% active, SG 1.04) — violates strict Zero-APEO rulebook!",
        details: {
          issueFound: "Alkyl aryl polyglycol ether belongs to the restricted APEO / NPE surfactant family.",
          solution: "Do NOT use in commercial zero-APEO POS colorants; use DELTA-S 5225 or Rhodasurf BC-630 instead.",
          pageFocus: ["Page 1: Chemical class ('Alkyl aryl polyglycol ether'), HLB 13.1, SG 1.04."],
        },
      },
      {
        title: "Pidifine SDS/MSDS Docs (P 701 · P 731 · P 751 · P 765 · P 768 — Official Viscosity Ranges!)",
        path: "/PDFs/Pidilite Pigment Pastes/sds msds/SDS PIDIFINE YELLOW FINE PASTE  701.pdf",
        tag: "PIDIFINE SDS VISC",
        summary: "Only official factory Pidifine viscosity specs: P 701 = 100–110 KU @ 30 °C; P 731/P 751 = 100–3,000 mPa·s; P 765/P 768 = 100–5,000 mPa·s!",
        details: {
          issueFound: "Individual Pidifine TDS sheets omit viscosity, while these 5 SDS PDFs show wide 1–50 Poise (100–5,000 mPa·s) batch tolerances & Zero-Ammonia/Amines warnings!",
          solution: "Always scan incoming Pidifine drums on ViscoQC 300 (RH3/RH4) inside Raw Materials (/raw-materials), and NEVER use Ammonia/Amines.",
          pageFocus: [
            "SDS PIDIFINE YELLOW FINE PASTE  701.pdf: 100–110 KU @ 30 °C, avoid Amines/Ammonia.",
            "PIDIFINE GREEN FINE PASTE  731.pdf & RED P 751.pdf: 1–30 Poise (100–3,000 mPa·s) @ 30 °C.",
            "PIDIFINE BLUE P 765.pdf & BLACK 768.pdf: 1–50 Poise (100–5,000 mPa·s) @ 30 °C (non-flammable).",
          ],
        },
      },
      {
        title: "Pidifine Green P 731 · Blue P 765 · Black P 768 TDS PDFs (+ SDS Links in /raw-materials)",
        path: "/PDFs/Pidilite Pigment Pastes/Pidifine Pigment Blue Fine Paste P 765 PB 15 3.pdf",
        tag: "BLUES / GREEN / BLACK",
        summary: "Direct TDS PDFs for P 765 (PB 15:3), P 731 (PG 7), & P 768 (PBk 7) — full 11-paste docs linked in Raw Materials & Pidifine Studio.",
        details: {
          issueFound: "All 11 Pidifine paste TDS specs (P 705, P 721, P 748, P 751, P 701, P 709, P 755, P 783, P 765, P 731, P 768) show density, solids, lightfastness & weatherfastness.",
          solution: "Inspect every individual Pidifine TDS & SDS side-by-side in Raw Materials (/raw-materials) and test incoming drums before running Premix Viscosity Estimator.",
          pageFocus: [
            "Blues/Green/Black: P 765 (PB 15:3), P 731 (PG 7), P 768 (PBk 7).",
            "Reds (/reds/): P 705 (PR 254), P 721 (PR 101 Oxide), P 748 (PR 112), P 751 (PR 8).",
            "Yellows (/yellows/): P 701 (PY 42), P 709 (PY 74), P 755 (PY 154), P 783 (PY 83) + brochures.",
          ],
        },
      },
    ],
  },
];

export default function PdfLibraryView() {
  const [openPaths, setOpenPaths] = useState<Record<string, boolean>>({});
  const [groupFilter, setGroupFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PDF_GROUPS.filter((g) => groupFilter === "ALL" || g.id === groupFilter)
      .map((g) => ({
        ...g,
        items: q
          ? g.items.filter(
              (item) =>
                item.title.toLowerCase().includes(q) ||
                item.tag.toLowerCase().includes(q) ||
                item.summary.toLowerCase().includes(q) ||
                item.details.issueFound.toLowerCase().includes(q) ||
                item.details.solution.toLowerCase().includes(q) ||
                item.details.pageFocus.some((p) => p.toLowerCase().includes(q))
            )
          : g.items,
      }))
      .filter((g) => g.items.length > 0);
  }, [groupFilter, searchQuery]);

  const totalCount = useMemo(
    () => PDF_GROUPS.reduce((acc, g) => acc + g.items.length, 0),
    []
  );
  const shownPaths = useMemo(
    () => filteredGroups.flatMap((g) => g.items.map((i) => i.path)),
    [filteredGroups]
  );

  const toggleOne = (path: string) =>
    setOpenPaths((prev) => ({ ...prev, [path]: !prev[path] }));
  const expandAll = () => {
    const next: Record<string, boolean> = { ...openPaths };
    shownPaths.forEach((p) => {
      next[p] = true;
    });
    setOpenPaths(next);
  };
  const collapseAll = () => setOpenPaths({});

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="pdfs"
        subtitle={`PDF Library (${totalCount} Curated Entries) · Why Read, Viscosity Hints & Exact Page Guides`}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center shrink-0">
                <FolderOpen className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900">
                  Complete PDF Library &amp; Source Documents ({shownPaths.length} of {totalCount})
                </h1>
                <p className="text-[11px] text-slate-500">
                  Click &quot;Why Read &amp; Page Guide&quot; on any document for viscosity clues, formulation traps &amp; exact page numbers
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={expandAll}
                className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Search, Group Filter & Deep-Guide Quick Links */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search PDFs, viscosity specs, defoamers, HEC, KU..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-teal-600"
              />
            </div>

            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-medium text-slate-800"
            >
              <option value="ALL">All 10 Document Groups ({totalCount})</option>
              {PDF_GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.group} ({g.items.length})
                </option>
              ))}
            </select>

            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold ml-auto">
              <Link
                href="/viscosity-docs"
                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200"
              >
                Viscosity &amp; Dispenser Docs ↗
              </Link>
              <Link
                href="/viscoqc-300"
                className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200"
              >
                ViscoQC 300 &amp; Spindles ↗
              </Link>
              <Link
                href="/defoamers"
                className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200"
              >
                Defoamers Guide ↗
              </Link>
              <Link
                href="/thickeners"
                className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200"
              >
                Thickeners (0% HEC) ↗
              </Link>
            </div>
          </div>
        </div>

        {filteredGroups.map((grp) => (
          <section
            key={grp.group}
            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
          >
            <div className="px-5 py-3 bg-slate-900 text-white text-sm font-bold flex items-center justify-between gap-2">
              <span>{grp.group}</span>
              <span className="text-[11px] font-mono text-slate-300">{grp.items.length} entries</span>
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
                          type="button"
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
