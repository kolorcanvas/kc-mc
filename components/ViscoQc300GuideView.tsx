"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AppNavbar from "./AppNavbar";
import { SPINDLE_SMC_TABLE } from "@/lib/viscoQcSerialParser";
import {
  BROOKFIELD_EQUIVALENCE_TABLE,
  BROOKFIELD_LV_WARNING_ROWS,
  KREBS_STORMER_ROWS,
  OTHER_VISCOMETERS_COMPARISON,
  VISCOQC_SPINDLE_PROFILES,
} from "@/lib/viscoQcGuideData";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ExternalLink,
  Gauge,
  Info,
  Layers,
  Usb,
} from "lucide-react";

type ViscoTabFilter = "ALL" | "SPINDLES" | "BROOKFIELD" | "KREBS" | "OTHER" | "SETUP";

export default function ViscoQc300GuideView() {
  const [sectionFilter, setSectionFilter] = useState<ViscoTabFilter>("ALL");

  // Interactive Spindle + Torque + Est. KU Calculator state
  const [calcRpm, setCalcRpm] = useState<number>(100);
  const [calcMpas, setCalcMpas] = useState<number>(1074);
  const [calcSg, setCalcSg] = useState<number>(1.38);

  const spindleChecks = useMemo(() => {
    const safeRpm = Math.max(0.5, calcRpm || 1);
    const safeMpas = Math.max(1, calcMpas || 1);
    return SPINDLE_SMC_TABLE.map((sp) => {
      const tqPct = Number(((safeMpas * safeRpm) / (100 * sp.smc)).toFixed(1));
      const rh2Turb = sp.spindle === "RH2" && safeRpm > 40 && safeMpas < 100;
      const status: "OPTIMAL" | "VALID" | "LOW" | "OVER" | "TURB" = rh2Turb
        ? "TURB"
        : tqPct > 100
        ? "OVER"
        : tqPct >= 15 && tqPct <= 85
        ? "OPTIMAL"
        : tqPct >= 10 && tqPct <= 100
        ? "VALID"
        : "LOW";
      return {
        ...sp,
        tqPct,
        status,
        maxAtCurrentRpm: Math.round((100 * sp.smc * 100) / safeRpm),
        min10AtCurrentRpm: Math.round((10 * sp.smc * 100) / safeRpm),
      };
    });
  }, [calcRpm, calcMpas]);

  const kinViscCalc = useMemo(() => {
    if (!calcSg || calcSg <= 0) return null;
    return Number((calcMpas / calcSg).toFixed(1));
  }, [calcMpas, calcSg]);

  const approxKuFrom30Rpm = useMemo(() => {
    const safe = Math.max(60, calcMpas || 60);
    return Math.min(141, Math.max(40, Math.round(38 + 41 * Math.log10(safe / 140))));
  }, [calcMpas]);

  const show = (id: Exclude<ViscoTabFilter, "ALL">) =>
    sectionFilter === "ALL" || sectionFilter === id;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="viscoqc-300"
        subtitle="Anton Paar ViscoQC 300-R · Spindles RH1–RH7 · Brookfield RV/LV · Krebs Stormer (KU) · ISO 2884 & 200 mL Cup"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Hero Header + Filter Pills + Official Docs Strip */}
        <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                <Gauge className="w-3.5 h-3.5" />
                ViscoQC 300-R · Complete Instrument &amp; Viscometer Reference Hub
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
                Anton Paar ViscoQC 300, Spindles, Brookfield Comparison &amp; Krebs (KU) Guide
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Every verified detail from your{" "}
                <span className="font-mono text-teal-200">/PDFs/viscoqc 300/</span> manuals,{" "}
                <strong>Spindle data.pdf (PDL pp. 71–76)</strong>,{" "}
                <strong>Brookfield AMETEK spindle chart</strong>,{" "}
                <strong>Stormer Krebs (ASTM D562 KU)</strong>, and your{" "}
                <strong>200 mL R&amp;D Cup (<code>70 mm</code>)</strong> + USB live serial specs.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
              {(
                [
                  { id: "ALL", label: "Show Everything" },
                  { id: "SPINDLES", label: "Spindles (RH1–RH7)" },
                  { id: "BROOKFIELD", label: "Brookfield Mapping" },
                  { id: "KREBS", label: "Krebs (Stormer KU)" },
                  { id: "OTHER", label: "Other Viscometers" },
                  { id: "SETUP", label: "200 mL Cup, SOP & USB" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSectionFilter(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    sectionFilter === t.id
                      ? "bg-teal-500 text-slate-950 shadow"
                      : "text-slate-300 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Key Hardware Facts & Direct PDF Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="bg-white/10 border border-white/15 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-teal-300">Your Model &amp; Kit</div>
              <div className="font-bold text-white mt-0.5">ViscoQC 300-R (0.7187 mNm)</div>
              <div className="text-[11px] text-slate-300">Set 190846: RH2–RH7 (AISI 316L)</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-teal-300">Master Formula</div>
              <div className="font-mono font-bold text-white mt-0.5">mPa·s = Tq% × SMC × 100 ÷ rpm</div>
              <div className="text-[11px] text-slate-300">Keep Torque 15–85% (10–100% limits)</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-teal-300">Brookfield 1:1 Match</div>
              <div className="font-bold text-white mt-0.5">RH2–RH7 ≡ RV-2 – RV-7</div>
              <div className="text-[11px] text-slate-300">Delta SP3 = RH3 · Delta SP4 = RH4</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-teal-300">Krebs / Stormer Target</div>
              <div className="font-bold text-white mt-0.5">70 – 85 KU (Cap ≤ 120 KU)</div>
              <div className="text-[11px] text-slate-300">Soujanya 75 ± 15 KU · Hot ≥ 60 KU</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-bold">
            {[
              { label: "Instruction Manual (40 pp.)", path: "/PDFs/viscoqc 300/C78IB007EN-B_ViscoQC300__InstrManual.pdf" },
              { label: "Spindle Data PDL (pp. 71–76)", path: "/PDFs/viscoqc 300/Spindle data.pdf" },
              { label: "Brookfield AMETEK Chart", path: "/PDFs/viscoqc 300/Brookfield spindle.pdf" },
              { label: "ViscoQC Series Brochure", path: "/PDFs/viscoqc 300/C78IP001EN-L_Brochure_ViscoQC_Series_screen.pdf" },
              { label: "Annotated 200 mL Cup Photo", path: "/PDFs/viscoqc 300/cup_200ml_annotated.png" },
            ].map((pdf) => (
              <a
                key={pdf.path}
                href={encodeURI(pdf.path)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-2.5 py-1 rounded-lg transition"
              >
                {pdf.label} <ExternalLink className="w-3 h-3" />
              </a>
            ))}
            <Link
              href="/viscosity-guide"
              className="inline-flex items-center gap-1 bg-teal-600 hover:bg-teal-500 text-white px-2.5 py-1 rounded-lg ml-auto"
            >
              <BookOpen className="w-3 h-3" /> Open Full Viscosity Guide →
            </Link>
          </div>
        </section>

        {/* Live Interactive Spindle & Torque Checker */}
        <section className="bg-white border border-indigo-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Calculator className="w-4 h-4 text-emerald-300" />
              Live ViscoQC 300-R Spindle, Torque %, Kinematic mm²/s &amp; Est. Krebs KU Calculator
            </div>
            <span className="text-[11px] text-indigo-200">
              Enter your target rpm &amp; mPa·s to see which RH2–RH7 (or Brookfield RV) spindle lands cleanly inside 15–85% Torque
            </span>
          </div>

          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end">
              <label className="block space-y-1">
                <span className="font-bold text-slate-700">Speed (rpm)</span>
                <input
                  type="number"
                  min={0.5}
                  max={250}
                  step={5}
                  value={calcRpm}
                  onChange={(e) => setCalcRpm(Number(e.target.value) || 10)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-bold text-slate-700">Expected Viscosity (mPa·s = cP)</span>
                <input
                  type="number"
                  min={1}
                  max={1000000}
                  step={50}
                  value={calcMpas}
                  onChange={(e) => setCalcMpas(Number(e.target.value) || 100)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-bold text-slate-700">Batch SG (g/cm³)</span>
                <input
                  type="number"
                  min={0.5}
                  max={5}
                  step={0.01}
                  value={calcSg}
                  onChange={(e) => setCalcSg(Number(e.target.value) || 1.0)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 font-mono text-[11px] space-y-0.5">
                <div>
                  Kin. Visc: <strong className="text-sky-900">{kinViscCalc ?? "—"} mm²/s</strong>
                </div>
                <div>
                  If @ 30 rpm → Est.{" "}
                  <strong className="text-emerald-800">{approxKuFrom30Rpm} KU</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-[11px]">
              {spindleChecks.map((s) => {
                const cls =
                  s.status === "OPTIMAL"
                    ? "bg-emerald-50 border-emerald-400 text-emerald-950"
                    : s.status === "VALID"
                    ? "bg-sky-50 border-sky-300 text-sky-950"
                    : s.status === "TURB"
                    ? "bg-rose-50 border-rose-400 text-rose-950"
                    : s.status === "OVER"
                    ? "bg-rose-50 border-rose-300 text-rose-900"
                    : "bg-slate-50 border-slate-200 text-slate-500";
                const tag =
                  s.status === "OPTIMAL"
                    ? "✅ OPTIMAL (15–85%)"
                    : s.status === "VALID"
                    ? "✓ VALID (10–100%)"
                    : s.status === "TURB"
                    ? "⚠️ TURBULENT (<100)"
                    : s.status === "OVER"
                    ? "⚠️ EEEE (>100%)"
                    : "Too Low (<10%)";
                return (
                  <div key={s.spindle} className={`rounded-xl border p-2.5 space-y-1 ${cls}`}>
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {s.spindle} ({s.brookfieldEq})
                      </span>
                      <span className="font-mono text-[10px]">SMC {s.smc}</span>
                    </div>
                    <div className="font-mono text-sm font-extrabold">{s.tqPct}% Tq</div>
                    <div className="text-[10px] font-bold">{tag}</div>
                    <div className="text-[9.5px] opacity-80 font-mono">
                      @{calcRpm} rpm: {s.min10AtCurrentRpm.toLocaleString()}–{s.maxAtCurrentRpm.toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 1: OFFICIAL ANTON PAAR SPINDLES (RH1-RH7) */}
        {show("SPINDLES") && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-300" />
                  1. Official Anton Paar ViscoQC 300 Spindles (RH1–RH7 · PDL pp. 71–76 &amp; Manual p. 10, 35)
                </div>
                <div className="text-[11px] text-slate-300">
                  All spindles are AISI 316L (1.4404) stainless steel with Toolmaster™ magnetic coupling &amp; 10%–100% official torque range
                </div>
              </div>
              <span className="text-[10.5px] font-mono bg-teal-900 border border-teal-700 px-2.5 py-1 rounded">
                SMC Ratio: 4 · 10 · 20 · 40 · 100 · 400
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1040px] text-[11.5px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2.5 px-3 font-semibold">Spindle (Mat. No.)</th>
                    <th className="py-2.5 px-2.5 font-semibold">Kit / Brookfield Eq.</th>
                    <th className="py-2.5 px-2.5 font-semibold">Geometry &amp; Dimensions</th>
                    <th className="py-2.5 px-2.5 font-semibold">ViscoQC-R Range (Min → Max) &amp; Max @ 100 rpm</th>
                    <th className="py-2.5 px-2.5 font-semibold">SMC / SRC / YMC &amp; Guard R</th>
                    <th className="py-2.5 px-3 font-semibold">Machine Colorant Use &amp; Cautions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  {VISCOQC_SPINDLE_PROFILES.map((sp) => (
                    <tr
                      key={sp.spindle}
                      className={
                        sp.rowTone === "primary"
                          ? "bg-emerald-50/40"
                          : sp.rowTone === "muted"
                          ? "bg-slate-50/70 text-slate-600"
                          : "hover:bg-slate-50"
                      }
                    >
                      <td className="py-2.5 px-3 font-mono">
                        <div className="font-bold text-indigo-950 text-xs">{sp.spindle}</div>
                        <div className="text-[10px] text-slate-500">{sp.matNo}</div>
                      </td>
                      <td className="py-2.5 px-2.5">
                        <div className="font-semibold text-slate-900">{sp.inBox}</div>
                        <div className="font-mono text-[10.5px] text-sky-900 font-bold mt-0.5">
                          ↔ {sp.brookfieldEq}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-[10.5px] text-slate-700">
                        {sp.geometryAndDims}
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-[10.5px]">
                        <div className="font-bold text-teal-900">{sp.minMaxR}</div>
                        <div className="text-slate-600 mt-0.5">100 rpm cap: {sp.maxAt100RpmR}</div>
                      </td>
                      <td className="py-2.5 px-2.5 text-[10.5px]">
                        <div className="font-mono font-bold text-slate-900">
                          R SMC: {sp.smcR} · H: {sp.smcH}
                        </div>
                        <div className="font-mono text-slate-500">{sp.srcAndYmc}</div>
                        <div className="font-semibold text-amber-900 mt-0.5">{sp.guardRule}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 leading-relaxed">{sp.projectUse}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 bg-sky-50/70 border-t border-sky-200 grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
              <div>
                <strong className="text-sky-950">Why USB Exports Print <code>SRC: 0</code> &amp; <code>YMC: 0</code>:</strong>{" "}
                Per Anton Paar PDL Footnotes <em>b &amp; c</em>: <strong>SRC = ---</strong> (Shear Rate Constant is not defined for relative disc spindles inside wide beakers, unlike narrow coaxial cylinders) and <strong>YMC = ---</strong> (Yield Multiplier Constant applies only to vane spindles &amp; V-Curve).
              </div>
              <div>
                <strong className="text-amber-950">Official Turbid / Turbulent Flow Guard on RH2 (Footnote d):</strong>{" "}
                RH2 minimum viscosity is strictly <strong><code>100 mPa·s</code> at speeds <code>&gt; 40 rpm</code></strong> to prevent turbulent eddies; default <code>SCF = 1</code>; ViscoQC-R requires Guard R (<code>191718</code>) on RH1/RH2.
              </div>
            </div>
          </section>
        )}

        {/* SECTION 2: BROOKFIELD AMETEK EQUIVALENCE */}
        {show("BROOKFIELD") && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-sky-950 text-white flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold">
                  2. Brookfield AMETEK ↔ Anton Paar ViscoQC 300 Complete Mapping
                </div>
                <div className="text-[11px] text-sky-200">
                  From Brookfield spindle.pdf — how Delta, Colanyl, Valspar &amp; Rohm &amp; Haas Brookfield numbers map to your ViscoQC 300-R
                </div>
              </div>
              <a
                href={encodeURI("/PDFs/viscoqc 300/Brookfield spindle.pdf")}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold bg-sky-800 hover:bg-sky-700 px-2.5 py-1 rounded-lg inline-flex items-center gap-1"
              >
                Open Brookfield Chart <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="p-4 space-y-4">
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full min-w-[880px] text-[11px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3">Your Anton Paar ViscoQC 300-R</th>
                      <th className="py-2 px-2.5">Exact 1:1 Brookfield RV</th>
                      <th className="py-2 px-2.5">RV Span (cP = mPa·s)</th>
                      <th className="py-2 px-2.5">HA Span (2× RV)</th>
                      <th className="py-2 px-2.5">HB / ViscoQC-H (8× RV)</th>
                      <th className="py-2 px-3">Patent / TDS Translation Insight</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {BROOKFIELD_EQUIVALENCE_TABLE.map((row) => (
                      <tr key={row.antonPaar} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono font-bold text-indigo-950">{row.antonPaar}</td>
                        <td className="py-2 px-2.5 font-mono font-bold text-teal-900">{row.brookfieldRv}</td>
                        <td className="py-2 px-2.5 font-mono text-slate-800">{row.rvSpanCps}</td>
                        <td className="py-2 px-2.5 font-mono text-slate-600">{row.brookfieldHaSpan}</td>
                        <td className="py-2 px-2.5 font-mono text-slate-600">{row.brookfieldHbVsViscoH}</td>
                        <td className="py-2 px-3 text-slate-700">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border border-amber-200 rounded-xl overflow-hidden bg-amber-50/35">
                <div className="px-3.5 py-2 bg-amber-100 border-b border-amber-200 text-xs font-bold text-amber-950">
                  Watch Out for Brookfield LV Spindles (#61–65) vs. Your RV/RH Set!
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] text-[11px]">
                    <thead>
                      <tr className="bg-amber-50/70 text-amber-950 border-b border-amber-200 text-left">
                        <th className="py-1.5 px-3">Brookfield LV Spindle</th>
                        <th className="py-1.5 px-3">LV Measuring Range (0.3–60 rpm)</th>
                        <th className="py-1.5 px-3">How to Run Equivalent Test on Your ViscoQC 300-R</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-100">
                      {BROOKFIELD_LV_WARNING_ROWS.map((lv) => (
                        <tr key={lv.lvSpindle}>
                          <td className="py-1.5 px-3 font-mono font-bold text-amber-950">{lv.lvSpindle}</td>
                          <td className="py-1.5 px-3 font-mono text-slate-700">{lv.rangeCps}</td>
                          <td className="py-1.5 px-3 text-slate-700">{lv.vsYourUnit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 3: KREBS / STORMER VISCOMETER (ASTM D562 KU) */}
        {show("KREBS") && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-teal-950 text-white flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-300" />
                  3. Krebs / Stormer Viscometer (ASTM D562 · 200 rpm Offset Paddle — KU)
                </div>
                <div className="text-[11px] text-teal-200">
                  How Krebs Units (KU) correlate with ViscoQC 300 mPa·s and every patent/commercial POS limit in this project
                </div>
              </div>
              <span className="font-mono text-[10.5px] bg-teal-900 border border-teal-700 px-2.5 py-1 rounded">
                Parser Est. KU = 38 + 41 × log10(vis30 ÷ 140)
              </span>
            </div>

            <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full min-w-[660px] text-[11px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                      <th className="py-2 px-3">Stormer KU</th>
                      <th className="py-2 px-2.5">Approx. mPa·s (@ 200 rpm Paddle)</th>
                      <th className="py-2 px-2.5">Patent / Project Reference</th>
                      <th className="py-2 px-3">Machine Colorant Verdict</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {KREBS_STORMER_ROWS.map((k) => {
                      const cls =
                        k.tone === "good"
                          ? "bg-emerald-50/45"
                          : k.tone === "warn"
                          ? "bg-amber-50/45"
                          : k.tone === "bad"
                          ? "bg-rose-50/45"
                          : "bg-sky-50/35";
                      return (
                        <tr key={k.kuRange} className={cls}>
                          <td className="py-2 px-3 font-mono font-bold text-slate-900">{k.kuRange}</td>
                          <td className="py-2 px-2.5 font-mono text-teal-900 font-semibold">{k.approxCpsAt200Rpm}</td>
                          <td className="py-2 px-2.5 font-semibold text-slate-800">{k.sourceOrStage}</td>
                          <td className="py-2 px-3 text-slate-700">{k.verdict}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-4 bg-teal-50/60 border border-teal-200 rounded-xl p-3.5 space-y-2 text-[11px] leading-relaxed">
                <div className="font-bold text-teal-950 text-xs flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-teal-700" /> Why 10 rpm ViscoQC Reads Higher Than Stormer KU cP!
                </div>
                <p className="text-slate-700">
                  A Stormer Krebs paddle spins at a fixed <strong>200 rpm</strong>, so a{" "}
                  <strong>shear-thinning Bentone WBS colorant</strong> shears down to{" "}
                  <strong>~230–550 mPa·s (70–85 KU)</strong> while spinning!
                </p>
                <p className="text-slate-700">
                  Meanwhile, at <strong>10 rpm</strong> on ViscoQC 300 (almost at rest), that exact same batch stands
                  firm at <strong>1,200–4,560 mPa·s</strong> so heavy Talc and Pigments never settle. Never try to force
                  your 10 rpm ViscoQC reading down to 300 mPa·s!
                </p>
                <div className="bg-white border border-teal-200 rounded-lg px-2.5 py-2 text-teal-950 font-medium">
                  <strong>One-Paddle Advantage:</strong> Stormer KU needs no RH2–RH7 spindle swaps — use it for quick
                  15-second <strong>25 °C / &lt;20 °C Cold / 50 °C Hot</strong> shop-floor pass/fail checks.
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 4: OTHER VISCOMETERS COMPARISON */}
        {show("OTHER") && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 bg-slate-900 text-white">
              <div className="text-sm font-bold">
                4. Complete Viscometer Comparison — ViscoQC 300 vs. Brookfield vs. Stormer Krebs vs. Cone &amp; Plate vs. Ford Cup
              </div>
              <div className="text-[11px] text-slate-300">
                Translates every viscometer type encountered across AkzoNobel, Valspar, Sherwin-Williams, Glidden, Delta &amp; COROB/SANTINT specs
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-[11.5px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2.5 px-4 font-semibold">Viscometer Family</th>
                    <th className="py-2.5 px-3 font-semibold">Geometry &amp; Output Units</th>
                    <th className="py-2.5 px-3 font-semibold">Speed / Shear Window</th>
                    <th className="py-2.5 px-3 font-semibold">Where Used in Patents / Market</th>
                    <th className="py-2.5 px-4 font-semibold">How to Map to Your ViscoQC 300-R</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  {OTHER_VISCOMETERS_COMPARISON.map((v, idx) => (
                    <tr key={v.instrument} className={idx === 0 ? "bg-indigo-50/40" : "hover:bg-slate-50"}>
                      <td className="py-2.5 px-4 font-bold text-slate-900">{v.instrument}</td>
                      <td className="py-2.5 px-3 text-slate-700">{v.geometryAndUnits}</td>
                      <td className="py-2.5 px-3 font-mono text-[10.5px] text-teal-900">{v.shearRange}</td>
                      <td className="py-2.5 px-3 text-slate-700">{v.whereSeenInProject}</td>
                      <td className="py-2.5 px-4 text-slate-800 font-medium">{v.howToCompareWithViscoQc300}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* SECTION 5: LAB CUP AUDIT, OPERATING SOP & USB SERIAL */}
        {show("SETUP") && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-white border border-teal-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-teal-950 text-white flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-xs sm:text-sm">
                  5A. Lab Setup: Your 250 mL Cup (200 mL @ 70 mm) &amp; Official SOP Rules
                </span>
                <div className="flex gap-2 text-[10px] font-bold">
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/WhatsApp Image 2026-12-20 at 14.44.32.jpeg")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    RH4 Photo <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  <a
                    href={encodeURI("/PDFs/viscoqc 300/WhatsApp Image 2026-12-20 at 14.44.38.jpeg")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-600 px-2 py-0.5 rounded inline-flex items-center gap-1"
                  >
                    RH3 Photo <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
              <div className="p-4 space-y-2.5 text-[11px] text-slate-700 leading-relaxed">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
                  <div className="bg-slate-50 border border-slate-200 rounded p-2">
                    <span className="block font-sans text-[9.5px] text-slate-500">Fill Line</span>
                    <strong>200 mL @ 70 mm</strong>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded p-2">
                    <span className="block font-sans text-[9.5px] text-slate-500">Cup ID Taper</span>
                    <strong>73 → 60 mm</strong>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded p-2">
                    <span className="block font-sans text-[9.5px] text-emerald-800">RH4 Clearance</span>
                    <strong>~18.9 mm / side ✅</strong>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded p-2">
                    <span className="block font-sans text-[9.5px] text-amber-800">RH3 Clearance</span>
                    <strong>~15.2 mm / side ⚠️</strong>
                  </div>
                </div>
                <ul className="list-disc pl-4 space-y-1.5">
                  <li>
                    <strong>Tilt 45° &amp; Exact Groove Fill:</strong> Dip disc at 45° to avoid trapped air under the
                    flat face, then submerge strictly to the shaft notch (&ge; 10 mm above cup floor). Shallow dipping
                    gives -10% to -40% false drops.
                  </li>
                  <li>
                    <strong>5-Revolution Wait Rule (Manual p. 30):</strong> Hold 30 s per speed (&gt; 5 rpm ≥ 20 s; &lt; 5 rpm
                    ≥ 60 s) so 10 rpm completes 5 full turns before capturing.
                  </li>
                  <li>
                    <strong>Toolmaster™ Care &amp; TruSine™ Check (Manual pp. 7, 19, 32):</strong> Always attach/remove
                    spindles by tilting <strong>sideways</strong> (never yank straight down!), wipe magnetic coupling
                    clean with ethanol/IPA, and run <span className="font-mono">TruSine</span> (<code>0.0–0.5%</code> torque =
                    healthy jewel bearing).
                  </li>
                  <li>
                    <strong>Standard 600 mL Glass Beaker (<code>500 mL</code> fill) for COA / Heat / Solvent:</strong> Use 200 mL plastic
                    cups only for ambient R&amp;D; switch to straight <code>83 mm</code> 600 mL glass beakers for RH2, customer
                    COAs, 50 °C ovens, and Solvent MC tests.
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-indigo-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-indigo-950 text-white font-bold text-xs sm:text-sm flex items-center gap-2">
                <Usb className="w-4 h-4 text-emerald-300" />
                5B. Direct USB Serial Connection &amp; App Calculations
              </div>
              <div className="p-4 space-y-2.5 text-[11px] text-slate-700 leading-relaxed">
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-2.5 font-mono text-[10.5px] text-indigo-950">
                  <strong>FTDI Bridge:</strong> VID <code>0x0403</code> · PID <code>0x6015</code> ·{" "}
                  <strong>19,200 baud · 8N1</strong> · CP850 Encoding · 44 V-Collect fields per speed block
                </div>
                <ul className="list-disc pl-4 space-y-1.5">
                  <li>
                    <strong>Why Always Enter Temperature Manually:</strong> Unless an optional external Pt100 temp probe is
                    connected, your ViscoQC prints empty temp — our USB importer asks for batch °C and offers live{" "}
                    <strong>15–50 °C Dual-Slope Normalization</strong> (<code>~1.82%/°C</code> @ 10 rpm → <code>~2.43%/°C</code> @ 100 rpm,
                    calibrated whenever you scan two room temperatures ≥ 2 °C apart).
                  </li>
                  <li>
                    <strong>Kinematic Viscosity Calculated From Your SG:</strong> Since the viscometer defaults Density to{" "}
                    <code>1.0000</code>, the app divides your <code>Vis. mPa·s</code> by your stored lot/batch{" "}
                    <strong>Measured SG</strong> instead of trusting raw meter <code>mm²/s</code>.
                  </li>
                  <li>
                    <strong>Auto-Derived Rheology Parameters:</strong> Computes{" "}
                    <strong>10 ÷ 100 Ratio</strong>, <strong>Power-Law <code>n</code>, <code>K</code> &amp; <code>R²</code></strong>,{" "}
                    <strong>Bingham Yield Torque <code>T₀%</code></strong>, <strong>200/250/300 rpm Projections</strong>,{" "}
                    <strong>Est. Stormer KU</strong>, and <strong>LSV / MSV / HSV Drift Alerts</strong> across{" "}
                    <Link href="/raw-materials" className="underline font-semibold text-teal-800">Raw Materials</Link>,{" "}
                    <Link href="/commercial-colorants" className="underline font-semibold text-teal-800">Market POS Refs</Link>, and{" "}
                    <Link href="/experiments" className="underline font-semibold text-teal-800">Lab Experiments</Link>.
                  </li>
                </ul>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center gap-2 text-[11px] text-emerald-950 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    Quick shortcut: Every USB scan also checks whether your batch fits 15–85% torque or flags{" "}
                    <code>RH2 &lt; 100 mPa·s @ &gt; 40 rpm</code> turbulence automatically!
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
