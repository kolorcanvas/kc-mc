"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Beaker,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  ExternalLink,
  FlaskConical,
  Gauge,
  HelpCircle,
  Info,
  Layers,
  ShieldAlert,
  Thermometer,
} from "lucide-react";
import AppNavbar from "./AppNavbar";
import HumectantGuidePanel from "./HumectantGuidePanel";
import LiveViscosityGuardrailsPanel from "./LiveViscosityGuardrailsPanel";
import SettlementGuidePanel from "./SettlementGuidePanel";
import SurfactantTitrationPanel from "./SurfactantTitrationPanel";

type PartId = "part0" | "part1" | "part2" | "part3" | "part4" | "part5" | "part6";

const ALL_PART_IDS: PartId[] = [
  "part0",
  "part1",
  "part2",
  "part3",
  "part4",
  "part5",
  "part6",
];

function resolvePartIdFromHash(hash: string): PartId | null {
  const clean = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!clean) return null;
  if (clean.startsWith("vis-part-0")) return "part0";
  if (clean.startsWith("vis-part-1")) return "part1";
  if (clean.startsWith("vis-part-2")) return "part2";
  if (clean.startsWith("vis-part-3")) return "part3";
  if (clean.startsWith("vis-part-4")) return "part4";
  if (
    clean.startsWith("vis-part-5") ||
    clean === "accelerated-oven-guide" ||
    clean === "settlement-deep-dive" ||
    clean === "humectant-demand-guide"
  ) {
    return "part5";
  }
  if (clean.startsWith("vis-part-6")) return "part6";
  return null;
}

interface ViscosityFaqItem {
  id: string;
  tag: string;
  tone: "emerald" | "indigo" | "rose" | "sky" | "amber";
  question: string;
  quickVerdict: string;
  details: { label: string; text: string }[];
  jumpHref: string;
  jumpLabel: string;
  patentLinks?: { label: string; href: string }[];
}

const VISCOSITY_FAQS: ViscosityFaqItem[] = [
  {
    id: "faq-surfactant",
    tag: "Surfactant (DELTA-S 5225)",
    tone: "emerald",
    question: "How do I find if Surfactant (DELTA-S 5225) is Under-Dosed, Correct, or Over-Loaded using ViscoQC 300?",
    quickVerdict:
      "Run a 15-min ViscoQC Flow-Point Titration with 0% Bentone WBS first: add +0.5% neutralized DELTA-S (10:1.5 w/ 25% NaOH) step-by-step @ 50/100 rpm until mPa·s hits bottom + 10–15% buffer (stay ≤ 13 wt%).",
    details: [
      {
        label: "Under-Dosed (Clumped)",
        text: "10 rpm spikes > 6,000 mPa·s & 100 rpm > 1,200 mPa·s (muddy clumps trapping water); adding +0.5% neutralized DELTA-S drops viscosity sharply (-25% to -60% at once).",
      },
      {
        label: "Sweet Spot ✅",
        text: "Next +0.5% DELTA-S changes 50/100 rpm by < 5% (Minimum Viscosity Demand Point reached, e.g. 3.5% min + 0.5% milling cushion = 4.0% DELTA-S on 40% Talc 2 µm).",
      },
      {
        label: "Over-Dosed (Excess Free Surf)",
        text: "Viscosity stops falling or creeps up, whips micro-foam, bleeds oily film, and drops tinted white wall paint > 10 KU (makes wall paint sag).",
      },
    ],
    jumpHref: "#vis-part-5c-surfactant",
    jumpLabel: "Jump to Part 5C Surfactant Titration + Curve ↓",
    patentLinks: [
      { label: "Valspar Study Guide", href: "/viscosity-docs?tab=valspar#dispersant-demand-guide" },
    ],
  },
  {
    id: "faq-humectant",
    tag: "Humectant (PEG 400 + PPG 725)",
    tone: "indigo",
    question: "How do I check if Humectant (PEG 400 + PPG 725) is Under-Dosed, Correct, or Over-Loaded?",
    quickVerdict:
      "Target 15–22% PEG 400 + PPG 725 (ratio 7:3 to 3:7). Combined (Humectant + DELTA-S) must stay ≤ 24–28% and Dry Solids ÷ Liquids = 0.8–2.75 : 1 so open nozzles stay wet without making wall paint runny or sticky.",
    details: [
      {
        label: "Under-Dosed (< 10–12%)",
        text: "Leave a cup or 30 mL syringe open 18–24 h: water evaporates fast into a crust, making top 10 rpm jump +30% to +200%+ (or EEEE motor overload). Pure PEG without PPG grows gummy 'stalactite' icicles (0–1/5 syringe score).",
      },
      {
        label: "Sweet Spot ✅ (15–22%)",
        text: "Uncovered cup stays wet 24 h (ViscoQC ±10–15% only); syringe tip scores 4–5/5 (wet drop, zero crust); stirring 8–10% into 95 KU white paint drops it < 10 KU (keeps ≥ 86 KU so walls don't sag); and 1 dried coat (~75 µm) hardens non-sticky overnight.",
      },
      {
        label: "Over-Dosed (> 24–28% Combined)",
        text: "Extra PEG/PPG never evaporates: sealed 10 rpm thins (< 650–1,000 mPa·s → settling), excess PPG floats as amber oil (-30% to -60% top drop), white paint crashes > 10 KU on roller, and dried 75 µm wall coat stays tacky & blisters under water!",
      },
    ],
    jumpHref: "#vis-part-5c-humectant",
    jumpLabel: "Jump to Part 5C Humectant Finder ↓",
    patentLinks: [
      { label: "AkzoNobel Study Guide", href: "/viscosity-docs?tab=akzo#humectant-demand-guide" },
      { label: "Akzo Patent Book", href: "/patent-book?tab=akzo" },
    ],
  },
  {
    id: "faq-hard-settlement",
    tag: "Hard vs. Soft Settlement + 50 °C Oven",
    tone: "rose",
    question: "How do I catch Hard Settlement vs. Soft Sedimentation (24/48/72 h Idle + 50–60 °C Oven) using 48 h+ Pre-Aged 8% Gel?",
    quickVerdict:
      "Measure 24/48/72 h UNDISTURBED Top 10 rpm at the 70 mm groove (24 h = true baseline after HSD shear rebuild), probe floor with a steel spatula, and back it up with one sealed GLASS jar at 50–55 °C × 7–14 days (cooled back to 25 °C).",
    details: [
      {
        label: "Day-1 (24 h) + 48/72 h Idle",
        text: "Pre-aged (> 48 h) 8% Bentone gel eliminates PEG-hydration clash! Still wait 24 h after HSD to set true Day-1 baseline (if < 500–650 mPa·s @ 10 rpm, boost Pre-Gel). Compare 48/72 h undisturbed top vs. 24 h (±10%).",
      },
      {
        label: "Soft Sedimentation (Fixable)",
        text: "Undisturbed Top 10 rpm drops -20% to -40%; spatula lifts creamy cushion (bottom 30% = 2×–4× thicker), and 30 s stir restores 24 h curve (±10%). Fix: +0.15–0.25% 8% Bentone Pre-Gel.",
      },
      {
        label: "50–60 °C Oven & Hard Cake",
        text: "72 h @ 25 °C misses slow oxide caking! Seal 1 GLASS jar @ 50–55 °C × 7–14 d (Valspar 50 °C / Sherwin 60 °C < 5 KU drift), cool to 25 °C: watery top (< 300–500) + rock cake (EEEE motor overload) or ±2–5% Torque flickers = boost DELTA-S + 2 µm Talc.",
      },
    ],
    jumpHref: "#accelerated-oven-guide",
    jumpLabel: "Open 50–60 °C Oven Graph & Upgraded Timeline ↓",
    patentLinks: [
      { label: "Valspar (50 °C × 14 d)", href: "/viscosity-docs?tab=valspar" },
      { label: "Sherwin (60 °C < 5 KU)", href: "/viscosity-docs?tab=sherwin" },
    ],
  },
  {
    id: "faq-water-bleed",
    tag: "Water Separation & Syneresis",
    tone: "sky",
    question: "How do I detect Water Separation, Syneresis, or Surfactant / PPG Bleeding using ViscoQC 300?",
    quickVerdict:
      "Inspect undisturbed jar surface by eye first (clear watery pool = Water Syneresis; amber oily film = Surfactant/PPG bleed), then compare Unstirred Groove vs. 30 s Stirred (or pipette top layer into a small cup filled to groove).",
    details: [
      {
        label: "Clue A — Sharp Unstirred Top Drop",
        text: "Separated liquid around top disc causes unstirred 10 rpm to drop -30% to -80% (~10–300 mPa·s, < 10–15% Tq on pipetted top), then jump back up after 30 s stir.",
      },
      {
        label: "Clue B — 30 s Hold Slip Drift",
        text: "During constant 10 rpm (30 s hold), Torque drifts down or chatters as thin bled liquid lubricates the steel disc.",
      },
      {
        label: "Exact Fix",
        text: "Clear water syneresis → +0.15–0.20% Bentone WBS Pre-Gel (or trim excess free water). Amber oily bleed → trim excess PPG 725 / free surfactant (≤ 13% DS) and keep PEG:PPG balanced (7:3 to 3:7).",
      },
    ],
    jumpHref: "#vis-part-5c",
    jumpLabel: "Jump to Part 5C Water & Bleed Section ↓",
  },
  {
    id: "faq-drop-downs",
    tag: "Viscosity Drop-Downs",
    tone: "amber",
    question: "How do I detect In-Can Viscosity Drop-Downs (Aging) AND Post-Tint Wall Paint Crash?",
    quickVerdict:
      "Always compare samples cooled/warmed to the EXACT same 25 °C (every 5 °C warmer shifts mPa·s ~10–15% lower!), both on neat aged colorant and on 8–10 oz/gal tinted base paint.",
    details: [
      {
        label: "In-Can Collapse (50–60 °C × 7–14 d)",
        text: "Healthy Bentone WBS stays within ±10–15% of Day-1 (24 h) curve. A > -20% drop across ALL speeds (10 → 100 rpm) proves HEC bacterial/heat cleavage or collapsed gel.",
      },
      {
        label: "Post-Tint Wall Paint Drop",
        text: "Scan untinted white latex base paint (10 → 100 rpm @ 25 °C) → stir in 8–10 oz/gal colorant → re-scan. Drop > 15–20% (> 10 KU) means excess free surfactant (> 13%) or humectant/water (> 28%).",
      },
    ],
    jumpHref: "#vis-part-5c",
    jumpLabel: "Jump to Part 5C Drop-Downs ↓",
    patentLinks: [
      { label: "Sherwin (< 10 KU Drop)", href: "/viscosity-docs?tab=sherwin" },
      { label: "Rohm & Haas + Lorama", href: "/viscosity-docs?tab=rohm" },
    ],
  },
  {
    id: "faq-groove",
    tag: "Spindle Groove & 200 mL Cup",
    tone: "indigo",
    question: "Can I dip RH3 / RH4 shallower or deeper than the shaft groove, and does my 200 mL cup (70 mm) work?",
    quickVerdict:
      "NEVER dip shallower (-10% to -40% error) or deeper (+5% to +20% error + Toolmaster™ risk) than the machined groove. Your 200 mL cup (70 mm fill, 60–73 mm ID) fits RH3 & RH4 cleanly (Guard R optional per Manual Table 12).",
    details: [
      {
        label: "Exact Calibration Line",
        text: "Fill liquid cleanly to 70 mm (bottom of vertical top grooves) so paint sits squarely on the shaft notch with ≥ 10 mm gap above the cup floor; tilt disc 45° to avoid trapped air bubbles.",
      },
      {
        label: "How to Check Different Layers Safely",
        text: "Never dunk deeper! Use (1) Before-Stir vs. After-Stir at exact groove, (2) 50 ml syringe/pipette transfer of top/bottom layers to a small cup filled to groove, or (3) Decant top 70% → scan bottom 30%.",
      },
    ],
    jumpHref: "#vis-part-4d",
    jumpLabel: "View Annotated 200 mL Cup & Groove Rules (Part 4D) ↓",
    patentLinks: [
      { label: "ViscoQC 300-R Study Tab", href: "/viscosity-docs?tab=viscoqc" },
    ],
  },
  {
    id: "faq-zero-hec",
    tag: "Why 0% HEC",
    tone: "rose",
    question: "Why must HEC (Natrosol / Cellulosic Thickener) stay strictly 0% even if ViscoQC 100 rpm looks okay?",
    quickVerdict:
      "Your ViscoQC RH3/RH4 cannot spin Akzo's 10,000 s⁻¹ nozzle shear — HEC chokes 0.015 ml A3-Max valves (> 0.8–1.0 Pa·s HSV), crashes in alkyd paints, traps air, and spoils enzymatically.",
    details: [
      {
        label: "Akzo EP 2 716 721 A1 ¶0042 & ¶0044",
        text: "Inorganic Bentone WBS clay collapses flat at 10,000 s⁻¹ (20–100 or 500–700 mPa·s HSV) and works in both waterborne + alkyd paints. Cellulosic HEC stays tangled at 10,000 s⁻¹, wears piston seals, and kicks out as gel lumps in alkyds.",
      },
      {
        label: "A3-Max Recirculation + Spoilage",
        text: "HEC traps compressible micro-air during timed recirculation (ruining 0.015 ml volume shots), skins on open tips, and suffers > -20% bacterial viscosity loss in warm stores.",
      },
    ],
    jumpHref: "/viscosity-docs?tab=akzo#zero-hec-rule",
    jumpLabel: "Read Full 0% HEC Deep Dive on AkzoNobel Page →",
  },
  {
    id: "faq-viscoqc-limits",
    tag: "ViscoQC 300 Speeds & Units",
    tone: "sky",
    question: "Why do mPa·s and mm²/s show identical numbers, and can ViscoQC 300 go past 100 rpm (150 / 200 / 250 rpm)?",
    quickVerdict:
      "ViscoQC default Density = 1.0000 makes Dynamic (mPa·s) = Kinematic (mm²/s = mPa·s ÷ SG) — ALWAYS track Vis. mPa·s! Yes, motor reaches 250 rpm (with custom C0 = 200 rpm), subject to RH3/RH4 Torque limits.",
    details: [
      {
        label: "Max Viscosity at High Speeds (SMC: RH3 = 10 · RH4 = 20)",
        text: "At 100% EEEE overload: RH4 caps at 2,000 mPa·s (100 rpm), 1,333 (150 rpm), 1,000 (200 rpm), and 800 (250 rpm) — RH3 is half that. Keep Torque 15–85% and run 10 → 100 rpm for AP/Delta/COROB comparisons.",
      },
      {
        label: "Why 150–200 rpm Is Optional Only",
        text: "100 rpm is the highest ISO/ASTM standardized R/H speed (200 rpm is non-standard 'C0'), and 250 rpm in an open 200 mL cup causes vortexing and still never reaches 10,000 s⁻¹.",
      },
    ],
    jumpHref: "#vis-part-0",
    jumpLabel: "Jump to First-Timer ViscoQC Dictionary (Part 0) ↓",
    patentLinks: [
      { label: "ViscoQC 300-R Study Tab", href: "/viscosity-docs?tab=viscoqc" },
      { label: "COROB Caps", href: "/viscosity-docs?tab=corob" },
    ],
  },
];

export default function ViscosityGuideView() {
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([]);
  const [openParts, setOpenParts] = useState<PartId[]>([]);
  const [showMasterRefTable, setShowMasterRefTable] = useState<boolean>(false);

  const togglePart = (id: PartId) => {
    setOpenParts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openPartForHash = useCallback((href: string) => {
    const idx = href.indexOf("#");
    const hash = idx >= 0 ? href.slice(idx) : href;
    const partId = resolvePartIdFromHash(hash);
    if (partId) {
      setOpenParts((prev) => (prev.includes(partId) ? prev : [...prev, partId]));
      const targetId = hash.replace(/^#/, "");
      if (targetId) {
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash) {
      openPartForHash(window.location.hash);
    }
    const onHashChange = () => openPartForHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [openPartForHash]);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppNavbar activeSection="viscosity-guide" />

      <main className="max-w-[1440px] mx-auto px-3 sm:px-6 py-5 space-y-6">
        {/* HERO BANNER + STORY NAVIGATION */}
        <section className="bg-gradient-to-r from-slate-950 via-teal-950 to-indigo-950 text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-4xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider bg-teal-900/70 border border-teal-700 text-teal-200 px-2.5 py-0.5 rounded-full">
                <Gauge className="w-3.5 h-3.5" /> Master Viscosity, Rheology &amp; POS Pumpability Guide
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Extender Pastes &amp; Finished POS Colorants — Exact Viscosities in KU, mPa·s (cPs) &amp; Pa·s
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Every viscosity rule, pumpability limit, and temperature window from{" "}
                <strong>AkzoNobel (EP2716721A1 / US20150291821A1)</strong>,{" "}
                <strong>Glidden (US 5,340,394)</strong>, <strong>Lorama</strong>,{" "}
                <strong>Colanyl® MS 531</strong>, <strong>Soujanya Smartint</strong>,{" "}
                <strong>Pidifine SDS</strong>, <strong>Delta Lab Sheets</strong>,{" "}
                <strong>Asian Paints Deep Blue</strong>, and <strong>your own ViscoQC 300 experiments</strong>—explained
                in both <strong>simple everyday words</strong> and <strong>exact lab numbers</strong>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setShowMasterRefTable(true);
                  setTimeout(() => {
                    document.getElementById("vis-master-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }, 40);
                }}
                className="bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" /> Master Quick Table
              </button>
              <a
                href="#vis-faq"
                className="bg-amber-600 hover:bg-amber-500 px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1"
              >
                <HelpCircle className="w-3.5 h-3.5" /> Quick Lab FAQs (8)
              </a>
              <Link
                href="/pidifine-extender"
                className="bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-1.5 rounded-lg font-semibold"
              >
                ← 40% Extender Page
              </Link>
              <Link
                href="/pidifine-1pct"
                className="bg-emerald-700 hover:bg-emerald-600 px-3 py-1.5 rounded-lg font-semibold"
              >
                ← 1% Pigment Paste Page
              </Link>
            </div>
          </div>

          {/* 7-Part Interactive Table of Contents with Direct Sub-Section Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[11px]">
            {[
              {
                href: "#vis-part-0",
                tag: "START HERE",
                title: "ViscoQC & Rheology Terms",
                subs: [
                  { href: "#vis-part-0", text: "• Dynamic (mPa·s) vs. Kinematic (mm²/s)" },
                  { href: "#vis-part-0-cols", text: "• Torque %, Shear Rate, Stress & °C" },
                  { href: "#vis-part-0-fluids", text: "• Shear-Thinning, Thickening & 10 Terms" },
                ],
              },
              {
                href: "#vis-part-1",
                tag: "PART 1",
                title: "Units & Stormer KU",
                subs: [
                  { href: "#vis-part-1", text: "• 1A. mPa·s = cPs · Poise · Pa·s" },
                  { href: "#vis-part-1-ladder", text: "• 1B. Ladder & Common Mistakes" },
                  { href: "#vis-part-1-ku", text: "• 1C. Stormer KU & 3 Blind Spots" },
                ],
              },
              {
                href: "#vis-part-2",
                tag: "PART 2",
                title: "Extender & 12 Pidifine",
                subs: [
                  { href: "#vis-part-2", text: "• 2A. Colanyl MS 531 vs. Your 40% Scans" },
                  { href: "#vis-part-2b", text: "• 2B. All 12 Pidifine Mix & Match (ViscoQC)" },
                ],
              },
              {
                href: "#vis-part-3",
                tag: "PART 3",
                title: "Patents, Pumps & A3-Max",
                subs: [
                  { href: "#vis-part-3a", text: "• 3A. AkzoNobel LSV / MSV / HSV Matrix" },
                  { href: "#vis-part-3e", text: "• 3B–3E. Glidden, COROB & Patent PDFs" },
                  { href: "#vis-part-3f", text: "• 3F. Your SANTINT A3-Max (vs. A3/A2)" },
                ],
              },
              {
                href: "#vis-part-4",
                tag: "PART 4",
                title: "10–50 °C, Spindles & Cup",
                subs: [
                  { href: "#vis-part-4a", text: "• 4A. Stormer KU ↔ ViscoQC mPa·s" },
                  { href: "#vis-part-4b", text: "• 4B. RH3 vs. RH4 Spindle Selection" },
                  { href: "#vis-part-4c", text: "• 4C. Official Manual & RH1–RH7 Sizes" },
                  { href: "#vis-part-4d", text: "• 4D. Your 250 mL Cup (70 mm) + Photo" },
                ],
              },
              {
                href: "#vis-part-5",
                tag: "PART 5",
                title: "Data Bank, Judge & Detective",
                subs: [
                  { href: "#vis-part-5", text: "• 5A. Interactive Lab QC Judge" },
                  { href: "#vis-part-5b", text: "• 5B. Asian Paints Deep Blue + Delta Bank" },
                  { href: "#vis-part-5c", text: "• 5C. Hard Settling, Humectant & Surfactant QC" },
                ],
              },
              {
                href: "#vis-part-6",
                tag: "PART 6",
                title: "Master Verdict & Shop Rules",
                subs: [
                  { href: "#vis-part-6a", text: "• 6A. 6 Key Patent & Lab Observations" },
                  { href: "#vis-part-6b", text: "• 6B. 8 Golden Lab Handling Rules" },
                  { href: "#vis-part-6c", text: "• 6C. Complete Stage-by-Stage Target Sheet" },
                ],
              },
            ].map((card) => (
              <div
                key={card.href}
                className="bg-white/10 border border-white/15 rounded-lg px-3 py-2.5 flex flex-col gap-1.5 hover:bg-white/15 transition"
              >
                <a
                  href={card.href}
                  onClick={() => openPartForHash(card.href)}
                  className="block group"
                >
                  <span className="block font-mono text-[10px] font-bold text-teal-300">{card.tag}</span>
                  <span className="block font-bold text-white group-hover:text-teal-200 leading-tight">
                    {card.title}
                  </span>
                </a>
                <ul className="space-y-0.5 border-t border-white/10 pt-1.5 text-[10.5px]">
                  {card.subs.map((sub) => (
                    <li key={sub.text}>
                      <a
                        href={sub.href}
                        onClick={() => openPartForHash(sub.href)}
                        className="text-slate-300 hover:text-teal-200 hover:underline block leading-snug"
                      >
                        {sub.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== TOP MASTER QUICK-REFERENCE TABLE DROPDOWN ==================== */}
        <section id="vis-master-table" className="scroll-mt-20 bg-white border-2 border-emerald-400 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowMasterRefTable((v) => !v)}
            className="w-full px-5 py-3.5 bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-emerald-300 shrink-0" />
              <div>
                <div className="font-bold text-sm">
                  Master Quick-Reference Table — LSV, MSV, HSV, Ratio &amp; Stability (Pidifine + 40% Talc 2 µm)
                </div>
                <div className="text-[11px] text-emerald-200">
                  All patent rules + ViscoQC 300 (RH3/RH4) + Stormer KU + Stability limits in 1 single table — click to expand
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <span className="bg-emerald-800/80 border border-emerald-600 px-2.5 py-0.5 rounded-full">
                {showMasterRefTable ? "Hide Table ▲" : "Open Master Table ▼"}
              </span>
            </div>
          </button>

          {showMasterRefTable && (
            <div className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="rounded-lg border border-teal-200 bg-teal-50/60 px-3.5 py-2.5 text-[11px] text-teal-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Reminder:</strong> Your neat <strong>40% Talc 2 µm Base Drum</strong> alone runs thicker (
                  <strong className="font-mono">4,560 → 1,074 mPa·s @ 30 °C</strong>, RH4, Ratio{" "}
                  <strong className="font-mono">4.25:1</strong>) because it dilutes when mixed with Pidifine paste + water + PEG/PPG.
                  Targets below apply to your <strong>final blended colorant</strong> for <strong>SANTINT A3-Max</strong>.
                </span>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  <a
                    href="#accelerated-oven-guide"
                    onClick={() => openPartForHash("#accelerated-oven-guide")}
                    className="rounded bg-indigo-700 hover:bg-indigo-600 px-2.5 py-1 text-[10px] font-bold text-white"
                  >
                    Read 7-Day Stability &amp; PDF Refs ↓
                  </a>
                  <Link
                    href="/viscosity-docs?tab=akzo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-teal-800 hover:bg-teal-700 px-2.5 py-1 text-[10px] font-bold text-white"
                  >
                    Full Patent Study Page ↗
                  </Link>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full min-w-[1060px] text-[11px] text-left">
                  <thead className="bg-slate-900 text-white text-[10px] uppercase">
                    <tr>
                      <th className="py-2.5 px-3 w-[12%]">Zone / Check</th>
                      <th className="py-2.5 px-2.5 w-[15%]">Patent / Original Unit</th>
                      <th className="py-2.5 px-2.5 w-[16%] bg-emerald-950">ViscoQC 300 Target (25–30 °C)</th>
                      <th className="py-2.5 px-2.5 w-[14%]">Stormer KU / Physics</th>
                      <th className="py-2.5 px-2.5 w-[11%]">Spindle &amp; Torque</th>
                      <th className="py-2.5 px-2.5 w-[11%]">If Too Low</th>
                      <th className="py-2.5 px-2.5 w-[11%]">If Too High</th>
                      <th className="py-2.5 px-3 w-[10%]">Shop Fix</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 align-top">
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        1. LSV — Low Shear
                        <span className="block font-normal text-[10px] text-slate-500">Sitting still / storage</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        <strong>AkzoNobel EP2716721A1</strong> (<span className="font-mono">0.01 s⁻¹</span>): Sweet spot{" "}
                        <strong>650–4,000</strong> · Pref Max <strong>≤ 6,000 mPa·s</strong>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-emerald-950 bg-emerald-50/40">
                        <strong>@ 10 rpm:</strong>
                        <span className="block">• Full POS (40% Talc): <strong>1,800–3,500</strong> (AP 3,480)</span>
                        <span className="block">• Oxides (P 721/701): <strong>2,000–4,500</strong></span>
                        <span className="block">• 1–5% Base: <strong>1,200–2,500</strong></span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        Holds Talc &amp; SG 5.1 oxides suspended (Stokes&apos; Law) &amp; locks open tips.
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        <strong>RH3</strong> (25% / light) · <strong>RH4</strong> (40% organics, oxides) · Torque{" "}
                        <strong>15–85%</strong>
                      </td>
                      <td className="py-2.5 px-2.5 bg-amber-50/30 text-amber-950">
                        &lt; 500–650: settling, hard cake &amp; nozzle drip.
                      </td>
                      <td className="py-2.5 px-2.5 bg-rose-50/30 text-rose-950">
                        &gt; 6,000: piston intake lag &amp; first-drop pressure spike.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        Low → +0.15–0.25% <strong>8% WBS Pre-Gel</strong>. High → free DM water / trim WBS.
                      </td>
                    </tr>

                    <tr>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        2. MSV — Medium Shear
                        <span className="block font-normal text-[10px] text-slate-500">Stirring &amp; shelf body</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        <strong>Akzo:</strong> 60–80 KU (max 120)<br />
                        <strong>Soujanya:</strong> 75 ± 15 KU (60–90)<br />
                        <strong>Delta Ref:</strong> 1,075–1,864 mPa·s (30–60 rpm)
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-emerald-950 bg-emerald-50/40">
                        <strong>@ 30–50 rpm:</strong>
                        <span className="block">• Full POS / Oxides: <strong>1,000–1,850</strong> (AP 1,726)</span>
                        <span className="block">• 1–5% Base: <strong>500–1,000</strong></span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        <strong>Stormer 200 rpm:</strong>
                        <span className="block">• Room: <strong>70–85 KU</strong> (60–90)</span>
                        <span className="block">• Cold &lt;20 °C: <strong>≤ 90</strong> (Cap <strong>≤ 120 KU</strong>)</span>
                        <span className="block">• Hot 50 °C: <strong>≥ 60 KU</strong></span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        RH3 / RH4 (same spindle). Always <strong>wait 24 h</strong> after mixing!
                      </td>
                      <td className="py-2.5 px-2.5 bg-amber-50/30 text-amber-950">
                        &lt; 60 KU: watery top syneresis &amp; hot summer tip drip.
                      </td>
                      <td className="py-2.5 px-2.5 bg-rose-50/30 text-rose-950">
                        &gt; 90 KU room / &gt; 120 KU cold: traps air foam &amp; A3-Max starves.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        Chill Oxides (P 701) to 15–18 °C for 2 h to verify ≤ 120 KU.
                      </td>
                    </tr>

                    <tr>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        3. HSV — High Shear
                        <span className="block font-normal text-[10px] text-slate-500">Fast valve pumping</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        <strong>Akzo (10,000 s⁻¹):</strong> 20–400 overall (Organics 20–100 · Oxides 500–700)<br />
                        <strong>Glidden:</strong> 300 s⁻¹ @ 3 mm nozzle
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-emerald-950 bg-emerald-50/40">
                        <strong>@ 100 rpm (proxy):</strong>
                        <span className="block">• Full POS / Oxides: <strong>500–950</strong> (AP 913.6)</span>
                        <span className="block">• 1–5% Base: <strong>350–750</strong></span>
                        <span className="block">• Hard Ceiling: <strong>≤ 1,100</strong></span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        100 rpm (~21–40 s⁻¹) is ~300× slower than 10,000 s⁻¹ — AP 913.6 projects to ~26–37 mPa·s @ 10k s⁻¹!
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        RH3 max 850 (1,000 = 100% EEEE); RH4 safe up to 1,700 mPa·s.
                      </td>
                      <td className="py-2.5 px-2.5 bg-amber-50/30 text-amber-950">
                        &lt; 200: slips past P1.1 piston seals &amp; spits on shut-off.
                      </td>
                      <td className="py-2.5 px-2.5 bg-rose-50/30 text-rose-950">
                        &gt; 1,100: wears valve seals &amp; ruins 0.015 ml shots.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        Keep <strong>HEC = 0%</strong>! Use DELTA-S + Bentone WBS + 2 µm Talc only.
                      </td>
                    </tr>

                    <tr>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        4. Shear Ratio &amp; Rebuild
                        <span className="block font-normal text-[10px] text-slate-500">Thixotropy curve</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        <strong>Glidden:</strong> Recovers in <strong>15 min</strong>.<br />
                        <strong>Delta:</strong> +11.6–22.7% build over <strong>24 h</strong>.
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-emerald-950 bg-emerald-50/40">
                        <strong>10 ÷ 100 rpm:</strong>
                        <span className="block"><strong>3.0 : 1 to 5.0 : 1</strong></span>
                        <span className="block">(AP 3.81:1 · 40% 2µm 4.25:1)</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        Proves Bentone clay thins 3–5× during A3-Max pumping and rebuilds cleanly at rest.
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        200 mL cup @ 70 mm fill line · pin groove submerged.
                      </td>
                      <td className="py-2.5 px-2.5 bg-amber-50/30 text-amber-950">
                        &lt; 2.0:1: too watery (settles) OR high HEC (stays stiff).
                      </td>
                      <td className="py-2.5 px-2.5 bg-rose-50/30 text-rose-950">
                        &gt; 6.5:1: heavy jelly snap — check 1st small shot accuracy.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        Wait 24 h before final trim; never trim at 0 h off HSD.
                      </td>
                    </tr>

                    <tr>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        5. 7-Day Stability &amp; Settling
                        <span className="block font-normal text-[10px] text-slate-500">50–55 °C glass jar</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        <strong>Valspar:</strong> 50 °C × 14 d<br />
                        <strong>Sherwin / Evonik:</strong> 60 °C drift &lt; 5 KU · Paint drop &lt; 10 KU
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-emerald-950 bg-emerald-50/40">
                        <strong>Cool to 25 °C (No stir first!):</strong>
                        <span className="block">• Top 10 rpm drift: <strong>≤ ±15–20%</strong></span>
                        <span className="block">• Bottom 30%: <strong>≤ 2–4×</strong> Top</span>
                        <span className="block">• 30 s Stir Recovery: <strong>≥ 85–90%</strong></span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        Eye check first: Water puddle = Syneresis; Amber oil = PPG/Surfactant bleed; 75 µm film dries hard.
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        Glass jar (&lt; 0.5 g wt loss) · Spatula probe before decanting!
                      </td>
                      <td className="py-2.5 px-2.5 bg-amber-50/30 text-amber-950">
                        Top -20 to -40% + recovers in 30 s = soft settling (+WBS Pre-Gel).
                      </td>
                      <td className="py-2.5 px-2.5 bg-rose-50/30 text-rose-950">
                        Top -30 to -60% amber oil = cut PPG; Rock cake (EEEE) = boost DELTA-S + 2 µm Talc.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        Keep Plastics ≤ 23.5% (28% max), Surf ≤ 13%, Hegman ≥ 7.0.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl bg-slate-900 text-slate-100 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div>
                  <strong className="text-emerald-300">Daily 4-Number Checklist:</strong>{" "}
                  <strong>10 rpm:</strong> `1,800–3,500` Organics (`2,000–4,500` Oxides) ·{" "}
                  <strong>100 rpm:</strong> `500–950 mPa·s` (`≤ 1,100`) ·{" "}
                  <strong>Ratio:</strong> `3.0–5.0 : 1` (`0% HEC`) ·{" "}
                  <strong>Stormer (24 h):</strong> `70–85 KU` Room / `≤ 120 KU` Cold / `≥ 60 KU` Hot.
                </div>
                <a
                  href="#accelerated-oven-guide"
                  onClick={() => openPartForHash("#accelerated-oven-guide")}
                  className="text-amber-300 hover:underline font-bold shrink-0"
                >
                  Open Complete Stability Protocol &amp; PDF Links →
                </a>
              </div>
            </div>
          )}
        </section>

        {/* ==================== TOP INTERACTIVE DIAGNOSTIC FAQ ACCORDION ==================== */}
        <section id="vis-faq" className="scroll-mt-20 bg-white border-2 border-teal-300 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-teal-950 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <HelpCircle className="w-4 h-4 text-amber-300" />
              Quick R&amp;D Lab FAQs — Click Any Question for Immediate ViscoQC 300 Answers
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setOpenFaqIds(VISCOSITY_FAQS.map((q) => q.id))}
                className="bg-teal-800 hover:bg-teal-700 border border-teal-600 px-2.5 py-0.5 rounded font-semibold cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => setOpenFaqIds([])}
                className="bg-slate-800 hover:bg-slate-700 border border-slate-600 px-2.5 py-0.5 rounded font-semibold cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-2.5">
            <p className="text-[11px] text-slate-600">
              Every major shop question — <strong>Surfactant Overload/Underload</strong>,{" "}
              <strong>Humectant (PEG 400 + PPG 725) Dosage</strong>,{" "}
              <strong>Hard vs. Soft Settlement</strong>, <strong>Water Separation / Syneresis</strong>,{" "}
              <strong>Paint Drop-Downs</strong>, <strong>Groove Depth</strong>, <strong>0% HEC</strong>, and{" "}
              <strong>250 rpm ViscoQC Limits</strong> — answered right at the top (full bench details remain in Part 5C below).
            </p>

            {/* Quick Travel Bar to All Patent & Machine Study Pages */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 px-3.5 py-2.5 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-950">
                Quick Travel — All Viscosity Patent &amp; Machine Study Pages (Where Every Number Came From)
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                {[
                  { label: "AkzoNobel (LSV/MSV/HSV · 0% HEC)", href: "/viscosity-docs?tab=akzo", cls: "bg-teal-800 hover:bg-teal-700 text-white" },
                  { label: "Valspar (50 °C · Surfactant)", href: "/viscosity-docs?tab=valspar", cls: "bg-emerald-700 hover:bg-emerald-600 text-white" },
                  { label: "Sherwin-Williams (60 °C · < 10 KU)", href: "/viscosity-docs?tab=sherwin", cls: "bg-indigo-700 hover:bg-indigo-600 text-white" },
                  { label: "Rohm & Haas + Lorama", href: "/viscosity-docs?tab=rohm", cls: "bg-sky-700 hover:bg-sky-600 text-white" },
                  { label: "Glidden (300 s⁻¹ · 15-min)", href: "/viscosity-docs?tab=glidden", cls: "bg-slate-700 hover:bg-slate-600 text-white" },
                  { label: "COROB Dispensers (8 PDFs)", href: "/viscosity-docs?tab=corob", cls: "bg-slate-800 hover:bg-slate-700 text-white" },
                  { label: "SANTINT A3-Max / A3 / A2", href: "/viscosity-docs?tab=santint", cls: "bg-amber-700 hover:bg-amber-600 text-white" },
                  { label: "ViscoQC 300-R Manual", href: "/viscosity-docs?tab=viscoqc", cls: "bg-violet-700 hover:bg-violet-600 text-white" },
                  { label: "Patent Book (Two-Base)", href: "/patent-book", cls: "bg-white hover:bg-slate-100 text-teal-900 border border-teal-300" },
                  { label: "PDF Library (35+ Docs)", href: "/pdfs", cls: "bg-white hover:bg-slate-100 text-sky-900 border border-sky-300" },
                ].map((nav) => (
                  <Link
                    key={nav.href}
                    href={nav.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`rounded-md px-2.5 py-1 transition-colors ${nav.cls}`}
                  >
                    {nav.label} →
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {VISCOSITY_FAQS.map((faq, idx) => {
                const isOpen = openFaqIds.includes(faq.id);
                const badgeStyles = {
                  emerald: "bg-emerald-100 text-emerald-900 border-emerald-200",
                  indigo: "bg-indigo-100 text-indigo-900 border-indigo-200",
                  rose: "bg-rose-100 text-rose-900 border-rose-200",
                  sky: "bg-sky-100 text-sky-900 border-sky-200",
                  amber: "bg-amber-100 text-amber-900 border-amber-200",
                }[faq.tone];

                return (
                  <div
                    key={faq.id}
                    className={`rounded-xl border transition-colors ${
                      isOpen
                        ? "border-teal-400 bg-teal-50/30 shadow-sm"
                        : "border-slate-200 bg-slate-50/60 hover:bg-slate-100/70"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.id)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-mono text-[11px] font-bold text-slate-500">
                          Q{idx + 1}.
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold shrink-0 ${badgeStyles}`}
                        >
                          {faq.tag}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {faq.question}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-teal-800 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 border-t border-teal-200/70 space-y-2.5 text-xs">
                        <div className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-teal-950 leading-relaxed">
                          <strong>Quick Answer:</strong> {faq.quickVerdict}
                        </div>

                        <div
                          className={`grid grid-cols-1 gap-2.5 ${
                            faq.details.length === 3
                              ? "md:grid-cols-3"
                              : "md:grid-cols-2"
                          }`}
                        >
                          {faq.details.map((d, i) => (
                            <div
                              key={i}
                              className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1 text-[11px] leading-relaxed"
                            >
                              <div className="font-bold text-slate-900">
                                {d.label}
                              </div>
                              <p className="text-slate-700">{d.text}</p>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {faq.patentLinks?.map((pl) => (
                              <Link
                                key={pl.href}
                                href={pl.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded bg-indigo-100 hover:bg-indigo-200 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-950"
                              >
                                <BookOpen className="w-3 h-3" /> {pl.label} →
                              </Link>
                            ))}
                          </div>
                          {faq.jumpHref.startsWith("#") ? (
                            <a
                              href={faq.jumpHref}
                              onClick={() => openPartForHash(faq.jumpHref)}
                              className="text-[11px] font-bold text-teal-800 hover:underline"
                            >
                              {faq.jumpLabel}
                            </a>
                          ) : (
                            <Link
                              href={faq.jumpHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-teal-800 hover:underline"
                            >
                              {faq.jumpLabel}
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Controls Bar for All 7 Guide Sections (All Closed by Default) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm text-xs">
          <div className="font-bold text-slate-800">
            Viscosity Guide Sections (All Closed by Default — Click Any Part Below to Open One at a Time)
            <span className="ml-2 font-mono text-[11px] font-semibold text-teal-700">
              {openParts.length} / {ALL_PART_IDS.length} open
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setOpenParts(ALL_PART_IDS)}
              className="rounded-md bg-teal-700 hover:bg-teal-600 px-2.5 py-1 font-bold text-white cursor-pointer"
            >
              Expand All Parts
            </button>
            <button
              type="button"
              onClick={() => setOpenParts([])}
              className="rounded-md bg-slate-200 hover:bg-slate-300 px-2.5 py-1 font-bold text-slate-800 cursor-pointer"
            >
              Collapse All Parts
            </button>
          </div>
        </div>

        {/* ==================== PART 0: LAYMAN RHEOLOGY & VISCOQC 300 SCREEN DICTIONARY ==================== */}
        <section id="vis-part-0" className="scroll-mt-20 bg-white border-2 border-indigo-200 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => togglePart("part0")}
            aria-expanded={openParts.includes("part0")}
            className="w-full px-5 py-3 bg-indigo-950 hover:bg-indigo-900 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <BookOpen className="w-4 h-4 text-teal-300 shrink-0" />
              Start Here (Part 0) — First-Timer R&amp;D Guide: Dynamic vs. Kinematic, Shear Rate, Shear Stress &amp; ViscoQC Columns
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-indigo-200 hidden sm:inline">
                Plain-English Dictionary + Shear-Thinning / Thickening
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {openParts.includes("part0") ? (
                  <>Close <ChevronUp className="w-3.5 h-3.5" /></>
                ) : (
                  <>Open <ChevronDown className="w-3.5 h-3.5" /></>
                )}
              </span>
            </div>
          </button>

          {openParts.includes("part0") && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* Core Big Distinction: Dynamic vs Kinematic */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="border-2 border-teal-300 bg-teal-50/50 rounded-xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-teal-950 text-sm">
                    1. Dynamic Viscosity (&eta;) — Screen Column: <span className="font-mono">Vis. mPa·s</span>
                  </span>
                  <span className="text-[10px] font-bold bg-teal-700 text-white px-2 py-0.5 rounded">
                    THIS IS YOUR MAIN QC NUMBER
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Layman meaning:</strong> How thick or sticky a liquid feels when you <strong>actively push, stir, or pump it</strong> (like pulling a spoon through honey vs. water). Physically, it measures internal friction between moving liquid layers:{" "}
                  <span className="font-mono font-semibold text-teal-950">Dynamic Viscosity = Shear Stress &divide; Shear Rate</span>.
                </p>
                <div className="bg-white border border-teal-200 rounded-lg p-2.5 text-[11px] space-y-1">
                  <div>
                    <strong>Why it matters for colorants:</strong> Dispenser pistons push fluid by force —{" "}
                    <strong>Dynamic Viscosity (`mPa·s`) does NOT depend on Specific Gravity (SG)</strong>. On your Asian Paints scan, even with Density left at `1.000`, <span className="font-mono font-bold text-teal-900">3,480 → 913.6 mPa·s</span> is 100% exact!
                  </div>
                  <div className="text-slate-600">
                    <strong>Insight it gives:</strong> Directly tells you settling safety at `10 rpm` and pumpability at `100 rpm` against Akzo, Colanyl (`1,000–2,000 mPa·s`), and Delta benchmarks.
                  </div>
                </div>
              </div>

              <div className="border border-amber-300 bg-amber-50/45 rounded-xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-950 text-sm">
                    2. Kinematic Viscosity (&nu;) — Screen Column: <span className="font-mono">mm²/s</span> (&ldquo;Kinetic&rdquo;)
                  </span>
                  <span className="text-[10px] font-bold bg-amber-700 text-white px-2 py-0.5 rounded">
                    Gravity Flow Only (= mPa·s &divide; SG)
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Layman meaning:</strong> How fast a liquid flows down through a hole or funnel <strong>purely under its own gravity weight</strong> (like a Ford B4 efflux cup). Exact formula:{" "}
                  <span className="font-mono font-semibold text-amber-950">Kinematic (mm²/s or cSt) = Dynamic (mPa·s) &divide; Density (g/cm³)</span>.
                </p>
                <div className="bg-white border border-amber-200 rounded-lg p-2.5 text-[11px] space-y-1">
                  <div>
                    <strong>Why your ViscoQC showed identical numbers on AP Deep Blue (`3,480` &amp; `3,480`):</strong> Your meter had default Density = `1.0000 g/cm³` (`3,480 ÷ 1.0 = 3,480`). If you enter a heavy oxide&apos;s SG `2.000`, `mm²/s` drops in half (`1,740`), while `Vis. mPa·s` stays `3,480`!
                  </div>
                  <div className="text-slate-600">
                    <strong>Insight it gives:</strong> Crucial for gravity-draining Ford Cup paints or oil/fuel specs —{" "}
                    <strong>for motorized POS dispensers, watch Dynamic Viscosity (`mPa·s`), NOT `mm²/s`!</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Every Single Remaining Column on Your Anton Paar ViscoQC 300 Screen */}
            <div id="vis-part-0-cols" className="scroll-mt-20 border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 font-bold text-slate-900">
                Every Other Column on Your Anton Paar ViscoQC 300 Screen — Plain Meaning &amp; Lab Insight
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[940px] text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3">ViscoQC 300 Column</th>
                      <th className="py-2 px-2.5">What It Actually Measures (Layman Terms)</th>
                      <th className="py-2 px-2.5">What Number You Want to See</th>
                      <th className="py-2 px-3">Important Lab Insight / Mistake to Avoid</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2 px-3 font-mono font-bold text-indigo-950">% (Torque %)</td>
                      <td className="py-2 px-2.5 text-slate-700">
                        How hard the meter&apos;s calibrated internal spring twists (`0%` = zero drag, `100%` = motor maxed out).
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-emerald-900">
                        15% – 85% across all speeds
                        <span className="block text-[10px] font-normal text-slate-600">
                          (e.g. AP Deep Blue: 17.4%–45.7% · 40% 2 µm: 22.8%–53.7%)
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        <strong>Never trust &lt; 10% Torque</strong> (noisy!) or push &gt; 95% (`EEEE` overload). Keep{" "}
                        <span className="font-mono">mPa·s = Tq% &times; SMC &times; 100 &divide; rpm</span> (`RH3 SMC=10`, `RH4 SMC=20`).
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-mono font-bold text-indigo-950">rpm (Speed)</td>
                      <td className="py-2 px-2.5 text-slate-700">
                        How fast the spindle spins inside your cup (`10 rpm` = barely moving; `100 rpm` = fast pumping).
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-teal-900">
                        Run full 10 → 100 rpm curve
                        <span className="block text-[10px] font-normal text-slate-600">Check Ratio = (10 rpm &divide; 100 rpm) = 3.0–5.0 : 1</span>
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        One single speed (e.g. 50 rpm) hides settling &amp; pump choke! Always scan `10 → 100 rpm` so you see both{" "}
                        <strong>rest hold</strong> AND <strong>pump flow</strong>.
                      </td>
                    </tr>
                    <tr className="bg-sky-50/35">
                      <td className="py-2 px-3 font-mono font-bold text-sky-950">Rate 1/s (Shear Rate, &gamma;&#775;)</td>
                      <td className="py-2 px-2.5 text-slate-700">
                        How fast thin liquid layers slide past each other (`layer speed &divide; gap thickness`, units: `1/s` or `s⁻¹`).
                      </td>
                      <td className="py-2 px-2.5 font-mono text-slate-700">
                        Shows `---` with open-cup RH spindles
                        <span className="block text-[10px] text-sky-900">
                          Patents: `0.01 s⁻¹` (rest), `300 s⁻¹` (nozzle), `10,000 s⁻¹` (valve)
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        Open-beaker `RH2–RH7` discs have wide beaker walls, so ViscoQC shows `---` (only narrow coaxial `CC/DG` cups print `1/s`). High `rpm` mimics higher shear rate!
                      </td>
                    </tr>
                    <tr className="bg-sky-50/35">
                      <td className="py-2 px-3 font-mono font-bold text-sky-950">Stress N/m² (Shear Stress, &tau;)</td>
                      <td className="py-2 px-2.5 text-slate-700">
                        The actual pushing force per area required to make the liquid start sliding (`1 N/m² = 1 Pa = 10 dyne/cm²`).
                      </td>
                      <td className="py-2 px-2.5 font-mono text-slate-700">
                        Shows `---` on open-cup RH spindles
                        <span className="block text-[10px] text-sky-900">Glidden: 5,000 dyne/cm² (rest) vs 35k–100k (flow)</span>
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        Higher Stress at tiny movement (`Yield Stress`) = stronger net holding heavy `SG 5.1` Red Oxide up overnight!
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-mono font-bold text-indigo-950">°C &amp; hh:mm:ss (`00:00:30`)</td>
                      <td className="py-2 px-2.5 text-slate-700">
                        Sample temperature (`°C`) and how long ViscoQC waits at each rpm step (`30 seconds`) before recording.
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-slate-900">
                        25–30 °C · 30 s per step
                        <span className="block text-[10px] font-normal text-slate-600">Also test 1 chilled jar &lt; 20 °C</span>
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        <strong>Every 5 °C cooler reads ~10–15% thicker!</strong> Never compare a `25 °C` test directly to a `30 °C` batch without noting temp; `30 s` hold lets clay stabilize.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4 Essential Fluid Behaviors + Deep Shear-Thinning vs Shear-Thickening Guide */}
            <div id="vis-part-0-fluids" className="scroll-mt-20 space-y-4 text-[11px]">
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 text-xs sm:text-sm">
                    Shear-Thinning vs. Shear-Thickening vs. Newtonian vs. Thixotropy — What They Actually Mean
                  </span>
                  <span className="text-[10px] font-mono bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded font-semibold">
                    Read Before Running Your First ViscoQC Scan
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* 1. Newtonian */}
                  <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-xs">1. Newtonian Flow (Constant Thickness)</span>
                      <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">Ratio ~1.0 : 1</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Everyday example:</strong> Water (<span className="font-mono">1 mPa·s</span>), cooking oil, pure PEG 400, liquid honey. No matter how slowly or fast you stir, the internal friction stays identical.
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      <strong>On ViscoQC 300:</strong> <span className="font-mono">10 rpm</span> and <span className="font-mono">100 rpm</span> print almost the exact same <span className="font-mono">mPa·s</span> number. <strong>Why it fails in POS colorants:</strong> If thin enough to pump cleanly (<span className="font-mono">&lt; 1,000 mPa·s</span>), heavy pigments sink in hours; if thick enough not to settle (<span className="font-mono">4,000 mPa·s</span>), it jams pump valves!
                    </p>
                  </div>

                  {/* 2. Shear-Thinning */}
                  <div className="bg-emerald-50/80 border-2 border-emerald-300 rounded-xl p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-emerald-950 text-xs">2. Shear-Thinning / Pseudoplastic ✅ (OUR EXACT GOAL)</span>
                      <span className="font-mono text-[10px] bg-emerald-700 text-white px-1.5 py-0.5 rounded font-bold">Ratio 3.0–5.0 : 1</span>
                    </div>
                    <p className="text-slate-800 leading-relaxed">
                      <strong>Plain meaning:</strong> &ldquo;Hard when still, watery when pushed.&rdquo; Everyday example: <strong>Tomato ketchup</strong> or house wall paint — sits thick on a spoon without dripping, yet flows easily once you squeeze the bottle or roll the brush.
                    </p>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Why it happens inside our colorants:</strong> Bentone WBS clay platelets + <span className="font-mono">2 µm</span> Talc build a soft invisible &ldquo;house-of-cards&rdquo; mesh at rest. As soon as your <span className="font-mono">SANTINT A3-Max</span> piston pushes, those weak clay bonds temporarily align with the flow so viscosity drops <strong>3&times;–5&times; smoothly</strong>!
                    </p>
                    <p className="text-emerald-950 leading-relaxed bg-white/80 border border-emerald-200 rounded px-2 py-1">
                      <strong>On ViscoQC 300:</strong> Number drops step-by-step from <span className="font-mono">10 → 100 rpm</span> (e.g., Asian Paints Deep Blue: <span className="font-mono font-bold">3,480 → 913.6 mPa·s = 3.81 : 1</span>; 40% Talc 2 µm: <span className="font-mono font-bold">4,560 → 1,074 mPa·s = 4.25 : 1</span>).
                    </p>
                  </div>

                  {/* 3. Shear-Thickening */}
                  <div className="bg-rose-50/80 border-2 border-rose-300 rounded-xl p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-rose-950 text-xs">3. Shear-Thickening / Dilatant ❌ (DANGEROUS DEFECT)</span>
                      <span className="font-mono text-[10px] bg-rose-700 text-white px-1.5 py-0.5 rounded font-bold">Ratio &lt; 1.0 : 1 (Goes UP!)</span>
                    </div>
                    <p className="text-slate-800 leading-relaxed">
                      <strong>Plain meaning:</strong> &ldquo;The harder or faster you push it, the harder it fights back like a brick!&rdquo; Everyday example: <strong>Cornstarch mixed with water (oobleck)</strong> or wet beach sand — you can sink a finger in slowly, but slapping or pumping it fast makes it lock solid.
                    </p>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Why it happens:</strong> Too much pigment/filler packed tightly with too little water/dispersant (<span className="font-mono">&gt; 56–60%</span> oxide load, or starved DELTA-S 5225). Fast motion forces particles to crash and jam together (hydroclusters) instead of sliding past each other.
                    </p>
                    <p className="text-rose-950 leading-relaxed bg-white/80 border border-rose-200 rounded px-2 py-1">
                      <strong>On ViscoQC 300 &amp; A3-Max:</strong> As <span className="font-mono">rpm</span> goes UP (<span className="font-mono">50 → 100 rpm</span>), <span className="font-mono">Vis. mPa·s</span> climbs or Torque spikes to <span className="font-mono">95–100% (EEEE)</span> — inside your <span className="font-mono">A3-Max</span>, pistons stall, seals wear out, and micro-shots fail! Fix: add DM water + <span className="font-mono">0.5–1%</span> NaOH-neutralized DELTA-S 5225.
                    </p>
                  </div>

                  {/* 4. Thixotropy & Yield Stress */}
                  <div className="bg-indigo-50/75 border border-indigo-200 rounded-xl p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-indigo-950 text-xs">4. Thixotropy vs. Yield Stress (Time &amp; Hold Force)</span>
                      <span className="font-mono text-[10px] bg-indigo-700 text-white px-1.5 py-0.5 rounded">Wait 24 h Rule</span>
                    </div>
                    <p className="text-slate-800 leading-relaxed">
                      <strong>Yield Stress (&tau;<sub>0</sub>):</strong> The <em>minimum starting push</em> needed before a resting paste moves at all (like toothpaste sitting on a brush without running off).{" "}
                      <span className="inline-block mt-0.5 rounded bg-teal-100 border border-teal-300 px-1.5 py-0.5 text-[12.5px] font-bold text-teal-950 leading-snug">
                        In a colorant canister, high Yield Stress stops <span className="font-mono">SG 5.1</span> Red Oxide from sinking and stops nozzle drip!
                      </span>
                    </p>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Thixotropy (Recovery Time):</strong> Shear-thinning depends on <em>speed</em>; Thixotropy depends on <em>time after stopping</em>. Bentone WBS clay bonds take <strong>15 min to 24 hours</strong> to snap back together (Delta lab data showed <span className="font-mono">+11.6% to +22.7%</span> thickness gain overnight).{" "}
                      <span className="inline-block mt-0.5 rounded bg-amber-100 border border-amber-300 px-1.5 py-0.5 text-[12.5px] font-bold text-amber-950 leading-snug">
                        Glidden&apos;s patent specifically requires strong thixotropic recovery within 15 minutes after stopping!{" "}
                        <a
                          href={`${encodeURI("/PDFs/pos pigment -2-patent (1).pdf")}#page=6`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-1 inline-flex items-center gap-0.5 rounded bg-amber-800 hover:bg-amber-700 px-1.5 py-0.5 text-[10px] font-bold text-white align-middle"
                        >
                          Open Glidden PDF (P. 6 / Col. 8) <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                        <Link
                          href="/viscosity-docs?tab=glidden"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-1 inline-flex items-center rounded bg-slate-800 hover:bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-white align-middle"
                        >
                          Glidden Guide →
                        </Link>
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Essential Viscosity Terms Every R&D Formulator Must Know */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-xs sm:text-sm">
                    10 Must-Know Viscosity &amp; Rheology Terms Before Starting Lab Colorant Trials
                  </span>
                  <span className="text-[10px] font-mono text-slate-300">
                    Complete Bench Reference for Pigments, Extenders &amp; Dispensers
                  </span>
                </div>
                <div className="overflow-x-auto bg-white">
                  <table className="w-full min-w-[960px] text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                        <th className="py-2 px-3">Viscosity Term</th>
                        <th className="py-2 px-3">Plain Everyday Meaning</th>
                        <th className="py-2 px-3">What You See on ViscoQC 300 / Bench</th>
                        <th className="py-2 px-3">Why It Matters in Colorant R&amp;D</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2 px-3 font-bold text-slate-900">1. Apparent Viscosity (&eta;<sub>app</sub>)</td>
                        <td className="py-2 px-3 text-slate-700">Viscosity at <em>one specific speed &amp; temperature</em> only (because non-Newtonian pastes change thickness at every speed!).</td>
                        <td className="py-2 px-3 font-mono text-teal-900">Never say &ldquo;1,500 cPs&rdquo; alone — write &ldquo;1,544 mPa·s @ 50 rpm, RH4, 30 °C&rdquo;.</td>
                        <td className="py-2 px-3 text-slate-700">Comparing <span className="font-mono">20 rpm</span> vs. <span className="font-mono">60 rpm</span> apples-to-oranges causes false rejections.</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="py-2 px-3 font-bold text-slate-900">2. Shear-Thinning Index (Ratio / TI)</td>
                        <td className="py-2 px-3 text-slate-700">How strongly your batch acts like ketchup: slow speed viscosity &divide; fast speed viscosity.</td>
                        <td className="py-2 px-3 font-mono text-emerald-900">10 rpm &divide; 100 rpm = <strong>3.0–5.0 : 1</strong> (AP Deep Blue = 3.81 : 1).</td>
                        <td className="py-2 px-3 text-slate-700"><strong>&lt; 1.8 : 1</strong> = weak suspension (settles); <strong>&gt; 7.0 : 1</strong> = stiff gel (air pockets &amp; pump cavitation).</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-slate-900">3. Flocculation vs. Deflocculation</td>
                        <td className="py-2 px-3 text-slate-700"><strong>Flocculated</strong> = bare pigment particles clump together and trap water inside, creating fake paste thickness. <strong>Deflocculated</strong> = surfactant keeps every grain separate so liquid flows freely.</td>
                        <td className="py-2 px-3 text-slate-700">Under-dosed DELTA-S looks falsely thick on Day 1, then breaks &amp; settles into a rock brick! Adding proper DELTA-S drops paste viscosity cleanly.</td>
                        <td className="py-2 px-3 text-slate-700">Never judge dispersion solely by &ldquo;feeling thick&rdquo; — verify Hegman &le; 10 µm AND clean flow!</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="py-2 px-3 font-bold text-slate-900">4. Rheopexy (Anti-Thixotropic)</td>
                        <td className="py-2 px-3 text-slate-700">Opposite of thixotropy: paste gets <em>thicker over minutes</em> while sitting under steady gentle stirring.</td>
                        <td className="py-2 px-3 text-rose-800">Holding <span className="font-mono">30 rpm</span> for 60–120 s shows <span className="font-mono">mPa·s</span> climbing instead of settling down.</td>
                        <td className="py-2 px-3 text-slate-700">Sign of surfactant shock or incompatible thickener/pH clash — test compatibility in <span className="font-mono">50:50</span> paint jar!</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-slate-900">5. Hysteresis Loop (Up vs. Down Curve)</td>
                        <td className="py-2 px-3 text-slate-700">Running <span className="font-mono">10 → 100 rpm</span> (breaking gel) and immediately scanning back <span className="font-mono">100 → 10 rpm</span>.</td>
                        <td className="py-2 px-3 text-slate-700">Down-curve sits lower than Up-curve; the gap size tells you how much Bentone WBS gel broke down.</td>
                        <td className="py-2 px-3 text-slate-700">In dispensers, small loop = fast nozzle recovery; giant loop = canister stays runny too long after paddle stirring!</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="py-2 px-3 font-bold text-slate-900">6. Syneresis (Water / Clear Bleeding)</td>
                        <td className="py-2 px-3 text-slate-700">A shrinking gel sponge squeezing clear water or glycol puddle out onto the top of the sample cup.</td>
                        <td className="py-2 px-3 text-slate-700">Shiny clear layer on top + soft paste underneath; <span className="font-mono">10 rpm</span> reads lower near top.</td>
                        <td className="py-2 px-3 text-slate-700">Common if Bentone WBS is too low or free water is excess. Fix: raise WBS Pre-Gel +0.2% or Talc +2–5%.</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-slate-900">7. Thermal Thinning (&Delta;T Shift)</td>
                        <td className="py-2 px-3 text-slate-700">Liquids naturally become thinner when hot and thicker when cold (even water drops viscosity in warm rooms).</td>
                        <td className="py-2 px-3 font-mono text-amber-900">Every <strong>5 °C warmer = ~10–15% thinner</strong>; winter &lt; 20 °C spikes Stormer KU!</td>
                        <td className="py-2 px-3 text-slate-700">Check <span className="font-mono">10–20 °C</span> (&le; 120 KU pump wall) AND <span className="font-mono">45–50 °C</span> (nozzle still holds &ge; 600 mPa·s at rest).</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="py-2 px-3 font-bold text-slate-900">8. Heat-Aging Viscosity Drift</td>
                        <td className="py-2 px-3 text-slate-700">Accelerated 6-month shelf test: sealing sample at <span className="font-mono">50–60 °C</span> for 7–14 days, cooling to <span className="font-mono">25 °C</span>, and re-measuring.</td>
                        <td className="py-2 px-3 font-mono text-emerald-900">Evonik/BASF rule: Stay within <strong>&plusmn;5 KU</strong> (&plusmn;15% mPa·s) vs. Day-1 (24 h) baseline.</td>
                        <td className="py-2 px-3 text-slate-700">Catches hidden hard settling, drying, or surfactant crystallization before filling customer shop canisters!</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-slate-900">9. Pump Cavitation (Starved Suction)</td>
                        <td className="py-2 px-3 text-slate-700">When paste is too thick at pump intake (<span className="font-mono">&gt; 120 KU</span> cold or trapped gel), the piston pulls vacuum air bubbles instead of liquid.</td>
                        <td className="py-2 px-3 text-slate-700">Tiny air bubbles spit out of nozzle &rarr; weight of a <span className="font-mono">10 ml</span> dispense drops low by 5–20%!</td>
                        <td className="py-2 px-3 text-slate-700">Keep cold viscosity &le; 120 KU (Akzo MSV Pref) and <span className="font-mono">100 rpm</span> below <span className="font-mono">950–1,100 mPa·s</span> (Akzo EP2716721A1 rest LSV Pref &le; <span className="font-mono">6,000 mPa·s</span>).</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="py-2 px-3 font-bold text-slate-900">10. Post-Tint KU Drop (In-Paint Effect)</td>
                        <td className="py-2 px-3 text-slate-700">When adding heavy <span className="font-mono">8–10 oz/gal</span> deep-shade colorant into latex white paint, excess surfactant softens the paint&apos;s thickener and makes the wall paint runny!</td>
                        <td className="py-2 px-3 font-mono text-indigo-900">Sherwin/Akzo rule: <strong>&lt; 10 KU paint drop</strong> (pref. &lt; 2–5 KU) at max tint dose.</td>
                        <td className="py-2 px-3 text-slate-700">Reason Akzo caps Stabilizing Surfactant &le; 13% and humectants &le; 28% (our studio guardrails protect this automatically!).</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Practical Beaker / ViscoQC Checklist */}
              <div className="border border-teal-200 rounded-xl p-3.5 bg-teal-50/45 space-y-2">
                <div className="font-bold text-teal-950 text-xs">
                  How to Run a Clean ViscoQC 300 Test Every Time (No False Numbers!)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-slate-700 leading-relaxed">
                  <div className="bg-white border border-teal-100 rounded-lg p-2.5">
                    <strong>1. Right Cup &amp; Guard:</strong> Use a standard <strong>500–600 ml tall glass beaker</strong> (or calibrated 200 mL R&amp;D cup in Part 4D) with metal <strong>guard leg ON</strong> — narrow cups bounce fluid off walls!
                  </div>
                  <div className="bg-white border border-teal-100 rounded-lg p-2.5">
                    <strong>2. Tilt Spindle 45° First:</strong> Lower the <span className="font-mono">RH3/RH4</span> disc at an angle first so ZERO air bubble hides under the disc (bubbles drop readings 10–30%).
                  </div>
                  <div className="bg-white border border-teal-100 rounded-lg p-2.5">
                    <strong>3. Fill to Exact Groove:</strong> Liquid level must sit squarely on the spindle shaft&apos;s immersion notch (never shallow, never dunking the spindle nut).
                  </div>
                  <div className="bg-white border border-teal-100 rounded-lg p-2.5">
                    <strong>4. Stir Gently &rarr; Wait 24 h:</strong> Never lock viscosity right off a hot HSD blade! Wait 24 h, stir slowly (<span className="font-mono">1 min</span>), rest <span className="font-mono">5 min</span>, then scan <span className="font-mono">10 → 100 rpm</span>.
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

        </section>

        {/* ==================== PART 1: COMMON-MAN EXPLANATION & UNITS ==================== */}
        <section id="vis-part-1" className="scroll-mt-20 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => togglePart("part1")}
            aria-expanded={openParts.includes("part1")}
            className="w-full px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <Info className="w-4 h-4 text-teal-300 shrink-0" />
              Part 1 — Common-Man Guide: Units (mPa·s, cPs, Pa·s, Poise, KU) &amp; Why One Number Is Not Enough
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-teal-300 hidden sm:inline">1 Pa·s = 1,000 mPa·s = 1,000 cPs = 10 Poise</span>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {openParts.includes("part1") ? (
                  <>Close <ChevronUp className="w-3.5 h-3.5" /></>
                ) : (
                  <>Open <ChevronDown className="w-3.5 h-3.5" /></>
                )}
              </span>
            </div>
          </button>

          {openParts.includes("part1") && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* Beginner-Friendly Deep Dive: What is mPa·s, cPs, Poise, Pa·s & How They Interrelate */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-teal-50/75 border border-teal-200 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-teal-950">1. What is mPa·s?</span>
                  <span className="text-[10px] font-bold bg-teal-700 text-white px-1.5 py-0.5 rounded">Your ViscoQC Screen</span>
                </div>
                <div className="font-mono text-xs font-bold text-teal-900">Millipascal-second (mPa·s)</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Plain meaning:</strong> How hard a spindle has to push to stir the liquid — literally{" "}
                  <strong>1/1,000th of 1 Pa·s</strong>.{" "}
                  <strong>This IS the live number printed on your Anton Paar ViscoQC 300 screen!</strong>
                </p>
                <div className="text-[10px] font-mono bg-white border border-teal-200 rounded p-2 text-slate-700">
                  Water = <strong>1 mPa·s</strong> · Cooking oil = ~60 · POS pump flow (100 rpm) ={" "}
                  <strong>350–950 mPa·s</strong> · Thick honey = 3,000–10,000
                </div>
              </div>

              <div className="bg-sky-50/75 border border-sky-200 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-sky-950">2. What is cPs (or cP)?</span>
                  <span className="text-[10px] font-bold bg-sky-700 text-white px-1.5 py-0.5 rounded">= mPa·s (1:1 Twin)</span>
                </div>
                <div className="font-mono text-xs font-bold text-sky-900">1 cPs = 1 mPa·s (Exact 1-for-1!)</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Plain meaning:</strong> <em>Centipoise</em> = 1/100th of 1 Poise. It is just the older{" "}
                  <strong>Brookfield / US Patent / COROB</strong> name for the <strong>exact same number</strong> as{" "}
                  <span className="font-mono">mPa·s</span>! No math needed: read <span className="font-mono">cPs</span>{" "}
                  straight onto your ViscoQC 300.
                </p>
                <div className="text-[10px] font-mono bg-white border border-sky-200 rounded p-2 text-slate-700">
                  Akzo EP2716721A1 6,000 cPs = <strong>6,000 mPa·s</strong> · Valspar &lt;1,000 cPs diluent ={" "}
                  <strong>&lt;1,000 mPa·s</strong>
                </div>
              </div>

              <div className="bg-amber-50/75 border border-amber-200 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-amber-950">3. What is Poise (P)?</span>
                  <span className="text-[10px] font-bold bg-amber-700 text-white px-1.5 py-0.5 rounded">Multiply × 100</span>
                </div>
                <div className="font-mono text-xs font-bold text-amber-900">1 Poise = 100 cPs = 100 mPa·s</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Plain meaning:</strong> The parent CGS unit (100× bigger than{" "}
                  <span className="font-mono">cPs / mPa·s</span>), common on Indian <strong>Pidifine SDS sheets</strong>.{" "}
                  <strong>Watch out:</strong> <span className="font-mono">1 Poise</span> is NOT{" "}
                  <span className="font-mono">1 mPa·s</span> — add two zeros (<strong>× 100</strong>)!
                </p>
                <div className="text-[10px] font-mono bg-white border border-amber-200 rounded p-2 text-slate-700">
                  Pidifine P 765 (1–50 poise) = <strong>100–5,000 mPa·s</strong> · P 731 (1–30 poise) ={" "}
                  <strong>100–3,000 mPa·s</strong>
                </div>
              </div>

              <div className="bg-indigo-50/75 border border-indigo-200 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-indigo-950">4. What is Pa·s?</span>
                  <span className="text-[10px] font-bold bg-indigo-700 text-white px-1.5 py-0.5 rounded">Multiply × 1,000</span>
                </div>
                <div className="font-mono text-xs font-bold text-indigo-900">1 Pa·s = 10 Poise = 1,000 mPa·s</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Plain meaning:</strong> The SI unit (1,000× bigger than{" "}
                  <span className="font-mono">mPa·s</span>), used in <strong>AkzoNobel EP/US patents</strong> &amp;{" "}
                  <strong>Colanyl MS 531</strong>. Just multiply by <strong>1,000</strong> to read on your ViscoQC 300!
                </p>
                <div className="text-[10px] font-mono bg-white border border-indigo-200 rounded p-2 text-slate-700">
                  Colanyl 1.0–2.0 Pa·s = <strong>1,000–2,000 mPa·s</strong> · Akzo LSV 0.65–4.0 ={" "}
                  <strong>650–4,000 mPa·s</strong>
                </div>
              </div>
            </div>

            {/* How mPa.s, cPs, Poise & Pa.s Interrelate Ladder + THIS IS / THIS IS NOT */}
            <div id="vis-part-1-ladder" className="scroll-mt-20 border border-slate-200 rounded-xl p-3.5 bg-slate-50/80 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900 text-xs">
                  How mPa·s, cPs, Poise &amp; Pa·s Are Interrelated — Instant ViscoQC 300 Conversion Ladder
                </span>
                <span className="font-mono text-[11px] font-bold text-teal-900 bg-teal-100 px-2.5 py-0.5 rounded">
                  0.001 Pa·s = 0.01 Poise = 1 cPs = 1 mPa·s &nbsp;|&nbsp; 1 Pa·s = 10 Poise = 1,000 cPs = 1,000 mPa·s
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 space-y-1">
                  <div className="font-bold text-emerald-950">✅ THIS IS RIGHT (Exact Conversion Rules)</div>
                  <ul className="list-disc pl-4 text-slate-700 space-y-0.5">
                    <li>
                      <strong>mPa·s and cPs are 100% identical numbers:</strong> <span className="font-mono">1,500 cPs</span> in a PDF ={" "}
                      <strong>1,500 mPa·s</strong> on Anton Paar ViscoQC 300.
                    </li>
                    <li>
                      <strong>Poise → ViscoQC (× 100):</strong> <span className="font-mono">15 Poise</span> × 100 ={" "}
                      <strong>1,500 mPa·s</strong>.
                    </li>
                    <li>
                      <strong>Pa·s → ViscoQC (× 1,000):</strong> <span className="font-mono">1.5 Pa·s</span> × 1,000 ={" "}
                      <strong>1,500 mPa·s</strong>.
                    </li>
                    <li>
                      <strong>All 4 express the exact same thickness differently:</strong>{" "}
                      <span className="font-mono">1.5 Pa·s = 15 Poise = 1,500 cPs = 1,500 mPa·s</span>!
                    </li>
                  </ul>
                </div>
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 space-y-1">
                  <div className="font-bold text-rose-950">❌ THIS IS NOT RIGHT (Common First-Time Mistakes)</div>
                  <ul className="list-disc pl-4 text-slate-700 space-y-0.5">
                    <li>
                      <strong>NOT 1 Poise = 1 mPa·s:</strong> On Pidifine P 765 SDS, <span className="font-mono">1–50 poise</span> is{" "}
                      <strong>100–5,000 mPa·s</strong> — NOT watery 1–50 mPa·s!
                    </li>
                    <li>
                      <strong>NOT 1 Pa·s = 1 mPa·s:</strong> Akzo&apos;s <span className="font-mono">0.65 Pa·s</span> is{" "}
                      <strong>650 mPa·s</strong> — missing the ×1,000 factor makes everything look 1,000× too thin!
                    </li>
                    <li>
                      <strong>NOT interchangeable with Stormer KU by a simple factor:</strong> Unlike{" "}
                      <span className="font-mono">Pa·s/Poise/cPs/mPa·s</span> (which convert cleanly with 10s/100s/1,000s),{" "}
                      <strong>KU is a non-linear paddle-speed score</strong> (only ~approx. mPa·s at 200 rpm)!
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Deep-Dive First-Timer Guide to Stormer KU */}
            <div id="vis-part-1-ku" className="scroll-mt-20 border-2 border-emerald-200 rounded-xl overflow-hidden bg-emerald-50/20">
              <div className="px-4 py-2.5 bg-emerald-950 text-white flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-xs sm:text-sm">
                  5. What is Stormer KU (Krebs Units), WHY Is It Used, &amp; What Do the Numbers Actually Mean?
                </span>
                <span className="font-mono text-[11px] text-emerald-300">
                  POS Canister Target: 60–90 KU (Ideal 70–85 KU) · Cold Stall Wall: 120 KU
                </span>
              </div>
              <div className="p-3.5 sm:p-4 space-y-3 text-[11px]">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  <div className="bg-white border border-emerald-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-emerald-950">What a Stormer KU Meter Physically Does</div>
                    <p className="text-slate-700 leading-relaxed">
                      Your <strong>Stormer Viscometer</strong> dips a flat 2-blade paddle straight into a paint/colorant
                      cup and spins it at <strong>200 rpm</strong> (ASTM D562). It measures the force needed to keep that
                      paddle turning at 200 rpm — and displays that score as <strong>KU (Krebs Units)</strong>.
                    </p>
                    <p className="text-slate-600">
                      <em>Think of KU as the &quot;bucket stirring feel&quot;:</em> 50 KU feels like thin milk; 75–85 KU
                      feels like smooth pouring paint; 120 KU feels like cold stiff grease.
                    </p>
                  </div>
                  <div className="bg-white border border-emerald-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-teal-950">WHY Every Paint Factory &amp; Patent Uses It</div>
                    <ul className="list-disc pl-4 text-slate-700 space-y-0.5 leading-relaxed">
                      <li>
                        <strong>One universal 15-second pass/fail check:</strong> You do NOT have to pick among RH2–RH7
                        spindles — one paddle tests every waterborne paint and colorant.
                      </li>
                      <li>
                        <strong>Tied directly to tinting machine survival:</strong> Soujanya locks all 16 POS canisters
                        at <strong>75 ± 15 KU (60–90 KU)</strong>; Akzo &amp; Valspar prove dispenser pumps stall above{" "}
                        <strong>120 KU</strong> and drip below <strong>60 KU</strong>.
                      </li>
                      <li>
                        <strong>Checks post-tint paint drop:</strong> Sherwin-Williams &amp; Lorama check paint KU
                        before vs. after adding colorant (must drop &lt; 10 KU).
                      </li>
                    </ul>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-amber-950">3 Blind Spots (Why You STILL Need ViscoQC 300)</div>
                    <ul className="list-disc pl-4 text-slate-700 space-y-0.5 leading-relaxed">
                      <li>
                        <strong>Blind at Rest (10 rpm):</strong> KU only checks 200 rpm — two batches can both read{" "}
                        <strong>75 KU</strong>, yet one has zero Bentone WBS gel and settles rock-hard overnight!
                      </li>
                      <li>
                        <strong>Blind at High-Speed Shot (100 rpm / Nozzle):</strong> Cannot see if{" "}
                        <strong>SANTINT A3-Max</strong> pushes cleanly down a <strong>0.015 ml</strong> valve.
                      </li>
                      <li>
                        <strong>Non-Linear Scale:</strong> 60→70 KU adds only ~90 mPa·s, whereas 100→120 KU jumps by
                        ~1,100+ mPa·s! Always verify both <strong>KU</strong> + <strong>ViscoQC (10 / 50 / 100 rpm)</strong>.
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Clear KU Value Meaning + Equivalent ViscoQC 300 Table */}
                <div className="overflow-x-auto bg-white border border-emerald-200 rounded-lg">
                  <table className="w-full min-w-[820px] text-[11px]">
                    <thead>
                      <tr className="bg-emerald-900 text-white text-left">
                        <th className="py-1.5 px-3">Stormer KU Reading</th>
                        <th className="py-1.5 px-2.5">Equivalent on Anton Paar ViscoQC 300</th>
                        <th className="py-1.5 px-3">What This IS vs. What This IS NOT (For a First-Timer)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="bg-rose-50/40">
                        <td className="py-1.5 px-3 font-mono font-bold text-rose-900">&lt; 60 KU (Danger Low)</td>
                        <td className="py-1.5 px-2.5 font-mono text-slate-800">
                          ~140–190 mPa·s @ ~200 rpm · <span className="text-rose-700">&lt; 500–800 mPa·s @ 10 rpm</span>
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          <strong>❌ THIS IS NOT PASSABLE:</strong> Too watery. Colorant leaks/drips out of open tips at
                          45–50 °C and settles into hard cake at canister bottom.
                        </td>
                      </tr>
                      <tr className="bg-emerald-50/60">
                        <td className="py-1.5 px-3 font-mono font-bold text-emerald-900">70 – 85 KU (Goldilocks Sweet Spot)</td>
                        <td className="py-1.5 px-2.5 font-mono text-slate-800">
                          ~230–560 mPa·s @ ~200 rpm ·{" "}
                          <strong className="text-emerald-900">~1,200–3,500 (10 rpm) → ~350–950 mPa·s (100 rpm)</strong>
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          <strong>✅ THIS IS THE TARGET:</strong> Creamy &amp; smooth (Soujanya 75 ± 15 KU). Holds Talc
                          overnight, never drips at 50 °C, and leaves winter headroom below 120 KU!
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-mono font-bold text-teal-900">60 – 90 KU (Full Approved Band)</td>
                        <td className="py-1.5 px-2.5 font-mono text-slate-800">
                          ~140–750 mPa·s @ ~200 rpm · ~650–4,000 (10 rpm) → ~350–950 mPa·s (100 rpm)
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          <strong>✅ APPROVED POS BAND (after 24 h cure):</strong> If a fresh batch reads 85–90 KU today,
                          note that WBS can climb ~5–10% overnight — watch winter cold margin.
                        </td>
                      </tr>
                      <tr className="bg-amber-50/40">
                        <td className="py-1.5 px-3 font-mono font-bold text-amber-900">95 – 115 KU (Caution Zone)</td>
                        <td className="py-1.5 px-2.5 font-mono text-slate-800">
                          ~800–1,800 mPa·s @ ~200 rpm ·{" "}
                          <span className="text-amber-900">(Your 40% Talc 2 µm Drum = 1,074 @ 100 rpm)</span>
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          <strong>⚠️ BULK DRUM / RAW P 701 ONLY — NOT FOR FINISHED POS CANISTERS:</strong> Good for an
                          intermediate 40% Extender stock drum, but too close to winter stall for a final POS canister!
                        </td>
                      </tr>
                      <tr className="bg-rose-50/50">
                        <td className="py-1.5 px-3 font-mono font-bold text-red-900">&gt; 120 KU (Hard Pump Stall)</td>
                        <td className="py-1.5 px-2.5 font-mono text-slate-800">
                          <strong>&gt; ~2,000–2,600 mPa·s @ ~200 rpm</strong> (Cold 100 rpm &gt; ~1,500–2,000)
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          <strong>❌ THIS IS THE PUMP STALL WALL:</strong> Piston pumps (A3-Max P1.1 / COROB) cavitate,
                          suck air pockets, and mis-dose shades — especially on cold &lt; 20 °C mornings.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div className="bg-white border border-sky-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-sky-950">
                      Brookfield AMETEK 1:1 Translation (From Your Brookfield Spindle Chart)
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Exact 1:1 Spring &amp; Span Match:</strong> Your ViscoQC 300-<strong>R</strong> spindles{" "}
                      <strong>RH2 – RH7</strong> match Brookfield <strong>RV-2 – RV-7</strong> 1-for-1 (both run{" "}
                      <code>0.5–100 rpm</code>: Delta&apos;s <strong>SP3 = RH3</strong> <code>100–200K mPa·s</code> &amp;{" "}
                      <strong>SP4 = RH4</strong> <code>200–400K mPa·s</code>).{" "}
                      <em>Watch out for LV vs HA/HB:</em> Brookfield <strong>LV (#61–64, 0.3–60 rpm)</strong> uses a ~10&times; softer spring, while{" "}
                      <strong>HA = 2&times; RV</strong> and <strong>HB / ViscoQC-H = 8&times; RV</strong>!
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-slate-900">
                      Why Your ViscoQC Export Prints <code>SRC: 0</code> &amp; <code>YMC: 0</code> (Anton Paar PDL Footnotes)
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Per Anton Paar PDL pp. 71–76: <strong>SRC = ---</strong> (<em>Shear Rate Constant — not available for relative disc measuring systems</em>) and{" "}
                      <strong>YMC = ---</strong> (<em>Yield Multiplier Constant — only for vane spindles &amp; V-Curve</em>). Also note{" "}
                      <strong>AISI 316L stainless steel</strong> spindles (<code>1.4404</code>), default <code>SCF = 1</code>, and{" "}
                      <strong>RH2 minimum <code>100 mPa·s</code> at <code>&gt; 40 rpm</code></strong> to avoid turbulent flow!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Plain-Man Secret: Ketchup vs Honey */}
            <div className="bg-slate-900 text-slate-100 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-4 space-y-1">
                <div className="text-teal-300 font-bold text-sm">
                  Why We Want &quot;Ketchup&quot;, NOT &quot;Honey&quot;!
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong>Honey</strong> feels the same thickness whether sitting still or squeezed fast. A{" "}
                  <strong>POS machine colorant MUST behave like ketchup (shear-thinning / thixotropic)</strong> thanks
                  to <strong>Bentone WBS</strong>:
                </p>
              </div>
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-3">
                  <div className="font-bold text-emerald-300">1. Resting Overnight (Low Shear)</div>
                  <div className="font-mono font-bold text-white mt-0.5">Thick (~1,200–4,000 mPa·s)</div>
                  <p className="text-slate-300 mt-1">
                    Holds heavy Talc (SG 2.76) &amp; Oxide (SG 5.1) up in the canister so they never settle, and stops
                    open nozzle tips from dripping!
                  </p>
                </div>
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-3">
                  <div className="font-bold text-sky-300">2. Canister Stirrer (Mid Shear)</div>
                  <div className="font-mono font-bold text-white mt-0.5">Medium (60–90 KU Stormer)</div>
                  <p className="text-slate-300 mt-1">
                    Easy for canister paddles to stir uniformly, traps zero air bubbles, and pumps cleanly into the
                    piston cylinder.
                  </p>
                </div>
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-3">
                  <div className="font-bold text-amber-300">3. Nozzle Shot (High Shear)</div>
                  <div className="font-mono font-bold text-white mt-0.5">Thin Syrup (20–400 mPa·s HSV)</div>
                  <p className="text-slate-300 mt-1">
                    Under piston pressure, viscosity drops <strong>3×–10× instantly</strong> so tiny 0.05 ml–1 ml shots
                    fire cleanly without wearing out pump seals!
                  </p>
                </div>
              </div>
            </div>
          </div>
          )}

        </section>

        {/* ==================== PART 2: EXTENDER PASTE VISCOSITIES ==================== */}
        <section id="vis-part-2" className="scroll-mt-20 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => togglePart("part2")}
            aria-expanded={openParts.includes("part2")}
            className="w-full px-5 py-3 bg-teal-900 hover:bg-teal-800 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <Layers className="w-4 h-4 text-teal-200 shrink-0" />
              Part 2 — Extender Paste Viscosities (All Patents, Commercial TDS &amp; All 12 Pidifine Pastes)
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-teal-200 hidden sm:inline">
                Bulk Drum (1,000–2,000 mPa·s) vs. Ready Base (70–85 KU)
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {openParts.includes("part2") ? (
                  <>Close <ChevronUp className="w-3.5 h-3.5" /></>
                ) : (
                  <>Open <ChevronDown className="w-3.5 h-3.5" /></>
                )}
              </span>
            </div>
          </button>

          {openParts.includes("part2") && (
          <div className="p-4 sm:p-5 space-y-4 text-xs">
            <div className="bg-teal-50/60 border border-teal-200 rounded-xl p-3.5 text-[11px] text-slate-800 leading-relaxed">
              <strong>Simple Rule Before Reading the Table:</strong> An <strong>Extender Base drum</strong> (like{" "}
              <em>Colanyl® MS 531</em> or your <em>40% Talc Base</em>) is a <strong>half-finished stock base</strong>{" "}
              meant to be diluted later with Pidifine pigment paste + water, so its pump viscosity sits higher (
              <strong>1,000–2,000 mPa·s</strong>) to prevent mineral settling in storage drums. In contrast, your{" "}
              <strong>25% Talc Ready Base</strong> is already <strong>95–99% of the finished machine colorant</strong>,
              so it must sit directly in the lighter <strong>70–85 KU</strong> dispenser window!
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full min-w-[960px] text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2 px-3">Extender / Raw Base</th>
                    <th className="py-2 px-2.5">Type &amp; Solids</th>
                    <th className="py-2 px-2.5">Measured / Target Viscosity</th>
                    <th className="py-2 px-2.5">Method / Instrument</th>
                    <th className="py-2 px-3">What It Teaches Us (Common-Man + Technical)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-emerald-50/40">
                    <td className="py-2.5 px-3 font-bold text-emerald-950">
                      Sudarshan Colanyl® Extender MS 531
                      <a
                        href={encodeURI("/PDFs/colonyl extender/Colanyl Extender MS 531 - Sudarshan Chemical Industries Limited_.pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[10px] font-semibold text-teal-700 hover:underline mt-0.5"
                      >
                        Open MS 531 PDF ↗
                      </a>
                    </td>
                    <td className="py-2.5 px-2.5 font-mono">
                      60% Extender · 78% Total Solids · 22% H₂O · SG 1.68 · pH ~9.5
                    </td>
                    <td className="py-2.5 px-2.5 font-mono font-bold text-emerald-900">
                      1.0 – 2.0 Pa·s
                      <span className="block text-[10px] font-normal">(= 1,000 – 2,000 mPa·s / cPs)</span>
                    </td>
                    <td className="py-2.5 px-2.5">Commercial POS / Drum Spec</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      <strong>Commercial Sweet Spot:</strong> Fluid enough to pump &amp; dispense accurately at POS, yet
                      thick enough (&ge; 1,000 mPa·s) so heavy mineral extender never settles in bulk drums. Uses ~18%
                      non-volatile polyglycol + dispersant at pH ~9.5.
                    </td>
                  </tr>

                  <tr className="bg-teal-50/50">
                    <td className="py-2.5 px-3 font-bold text-teal-950">
                      Your 40% Talc 2 µm Base (&quot;83 MCB 7.0&quot;)
                      <a
                        href={encodeURI("/PDFs/viscosity results/talc 2 microns 40% extender/WhatsApp Image 2026-12-18 at 19.44.57.jpeg")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[10px] font-semibold text-emerald-800 hover:underline mt-0.5"
                      >
                        Open ViscoQC Photo ↗
                      </a>
                    </td>
                    <td className="py-2.5 px-2.5 font-mono">
                      40% Talc 2 µm + 1.6% WBS · 4% DS 5225 · 22% PEG/PPG
                    </td>
                    <td className="py-2.5 px-2.5 font-mono font-bold text-teal-900">
                      4,560 (10 rpm) → 1,544 (50) → 1,074 mPa·s (100 rpm)
                      <span className="block text-[10px] text-indigo-800">40–100 rpm: 1,765 → 1,074 (Ratio 4.25:1)</span>
                    </td>
                    <td className="py-2.5 px-2.5">Anton Paar ViscoQC 300 · RH4 @ 30 °C (Tq 22.8–53.7%)</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      <strong>Bullseye Match to MS 531!</strong> Stays 100% inside <strong>1,000–2,000 mPa·s</strong>{" "}
                      from 40 to 100 rpm, plus high 4,560 mPa·s rest structure stops Talc settling. After diluting
                      20–32.5% with Pidifine paste + water, it lands right in 60–90 KU!
                    </td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      Your 40% Talc 5 µm 2050 N (&quot;84 MCB 7.1&quot;)
                      <a
                        href={encodeURI("/PDFs/viscosity results/talc5 microns 40% extender/WhatsApp Image 2026-12-18 at 19.44.17.jpeg")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[10px] font-semibold text-teal-700 hover:underline mt-0.5"
                      >
                        Open ViscoQC Photo ↗
                      </a>
                    </td>
                    <td className="py-2.5 px-2.5 font-mono">
                      40% Talc 2050 N + 1.6% WBS · Same exact recipe
                    </td>
                    <td className="py-2.5 px-2.5 font-mono font-bold text-slate-800">
                      3,640 (10 rpm) → 1,284 (50) → 891.6 mPa·s (100 rpm)
                      <span className="block text-[10px] text-amber-800">Ratio 4.08:1 (~20% thinner than 2 µm)</span>
                    </td>
                    <td className="py-2.5 px-2.5">Anton Paar ViscoQC 300 · RH4 @ 30 °C (Tq 18.2–44.6%)</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      <strong>Proves Particle Size Effect:</strong> Coarser D97 (22.1 vs 9.6 µm) drops 80–100 rpm below
                      Colanyl MS 531&apos;s 1,000 floor. Keep 2 µm Talc for POS valve safety and cleaner storage body.
                    </td>
                  </tr>

                  <tr className="bg-sky-50/35">
                    <td className="py-2.5 px-3 font-bold text-sky-950">
                      Your 25% Talc 2 µm Ready Base (Est.)
                    </td>
                    <td className="py-2.5 px-2.5 font-mono">
                      25% Talc 2 µm + 0.65% WBS · 17.5% PEG/PPG · SG 1.23
                    </td>
                    <td className="py-2.5 px-2.5 font-mono font-bold text-sky-900">
                      Est. ~1,400–2,000 (10 rpm) → ~350–550 mPa·s (100 rpm)
                      <span className="block text-[10px] text-emerald-800">Est. ~70–85 KU @ 25–30 °C</span>
                    </td>
                    <td className="py-2.5 px-2.5">ViscoQC RH3 Rec. (or RH4 @ 30–100 rpm) + Stormer KU</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      <strong>For 1%–5% Low-Tint Cans:</strong> Because 95–99% of the final can IS this base, it is
                      formulated thinner on purpose so cold mornings stay &le; 120 KU while holding Talc at rest.
                    </td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      AkzoNobel Extender / Clay Patent Rule
                      <a
                        href={encodeURI("/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[10px] font-semibold text-teal-700 hover:underline mt-0.5"
                      >
                        Open EP2716721A1 p.5 ↗
                      </a>
                    </td>
                    <td className="py-2.5 px-2.5 font-mono">
                      Clay 0.1–8% (most pref. 2–5%) · Extender 0–18% (pref. 7–16%)
                    </td>
                    <td className="py-2.5 px-2.5 font-mono text-slate-800">
                      <strong>[0050] Minimum Body Rule:</strong> Clay + Extender &ge; 2 wt% whenever Pigment &lt; 51%
                    </td>
                    <td className="py-2.5 px-2.5">Patent Spec (Final Colorant)</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      Without &ge; 2% clay + extender on low-solid organic colorants, Akzo warns viscosity becomes{" "}
                      <strong>too low → leaks from open nozzles &amp; settles</strong> in unstirred canisters!
                    </td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      ColourFal® 900-000 EXT &amp; Hostatint® MS 532 / CC 532
                    </td>
                    <td className="py-2.5 px-2.5 font-mono">
                      900-000: 60% Talc (SG 1.78) · MS 532: 55% (78% Sol, SG 1.59) · CC 532: 30% (61% Sol, SG 1.28)
                    </td>
                    <td className="py-2.5 px-2.5 font-mono text-slate-700">
                      Designed to adjust strength <em>&quot;without modifying stability &amp; rheological properties&quot;</em>
                    </td>
                    <td className="py-2.5 px-2.5">Heubach / Lorama Brochures</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      Confirms extender pastes are deliberately tuned to match the carrier rheology of strong bases so
                      let-down blends stay within dispenser viscosity specs.
                    </td>
                  </tr>

                  <tr className="bg-amber-50/35">
                    <td className="py-2.5 px-3 font-bold text-amber-950">
                      Raw Pidifine Paste Factory Range (SDS)
                    </td>
                    <td className="py-2.5 px-2.5 font-mono">
                      Pre-milled Pidifine pastes (pH 6–8, waterborne)
                    </td>
                    <td className="py-2.5 px-2.5 font-mono font-bold text-amber-900">
                      P 701 (PY42): 100–110 KU · P 765/P 768: 1–50 Poise · P 731/P 751: 1–30 Poise
                      <span className="block text-[10px] font-semibold text-indigo-900 mt-0.5">
                        ViscoQC 300 @ 30 °C: P 701 ≈ 900–1,450 mPa·s @ ~200 rpm (~3,500–4,800 → 1,000–1,450 at 10→100
                        rpm RH4) · P 765/P 768 = 100–5,000 mPa·s · P 731/P 751 = 100–3,000 mPa·s (RH3/RH4)
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5">Pidilite SDS @ 30 °C</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      Shows why raw Pidifine fluctuates wildly lot-to-lot (as thin as 100 cPs or as thick as 110 KU) —
                      blending with Bentone WBS + Talc locks every batch inside 60–90 KU!
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 2B. All 12 Pidifine Pastes (ViscoQC 300) + Measured 40% Extender Mix & Match */}
            <div id="vis-part-2b" className="scroll-mt-20 border-2 border-indigo-200 rounded-xl overflow-hidden bg-indigo-50/20">
              <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-xs sm:text-sm">
                  2B. All 12 Pidifine Pastes (ViscoQC 300) + Your Measured 40% Extender — Complete Mix &amp; Match Guide
                </span>
                <span className="font-mono text-[10.5px] text-teal-300">
                  40% 2 µm Drum = 4,560 → 1,074 mPa·s (RH4 @ 30 °C) · Final POS Target = ~1,200–3,500 → ~350–950 mPa·s
                </span>
              </div>

              <div className="p-3.5 sm:p-4 space-y-3">
                {/* 40% Measured Extender Strip */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-emerald-950">
                      Your Measured 40% Talc 2 µm Base (&quot;83 MCB 7.0&quot; · RH4 @ 30 °C)
                    </div>
                    <div className="font-mono text-[10.5px] text-emerald-900">
                      10 rpm: <strong>4,560</strong> · 20: <strong>2,780</strong> · 30: <strong>2,106</strong> · 40:{" "}
                      <strong>1,765</strong> · 50: <strong>1,544</strong> · 60: <strong>1,397</strong> · 70:{" "}
                      <strong>1,283</strong> · 80: <strong>1,200</strong> · 90: <strong>1,131</strong> · 100 rpm:{" "}
                      <strong>1,074 mPa·s</strong> (Tq 22.8–53.7%)
                    </div>
                    <p className="text-slate-700">
                      <strong>Role in Mix:</strong> Built deliberately ~2× thicker than the final dispenser target so
                      mixing <strong>20–32.5% Base + 22–72% thin Pidifine Paste + Free Water</strong> lands squarely at
                      60–90 KU!
                    </p>
                  </div>
                  <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-teal-950">
                      Your Measured 40% Talc 5 µm Base (&quot;84 MCB 7.1&quot; · RH4 @ 30 °C)
                    </div>
                    <div className="font-mono text-[10.5px] text-teal-900">
                      10 rpm: <strong>3,640</strong> · 20: <strong>2,280</strong> · 30: <strong>1,753</strong> · 40:{" "}
                      <strong>1,465</strong> · 50: <strong>1,284</strong> · 60: <strong>1,160</strong> · 70:{" "}
                      <strong>1,068</strong> · 80: <strong>997.1</strong> · 90: <strong>933.5</strong> · 100 rpm:{" "}
                      <strong>891.6 mPa·s</strong> (Tq 18.2–44.6%)
                    </div>
                    <p className="text-slate-700">
                      <strong>Role in Mix:</strong> ~20% thinner than 2 µm; use <strong>2 µm Talc</strong> for SANTINT
                      A3-Max (`0.015 ml` micro-valve safety) and stronger bulk suspension.
                    </p>
                  </div>
                </div>

                {/* All 12 Pidifine Table */}
                <div className="overflow-x-auto bg-white border border-indigo-200 rounded-xl">
                  <table className="w-full min-w-[1040px] text-[11px]">
                    <thead>
                      <tr className="bg-indigo-950 text-white text-left">
                        <th className="py-2 px-3">Pidifine Paste (Group)</th>
                        <th className="py-2 px-2.5">SDS Original Spec @ 30 °C</th>
                        <th className="py-2 px-2.5">Raw Paste on ViscoQC 300 (Spindle)</th>
                        <th className="py-2 px-2.5">Mix Ratio w/ 40% Base</th>
                        <th className="py-2 px-2.5">Finished POS ViscoQC 300 Target</th>
                        <th className="py-2 px-3">Mix &amp; Match Logic</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        [
                          "P 721 · PR101 Red Oxide",
                          "Est. ~100–110 KU (Inferred)",
                          "~900–1,450 @ ~200 rpm (~3,500–4,800 → ~1,000–1,450 at 10→100 rpm · RH4)",
                          "76% P721 + 0% Base (+0.6% WBS)",
                          "RH4: ~2,000–4,000 (10 rpm) → ~500–950 mPa·s (100 rpm) · 70–85 KU",
                          "Already thick dense oxide (SG 2.13) — skip 40% Talc Base; just add 0.6% WBS + glycols + water.",
                          "bg-amber-50/35",
                        ],
                        [
                          "P 701 · PY42 Yellow Oxide",
                          "100–110 KU (Direct SDS)",
                          "~900–1,450 @ ~200 rpm (~3,500–4,800 → ~1,000–1,450 at 10→100 rpm · RH4)",
                          "84% P701 + 0% Base (+0.6% WBS)",
                          "RH4: ~2,000–4,000 (10 rpm) → ~500–950 mPa·s (100 rpm) · 75–90 KU",
                          "Raw P701 already sits near 100–110 KU! Use 0% Talc Base and watch ≤ 120 KU cold cap carefully.",
                          "bg-amber-50/35",
                        ],
                        [
                          "P 709 · PY74 Fast Yellow",
                          "Est. 1–30 poise (Inferred)",
                          "100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "66% P709 + 25% Base (40%)",
                          "RH4: ~1,500–3,200 (10 rpm) → ~450–850 mPa·s (100 rpm) · 70–85 KU",
                          "High paste dose (66%) already carries ~20% inherited solids; 25% Extender Base adds 10% Talc + 0.40% WBS.",
                          "",
                        ],
                        [
                          "P 755 · PY154 Ext. Yellow",
                          "Est. 1–30 poise (Inferred)",
                          "100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "56% P755 + 25% Base (40%)",
                          "RH4: ~1,500–3,200 (10 rpm) → ~450–850 mPa·s (100 rpm) · 70–85 KU",
                          "56% paste + 25% thick base + ~10% free water pulls 4,560→1,074 mPa·s neatly down into POS sweet spot.",
                          "",
                        ],
                        [
                          "P 783 · PY83 Orange Yellow",
                          "Est. 1–30 poise (Inferred)",
                          "100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "48% P783 + 27.5% Base (40%)",
                          "RH4: ~1,500–3,200 (10 rpm) → ~450–850 mPa·s (100 rpm) · 70–85 KU",
                          "Slightly lower paste load lets 27.5% Extender Base supply 11% Talc + 0.44% WBS + room for rinse water.",
                          "",
                        ],
                        [
                          "P 705 · PR254 Ext. Red",
                          "Est. 1–30 poise (Inferred)",
                          "100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "42% P705 + 25% Base (40%)",
                          "RH3: ~1,200–2,800 (10 rpm) → ~350–750 mPa·s (100 rpm) · 70–85 KU",
                          "Clean DPP paste (SG 1.23) + 25% Base keeps viscosity crisp and non-settling.",
                          "",
                        ],
                        [
                          "P 748 · PR112 Clean Red",
                          "Est. 1–30 poise (Inferred)",
                          "100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "36% P748 + 27.5% Base (40%)",
                          "RH3: ~1,200–2,800 (10 rpm) → ~350–750 mPa·s (100 rpm) · 70–85 KU",
                          "Moderate paste % leaves ~27% free water + 27.5% Base to hit smooth 70–85 KU.",
                          "",
                        ],
                        [
                          "P 751 · PR8 Bluish Red",
                          "1–30 poise (Direct SDS)",
                          "100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "38% P751 + 27.5% Base (40%)",
                          "RH3: ~1,200–2,800 (10 rpm) → ~350–750 mPa·s (100 rpm) · 70–85 KU",
                          "Direct SDS proves raw P751 can be as runny as 100 mPa·s — 27.5% Base locks body up to 70–85 KU.",
                          "bg-sky-50/35",
                        ],
                        [
                          "P 765 · PB15:3 Blue",
                          "1–50 poise (Direct SDS)",
                          "100–5,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "29% P765 + 30% Base (40%)",
                          "RH3: ~1,200–3,480 (10 rpm) → ~350–914 mPa·s (100 rpm) · 70–85 KU",
                          "Direct SDS 100–5,000 mPa·s; AP Deep Blue proves 3,480→913.6 mPa·s target!",
                          "bg-sky-50/35",
                        ],
                        [
                          "P 731 · PG7 Green",
                          "1–30 poise (Direct SDS)",
                          "100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "22% P731 + 30% Base (40%)",
                          "RH3: ~1,200–2,800 (10 rpm) → ~350–750 mPa·s (100 rpm) · 70–85 KU",
                          "Strong 52.5% PG7 needs only 22% paste + 30% Base + generous free water (use +0.5% extra defoamer).",
                          "bg-sky-50/35",
                        ],
                        [
                          "P 768 · PBk7 Black",
                          "1–50 poise (Direct SDS)",
                          "100–5,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "27% P768 + 32.5% Base (40%)",
                          "RH3/4: ~1,400–3,200 (10 rpm) → ~400–850 mPa·s (100 rpm) · 70–85 KU",
                          "Highest 32.5% Base dose (13% Talc + 0.52% WBS) gives carbon black stable nozzle body.",
                          "bg-sky-50/35",
                        ],
                        [
                          "P 791 · PV23 Violet",
                          "Est. 1–30 poise (Inferred)",
                          "100–3,000 mPa·s (RH3/RH4 @ 30 °C)",
                          "72% P791 + 20% Base (40%)",
                          "RH3: ~1,200–2,800 (10 rpm) → ~350–750 mPa·s (100 rpm) · 70–85 KU",
                          "72% paste already fills most of the pot; add only 20% Base + small top-up so batch doesn't overflow or stall.",
                          "",
                        ],
                      ].map(([grade, sds, rawVis, mix, target, why, rowBg]) => (
                        <tr key={grade} className={rowBg}>
                          <td className="py-1.5 px-3 font-bold text-slate-900">{grade}</td>
                          <td className="py-1.5 px-2.5 font-mono text-slate-700">{sds}</td>
                          <td className="py-1.5 px-2.5 font-mono font-semibold text-indigo-900">{rawVis}</td>
                          <td className="py-1.5 px-2.5 font-mono font-bold text-teal-900">{mix}</td>
                          <td className="py-1.5 px-2.5 font-mono font-semibold text-emerald-900">{target}</td>
                          <td className="py-1.5 px-3 text-slate-700">{why}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div className="bg-white border border-sky-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-sky-950">
                      Brookfield AMETEK 1:1 Translation (From Your Brookfield Spindle Chart)
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Exact 1:1 Spring &amp; Span Match:</strong> Your ViscoQC 300-<strong>R</strong> spindles{" "}
                      <strong>RH2 – RH7</strong> match Brookfield <strong>RV-2 – RV-7</strong> 1-for-1 (both run{" "}
                      <code>0.5–100 rpm</code>: Delta&apos;s <strong>SP3 = RH3</strong> <code>100–200K mPa·s</code> &amp;{" "}
                      <strong>SP4 = RH4</strong> <code>200–400K mPa·s</code>).{" "}
                      <em>Watch out for LV vs HA/HB:</em> Brookfield <strong>LV (#61–64, 0.3–60 rpm)</strong> uses a ~10&times; softer spring, while{" "}
                      <strong>HA = 2&times; RV</strong> and <strong>HB / ViscoQC-H = 8&times; RV</strong>!
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-slate-900">
                      Why Your ViscoQC Export Prints <code>SRC: 0</code> &amp; <code>YMC: 0</code> (Anton Paar PDL Footnotes)
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Per Anton Paar PDL pp. 71–76: <strong>SRC = ---</strong> (<em>Shear Rate Constant — not available for relative disc measuring systems</em>) and{" "}
                      <strong>YMC = ---</strong> (<em>Yield Multiplier Constant — only for vane spindles &amp; V-Curve</em>). Also note{" "}
                      <strong>AISI 316L stainless steel</strong> spindles (<code>1.4404</code>), default <code>SCF = 1</code>, and{" "}
                      <strong>RH2 minimum <code>100 mPa·s</code> at <code>&gt; 40 rpm</code></strong> to avoid turbulent flow!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

        </section>

        {/* ==================== PART 3: FINISHED MACHINE COLORANTS & PUMPABILITY ==================== */}
        <section id="vis-part-3" className="scroll-mt-20 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => togglePart("part3")}
              aria-expanded={openParts.includes("part3")}
              className="flex-1 min-w-[240px] flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:text-indigo-200 transition-colors"
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <Activity className="w-4 h-4 text-indigo-300 shrink-0" />
                Part 3 — Final Machine Colorant Viscosities &amp; Pumpability (AkzoNobel, Glidden, COROB &amp; SANTINT A3-Max)
              </div>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {openParts.includes("part3") ? (
                  <>Close <ChevronUp className="w-3.5 h-3.5" /></>
                ) : (
                  <>Open <ChevronDown className="w-3.5 h-3.5" /></>
                )}
              </span>
            </button>
            <Link
              href="/viscosity-docs?tab=akzo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-teal-600 hover:bg-teal-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition-colors shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Open Full Patent &amp; Machine Reading Guide →
            </Link>
          </div>

          {openParts.includes("part3") && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* Table 3A: AkzoNobel Official LSV / MSV / HSV Matrix */}
            <div id="vis-part-3a" className="scroll-mt-20 border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  3A. AkzoNobel Exact Patent Rheology Sweet Spots (EP2716721A1 ¶0039–0044 &amp; ¶0057 · US20150291821A1 ¶0044–0046)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/viscosity-docs?tab=akzo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded bg-teal-700 hover:bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    <BookOpen className="w-3 h-3" /> Step-by-Step PDF Study Notes →
                  </Link>
                  <a
                    href={encodeURI("/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
                  >
                    Open Akzo Patent PDF <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3 w-[16%]">Flow Zone &amp; Test</th>
                      <th className="py-2 px-2.5 w-[16%]">Allowed → Preferred</th>
                      <th className="py-2 px-2.5 w-[19%] bg-emerald-50 text-emerald-950">Most Preferred Sweet Spot</th>
                      <th className="py-2 px-2.5 w-[17%]">Common-Man Meaning</th>
                      <th className="py-2 px-2.5 w-[16%] text-amber-900">If Too Low (Akzo Warning)</th>
                      <th className="py-2 px-3 w-[16%] text-red-900">If Too High (Akzo Warning)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 align-top">
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        Low Shear Viscosity (LSV)
                        <span className="block font-normal text-[10px] text-slate-500 mt-0.5">
                          TA AR 1500ex (40 mm flat plate, 500 µm gap, 0.01→1000 s⁻¹ return curve @ 25 °C) ·{" "}
                          <strong>Bench Proxy: ViscoQC 10 rpm</strong>
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-slate-700">
                        0.3 – 10.0 Pa·s (300–10,000 mPa·s)
                        <span className="block text-teal-800 font-semibold mt-0.5">
                          Pref: 0.5 – 6.0 Pa·s (500–6,000 mPa·s)
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono font-bold text-emerald-950 bg-emerald-50/45">
                        0.65 – 4.0 Pa·s
                        <span className="block text-xs mt-0.5">= 650 – 4,000 mPa·s (cPs)</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        Thickness when sitting still in the machine canister overnight. Acts like an invisible net
                        holding powder up.
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 bg-amber-50/25">
                        Pigments settle in unstirred canisters &amp; colorant <strong>gradually leaks</strong> from open
                        nozzles.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 bg-rose-50/25">
                        High start-up pressures needed to start flow → <strong>inaccurate first dispensing</strong>.
                      </td>
                    </tr>

                    <tr>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        Medium Shear Viscosity (MSV)
                        <span className="block font-normal text-[10px] text-slate-500 mt-0.5">
                          Stormer Viscometer (200 rpm paddle, 1 min @ 25 °C) ·{" "}
                          <strong>Also Soujanya Smartint 1200 TDS</strong>
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-slate-700">
                        40 – 150 KU
                        <span className="block text-teal-800 font-semibold mt-0.5">Pref: 60 – 120 KU</span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono font-bold text-emerald-950 bg-emerald-50/45">
                        Akzo: 60 – 80 KU
                        <span className="block text-xs mt-0.5">Soujanya (16 POS): 75 ± 15 KU (60–90 KU)</span>
                        <span className="block text-[10px] font-normal text-indigo-900 mt-0.5">
                          ViscoQC 300: ~140–750 mPa·s @ ~200 rpm (RH3/RH4 curve: ~1,200–3,500 @ 10 rpm → ~350–950 @ 100
                          rpm)
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        In-can consistency during mixing, pouring, and normal dispenser recirculation at room
                        temperature.
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 bg-amber-50/25">
                        Drops &lt; 60 KU → <strong>tendency to drip</strong> from nozzles &amp; fast canister settling.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 bg-rose-50/25">
                        Requires <strong>excessive pumping pressures</strong> &amp; stalls pumps &gt; 120 KU in winter.
                      </td>
                    </tr>

                    <tr>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        High Shear Viscosity (HSV) — Overall Spec
                        <span className="block font-normal text-[10px] text-slate-500 mt-0.5">
                          Cone &amp; Plate @ 10,000 s⁻¹ (ISO 2884 @ 25 °C) ·{" "}
                          <strong>Bench Proxy: ViscoQC 100 rpm</strong>
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-slate-700">
                        0.009 – 1.0 Pa·s (9–1,000 mPa·s)
                        <span className="block text-teal-800 font-semibold mt-0.5">
                          Pref: 0.01 – 0.8 Pa·s (10–800 mPa·s)
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono font-bold text-emerald-950 bg-emerald-50/45">
                        0.02 – 0.4 Pa·s
                        <span className="block text-xs mt-0.5">= 20 – 400 mPa·s (cPs)</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        Thickness under fast piston/valve extrusion. Governs how fast pumps move &amp; valve seal
                        lifespan.
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 bg-amber-50/25">
                        &lt; 9–20 mPa·s → <strong>dripping from nozzles</strong> &amp; back-slip past piston seals.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 bg-rose-50/25">
                        Makes pumping <strong>impossible</strong> &amp; causes <strong>excessive pump wear</strong>!
                      </td>
                    </tr>

                    <tr className="bg-sky-50/30">
                      <td className="py-2.5 px-3 font-bold text-sky-950">
                        HSV Branch A — Organics &amp; Light Pastes (&lt; 40 wt% Pigment)
                        <span className="block font-normal text-[10px] text-slate-500 mt-0.5">EP2716721A1 ¶0057</span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-slate-700">
                        0.009 – 0.4 → Pref 0.01 – 0.3 → 0.02 – 0.25 Pa·s
                        <span className="block text-[10px] text-indigo-800 mt-0.5">
                          (= 9–400 → 10–300 → 20–250 mPa·s @ 10,000 s⁻¹)
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono font-bold text-sky-950 bg-emerald-50/45">
                        0.02 – 0.10 Pa·s
                        <span className="block text-xs mt-0.5">= 20 – 100 mPa·s @ 10,000 s⁻¹</span>
                        <span className="block text-[10px] font-normal text-indigo-900 mt-0.5">
                          ViscoQC RH3 @ 100 rpm proxy: ~350 – 750 mPa·s
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        Lower-solids organics &amp; your 1–5% Ready Base shear down ultra-smooth inside valves.
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 bg-amber-50/25">
                        Below 20 mPa·s at valve shear → sloppy nozzle shut-off &amp; poor small-shot metering.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 bg-rose-50/25">
                        Above 300–400 mPa·s at 10,000 s⁻¹ → sluggish organic flow &amp; seal friction.
                      </td>
                    </tr>

                    <tr className="bg-amber-50/30">
                      <td className="py-2.5 px-3 font-bold text-amber-950">
                        HSV Branch B — Heavy Oxides / TiO₂ (&gt; 40 wt% Pigment)
                        <span className="block font-normal text-[10px] text-slate-500 mt-0.5">EP2716721A1 ¶0057</span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-slate-700">
                        0.2 – 1.0 → Pref 0.3 – 0.85 → 0.4 – 0.75 Pa·s
                        <span className="block text-[10px] text-indigo-800 mt-0.5">
                          (= 200–1,000 → 300–850 → 400–750 mPa·s @ 10,000 s⁻¹)
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono font-bold text-amber-950 bg-emerald-50/45">
                        0.50 – 0.70 Pa·s
                        <span className="block text-xs mt-0.5">= 500 – 700 mPa·s @ 10,000 s⁻¹</span>
                        <span className="block text-[10px] font-normal text-indigo-900 mt-0.5">
                          ViscoQC RH4 @ 100 rpm proxy: ~500 – 950 mPa·s
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700">
                        High-density Red/Yellow Oxides &amp; White (48–70% solids) naturally run thicker under fast
                        shear.
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-700 bg-amber-50/25">
                        Below 200 mPa·s on heavy oxides → fast hard-caking &amp; nozzle dripping.
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 bg-rose-50/25">
                        Above 850–1,000 mPa·s → cylinder starvation &amp; abrasive oxide wear on dispenser valves.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3B: Pumpability & Equipment Specs across Glidden, COROB, FFM, Lorama */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="border border-slate-200 rounded-xl p-4 space-y-2 bg-slate-50/70">
                <div className="font-bold text-slate-900 text-sm">
                  3B. Glidden Dispense Shear &amp; Pump Accuracy (US 5,340,394)
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                  <li>
                    <strong>Exact Nozzle Physics (p. 6):</strong> Using a tri-valve pump pulling from canister into piston
                    and firing through a <strong>3 mm nozzle orifice</strong>, Glidden calculated exact dispense shear
                    rate = <strong>300 s⁻¹</strong>!
                  </li>
                  <li>
                    <strong>Thixotropic Recovery Test (p. 8):</strong> Tested on Carri-Med cone &amp; plate (25 °C) up
                    to 5,000 dyne-cm (low) with a <strong>15-minute rest recovery</strong> vs 35,000–100,000 dyne-cm
                    (high shear) to ensure colorants recover their body quickly without permanent thinning.
                  </li>
                  <li>
                    <strong>Micro-Shot Accuracy (PDF P. 6 / Col. 8):</strong> Dispensed tiny{" "}
                    <strong>4/64 fl oz. (~1.85 ml)</strong> shots 3×/day for 3 days — required dispensed weight to
                    stay within <strong>±3.0%</strong> of theoretical!
                  </li>
                  <li className="bg-emerald-50 border border-emerald-200 rounded px-2 py-1 text-emerald-950">
                    <strong>Strict Particle Size Caps (PDF P. 6 / Col. 7):</strong> Opacifying Rutile TiO₂ (RI &gt; 1.8) must be{" "}
                    <strong>0.2–0.4 µm (&lt; 1 µm)</strong> at 30–60% dry solids; Fillers / Extenders (Talc, Kaolin, Silica, Barytes at 5–50% solids) must stay{" "}
                    <strong>≤ 5 µm</strong> in machine colorants (vs. ≤ 15 µm in wall paint) — validating why <strong>2 µm Talc</strong> is mandatory!
                  </li>
                  <li>
                    <strong>PVC, Water &amp; NPE-Free Window (PDF P. 5–6 / Col. 5–7):</strong>{" "}
                    <strong>PVC 20–45%</strong> (up to 70%), <strong>Water 10–30 wt%</strong>, shear-thinning for Cowles/sand mills, and{" "}
                    <strong>2.5–7%</strong> alkyl polyglycoside surfactant (HLB 10–14).
                  </li>
                </ul>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-bold">
                  <a
                    href={`${encodeURI("/PDFs/pos pigment -2-patent (1).pdf")}#page=6`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 px-2 py-0.5 text-white"
                  >
                    Open Glidden PDF (P. 6 / Col. 7–8) <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <Link
                    href="/viscosity-docs?tab=glidden"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded bg-teal-700 hover:bg-teal-600 px-2 py-0.5 text-white"
                  >
                    Open Glidden Study Page →
                  </Link>
                </div>
              </div>

              <div className="border border-indigo-200 rounded-xl p-4 space-y-2 bg-indigo-50/40">
                <div className="font-bold text-indigo-950 text-sm">
                  3C. COROB / Fast &amp; Fluid (FFM) Dispenser Pump Limits
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                  <li>
                    <strong>Piston / Bellows Pumps (e.g. COROB T-Series):</strong> During the suction stroke, if
                    viscosity climbs <strong>&gt; 120 KU</strong> (especially &lt; 20 °C), intake <strong>starves</strong>{" "}
                    and pulls air cavities (under-dosing!). If <strong>&lt; 60 KU</strong>, minor seal slippage causes
                    inaccurate shots &amp; dripping.
                  </li>
                  <li>
                    <strong>Gear Pumps (COROB D-Series / FFM):</strong> Extreme high viscosity causes high motor
                    torque spikes and rapid gear wear.
                  </li>
                  <li>
                    <strong>Stirring &amp; Recirculation Cycles:</strong> Canisters run periodic paddles + line
                    recirculation — shear-thinning <strong>Bentone WBS</strong> drops viscosity smoothly during pump
                    cycles and rebuilds rest structure between customers!
                  </li>
                </ul>
              </div>

              <div className="border border-emerald-200 rounded-xl p-4 space-y-2 bg-emerald-50/40">
                <div className="font-bold text-emerald-950 text-sm">
                  3D. Post-Tint Paint Viscosity Retention (Lorama &amp; ColourFal)
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-700 list-disc pl-4 leading-relaxed">
                  <li>
                    <strong>Why Canister Colorants Can Thin Paint:</strong> When a heavy colorant shot goes into base
                    paint, high free water/glycol or aggressive surfactant can drop the final paint&apos;s Stormer KU
                    (&quot;post-tint viscosity drop&quot;).
                  </li>
                  <li>
                    <strong>Lorama Patent Proof (Figs. 1–2, Ex. 3.3):</strong> Tested tinted latex &amp; alkyd paints
                    and maintained post-tint viscosity deviation within <strong>±2.0%</strong> of standard!
                  </li>
                  <li>
                    <strong>How Our Formula Prevents It:</strong> Keeping Combined Humectant + Surfactant inside{" "}
                    <strong>13–23.5% (max 28%)</strong> and using <strong>Talc 2 µm + Bentone WBS</strong> protects both
                    colorant nozzle flow AND finished paint film thickness.
                  </li>
                </ul>
              </div>
            </div>

            {/* 3E: Additional Global Colorant Patents & Dispenser Machine Hardware Limits */}
            <div id="vis-part-3e" className="scroll-mt-20 border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  3E. Global POS Colorant Patents &amp; Tinting Hardware Pump Limits (Valspar, Sherwin-Williams, Evonik/BASF, COROB)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/viscosity-docs?tab=valspar"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-teal-700 hover:bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    Valspar Study Guide →
                  </Link>
                  <Link
                    href="/viscosity-docs?tab=sherwin"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-indigo-700 hover:bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    Sherwin-Williams →
                  </Link>
                  <Link
                    href="/viscosity-docs?tab=corob"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-sky-700 hover:bg-sky-600 px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    COROB PDFs →
                  </Link>
                  <Link
                    href="/viscosity-docs?tab=rohm"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-slate-700 hover:bg-slate-600 px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    Rohm / Lorama / Glidden →
                  </Link>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[940px] text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3">Patent / Dispenser Source</th>
                      <th className="py-2 px-2.5">Measured / Claimed Viscosity Spec</th>
                      <th className="py-2 px-2.5">Test Condition / Machine</th>
                      <th className="py-2 px-3">Why It Matters for Your Formulations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2 px-3 font-bold text-slate-900">
                        COROB POS Turntable &amp; Modular Dispensers (T300 / T500 / MODULA)
                        <div className="flex flex-wrap gap-1.5 mt-1 font-normal text-[10px]">
                          <a
                            href={encodeURI("/PDFs/Must Read patents/T300_TDS_n.05_April_2026.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ T300 TDS ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/Must Read patents/T500_TDS_n.02_April_2026.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ T500 TDS ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/Must Read patents/MODULA_V-VG_TDS_n.03_February_2023.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ MODULA TDS ↗
                          </a>
                        </div>
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-indigo-900">
                        T300: 0.5 l/min (40 ml NPP) · T500: 1.0 l/min (70 ml NPP) · MODULA: BPG 0.4 / Gear 0.16–1.0 l/min
                        <span className="block text-[10px] font-semibold text-teal-800">
                          POS Rheology Anchor (Akzo EP2716721A1): LSV ≤ 6,000 mPa·s (Sweet Spot 650–4,000) · MSV ≤ 120 KU
                        </span>
                        <span className="block text-[10px] font-normal text-slate-500">
                          Note: N15J/N15B PDFs kept in folder as in-plant factory dispenser reference only (not countertop POS).
                        </span>
                      </td>
                      <td className="py-2 px-2.5">
                        NoPurge Piston (NPP) w/ Dynamic Speed Control (DSC), Integrated Nozzle Valves (INV) + recirculation
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        T300/T500 TDS leave rheological limits to the colorant patents (AkzoNobel{" "}
                        <strong>650–4,000 LSV / ≤ 6,000 max / 60–120 KU</strong>), using DSC to adapt piston speed when
                        cold viscosity rises—matching Asian Paints <strong>913.6 mPa·s @ 100 rpm</strong>!
                      </td>
                    </tr>
                    <tr className="bg-teal-50/35">
                      <td className="py-2 px-3 font-bold text-teal-950">
                        Valspar / SWIMC (US 11,655,372 · US 9,040,624 · US 8,822,580 B2)
                        <div className="flex flex-wrap gap-1.5 mt-1 font-normal text-[10px]">
                          <a
                            href={encodeURI("/PDFs/Must Read patents/US11655372.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ US 11,655,372 PDF ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/Must Read patents/US9040624.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ US 9,040,624 PDF ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ US 8,822,580 PDF ↗
                          </a>
                        </div>
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-teal-900">
                        Reactive Liquid Diluent / Carrier: &lt; 1,000 cPs (Col. 6 &amp; Table 16)
                        <span className="block text-[10px] font-semibold text-indigo-900">
                          Brookfield #2 @ 20 rpm (Newtonian oil/monomer carrier, 25 °C)
                        </span>
                        <span className="block text-[10px] font-normal text-slate-600">
                          Finished POS Colorants (Tables 12–14): 63–140+ KU (Stormer KU+) · Base paints 60–140 KU
                        </span>
                      </td>
                      <td className="py-2 px-2.5">Diluent: Brookfield #2 @ 20 rpm, 25 °C · Finished POS Array: Brookfield KU+</td>
                      <td className="py-2 px-3 text-slate-700">
                        Why 20 rpm? Valspar&apos;s &lt; 1,000 cPs limit is ONLY for the unthickened Newtonian liquid carrier
                        (crosslinking diluent); finished thixotropic POS colorants are tested in Stormer KU (Tables 12–14),
                        matching Akzo&apos;s 3-zone shear test!
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-bold text-slate-900">
                        Sherwin-Williams &amp; Universal POS (WO2023250065A1 · US 9,080,030 B2 · WO2016040641A1)
                        <div className="flex flex-wrap gap-1.5 mt-1 font-normal text-[10px]">
                          <a
                            href={encodeURI("/PDFs/Must Read patents/WO2023250065A1.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ WO2023250065A1 PDF ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/low zero voc machine colorants patent.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ US 9,080,030 PDF ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/Must Read patents/WO2016040641A1.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ WO2016040641A1 PDF ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/Must Read patents/US7125919.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ US 7,125,919 PDF ↗
                          </a>
                        </div>
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-emerald-900">
                        Post-Tint Paint Drop: &lt; 10 KU (max &lt; 15–20 KU)
                        <span className="block text-[10px] font-normal text-slate-600">
                          COROB MODULA HF micro-shot: &lt; 0.3 cm³ (0.01 fl oz)
                        </span>
                      </td>
                      <td className="py-2 px-2.5">ASTM D562 Stormer / Brookfield KU-1+ @ 8–10 oz/gal tint</td>
                      <td className="py-2 px-3 text-slate-700">
                        Adding universal colorant at max tint load (8–10 oz/gal) must NOT crash base paint (70–120 KU)
                        by more than ~10–15 KU—achieved by capping free surfactant ≤ 13% &amp; plasticizers ≤ 23.5–28%.
                      </td>
                    </tr>
                    <tr className="bg-amber-50/30">
                      <td className="py-2 px-3 font-bold text-amber-950">
                        AkzoNobel &amp; Evonik/BASF/Clariant Family (WO2011151277 · WO2014053522 · EP2716721)
                        <div className="flex flex-wrap gap-1.5 mt-1 font-normal text-[10px]">
                          <a
                            href={encodeURI("/PDFs/Must Read patents/WO2011151277A1.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ WO2011151277A1 PDF ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/Must Read patents/EP2716721A1-Extender for colorants.pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ EP2716721A1 PDF ↗
                          </a>
                          <a
                            href={encodeURI("/PDFs/US20150291821A1 (1).pdf")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-800 hover:underline font-bold"
                          >
                            ☑ US20150291821A1 / = WO2014053522 PDF ↗
                          </a>
                        </div>
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-amber-900">
                        Canister Spec: 60–80 KU (max 60–120 KU) · Heat-Age Drift ≤ ±5 KU
                        <span className="block text-[10px] font-semibold text-indigo-900">
                          ViscoQC 300 (RH3/RH4 @ 25 °C): ~1,200–3,500 (10 rpm) → ~350–950 mPa·s (100 rpm) · Drift ≤ ±10–15%
                        </span>
                      </td>
                      <td className="py-2 px-2.5">Stormer KU (25 °C) &amp; Brookfield RVT (10/50/100 rpm) after heat aging</td>
                      <td className="py-2 px-3 text-slate-700">
                        Proves shelf-life rule: after 24 h cure (WBS +11–22% build) and heat aging, a stable POS
                        colorant should hold within <strong>±5 KU</strong> without gelling or separating.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3F. Your Shop Dispenser — SANTINT A3-Max (vs A3 & A2) */}
            <div id="vis-part-3f" className="scroll-mt-20 border-2 border-indigo-200 rounded-xl overflow-hidden bg-indigo-50/20">
              <div className="px-4 py-2.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-xs sm:text-sm">
                  3F. Your Shop Tinting Machine — SANTINT A3-Max (vs. A3 &amp; A2-Hummingbird) &amp; Colorant Design Rules
                </div>
                <div className="flex flex-wrap gap-2 text-[10px]">
                  <Link
                    href="/viscosity-docs?tab=santint"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    <BookOpen className="w-3 h-3" /> SANTINT Study Guide →
                  </Link>
                  <a
                    href={encodeURI("/PDFs/Must Read patents/a3-max-e.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2 py-0.5 rounded"
                  >
                    ☑ A3-Max PDF ↗
                  </a>
                  <a
                    href={encodeURI("/PDFs/Must Read patents/a3-e.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2 py-0.5 rounded"
                  >
                    ☑ A3 / A3-HB PDF ↗
                  </a>
                  <a
                    href={encodeURI("/PDFs/Must Read patents/a2-hb-e.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2 py-0.5 rounded"
                  >
                    ☑ A2-HB PDF ↗
                  </a>
                  <a
                    href={encodeURI("/PDFs/Must Read patents/A2-100pct-Parts-Manual.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2 py-0.5 rounded"
                  >
                    ☑ A2 Parts PDF ↗
                  </a>
                </div>
              </div>

              <div className="p-3.5 sm:p-4 space-y-3">
                <div className="text-[11px] text-slate-700 flex flex-wrap items-center justify-between gap-2 bg-white border border-indigo-200 rounded-lg px-3 py-2">
                  <span>
                    <strong>Manufacturer:</strong> Zhengzhou Sanhua Technology &amp; Industry Co., Ltd. (<strong>SANTINT</strong>) ·{" "}
                    <strong>India Hub:</strong> SANTINT • INDIA — H.No.692, Gala No.04, Print World Industrial Complex, Bhatale, Vehele Village, Opp. Balaji Compound, Bhiwandi, Maharashtra – 421302 (<span className="font-mono">nick@santint.com</span>)
                  </span>
                </div>

                <div className="overflow-x-auto bg-white border border-indigo-200 rounded-lg">
                  <table className="w-full text-[11px]">
                    <thead>
                      <tr className="bg-indigo-900 text-white text-left">
                        <th className="py-2 px-3">Parameter (From Official SANTINT Brochures)</th>
                        <th className="py-2 px-3 bg-indigo-800">SANTINT A3-Max (Your Machine)</th>
                        <th className="py-2 px-3">SANTINT A3 / A3-Hummingbird</th>
                        <th className="py-2 px-3">SANTINT A2-Hummingbird</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-1.5 px-3 font-semibold text-slate-800">Pump &amp; Architecture</td>
                        <td className="py-1.5 px-3 font-mono font-bold text-indigo-950 bg-indigo-50/40">
                          P1.1 Piston · Sequential · Double Pump Double Nozzle (Hummingbird)
                        </td>
                        <td className="py-1.5 px-3 font-mono text-slate-700">
                          P1.1 Piston (100 ml A3 / 90 ml A3-HB) · Sequential
                        </td>
                        <td className="py-1.5 px-3 font-mono text-slate-700">
                          P1.1 Calibration-Free Piston (60 ml) · Double Pump Double Nozzle
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-semibold text-slate-800">Minimum Micro-Shot *</td>
                        <td className="py-1.5 px-3 font-mono font-bold text-indigo-950 bg-indigo-50/40">1/2000Y (0.015 ml)</td>
                        <td className="py-1.5 px-3 font-mono text-slate-700">1/384Y (0.077 ml) · A3-HB: 1/3000Y (0.01 ml)</td>
                        <td className="py-1.5 px-3 font-mono text-slate-700">1/2000Y (0.015 ml)</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-semibold text-slate-800">Flow Rate / Efficiency *</td>
                        <td className="py-1.5 px-3 font-mono font-bold text-emerald-800 bg-indigo-50/40">
                          900 ml/min flow · 300 ml/min efficiency
                        </td>
                        <td className="py-1.5 px-3 font-mono text-slate-700">900 ml/min flow · 300 ml/min efficiency</td>
                        <td className="py-1.5 px-3 font-mono text-slate-700">600 ml/min flow · 200 ml/min efficiency</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-semibold text-slate-800">Canisters &amp; Materials</td>
                        <td className="py-1.5 px-3 font-mono text-indigo-950 bg-indigo-50/40">
                          Up to <strong>32 pcs</strong> (12/16/24/32 layouts) · <strong>2.3L/3.5L/6L/12L POM</strong> &amp;{" "}
                          <strong>3.8L SS</strong>
                        </td>
                        <td className="py-1.5 px-3 font-mono text-slate-700">Up to 16 canisters · 2.3L</td>
                        <td className="py-1.5 px-3 font-mono text-slate-700">Up to 16 canisters · 1.8L/2.3L POM · 2.3L/3.8L SS</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-semibold text-slate-800">Anti-Dry / Z-VOC Tech</td>
                        <td className="py-1.5 px-3 font-semibold text-emerald-900 bg-indigo-50/40">
                          100% Recirculation · Bi-directional Turntable · 350W · 160 kg
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">100% Recirculation · Stated: &ldquo;Suitable for Z-VOC Colorant&rdquo; · 100W</td>
                        <td className="py-1.5 px-3 text-slate-700">100% Recirculation · Cloud/BT option · &ldquo;Sample Paint Dispensing&rdquo; · 100W</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div className="bg-white border border-indigo-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-indigo-950">
                      1. Tiny 0.015 ml (1/2000Y) Valve Protection → Micron Talc 2 µm + Defoaming
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Why:</strong> Your A3-Max Hummingbird nozzle doses down to <strong>0.015 ml</strong> (one tiny droplet). Always choose{" "}
                      <strong>Micron Talc 2 µm</strong> (<span className="font-mono">D97 = 9.631 µm, Hegman ≥ 7.0</span>) over coarse 5 µm{" "}
                      <span className="font-mono">2050 N (D97 = 22.132 µm)</span> and include <strong>0.5–1.0% defoamer</strong> + 24 h deaeration so micro-bubbles or grit never jam or drift a 0.015 ml shot.
                    </p>
                  </div>
                  <div className="bg-white border border-indigo-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-indigo-950">
                      2. P1.1 Volumetric Piston &ldquo;*Depends on Product Property&rdquo; → 60–90 KU Cap
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Why:</strong> Santint footnoted flow rate (<strong>900 ml/min</strong>), efficiency (<strong>300 ml/min</strong>), and{" "}
                      <strong>0.015 ml</strong> repeatability with <em>&ldquo;*It depends on the product property.&rdquo;</em> Because P1.1 is volumetric (no load-cell scale under the can), keep colorants at{" "}
                      <strong>70–85 KU (25 °C)</strong> and <strong>≤ 120 KU (&lt; 20 °C)</strong> so the piston chamber fills 100% cleanly on intake, and enter exact batch SG (1.13–1.86) in Santint software.
                    </p>
                  </div>
                  <div className="bg-white border border-indigo-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-indigo-950">
                      3. 100% Recirculation + Z-VOC Anti-Crust → Shear Recovery + Glycols
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Why:</strong> Santint&apos;s timed <strong>100% Recirculation</strong> circulates colorant continuously back to the canister instead of purging waste. Pair{" "}
                      <strong>Bentone WBS (0.40–0.65%)</strong> with <strong>PEG 400 + PPG 725 (≤ 23.5–28% total)</strong> so recirculation shears smoothly without air entrapment and quickly rebuilds rest gel to prevent nozzle drip.
                    </p>
                  </div>
                  <div className="bg-white border border-indigo-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-indigo-950">
                      4. 32-Canister POM vs. 3.8L Stainless Steel (SS) Compatibility
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Why:</strong> Standard A3-Max POM canisters (2.3L/3.5L/6L/12L acetal) pair well with waterborne pH 8.0–9.0 + PEG/PPG colorants without solvent swelling; reserve optional{" "}
                      <strong>3.8L SS canisters</strong> if any line uses high-SG oxide or aggressive solvent-grade additives.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

        </section>

        {/* ==================== PART 4: TEMPERATURE WINDOW, KU<->mPa.s & SPINDLES ==================== */}
        <section id="vis-part-4" className="scroll-mt-20 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => togglePart("part4")}
            aria-expanded={openParts.includes("part4")}
            className="w-full px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <Thermometer className="w-4 h-4 text-amber-300 shrink-0" />
              Part 4 — Temperature Window (10–50 °C), Stormer KU ↔ mPa·s, Spindles (RH1–RH7) &amp; Your 200 mL Cup
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-amber-300 hidden sm:inline">
                Wait 24 Hours After Mixing Before Locking Viscosity!
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {openParts.includes("part4") ? (
                  <>Close <ChevronUp className="w-3.5 h-3.5" /></>
                ) : (
                  <>Open <ChevronDown className="w-3.5 h-3.5" /></>
                )}
              </span>
            </div>
          </button>

          {openParts.includes("part4") && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* 3 Temp Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="border border-sky-200 bg-sky-50/50 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-sky-950 text-sm">Cold / Winter (&lt; 10–20 °C)</div>
                <div className="font-mono font-bold text-red-700 text-sm">Target ≤ 90 KU · Hard Cap ≤ 120 KU</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Plain meaning:</strong> Liquid stiffens in winter AC shops. Keep room-temp batch at{" "}
                  <strong>70–85 KU</strong> so even chilled below 20 °C it never crosses the{" "}
                  <strong>120 KU</strong> pump stall wall. <em>(Cold 100 rpm ViscoQC stays &lt; ~1,500–2,000 mPa·s.)</em>
                </p>
              </div>
              <div className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-emerald-950 text-sm">Normal Room / Shop (25–30 °C)</div>
                <div className="font-mono font-bold text-emerald-800 text-sm">70 – 85 KU (Spec: 60 – 90 KU)</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Plain meaning:</strong> Soujanya Smartint 1200 (all 16 canisters) locks here at{" "}
                  <strong>75 ± 15 KU</strong>. On Anton Paar ViscoQC 300, aim{" "}
                  <strong>~1,200–3,500 mPa·s (10 rpm)</strong> down to <strong>~350–950 mPa·s (100 rpm)</strong>{" "}
                  (ratio <strong>3.0–5.0 : 1</strong>).
                </p>
              </div>
              <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-amber-950 text-sm">Hot / Summer Warehouse (45–50 °C)</div>
                <div className="font-mono font-bold text-amber-900 text-sm">Minimum Floor ≥ 60 KU (Never &lt; 60 KU)</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Plain meaning:</strong> Heat thins colorants. Keeping <strong>Bentone WBS ≥ 0.40–0.65%</strong>{" "}
                  (LSV ≥ 500 mPa·s @ 10 rpm) prevents open-nozzle dripping and heavy Talc/Oxide caking at 50 °C.
                </p>
              </div>
            </div>

            {/* ASTM D562 KU <-> cP Table + Spindle Selector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div id="vis-part-4a" className="scroll-mt-20 lg:col-span-5 border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 font-bold text-slate-900">
                  4A. Stormer KU (200 rpm Paddle) ↔ Approximate cP / mPa·s (ASTM D562)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                        <th className="py-1.5 px-3">Stormer KU</th>
                        <th className="py-1.5 px-2">Approx. mPa·s (@ 200 rpm)</th>
                        <th className="py-1.5 px-3">Shop-Floor Verdict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {[
                        ["60 KU", "~140 – 190 mPa·s", "Hot 50 °C minimum floor (below this = drips)"],
                        ["70 KU", "~230 – 300 mPa·s", "Easy-pouring low-end POS sweet spot"],
                        ["80 KU", "~380 – 480 mPa·s", "Center of Soujanya 75 ± 15 KU target"],
                        ["90 KU", "~600 – 750 mPa·s", "Upper room-temp cap (cold margin limit)"],
                        ["100 KU", "~900 – 1,150 mPa·s", "40% 2 µm neat drum (~1,074 @ 100 rpm)"],
                        ["120 KU", "~2,000 – 2,600 mPa·s", "HARD PUMP LIMIT (< 20 °C stall ceiling)"],
                      ].map(([ku, cp, note]) => (
                        <tr key={ku} className="hover:bg-slate-50">
                          <td className="py-1.5 px-3 font-bold text-teal-900">{ku}</td>
                          <td className="py-1.5 px-2 font-semibold text-slate-800">{cp}</td>
                          <td className="py-1.5 px-3 font-sans text-slate-600">{note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-200 text-[10.5px] text-slate-600">
                  <strong>Why ViscoQC 10 rpm reads much higher than Stormer KU cP:</strong> Your colorant is
                  shear-thinning! At 10 rpm (almost still), Bentone WBS holds ~1,500–4,500 mPa·s; under a 200 rpm
                  Stormer paddle, WBS thins down to ~230–750 mPa·s (70–90 KU).
                </div>
              </div>

              <div id="vis-part-4b" className="scroll-mt-20 lg:col-span-7 border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 font-bold text-slate-900">
                  4B. Anton Paar ViscoQC 300 — Exact Spindle Guide (RH2–RH7 · Keep Torque 15%–85%)
                </div>
                <div className="p-3.5 space-y-2.5 text-[11px]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-3 space-y-1">
                      <div className="font-bold text-emerald-950">Spindle RH3 (SMC 10.0) — Thinner Batches</div>
                      <ul className="list-disc pl-4 text-slate-700 space-y-1">
                        <li>
                          <strong>ALL 12 Colors in 25% Ready Base (1–5% Paste):</strong>{" "}
                          <span className="font-mono text-emerald-900">
                            P 721, P 701, P 709, P 755, P 783, P 705, P 748, P 751, P 765, P 731, P 768, P 791
                          </span>{" "}
                          (RH4 drops &lt; 15% torque at 10 rpm).
                        </li>
                        <li>
                          <strong>40% Extender + Organic POS Pastes (~22–26% solids):</strong>{" "}
                          <span className="font-mono text-emerald-900">
                            P 765 (PB15:3), P 731 (PG7), P 748 (PR112), P 751 (PR8), P 705 (PR254), P 791 (PV23), P 768
                            (PBk7)
                          </span>{" "}
                          <em>(switch to RH4 if P 768 &gt; 85% torque at 100 rpm)</em>.
                        </li>
                      </ul>
                    </div>
                    <div className="bg-teal-50/60 border border-teal-200 rounded-lg p-3 space-y-1">
                      <div className="font-bold text-teal-950">Spindle RH4 (SMC 20.0) — Oxides, Yellows &amp; Drums</div>
                      <ul className="list-disc pl-4 text-slate-700 space-y-1">
                        <li>
                          <strong>Heavy Iron Oxides (0% Talc):</strong>{" "}
                          <span className="font-mono text-teal-900">P 721 (PR101), P 701 (PY42)</span>.
                        </li>
                        <li>
                          <strong>Medium Yellows (w/ 40% Base):</strong>{" "}
                          <span className="font-mono text-teal-900">P 709 (PY74), P 755 (PY154), P 783 (PY83)</span>.
                        </li>
                        <li>
                          <strong>Bulk Master Drums &amp; Commercial Ref:</strong> Neat <strong>40% Talc Base</strong>{" "}
                          (22.8–53.7% torque) &amp; <strong>Asian Paints Deep Blue</strong> (17.4–45.7% torque).
                        </li>
                      </ul>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                    <span className="bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">
                      Torque &lt; 15% (1% thin base) → Step DOWN to <strong>RH2 (SMC 4.0)</strong>
                    </span>
                    <span className="bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">
                      Torque &gt; 85% (60% concentrate) → Step UP to <strong>RH5 (SMC 40.0) / RH6 / RH7</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4C. Official ViscoQC 300-R Manual Specs & RH1-RH7 Spindle Dimensions */}
            <div id="vis-part-4c" className="scroll-mt-20 border border-indigo-200 rounded-xl overflow-hidden bg-indigo-50/20">
              <div className="px-4 py-2.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-xs sm:text-sm">
                  4C. Official ViscoQC 300-R Manual Specs &amp; Spindle Dimensions (RH1–RH7 · ISO 2555 / Manual p. 10, 28–35)
                </span>
                <div className="flex flex-wrap gap-2 text-[10px]">
                  <Link
                    href="/viscosity-docs?tab=viscoqc"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    <BookOpen className="w-3 h-3" /> ViscoQC 300 Study Guide →
                  </Link>
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/C78IB007EN-B_ViscoQC300__InstrManual.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    Instruction Manual PDF <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/Spindle data.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-teal-700 hover:bg-teal-600 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    Spindle PDL (pp. 71–76) <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/Brookfield spindle.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-indigo-700 hover:bg-indigo-600 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    Brookfield Chart PDF <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/C78IP001EN-L_Brochure_ViscoQC_Series_screen.pdf")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-sky-700 hover:bg-sky-600 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    ViscoQC Brochure PDF <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              <div className="p-3.5 sm:p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                  <div className="bg-white border border-indigo-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-indigo-950">Your Kit &amp; Missing Spindle Confirmed</div>
                    <p className="text-slate-700 leading-relaxed">
                      Per <strong>Manual Table 1 (p. 10)</strong>, standard ViscoQC 300-R/H (`Mat. 190846`) ships with{" "}
                      <strong>6 spindles: RH2 to RH7</strong>. The optional 7th slot card in your box is{" "}
                      <strong>RH1 (Part No. 190052)</strong> for ultra-thin `&lt; 100 mPa·s` liquids. Your `SMC 20.000`
                      on `RH4` confirms your unit is <strong>ViscoQC 300-R (`0.7187 mNm` max torque)</strong>.
                    </p>
                  </div>
                  <div className="bg-white border border-indigo-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-teal-950">Official Cup, Particle &amp; 5-Revolution Rules</div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>ISO Vessel (p. 28):</strong> `500 mL` fill inside a <strong>600 mL low Griffin beaker (~83 mm ID)</strong>,
                      tip <strong>&ge; 10 mm</strong> above floor, immersed strictly to the <strong>shaft groove</strong>.{" "}
                      <strong>Particle Limit:</strong> `0.1–2 mm` (`2 µm Talc` is 100&times; finer!).{" "}
                      <strong>5-Rev Rule (p. 30):</strong> Wait at least 5 turns (`&gt; 5 rpm: ≥ 20 s` · `&lt; 5 rpm: ≥ 60 s`).
                    </p>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-amber-950">Bearing &amp; TruGuard™ Care Rules</div>
                    <p className="text-slate-700 leading-relaxed">
                      Always attach/remove magnetic spindles by <strong>tilting sideways (p. 7, 19)</strong> to protect the
                      jewel bearing; verify bearing health via <span className="font-mono">Menu &gt; Service &gt; TruSine</span>{" "}
                      (`0.0–0.5%` torque). Clean <span className="font-mono">Toolmaster™</span> cap with ethanol/IPA only (p. 32).
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto bg-white border border-indigo-200 rounded-lg">
                  <table className="w-full min-w-[980px] text-[11px]">
                    <thead>
                      <tr className="bg-indigo-900 text-white text-left">
                        <th className="py-2 px-3">Spindle</th>
                        <th className="py-2 px-2.5">In Your Box?</th>
                        <th className="py-2 px-2.5">Geometry &amp; Dimensions (ISO 2555 / RV Ref.)</th>
                        <th className="py-2 px-2.5">ViscoQC 300-R Measuring Range</th>
                        <th className="py-2 px-2.5">Guard R Rule (Table 12, p. 35)</th>
                        <th className="py-2 px-3">Project Use &amp; Small-Beaker Fit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        [
                          "RH1",
                          "Optional (190052)",
                          "Hollow Cylinder/Disc Ø ~56.26 mm × 22.48 mm H (~133 mm overall length)",
                          "~20 – 40,000 mPa·s (SMC 2.0 on R)",
                          "Guard R REQUIRED",
                          "Not needed for POS pastes; only for ultra-watery <100 mPa·s washes (strictly 600 mL / 83 mm beaker).",
                          "bg-slate-50/70 text-slate-600",
                        ],
                        [
                          "RH2 (190053)",
                          "✅ Included",
                          "Disc Ø 46.93 mm × 1.6 mm (140 mm shaft · tip 26.97 mm below disc · groove @ 49.23 mm) ↔ Brookfield RV-2",
                          "100 – 80,000 mPa·s (SMC 4.0 on R · ≥100 mPa·s @ >40 rpm to avoid turbulence!)",
                          "Guard R (191718) REQUIRED on R",
                          "Use ONLY in 600 mL beaker for thin 1% ready base (<15% Tq on RH3); do NOT run <100 mPa·s above 40 rpm.",
                          "",
                        ],
                        [
                          "RH3 (190054)",
                          "✅ Included",
                          "Disc Ø 34.69 mm × 1.6 mm (140 mm shaft · tip 26.97 mm below disc · groove @ 49.23 mm) ↔ Brookfield RV-3 (SP3)",
                          "100 (@100 rpm) – 200,000 (@0.5 rpm) mPa·s · 100 rpm max 1,000 mPa·s (SMC 10.0 on R)",
                          "Guard optional (no sig. effect)",
                          "PRIMARY spindle for ALL 12 25% Ready Bases + organic POS pastes + Delta SP3 refs (10–100% Tq).",
                          "bg-emerald-50/40",
                        ],
                        [
                          "RH4 (190055)",
                          "✅ Included",
                          "Disc Ø 27.30 mm × 1.6 mm (140 mm shaft · tip 26.97 mm below disc · groove @ 49.23 mm) ↔ Brookfield RV-4 (SP4)",
                          "200 (@100 rpm) – 400,000 (@0.5 rpm) mPa·s · 100 rpm max 2,000 mPa·s (SMC 20.0 on R)",
                          "Guard optional (no sig. effect)",
                          "PRIMARY for 40% Talc Drums, AP Deep Blue (17.4–45.7% Tq), Oxides, Yellows & Delta SP4 refs; safe in 250 mL (~65 mm ID) cup!",
                          "bg-emerald-50/40",
                        ],
                        [
                          "RH5 (190056)",
                          "✅ Included",
                          "Disc Ø 21.14 mm × 1.6 mm (140 mm shaft · tip 26.97 mm below disc · groove @ 49.23 mm) ↔ Brookfield RV-5",
                          "400 (@100 rpm) – 800,000 (@0.5 rpm) mPa·s · 100 rpm max 4,000 mPa·s (SMC 40.0 on R)",
                          "Guard optional (no sig. effect)",
                          "Heavy 60% Talc concentrates, thick bottom-30% decant tests, or cold <20 °C high-body pastes.",
                          "",
                        ],
                        [
                          "RH6 (190057)",
                          "✅ Included",
                          "Mini Disc Ø 14.62 mm × 1.6 mm (140 mm shaft · tip 30.17 mm below disc · groove @ 49.23 mm) ↔ Brookfield RV-6",
                          "1,000 (@100 rpm) – 2,000,000 (@0.5 rpm) mPa·s · 100 rpm max 10,000 mPa·s (SMC 100.0 on R)",
                          "Guard optional (no sig. effect)",
                          "Very thick pastes, 8% WBS Pre-Gel (31,000→3,269 mPa·s), or 5% AEROSIL® R 805 in PEG 400 gels.",
                          "",
                        ],
                        [
                          "RH7 (190248)",
                          "✅ Included",
                          "Straight Rod Ø 3.176 mm (no disc · 140 mm shaft · groove @ 50.37 / 55.17 mm) ↔ Brookfield RV-7",
                          "4,000 (@100 rpm) – 8,000,000 (@0.5 rpm) mPa·s · 100 rpm max 40,000 mPa·s (SMC 400.0 on R)",
                          "Guard optional (do NOT calibrate w/ RH7, p. 20)",
                          "Ultra-stiff putties / AEROSIL gels only; too small surface area for thin POS colorants.",
                          "",
                        ],
                      ].map(([sp, inc, dim, rng, grd, use, cls]) => (
                        <tr key={sp} className={cls}>
                          <td className="py-1.5 px-3 font-mono font-bold text-indigo-950">{sp}</td>
                          <td className="py-1.5 px-2.5 font-semibold">{inc}</td>
                          <td className="py-1.5 px-2.5 font-mono text-[10.5px]">{dim}</td>
                          <td className="py-1.5 px-2.5 font-mono text-teal-900">{rng}</td>
                          <td className="py-1.5 px-2.5 font-semibold">{grd}</td>
                          <td className="py-1.5 px-3">{use}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div className="bg-white border border-sky-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-sky-950">
                      Brookfield AMETEK 1:1 Translation (From Your Brookfield Spindle Chart)
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Exact 1:1 Spring &amp; Span Match:</strong> Your ViscoQC 300-<strong>R</strong> spindles{" "}
                      <strong>RH2 – RH7</strong> match Brookfield <strong>RV-2 – RV-7</strong> 1-for-1 (both run{" "}
                      <code>0.5–100 rpm</code>: Delta&apos;s <strong>SP3 = RH3</strong> <code>100–200K mPa·s</code> &amp;{" "}
                      <strong>SP4 = RH4</strong> <code>200–400K mPa·s</code>).{" "}
                      <em>Watch out for LV vs HA/HB:</em> Brookfield <strong>LV (#61–64, 0.3–60 rpm)</strong> uses a ~10&times; softer spring, while{" "}
                      <strong>HA = 2&times; RV</strong> and <strong>HB / ViscoQC-H = 8&times; RV</strong>!
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-slate-900">
                      Why Your ViscoQC Export Prints <code>SRC: 0</code> &amp; <code>YMC: 0</code> (Anton Paar PDL Footnotes)
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Per Anton Paar PDL pp. 71–76: <strong>SRC = ---</strong> (<em>Shear Rate Constant — not available for relative disc measuring systems</em>) and{" "}
                      <strong>YMC = ---</strong> (<em>Yield Multiplier Constant — only for vane spindles &amp; V-Curve</em>). Also note{" "}
                      <strong>AISI 316L stainless steel</strong> spindles (<code>1.4404</code>), default <code>SCF = 1</code>, and{" "}
                      <strong>RH2 minimum <code>100 mPa·s</code> at <code>&gt; 40 rpm</code></strong> to avoid turbulent flow!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4D. Exact Audit of Your 250 mL Lab Measuring Cup (200 mL Fill @ 70 mm × RH3 & RH4) */}
            <div id="vis-part-4d" className="scroll-mt-20 border-2 border-teal-300 rounded-xl overflow-hidden bg-teal-50/20">
              <div className="px-4 py-2.5 bg-teal-950 text-white flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-xs sm:text-sm">
                  4D. Lab Cup Audit — Your 250 mL Tapered Cup (`200 mL` @ `70 mm`, `73 → 60 mm` ID) With `RH3` &amp; `RH4`
                </span>
                <div className="flex flex-wrap gap-2 text-[10px]">
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/WhatsApp Image 2026-12-20 at 14.44.32.jpeg")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    RH4 in Cup Photo <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/WhatsApp Image 2026-12-20 at 14.44.38.jpeg")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    RH3 in Cup Photo <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/WhatsApp Image 2026-12-20 at 14.44.28.jpeg")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    Ruler 70–80 mm Photo <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

              <div className="p-3.5 sm:p-4 space-y-3">
                {/* Measured Cup Geometry Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-[11px]">
                  <div className="bg-white border border-teal-200 rounded-lg px-2.5 py-2">
                    <span className="block font-sans text-[9.5px] text-slate-500">Fill Line (200 mL)</span>
                    <strong className="text-teal-950">70 mm Height</strong>
                    <span className="block font-sans text-[9.5px] text-slate-600">Bottom of upper ribs (80 mm max)</span>
                  </div>
                  <div className="bg-white border border-teal-200 rounded-lg px-2.5 py-2">
                    <span className="block font-sans text-[9.5px] text-slate-500">Tapered Cup ID</span>
                    <strong className="text-teal-950">73 mm → 60 mm</strong>
                    <span className="block font-sans text-[9.5px] text-slate-600">~65 mm ID at disc depth (bottom 15 mm step)</span>
                  </div>
                  <div className="bg-white border border-emerald-300 rounded-lg px-2.5 py-2">
                    <span className="block font-sans text-[9.5px] text-slate-500">Groove &amp; Bottom Gap</span>
                    <strong className="text-emerald-900">✅ PASS (~12–15 mm)</strong>
                    <span className="block font-sans text-[9.5px] text-slate-600">Hits groove cleanly (&ge; 10 mm min)</span>
                  </div>
                  <div className="bg-white border border-emerald-300 rounded-lg px-2.5 py-2">
                    <span className="block font-sans text-[9.5px] text-slate-500">RH4 Side Clearance</span>
                    <strong className="text-emerald-900">~18.9 mm / side ✅</strong>
                    <span className="block font-sans text-[9.5px] text-slate-600">(65 &minus; 27.30) &divide; 2 (Beats RH2 in 600 mL!)</span>
                  </div>
                  <div className="bg-white border border-amber-300 rounded-lg px-2.5 py-2">
                    <span className="block font-sans text-[9.5px] text-slate-500">RH3 Side Clearance</span>
                    <strong className="text-amber-900">~15.2 mm / side ⚠️</strong>
                    <span className="block font-sans text-[9.5px] text-slate-600">(65 &minus; 34.69) &divide; 2 (+2–8% wall bias)</span>
                  </div>
                </div>

                {/* Good vs Lacking Verdict */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div className="bg-emerald-50/60 border border-emerald-300 rounded-lg p-3 space-y-1.5">
                    <div className="font-bold text-emerald-950">✅ Where Your 250 mL Cup IS Suitable (Daily R&amp;D Pass!)</div>
                    <ul className="list-disc pl-4 text-slate-700 space-y-1 leading-relaxed">
                      <li>
                        <strong>200–210 mL Hits the Exact Groove + Clears Floor:</strong> Your photos prove that filling
                        right to the bottom edge of the top vertical ribs (<strong>70 mm, ~200–210 mL</strong>) places
                        the meniscus squarely on the <strong>RH3/RH4 shaft groove</strong> while leaving{" "}
                        <strong>~12–15 mm</strong> clear space above the floor (&gt; 10 mm manual rule!).
                      </li>
                      <li>
                        <strong>Saves 60% Raw Material (`200 mL` vs `500 mL`):</strong> Ideal for Day-1 vs. Day-7
                        comparisons, Method 1 (Before vs. After Stirring at the same groove), and WBS/Talc adjustments.
                      </li>
                      <li>
                        <strong>RH4 Fits Almost Like an Official Cup (`~18.9 mm` gap):</strong> Guard R is optional for
                        RH3/RH4 (Table 12, p. 35), and RH4 gets more side gap here than RH2 gets in a 600 mL beaker!
                      </li>
                    </ul>
                  </div>

                  <div className="bg-amber-50/60 border border-amber-300 rounded-lg p-3 space-y-1.5">
                    <div className="font-bold text-amber-950">⚠️ Where It Is Lacking (5 Rules to Prevent Errors)</div>
                    <ul className="list-disc pl-4 text-slate-700 space-y-1 leading-relaxed">
                      <li>
                        <strong>1. Slight Wall Bias (+2% to +8%):</strong> Tapered `65 mm` ID reads ~2–8% thicker than an
                        official straight `83 mm` 600 mL glass beaker (minimal on RH4; slightly noticeable on wider{" "}
                        <strong>RH3</strong>). Keep <strong>RH2 (`46.93 mm`) OUT</strong> (`9 mm` gap = invalid!) and run
                        final Customer COA specs in a <strong>600 mL glass beaker (`500 mL`)</strong>.
                      </li>
                      <li>
                        <strong>2. Never Under-Fill Below `70 mm`:</strong> Notice if you pour `100 mL` inside this
                        cup, depth drops below `40 mm` — the groove stays dry! Always use <strong>200–210 mL</strong>{" "}
                        (fill 2–3 mm past the rib bottom edge so the groove is wet cleanly).
                      </li>
                      <li>
                        <strong>3. Not Heat-Safe (`&gt; 50–60 °C`) or Solvent-Safe:</strong> Thin plastic warps in `60 °C`
                        ovens and softens in alkyd solvents — use <strong>glass beakers</strong> for heat aging &amp; Solvent MC.
                      </li>
                      <li>
                        <strong>4. Center Carefully &amp; Watch Rib Bubbles:</strong> Vertical ribs trap air bubbles and
                        a slight off-center cup tilts side clearance (`10 mm` vs `20 mm`); tap gently &amp; center dead-on.
                      </li>
                      <li>
                        <strong>5. Don&apos;t Hang Heavy Clamps on the Rim:</strong> Light plastic tips easily if Pt100
                        is clipped on — stabilize the cup base or measure temp with a hand thermometer right before/after.
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Embedded Annotated Photo + Clean Cross-Section CAD Blueprint */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch pt-1">
                  <div className="lg:col-span-7 bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col">
                    <div className="px-3.5 py-2 bg-slate-800 text-white flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold">Annotated Lab Cup Photo (Exact Measured Dimensions)</span>
                      <a
                        href={encodeURI("/PDFs/viscoqc 300/cup_200ml_annotated.png")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal-300 hover:underline font-semibold inline-flex items-center gap-1"
                      >
                        Open Full Size <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="p-2 flex-1 flex items-center justify-center bg-slate-950">
                      <img
                        src={encodeURI("/PDFs/viscoqc 300/cup_200ml_annotated.png")}
                        alt="250 mL Lab Measuring Cup with 200 mL fill line (70 mm), 80 mm height, 73 mm top ID, 60 mm bottom ring ID, and 15 mm bottom height annotated"
                        className="w-full h-auto rounded-lg object-contain"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white border border-teal-200 rounded-xl overflow-hidden flex flex-col">
                    <div className="px-3.5 py-2 bg-teal-900 text-white text-[11px] font-bold">
                      Side-View Blueprint: 200 mL Fill + RH3/RH4 Spindle Geometry
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between bg-slate-50">
                      <svg
                        viewBox="0 0 380 300"
                        className="w-full h-auto max-h-[300px]"
                        role="img"
                        aria-label="Cross-section blueprint of 250 mL cup filled to 200 mL (70 mm) with ViscoQC RH3/RH4 spindle immersed to shaft groove"
                      >
                        {/* Top ID dimension line */}
                        <line x1="95" y1="30" x2="285" y2="30" stroke="#0284c7" strokeWidth="1.5" />
                        <line x1="95" y1="24" x2="95" y2="48" stroke="#0284c7" strokeWidth="1" strokeDasharray="3,2" />
                        <line x1="285" y1="24" x2="285" y2="48" stroke="#0284c7" strokeWidth="1" strokeDasharray="3,2" />
                        <text x="190" y="22" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">
                          Top ID = 73 mm (Full H = 80 mm)
                        </text>

                        {/* Cup outer tapered outline */}
                        <polygon
                          points="95,48 285,48 262,250 118,250"
                          fill="#e0f2fe"
                          fillOpacity="0.35"
                          stroke="#334155"
                          strokeWidth="2.5"
                        />
                        {/* Liquid fill at 70 mm height (y=75..250) */}
                        <polygon points="99,75 281,75 262,250 118,250" fill="#99f6e4" fillOpacity="0.45" />
                        {/* Top rib line (10 mm band, y=48..75) */}
                        <line x1="99" y1="75" x2="281" y2="75" stroke="#059669" strokeWidth="2.5" strokeDasharray="5,3" />
                        <text x="292" y="79" fontSize="10" fontWeight="700" fill="#047857">
                          200 mL (70 mm)
                        </text>
                        <text x="292" y="91" fontSize="9" fill="#065f46">
                          = Groove Mark!
                        </text>

                        {/* Bottom 15 mm ring line (y=212..250) */}
                        <line x1="122" y1="212" x2="258" y2="212" stroke="#d97706" strokeWidth="2" strokeDasharray="4,2" />
                        <text x="268" y="216" fontSize="10" fontWeight="700" fill="#b45309">
                          60 mm ID
                        </text>
                        <text x="268" y="229" fontSize="9" fill="#92400e">
                          H = 15 mm ring
                        </text>

                        {/* Left height dimensions */}
                        <line x1="42" y1="48" x2="42" y2="250" stroke="#0f172a" strokeWidth="1.5" />
                        <line x1="36" y1="48" x2="95" y2="48" stroke="#0f172a" strokeWidth="1" strokeDasharray="2,2" />
                        <line x1="36" y1="250" x2="118" y2="250" stroke="#0f172a" strokeWidth="1" strokeDasharray="2,2" />
                        <text x="22" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a" transform="rotate(-90 22 152)">
                          80 mm Full
                        </text>

                        <line x1="72" y1="75" x2="72" y2="250" stroke="#059669" strokeWidth="1.5" />
                        <line x1="66" y1="75" x2="99" y2="75" stroke="#059669" strokeWidth="1" strokeDasharray="2,2" />
                        <text x="60" y="166" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857" transform="rotate(-90 60 166)">
                          70 mm Fill
                        </text>

                        {/* Centered ViscoQC Spindle (RH4/RH3) */}
                        <rect x="184" y="18" width="12" height="22" rx="2" fill="#475569" />
                        <rect x="188" y="40" width="4" height="175" fill="#64748b" />
                        {/* Groove notch on shaft right at y=75 */}
                        <line x1="186" y1="75" x2="194" y2="75" stroke="#dc2626" strokeWidth="3" />
                        {/* Disc at mid-cup (y=152) */}
                        <rect x="152" y="150" width="76" height="5" rx="2" fill="#334155" />
                        {/* Side clearance arrows at disc level */}
                        <line x1="108" y1="152" x2="150" y2="152" stroke="#0284c7" strokeWidth="1.5" />
                        <line x1="230" y1="152" x2="272" y2="152" stroke="#0284c7" strokeWidth="1.5" />
                        <text x="190" y="141" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">
                          ~65 mm Cup ID → RH4: ~18.9 mm · RH3: ~15.2 mm/side
                        </text>
                        {/* Bottom clearance arrow */}
                        <line x1="190" y1="217" x2="190" y2="249" stroke="#059669" strokeWidth="1.5" strokeDasharray="2,2" />
                        <text x="190" y="268" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
                          Bottom Pin Gap: ~12–15 mm (&ge; 10 mm Rule ✅)
                        </text>
                        <text x="190" y="285" textAnchor="middle" fontSize="9" fill="#475569">
                          Target Fill: 205–210 mL (2–3 mm past rib bottom edge)
                        </text>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

        </section>

        {/* ==================== PART 5: ASIAN PAINTS + DELTA BANK & INTERACTIVE QC JUDGE ==================== */}
        <section id="vis-part-5" className="scroll-mt-20 bg-white border-2 border-emerald-300 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => togglePart("part5")}
            aria-expanded={openParts.includes("part5")}
            className="w-full px-5 py-3 bg-emerald-950 hover:bg-emerald-900 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <FlaskConical className="w-4 h-4 text-emerald-300 shrink-0" />
              Part 5 — Interactive Lab Bench Judge (5A), AP Deep Blue + Delta Data Bank (5B) &amp; Diagnostic Detective (5C: Settlement, Surfactant, Humectant)
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-emerald-200 hidden sm:inline">
                Interactive Pass/Fail + Graphs + 50–60 °C Oven SOP
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {openParts.includes("part5") ? (
                  <>Close <ChevronUp className="w-3.5 h-3.5" /></>
                ) : (
                  <>Open <ChevronDown className="w-3.5 h-3.5" /></>
                )}
              </span>
            </div>
          </button>

          {openParts.includes("part5") && (
          <div className="p-4 sm:p-5 space-y-5 bg-slate-50/40">
          {/* Interactive Live Viscosity Guardrails & Trim Calculator */}
          <div id="vis-part-5a" className="scroll-mt-20">
            <LiveViscosityGuardrailsPanel
              modeType="standalone"
              title="Part 5A — Live Viscosity Guardrails, Power-Law n & Trim Calculator"
            />
          </div>

          {/* 5B: Full Asian Paints vs Lab + Delta Data Bank */}
          <div id="vis-part-5b" className="scroll-mt-20 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Beaker className="w-4 h-4 text-indigo-300" />
                Part 5B — Complete Lab &amp; Industry Data Bank (Asian Paints Deep Blue, Your Scans, Delta &amp; Bentone WBS)
              </div>
              <div className="flex flex-wrap gap-2 text-[10px]">
                <a
                  href={encodeURI("/PDFs/viscosity results/asian_paints_deep_blue_25.5C.jpg")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-indigo-700 hover:bg-indigo-600 px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1"
                >
                  Asian Paints Scan <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href={encodeURI("/PDFs/delta/Colorants Universal.pptx.pdf")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-700 hover:bg-slate-600 px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1"
                >
                  Delta PPTX PDF <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <a
                  href={encodeURI("/PDFs/Raw Materials/BENTONE_WBS.pdf")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-700 hover:bg-slate-600 px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1"
                >
                  Bentone WBS PDF <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* 10-speed Asian Paints vs Your Lab Table */}
                <div className="lg:col-span-6 border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-3.5 py-2 bg-indigo-50 border-b border-indigo-200 font-bold text-indigo-950">
                    Asian Paints Deep Blue (&quot;63 ap Deep Blue&quot; @ 25.5 °C) vs. Your 40% Talc Scans (RH4)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px]">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                          <th className="py-1.5 px-2.5">Speed</th>
                          <th className="py-1.5 px-2 text-right text-indigo-950">AP Deep Blue (25.5 °C)</th>
                          <th className="py-1.5 px-2 text-right">AP Tq%</th>
                          <th className="py-1.5 px-2 text-right text-emerald-900">Your 40% 2 µm (30 °C)</th>
                          <th className="py-1.5 px-2.5 text-right text-teal-900">Your 40% 5 µm (30 °C)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {[
                          ["10.0 rpm", "3,480", "17.4%", "4,560", "3,640"],
                          ["20.0 rpm", "2,230", "22.3%", "2,780", "2,280"],
                          ["30.0 rpm", "1,726", "25.9%", "2,106", "1,753"],
                          ["40.0 rpm", "1,490", "29.8%", "1,765", "1,465"],
                          ["50.0 rpm", "1,316", "32.9%", "1,544", "1,284"],
                          ["60 rpm", "1,194", "35.8%", "1,397", "1,160"],
                          ["70 rpm", "1,100", "38.5%", "1,283", "1,068"],
                          ["80 rpm", "1,025", "41.0%", "1,200", "997.1"],
                          ["90 rpm", "964.6", "43.4%", "1,131", "933.5"],
                          ["100 rpm", "913.6", "45.7%", "1,074", "891.6"],
                          ["Ratio 10÷100", "3.81 : 1", "—", "4.25 : 1", "4.08 : 1"],
                        ].map(([s, ap, tq, v2, v5]) => (
                          <tr key={s} className="hover:bg-slate-50">
                            <td className="py-1 px-2.5 font-sans font-semibold text-slate-900">{s}</td>
                            <td className="py-1 px-2 text-right font-bold text-indigo-950">{ap}</td>
                            <td className="py-1 px-2 text-right text-slate-600">{tq}</td>
                            <td className="py-1 px-2 text-right text-emerald-900 font-semibold">{v2}</td>
                            <td className="py-1 px-2.5 text-right text-teal-800">{v5}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Delta Universal + Storage Build + Glycol-Free */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-[11px] text-amber-950 leading-relaxed">
                    <strong>Bentone WBS Storage Build Proof (+11.6% to +22.7%):</strong> Delta Slide 4 (Yellow Oxide + 1%
                    WBS) jumped <strong>1,320 → 1,620 mPa·s (+22.7%)</strong> on storage; Slide 6 (Carbon Black + 0.2%
                    WBS) jumped <strong>1,075 → 1,200 mPa·s (+11.6%)</strong>. <em>Bentone_WBS.pdf (p. 2)</em> recommends{" "}
                    <strong>8% pre-gel</strong> (5–10% range, 10 min high speed) to deliver low/mid-shear thixotropy
                    while keeping high-shear pumpability effortless.
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 font-bold text-slate-900">
                      Delta Brookfield Data Bank (31.8 °C Universal &amp; 30.6 °C Glycol-Free)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px]">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                            <th className="py-1.5 px-2.5">Pigment / System</th>
                            <th className="py-1.5 px-2">Spindle · Speed</th>
                            <th className="py-1.5 px-2 text-right">Initial (mPa·s)</th>
                            <th className="py-1.5 px-2.5 text-right">Aged / Storage</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono">
                          <tr>
                            <td className="py-1 px-2.5 font-sans">Yellow Oxide 48% (1% WBS · DS 5225)</td>
                            <td className="py-1 px-2 font-sans">SP4 · 60 rpm</td>
                            <td className="py-1 px-2 text-right font-bold">1,320</td>
                            <td className="py-1 px-2.5 text-right text-amber-800 font-bold">1,620 (+22.7%)</td>
                          </tr>
                          <tr>
                            <td className="py-1 px-2.5 font-sans">PG 7 Green 32% (0.2% HEC · DS 5225)</td>
                            <td className="py-1 px-2 font-sans">SP3 · 30 rpm</td>
                            <td className="py-1 px-2 text-right font-bold">1,864</td>
                            <td className="py-1 px-2.5 text-right text-slate-400">—</td>
                          </tr>
                          <tr>
                            <td className="py-1 px-2.5 font-sans">Printex 300 20% (0.2% WBS · DS 5225)</td>
                            <td className="py-1 px-2 font-sans">SP3 · 30 rpm</td>
                            <td className="py-1 px-2 text-right font-bold">1,075</td>
                            <td className="py-1 px-2.5 text-right text-amber-800 font-bold">1,200 (+11.6%)</td>
                          </tr>
                          <tr className="bg-slate-50/70">
                            <td className="py-1 px-2.5 font-sans">Slide 8 Glycol-Free Organics (0% WBS/Talc)</td>
                            <td className="py-1 px-2 font-sans">SP2 · 30 rpm</td>
                            <td className="py-1 px-2 text-right">49 – 683</td>
                            <td className="py-1 px-2.5 text-right">30 – 572 (60 °C)</td>
                          </tr>
                          <tr className="bg-slate-50/70">
                            <td className="py-1 px-2.5 font-sans">Slide 8 Glycol-Free Oxides/TiO₂ (0.15% HEC)</td>
                            <td className="py-1 px-2 font-sans">SP2 · 30 rpm</td>
                            <td className="py-1 px-2 text-right">570 – 1,620</td>
                            <td className="py-1 px-2.5 text-right">601 – 2,068 (60 °C)</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5C: ViscoQC 300 Single-Machine Diagnostic Detective */}
          <div id="vis-part-5c" className="scroll-mt-20 bg-white border-2 border-sky-300 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-sky-950 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Activity className="w-4 h-4 text-sky-300" />
                Part 5C — ViscoQC 300 Diagnostic Detective: Hard Settlement, Humectant Dosage, Water Separation &amp; Surfactant Loading
              </div>
              <span className="text-[11px] font-mono text-sky-200">
                Using ONE Instrument (Anton Paar ViscoQC 300 · 10 → 100 rpm)
              </span>
            </div>

            <div className="p-4 sm:p-5 space-y-4 text-xs">
              {/* CRITICAL SPINDLE GROOVE & IMMERSION RULE */}
              <div className="border-2 border-indigo-300 bg-indigo-50/40 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-indigo-950 text-sm">
                    ⚠️ Read First: Exact Anton Paar RH Spindle Immersion Rule (Using Your Groove Mark Safely!)
                  </span>
                  <div className="flex flex-wrap gap-2 text-[10px]">
                    <a
                      href={encodeURI("/PDFs/viscoqc 300/WhatsApp Image 2026-12-20 at 13.39.03.jpeg")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-indigo-700 hover:bg-indigo-600 text-white font-bold px-2.5 py-1 rounded inline-flex items-center gap-1"
                    >
                      Your RH4/RH3 Groove Photo <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                    <a
                      href={encodeURI("/PDFs/viscoqc 300/WhatsApp Image 2026-12-20 at 13.37.31.jpeg")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-2.5 py-1 rounded inline-flex items-center gap-1"
                    >
                      Your RH2–RH7 Kit Box <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                  <div className="bg-white border border-emerald-300 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-emerald-950">✅ Exact Groove = Calibration Line (NOT &ldquo;Minimum&rdquo;)</div>
                    <p className="text-slate-700 leading-relaxed">
                      That machined ring/notch on your <strong>RH3 / RH4</strong> shaft (where your pen points!) is the{" "}
                      <strong>exact liquid level</strong> where Anton Paar calibrated the spindle. Keep the paint surface{" "}
                      <strong>right on that groove</strong> AND keep at least <strong>10 mm (1 cm) gap</strong> between the
                      bottom pin tip and the beaker floor!
                    </p>
                  </div>
                  <div className="bg-white border border-amber-300 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-amber-950">❌ Dipping LESS Than the Groove</div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>NEVER dip shallower than the groove:</strong> Less submerged disc/shaft drag + surface air
                      vortex makes readings read <strong>-10% to -40% artificially TOO LOW</strong>. Always bring the
                      liquid up to the groove (transfer a smaller volume into a narrower beaker if needed)!
                    </p>
                  </div>
                  <div className="bg-white border border-rose-300 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-rose-950">❌ Dipping TOO DEEP / Entirely Inside Paint</div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>YES, dipping past the groove causes 2 serious problems:</strong> (1) Submerged extra shaft
                      &amp; thick upper collar read <strong>+5% to +20% artificially HIGH</strong>; (2) NEVER let paint touch
                      the top <strong>magnetic Toolmaster™ coupling</strong> or strike a hard cake — dried paste jams
                      spindle auto-ID &amp; stresses the spring bearing!
                    </p>
                  </div>
                </div>
              </div>

              {/* 3 Groove-Safe Ways to Test Different Layers */}
              <div className="border border-sky-300 bg-sky-50/55 rounded-xl p-3.5 space-y-2">
                <div className="font-bold text-sky-950 text-xs">
                  How to Measure Settling, Bleeding &amp; Separation at Different Depths While Keeping the Spindle on the EXACT Groove Every Time
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
                  <div className="bg-white border border-sky-200 rounded-lg p-2.5 space-y-1">
                    <div className="font-bold text-teal-950">Method 1: Before-Stir vs. After-Stir (Same Jar, Same Groove!)</div>
                    <p className="text-slate-700 leading-relaxed">
                      Store your test batch in a straight <strong>500 ml jar</strong> filled so the top surface meets the{" "}
                      <strong>exact groove</strong> (`≥ 1 cm` above floor). Run `10 rpm` <strong>before stirring</strong>{" "}
                      (measures the Top zone automatically!), probe the bottom with a <strong>steel spatula</strong>,
                      stir 30 s, and re-run `10 rpm` at the <strong>exact same groove</strong>!
                    </p>
                  </div>
                  <div className="bg-white border border-sky-200 rounded-lg p-2.5 space-y-1">
                    <div className="font-bold text-indigo-950">Method 2: Syringe / Pipette Layer Transfer</div>
                    <p className="text-slate-700 leading-relaxed">
                      Use a wide <strong>50–100 ml syringe or pipette</strong> to gently draw off the{" "}
                      <strong>Top layer</strong> (clear water / oily surfactant bleed), <strong>Middle</strong>, or{" "}
                      <strong>Bottom paste</strong> into a smaller tall glass beaker (150–250 ml) filled cleanly right
                      to the <strong>exact groove</strong> (`RH4/RH5` needs minimal wall clearance).
                    </p>
                  </div>
                  <div className="bg-white border border-sky-200 rounded-lg p-2.5 space-y-1">
                    <div className="font-bold text-amber-950">Method 3: Decant Top 70% → Scan Bottom 30%</div>
                    <p className="text-slate-700 leading-relaxed">
                      Carefully pour off the top `70%` into a cup (inspecting for water or glycol/surfactant bleeding!),
                      then test the remaining bottom `30%` in a narrower beaker filled to the{" "}
                      <strong>exact groove</strong> (`≥ 1 cm` above floor) to measure true Bottom `mPa·s`!
                    </p>
                  </div>
                </div>
              </div>

              {/* 4 Main Diagnostic Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* 1. Hard Settlement vs Soft Sedimentation */}
                <div id="vis-part-5c-settlement" className="scroll-mt-20 lg:col-span-2 border-2 border-rose-300 bg-rose-50/25 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-rose-950 text-sm">
                      1. Hard Settlement vs. Soft Sedimentation Detective (7-Day / 50–60 °C Jar)
                    </span>
                    <span className="text-[10px] font-bold bg-rose-700 text-white px-2 py-0.5 rounded">
                      Visual Jar Cutaway + ViscoQC Curve + Groove-Safe SOP
                    </span>
                  </div>
                  <SettlementGuidePanel />
                </div>

                {/* 2. Water Separation, Surfactant Bleeding & Syneresis */}
                <div className="border border-sky-200 bg-sky-50/30 rounded-xl p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sky-950 text-sm">
                      2. Water Separation, Surfactant Bleeding &amp; Syneresis
                    </span>
                    <span className="text-[10px] font-bold bg-sky-700 text-white px-2 py-0.5 rounded">
                      Method 1 or Method 2 (Exact Groove)
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                    <div>
                      <strong>How to run without breaking the groove rule:</strong> Inspect the undisturbed jar surface by
                      eye first (<strong>clear watery pool = Water Syneresis</strong>;{" "}
                      <strong>hazy/amber oily film = Surfactant / PPG 725 Bleeding</strong>), then use{" "}
                      <strong>Method 1</strong> (Exact Groove unstirred vs. 30 s stirred) or <strong>Method 2</strong>{" "}
                      (pipette top layer into a small cup filled to the exact groove):
                    </div>
                    <div className="bg-white border border-sky-200 rounded-lg p-2.5 space-y-1">
                      <div>
                        <strong>Clue A — Sharp Unstirred Top Drop:</strong> Separated clear water or free surfactant around
                        the top disc makes <strong>Unstirred `10 rpm` drop -30% to -80%</strong> (reading ~`10–300 mPa·s`
                        / `&lt; 10–15%` Tq on a pipetted top sample) — then jumps back up after `30 s` stirring!
                      </div>
                      <div>
                        <strong>Clue B — Wall-Slip Torque Drift (`30 s` hold):</strong> At constant `10 rpm` for `30 s`,
                        Torque slowly drops or chatters as thin syneresis liquid lubricates the steel disc.
                      </div>
                    </div>
                    <div className="text-[10.5px] text-sky-950 bg-white border border-sky-200 rounded px-2.5 py-1.5">
                      <strong>Exact Fix:</strong> For <strong>water syneresis</strong> → add{" "}
                      <strong>+0.15–0.20% Bentone WBS Pre-Gel</strong> (or cut excess free water). For{" "}
                      <strong>amber oily/surfactant bleeding</strong> → trim excess PPG 725/free surfactant (`≤ 13%` DS)
                      and keep `PEG : PPG` balanced (`7:3` to `3:7`).
                    </div>
                  </div>
                </div>

                {/* 3. Viscosity Drop-Downs (Aging & Post-Tint Paint Crash) */}
                <div className="border border-amber-200 bg-amber-50/30 rounded-xl p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-amber-950 text-sm">
                      3. Viscosity Drop-Downs (In-Can Breakdown &amp; Paint Tint Crash)
                    </span>
                    <span className="text-[10px] font-bold bg-amber-700 text-white px-2 py-0.5 rounded">
                      Day-1 vs Aged / Untinted vs Tinted
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                    <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                      <strong>A. Over-Time Colorant Collapse (7–14 d @ 50–60 °C):</strong> Equilibrate Day-1 &amp; heat-aged
                      jars to the <strong>exact same temperature (e.g. 25 °C)</strong> and scan `10 → 100 rpm`. Healthy WBS
                      holds within <strong>&plusmn;10–15%</strong> (often `+11–22%` early). A{" "}
                      <strong>&gt; -20% drop across all speeds</strong> proves HEC bacterial/heat cleavage (check Biocide!)
                      or collapsed clay gel.
                    </div>
                    <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                      <strong>B. Post-Tint Paint Viscosity Drop (Sherwin-Williams Rule):</strong> Scan your{" "}
                      <strong>untinted base paint</strong> (`10 → 100 rpm` @ `25 °C`) → stir in max colorant dose (
                      <strong>8–10 oz/gal &approx; 6–8 wt%</strong>) → re-scan at same temp. If paint drops{" "}
                      <strong>&gt; 15–20% (&gt; 10 KU crash)</strong>, colorant carries too much free surfactant (&gt; 13%) or water/glycol (&gt; 28%)!
                    </div>
                  </div>
                </div>

                {/* 4. Surfactant Loading Finder (Under vs Sweet Spot vs Over) */}
                <div id="vis-part-5c-surfactant" className="scroll-mt-20 lg:col-span-2 border-2 border-emerald-300 bg-emerald-50/35 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-emerald-950 text-sm">
                      4. Surfactant Loading Finder (DELTA-S 5225 Titration: Under-Dosed vs. Sweet Spot vs. Over-Dosed)
                    </span>
                    <span className="text-[10px] font-bold bg-emerald-700 text-white px-2 py-0.5 rounded">
                      Checkmark (✓) Titration Curve + 4-Step Lab SOP + Table
                    </span>
                  </div>
                  <SurfactantTitrationPanel showValsparLink />
                </div>

                {/* 5. Humectant Dosage Finder (Under-Dosed vs Sweet Spot vs Over-Dosed) */}
                <div id="vis-part-5c-humectant" className="scroll-mt-20 lg:col-span-2 border-2 border-indigo-300 bg-indigo-50/30 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-indigo-950 text-sm">
                      5. Humectant Dosage Finder (PEG 400 + PPG 725: Under-Dosed vs. Sweet Spot vs. Over-Dosed)
                    </span>
                    <span className="text-[10px] font-bold bg-indigo-700 text-white px-2 py-0.5 rounded">
                      Goldilocks U-Curve + ViscoQC 300 + Open-Cup SOP
                    </span>
                  </div>
                  <HumectantGuidePanel showAkzoLink />
                </div>
              </div>

              {/* 5 Bonus Things ViscoQC 300 Tells You */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2 bg-slate-900 text-white font-bold text-xs">
                  5 Bonus R&amp;D Clues Your Single ViscoQC 300 Also Unlocks in Minutes
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                        <th className="py-1.5 px-3">Extra Test on ViscoQC 300</th>
                        <th className="py-1.5 px-2.5">Exact How-To</th>
                        <th className="py-1.5 px-3">What the Screen Pattern Reveals</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-1.5 px-3 font-bold text-slate-900">A. Hysteresis Loop (Recovery Speed)</td>
                        <td className="py-1.5 px-2.5 text-slate-700">
                          Scan <strong>10 → 100 rpm</strong>, then immediately scan back down <strong>100 → 10 rpm</strong>.
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          If return `10 rpm` is <strong>10–30% lower</strong> then rebuilds &gt; 90% within `5 min` → ideal
                          ketchup recovery (zero nozzle drip!). If return `10 rpm` is <strong>HIGHER than up-curve</strong> → shear-induced clumping / air trap!
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-bold text-slate-900">B. Micro-Air / Foam Entrapment</td>
                        <td className="py-1.5 px-2.5 text-slate-700">
                          Scan before vs. after <strong>defoamer / vacuum / 24 h stand</strong> at `50 rpm`.
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          Micro-bubbles inflate apparent viscosity by `5–15%` and make Torque bounce. Clean drop + steady
                          reading proves air is gone before `0.015 ml` `A3-Max` shots!
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-bold text-slate-900">C. Coarse Grit / Bad Dispersion Alert</td>
                        <td className="py-1.5 px-2.5 text-slate-700">
                          Watch live <strong>% Torque</strong> readout stability during `10–20 rpm` slow turn.
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          Well-dispersed `2 µm` Talc (`Hegman ≥ 7`) holds silky steady (`±0.1–0.2%`). Saw-tooth `±1–3%`
                          flickers warn of remaining clumps or coarse grit before Hegman draw!
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-bold text-slate-900">D. Winter Pump Stall Forecast</td>
                        <td className="py-1.5 px-2.5 text-slate-700">
                          Chill sample jar in `15–18 °C` bath (2 h) and run `10 → 100 rpm`.
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          If chilled `100 rpm` stays <strong>≤ ~1,500–2,000 mPa·s</strong> (pairing with `≤ 120 KU`), your{" "}
                          <strong>SANTINT A3-Max P1.1</strong> piston will pump cleanly all winter without cavitation.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 font-bold text-slate-900">E. Incoming Talc Lot Drift (`2 µm` vs `5 µm`)</td>
                        <td className="py-1.5 px-2.5 text-slate-700">
                          Compare new Talc batch (`40% + 1.6% WBS`) against `83 MCB 7.0` (`4,560 → 1,074`).
                        </td>
                        <td className="py-1.5 px-3 text-slate-700">
                          As proven by `5 µm 2050 N` (`3,640 → 891.6`), a sudden <strong>-20% viscosity drop</strong> at
                          the exact same `WBS%` catches an off-spec coarser Talc delivery immediately!
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div className="bg-white border border-sky-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-sky-950">
                      Brookfield AMETEK 1:1 Translation (From Your Brookfield Spindle Chart)
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      <strong>Exact 1:1 Spring &amp; Span Match:</strong> Your ViscoQC 300-<strong>R</strong> spindles{" "}
                      <strong>RH2 – RH7</strong> match Brookfield <strong>RV-2 – RV-7</strong> 1-for-1 (both run{" "}
                      <code>0.5–100 rpm</code>: Delta&apos;s <strong>SP3 = RH3</strong> <code>100–200K mPa·s</code> &amp;{" "}
                      <strong>SP4 = RH4</strong> <code>200–400K mPa·s</code>).{" "}
                      <em>Watch out for LV vs HA/HB:</em> Brookfield <strong>LV (#61–64, 0.3–60 rpm)</strong> uses a ~10&times; softer spring, while{" "}
                      <strong>HA = 2&times; RV</strong> and <strong>HB / ViscoQC-H = 8&times; RV</strong>!
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                    <div className="font-bold text-slate-900">
                      Why Your ViscoQC Export Prints <code>SRC: 0</code> &amp; <code>YMC: 0</code> (Anton Paar PDL Footnotes)
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      Per Anton Paar PDL pp. 71–76: <strong>SRC = ---</strong> (<em>Shear Rate Constant — not available for relative disc measuring systems</em>) and{" "}
                      <strong>YMC = ---</strong> (<em>Yield Multiplier Constant — only for vane spindles &amp; V-Curve</em>). Also note{" "}
                      <strong>AISI 316L stainless steel</strong> spindles (<code>1.4404</code>), default <code>SCF = 1</code>, and{" "}
                      <strong>RH2 minimum <code>100 mPa·s</code> at <code>&gt; 40 rpm</code></strong> to avoid turbulent flow!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
          )}
        </section>

        {/* ==================== PART 6: MASTER VERDICT, HANDLING RULES & FINAL TARGET SHEET ==================== */}
        <section id="vis-part-6" className="scroll-mt-20 bg-white border-2 border-teal-300 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => togglePart("part6")}
            aria-expanded={openParts.includes("part6")}
            className="w-full px-5 py-3 bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 hover:brightness-110 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer transition"
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
              Part 6 — Master Rheology Verdict: All Observations, 8 Handling Rules &amp; Stage-by-Stage Target Sheet
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-teal-300 hidden sm:inline">
                6 Key Findings · 8 Golden Rules · Final Target Matrix
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {openParts.includes("part6") ? (
                  <>Close <ChevronUp className="w-3.5 h-3.5" /></>
                ) : (
                  <>Open <ChevronDown className="w-3.5 h-3.5" /></>
                )}
              </span>
            </div>
          </button>

          {openParts.includes("part6") && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* 6A: 6 Big Observations */}
            <div id="vis-part-6a" className="scroll-mt-20 space-y-2.5">
              <div className="font-bold text-slate-900 text-sm">
                6A. Six Key Observations Proven Across Every Patent, Datasheet &amp; Lab Experiment
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-[11px]">
                <div className="border border-slate-200 bg-slate-50/70 rounded-xl p-3.5 space-y-1">
                  <div className="font-bold text-teal-950">1. Ketchup Shape (`3.0–5.0 : 1`), Not Flat Liquid</div>
                  <p className="text-slate-700 leading-relaxed">
                    <strong>AkzoNobel (`EP2716721A1`)</strong> proves every POS colorant needs 3 thicknesses at once:
                    thick overnight at rest (<strong>650–4,000 mPa·s @ 10 rpm</strong>), medium at mid-shear (
                    <strong>60–80 KU</strong>), and thin under piston pressure (<strong>20–400 mPa·s @ 10,000 s⁻¹</strong>).
                    Both your <strong>40% 2 µm (`4.25:1`)</strong> and <strong>Asian Paints Deep Blue (`3.81:1`)</strong> match this curve.
                  </p>
                </div>

                <div className="border border-slate-200 bg-slate-50/70 rounded-xl p-3.5 space-y-1">
                  <div className="font-bold text-indigo-950">2. Every Commercial Brand Hits the Exact Same Band</div>
                  <p className="text-slate-700 leading-relaxed">
                    <strong>Soujanya (16 colors)</strong> locks at <strong>75 ± 15 KU (60–90 KU)</strong>;{" "}
                    <strong>Delta Universal (Slides 4–6)</strong> runs <strong>1,075–1,864 mPa·s @ 30–60 rpm</strong>;{" "}
                    <strong>Asian Paints Deep Blue</strong> reads <strong>1,726 → 1,194 → 913.6 mPa·s (30→60→100 rpm)</strong>.
                    Commercial universal colorants all converge on the exact same ViscoQC curve!
                  </p>
                </div>

                <div className="border border-slate-200 bg-slate-50/70 rounded-xl p-3.5 space-y-1">
                  <div className="font-bold text-amber-950">3. Why Glycol-Free / Zero-Clay Pastes Fail in Dispensers</div>
                  <p className="text-slate-700 leading-relaxed">
                    Delta Slide 8 glycol-free mixes (`0% WBS`, `0% Talc`) read <strong>49–683 mPa·s</strong> — fine for
                    closed drums, fatal in POS nozzles. <strong>Akzo ¶0050</strong> proves any batch below 51% pigment
                    needs <strong>≥ 2 wt% Clay + Extender</strong> to stop nozzle dripping and settling.
                  </p>
                </div>

                <div className="border border-slate-200 bg-slate-50/70 rounded-xl p-3.5 space-y-1">
                  <div className="font-bold text-emerald-950">4. Intermediate Drum Is Deliberately ~2× Thicker</div>
                  <p className="text-slate-700 leading-relaxed">
                    <strong>Colanyl® MS 531</strong> runs <strong>1,000–2,000 mPa·s</strong> so mineral filler never
                    settles in stock drums. Your <strong>40% Talc 2 µm (`1,765 → 1,074 mPa·s` @ 40–100 rpm)</strong>{" "}
                    sits 100% inside Colanyl&apos;s sweet spot — then blending `20–32.5%` Base + Pidifine + Water drops cleanly into `60–90 KU`.
                  </p>
                </div>

                <div className="border border-slate-200 bg-slate-50/70 rounded-xl p-3.5 space-y-1">
                  <div className="font-bold text-sky-950">5. `2 µm` Talc Boosts Body +20–25% &amp; Protects `A3-Max`</div>
                  <p className="text-slate-700 leading-relaxed">
                    With the exact same <strong>1.6% WBS</strong>, switching <strong>5 µm → 2 µm Talc</strong> lifted 10
                    rpm rest hold by <strong>+25.3% (`4,560 vs 3,640`)</strong> and 100 rpm flow by{" "}
                    <strong>+20.5% (`1,074 vs 891.6`)</strong> — critical for <strong>SANTINT A3-Max `0.015 ml`</strong> valves.
                  </p>
                </div>

                <div className="border border-slate-200 bg-slate-50/70 rounded-xl p-3.5 space-y-1">
                  <div className="font-bold text-rose-950">6. Hardware Limits Lock `60 KU` Floor &amp; `120 KU` Ceiling</div>
                  <p className="text-slate-700 leading-relaxed">
                    Below <strong>20 °C</strong>, piston pumps (<strong>SANTINT P1.1 A3-Max</strong> / <strong>COROB T-Series</strong>)
                    cavitate above <strong>120 KU</strong> (`AkzoNobel EP2716721A1` MSV Preferred cap `≤ 120 KU`; LSV rest cap `≤ 6,000 mPa·s`). Keeping room
                    batches at <strong>70–85 KU</strong> preserves both your winter margin and your <strong>50 °C ≥ 60 KU</strong> anti-drip floor.
                  </p>
                </div>
              </div>
            </div>

            {/* 6B: 8 Golden Handling Rules */}
            <div id="vis-part-6b" className="scroll-mt-20 border border-amber-200 rounded-xl p-4 bg-amber-50/35 space-y-2.5">
              <div className="font-bold text-amber-950 text-sm">
                6B. Eight Golden Rules While Testing &amp; Adjusting Viscosity in Your Lab
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px] text-slate-800">
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <strong>1. Wait 24 Hours Before Locking KU:</strong> Delta Slides 4 &amp; 6 proved Bentone WBS climbs{" "}
                  <strong>+11.6% to +22.7%</strong> overnight. Freshly mixed batches always read thinner today than tomorrow!
                </div>
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <strong>2. Pre-Gel WBS (`8%` in DM Water) to Fix Low Body:</strong> If `24 h` reads &lt; 65 KU (10 rpm &lt; 1,000 mPa·s),
                  stir in <strong>+0.10–0.15% Bentone WBS Pre-Gel</strong> — never dump extra Talc (dries nozzle tips).
                </div>
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <strong>3. Keep HEC ≤ 0.2% (`0%` for Universal):</strong> Akzo warns excess cellulosic thickener spikes
                  HSV, slows piston refills, and triggers post-tint viscosity shock (`&lt; 10 KU` SW limit).
                </div>
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <strong>4. Never Thin With Excess Glycols/Surfactant:</strong> Never cross <strong>≤ 13% surfactant</strong>{" "}
                  or <strong>≤ 23.5–28% combined plasticizers</strong> just to lower KU — trim WBS or Talc instead.
                </div>
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <strong>5. Match ViscoQC Spindle to `15–85%` Torque:</strong> <strong>RH3</strong> for all `25%` bases +
                  light/medium organics; <strong>RH4</strong> for `40%` drums, Yellows, Blacks, and Oxides (`P 701/721`).
                </div>
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <strong>6. Enter Actual Batch SG in SANTINT A3-Max:</strong> ViscoQC `mPa·s` is exact at SG 1.0, but{" "}
                  <strong>A3-Max P1.1</strong> meters by volume — enter true SG (`1.13–2.1`) for spot-on shades.
                </div>
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <strong>7. Run a Chilled `&lt; 20 °C` Check on Oxides (`P 701/721`):</strong> `P 701` SDS starts at 100–110 KU;
                  chill a sample jar (`15–18 °C`, 2 h) to confirm Stormer stays <strong>≤ 120 KU</strong> (`100 rpm &lt; 1,500–2,000`).
                </div>
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <strong>8. De-Aerate Before `0.015 ml` Shots:</strong> Keep <strong>0.5–1.0% defoamer</strong> + 24 h stand
                  or brief vacuum; trapped micro-bubbles compress inside `P1.1` pistons and ruin `1/2000Y` accuracy.
                </div>
              </div>
            </div>

            {/* 6C: Complete Stage-by-Stage Target Sheet */}
            <div id="vis-part-6c" className="scroll-mt-20 border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-900 text-white font-bold text-xs sm:text-sm">
                6C. Final Stage-by-Stage Target Sheet (Original Units + Anton Paar ViscoQC 300)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1020px] text-[11px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3">Stage / Product Class</th>
                      <th className="py-2 px-2.5">Room Stormer (`25–30 °C`)</th>
                      <th className="py-2 px-2.5 text-emerald-950">ViscoQC 10 rpm (Rest)</th>
                      <th className="py-2 px-2.5 text-indigo-950">ViscoQC 30–50 rpm (Mid)</th>
                      <th className="py-2 px-2.5 text-teal-950">ViscoQC 100 rpm (Pump)</th>
                      <th className="py-2 px-2.5">Ratio &amp; Temp Caps</th>
                      <th className="py-2 px-3">Authoritative Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="bg-emerald-50/40">
                      <td className="py-2 px-3 font-bold text-emerald-950">
                        1. Bulk `40% Talc 2 µm` Stock Drum (Intermediate)
                      </td>
                      <td className="py-2 px-2.5 font-mono">~95–105 KU</td>
                      <td className="py-2 px-2.5 font-mono font-bold text-emerald-900">
                        ~3,500–5,500 mPa·s <span className="block text-[10px]">(Measured: 4,560 · RH4)</span>
                      </td>
                      <td className="py-2 px-2.5 font-mono">1,544–2,106 mPa·s (RH4)</td>
                      <td className="py-2 px-2.5 font-mono font-bold text-teal-900">
                        1,000–1,400 mPa·s <span className="block text-[10px]">(Measured: 1,074 · RH4)</span>
                      </td>
                      <td className="py-2 px-2.5 font-mono">3.5–5.0:1 (Meas. 4.25:1)</td>
                      <td className="py-2 px-3 text-slate-700">Colanyl MS 531 (1–2 Pa·s) + 83 MCB 7.0 scan</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-bold text-sky-950">
                        2. `25%` Ready Base &amp; Organic POS (`P 705/748/751/765/731/791`)
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-emerald-800">70–85 KU (Spec 60–90)</td>
                      <td className="py-2 px-2.5 font-mono font-bold text-emerald-900">
                        1,200–2,800 mPa·s <span className="block text-[10px] font-normal">(Ideal 650–3,500 · RH3)</span>
                      </td>
                      <td className="py-2 px-2.5 font-mono">500–1,200 mPa·s (RH3)</td>
                      <td className="py-2 px-2.5 font-mono font-bold text-teal-900">
                        350–750 mPa·s <span className="block text-[10px] font-normal">(HSV 20–100 @ 10k s⁻¹)</span>
                      </td>
                      <td className="py-2 px-2.5 font-mono">
                        3.0–5.0:1 · &lt;20°C ≤90 (max 120) · 50°C ≥60 KU
                      </td>
                      <td className="py-2 px-3 text-slate-700">Akzo EP2716721A1, Soujanya (75±15 KU), AP Blue</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-bold text-slate-900">
                        3. Medium Yellows &amp; Black POS (`P 709/755/783/768`)
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-emerald-800">70–85 KU (Spec 60–90)</td>
                      <td className="py-2 px-2.5 font-mono font-bold text-emerald-900">1,800–3,500 mPa·s (Full POS) · 1,200–2,500 (25% Base)</td>
                      <td className="py-2 px-2.5 font-mono">1,000–1,850 (AP 1,726 · Delta cup ref 1,075–1,864)</td>
                      <td className="py-2 px-2.5 font-mono font-bold text-teal-900">500–950 mPa·s (AP 913.6 · Light 350–750)</td>
                      <td className="py-2 px-2.5 font-mono">3.0–5.0:1 · Cold ≤120 KU · Hot ≥60 KU</td>
                      <td className="py-2 px-3 text-slate-700">Akzo EP2716721A1 LSV/MSV/HSV, AP Blue, Delta Mid-Range Ref</td>
                    </tr>
                    <tr className="bg-amber-50/35">
                      <td className="py-2 px-3 font-bold text-amber-950">
                        4. Heavy Iron Oxides POS (`P 721 PR101`, `P 701 PY42`)
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-amber-900">75–88 KU (Max 90 @ 25°C)</td>
                      <td className="py-2 px-2.5 font-mono font-bold text-amber-900">
                        2,000–4,500 mPa·s <span className="block text-[10px] font-normal">(Akzo LSV Pref ≤ 6,000 · RH4)</span>
                      </td>
                      <td className="py-2 px-2.5 font-mono">1,000–1,850 mPa·s (RH4)</td>
                      <td className="py-2 px-2.5 font-mono font-bold text-teal-900">
                        500–950 mPa·s <span className="block text-[10px] font-normal">(HSV 500–700 @ 10k s⁻¹)</span>
                      </td>
                      <td className="py-2 px-2.5 font-mono">3.0–5.0:1 · Strict &lt;20°C ≤120 KU</td>
                      <td className="py-2 px-3 text-slate-700">Akzo HSV Branch B, Delta Slide 4 (Mid Ref), P 701 SDS</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-bold text-slate-900">
                        5. Solvent Alkyd + PEG 400 (`AEROSIL R 805` / `Bentone 27`)
                      </td>
                      <td className="py-2 px-2.5 font-mono">Millbase / gel dependent</td>
                      <td className="py-2 px-2.5 font-mono">
                        ~2,000–6,000 <span className="block text-[10px]">(5% R805 in PEG = ~60,000 · RH6/7)</span>
                      </td>
                      <td className="py-2 px-2.5 font-mono">RH5–RH7 spindle range</td>
                      <td className="py-2 px-2.5 font-mono">&lt; 2,000–6,000 mPa·s (Akzo EP2716721A1 cap)</td>
                      <td className="py-2 px-2.5 font-mono">Check 3.8L SS canisters for solvents</td>
                      <td className="py-2 px-3 text-slate-700">AEROSIL R 805 / Sipernat p. 4, Akzo EP2716721A1</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          )}

        </section>
      </main>
    </div>
  );
}
