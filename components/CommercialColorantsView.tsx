"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  Database,
  ExternalLink,
  FileJson,
  FileText,
  FlaskConical,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Thermometer,
  Trash2,
  Upload,
  Usb,
  X,
} from "lucide-react";
import AppNavbar from "./AppNavbar";
import ViscoQcUsbModal from "./ViscoQcUsbModal";
import CommercialViscoComparePanel from "./CommercialViscoComparePanel";
import CommercialReflectanceOverlay from "./CommercialReflectanceOverlay";
import { SpectroBridgeRunner } from "./SpectroStabilityPanel";
import {
  buildCommercialReferenceMatrix,
  pickBestCompleteCommercialScan,
  resolveCommercialScanAtTemp,
} from "@/lib/commercialReferenceGuide";
import {
  computeTwoTempCalibration,
  computeViscoQcDerivatives,
  formatDurationCompact,
} from "@/lib/viscoQcSerialParser";
import {
  STANDARD_VISCOQC_RPMS,
  type CommercialColorantRecord,
  type CommercialColorFamily,
  type OpticalStabilityReport,
  type R2Attachment,
  type ViscoQcScan,
} from "@/lib/experimentTypes";

const COLOR_FAMILIES: ReadonlyArray<CommercialColorFamily> = [
  "Reds",
  "Yellows",
  "Blues & Violets",
  "Greens",
  "Blacks",
  "Whites (TiO2)",
  "Extender / Other",
];

const GROUP_STYLES: Record<CommercialColorFamily, { bg: string; border: string; desc: string }> = {
  Reds: {
    bg: "bg-rose-50",
    border: "border-rose-200",
    desc: "Inorganic Red Oxide (PR101 SG ~5.1) + Organic Reds (PR112, PR122, PR254).",
  },
  Yellows: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    desc: "Yellow Oxide (PY42 SG ~4.0) + Fast / Organic Yellows (PY74, PY83, PY138).",
  },
  "Blues & Violets": {
    bg: "bg-blue-50",
    border: "border-blue-200",
    desc: "Phthalo Blue (PB15:1, PB15:3) & Carbazole Violet (PV23).",
  },
  Greens: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    desc: "Phthalo Green (PG7 / PG36).",
  },
  Blacks: {
    bg: "bg-slate-100",
    border: "border-slate-300",
    desc: "Carbon Black (PBk7) high surface-area POS benchmarks.",
  },
  "Whites (TiO2)": {
    bg: "bg-sky-50",
    border: "border-sky-200",
    desc: "Rutile Titanium Dioxide (PW6) white POS colorants.",
  },
  "Extender / Other": {
    bg: "bg-teal-50",
    border: "border-teal-200",
    desc: "Commercial POS Extender bases, Raw Umbers, or special bases.",
  },
};

const EMPTY_FORM = (): Partial<CommercialColorantRecord> => ({
  code: "",
  brand: "Asian Paints",
  productName: "",
  colorFamily: "Reds",
  pigmentIndex: "PR101",
  batchNumber: "",
  mfgDate: "",
  acquiredDate: new Date().toISOString().slice(0, 10),
  tdsPigmentPct: "",
  tdsSolidsPct: "",
  tdsDensityRange: "",
  tdsPhRange: "",
  tdsViscositySpec: "",
  sdsHighlights: "",
  safetyAndHandlingNotes: "",
  measuredSg: null,
  measuredPh: null,
  measuredSolidsPct: null,
  measuredPigmentPct: null,
  hegmanUnits: null,
  hegmanUm: null,
  viscoScans: [],
  attachments: [],
});

export default function CommercialColorantsView() {
  const [items, setItems] = useState<CommercialColorantRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [familyFilter, setFamilyFilter] = useState<"ALL" | CommercialColorFamily>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [guideTempC, setGuideTempC] = useState<number>(25);
  const [showMasterVisco, setShowMasterVisco] = useState(false);
  const [showMasterSpectro, setShowMasterSpectro] = useState(false);

  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineDraft, setInlineDraft] = useState<Partial<CommercialColorantRecord> | null>(null);
  const [inlineSaving, setInlineSaving] = useState(false);

  const [rowUploadingId, setRowUploadingId] = useState<string | null>(null);
  const [rowUploadTag, setRowUploadTag] = useState<Record<string, R2Attachment["tag"]>>({});

  const [editingRecord, setEditingRecord] = useState<Partial<CommercialColorantRecord> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [uploadTag, setUploadTag] = useState<R2Attachment["tag"]>("TDS");

  // USB ViscoQC Modal (either adding straight into an open Detail colorant OR into Editing modal)
  const [viscoUsbOpen, setViscoUsbOpen] = useState(false);
  const [usbTargetItemId, setUsbTargetItemId] = useState<string | null>(null);

  // 2-Point thermal calibration selector inside Detail modal
  const [calIdxA, setCalIdxA] = useState(0);
  const [calIdxB, setCalIdxB] = useState(1);
  const [savingThermal, setSavingThermal] = useState(false);

  const loadColorants = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/commercial-colorants", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load commercial colorants");
      setItems(data.items || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load commercial colorants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadColorants();
  }, []);

  // Stacked Escape key handling
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (viscoUsbOpen) return;
      if (editingRecord) {
        setEditingRecord(null);
      } else if (selectedId) {
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viscoUsbOpen, editingRecord, selectedId]);

  useEffect(() => {
    setCalIdxA(0);
    setCalIdxB(1);
  }, [selectedId]);

  const activeItem = useMemo(
    () => items.find((i) => i._id === selectedId) || null,
    [items, selectedId]
  );

  const guideRows = useMemo(
    () => buildCommercialReferenceMatrix(items, guideTempC),
    [items, guideTempC]
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (familyFilter !== "ALL" && item.colorFamily !== familyFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.code.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.productName.toLowerCase().includes(q) ||
          item.pigmentIndex.toLowerCase().includes(q) ||
          item.batchNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, familyFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = items.length;
    const withVisco = items.filter((c) =>
      c.viscoScans?.some((s) => s.points?.some((p) => p.viscMpas != null))
    ).length;
    const totalViscoRuns = items.reduce(
      (sum, c) => sum + (c.viscoScans?.filter((s) => s.points?.some((p) => p.viscMpas != null)).length || 0),
      0
    );
    const withSpectro = items.filter((c) => Boolean(c.opticalReport?.day0)).length;
    return { total, withVisco, totalViscoRuns, withSpectro };
  }, [items]);

  const openCreate = (family: CommercialColorFamily = "Reds") => {
    setIsCreating(true);
    setEditingRecord({ ...EMPTY_FORM(), colorFamily: family });
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const openEdit = (item: CommercialColorantRecord) => {
    setIsCreating(false);
    setEditingRecord(JSON.parse(JSON.stringify(item)));
    setErrorMsg(null);
    setStatusMsg(null);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const url = isCreating
        ? "/api/commercial-colorants"
        : `/api/commercial-colorants/${editingRecord._id}`;
      const method = isCreating ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingRecord),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save commercial colorant");

      setStatusMsg(
        `Saved ${data.item.brand} ${data.item.code} to MongoDB + benchmark.json in Cloudflare R2.`
      );
      setEditingRecord(null);
      if (data.item?._id) setSelectedId(data.item._id);
      await loadColorants();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecord = async (item: CommercialColorantRecord) => {
    if (!item._id) return;
    if (
      !window.confirm(
        `Delete commercial benchmark "${item.brand} ${item.code} (${item.productName})" and all its R2 files?`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/commercial-colorants/${item._id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Delete failed");
      }
      if (selectedId === item._id) setSelectedId(null);
      setStatusMsg(`Deleted ${item.brand} ${item.code}.`);
      await loadColorants();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const saveInlineEdit = async (item: CommercialColorantRecord) => {
    if (!inlineDraft || !item._id) return;
    setInlineSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/commercial-colorants/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inlineDraft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Quick update failed");
      setInlineEditId(null);
      setInlineDraft(null);
      setStatusMsg(`Updated ${item.code} in MongoDB + R2.`);
      await loadColorants();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Inline update failed");
    } finally {
      setInlineSaving(false);
    }
  };

  const handleFileUpload = async (
    files: FileList | null,
    targetItem?: CommercialColorantRecord,
    forcedTag?: R2Attachment["tag"]
  ) => {
    if (!files || !files.length) return;
    const entitySlug = targetItem?.slug || editingRecord?.slug || `${editingRecord?.brand || "mkt"}-${editingRecord?.code || "color"}`;
    const tagToUse = forcedTag || (targetItem?._id ? rowUploadTag[targetItem._id] : uploadTag) || "TDS";

    if (targetItem) setRowUploadingId(targetItem._id || null);
    else setUploading(true);
    setErrorMsg(null);

    try {
      const uploadedList: R2Attachment[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folderType", "commercial-colorants");
        fd.append("entitySlug", entitySlug.toLowerCase().replace(/[^a-z0-9._-]+/g, "-"));
        fd.append("tag", tagToUse);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Failed uploading ${file.name}`);
        uploadedList.push(data.attachment);
      }

      if (targetItem?._id) {
        const nextAttachments = [...(targetItem.attachments || []), ...uploadedList];
        const saveRes = await fetch(`/api/commercial-colorants/${targetItem._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attachments: nextAttachments }),
        });
        const saveData = await saveRes.json();
        if (!saveRes.ok) throw new Error(saveData.error || "Failed saving attachment metadata");
        setStatusMsg(`Uploaded ${uploadedList.length} ${tagToUse} file(s) for ${targetItem.code} to R2 & MongoDB.`);
        await loadColorants();
      } else if (editingRecord) {
        setEditingRecord((prev) =>
          prev ? { ...prev, attachments: [...(prev.attachments || []), ...uploadedList] } : prev
        );
        setStatusMsg(`Uploaded ${uploadedList.length} ${tagToUse} file(s) to Cloudflare R2.`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setRowUploadingId(null);
      setUploading(false);
    }
  };

  const handleAppendViscoScan = async (itemId: string, newScan: ViscoQcScan) => {
    const target = items.find((i) => i._id === itemId);
    if (!target) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const nextScans = [...(target.viscoScans || []), newScan];
      const res = await fetch(`/api/commercial-colorants/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          viscoScans: nextScans,
          batchNumber: newScan.batchNo || target.batchNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed saving ViscoQC scan");
      setStatusMsg(
        `Appended ViscoQC scan (${newScan.spindle} · ${newScan.tempC ?? "?"}°C) to ${target.brand} ${target.code} (${nextScans.length} total scans).`
      );
      await loadColorants();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed appending ViscoQC scan");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteViscoScan = async (item: CommercialColorantRecord, scanIdx: number) => {
    if (!item._id) return;
    if (!window.confirm("Remove this ViscoQC temperature/batch scan from this commercial benchmark?")) return;
    const nextScans = (item.viscoScans || []).filter((_, idx) => idx !== scanIdx);
    try {
      const res = await fetch(`/api/commercial-colorants/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ viscoScans: nextScans }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed deleting scan");
      setStatusMsg(`Removed scan #${scanIdx + 1} from ${item.code}.`);
      await loadColorants();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed deleting scan");
    }
  };

  const handleSaveThermalProfile = async (
    item: CommercialColorantRecord,
    profile: CommercialColorantRecord["thermalProfile"]
  ) => {
    if (!item._id) return;
    setSavingThermal(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/commercial-colorants/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thermalProfile: profile }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed saving thermal calibration");
      setStatusMsg(
        profile
          ? `Saved 2-Temp thermal calibration (${profile.refTemp1C}°C ↔ ${profile.refTemp2C}°C) for ${item.brand} ${item.code}.`
          : `Cleared custom thermal calibration for ${item.brand} ${item.code}.`
      );
      await loadColorants();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Thermal calibration failed");
    } finally {
      setSavingThermal(false);
    }
  };

  const handleSaveOpticalReport = async (
    item: CommercialColorantRecord,
    report: OpticalStabilityReport
  ) => {
    if (!item._id) return;
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/commercial-colorants/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opticalReport: report }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed saving spectrophotometer data");
      setStatusMsg(
        `Saved Kc-spectro Reflectance & K/S benchmark for ${item.brand} ${item.code} → MongoDB + R2.`
      );
      await loadColorants();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed saving optical report");
    }
  };

  const usbActiveTargetItem = usbTargetItemId
    ? items.find((i) => i._id === usbTargetItemId) || null
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppNavbar
        activeSection="commercial-colorants"
        subtitle="Commercial Machine Colorants · Multi-Spindle ViscoQC + Pigment Index + Spectrophotometer Library"
      />

      <main className="max-w-[1440px] mx-auto px-3 sm:px-6 py-5 space-y-5">
        {/* Top Hero Banner */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-950 text-white text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Commercial Machine Colorants
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-bold font-mono">
                {stats.total} Market Items ({items.filter((i) => i.colorFamily !== "Extender / Other").length} Colorants · {items.filter((i) => i.colorFamily === "Extender / Other").length} Extenders) · {stats.totalViscoRuns} ViscoQC Scans
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Commercial Machine Colorants — Pigment Index, Multi-Spindle ViscoQC 300 &amp; Benchmark Library
            </h1>
            <p className="text-xs text-slate-600 max-w-4xl">
              Dedicated benchmark registry for commercial ready-to-use POS machine colorants (such as <strong>Rangsangam PR 112</strong> and <strong>Asian Paints 63 ap Deep Blue PB15:3</strong>) stored in MongoDB (<code>commercial_colorants</code>) + Cloudflare R2. Powers your{" "}
              <strong>Market Live</strong> LSV / MSV / HSV target corridors across the app.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openCreate("Reds")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Commercial Machine Colorant
            </button>
            <button
              type="button"
              onClick={loadColorants}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>
        </div>

        {(errorMsg || statusMsg) && (
          <div className="space-y-2">
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-2.5 text-xs flex items-center justify-between">
                <span>{errorMsg}</span>
                <button type="button" onClick={() => setErrorMsg(null)} className="cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            {statusMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-2.5 text-xs flex items-center justify-between">
                <span>{statusMsg}</span>
                <button type="button" onClick={() => setStatusMsg(null)} className="cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quick Inventory: All Commercial Machine Colorants On File */}
        {items.filter((i) => i.colorFamily !== "Extender / Other").length > 0 && (
          <section className="bg-white border border-rose-200 rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Commercial Machine Colorants on File ({items.filter((i) => i.colorFamily !== "Extender / Other").length})
                </h2>
              </div>
              <span className="text-[11px] text-slate-500">
                Click any card to open its full multi-spindle ViscoQC readings, torque %, Power-Law n &amp; thermal curve
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {items
                .filter((i) => i.colorFamily !== "Extender / Other")
                .map((cc) => {
                  const scans = (cc.viscoScans || []).filter((s) =>
                    s.points?.some((p) => p.viscMpas != null)
                  );
                  const isSel = selectedId === cc._id;
                  return (
                    <button
                      key={cc._id || cc.slug}
                      type="button"
                      onClick={() => setSelectedId(cc._id || null)}
                      className={`text-left rounded-xl border p-3.5 transition cursor-pointer space-y-2 ${
                        isSel
                          ? "border-teal-600 bg-teal-50/40 ring-2 ring-teal-200"
                          : "border-slate-200 bg-slate-50/50 hover:border-indigo-400 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10.5px] font-bold uppercase tracking-wide text-slate-500">
                            {cc.brand} · {cc.colorFamily}
                          </div>
                          <div className="font-bold text-slate-900 text-sm">
                            {cc.productName}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-900 text-white font-mono text-[11px] font-bold shrink-0">
                          {cc.pigmentIndex || "—"}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-600">
                        <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-800">
                          {cc.code}
                        </span>
                        <span>SG: {cc.measuredSg ?? "—"}</span>
                        <span>·</span>
                        <span>{scans.length} ViscoQC run{scans.length === 1 ? "" : "s"}</span>
                      </div>
                      {scans.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-slate-200/80">
                          {scans.map((sc, idx) => {
                            const p10 = sc.points.find((p) => p.rpm === 10)?.viscMpas;
                            const p100 = sc.points.find((p) => p.rpm === 100)?.viscMpas;
                            const maxValidPt = [...sc.points].reverse().find((p) => p.viscMpas != null);
                            return (
                              <div
                                key={`${sc.sampleUid || idx}-${idx}`}
                                className="flex items-center justify-between text-[11px] font-mono bg-white border border-slate-200 rounded px-2 py-1"
                              >
                                <span className="text-slate-700 truncate">
                                  {sc.sampleUid ? `UID ${sc.sampleUid} · ` : ""}
                                  <strong>{sc.spindle}</strong> @ {sc.tempC ?? "?"}°C
                                </span>
                                <span className="font-bold text-slate-950 shrink-0 ml-2">
                                  {p10 ?? "—"} →{" "}
                                  {p100 != null
                                    ? `${p100}`
                                    : maxValidPt
                                      ? `${maxValidPt.viscMpas} @${maxValidPt.rpm} (>>>)`
                                      : "—"}{" "}
                                  mPa·s
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </button>
                  );
                })}
            </div>
          </section>
        )}

        {/* Section 1: POS Target Viscosity Reference Matrix by Color Family & Temperature */}
        <div className="bg-white border border-indigo-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
              <Thermometer className="w-4 h-4 text-sky-300" />
              <span>POS Target Viscosity Matrix (What Readings Should Your Colorants Hit @ {guideTempC} °C)</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-indigo-200 font-semibold mr-1">Reference Temp:</span>
              {[15, 20, 25, 30, 35, 45].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setGuideTempC(t)}
                  className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                    guideTempC === t
                      ? t > 35
                        ? "bg-amber-400 text-slate-950"
                        : "bg-sky-400 text-slate-950"
                      : "bg-indigo-900 text-indigo-200 hover:bg-indigo-800"
                  }`}
                >
                  {t}°C
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-left font-bold">
                  <th className="py-2.5 px-3">Color Family</th>
                  <th className="py-2.5 px-2">Samples · Pigments · Brands</th>
                  <th className="py-2.5 px-2 text-right">Avg SG · pH · Solids</th>
                  <th className="py-2.5 px-2 text-right">LSV 10 rpm (mPa·s)</th>
                  <th className="py-2.5 px-2 text-right">30 rpm (mPa·s)</th>
                  <th className="py-2.5 px-2 text-right">MSV 50 rpm (mPa·s)</th>
                  <th className="py-2.5 px-2 text-right">HSV 100 rpm (mPa·s)</th>
                  <th className="py-2.5 px-3 text-right">10÷100 · Est. KU</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {guideRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-4 px-4 text-center font-sans text-slate-500">
                      Add Commercial Colorants with ViscoQC 300 scans to compute color-family reference tables.
                    </td>
                  </tr>
                ) : (
                  guideRows.map((row) => {
                    const fmtRange = (
                      r: { min: number; max: number; median: number; isProjected: boolean } | null
                    ) => {
                      if (!r) return "—";
                      const text =
                        r.min === r.max
                          ? `${r.min.toLocaleString()}`
                          : `${r.min.toLocaleString()}–${r.max.toLocaleString()}`;
                      return (
                        <span className={r.isProjected ? "text-amber-800" : "text-slate-900 font-bold"}>
                          {text}
                          {r.isProjected ? " *" : ""}
                        </span>
                      );
                    };
                    return (
                      <tr
                        key={row.groupKey}
                        className={row.groupKey === "ALL" ? "bg-indigo-50/60 font-bold" : "hover:bg-slate-50"}
                      >
                        <td className="py-2 px-3 font-sans font-bold text-slate-900">{row.title}</td>
                        <td className="py-2 px-2 font-sans text-[11px] text-slate-700">
                          <span className="font-bold">{row.sampleCount}</span> · {row.pigmentIndexes} ·{" "}
                          <span className="text-slate-500">{row.brandsSummary}</span>
                        </td>
                        <td className="py-2 px-2 text-right text-slate-700">
                          SG {row.avgSg ?? "—"} · pH {row.avgPh ?? "—"} · {row.avgSolidsPct != null ? `${row.avgSolidsPct}%` : "—"}
                        </td>
                        <td className="py-2 px-2 text-right">{fmtRange(row.r10)}</td>
                        <td className="py-2 px-2 text-right">{fmtRange(row.r30)}</td>
                        <td className="py-2 px-2 text-right">{fmtRange(row.r50)}</td>
                        <td className="py-2 px-2 text-right">{fmtRange(row.r100)}</td>
                        <td className="py-2 px-3 text-right">
                          {row.ratioRange} · {row.estKuRange}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-1.5 bg-slate-50 border-t border-slate-200 text-[10.5px] text-slate-600">
            <code>*</code> = includes thermal projection toward {guideTempC} °C when no exact scan at {guideTempC} °C was saved yet. Exact scans at {guideTempC} °C override projections automatically.
          </div>
        </div>

        {/* Section 2: Collapsible Master ViscoQC Graph + Spectrophotometer Reflectance Overlay */}
        <div className="grid grid-cols-1 gap-3">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setShowMasterVisco((b) => !b)}
              className="w-full px-4 py-3 bg-slate-900 text-white flex items-center justify-between text-xs font-bold cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-300" />
                Master Commercial Viscosity Curve Comparator (All Colorants · Multi-Temp 15–50 °C + LSV/MSV/HSV Bands)
              </span>
              {showMasterVisco ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showMasterVisco && (
              <div className="p-3">
                <CommercialViscoComparePanel items={items} />
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setShowMasterSpectro((b) => !b)}
              className="w-full px-4 py-3 bg-violet-950 text-white flex items-center justify-between text-xs font-bold cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-violet-300" />
                Master Spectrophotometer Reflectance %R &amp; K/S Comparator Across Market Colorants
              </span>
              {showMasterSpectro ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showMasterSpectro && (
              <div className="p-3">
                <CommercialReflectanceOverlay items={items} />
              </div>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["ALL", ...COLOR_FAMILIES] as const).map((fam) => {
              const count =
                fam === "ALL" ? items.length : items.filter((i) => i.colorFamily === fam).length;
              return (
                <button
                  key={fam}
                  type="button"
                  onClick={() => setFamilyFilter(fam)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition ${
                    familyFilter === fam
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {fam} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brand, PR101, batch, code..."
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        {/* Section 3: Grouped Directory Tables by Color Family */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-xs text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-teal-600" />
            Loading commercial POS benchmarks from MongoDB…
          </div>
        ) : (
          <div className="space-y-6">
            {COLOR_FAMILIES.map((fam) => {
              if (familyFilter !== "ALL" && familyFilter !== fam) return null;
              const groupItems = filteredItems.filter((i) => i.colorFamily === fam);
              const style = GROUP_STYLES[fam];
              return (
                <section
                  key={fam}
                  className={`bg-white border ${style.border} rounded-2xl shadow-xs overflow-hidden`}
                >
                  <div className={`px-4 py-3 ${style.bg} border-b ${style.border} flex flex-wrap items-center justify-between gap-2`}>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        {fam} <span className="text-slate-500 font-normal">({groupItems.length})</span>
                      </h2>
                      <p className="text-[11px] text-slate-600">{style.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCreate(fam)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add {fam.split(" ")[0]} Ref
                    </button>
                  </div>

                  {groupItems.length === 0 ? (
                    <div className="px-4 py-6 text-xs text-slate-500 flex items-center justify-between">
                      <span>No {fam} market colorants entered yet.</span>
                      <button
                        type="button"
                        onClick={() => openCreate(fam)}
                        className="text-teal-700 font-bold hover:underline cursor-pointer"
                      >
                        + Add first {fam} sample
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1120px] text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px] text-left">
                            <th className="py-2 px-3">Brand · Code · Product</th>
                            <th className="py-2 px-2">Pigment · Batch #</th>
                            <th className="py-2 px-2">SG · pH · Solids · Pig%</th>
                            <th className="py-2 px-2">ViscoQC 300 (LSV / MSV / HSV)</th>
                            <th className="py-2 px-2">Spectro Optical (D65 Lab / Peak λ)</th>
                            <th className="py-2 px-2">Docs (TDS · SDS · Photo)</th>
                            <th className="py-2 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {groupItems.map((item) => {
                            const isEditingRow = inlineEditId === item._id;
                            const resolved25 = resolveCommercialScanAtTemp(item, 25);
                            const scanList = (item.viscoScans || []).filter((s) =>
                              s.points?.some((p) => p.viscMpas != null)
                            );
                            const latestRaw =
                              pickBestCompleteCommercialScan(scanList, 25) ||
                              scanList[scanList.length - 1] ||
                              null;
                            const v10 = latestRaw?.points.find((p) => p.rpm === 10)?.viscMpas;
                            const v30 = latestRaw?.points.find((p) => p.rpm === 30)?.viscMpas;
                            const v100 = latestRaw?.points.find((p) => p.rpm === 100)?.viscMpas;
                            const day0Opt = item.opticalReport?.day0;

                            return (
                              <tr
                                key={item._id || item.slug}
                                className="hover:bg-slate-50/80 transition align-top"
                              >
                                <td className="py-2.5 px-3">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedId(item._id || null)}
                                    className="text-left group cursor-pointer"
                                  >
                                    <div className="font-bold text-slate-900 group-hover:text-teal-700">
                                      {item.brand} · {item.code}
                                    </div>
                                    <div className="text-[11px] text-slate-600">{item.productName}</div>
                                  </button>
                                </td>

                                <td className="py-2.5 px-2 font-mono text-[11px]">
                                  {isEditingRow && inlineDraft ? (
                                    <div className="space-y-1">
                                      <input
                                        type="text"
                                        value={inlineDraft.pigmentIndex ?? ""}
                                        onChange={(e) =>
                                          setInlineDraft({ ...inlineDraft, pigmentIndex: e.target.value })
                                        }
                                        placeholder="Pigment Index"
                                        className="w-28 border border-slate-300 rounded px-1.5 py-0.5 text-[11px]"
                                      />
                                      <input
                                        type="text"
                                        value={inlineDraft.batchNumber ?? ""}
                                        onChange={(e) =>
                                          setInlineDraft({ ...inlineDraft, batchNumber: e.target.value })
                                        }
                                        placeholder="Batch #"
                                        className="w-28 border border-slate-300 rounded px-1.5 py-0.5 text-[11px] block"
                                      />
                                    </div>
                                  ) : (
                                    <>
                                      <div className="font-bold text-indigo-900">{item.pigmentIndex || "—"}</div>
                                      <div className="text-[10.5px] text-slate-500">{item.batchNumber}</div>
                                    </>
                                  )}
                                </td>

                                <td className="py-2.5 px-2 font-mono text-[11px]">
                                  {isEditingRow && inlineDraft ? (
                                    <div className="grid grid-cols-2 gap-1 w-40">
                                      <input
                                        type="number"
                                        step="0.01"
                                        placeholder="SG"
                                        value={inlineDraft.measuredSg ?? ""}
                                        onChange={(e) =>
                                          setInlineDraft({
                                            ...inlineDraft,
                                            measuredSg: e.target.value === "" ? null : Number(e.target.value),
                                          })
                                        }
                                        className="border border-slate-300 rounded px-1 py-0.5 text-[10.5px]"
                                      />
                                      <input
                                        type="number"
                                        step="0.1"
                                        placeholder="pH"
                                        value={inlineDraft.measuredPh ?? ""}
                                        onChange={(e) =>
                                          setInlineDraft({
                                            ...inlineDraft,
                                            measuredPh: e.target.value === "" ? null : Number(e.target.value),
                                          })
                                        }
                                        className="border border-slate-300 rounded px-1 py-0.5 text-[10.5px]"
                                      />
                                      <input
                                        type="number"
                                        step="0.1"
                                        placeholder="Solids%"
                                        value={inlineDraft.measuredSolidsPct ?? ""}
                                        onChange={(e) =>
                                          setInlineDraft({
                                            ...inlineDraft,
                                            measuredSolidsPct: e.target.value === "" ? null : Number(e.target.value),
                                          })
                                        }
                                        className="border border-slate-300 rounded px-1 py-0.5 text-[10.5px]"
                                      />
                                      <input
                                        type="number"
                                        step="0.1"
                                        placeholder="Pig%"
                                        value={inlineDraft.measuredPigmentPct ?? ""}
                                        onChange={(e) =>
                                          setInlineDraft({
                                            ...inlineDraft,
                                            measuredPigmentPct: e.target.value === "" ? null : Number(e.target.value),
                                          })
                                        }
                                        className="border border-slate-300 rounded px-1 py-0.5 text-[10.5px]"
                                      />
                                    </div>
                                  ) : (
                                    <div className="space-y-0.5">
                                      <div>
                                        SG <strong>{item.measuredSg ?? "—"}</strong> · pH{" "}
                                        <strong>{item.measuredPh ?? "—"}</strong>
                                      </div>
                                      <div className="text-[10.5px] text-slate-600">
                                        Solids {item.measuredSolidsPct != null ? `${item.measuredSolidsPct}%` : "—"} ·
                                        Pig {item.measuredPigmentPct != null ? `${item.measuredPigmentPct}%` : "—"}
                                      </div>
                                    </div>
                                  )}
                                </td>

                                <td className="py-2.5 px-2 text-[11px]">
                                  {latestRaw ? (
                                    <div className="space-y-0.5 font-mono">
                                      <div className="font-bold text-slate-900">
                                        {v10 ?? "—"} → {v30 ?? "—"} → {v100 ?? "—"} mPa·s
                                      </div>
                                      <div className="text-[10px] text-slate-600 font-sans">
                                        {latestRaw.spindle} · {latestRaw.tempC ?? "?"}°C ·{" "}
                                        <span className="font-semibold text-indigo-800">
                                          {scanList.length} {scanList.length === 1 ? "scan" : "scans"}
                                        </span>
                                        {resolved25?.isProjected && (
                                          <span className="text-amber-700 ml-1">({resolved25.modeLabel})</span>
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setUsbTargetItemId(item._id || null);
                                        setViscoUsbOpen(true);
                                      }}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[10.5px] cursor-pointer"
                                    >
                                      <Usb className="w-3 h-3" /> Pull ViscoQC
                                    </button>
                                  )}
                                </td>

                                <td className="py-2.5 px-2 font-mono text-[10.5px]">
                                  {day0Opt ? (
                                    <div>
                                      <div className="font-bold text-violet-900">
                                        L {day0Opt.labByIlluminant.D65.L.toFixed(1)} · a{" "}
                                        {day0Opt.labByIlluminant.D65.a.toFixed(1)} · b{" "}
                                        {day0Opt.labByIlluminant.D65.b.toFixed(1)}
                                      </div>
                                      <div className="text-slate-600">
                                        Peak {day0Opt.peakAbsorptionNm} nm · K/S {day0Opt.peakKs.toFixed(2)}
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setSelectedId(item._id || null)}
                                      className="text-violet-700 hover:underline font-sans font-semibold cursor-pointer"
                                    >
                                      + Pull Spectro Reflectance
                                    </button>
                                  )}
                                </td>

                                <td className="py-2.5 px-2 text-[10.5px]">
                                  <div className="flex flex-wrap items-center gap-1">
                                    {(item.linkedDocs && item.linkedDocs.length > 0
                                      ? item.linkedDocs
                                      : item.existingPdfPath
                                      ? [{ label: "TDS PDF", docType: "TDS", path: item.existingPdfPath }]
                                      : []
                                    ).map((doc, idx) => (
                                      <a
                                        key={`${doc.path}-${idx}`}
                                        href={encodeURI(doc.path)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-semibold"
                                      >
                                        <FileText className="w-2.5 h-2.5" /> {doc.label}
                                      </a>
                                    ))}
                                    {(item.attachments || []).map((att, i) => (
                                      <a
                                        key={`${att.key}-${i}`}
                                        href={att.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-semibold"
                                      >
                                        <FileText className="w-2.5 h-2.5" /> {att.tag}
                                      </a>
                                    ))}
                                    <select
                                      value={(item._id && rowUploadTag[item._id]) || "TDS"}
                                      onChange={(e) =>
                                        item._id &&
                                        setRowUploadTag((p) => ({
                                          ...p,
                                          [item._id!]: e.target.value as R2Attachment["tag"],
                                        }))
                                      }
                                      className="border border-slate-300 rounded px-1 py-0.5 bg-white text-[10px]"
                                    >
                                      <option value="TDS">TDS</option>
                                      <option value="SDS">SDS</option>
                                      <option value="COA">COA</option>
                                      <option value="Other">Photo</option>
                                    </select>
                                    <label className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-teal-50 hover:bg-teal-100 border border-teal-300 text-teal-900 font-bold cursor-pointer">
                                      {rowUploadingId === item._id ? (
                                        <Loader2 className="w-2.5 h-2.5 animate-spin" />
                                      ) : (
                                        <Upload className="w-2.5 h-2.5" />
                                      )}
                                      <span>Upload</span>
                                      <input
                                        type="file"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => {
                                          handleFileUpload(e.target.files, item);
                                          e.target.value = "";
                                        }}
                                      />
                                    </label>
                                  </div>
                                </td>

                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1">
                                    {isEditingRow ? (
                                      <>
                                        <button
                                          type="button"
                                          disabled={inlineSaving}
                                          onClick={() => saveInlineEdit(item)}
                                          className="p-1.5 rounded bg-emerald-600 text-white cursor-pointer"
                                          title="Save inline edits"
                                        >
                                          <Check className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setInlineEditId(null);
                                            setInlineDraft(null);
                                          }}
                                          className="p-1.5 rounded bg-slate-200 text-slate-700 cursor-pointer"
                                          title="Cancel"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => setSelectedId(item._id || null)}
                                          className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold text-[10.5px] cursor-pointer"
                                        >
                                          Open Full View
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setInlineEditId(item._id || null);
                                            setInlineDraft({
                                              pigmentIndex: item.pigmentIndex,
                                              batchNumber: item.batchNumber,
                                              measuredSg: item.measuredSg,
                                              measuredPh: item.measuredPh,
                                              measuredSolidsPct: item.measuredSolidsPct,
                                              measuredPigmentPct: item.measuredPigmentPct,
                                            });
                                          }}
                                          className="p-1.5 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                                          title="Quick inline edit"
                                        >
                                          <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteRecord(item)}
                                          className="p-1.5 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                                          title="Delete benchmark"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* FULL-PAGE COMMERCIAL COLORANT DETAIL & BENCHMARK MODAL */}
      {activeItem && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-teal-300 w-full max-w-[1440px] h-[94vh] overflow-y-auto p-4 sm:p-6 space-y-5 text-xs">
            {/* Top Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-950 text-white font-bold uppercase">
                    {activeItem.colorFamily}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-900 font-bold">
                    {activeItem.brand}
                  </span>
                  {activeItem.pigmentIndex && (
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-mono font-bold">
                      {activeItem.pigmentIndex}
                    </span>
                  )}
                  <span className="font-mono text-slate-600">Batch: {activeItem.batchNumber}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                  {activeItem.brand} · {activeItem.code} — {activeItem.productName}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Acquired: {activeItem.acquiredDate || "—"} {activeItem.mfgDate ? `· Mfg: ${activeItem.mfgDate}` : ""} · R2 Prefix:{" "}
                  <code>{activeItem.r2Prefix}</code>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUsbTargetItemId(activeItem._id || null);
                    setViscoUsbOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer shadow-xs"
                >
                  <Usb className="w-4 h-4" /> + Add / Pull ViscoQC Scan (New Temp/Batch)
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(activeItem)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer shadow-xs"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit Specs / Upload
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                >
                  <X className="w-4 h-4" /> Close (Esc)
                </button>
              </div>
            </div>

            {/* Row 1: 3-Column Specs + Lab QC + Documents */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-200 pb-1.5">
                  Datasheet / Claimed Market Specs
                </div>
                <div><strong>TDS Pigment %:</strong> {activeItem.tdsPigmentPct || "—"}</div>
                <div><strong>TDS Solids %:</strong> {activeItem.tdsSolidsPct || "—"}</div>
                <div><strong>Density Range:</strong> {activeItem.tdsDensityRange || "—"}</div>
                <div><strong>pH Range:</strong> {activeItem.tdsPhRange || "—"}</div>
                <div><strong>Viscosity Spec:</strong> {activeItem.tdsViscositySpec || "—"}</div>
                {activeItem.sdsHighlights && (
                  <div className="text-[11px] text-slate-700 pt-1">
                    <strong>SDS Notes:</strong> {activeItem.sdsHighlights}
                  </div>
                )}
              </div>

              <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-emerald-950 text-xs uppercase tracking-wider border-b border-emerald-200 pb-1.5">
                  Lab-Measured Market Sample QC
                </div>
                <div><strong>Measured SG:</strong> <span className="font-mono font-bold">{activeItem.measuredSg ?? "—"}</span> g/cm³</div>
                <div><strong>Measured pH:</strong> <span className="font-mono font-bold">{activeItem.measuredPh ?? "—"}</span></div>
                <div><strong>Oven Solids %:</strong> <span className="font-mono font-bold">{activeItem.measuredSolidsPct ?? "—"}</span> %</div>
                <div><strong>Measured Pigment %:</strong> <span className="font-mono font-bold">{activeItem.measuredPigmentPct ?? "—"}</span> %</div>
                <div>
                  <strong>Hegman Grind:</strong>{" "}
                  <span className="font-mono font-bold">
                    {activeItem.hegmanUnits != null ? `${activeItem.hegmanUnits} H` : "—"}
                    {activeItem.hegmanUm != null ? ` (~${activeItem.hegmanUm} µm)` : ""}
                  </span>
                </div>
                {activeItem.safetyAndHandlingNotes && (
                  <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-[11px] text-amber-950">
                    <strong>Benchmark Notes:</strong> {activeItem.safetyAndHandlingNotes}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span>Documents (TDS · SDS · COA · R2)</span>
                  {activeItem.r2JsonKey && (
                    <a
                      href={`/api/r2-file?key=${encodeURIComponent(activeItem.r2JsonKey)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10.5px] font-mono text-indigo-700 hover:underline inline-flex items-center gap-1"
                    >
                      <FileJson className="w-3 h-3" /> benchmark.json <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {(itemLinkedDocs =>
                    itemLinkedDocs.map((doc, idx) => (
                      <a
                        key={`${doc.path}-${idx}`}
                        href={encodeURI(doc.path)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg px-2.5 py-1.5 text-[11px] text-emerald-900 font-semibold"
                      >
                        <span className="truncate">
                          [{doc.docType}] {doc.label}
                        </span>
                        <ExternalLink className="w-3 h-3 shrink-0 ml-2" />
                      </a>
                    )))(
                    activeItem.linkedDocs && activeItem.linkedDocs.length > 0
                      ? activeItem.linkedDocs
                      : activeItem.existingPdfPath
                      ? [{ label: "TDS / Brochure PDF", docType: "TDS", path: activeItem.existingPdfPath }]
                      : []
                  )}
                  {(activeItem.attachments || []).length === 0 &&
                    !activeItem.existingPdfPath &&
                    !(activeItem.linkedDocs && activeItem.linkedDocs.length > 0) && (
                      <p className="text-[11px] text-slate-400">No files uploaded yet.</p>
                    )}
                  {(activeItem.attachments || []).map((att, i) => (
                    <a
                      key={`${att.key}-${i}`}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-900 font-medium"
                    >
                      <span className="truncate">
                        <strong className="text-indigo-800 mr-1">[{att.tag}]</strong> {att.name}
                      </span>
                      <ExternalLink className="w-3 h-3 shrink-0 ml-2" />
                    </a>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-300 text-teal-900 font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload TDS / SDS / Can Photo to R2
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleFileUpload(e.target.files, activeItem, "TDS");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Row 2: Stored ViscoQC Scans List + 2-Temp Self-Calibration */}
            <div className="bg-indigo-50/40 border border-indigo-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-300" />
                  Stored ViscoQC 300 Runs Across Temperatures &amp; Batches ({activeItem.viscoScans?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setUsbTargetItemId(activeItem._id || null);
                    setViscoUsbOpen(true);
                  }}
                  className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] cursor-pointer"
                >
                  + Pull Another Temp / Batch Scan
                </button>
              </div>

              {(activeItem.viscoScans || []).length === 0 ? (
                <div className="p-4 text-xs text-slate-600">
                  No ViscoQC runs stored yet for this market colorant. Click <strong>+ Pull Another Temp / Batch Scan</strong> above to capture directly from Anton Paar ViscoQC 300.
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {activeItem.viscoScans.map((sc, sIdx) => {
                    const deriv =
                      sc.derivatives ??
                      computeViscoQcDerivatives(sc.points, {
                        densityGcm3: activeItem.measuredSg ?? sc.sampleDensityGcm3,
                        tempC: sc.tempC,
                        spindle: sc.spindle,
                        smc: sc.smc,
                        scf: sc.scf,
                      });
                    return (
                      <div key={sIdx} className="bg-white border border-indigo-200 rounded-xl p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <div className="font-bold text-indigo-950">
                            Scan #{sIdx + 1}: {sc.spindle} · {sc.tempC ?? "?"} °C · Batch{" "}
                            {sc.batchNo || activeItem.batchNumber}
                            <span className="font-normal text-slate-500 ml-2">
                              ({sc.capturedAt || sc.measuredAt || "Saved"})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 font-mono font-bold text-[10.5px]">
                              10÷100: {sc.ratio10to100 ?? "—"}:1 · n={deriv.powerLawN ?? "—"} · Est. {deriv.estStormerKu ?? "—"} KU
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteViscoScan(activeItem, sIdx)}
                              className="p-1 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                              title="Remove this scan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 font-mono text-[11px]">
                          {STANDARD_VISCOQC_RPMS.map((rpm) => {
                            const pt = sc.points?.find((p) => p.rpm === rpm);
                            return (
                              <div key={rpm} className="bg-slate-50 border border-slate-200 rounded p-1.5 text-center">
                                <div className="text-[9.5px] text-slate-500">{rpm} rpm</div>
                                <div className="font-bold text-slate-900">{pt?.viscMpas ?? "—"}</div>
                                <div className="text-[9.5px] text-indigo-700">
                                  {pt?.torquePct != null ? `${pt.torquePct}% Tq` : "—"}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {sc.rawStreamText && (
                          <details className="text-[10.5px]">
                            <summary className="cursor-pointer font-semibold text-indigo-800 hover:underline">
                              View Raw Serial Stream &amp; {sc.extraFields ? Object.keys(sc.extraFields).length : 0} ViscoQC Fields
                              {sc.totalRuntimeSec ? ` · Duration ${formatDurationCompact(sc.totalRuntimeSec)}` : ""}
                            </summary>
                            <pre className="mt-1.5 p-2.5 rounded bg-slate-950 text-emerald-200 max-h-48 overflow-auto whitespace-pre-wrap">
                              {sc.rawStreamText}
                            </pre>
                          </details>
                        )}
                      </div>
                    );
                  })}

                  {/* 2-Temp Calibration inside Commercial Colorants */}
                  {(activeItem.viscoScans || []).length >= 2 && (() => {
                    const scA = activeItem.viscoScans[calIdxA];
                    const scB = activeItem.viscoScans[calIdxB];
                    const cand =
                      scA && scB && calIdxA !== calIdxB ? computeTwoTempCalibration(scA, scB) : null;
                    return (
                      <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sky-950">2-Temp Thermal Self-Calibration:</span>
                          <select
                            value={calIdxA}
                            onChange={(e) => setCalIdxA(Number(e.target.value))}
                            className="border border-slate-300 rounded px-2 py-1 bg-white font-mono text-[10.5px]"
                          >
                            {activeItem.viscoScans.map((s, i) => (
                              <option key={i} value={i}>
                                Scan #{i + 1} · {s.spindle} · {s.tempC ?? "?"}°C
                              </option>
                            ))}
                          </select>
                          <span>vs</span>
                          <select
                            value={calIdxB}
                            onChange={(e) => setCalIdxB(Number(e.target.value))}
                            className="border border-slate-300 rounded px-2 py-1 bg-white font-mono text-[10.5px]"
                          >
                            {activeItem.viscoScans.map((s, i) => (
                              <option key={i} value={i}>
                                Scan #{i + 1} · {s.spindle} · {s.tempC ?? "?"}°C
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          {activeItem.thermalProfile && (
                            <button
                              type="button"
                              onClick={() => handleSaveThermalProfile(activeItem, null)}
                              className="px-2.5 py-1 rounded bg-white border border-rose-200 text-rose-700 font-semibold cursor-pointer"
                            >
                              Clear Calibration
                            </button>
                          )}
                          {cand ? (
                            <button
                              type="button"
                              disabled={savingThermal}
                              onClick={() => handleSaveThermalProfile(activeItem, cand)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" /> Save {cand.refTemp1C}°C ↔ {cand.refTemp2C}°C Calibration (10rpm {cand.pctPerCAt10}%/°C)
                            </button>
                          ) : (
                            <span className="text-amber-800">
                              Select 2 scans ≥ 2 °C apart to calibrate exact %/°C curve.
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Row 3: Spectrophotometer Reflectance & K/S (Kc-spectro Bridge) */}
            <div className="bg-violet-50/40 border border-violet-200 rounded-xl p-4 space-y-2">
              <div className="font-bold text-violet-950 flex items-center gap-2 text-xs">
                <Activity className="w-4 h-4 text-violet-700" />
                Spectrophotometer Reflectance %R, K/S &amp; CIELAB (via Kc-spectro Bridge)
              </div>
              <SpectroBridgeRunner
                report={activeItem.opticalReport}
                onReportGenerated={(rep) => handleSaveOpticalReport(activeItem, rep)}
                compact
              />
            </div>

            {/* Row 4: Focused Viscosity Curve Graph */}
            <CommercialViscoComparePanel items={items} focusColorantId={activeItem._id || activeItem.slug} />
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {editingRecord && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <form
            onSubmit={handleSaveForm}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] overflow-y-auto p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {isCreating
                    ? "Add Commercial POS Machine Colorant Benchmark"
                    : `Edit ${editingRecord.brand} ${editingRecord.code}`}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Saves to MongoDB (commercial_colorants) + mirrors benchmark.json inside Cloudflare R2
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Brand *</span>
                <input
                  required
                  type="text"
                  value={editingRecord.brand ?? ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, brand: e.target.value })}
                  placeholder="e.g. Asian Paints, Soujanya, Berger"
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Short Code *</span>
                <input
                  required
                  type="text"
                  value={editingRecord.code ?? ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, code: e.target.value })}
                  placeholder="e.g. AP-RO, AP-63-DB"
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Color Family *</span>
                <select
                  value={editingRecord.colorFamily ?? "Reds"}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      colorFamily: e.target.value as CommercialColorFamily,
                    })
                  }
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                >
                  {COLOR_FAMILIES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Pigment Index</span>
                <input
                  type="text"
                  value={editingRecord.pigmentIndex ?? ""}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, pigmentIndex: e.target.value })
                  }
                  placeholder="e.g. PR101, PY42, PB15:3, PW6"
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold text-slate-700">Product Name *</span>
                <input
                  required
                  type="text"
                  value={editingRecord.productName ?? ""}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, productName: e.target.value })
                  }
                  placeholder="e.g. Asian Paints Red Oxide POS Machine Colorant"
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Batch / Can Lot #</span>
                <input
                  type="text"
                  value={editingRecord.batchNumber ?? ""}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, batchNumber: e.target.value })
                  }
                  placeholder="e.g. MKT-26-01"
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                />
              </label>
            </div>

            {/* Lab Measured QC */}
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3 grid grid-cols-2 sm:grid-cols-6 gap-2.5">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Measured SG</span>
                <input
                  type="number"
                  step="0.001"
                  value={editingRecord.measuredSg ?? ""}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      measuredSg: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  placeholder="1.16"
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Measured pH</span>
                <input
                  type="number"
                  step="0.1"
                  value={editingRecord.measuredPh ?? ""}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      measuredPh: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  placeholder="8.5"
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Oven Solids %</span>
                <input
                  type="number"
                  step="0.1"
                  value={editingRecord.measuredSolidsPct ?? ""}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      measuredSolidsPct: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Pigment %</span>
                <input
                  type="number"
                  step="0.1"
                  value={editingRecord.measuredPigmentPct ?? ""}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      measuredPigmentPct: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Hegman (0–8)</span>
                <input
                  type="number"
                  step="0.1"
                  value={editingRecord.hegmanUnits ?? ""}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      hegmanUnits: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Hegman (µm)</span>
                <input
                  type="number"
                  step="0.5"
                  value={editingRecord.hegmanUm ?? ""}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      hegmanUm: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="w-full border border-slate-300 rounded px-2 py-1 font-mono bg-white"
                />
              </label>
            </div>

            {/* Datasheet Text */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">TDS Pigment %</span>
                <input
                  type="text"
                  value={editingRecord.tdsPigmentPct ?? ""}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, tdsPigmentPct: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded px-2 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">TDS Solids %</span>
                <input
                  type="text"
                  value={editingRecord.tdsSolidsPct ?? ""}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, tdsSolidsPct: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded px-2 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">TDS Viscosity Spec</span>
                <input
                  type="text"
                  value={editingRecord.tdsViscositySpec ?? ""}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, tdsViscositySpec: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded px-2 py-1.5"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">Benchmark &amp; Handling Notes</span>
              <textarea
                rows={2}
                value={editingRecord.safetyAndHandlingNotes ?? ""}
                onChange={(e) =>
                  setEditingRecord({ ...editingRecord, safetyAndHandlingNotes: e.target.value })
                }
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
              />
            </label>

            {/* Upload attachments + Pull initial ViscoQC inside form */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-700">Upload TDS / SDS / Can Photo to R2:</span>
                <select
                  value={uploadTag}
                  onChange={(e) => setUploadTag(e.target.value as R2Attachment["tag"])}
                  className="border border-slate-300 rounded px-2 py-1 bg-white"
                >
                  <option value="TDS">TDS</option>
                  <option value="SDS">SDS</option>
                  <option value="COA">COA</option>
                  <option value="Other">Can Photo / Other</option>
                </select>
                <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer">
                  {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>Choose File(s)</span>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleFileUpload(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  setUsbTargetItemId(null);
                  setViscoUsbOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer"
              >
                <Usb className="w-3.5 h-3.5" /> Pull ViscoQC 300 Scan Now ({editingRecord.viscoScans?.length || 0} queued)
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer"
              >
                Cancel (Esc)
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Market Colorant to MongoDB + R2
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ANTON PAAR VISCOQC 300 USB MODAL */}
      <ViscoQcUsbModal
        open={viscoUsbOpen}
        onClose={() => {
          setViscoUsbOpen(false);
          setUsbTargetItemId(null);
        }}
        mode="raw-materials"
        defaultTarget="incomingViscoQc"
        defaultDensity={
          usbActiveTargetItem?.measuredSg ?? editingRecord?.measuredSg ?? null
        }
        targetLabel={
          usbActiveTargetItem
            ? `${usbActiveTargetItem.code} — ${usbActiveTargetItem.productName}`
            : editingRecord
              ? `${editingRecord.code} — ${editingRecord.productName}`
              : "Commercial POS Reference"
        }
        onApplyImport={async ({ scan }) => {
          if (usbActiveTargetItem?._id) {
            await handleAppendViscoScan(usbActiveTargetItem._id, scan);
          } else if (editingRecord) {
            setEditingRecord((prev) =>
              prev
                ? {
                    ...prev,
                    batchNumber: scan.batchNo || prev.batchNumber,
                    viscoScans: [...(prev.viscoScans || []), scan],
                  }
                : prev
            );
            setStatusMsg(`Queued ViscoQC scan (${scan.spindle} · ${scan.tempC ?? "?"}°C) onto form — click Save to persist.`);
          }
        }}
      />
    </div>
  );
}
