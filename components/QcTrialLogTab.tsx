"use client";

import { QC_TESTS } from "@/lib/colorantsData";
import { CheckCircle2, ClipboardList, Download, Trash2 } from "lucide-react";

export interface SavedBatch {
  id: string;
  date: string;
  pigmentCode: string;
  pigmentName: string;
  batchSizeG: number;
  talcGrade: string;
  coHumectantType: string;
  pigmentPct: number;
  talcPct: number;
  bentonePct: number;
  deltaSPct: number;
  naohPct: number;
  peg400Pct: number;
  coHumPct: number;
  waterPct: number;
  status: string;
  pH: string;
  viscosity: string;
  hegman: string;
  notes: string;
}

interface QcTrialLogTabProps {
  qcStates: Record<string, { status: "PENDING" | "PASS" | "FAIL"; note: string }>;
  onUpdateQc: (id: string, status: "PENDING" | "PASS" | "FAIL", note: string) => void;
  batches: SavedBatch[];
  onUpdateBatchField: (id: string, field: "pH" | "viscosity" | "hegman" | "notes", value: string) => void;
  onDeleteBatch: (id: string) => void;
}

export default function QcTrialLogTab({
  qcStates,
  onUpdateQc,
  batches,
  onUpdateBatchField,
  onDeleteBatch,
}: QcTrialLogTabProps) {
  const exportCsv = () => {
    const headers = [
      "Date",
      "Pigment",
      "BatchSize(g)",
      "TalcGrade",
      "CoHumectant",
      "Pig%",
      "Talc%",
      "WBS%",
      "DELTA-S%",
      "NaOH25%",
      "PEG400%",
      "CoHum%",
      "Water%",
      "RuleCheck",
      "pH",
      "Viscosity(KU/cP)",
      "Hegman(um)",
      "Notes",
    ];
    const rows = batches.map((b) => [
      b.date,
      `${b.pigmentCode} ${b.pigmentName}`,
      b.batchSizeG,
      b.talcGrade,
      b.coHumectantType,
      b.pigmentPct,
      b.talcPct,
      b.bentonePct,
      b.deltaSPct,
      b.naohPct,
      b.peg400Pct,
      b.coHumPct,
      b.waterPct,
      b.status,
      b.pH,
      b.viscosity,
      b.hegman,
      `"${(b.notes || "").replaceAll('"', '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "POS_Colorants_Trial_Log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 5 Mandatory QC Tests */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <h2 className="font-semibold text-sm">
            5 Mandatory Lab QC Tests Before Loading Into a POS Machine
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {QC_TESTS.map((t) => {
            const st = qcStates[t.id] || { status: "PENDING", note: "" };
            return (
              <div key={t.id} className="p-4 flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1">
                  <div className="text-sm font-bold text-slate-900">{t.title}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{t.method}</div>
                  <div className="text-xs text-teal-800 font-medium mt-1">Target: {t.target}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {(["PENDING", "PASS", "FAIL"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => onUpdateQc(t.id, s, st.note)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md border transition cursor-pointer ${
                        st.status === s
                          ? s === "PASS"
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : s === "FAIL"
                            ? "bg-red-600 text-white border-red-600"
                            : "bg-slate-700 text-white border-slate-700"
                          : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Lab observation..."
                  value={st.note}
                  onChange={(e) => onUpdateQc(t.id, st.status, e.target.value)}
                  className="md:w-56 text-xs border border-slate-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Batch Trial Log */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-teal-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-teal-200" />
            <h2 className="font-semibold text-sm">
              Saved Lab Batch Trial Log ({batches.length})
            </h2>
          </div>
          {batches.length > 0 && (
            <button
              onClick={exportCsv}
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-medium px-3 py-1 rounded-md transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}
        </div>
        {batches.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No batches saved yet. Go to <strong>Formulator Studio</strong> and click{" "}
            <strong>Save Batch to Trial Log</strong> to record your recipes here (saved in your browser automatically).
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                  <th className="py-2 px-3">Date / Pigment</th>
                  <th className="py-2 px-2">Size</th>
                  <th className="py-2 px-2">Pig / Talc / WBS</th>
                  <th className="py-2 px-2">DS / NaOH</th>
                  <th className="py-2 px-2">PEG / Co-Hum</th>
                  <th className="py-2 px-2">Check</th>
                  <th className="py-2 px-2">pH</th>
                  <th className="py-2 px-2">KU / cP</th>
                  <th className="py-2 px-2">Hegman (µm)</th>
                  <th className="py-2 px-2">Notes</th>
                  <th className="py-2 px-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 align-middle">
                    <td className="py-2 px-3">
                      <div className="font-bold text-slate-900">
                        {b.pigmentCode} — {b.pigmentName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {b.date} · {b.talcGrade}
                      </div>
                    </td>
                    <td className="py-2 px-2 font-mono">{b.batchSizeG}g</td>
                    <td className="py-2 px-2 font-mono">
                      {b.pigmentPct} / {b.talcPct} / {b.bentonePct}%
                    </td>
                    <td className="py-2 px-2 font-mono">
                      {b.deltaSPct} / {b.naohPct}%
                    </td>
                    <td className="py-2 px-2 font-mono">
                      {b.peg400Pct} / {b.coHumPct}%
                    </td>
                    <td className="py-2 px-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          b.status.includes("FAIL")
                            ? "bg-red-100 text-red-800"
                            : b.status.includes("WARN")
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-2 px-1">
                      <input
                        className="w-14 border border-slate-300 rounded px-1.5 py-1 text-xs"
                        placeholder="8.4"
                        value={b.pH}
                        onChange={(e) => onUpdateBatchField(b.id, "pH", e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-1">
                      <input
                        className="w-16 border border-slate-300 rounded px-1.5 py-1 text-xs"
                        placeholder="70 KU"
                        value={b.viscosity}
                        onChange={(e) => onUpdateBatchField(b.id, "viscosity", e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-1">
                      <input
                        className="w-14 border border-slate-300 rounded px-1.5 py-1 text-xs"
                        placeholder="< 8"
                        value={b.hegman}
                        onChange={(e) => onUpdateBatchField(b.id, "hegman", e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-1">
                      <input
                        className="w-36 border border-slate-300 rounded px-1.5 py-1 text-xs"
                        placeholder="Next tweak..."
                        value={b.notes}
                        onChange={(e) => onUpdateBatchField(b.id, "notes", e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-2">
                      <button
                        onClick={() => onDeleteBatch(b.id)}
                        className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                        title="Delete row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
