"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AppNavbar from "./AppNavbar";
import {
  AKZO_MIXING_TRACKS,
  DELTA_MIXING_TRACKS,
  LAB_MEDIA_NOTE,
  LORAMA_GLIDDEN_TRACKS,
  PROCESS_COMPARISON_MATRIX,
  VALSPAR_MIXING_TRACKS,
  type MixingMethodKey,
  type MixingTrack,
} from "@/lib/mixingProcessesData";
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  ExternalLink,
  FlaskConical,
  Gauge,
  Layers,
  Thermometer,
} from "lucide-react";

const METHOD_TABS: {
  id: MixingMethodKey;
  title: string;
  sub: string;
  pdfHref?: string;
  pdfLabel?: string;
}[] = [
  {
    id: "delta",
    title: "DELTA-S 5225 (Your Lab SOP)",
    sub: "Easy vs. Medium vs. Hard (0→100%)",
    pdfHref: encodeURI("/PDFs/delta/Universal colorants with DELTA-S 5225.pdf"),
    pdfLabel: "Open Delta Universal PDF",
  },
  {
    id: "akzo",
    title: "Akzo Nobel (US20150291821A1)",
    sub: "Extender + Strong Bases + Let-Down",
    pdfHref: encodeURI("/PDFs/US20150291821A1 (1).pdf"),
    pdfLabel: "Open Akzo Patent PDF",
  },
  {
    id: "valspar",
    title: "Valspar (US 8,822,580 B2)",
    sub: "Talc Paste + Pigment + 24h QC",
    pdfHref: encodeURI(
      "/PDFs/Must Read patents/AAA- Tints with Extnder FOR POS MACHINES -8822580 patent (1).pdf"
    ),
    pdfLabel: "Open Valspar Patent PDF",
  },
  {
    id: "lorama",
    title: "Lorama (US 9,080,030 B2)",
    sub: "Clear Int. 23A + 10-Base Rub-Up",
    pdfHref: encodeURI("/PDFs/low zero voc machine colorants patent.pdf"),
    pdfLabel: "Open Lorama Patent PDF",
  },
  {
    id: "glidden",
    title: "Glidden (US 5,340,394)",
    sub: "Cowles + Vertical Sand Mill",
    pdfHref: encodeURI("/PDFs/pos pigment -2-patent (1).pdf"),
    pdfLabel: "Open Glidden Patent PDF",
  },
  {
    id: "compare",
    title: "Compare All Patents Side-by-Side",
    sub: "RPMs, Holdbacks, Beads, Temps & Times",
  },
];

function parsePctEnd(range: string): number {
  const parts = range.split("→").map((s) => parseFloat(s.replace(/[^0-9.]/g, "")));
  return parts[1] || parts[0] || 50;
}

export default function MixingGuideView() {
  const [method, setMethod] = useState<MixingMethodKey>("delta");

  useEffect(() => {
    try {
      const m = new URLSearchParams(window.location.search).get("method");
      if (
        m === "delta" ||
        m === "akzo" ||
        m === "valspar" ||
        m === "lorama" ||
        m === "glidden" ||
        m === "compare"
      ) {
        setMethod(m);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const labelMap: Record<MixingMethodKey, string> = {
      delta: "DELTA-S 5225",
      akzo: "Akzo Nobel",
      valspar: "Valspar",
      lorama: "Lorama",
      glidden: "Glidden",
      compare: "Compare All",
    };
    document.title = `Mixing & Grinding SOP · ${labelMap[method]}`;
  }, [method]);

  const switchMethod = (m: MixingMethodKey) => {
    setMethod(m);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/mixing?method=${m}`);
    }
  };

  const activeMeta = METHOD_TABS.find((t) => t.id === method) || METHOD_TABS[0];

  const renderTracks = (tracks: MixingTrack[]) => (
    <div className="space-y-6">
      {tracks.map((track) => (
        <section
          key={track.id}
          className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
        >
          {/* Track Header */}
          <div className="px-4 sm:px-5 py-3.5 bg-slate-900 text-white space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                  {track.badge}
                </div>
                <h2 className="text-sm sm:text-base font-bold mt-0.5">{track.title}</h2>
                <p className="text-xs text-slate-300 mt-0.5">{track.subtitle}</p>
              </div>
              <Link
                href="/studio"
                className="inline-flex items-center gap-1 bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg shrink-0"
              >
                Open Formulator Studio <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1 text-[11px]">
              <div className="bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase">Total Cycle</span>
                  <span className="font-semibold text-white">{track.totalDuration}</span>
                </div>
              </div>
              <div className="bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                <Gauge className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase">Equipment</span>
                  <span className="font-semibold text-white">{track.equipment}</span>
                </div>
              </div>
              <div className="bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase">Beads &amp; Passes</span>
                  <span className="font-semibold text-amber-200">{track.beadsAndPasses}</span>
                </div>
              </div>
              <div className="bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                <Thermometer className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase">Max Temp Ceiling</span>
                  <span className="font-semibold text-rose-200">{track.tempMax}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 0 → 100 Stage Stepper */}
          <div className="p-4 sm:p-5 space-y-3">
            {track.steps.map((step, idx) => {
              const barPct = Math.min(100, Math.max(10, parsePctEnd(step.pctRange)));
              return (
                <div
                  key={step.phaseTitle}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50"
                >
                  <div className="px-4 py-2 bg-slate-100/90 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-teal-700 text-white font-mono text-[11px] font-bold">
                        {step.pctRange}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-900">
                        {step.phaseTitle}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-slate-600">
                      Step {idx + 1} / {track.steps.length} · ⏱ {step.duration}
                    </span>
                  </div>

                  {/* Mini Progress Bar */}
                  <div className="h-1.5 w-full bg-slate-200">
                    <div
                      className="h-full bg-teal-600 transition-all"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>

                  <div className="p-3.5 sm:p-4 space-y-2.5 text-xs bg-white">
                    <p className="text-slate-800 leading-relaxed">{step.action}</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 text-[11px]">
                      <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                        <span className="block text-[9px] font-bold uppercase text-slate-400">
                          Ingredients Added Here
                        </span>
                        <span className="font-semibold text-slate-900">{step.ingredientsAdded}</span>
                      </div>
                      <div className="bg-sky-50/60 border border-sky-200 rounded-lg px-2.5 py-1.5">
                        <span className="block text-[9px] font-bold uppercase text-sky-700">
                          Machine / RPM / Media
                        </span>
                        <span className="font-semibold text-sky-950">{step.rpmOrEquipment}</span>
                      </div>
                      <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                        <span className="block text-[9px] font-bold uppercase text-emerald-700">
                          Visual Cue / Target QC
                        </span>
                        <span className="font-semibold text-emerald-950">{step.tempAndCue}</span>
                      </div>
                    </div>

                    {step.watchout && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 text-[11px] text-amber-950 flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                        <span>
                          <strong>Watch-out:</strong> {step.watchout}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="mixing"
        subtitle="Stage 0% → 100% Mixing & Grinding Guide · Patent SOPs + MagCe 0.9/1.1 mm Ceramic Beads"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-5 space-y-5">
        {/* Top Banner + Your Grinding Media Highlight */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                Complete Manufacturing &amp; Milling Handbook (Stage 0% → 100%)
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                How Each Patent Mixes, Adds Pigments, Neutralizes &amp; Bead-Mills Colorants
              </h1>
            </div>
            {activeMeta.pdfHref && (
              <a
                href={activeMeta.pdfHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0"
              >
                {activeMeta.pdfLabel} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Highlighted Lab Grinding Media Card */}
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[10px] uppercase">
                Your Grinding Media In Lab
              </span>
              <span className="font-bold text-amber-950">{LAB_MEDIA_NOTE.yourLabMedia}</span>
              <span className="text-slate-600 text-[11px]">
                (Patent Reference: {LAB_MEDIA_NOTE.patentSpec})
              </span>
            </div>
            <p className="text-[11px] text-slate-700 leading-relaxed">
              {LAB_MEDIA_NOTE.conversionTip}
            </p>
          </div>

          {/* Method Switcher */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2 pt-1">
            {METHOD_TABS.map((t) => {
              const active = method === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchMethod(t.id)}
                  className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                    active
                      ? "bg-teal-900 text-white border-teal-900 shadow-sm"
                      : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 shrink-0 opacity-85" />
                    <span className="truncate">{t.title}</span>
                  </div>
                  <div
                    className={`text-[10px] mt-0.5 truncate ${
                      active ? "text-teal-200" : "text-slate-500"
                    }`}
                  >
                    {t.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Views */}
        {method === "delta" && renderTracks(DELTA_MIXING_TRACKS)}
        {method === "akzo" && renderTracks(AKZO_MIXING_TRACKS)}
        {method === "valspar" && renderTracks(VALSPAR_MIXING_TRACKS)}
        {method === "lorama" && renderTracks([LORAMA_GLIDDEN_TRACKS[0]])}
        {method === "glidden" && renderTracks([LORAMA_GLIDDEN_TRACKS[1]])}

        {method === "compare" && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-slate-900 text-white text-sm font-bold">
              Side-by-Side Manufacturing &amp; Grinding Comparison Across All Patents + DELTA-S 5225
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2.5 px-4 w-[14%]">Process Step</th>
                    <th className="py-2.5 px-3 w-[18%] bg-teal-50 text-teal-950">
                      DELTA-S 5225 (Your Lab)
                    </th>
                    <th className="py-2.5 px-3 w-[19%]">Akzo Nobel (US20150291821)</th>
                    <th className="py-2.5 px-3 w-[16%]">Valspar (US 8,822,580)</th>
                    <th className="py-2.5 px-3 w-[16%]">Lorama (US 9,080,030)</th>
                    <th className="py-2.5 px-3 w-[17%]">Glidden (US 5,340,394)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  {PROCESS_COMPARISON_MATRIX.map((r) => (
                    <tr key={r.aspect} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-bold text-slate-900">{r.aspect}</td>
                      <td className="py-2.5 px-3 bg-teal-50/40 text-teal-950 font-medium">
                        {r.deltaSetup}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{r.akzo}</td>
                      <td className="py-2.5 px-3 text-slate-700">{r.valspar}</td>
                      <td className="py-2.5 px-3 text-slate-700">{r.lorama}</td>
                      <td className="py-2.5 px-3 text-slate-700">{r.glidden}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
