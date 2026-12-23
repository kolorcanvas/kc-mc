"use client";

import Link from "next/link";
import {
  AVOID_LIST,
  COMMERCIAL_BENCHMARKS,
  GOLDEN_RULES,
  RAW_MATERIAL_COAS,
  VISCOSITY_TARGETS,
} from "@/lib/colorantsData";
import { getPdfUrl } from "@/lib/pdfLinksAndSubBases";
import { AlertTriangle, Ban, Beaker, ExternalLink, Gauge, Scale, ShieldAlert } from "lucide-react";

export default function RulebookTab() {
  return (
    <div className="space-y-6">
      {/* Golden Ratios */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-teal-300 shrink-0" />
            <h2 className="font-semibold text-sm tracking-wide">
              1. The Golden Ratios (100% Weight Format — What Happens Too Low vs. Too High)
            </h2>
          </div>
          <span className="sm:hidden text-[10px] text-teal-300 font-medium">Swipe table ↔</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                <th className="py-2.5 px-4 font-semibold">Rule / Weight Formula</th>
                <th className="py-2.5 px-3 font-semibold">Hard Limit (wt% / wt ratio)</th>
                <th className="py-2.5 px-3 font-semibold">Ideal / Sweet Spot (wt% / wt ratio)</th>
                <th className="py-2.5 px-3 font-semibold text-amber-800">If Too Low</th>
                <th className="py-2.5 px-3 font-semibold text-red-800">If Too High</th>
                <th className="py-2.5 px-3 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {GOLDEN_RULES.map((r) => (
                <tr key={r.rule} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    {r.numerator && r.denominator ? (
                      <div className="inline-flex flex-col items-center text-center leading-tight">
                        <span className="px-1.5 pb-0.5 text-slate-900">{r.numerator}</span>
                        <span className="w-full border-t border-slate-400 my-0.5" />
                        <span className="px-1.5 pt-0.5 text-teal-800">{r.denominator}</span>
                      </div>
                    ) : (
                      <div>
                        <div>{r.rule}</div>
                        {r.linkHref && (
                          <Link
                            href={r.linkHref}
                            className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md transition"
                          >
                            {r.linkLabel || "Open Guide →"}
                          </Link>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-800 whitespace-pre-line">{r.limit}</td>
                  <td className="py-2.5 px-3 text-teal-800 font-medium whitespace-pre-line">{r.ideal}</td>
                  <td className="py-2.5 px-3 text-amber-900 bg-amber-50/40">{r.ifTooLow}</td>
                  <td className="py-2.5 px-3 text-red-900 bg-red-50/40">{r.ifTooHigh}</td>
                  <td className="py-2.5 px-3 text-slate-500">{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Viscosity & Rheology Targets */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-slate-800 text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-teal-300" />
            <h2 className="font-semibold text-sm">
              2. Viscosity &amp; Rheology Targets (Shear-Thinning Flow)
            </h2>
          </div>
          <span className="text-[11px] font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
            POS Dispenser Limit: ≤ 120 KU (&lt; 20 °C) · Target 60–90 KU · ViscoQC 100 rpm ~350–950 mPa·s
          </span>
        </div>

        {/* Tint Machine Dispenser Capability vs Temperature Box */}
        <div className="p-3 sm:p-4 bg-sky-50/70 border-b border-sky-200 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white border border-sky-200 rounded-lg p-3">
            <div className="font-bold text-slate-900">1. POS Machine Pump Capability</div>
            <div className="font-mono text-sm font-bold text-red-700 mt-0.5">Hard Cap: ≤ 120 KU</div>
            <div className="text-[10.5px] font-mono font-semibold text-indigo-800">
              ViscoQC 300 Cold Cap: ≤ ~2,000–2,600 mPa·s (@ 200 rpm) · ≤ ~1,500–2,000 (100 rpm)
            </div>
            <p className="text-[11px] text-slate-600 mt-1">
              Standard POS dispenser pumps cannot reliably pump above <strong>120 KU</strong>. Even in winter (&lt; 10–20 °C), viscosity must stay below <strong>120 KU</strong>.
            </p>
          </div>
          <div className="bg-white border border-sky-200 rounded-lg p-3">
            <div className="font-bold text-slate-900">2. Cold Weather (&lt; 10–20 °C) Rule</div>
            <div className="font-mono text-sm font-bold text-teal-800 mt-0.5">Target ≤ 90 KU (Soujanya: 75 ± 15)</div>
            <div className="text-[10.5px] font-mono font-semibold text-indigo-800">
              ViscoQC @ 25–30 °C (RH3/RH4): ~1,200–3,500 (10 rpm) → ~350–950 mPa·s (100 rpm)
            </div>
            <p className="text-[11px] text-slate-600 mt-1">
              Viscosity rises as temperature drops. Keeping your batch at <strong>75 ± 15 KU (≤ 90 KU)</strong> ensures it stays <strong>≤ 90–120 KU</strong> even below <strong>10–20 °C</strong>.
            </p>
          </div>
          <div className="bg-white border border-sky-200 rounded-lg p-3">
            <div className="font-bold text-slate-900">3. Hot Weather (45–50 °C) Rule</div>
            <div className="font-mono text-sm font-bold text-amber-800 mt-0.5">Floor ≥ 60 KU (Never &lt; 60 KU)</div>
            <div className="text-[10.5px] font-mono font-semibold text-indigo-800">
              ViscoQC 300 Floor: ≥ ~140–190 mPa·s (@ 200 rpm) · 10 rpm Rest ≥ 500–650 mPa·s
            </div>
            <p className="text-[11px] text-slate-600 mt-1">
              Viscosity thins in hot weather. Even at <strong>45–50 °C</strong>, viscosity must stay <strong>≥ 60 KU</strong> so colorant doesn&apos;t drip from open nozzles or settle.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                <th className="py-2 px-4 font-semibold">Measurement</th>
                <th className="py-2 px-3 font-semibold">Target Range</th>
                <th className="py-2 px-3 font-semibold text-amber-800">If Too Low</th>
                <th className="py-2 px-3 font-semibold text-red-800">If Too High</th>
                <th className="py-2 px-3 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {VISCOSITY_TARGETS.map((v) => (
                <tr key={v.test}>
                  <td className="py-2 px-4 font-semibold text-slate-900">{v.test}</td>
                  <td className="py-2 px-3 font-mono text-teal-800 font-medium">{v.range}</td>
                  <td className="py-2 px-3 text-slate-700">{v.low}</td>
                  <td className="py-2 px-3 text-slate-700">{v.high}</td>
                  <td className="py-2 px-3 text-[11px] text-slate-500">{v.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-2.5">
            Commercial POS Industry Benchmarks (Viscosity, Hegman Grind, pH &amp; 60% Talc Extender)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {COMMERCIAL_BENCHMARKS.map((b) => {
              const url = getPdfUrl(b.docRef, b.company);
              return (
                <div
                  key={b.company}
                  className="bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900">{b.company}</div>
                      <span className="inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                        {b.badge}
                      </span>
                    </div>
                    {url && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded shrink-0"
                      >
                        Open PDF <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                  <div className="font-mono text-[11px] font-bold text-teal-900 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                    {b.specHighlight}
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{b.details}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DO NOT USE List */}
      <section className="bg-red-50/70 border border-red-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Ban className="w-5 h-5 text-red-700" />
          <h2 className="font-bold text-red-900 text-sm">
            3. DO NOT USE / Strictly Avoid in POS Machine Colorants
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {AVOID_LIST.map((a) => (
            <div
              key={a.item}
              className="bg-white border border-red-200 rounded-lg px-3.5 py-2.5 flex gap-2.5 items-start"
            >
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-red-900">{a.item}</div>
                <div className="text-xs text-slate-700 mt-0.5">{a.reason}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Surfactant Examples Cheat Sheet */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-slate-900 text-white flex items-center gap-2">
          <Beaker className="w-4 h-4 text-teal-300" />
          <h2 className="font-semibold text-sm">
            3B. Surfactant Cheat Sheet — Commercial Examples (Avoid vs. Safe)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                <th className="py-2 px-4 w-[22%]">Surfactant Class</th>
                <th className="py-2 px-3 w-[12%]">Status</th>
                <th className="py-2 px-3 w-[36%]">Famous Commercial Examples</th>
                <th className="py-2 px-3 w-[30%]">Role / Why</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 align-top">
              <tr className="bg-red-50/40">
                <td className="py-2 px-4 font-bold text-red-900">NPEs / APEs<br /><span className="font-normal text-[10px]">(Nonyl / Alkyl Phenol Ethoxylates)</span></td>
                <td className="py-2 px-3"><span className="bg-red-100 text-red-800 font-bold text-[10px] px-2 py-0.5 rounded-full">AVOID</span></td>
                <td className="py-2 px-3 font-medium">IGEPAL® CO-530 / CO-630, Tergitol™ NP-9 / NP-10, Triton™ X-100 / X-405 (OPE), Berol® 09</td>
                <td className="py-2 px-3 text-slate-700">Aquatic toxicity / banned in low-VOC &amp; eco-label paints.</td>
              </tr>
              <tr className="bg-red-50/40">
                <td className="py-2 px-4 font-bold text-red-900">APGs<br /><span className="font-normal text-[10px]">(Alkyl Polyglycosides)</span></td>
                <td className="py-2 px-3"><span className="bg-red-100 text-red-800 font-bold text-[10px] px-2 py-0.5 rounded-full">AVOID</span></td>
                <td className="py-2 px-3 font-medium">Glucopon® 215 UP / 425 N / 600, Triton™ CG-110 / BG-10, Dymsol® types</td>
                <td className="py-2 px-3 text-slate-700">Akzo Nobel warns: poor stability, viscous, strong yellow color hurts whites/pastels.</td>
              </tr>
              <tr className="bg-red-50/40">
                <td className="py-2 px-4 font-bold text-red-900">Cationic Surfactants<br /><span className="font-normal text-[10px]">(Positively charged / Quats)</span></td>
                <td className="py-2 px-3"><span className="bg-red-100 text-red-800 font-bold text-[10px] px-2 py-0.5 rounded-full">AVOID</span></td>
                <td className="py-2 px-3 font-medium">CTAB (Cetrimonium bromide), Benzalkonium chloride (BAC), Arquad® / Ethoquad® quats</td>
                <td className="py-2 px-3 text-slate-700">Clashes with anionic/non-ionic base paints → instant flocculation &amp; gelling.</td>
              </tr>
              <tr className="bg-emerald-50/30">
                <td className="py-2 px-4 font-bold text-emerald-900">Anionic Surfactants &amp; Dispersants<br /><span className="font-normal text-[10px]">(Negatively charged)</span></td>
                <td className="py-2 px-3"><span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded-full">USE</span></td>
                <td className="py-2 px-3 font-medium">DELTA-S® 5225 (at pH 8–8.5), Dispersogen® LFH / LFS, Rhodafac® RS-710, Disperbyk®-102 / 190, Aerosol® OT / TR-70S, Tamol™ 731, SMA® 1440 H, DELTA-DC® 4073</td>
                <td className="py-2 px-3 text-slate-700">Fast pigment wetting during grinding &amp; charge stabilization.</td>
              </tr>
              <tr className="bg-emerald-50/30">
                <td className="py-2 px-4 font-bold text-emerald-900">Non-Ionic Surfactants<br /><span className="font-normal text-[10px]">(Uncharged / APE-free)</span></td>
                <td className="py-2 px-3"><span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded-full">USE</span></td>
                <td className="py-2 px-3 font-medium">Bermodol® SPS 2525 / 2532 / 2543, Tergitol™ 15-S-7 / 15-S-9 / TMN-100X, Lutensol® XP-50 / TO-8, Pluronic® 17R4 / L-35, Rhodasurf® BC-630, Soprophor® TS-10, Tween® 80</td>
                <td className="py-2 px-3 text-slate-700">Long-term dispersion stability &amp; universal water/solvent paint compatibility.</td>
              </tr>
              <tr className="bg-teal-50/30">
                <td className="py-2 px-4 font-bold text-teal-900">Zwitterionic / Phospholipid<br /><span className="font-normal text-[10px]">(Dual-charge natural)</span></td>
                <td className="py-2 px-3"><span className="bg-teal-100 text-teal-800 font-bold text-[10px] px-2 py-0.5 rounded-full">CO-SURF</span></td>
                <td className="py-2 px-3 font-medium">Yelkin® TS, Soya Lecithin (water-dispersible or dry)</td>
                <td className="py-2 px-3 text-slate-700">Used by Akzo, Valspar &amp; Lorama to boost solventborne alkyd compatibility.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Raw Material COAs */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Beaker className="w-4 h-4 text-teal-700" />
          <h2 className="font-bold text-slate-900 text-sm">
            4. Your Raw Material Specs (COAs & Technical Data Sheets)
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RAW_MATERIAL_COAS.map((mat) => {
            const pdfUrl = getPdfUrl(mat.supplier, mat.name);
            return (
            <div
              key={mat.name}
              className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900">{mat.name}</div>
                  <div className="text-[11px] text-slate-500">{mat.supplier}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {pdfUrl && (
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:text-teal-900 bg-white border border-teal-200 px-2 py-0.5 rounded-md"
                      title="Open COA / TDS PDF in new tab"
                    >
                      Open PDF <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      mat.badge === "PREFERRED"
                        ? "bg-emerald-100 text-emerald-800"
                        : mat.badge === "CAUTION"
                        ? "bg-amber-100 text-amber-800"
                        : mat.badge === "GRINDING MEDIA"
                        ? "bg-indigo-100 text-indigo-800"
                        : "bg-teal-100 text-teal-800"
                    }`}
                  >
                    {mat.badge}
                  </span>
                </div>
              </div>
              <dl className="divide-y divide-slate-100 text-xs">
                {mat.specs.map(([k, v]) => (
                  <div key={k} className="px-4 py-1.5 flex justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">{k}</dt>
                    <dd className="text-slate-900 font-medium text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            );
          })}
        </div>
      </section>

      {/* Patent Conflicts Resolved */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-teal-900 text-white flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-teal-200" />
          <h2 className="font-semibold text-sm">
            5. Conflicting Patent Advice (Resolved So You Don&apos;t Get Confused)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                <th className="py-2 px-4 font-semibold">Topic</th>
                <th className="py-2 px-3 font-semibold">Older Source</th>
                <th className="py-2 px-3 font-semibold">Newer Patents</th>
                <th className="py-2 px-3 font-semibold">What You Should Do</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2 px-4 font-semibold">Alkyl Polyglycosides (APG)</td>
                <td className="py-2 px-3">Glidden 1994 recommends APG</td>
                <td className="py-2 px-3">Akzo Nobel: AVOID (poor stability, viscous, yellow tint)</td>
                <td className="py-2 px-3 font-medium text-teal-800">Stick with DELTA-S 5225; skip APG</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold">Cellulosic Thickener (HEC)</td>
                <td className="py-2 px-3">Delta sheets use 0.2% Natrosol 250 HBR</td>
                <td className="py-2 px-3">Akzo Nobel warns organic thickeners clash in alkyd paints</td>
                <td className="py-2 px-3 font-medium text-teal-800">Use Bentone WBS first; HEC ≤ 0.2% only if needed</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold">Pure PEG 400 vs. Blends</td>
                <td className="py-2 px-3">Glidden uses PEG 200/300/400 alone</td>
                <td className="py-2 px-3">Akzo adds PPG 725 (no stalactites); Lorama adds Glycerol+Urea (-15 °C)</td>
                <td className="py-2 px-3 font-medium text-teal-800">Blend PEG 400 with PPG 725 or Glycerol</td>
              </tr>
              <tr>
                <td className="py-2 px-4 font-semibold">Talc Particle Size</td>
                <td className="py-2 px-3">2050 N called &quot;5 micron&quot; (D50 = 6.2 µm)</td>
                <td className="py-2 px-3">Glidden: ≤ 5 µm; 2050 N D97 is 22.1 µm!</td>
                <td className="py-2 px-3 font-medium text-teal-800">Use MICRON TALC 2 MICRON (D97 = 9.63 µm)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
