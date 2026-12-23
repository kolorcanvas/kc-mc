"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  ShieldAlert,
  Thermometer,
  Usb,
  Wrench,
  XCircle,
} from "lucide-react";
import {
  evaluateViscosity,
  type ViscosityEvaluation,
  type ViscosityEvaluationInput,
  type ViscosityProfileMode,
} from "@/lib/evaluateViscosity";
import type { ExperimentOutputs } from "@/lib/experimentTypes";
import ViscoQcUsbModal, { type ViscoQcImportPayload } from "./ViscoQcUsbModal";

interface StandaloneProps {
  modeType: "standalone";
  title?: string;
}

interface EmbeddedProps {
  modeType: "embedded";
  profileMode: ViscosityProfileMode;
  outputs: ExperimentOutputs;
  batchSizeG?: number;
  preGelConcPct?: number;
  compact?: boolean;
}

type LiveViscosityGuardrailsPanelProps = StandaloneProps | EmbeddedProps;

function nStr(v: number | null | undefined): string {
  return v == null ? "" : String(v);
}

function parseN(raw: string): number | null {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function ViscosityGuardrailsCards({
  evalData,
  batchSizeG = 100,
  preGelConcPct = 8,
  tempC = 25,
}: {
  evalData: ViscosityEvaluation;
  batchSizeG?: number;
  preGelConcPct?: number;
  tempC?: number | null;
}) {
  return (
    <div className="space-y-3">
      {/* Live Derived Rheology Analytics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
        <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase text-indigo-700">Shear Ratio (10÷100)</div>
          <div className="font-mono font-black text-indigo-950 text-sm">
            {evalData.shearRatio10to100 != null ? `${evalData.shearRatio10to100.toFixed(2)} : 1` : "—"}
          </div>
          <div className="text-[10px] text-indigo-700">Target 3.0–5.0 : 1</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase text-slate-600">Power-Law Index (n)</div>
          <div className="font-mono font-black text-slate-900 text-sm">
            {evalData.powerLawN != null ? evalData.powerLawN.toFixed(2) : "—"}
          </div>
          <div className="text-[10px] text-slate-500">Ideal 0.30–0.52 (0% HEC)</div>
        </div>

        <div className="rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase text-teal-800">25 °C Normalized</div>
          <div className="font-mono font-bold text-teal-950 text-xs">
            {evalData.vis10At25C != null ? `${evalData.vis10At25C}` : "—"} →{" "}
            {evalData.vis100At25C != null ? `${evalData.vis100At25C}` : "—"}
          </div>
          <div className="text-[10px] text-teal-700">From {tempC ?? 25} °C scan</div>
        </div>

        <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase text-sky-800">Est. Valve @ 300 rpm</div>
          <div className="font-mono font-black text-sky-950 text-sm">
            {evalData.projected300Rpm != null ? `${evalData.projected300Rpm} mPa·s` : "—"}
          </div>
          <div className="text-[10px] text-sky-700">High-shear flow projection</div>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase text-amber-800">0h → 24h WBS Build</div>
          <div className="font-mono font-black text-amber-950 text-sm">
            {evalData.wbs24hBuildPct != null
              ? `${evalData.wbs24hBuildPct >= 0 ? "+" : ""}${evalData.wbs24hBuildPct}%`
              : "Need 0 h + 24 h"}
          </div>
          <div className="text-[10px] text-amber-800">Delta benchmark +11.6–22.7%</div>
        </div>
      </div>

      {/* Actionable Trim-to-Target Box */}
      <div
        className={`rounded-xl border-2 p-3 text-xs space-y-1.5 ${
          evalData.trimPlan.status === "OK"
            ? "bg-emerald-50/60 border-emerald-300 text-emerald-950"
            : evalData.trimPlan.status === "TITRATE_DISPERSANT"
              ? "bg-red-50/80 border-red-300 text-red-950"
              : "bg-amber-50/80 border-amber-300 text-amber-950"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold flex items-center gap-1.5 text-xs">
            <Wrench className="w-4 h-4 shrink-0" />
            Live Viscosity Trim Calculator ({batchSizeG} g Batch · {preGelConcPct}% WBS Pre-Gel):{" "}
            {evalData.trimPlan.headline}
          </div>
        </div>
        <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
          {evalData.trimPlan.steps.map((s, idx) => (
            <li key={idx}>{s}</li>
          ))}
        </ul>
      </div>

      {/* Checkpoint Cards (Exact Twin of Live Expanded Guardrails) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {evalData.checks.map((c) => (
          <div
            key={c.id}
            className={`rounded-lg border p-2.5 text-xs ${
              c.status === "PASS"
                ? "bg-emerald-50/40 border-emerald-200"
                : c.status === "WARN"
                  ? "bg-amber-50/70 border-amber-200"
                  : "bg-red-50/80 border-red-300"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 font-bold text-slate-900 leading-snug">
                {c.status === "PASS" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                {c.status === "WARN" && <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                {c.status === "FAIL" && <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                <span>{c.label}</span>
              </div>
              <span className="font-mono font-bold text-[11px] bg-white/90 border border-black/10 rounded px-2 py-0.5 text-slate-900">
                {c.valueText}
              </span>
            </div>
            <div className="text-[11px] text-slate-700 mt-1">{c.message}</div>
            <div className="text-[10px] text-slate-500 mt-1">
              <strong>Target:</strong> {c.targetText}
            </div>
            {c.status !== "PASS" && (
              <div className="mt-1.5 pt-1.5 border-t border-black/10 grid grid-cols-1 gap-1 text-[10px]">
                {c.howToFix && (
                  <div className="bg-white/80 border border-teal-200 rounded px-2 py-1 text-teal-900 font-semibold">
                    → How to fix: {c.howToFix}
                  </div>
                )}
                <div className="text-amber-900">
                  <strong>If too low:</strong> {c.ifTooLow}
                </div>
                <div className="text-red-900">
                  <strong>If too high:</strong> {c.ifTooHigh}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LiveViscosityGuardrailsPanel(props: LiveViscosityGuardrailsPanelProps) {
  const [usbOpen, setUsbOpen] = useState(false);

  // Standalone state (for /viscosity-guide)
  const [profileMode, setProfileMode] = useState<ViscosityProfileMode>("finishedOrganic");
  const [spindle, setSpindle] = useState<"RH2" | "RH3" | "RH4" | "RH5" | "RH6" | "RH7">("RH4");
  const [tempC, setTempC] = useState<number | null>(25.5);
  const [batchSizeG, setBatchSizeG] = useState<number>(100);
  const [preGelConcPct, setPreGelConcPct] = useState<number>(8);

  const [v10, setV10] = useState<number | null>(3480);
  const [tq10, setTq10] = useState<number | null>(17.4);
  const [v20, setV20] = useState<number | null>(2230);
  const [tq20, setTq20] = useState<number | null>(22.3);
  const [v30, setV30] = useState<number | null>(1726);
  const [tq30, setTq30] = useState<number | null>(25.9);
  const [v50, setV50] = useState<number | null>(1316);
  const [tq50, setTq50] = useState<number | null>(32.9);
  const [v100, setV100] = useState<number | null>(913.6);
  const [tq100, setTq100] = useState<number | null>(45.7);

  const [visco0h10Rpm, setVisco0h10Rpm] = useState<number | null>(null);
  const [roomKu, setRoomKu] = useState<number | null>(82);
  const [coldKu, setColdKu] = useState<number | null>(108);
  const [hotKu, setHotKu] = useState<number | null>(65);
  const [agedTop10, setAgedTop10] = useState<number | null>(null);
  const [agedBottom10, setAgedBottom10] = useState<number | null>(null);
  const [recovery10, setRecovery10] = useState<number | null>(null);
  const [paintDropKu, setPaintDropKu] = useState<number | null>(null);
  const [showAdvancedInputs, setShowAdvancedInputs] = useState(false);

  const evalInput: ViscosityEvaluationInput = useMemo(() => {
    if (props.modeType === "embedded") {
      const o = props.outputs;
      const activeScan = o.visco24h?.points?.some((p) => p.viscMpas != null)
        ? o.visco24h
        : o.visco0h;
      const v010 = o.visco0h?.points?.find((p) => p.rpm === 10)?.viscMpas ?? null;
      const has24h = Boolean(o.visco24h?.points?.some((p) => p.viscMpas != null));

      return {
        mode: props.profileMode,
        spindle: activeScan?.spindle || "RH4",
        tempC: activeScan?.tempC ?? o.stormerRoomTempC ?? 25,
        points: activeScan?.points || [],
        visco0h10Rpm: has24h ? v010 : null,
        roomKu: o.stormerRoomKu,
        coldKu: o.stormerColdKu,
        hotKu: o.stormerHotKu,
        agedTop10Rpm: o.ovenTop10Rpm ?? o.idle72hTop10Rpm ?? o.idle48hTop10Rpm,
        agedBottom10Rpm: o.ovenBottom30Decant10Rpm,
        recovery10Rpm: o.ovenRecovery30sStir10Rpm,
        ovenWeightLossG: o.ovenWeightLossG,
        basePaintKuDrop: o.basePaintKuDrop,
        openCup24hShiftPct: o.openCup24hShiftPct,
        a3MaxShotErrorPct: o.a3MaxShotErrorPct,
        batchSizeG: props.batchSizeG ?? 100,
        preGelConcPct: props.preGelConcPct ?? 8,
      };
    }

    return {
      mode: profileMode,
      spindle,
      tempC,
      points: [
        { rpm: 10, viscMpas: v10, torquePct: tq10 },
        { rpm: 20, viscMpas: v20, torquePct: tq20 },
        { rpm: 30, viscMpas: v30, torquePct: tq30 },
        { rpm: 50, viscMpas: v50, torquePct: tq50 },
        { rpm: 100, viscMpas: v100, torquePct: tq100 },
      ],
      visco0h10Rpm,
      roomKu,
      coldKu,
      hotKu,
      agedTop10Rpm: agedTop10,
      agedBottom10Rpm: agedBottom10,
      recovery10Rpm: recovery10,
      basePaintKuDrop: paintDropKu,
      batchSizeG,
      preGelConcPct,
    };
  }, [
    props,
    profileMode,
    spindle,
    tempC,
    v10,
    tq10,
    v20,
    tq20,
    v30,
    tq30,
    v50,
    tq50,
    v100,
    tq100,
    visco0h10Rpm,
    roomKu,
    coldKu,
    hotKu,
    agedTop10,
    agedBottom10,
    recovery10,
    paintDropKu,
    batchSizeG,
    preGelConcPct,
  ]);

  const evalData = useMemo(() => evaluateViscosity(evalInput), [evalInput]);

  const handleUsbImport = (payload: ViscoQcImportPayload) => {
    const pts = payload.scan.points;
    const g = (rpm: number) => pts.find((p) => p.rpm === rpm);
    setSpindle(payload.scan.spindle);
    setTempC(payload.manualTempC);
    if (payload.targetSlot === "visco0h") {
      setVisco0h10Rpm(g(10)?.viscMpas ?? null);
    } else if (
      payload.targetSlot === "ovenTop10Rpm" ||
      payload.targetSlot === "idle48hTop10Rpm" ||
      payload.targetSlot === "idle72hTop10Rpm"
    ) {
      setAgedTop10(payload.single10RpmValue);
      setShowAdvancedInputs(true);
    } else if (payload.targetSlot === "ovenBottom30Decant10Rpm") {
      setAgedBottom10(payload.single10RpmValue);
      setShowAdvancedInputs(true);
    } else if (payload.targetSlot === "ovenRecovery30sStir10Rpm") {
      setRecovery10(payload.single10RpmValue);
      setShowAdvancedInputs(true);
    } else {
      setV10(g(10)?.viscMpas ?? null);
      setTq10(g(10)?.torquePct ?? null);
      setV20(g(20)?.viscMpas ?? null);
      setTq20(g(20)?.torquePct ?? null);
      setV30(g(30)?.viscMpas ?? null);
      setTq30(g(30)?.torquePct ?? null);
      setV50(g(50)?.viscMpas ?? null);
      setTq50(g(50)?.torquePct ?? null);
      setV100(g(100)?.viscMpas ?? null);
      setTq100(g(100)?.torquePct ?? null);
    }
  };

  return (
    <div className="bg-white border-2 border-indigo-200 rounded-xl shadow-sm overflow-hidden">
      {/* Dark Guardrails Header (Matches Live Expanded Guardrails) */}
      <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4 text-teal-400" />
          {props.modeType === "standalone"
            ? props.title || "Live Viscosity Guardrails & Trim Calculator"
            : "Live Viscosity & Rheology Guardrails"}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-bold">
          {props.modeType === "standalone" && (
            <button
              type="button"
              onClick={() => setUsbOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer mr-1"
            >
              <Usb className="w-3 h-3" /> Pull ViscoQC USB
            </button>
          )}
          {evalData.failCount > 0 && (
            <span className="bg-red-500 text-white px-2 py-0.5 rounded-full">
              {evalData.failCount} FAIL
            </span>
          )}
          {evalData.warnCount > 0 && (
            <span className="bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
              {evalData.warnCount} WARN
            </span>
          )}
          <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-full">
            {evalData.passCount} PASS
          </span>
        </div>
      </div>

      <div className="p-4 space-y-4 text-xs">
        {props.modeType === "standalone" && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-3">
            {/* Top Controls + Presets */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={profileMode}
                  onChange={(e) => setProfileMode(e.target.value as ViscosityProfileMode)}
                  className="border border-indigo-300 rounded-lg px-2.5 py-1.5 bg-white font-bold text-indigo-950"
                >
                  <option value="finishedOrganic">Finished POS Colorant (Organics / Black / 25%)</option>
                  <option value="finishedOxide">Finished Heavy Iron Oxide (PY42 / PR101)</option>
                  <option value="extender40">Neat 40% Talc Universal Base Drum</option>
                  <option value="lowTint1pct">1–5% Low-Tint Canister</option>
                </select>
                <select
                  value={spindle}
                  onChange={(e) => setSpindle(e.target.value as typeof spindle)}
                  className="border border-slate-300 rounded-lg px-2 py-1.5 bg-white font-semibold"
                >
                  {["RH2", "RH3", "RH4", "RH5", "RH6", "RH7"].map((s) => (
                    <option key={s} value={s}>
                      Spindle {s}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1 border border-slate-300 rounded-lg px-2 py-1 bg-white">
                  <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                  <input
                    type="number"
                    step="0.5"
                    value={nStr(tempC)}
                    onChange={(e) => setTempC(parseN(e.target.value))}
                    className="w-12 font-mono font-bold outline-none"
                  />
                  <span className="text-slate-500">°C</span>
                </label>
                <label className="inline-flex items-center gap-1 border border-slate-300 rounded-lg px-2 py-1 bg-white">
                  <FlaskConical className="w-3.5 h-3.5 text-teal-600" />
                  <input
                    type="number"
                    value={batchSizeG}
                    onChange={(e) => setBatchSizeG(Math.max(10, Number(e.target.value) || 100))}
                    className="w-14 font-mono font-bold outline-none"
                  />
                  <span className="text-slate-500">g</span>
                </label>
              </div>

              {/* Real Benchmark Presets */}
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMode("extender40");
                    setSpindle("RH4");
                    setTempC(30);
                    setV10(4560); setTq10(22.8);
                    setV20(2780); setTq20(27.8);
                    setV30(2106); setTq30(31.6);
                    setV50(1544); setTq50(38.6);
                    setV100(1074); setTq100(53.7);
                    setRoomKu(null); setColdKu(null); setHotKu(null);
                  }}
                  className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold cursor-pointer"
                >
                  40% 2 µm (83 MCB)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMode("extender40");
                    setSpindle("RH4");
                    setTempC(30);
                    setV10(3640); setTq10(18.2);
                    setV20(2280); setTq20(22.8);
                    setV30(1753); setTq30(26.3);
                    setV50(1284); setTq50(32.1);
                    setV100(891.6); setTq100(44.6);
                    setRoomKu(null); setColdKu(null); setHotKu(null);
                  }}
                  className="px-2 py-1 rounded bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 font-bold cursor-pointer"
                >
                  40% 5 µm 2050N (84 MCB)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMode("finishedOrganic");
                    setSpindle("RH4");
                    setTempC(25.5);
                    setV10(3480); setTq10(17.4);
                    setV20(2230); setTq20(22.3);
                    setV30(1726); setTq30(25.9);
                    setV50(1316); setTq50(32.9);
                    setV100(913.6); setTq100(45.7);
                    setRoomKu(82); setColdKu(108); setHotKu(65);
                  }}
                  className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-indigo-900 font-bold cursor-pointer"
                >
                  Asian Paints 63 Deep Blue
                </button>
              </div>
            </div>

            {/* Speed Points Row (10, 20, 30, 50, 100 rpm) + Stormer KU */}
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-8 gap-2">
              {[
                { label: "10 rpm", v: v10, setV: setV10, t: tq10, setT: setTq10 },
                { label: "20 rpm", v: v20, setV: setV20, t: tq20, setT: setTq20 },
                { label: "30 rpm", v: v30, setV: setV30, t: tq30, setT: setTq30 },
                { label: "50 rpm", v: v50, setV: setV50, t: tq50, setT: setTq50 },
                { label: "100 rpm", v: v100, setV: setV100, t: tq100, setT: setTq100 },
              ].map((s) => (
                <div key={s.label} className="bg-white border border-indigo-200 rounded-lg p-1.5 space-y-1">
                  <div className="text-[10px] font-bold text-indigo-900 text-center">{s.label}</div>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="mPa·s"
                    value={nStr(s.v)}
                    onChange={(e) => s.setV(parseN(e.target.value))}
                    className="w-full border border-slate-300 rounded px-1.5 py-0.5 font-mono text-[11px]"
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Tq%"
                    value={nStr(s.t)}
                    onChange={(e) => s.setT(parseN(e.target.value))}
                    className="w-full border border-slate-200 rounded px-1.5 py-0.5 font-mono text-[10px]"
                  />
                </div>
              ))}

              <div className="bg-white border border-slate-200 rounded-lg p-1.5 space-y-1">
                <div className="text-[10px] font-bold text-slate-700 text-center">Room KU</div>
                <input
                  type="number"
                  step="0.5"
                  placeholder="70–85"
                  value={nStr(roomKu)}
                  onChange={(e) => setRoomKu(parseN(e.target.value))}
                  className="w-full border border-slate-300 rounded px-1.5 py-1 font-mono font-bold text-[11px]"
                />
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-1.5 space-y-1">
                <div className="text-[10px] font-bold text-sky-900 text-center">Cold &lt;20°C</div>
                <input
                  type="number"
                  step="0.5"
                  placeholder="≤ 120 KU"
                  value={nStr(coldKu)}
                  onChange={(e) => setColdKu(parseN(e.target.value))}
                  className="w-full border border-slate-300 rounded px-1.5 py-1 font-mono font-bold text-[11px]"
                />
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-1.5 space-y-1">
                <div className="text-[10px] font-bold text-amber-900 text-center">Hot 50°C</div>
                <input
                  type="number"
                  step="0.5"
                  placeholder="≥ 60 KU"
                  value={nStr(hotKu)}
                  onChange={(e) => setHotKu(parseN(e.target.value))}
                  className="w-full border border-slate-300 rounded px-1.5 py-1 font-mono font-bold text-[11px]"
                />
              </div>
            </div>

            {/* Optional 0h / Oven / Downstream toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvancedInputs((v) => !v)}
                className="text-[11px] font-bold text-indigo-700 hover:underline cursor-pointer flex items-center gap-1"
              >
                <Activity className="w-3.5 h-3.5" />
                {showAdvancedInputs
                  ? "Hide 0 h WBS Build / Oven Aging / Paint Drop Inputs ▲"
                  : "+ Optional: Add 0 h WBS Build, 7-Day Oven Top/Bottom/Recovery & Paint Drop Inputs ▼"}
              </button>

              {showAdvancedInputs && (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-6 gap-2 bg-white border border-slate-200 rounded-lg p-2.5">
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold">0 h Cooled 10 rpm</span>
                    <input
                      type="number"
                      value={nStr(visco0h10Rpm)}
                      onChange={(e) => setVisco0h10Rpm(parseN(e.target.value))}
                      className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold">Aged Top 10 rpm</span>
                    <input
                      type="number"
                      value={nStr(agedTop10)}
                      onChange={(e) => setAgedTop10(parseN(e.target.value))}
                      className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold">Aged Btm 10 rpm</span>
                    <input
                      type="number"
                      value={nStr(agedBottom10)}
                      onChange={(e) => setAgedBottom10(parseN(e.target.value))}
                      className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold">30s Stir Recovery</span>
                    <input
                      type="number"
                      value={nStr(recovery10)}
                      onChange={(e) => setRecovery10(parseN(e.target.value))}
                      className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold">Base Paint Drop (KU)</span>
                    <input
                      type="number"
                      step="0.5"
                      value={nStr(paintDropKu)}
                      onChange={(e) => setPaintDropKu(parseN(e.target.value))}
                      className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold">Pre-Gel Conc %</span>
                    <input
                      type="number"
                      step="0.5"
                      value={preGelConcPct}
                      onChange={(e) => setPreGelConcPct(Number(e.target.value) || 8)}
                      className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        <ViscosityGuardrailsCards
          evalData={evalData}
          batchSizeG={evalInput.batchSizeG}
          preGelConcPct={evalInput.preGelConcPct}
          tempC={evalInput.tempC}
        />
      </div>

      {props.modeType === "standalone" && (
        <ViscoQcUsbModal
          open={usbOpen}
          onClose={() => setUsbOpen(false)}
          mode="experiments"
          defaultTarget="visco24h"
          onApplyImport={handleUsbImport}
        />
      )}
    </div>
  );
}
