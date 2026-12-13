"use client";

import { useState } from "react";
import { FullRefCard } from "@/lib/fullReferenceFormulas";
import type { RecipeWeights } from "@/lib/colorantsData";
import {
  AKZO_EX1_WITH_PPG,
  AKZO_EXA_NO_PPG,
  AKZO_LETDOWN_SPLITS,
  AKZO_STRONG_BASE_MAP,
  getPdfUrl,
  getValsparPasteBreakdown,
  LORAMA_INT_23A,
  parseCardToRecipe,
} from "@/lib/pdfLinksAndSubBases";
import { ArrowUpRight, ChevronDown, ChevronUp, ExternalLink, Layers } from "lucide-react";

interface RefFormulaCardProps {
  pigmentId: string;
  card: FullRefCard;
  onLoadToStudio?: (recipe: RecipeWeights, coHum: "PPG 725" | "Glycerol") => void;
}

function getIngredientRank(name: string): number {
  const n = name.toLowerCase();
  if (n.startsWith("total solid")) return 1;
  if (n.startsWith("total talc")) return 2;
  // 8–9: Totals and summary stats always at the very bottom
  if (n.startsWith("total")) return n.includes("pig+ext") || n.includes("ratio") ? 9 : 10;
  if (n.includes("ext:hum") || n.includes("tot:hum") || n.includes("voc (g/l)")) return 9;
  // 7: Water last (before total)
  if (n === "water" || n.startsWith("water ") || n.includes("demi-water")) return 7;
  // 6: Additives (defoamer, biocide, preservative)
  if (
    n.includes("defoamer") ||
    n.includes("anti-foaming") ||
    n.includes("dee fo") ||
    n.includes("delta-fc") ||
    n.includes("delta fc") ||
    n.includes("11241") ||
    n.includes("biocide") ||
    n.includes("preservative") ||
    n.includes("kathon") ||
    n.includes("proxel") ||
    n.includes("polyphase") ||
    n.includes("dowicil")
  )
    return 6;
  // 5: Extenders & Clay Thickeners
  if (
    n.includes("extender") ||
    n.includes("talc") ||
    n.includes("kaolin") ||
    n.includes("asp 602") ||
    n.includes("attagel") ||
    n.includes("bentone") ||
    n.includes("anti-settling") ||
    n.includes("hec") ||
    n.includes("natrosol")
  )
    return 5;
  // 4: Humectants / Anti-drying / Glycols / Int. 23A
  if (
    n.includes("humectant") ||
    n.includes("peg") ||
    n.includes("ppg") ||
    n.includes("polyethylene") ||
    n.includes("monoethylene") ||
    n.includes("tripropylene") ||
    n.includes("propylene glycol") ||
    n.includes("mpg") ||
    n.includes("meg") ||
    n.includes("glycerol") ||
    n.includes("urea") ||
    n.includes("intermediate 23a")
  )
    return 4;
  // 3: Neutralizers
  if (n.includes("naoh") || n.includes("neutral")) return 3;
  // 2: Surfactants / Dispersants / Wetting Agents
  if (
    n.includes("surfactant") ||
    n.includes("dispersant") ||
    n.includes("wetting") ||
    n.includes("delta-s") ||
    n.includes("delta-sp 11223") ||
    n.includes("bermodol") ||
    n.includes("dispersogen") ||
    n.includes("yelkin") ||
    n.includes("lecithin") ||
    n.includes("tergitol") ||
    n.includes("pluronic") ||
    n.includes("rhodafac") ||
    n.includes("rhodasurf") ||
    n.includes("soprophor") ||
    n.includes("sma 1440") ||
    n.includes("tamol") ||
    n.includes("atlas")
  )
    return 2;
  // 1: Pigments / Strong Base first
  if (
    n.includes("pigment") ||
    n.includes("strong base") ||
    n.includes("oxide") ||
    n.includes("yellow") ||
    n.includes("blue") ||
    n.includes("green") ||
    n.includes("magenta") ||
    n.includes("violet") ||
    n.includes("red ") ||
    n.includes("black") ||
    n.includes("tio") ||
    n.includes("pw 6") ||
    n.includes("pr ") ||
    n.includes("py ") ||
    n.includes("pb ") ||
    n.includes("pg ") ||
    n.includes("pv ") ||
    n.includes("pbr ") ||
    n.includes("pbk ") ||
    n.includes("raven") ||
    n.includes("copperas") ||
    n.includes("hansa") ||
    n.includes("quinacridone")
  )
    return 1;
  return 6;
}

export default function RefFormulaCard({ pigmentId, card, onLoadToStudio }: RefFormulaCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [extWithPpg, setExtWithPpg] = useState(true);
  const [loadedToast, setLoadedToast] = useState(false);

  const pdfUrl = getPdfUrl(card.docRef, card.source);
  const isAkzo =
    card.source.toLowerCase().includes("akzo") && Boolean(AKZO_LETDOWN_SPLITS[pigmentId]);
  const isLorama = card.source.toLowerCase().includes("lorama");
  const valsparPaste =
    card.source.toLowerCase().includes("valspar") && pigmentId !== "EXT_TALC60"
      ? getValsparPasteBreakdown(
          card.docRef,
          [...card.lines].sort((a, b) => getIngredientRank(a.item) - getIngredientRank(b.item))
        )
      : null;

  const loramaIntLine = isLorama
    ? card.lines.find((l) => l.item.toLowerCase().includes("intermediate 23a"))
    : undefined;
  const loramaIntPct = loramaIntLine ? parseFloat(loramaIntLine.qty) || 0 : 0;

  // Build merged Akzo ingredient breakdown when expanded
  const renderAkzoBreakdown = () => {
    const split = AKZO_LETDOWN_SPLITS[pigmentId];
    const strong = AKZO_STRONG_BASE_MAP[pigmentId];
    const extItems = extWithPpg ? AKZO_EX1_WITH_PPG : AKZO_EXA_NO_PPG;
    if (!split || !strong) return null;

    const allNames: string[] = [];
    const addName = (n: string) => {
      if (!allNames.includes(n)) allNames.push(n);
    };
    strong.items.forEach((i) => addName(i.name));
    extItems.forEach((i) => addName(i.name));
    if (split.extraPpg > 0) addName("PPG 725 (Humectant / Anti-stalactite)");
    if (split.extraPeg > 0) addName("PEG 400 (Humectant)");

    const mapFrom = (items: { name: string; pct: number }[], scale: number) => {
      const m: Record<string, number> = {};
      items.forEach((i) => {
        m[i.name] = (i.pct * scale) / 100;
      });
      return m;
    };

    const sMap = mapFrom(strong.items, split.strongPct);
    const eMap = mapFrom(extItems, split.extPct);
    const dMap: Record<string, number> = {
      "Water (Carrier)": split.extraWater,
      "PPG 725 (Humectant / Anti-stalactite)": split.extraPpg,
      "PEG 400 (Humectant)": split.extraPeg,
      "Biocides (Dowicil+Kathon+Proxel+PW40)": split.extraAdd,
    };

    const sortedNames = [...allNames].sort((a, b) => getIngredientRank(a) - getIngredientRank(b));

    return (
      <div className="border-t border-teal-200 bg-teal-50/40 p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
          <span className="font-bold text-teal-900">
            Expanded Base Breakdown (Final wt%)
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setExtWithPpg(true)}
              className={`px-1.5 py-0.5 rounded font-semibold cursor-pointer border ${
                extWithPpg
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-slate-600 border-slate-300"
              }`}
            >
              Ex. 1 (With PPG)
            </button>
            <button
              onClick={() => setExtWithPpg(false)}
              className={`px-1.5 py-0.5 rounded font-semibold cursor-pointer border ${
                !extWithPpg
                  ? "bg-red-600 text-white border-red-600"
                  : "bg-white text-slate-600 border-slate-300"
              }`}
            >
              Ex. A (No PPG)
            </button>
          </div>
        </div>
        <div className="overflow-x-auto bg-white border border-teal-200 rounded">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                <th className="py-1 px-2 text-left">Ingredient</th>
                <th className="py-1 px-1.5 text-right text-indigo-800">
                  Strong ({split.strongPct.toFixed(1)}%)
                </th>
                <th className="py-1 px-1.5 text-right text-teal-800">
                  Extender ({split.extPct.toFixed(1)}%)
                </th>
                <th className="py-1 px-1.5 text-right font-bold text-slate-900">
                  Total %
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {sortedNames.map((n) => {
                const sv = sMap[n] || 0;
                const ev = eMap[n] || 0;
                const dv = dMap[n] || 0;
                const tot = sv + ev + dv;
                return (
                  <tr key={n}>
                    <td className="py-1 px-2 font-sans text-slate-800">{n}</td>
                    <td className="py-1 px-1.5 text-right text-indigo-800">
                      {sv > 0 ? sv.toFixed(2) : "—"}
                    </td>
                    <td className="py-1 px-1.5 text-right text-teal-800">
                      {ev > 0 ? ev.toFixed(2) : "—"}
                    </td>
                    <td className="py-1 px-1.5 text-right font-bold text-slate-900">
                      {tot.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="text-[10px] text-slate-600">
          Total includes direct let-down additions ({split.extraWater}% Water, {split.extraPpg}% PPG 725, {split.extraPeg}% PEG 400).
        </div>
      </div>
    );
  };

  const renderLoramaBreakdown = () => {
    if (!loramaIntPct) return null;
    return (
      <div className="border-t border-indigo-200 bg-indigo-50/40 p-2.5 space-y-1.5">
        <div className="text-[10px] font-bold text-indigo-900">
          Intermediate 23A Breakdown ({loramaIntPct.toFixed(1)}% of total batch)
        </div>
        <div className="bg-white border border-indigo-200 rounded overflow-hidden">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                <th className="py-1 px-2 text-left">Component</th>
                <th className="py-1 px-2 text-right">In 100% Int. 23A</th>
                <th className="py-1 px-2 text-right font-bold text-indigo-900">
                  In Final Colorant
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {[...LORAMA_INT_23A]
                .sort((a, b) => getIngredientRank(a.name) - getIngredientRank(b.name))
                .map((item) => (
                <tr key={item.name}>
                  <td className="py-1 px-2 font-sans text-slate-800">{item.name}</td>
                  <td className="py-1 px-2 text-right text-slate-500">{item.pct.toFixed(1)}%</td>
                  <td className="py-1 px-2 text-right font-bold text-indigo-900">
                    {((item.pct * loramaIntPct) / 100).toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs ${
        expanded && isAkzo ? "md:col-span-2" : ""
      }`}
    >
      <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900">{card.source}</div>
          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
            {pdfUrl ? (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-mono text-teal-700 hover:text-teal-900 underline decoration-teal-400"
                title="Open source PDF in new tab"
              >
                {card.docRef}
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            ) : (
              <span className="text-[10px] text-teal-700 font-mono">{card.docRef}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {onLoadToStudio && (
            <button
              onClick={() => {
                const { recipe, coHumectantType } = parseCardToRecipe(pigmentId, card, extWithPpg);
                onLoadToStudio(recipe, coHumectantType);
                setLoadedToast(true);
                setTimeout(() => setLoadedToast(false), 1800);
              }}
              className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-teal-600 hover:bg-teal-700 text-white px-2 py-0.5 rounded transition cursor-pointer"
              title="Populate Formulator Studio above with this reference recipe"
            >
              {loadedToast ? "Loaded!" : "Load into Studio"}
              <ArrowUpRight className="w-2.5 h-2.5" />
            </button>
          )}
          <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
            {card.unit}
          </span>
        </div>
      </div>

      <table className="w-full text-[11px]">
        <tbody className="divide-y divide-slate-100">
          {[...card.lines]
            .sort((a, b) => getIngredientRank(a.item) - getIngredientRank(b.item))
            .map((line) => {
            const isTotal = line.item.toLowerCase().startsWith("total");
            return (
              <tr
                key={line.item}
                className={
                  isTotal ? "bg-teal-50/70 font-bold text-slate-900" : "hover:bg-slate-50"
                }
              >
                <td className="py-1 px-3 text-slate-800">{line.item}</td>
                <td className="py-1 px-3 text-right font-mono text-slate-900 whitespace-nowrap">
                  {line.qty}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {valsparPaste &&
        (() => {
          const tRow = valsparPaste.rows.find((r) => r.item.toLowerCase().includes("talc"));
          if (!tRow) return null;
          const hasFree = tRow.directPct >= 0.1;
          return (
            <div className="px-3 py-1 bg-amber-50/80 border-t border-amber-200 text-[10px] text-amber-950">
              <strong>Talc Source:</strong>{" "}
              {hasFree
                ? `BOTH (${tRow.fromPastePct.toFixed(1)}% via ${valsparPaste.pasteWtPct.toFixed(
                    1
                  )}% Paste + ${tRow.directPct.toFixed(1)}% Direct Free Talc)`
                : `100% Pre-Made Talc Paste (${valsparPaste.pasteWtPct.toFixed(
                    1
                  )}% paste → ${tRow.totalPct.toFixed(1)}% Talc, 0% Free)`}
            </div>
          );
        })()}

      {(isAkzo || isLorama || valsparPaste) && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="w-full px-3 py-1.5 bg-teal-50 hover:bg-teal-100 border-t border-teal-200 text-[11px] font-bold text-teal-900 flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Layers className="w-3 h-3" />
          {expanded
            ? "Hide Sub-Base / Extender Breakdown"
            : isAkzo
            ? "Expand Extender + Strong Base Columns"
            : valsparPaste
            ? `Include Extender Paste Ingredients (~${valsparPaste.pasteWtPct.toFixed(1)} wt%)`
            : "Expand Intermediate 23A Ingredients"}
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      )}

      {expanded && isAkzo && renderAkzoBreakdown()}
      {expanded && isLorama && renderLoramaBreakdown()}
      {expanded && valsparPaste && (
        <div className="border-t border-teal-200 bg-teal-50/40 p-2.5 space-y-1.5">
          <div className="text-[10px] font-bold text-teal-950">
            Talc Extender Paste Breakdown (~{valsparPaste.pasteWtPct.toFixed(1)} wt% Paste from p. 12)
          </div>
          <div className="overflow-x-auto bg-white border border-teal-200 rounded">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="py-1 px-2 text-left">Ingredient</th>
                  <th className="py-1 px-1.5 text-right text-indigo-800">Direct %</th>
                  <th className="py-1 px-1.5 text-right text-teal-800">From Paste %</th>
                  <th className="py-1 px-1.5 text-right font-bold text-slate-900">Total %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {valsparPaste.rows.map((r) => (
                  <tr key={r.item} className={r.fromPastePct > 0 ? "bg-teal-50/20" : ""}>
                    <td className="py-1 px-2 font-sans text-slate-800">{r.item}</td>
                    <td className="py-1 px-1.5 text-right text-indigo-800">
                      {r.directPct > 0 ? r.directPct.toFixed(2) : "—"}
                    </td>
                    <td className="py-1 px-1.5 text-right text-teal-800">
                      {r.fromPastePct > 0 ? r.fromPastePct.toFixed(2) : "—"}
                    </td>
                    <td className="py-1 px-1.5 text-right font-bold text-slate-900">
                      {r.totalPct.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {card.footerNote && (
        <div className="px-3 py-1.5 bg-amber-50/70 border-t border-amber-100 text-[10px] text-slate-700">
          {card.footerNote}
        </div>
      )}
    </div>
  );
}
