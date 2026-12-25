"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Droplets, ExternalLink } from "lucide-react";

interface RawGrindDefoamerGuideCardProps {
  defaultOpen?: boolean;
  heading?: string;
  subtitle?: string;
  compactHeader?: boolean;
}

export default function RawGrindDefoamerGuideCard({
  defaultOpen = false,
  heading = "Raw-Pigment Bead-Mill Grinding Defoamer Guide (Water + Solvent Universal)",
  subtitle = "TEGO® Foamex 810 & 16 (In Lab) · BYK-022 / 017 / 024 · Harmony DF 5196 / 5796 · Bentone 27 vs WBS / Attagel 50",
  compactHeader = false,
}: RawGrindDefoamerGuideCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="bg-white border border-indigo-200 rounded-xl shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full px-4 ${
          compactHeader ? "py-2.5" : "py-3"
        } bg-indigo-950 hover:bg-indigo-900 text-white flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer transition-colors`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Droplets className="w-4 h-4 text-teal-300 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold leading-snug">{heading}</div>
            <div className="text-[10.5px] text-indigo-200 truncate sm:whitespace-normal">
              {subtitle}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-800/80 border border-indigo-700 text-[11px] font-semibold shrink-0">
          {open ? (
            <>
              Hide Guide <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              Open Defoamer Guide <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </span>
      </button>

      {open && (
        <div className="p-4 space-y-4 text-xs">
          {/* Core Table: Evonik 810 & 16 vs BYK vs Harmony for Raw Pigment Bead Milling */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-900">
                Raw-Pigment Grinding + Universal Water &amp; Solvent Alkyd Defoamer Selector
              </span>
              <span className="text-[10px] font-semibold text-slate-600">
                For MagCe Bead Milling (&lt; 10 µm) + DELTA-S 5225 + Bentone WBS / Attagel 50
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-[11px]">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                    <th className="py-2 px-3">Candidate (Status)</th>
                    <th className="py-2 px-2">Bead-Mill Grind (&lt; 10 µm + DELTA-S 5225)</th>
                    <th className="py-2 px-2">Micro- &amp; Macro-Foam</th>
                    <th className="py-2 px-2">Universal Compatibility (Water + Solvent Alkyd)</th>
                    <th className="py-2 px-3">Best Role, Dose &amp; TDS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  <tr className="bg-emerald-50/45">
                    <td className="py-2 px-3 font-bold text-emerald-950">
                      Evonik TEGO® Foamex 810<br />
                      <span className="text-[10px] font-bold text-emerald-800">(Sample In Your Lab!)</span>
                    </td>
                    <td className="py-2 px-2 text-emerald-900">
                      <strong>★★★★★ Best</strong> — <code>100%</code> active polyether siloxane + fumed silica survives hot bead-mill shear
                    </td>
                    <td className="py-2 px-2 text-emerald-900">
                      <strong>★★★★★</strong> — TDS: destroys <strong>both macro- &amp; micro-foam</strong>
                    </td>
                    <td className="py-2 px-2 text-emerald-900">
                      <strong>★★★★★ #1 True Universal</strong> — Waterborne <strong>Suitable</strong> + Solventborne <strong>Partly Suitable</strong> (<strong>Mineral Spirits soluble</strong>)
                    </td>
                    <td className="py-2 px-3 text-slate-700">
                      <strong>#1 Universal Mill-Base Defoamer:</strong> <code>0.5–0.8%</code> in premix (up to <code>1.5–2.7%</code> on heavy-foaming PG 7); verify current low-D4 India SDS.{" "}
                      <a
                        href={encodeURI("/PDFs/Defoamers/TEGO Foamex 810_EVONIK_TDS.pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-teal-700 font-semibold hover:underline"
                      >
                        TDS <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </td>
                  </tr>
                  <tr className="bg-sky-50/35">
                    <td className="py-2 px-3 font-bold text-sky-950">
                      Evonik TEGO® Foamex 16<br />
                      <span className="text-[10px] font-bold text-sky-800">(Sample In Your Lab!)</span>
                    </td>
                    <td className="py-2 px-2 text-slate-800">
                      <strong>★★★★★</strong> — <code>100%</code> active polyether siloxanes + organic polymers + fumed silica (clean 2024 GHS SDS)
                    </td>
                    <td className="py-2 px-2 text-slate-800">
                      <strong>★★★★☆</strong> — Strong grind knockdown; broad PVC compatibility
                    </td>
                    <td className="py-2 px-2 text-amber-900">
                      <strong>★★★☆☆ Waterborne-Focused</strong> — TDS marks Solventborne <strong>Not Suitable</strong> (test 8% tint in alkyd before universal claim)
                    </td>
                    <td className="py-2 px-3 text-slate-700">
                      <strong>#1 Waterborne Gloss-Safe Grind Defoamer:</strong> <code>0.3–0.8%</code> in premix; zero D4 hazard flag on SDS.{" "}
                      <a
                        href={encodeURI("/PDFs/Defoamers/TDS TEGO Foamex_16_TDS_EN_EN_TDS_PV_52056570_en_GB_WORLD.pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-teal-700 font-semibold hover:underline"
                      >
                        TDS <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-bold text-slate-900">
                      BYK-017 / BYK-024 / BYK-022<br />
                      <span className="text-[10px] font-normal text-slate-600">(BYK-022 quoted ₹1,750+GST)</span>
                    </td>
                    <td className="py-2 px-2 text-emerald-900">
                      <strong>★★★★★</strong> — <code>&gt;96–98%</code> active polysiloxane/polyglycol concentrate (high-shear grind only for <code>022</code>)
                    </td>
                    <td className="py-2 px-2 text-emerald-900">
                      <strong>★★★★★</strong> — <code>BYK-017</code> built for aqueous pigment concentrates &amp; glycol pastes; <code>022/024</code> VOC-free (<code>&lt;1500 ppm</code>)
                    </td>
                    <td className="py-2 px-2 text-slate-700">
                      <strong>★★★½☆ Waterborne / Glycol Universal</strong> — TDS rates for waterborne coatings &amp; inks (test alkyd gloss)
                    </td>
                    <td className="py-2 px-3 text-slate-700">
                      <code>0.2–0.8%</code> (<code>BYK-022</code> at <code>0.3%</code> adds ~₹5.25/kg ex-GST). Use <code>BYK-024 / 017</code> for safer gloss compatibility.{" "}
                      <a
                        href={encodeURI("/PDFs/Defoamers/TDS__BYK-022__EN.pdf")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-teal-700 font-semibold hover:underline"
                      >
                        022 TDS <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </td>
                  </tr>
                  <tr className="bg-teal-50/25">
                    <td className="py-2 px-3 font-bold text-teal-950">
                      Harmony DF 5196 / DF 5796<br />
                      <span className="text-[10px] font-normal text-slate-600">(Indian Local — Harmony)</span>
                    </td>
                    <td className="py-2 px-2 text-slate-700">
                      <strong>★★★☆☆ (<code>5196</code> milky emulsion) · ★★★★☆ (<code>5796</code> 100% conc.)</strong> — Best paired after <code>810</code> rather than solo heavy PG7 milling
                    </td>
                    <td className="py-2 px-2 text-slate-800">
                      <strong>★★★★☆</strong> — <code>DF 5196</code> gives strong deaeration &amp; alkali stability (<code>pH 9.5</code>); water-dispersible at low shear
                    </td>
                    <td className="py-2 px-2 text-slate-700">
                      <strong>★★★☆☆ Waterborne Only</strong> — APEO-free, no solventborne rating on TDS (verify % solids &amp; VOC)
                    </td>
                    <td className="py-2 px-3 text-slate-700">
                      <strong>Best Domestic Let-Down / Aqueous Deaerator:</strong> <code>0.2–0.5%</code> after milling (<code>DF 5196</code>) or <code>0.05–0.5%</code> trial (<code>DF 5796</code>).{" "}
                      <a
                        href={encodeURI("/PDFs/Defoamers/TDS_-_ADDITIVE_DF_5196.PDF")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-teal-700 font-semibold hover:underline"
                      >
                        5196 <ExternalLink className="w-2.5 h-2.5" />
                      </a>{" "}
                      ·{" "}
                      <a
                        href={encodeURI("/PDFs/Defoamers/TDS_-_ADDITIVE_DF_5796.PDF")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-teal-700 font-semibold hover:underline"
                      >
                        5796 <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </td>
                  </tr>
                  <tr className="bg-amber-50/35">
                    <td className="py-2 px-3 font-bold text-amber-950">
                      Harmony DF 51181 / ASES AS<br />
                      <span className="text-[10px] font-bold text-amber-800">(In Stock — Caution)</span>
                    </td>
                    <td className="py-2 px-2 text-amber-900">
                      <code>DF 51181</code> mineral oil OK for cheap matte grind trials only; <strong>avoid ASES AS</strong> (no TDS; PDMS crater risk)
                    </td>
                    <td className="py-2 px-2 text-amber-900">
                      <code>★★☆☆☆</code> — Mineral oil misses micro-foam &amp; separates on standing (<code>SG 0.82</code>)
                    </td>
                    <td className="py-2 px-2 text-rose-900">
                      <strong>★★☆☆☆</strong> — Mineral oil hazes gloss &amp; white alkyds; no VOC certificate
                    </td>
                    <td className="py-2 px-3 text-slate-700">
                      Keep <code>DF 51181</code> for rough R&amp;D trials only; never lock for commercial universal POS canisters.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Split-Dosing + Clay Note */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-[11px]">
            <div className="bg-teal-50/60 border border-teal-200 rounded-lg p-3 space-y-1">
              <div className="font-bold text-teal-950">
                2-Stage Raw-Pigment Bead-Mill Dosing Rule (Avoid Pinholes &amp; Craters)
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                <li>
                  <strong>Grind Premix (<code>0.5–0.8%</code> oxides/organics · <code>1.5–2.5%</code> PG 7):</strong> Put{" "}
                  <strong>TEGO® Foamex 810</strong> (or <code>Foamex 16</code> / <code>BYK-022</code>) directly into the liquid
                  premix <em>before</em> adding pigment &amp; running <code>0.9/1.1 mm</code> MagCe bead passes (&lt; 40 °C).
                </li>
                <li>
                  <strong>Post-Mill Let-Down (<code>0.1–0.3%</code> only if micro-air remains):</strong> Use a water-dispersible let-down
                  defoamer (<strong>TEGO® 825 / 16</strong>, <strong>BYK-024 / 017</strong>, or <strong>Harmony DF 5196</strong>)
                  mixed gently after milling — never pour concentrated grind defoamer neat at low shear.
                </li>
              </ul>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3 space-y-1">
              <div className="font-bold text-amber-950">
                Clay Quick Reminder: Bentone WBS / Attagel 50 vs. Bentone 27
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                <li>
                  <strong>Water-Glycol Universal Colorants (Water + Solvent Alkyd Tinting):</strong> Use{" "}
                  <strong>Bentone WBS</strong> (8% pre-gel) and/or <strong>Attagel 50</strong> (AkzoNobel universal patent uses
                  Attagel 50 at ~<code>1.4–2.2%</code>). Both work smoothly with water, glycols, <code>DELTA-S 5225</code>, and{" "}
                  <code>TEGO® 810</code>.
                </li>
                <li>
                  <strong>Bentone 27 Warning:</strong> Bentone 27 is an <em>organophilic clay</em> for{" "}
                  <strong>pure solvent-borne / alkyd-resin systems</strong> (requires organic solvents + polar activator, does not
                  swell in water). Only use Bentone 27 on dedicated <a href="/solvent-mc" className="underline font-semibold text-teal-800">Solvent MC</a> batches, not aqueous bases.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
