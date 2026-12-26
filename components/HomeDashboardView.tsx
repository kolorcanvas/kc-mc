"use client";

import Link from "next/link";
import AppNavbar from "./AppNavbar";
import { DifficultyCategory, PIGMENTS } from "@/lib/colorantsData";
import {
  Activity,
  ArrowRight,
  Beaker,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Droplets,
  Flame,
  FlaskConical,
  FolderOpen,
  Gauge,
  IndianRupee,
  Layers,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react";

const CATEGORY_CARDS: {
  cat: DifficultyCategory;
  title: string;
  subtitle: string;
  badge: string;
}[] = [
  {
    cat: "EASY",
    title: "A. Easy — High-Density Oxides",
    subtitle: "PR101, PY42 · 48–63 wt% load · Low dispersant demand",
    badge: "bg-emerald-100 text-emerald-900 border-emerald-200",
  },
  {
    cat: "MEDIUM",
    title: "B. Medium — Azo & DPP Organics",
    subtitle: "PY74, PY154, PY83, PR254 · ~20 wt% + 10–12% Talc",
    badge: "bg-amber-100 text-amber-900 border-amber-200",
  },
  {
    cat: "HARD",
    title: "C. Hard — High-Surface-Area & Plug-Prone",
    subtitle: "PR112, PR122, PB15:3, PG7, PV23, PBk7 · 10–12 wt% + 12% Talc",
    badge: "bg-rose-100 text-rose-900 border-rose-200",
  },
  {
    cat: "EXTRA",
    title: "D. Extra Palette (From Reference Docs)",
    subtitle: "PW6, PR166, PR48:2, PBr7, PY74+PY65",
    badge: "bg-sky-100 text-sky-900 border-sky-200",
  },
];

export default function HomeDashboardView() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="home"
        subtitle="Zero / Ultra-Low VOC · Water-Based POS Colorants · 100% Weight-Only Formulator"
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 sm:py-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 text-[11px] font-bold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Kolor Canvas Pvt. Ltd. · Water-Based POS Tinting System
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Zero VOC Machine Colorants{" "}
                <span className="block text-teal-300 font-bold text-xl sm:text-3xl mt-1">
                  Weight-Only Formulation Studio &amp; Patent Rulebook
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                Built around <strong className="text-white">DELTA-S® 5225</strong>,{" "}
                <strong className="text-white">Micron Talc 2 µm</strong>,{" "}
                <strong className="text-white">Bentone® WBS</strong>, and{" "}
                <strong className="text-white">PEG 400 + PPG 725</strong> — combining 5 core POS
                patents (Akzo Nobel, Valspar, Lorama, Glidden), Delta TDS lab formulas, and real
                competitor benchmarks into one daily bench workspace.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-lg transition"
                >
                  <FlaskConical className="w-4 h-4" />
                  Open Formulator Studio
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/two-base"
                  className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-teal-200 border border-teal-500/40 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition"
                >
                  <Layers className="w-4 h-4" />
                  Own Two-Base System
                </Link>
                <Link
                  href="/studio?tab=rulebook"
                  className="inline-flex items-center justify-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition"
                >
                  <BookOpen className="w-4 h-4" />
                  Golden Rulebook &amp; COAs
                </Link>
              </div>
            </div>

            {/* Right: Hard Bench Targets Dashboard Card */}
            <div className="lg:col-span-5 bg-slate-900/80 backdrop-blur border border-slate-700/80 rounded-2xl p-5 shadow-2xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-300 uppercase tracking-wide">
                  <Gauge className="w-4 h-4" />
                  Non-Negotiable Bench Targets
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Zero EG / DEG · APEO-Free
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] text-slate-400 font-semibold">POS Machine Viscosity</div>
                  <div className="text-base font-mono font-bold text-teal-300 mt-0.5">60–90 KU</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    ViscoQC 10→100 rpm: ~1,200–3,500 → ~350–950 mPa·s · Cold &lt;20 °C: ≤120 KU · Hot 50 °C: ≥60 KU
                  </div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] text-slate-400 font-semibold">Grind &amp; Finished pH</div>
                  <div className="text-base font-mono font-bold text-teal-300 mt-0.5">
                    Hegman ≥ 6
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Ideal 6–7 µm · pH 8.4–8.9
                  </div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] text-slate-400 font-semibold">DELTA-S 5225 + NaOH</div>
                  <div className="text-base font-mono font-bold text-amber-300 mt-0.5">
                    ≤ 13 wt% cap
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Neutralize 1.5 g 25% NaOH / 10 g DS
                  </div>
                </div>
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] text-slate-400 font-semibold">Talc 2 µm / PEG 400</div>
                  <div className="text-base font-mono font-bold text-sky-300 mt-0.5">
                    &lt; 4.9 : 1 wt
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Ideal 1.0–3.7 : 1 · Stops nozzle plugs
                  </div>
                </div>
              </div>

              <div className="bg-teal-950/60 border border-teal-800/70 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-[11px] text-teal-100">
                <span>
                  Combined <strong>Humectant + DELTA-S</strong>: <strong>13–23.5 wt%</strong> (max 28%)
                </span>
                <Link
                  href="/studio?tab=rulebook"
                  className="text-teal-300 hover:text-white font-semibold underline shrink-0 ml-2"
                >
                  All 12 Rules →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-7 space-y-8">
        {/* 1. 17-PIGMENT QUICK-LAUNCH PALETTE */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                1. Click Any Pigment to Formulate in Studio ({PIGMENTS.length} Colorants)
              </h2>
              <p className="text-xs text-slate-600">
                Organized by dispersion difficulty — opens the exact weight recipe, 6-step mixing
                order, and live caution checks for that pigment.
              </p>
            </div>
            <Link
              href="/studio"
              className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
            >
              Open Full Calculator <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CATEGORY_CARDS.map((group) => {
              const items = PIGMENTS.filter((p) => p.category === group.cat);
              return (
                <div
                  key={group.cat}
                  className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${group.badge}`}>
                      {group.title}
                    </span>
                    <span className="text-[11px] text-slate-500">{group.subtitle}</span>
                  </div>
                  <div className="p-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {items.map((p) => (
                      <Link
                        key={p.id}
                        href={`/studio?pigment=${encodeURIComponent(p.id)}`}
                        className="group border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 rounded-lg p-2.5 flex items-start gap-2.5 transition"
                      >
                        <span
                          className="w-7 h-7 rounded-md border border-black/15 shrink-0 shadow-inner mt-0.5"
                          style={{ backgroundColor: p.swatchHex }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 group-hover:text-teal-900 truncate">
                            {p.code}
                          </div>
                          <div className="text-[11px] text-slate-600 truncate">{p.name}</div>
                          <div className="text-[10px] font-mono text-teal-800 mt-0.5">
                            Pig {p.recommended.pigment}% · Talc {p.recommended.talc}%
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. WHY ZERO-VOC FORMULATIONS WORK THIS WAY (3 CORE PILLARS) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Beaker className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Why Pigment Loading Drops in Zero-VOC
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Legacy EG/DEG colorants used glycols as both wetting solvents and humectants. Replacing
              them with <strong>PEG 400 + PPG 725</strong> removes VOCs — so organic pigment loading
              is tuned to <strong>10–20 wt%</strong> and balanced with{" "}
              <strong>10–12 wt% Talc 2 µm</strong> to stay 60–90 KU.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Nozzle Anti-Plugging vs. Film Hardness
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Too much talc (<strong>Talc / PEG 400 &gt; 4.9 wt</strong>) wicks water and clogs open
              POS tips overnight; too much humectant + dispersant (<strong>&gt; 28 wt%</strong>)
              softens dried paint films. Staying inside <strong>Solids / Liquids 1.0–2.1 wt</strong>{" "}
              solves both.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2">
            <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Fast Production via Own Two-Base System
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Grind one master drum of <strong>20% Talc 2 µm + 2.5% Bentone WBS Extender Base</strong>{" "}
              and filler-free <strong>Strong Bases</strong> — or make a{" "}
              <strong>60 wt% Talc Paste</strong> (ColourFal 900-000 EXT style) to dial tint strength
              &amp; KU viscosity cleanly.
            </p>
            <Link
              href="/two-base"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 pt-1"
            >
              Open Two-Base Calculator <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* 3. WORKSPACE MODULES DIRECTORY */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            2. Everything Inside Your Formulation Workbench
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                href: "/studio",
                title: "Formulator Studio & Reference Cards",
                desc: "Live 11-check caution engine, cost/kg helper, 6-step DELTA-S mixing order, batch sheet printing, and 1-click Load into Studio from Delta, Akzo, Lorama & Valspar.",
                icon: FlaskConical,
                tone: "border-teal-200 hover:border-teal-500",
                iconBg: "bg-teal-600 text-white",
              },
              {
                href: "/viscosity-guide",
                title: "Viscosity & Pumpability Master Guide",
                desc: "Complete AkzoNobel LSV/MSV/HSV sweet spots, Glidden 300 s⁻¹ nozzle physics, Colanyl MS 531, COROB pump limits, 10–50 °C KU/mPa·s tables, Asian Paints & Delta data + QC Judge.",
                icon: Activity,
                tone: "border-indigo-200 hover:border-indigo-500",
                iconBg: "bg-indigo-600 text-white",
              },
              {
                href: "/two-base",
                title: "Own Two-Base System & Extenders",
                desc: "Master Extender Base template, live Strong+Extender let-down calculator, Akzo PPG vs. No-PPG comparisons, Valspar Talc Paste, and ColourFal 900-000 EXT.",
                icon: Layers,
                tone: "border-emerald-200 hover:border-emerald-500",
                iconBg: "bg-emerald-600 text-white",
              },
              {
                href: "/studio?tab=rulebook",
                title: "Golden Rulebook, Viscosity & COAs",
                desc: "12 weight-only Golden Ratios, 10–50 °C POS dispenser viscosity window (60–90 KU / ≤120 KU), Hegman 6 & pH 8.4–8.9 benchmarks, DO NOT USE list, and raw material COAs.",
                icon: BookOpen,
                tone: "border-slate-200 hover:border-teal-500",
                iconBg: "bg-slate-800 text-white",
              },
              {
                href: "/studio?tab=qc",
                title: "Lab QC Checklist & Batch Trial Log",
                desc: "18 h Open Syringe, 24 h Sand Trail, ASTM Blocking, and Leneta 2% Rub-Out checklists plus browser-saved trial log with JSON backup/restore.",
                icon: ClipboardCheck,
                tone: "border-slate-200 hover:border-teal-500",
                iconBg: "bg-indigo-600 text-white",
              },
              {
                href: "/lab-guide",
                title: "Troubleshooting, Mid-Batch Fix & Wetters",
                desc: "Symptom-to-fix bench solver, extra DELTA-S + 25% NaOH mid-batch corrector, newbie glossary, and optional VOC/APEO-free India non-ionic surfactant buyer guide.",
                icon: Wrench,
                tone: "border-amber-200 hover:border-amber-500",
                iconBg: "bg-amber-600 text-white",
              },
              {
                href: "/pdfs",
                title: "Patent Book & PDF Source Library (65)",
                desc: "All Delta TDS docs, 5 POS patents with Why Read & exact page numbers, raw material COAs, competitor brochures, thickeners & solvent MC PDFs.",
                icon: FolderOpen,
                tone: "border-sky-200 hover:border-sky-500",
                iconBg: "bg-sky-600 text-white",
              },
              {
                href: "/solvent-mc",
                title: "Solvent MC & Alkyd Reference Guide",
                desc: "Bentone 27, Aerosil 200 (alkyds), Aerosil R 805 (PEG 400), Soya Lecithin bridge, and Formulations 1, 2, 4, 5 & ADD-6245 tables.",
                icon: Flame,
                tone: "border-orange-200 hover:border-orange-500",
                iconBg: "bg-orange-600 text-white",
              },
              {
                href: "/pricing",
                title: "Raw Material & Pidifine Paste Pricing (₹/kg)",
                desc: "Editable MongoDB price register with Rangsangam invoices (P722, P783, P791, P748), DELTA-S 5225, BYK, Elementis FX 7600W/6050/FN265/FX600, Bentone WBS & all 13 pastes.",
                icon: IndianRupee,
                tone: "border-emerald-300 hover:border-emerald-500",
                iconBg: "bg-emerald-700 text-white",
              },
              {
                href: "/surfactants",
                title: "Surfactants, Wetting & Dispersing Agents",
                desc: "Surfactants 101 chemistry, OA/BET/DBP dosing rules, Universal vs. Waterborne vs. Alkyd matrices & all Delta, ADD-6245, BYK, Elementis & Evonik recipes.",
                icon: Droplets,
                tone: "border-teal-200 hover:border-teal-500",
                iconBg: "bg-teal-700 text-white",
              },
              {
                href: "/thickeners",
                title: "Thickeners Guide (Water vs. Solvent)",
                desc: "Split comparison of Water-Based (0% HEC, Bentone WBS, Attagel 50, Optigel SH, Laponite) vs. Solvent-Based (AEROSIL 200 / R 805, Bentone 27).",
                icon: Beaker,
                tone: "border-sky-200 hover:border-sky-500",
                iconBg: "bg-sky-700 text-white",
              },
              {
                href: "/defoamers",
                title: "Defoamers Guide (Water vs. Solvent)",
                desc: "All Indian (Harmony DF 5196 / 5796 / 51181) & Imported (TEGO® 810 & 16, BYK-022 / 017 / 024, FoamStar®, DAPRO®) options, quotes & Stage A/B rules.",
                icon: Droplets,
                tone: "border-indigo-200 hover:border-indigo-500",
                iconBg: "bg-indigo-700 text-white",
              },
              {
                href: "/viscoqc-300",
                title: "ViscoQC 300, Spindles & Krebs (KU) Hub",
                desc: "Official RH1–RH7 specs, live torque calculator, Brookfield RV/LV equivalence, Krebs Stormer (ASTM D562), ISO 2884 cone-plate & 200 mL cup audit.",
                icon: Gauge,
                tone: "border-emerald-200 hover:border-emerald-500",
                iconBg: "bg-emerald-700 text-white",
              },
              {
                href: "/viscoqc-database",
                title: "ViscoQC 300 Bulk Capture & MongoDB Archive",
                desc: "Unlimited-duration COM6 listener & batch importer that incrementally saves ViscoQC memory dumps to MongoDB for 1-click pulls everywhere.",
                icon: Database,
                tone: "border-indigo-200 hover:border-indigo-500",
                iconBg: "bg-indigo-700 text-white",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className={`bg-white border ${card.tone} rounded-xl p-4 shadow-sm transition flex items-start gap-3.5 group`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0 shadow-xs`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-slate-900 group-hover:text-teal-800 flex items-center gap-1">
                      {card.title}
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Quick Footer Verification Strip */}
        <footer className="bg-slate-900 text-slate-300 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
            <span>
              Standard raw materials: <strong>DELTA-S® 5225</strong> ·{" "}
              <strong>25% NaOH (1.5:10)</strong> · <strong>Micron Talc 2 µm</strong> ·{" "}
              <strong>Bentone® WBS</strong> · <strong>PEG 400 + PPG 725</strong>
            </span>
          </div>
          <Link
            href="/non-ionic-agents"
            className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-white font-semibold"
          >
            <Droplets className="w-3.5 h-3.5" />
            Optional Non-Ionic Wetters (India Guide) →
          </Link>
        </footer>
      </main>
    </div>
  );
}
