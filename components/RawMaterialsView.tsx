"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  ExternalLink,
  FileJson,
  FileText,
  FlaskConical,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Upload,
  Usb,
  X,
} from "lucide-react";
import AppNavbar from "./AppNavbar";
import ViscoQcUsbModal from "./ViscoQcUsbModal";
import RawMaterialViscoComparePanel from "./RawMaterialViscoComparePanel";
import {
  RheologyInfoButton,
  RheologyMetricsInfoModal,
  type RheologyHelpTopic,
} from "./RheologyMetricsInfoModal";
import {
  computeTwoTempCalibration,
  computeViscoQcDerivatives,
  estimateBetaPerC,
  formatDurationCompact,
} from "@/lib/viscoQcSerialParser";
import {
  computeRatio10to100,
  createEmptyViscoQcScan,
  normalizeViscoQcScan,
  type R2Attachment,
  type RawMaterialCategory,
  type RawMaterialRecord,
  type ThermalCalibrationProfile,
  type ViscoQcScan,
} from "@/lib/experimentTypes";

const CATEGORIES: Array<"ALL" | RawMaterialCategory> = [
  "ALL",
  "Pidifine Paste",
  "Extender",
  "Rheology Clay",
  "Dispersant",
  "Humectant",
  "Alkali",
  "Defoamer",
  "Biocide",
  "Solvent / Water",
];

function computePreGelAgeHours(
  madeDate?: string | null,
  referenceDate?: string | null
): number | null {
  if (!madeDate || !madeDate.trim()) return null;
  const normalizedMade =
    madeDate.trim().length === 10 ? `${madeDate.trim()}T09:00:00` : madeDate.trim();
  const madeMs = Date.parse(normalizedMade);
  if (!Number.isFinite(madeMs)) return null;
  const refMs =
    referenceDate && Number.isFinite(Date.parse(referenceDate))
      ? Date.parse(referenceDate)
      : Date.now();
  const diffH = (refMs - madeMs) / (1000 * 60 * 60);
  if (diffH < 0) return 0;
  return Number(diffH.toFixed(1));
}

function formatMadeDateLabel(madeDate?: string | null): string {
  if (!madeDate) return "—";
  return madeDate.replace("T", " ");
}

const EMPTY_FORM = (): Partial<RawMaterialRecord> => ({
  code: "",
  name: "",
  category: "Pidifine Paste",
  supplier: "",
  lotNumber: "",
  receivedDate: new Date().toISOString().slice(0, 10),
  tdsPigmentPct: "",
  tdsSolidsPct: "",
  tdsDensityRange: "",
  tdsPhRange: "",
  tdsParticleSize: "",
  tdsOilAbsorption: "",
  tdsViscositySpec: "",
  tdsLightfastness: "",
  tdsWeatherfastness: "",
  existingPdfPath: "",
  safetyAndHandlingNotes: "",
  measuredSg: null,
  measuredSolidsPct: null,
  measuredPh: null,
  measuredMoisturePct: null,
  preGelMadeDate: "",
  preGelAgeHours: null,
  incomingViscoQc: createEmptyViscoQcScan("RH3", "Incoming Drum (Lab Scan)"),
  attachments: [],
});

export default function RawMaterialsView() {
  const [items, setItems] = useState<RawMaterialRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<"ALL" | RawMaterialCategory>("ALL");
  const [readinessFilter, setReadinessFilter] = useState<"ALL" | "MISSING_TDS" | "NEEDS_VISCOQC">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineDraft, setInlineDraft] = useState<Partial<RawMaterialRecord> | null>(null);
  const [inlineSaving, setInlineSaving] = useState(false);
  const [rowUploadingId, setRowUploadingId] = useState<string | null>(null);
  const [viscoUsbOpen, setViscoUsbOpen] = useState(false);
  const [rowUploadTag, setRowUploadTag] = useState<Record<string, R2Attachment["tag"]>>({});

  const [editingRecord, setEditingRecord] = useState<Partial<RawMaterialRecord> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [uploadTag, setUploadTag] = useState<R2Attachment["tag"]>("TDS");
  const [showViscoGraph, setShowViscoGraph] = useState(false);
  const [helpTopic, setHelpTopic] = useState<RheologyHelpTopic | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (helpTopic || viscoUsbOpen) return; // Topmost overlay handles Escape
      if (editingRecord) {
        setEditingRecord(null);
      } else if (selectedId) {
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [helpTopic, viscoUsbOpen, editingRecord, selectedId]);

  const loadMaterials = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/raw-materials", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load raw materials");
      setItems(data.items || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to fetch raw materials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  const hasTdsDoc = (item: RawMaterialRecord) =>
    Boolean(item.existingPdfPath && !item.existingPdfPath.endsWith(".jpg")) ||
    Boolean(item.attachments?.some((a) => a.tag === "TDS" || a.tag === "COA" || a.contentType.includes("pdf")));

  const hasViscoQcReading = (item: RawMaterialRecord) =>
    Boolean(item.incomingViscoQc?.points?.some((pt) => pt.viscMpas != null));

  const summaryStats = useMemo(() => {
    const total = items.length;
    const tdsReady = items.filter((i) => hasTdsDoc(i)).length;
    const sgAndPhReady = items.filter((i) => i.measuredSg != null && (i.measuredPh != null || i.tdsPhRange)).length;
    const pastes = items.filter((i) => i.category === "Pidifine Paste");
    const pastesWithVisco = pastes.filter((i) => hasViscoQcReading(i)).length;
    return {
      total,
      tdsReady,
      missingTds: total - tdsReady,
      sgAndPhReady,
      pasteCount: pastes.length,
      pastesWithVisco,
      pastesNeedingVisco: pastes.length - pastesWithVisco,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      if (readinessFilter === "MISSING_TDS" && hasTdsDoc(item)) return false;
      if (readinessFilter === "NEEDS_VISCOQC" && !(item.category === "Pidifine Paste" && !hasViscoQcReading(item))) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.code.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.lotNumber.toLowerCase().includes(q) ||
          item.supplier.toLowerCase().includes(q) ||
          item.tdsParticleSize.toLowerCase().includes(q) ||
          item.tdsViscositySpec.toLowerCase().includes(q) ||
          item.safetyAndHandlingNotes.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, categoryFilter, readinessFilter, searchQuery]);

  const startInlineEdit = (item: RawMaterialRecord) => {
    setInlineEditId(item._id || null);
    setInlineDraft({
      _id: item._id,
      lotNumber: item.lotNumber,
      measuredSg: item.measuredSg,
      measuredPh: item.measuredPh,
      measuredSolidsPct: item.measuredSolidsPct,
      tdsParticleSize: item.tdsParticleSize,
      tdsViscositySpec: item.tdsViscositySpec,
      preGelMadeDate: item.preGelMadeDate || "",
      preGelAgeHours: item.preGelAgeHours,
    });
  };

  const saveInlineEdit = async (item: RawMaterialRecord) => {
    if (!inlineDraft || !item._id) return;
    setInlineSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/raw-materials/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inlineDraft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Inline update failed");
      setInlineEditId(null);
      setInlineDraft(null);
      setStatusMsg(`Quick-updated "${item.code}" in MongoDB + synced spec.json to R2.`);
      await loadMaterials();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Inline update failed");
    } finally {
      setInlineSaving(false);
    }
  };

  const handleDirectRowTdsUpload = async (
    item: RawMaterialRecord,
    files: FileList | null,
    selectedTag?: R2Attachment["tag"]
  ) => {
    if (!files || !files.length || !item._id) return;
    const tagToUse: R2Attachment["tag"] = selectedTag || rowUploadTag[item._id] || "TDS";
    setRowUploadingId(item._id);
    setErrorMsg(null);
    try {
      const newAttachments: R2Attachment[] = [...(item.attachments || [])];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folderType", "raw-materials");
        fd.append("entitySlug", item.slug);
        fd.append("tag", tagToUse);
        const upRes = await fetch("/api/upload", { method: "POST", body: fd });
        const upData = await upRes.json();
        if (!upRes.ok) throw new Error(upData.error || `Failed uploading ${file.name}`);
        newAttachments.push(upData.attachment);
      }

      const saveRes = await fetch(`/api/raw-materials/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attachments: newAttachments }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) throw new Error(saveData.error || "Failed saving uploaded document");

      setStatusMsg(`Uploaded ${tagToUse} (${files.length} file) directly for ${item.code} → saved in R2 & MongoDB.`);
      await loadMaterials();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Direct upload failed");
    } finally {
      setRowUploadingId(null);
    }
  };

  const activeItem = useMemo(
    () => items.find((i) => i._id === selectedId) || null,
    [items, selectedId]
  );

  const [calIdxA, setCalIdxA] = useState<number>(0);
  const [calIdxB, setCalIdxB] = useState<number>(1);
  const [savingThermal, setSavingThermal] = useState<boolean>(false);

  const activeCalibrationScans = useMemo(() => {
    if (!activeItem) return [];
    const list: Array<{ label: string; scan: ViscoQcScan }> = [];
    if (activeItem.incomingViscoQc?.points?.some((p) => p.viscMpas != null)) {
      const s = activeItem.incomingViscoQc;
      const cond = s.measuredAt || s.sampleName || "Current";
      list.push({
        label: `Latest · ${cond} (${s.capturedAt || "Current"}) · ${s.spindle} · ${s.tempC ?? "?"}°C`,
        scan: s,
      });
    }
    (activeItem.viscoHistory || []).forEach((s, i) => {
      if (s.points?.some((p) => p.viscMpas != null)) {
        const cond = s.measuredAt || s.sampleName || "Saved";
        list.push({
          label: `History #${i + 1} · ${cond} (${s.capturedAt || "Saved"}) · ${s.spindle} · ${s.tempC ?? "?"}°C`,
          scan: s,
        });
      }
    });
    return list;
  }, [activeItem]);

  useEffect(() => {
    setCalIdxA(0);
    setCalIdxB(1);
  }, [selectedId]);

  const handleSaveThermalProfile = async (
    item: RawMaterialRecord,
    profile: ThermalCalibrationProfile | null
  ) => {
    if (!item._id) return;
    setSavingThermal(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/raw-materials/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thermalProfile: profile }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed saving thermal calibration profile");
      setStatusMsg(
        profile
          ? `Saved 2-Temp thermal calibration (${profile.refTemp1C}°C ↔ ${profile.refTemp2C}°C) for ${item.code} → MongoDB + R2.`
          : `Cleared custom thermal calibration for ${item.code}; reverted to Rheology-Aware Dual-Slope Estimator.`
      );
      await loadMaterials();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Thermal calibration save failed");
    } finally {
      setSavingThermal(false);
    }
  };

const openCreateWithCategory = (defaultCategory: RawMaterialCategory = "Pidifine Paste") => {
    setIsCreating(true);
    const needsVisco =
      defaultCategory === "Pidifine Paste" || defaultCategory === "Rheology Clay";
    setEditingRecord({
      ...EMPTY_FORM(),
      category: defaultCategory,
      incomingViscoQc: needsVisco
        ? createEmptyViscoQcScan(
            defaultCategory === "Pidifine Paste" ? "RH3" : "RH4",
            defaultCategory === "Rheology Clay"
              ? "8% Pre-Gel Lab Scan"
              : "Incoming Drum (Lab Scan)"
          )
        : null,
    });
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const openCreate = () => openCreateWithCategory("Pidifine Paste");

  const openEdit = (item: RawMaterialRecord) => {
    setIsCreating(false);
    setEditingRecord({
      ...item,
      incomingViscoQc: normalizeViscoQcScan(
        item.incomingViscoQc,
        item.category === "Pidifine Paste" ? "RH3" : "RH4",
        "Incoming Lot Scan"
      ),
    });
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const updateViscoPoint = (
    rpm: number,
    field: "viscMpas" | "torquePct",
    val: string
  ) => {
    setEditingRecord((prev) => {
      if (!prev) return prev;
      const scan: ViscoQcScan = prev.incomingViscoQc
        ? { ...prev.incomingViscoQc, points: [...prev.incomingViscoQc.points] }
        : createEmptyViscoQcScan("RH3", "Incoming Lot Scan");
      const numVal = val.trim() === "" ? null : Number(val);
      scan.points = scan.points.map((pt) =>
        pt.rpm === rpm ? { ...pt, [field]: Number.isNaN(numVal) ? null : numVal } : pt
      );
      scan.ratio10to100 = computeRatio10to100(scan);
      return { ...prev, incomingViscoQc: scan };
    });
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || !files.length || !editingRecord) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const entitySlug =
        editingRecord.slug ||
        `${editingRecord.code || "material"}-${editingRecord.lotNumber || "lot"}`;
      const newAttachments: R2Attachment[] = [...(editingRecord.attachments || [])];

      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folderType", "raw-materials");
        fd.append("entitySlug", entitySlug);
        fd.append("tag", uploadTag);

        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Failed uploading ${file.name}`);
        newAttachments.push(data.attachment);
      }

      setEditingRecord((prev) => (prev ? { ...prev, attachments: newAttachments } : prev));
      setStatusMsg(`Uploaded ${files.length} file(s) to R2 Machine Colorants/raw-materials/`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const removeAttachment = async (att: R2Attachment) => {
    try {
      await fetch(`/api/upload?key=${encodeURIComponent(att.key)}`, { method: "DELETE" });
      setEditingRecord((prev) =>
        prev
          ? {
              ...prev,
              attachments: (prev.attachments || []).filter((a) => a.key !== att.key),
            }
          : prev
      );
    } catch {
      // ignore if already deleted
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const payloadToSave: Partial<RawMaterialRecord> = { ...editingRecord };
      if (
        payloadToSave.incomingViscoQc &&
        payloadToSave.incomingViscoQc.points?.some((p) => p.viscMpas != null)
      ) {
        const sc = payloadToSave.incomingViscoQc;
        const rho =
          payloadToSave.measuredSg != null && payloadToSave.measuredSg > 0
            ? payloadToSave.measuredSg
            : sc.sampleDensityGcm3 != null && sc.sampleDensityGcm3 > 0
            ? sc.sampleDensityGcm3
            : null;
        payloadToSave.incomingViscoQc = {
          ...sc,
          sampleDensityGcm3: rho != null ? Number(rho.toFixed(3)) : null,
          ratio10to100: computeRatio10to100(sc),
          derivatives: computeViscoQcDerivatives(sc.points, {
            densityGcm3: rho,
            tempC: sc.tempC,
            spindle: sc.spindle,
            smc: sc.smc,
            scf: sc.scf,
          }),
        };
      }

      const url = isCreating
        ? "/api/raw-materials"
        : `/api/raw-materials/${editingRecord._id}`;
      const method = isCreating ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadToSave),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save raw material");

      await loadMaterials();
      setSelectedId(data.item?._id || null);
      setEditingRecord(null);
      setIsCreating(false);
      setStatusMsg(
        `Saved "${data.item?.code}" to MongoDB + mirrored spec.json inside Cloudflare R2 (kolor-canvas/Machine Colorants/)`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: RawMaterialRecord) => {
    if (
      !window.confirm(
        `Delete "${item.code} — ${item.name}" from MongoDB AND purge its files from R2 (${item.r2Prefix})?`
      )
    ) {
      return;
    }
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/raw-materials/${item._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      if (selectedId === item._id) setSelectedId(null);
      setStatusMsg(`Deleted ${item.code} from MongoDB + R2.`);
      await loadMaterials();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppNavbar activeSection="raw-materials" />

      <main className="max-w-[1540px] mx-auto px-3 sm:px-5 py-5 space-y-5">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-indigo-950 text-white rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
              <Package className="w-4 h-4" />
              Raw Material, Pidifine Paste &amp; Incoming Lot Spec Registry (MongoDB + Cloudflare R2)
            </div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Master Ingredient Specs, Incoming Pidifine ViscoQC 300 Curves &amp; Active Lot Records
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              So neither you nor the AI ever runs blind from the input stage: every Pidifine paste drum, Talc grade
              (<strong>2 µm vs 2050 N</strong>), <strong>8% Bentone WBS Pre-Gel</strong>, <strong>DELTA-S 5225</strong>,
              and humectant lot lives here with company TDS/COA data, your measured lab values (SG, % solids, pH,
              incoming ViscoQC curve), and R2 PDFs/photos inside{" "}
              <code className="text-teal-200 font-mono">kolor-canvas/Machine Colorants/raw-materials/</code>. Whenever you
              save an experiment on <strong>Pidifine + Ext. Base</strong> or <strong>Pidifine 1% Pigment Paste</strong>,
              active lot specs are automatically snapshotted alongside the batch!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3.5 py-2 rounded-lg cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add New Material / Lot
            </button>
            <Link
              href="/pidifine-extender"
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold px-3 py-2 rounded-lg"
            >
              <Layers className="w-3.5 h-3.5" /> Pidifine + Ext. Base ↗
            </Link>
            <Link
              href="/pidifine-1pct"
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold px-3 py-2 rounded-lg"
            >
              <FlaskConical className="w-3.5 h-3.5" /> Pidifine 1% Paste ↗
            </Link>
          </div>
        </div>

        {/* Status / Error Alerts */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-300 text-red-900 rounded-xl px-4 py-3 text-xs font-medium flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="text-red-700 hover:underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}
        {statusMsg && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-xl px-4 py-3 text-xs font-medium flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              {statusMsg}
            </span>
            <button onClick={() => setStatusMsg(null)} className="text-emerald-800 hover:underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Readiness Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <button
            type="button"
            onClick={() => setReadinessFilter("ALL")}
            className={`text-left rounded-xl p-3.5 border shadow-sm cursor-pointer transition ${
              readinessFilter === "ALL"
                ? "bg-white border-teal-400 ring-2 ring-teal-200"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Raw Materials</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-0.5 font-mono">{summaryStats.total}</div>
            <div className="text-[11px] text-slate-600 mt-0.5">All pastes, extenders, clays &amp; additives</div>
          </button>

          <button
            type="button"
            onClick={() =>
              setReadinessFilter((f) => (f === "MISSING_TDS" ? "ALL" : "MISSING_TDS"))
            }
            className={`text-left rounded-xl p-3.5 border shadow-sm cursor-pointer transition ${
              readinessFilter === "MISSING_TDS"
                ? "bg-amber-50 border-amber-400 ring-2 ring-amber-200"
                : "bg-white border-slate-200 hover:border-amber-300"
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">TDS / PDF Availability</div>
            <div className="text-2xl font-extrabold text-emerald-800 mt-0.5 font-mono">
              {summaryStats.tdsReady} / {summaryStats.total}
            </div>
            <div className="text-[11px] text-amber-800 font-semibold mt-0.5">
              {summaryStats.missingTds > 0
                ? `Click to view ${summaryStats.missingTds} missing TDS PDF(s)`
                : "100% TDS coverage!"}
            </div>
          </button>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-sm">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">SG &amp; pH Recorded</div>
            <div className="text-2xl font-extrabold text-teal-900 mt-0.5 font-mono">
              {summaryStats.sgAndPhReady} / {summaryStats.total}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">Specific gravity &amp; pH baseline filled</div>
          </div>

          <button
            type="button"
            onClick={() =>
              setReadinessFilter((f) => (f === "NEEDS_VISCOQC" ? "ALL" : "NEEDS_VISCOQC"))
            }
            className={`text-left rounded-xl p-3.5 border shadow-sm cursor-pointer transition ${
              readinessFilter === "NEEDS_VISCOQC"
                ? "bg-indigo-50 border-indigo-400 ring-2 ring-indigo-200"
                : "bg-white border-slate-200 hover:border-indigo-300"
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Pidifine Pastes w/ ViscoQC 300
            </div>
            <div className="text-2xl font-extrabold text-indigo-900 mt-0.5 font-mono">
              {summaryStats.pastesWithVisco} / {summaryStats.pasteCount}
            </div>
            <div className="text-[11px] text-indigo-800 font-semibold mt-0.5">
              {summaryStats.pastesNeedingVisco > 0
                ? `Click to filter ${summaryStats.pastesNeedingVisco} pastes needing scan`
                : "All 12 Pidifine pastes scanned!"}
            </div>
          </button>
        </div>

        {/* Collapsible Multi-Color Viscosity Curve & Future-Reading Deviation Graph */}
        <div className="bg-white border border-indigo-200 rounded-xl shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowViscoGraph((v) => !v)}
            className="w-full px-4 py-3 bg-indigo-950 hover:bg-indigo-900 text-white flex flex-wrap items-center justify-between gap-2 cursor-pointer transition text-left"
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <BarChart3 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>
                Viscosity Curves &amp; Future-Reading Deviation Graph (Multi-Color Overlay · 10 → 100 rpm)
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-indigo-900 border border-indigo-700 px-2.5 py-1 rounded-full">
              {showViscoGraph ? "Hide Graph" : "Open Multi-Line Graph"}
              {showViscoGraph ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </span>
          </button>
          {showViscoGraph && (
            <div className="p-3 bg-slate-50 border-t border-indigo-200">
              <RawMaterialViscoComparePanel items={items} />
            </div>
          )}
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition ${
                  categoryFilter === cat
                    ? "bg-teal-800 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {readinessFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => setReadinessFilter("ALL")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-900 text-[11px] font-bold cursor-pointer"
              >
                Filter: {readinessFilter === "MISSING_TDS" ? "Missing TDS" : "Needs ViscoQC 300"} <X className="w-3 h-3" />
              </button>
            )}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code, microns, viscosity, lot..."
                className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs w-60 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <button
              type="button"
              onClick={loadMaterials}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Full-Width Tables Section */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
            Connecting to MongoDB &amp; syncing seed specifications...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
            No materials matched your filter. Click <strong>Add New Material / Lot</strong> to create one.
          </div>
        ) : (
          <div className="space-y-6">
              {/* Quick Section Jump Navigation */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] bg-slate-100 border border-slate-200 rounded-xl px-3 py-2">
                <span className="font-bold uppercase tracking-wider text-slate-600 mr-1">
                  Jump to Structure Group:
                </span>
                {[
                  { id: "group-pigment-paste", label: "1. Pigment Pastes" },
                  { id: "group-powders-fillers", label: "2. Powders, Fillers & Clays (Talc)" },
                  { id: "group-surfactant", label: "3. Surfactants & Dispersants" },
                  { id: "group-humectant", label: "4. Humectants (PEG / PPG)" },
                  { id: "group-additives-water", label: "5. Alkali, Defoamer, Biocide & Water" },
                ].map((g) => (
                  <a
                    key={g.id}
                    href={`#${g.id}`}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-teal-50 border border-slate-300 hover:border-teal-400 font-semibold text-slate-800 transition"
                  >
                    {g.label}
                  </a>
                ))}
              </div>

              {(
                [
                  {
                    id: "group-pigment-paste",
                    title: "1. Pigment Pastes (Pre-Dispersed Colorants — Pidifine P 701–P 791)",
                    subtitle:
                      "What we are entering: Pre-dispersed pigment pastes with TDS Pigment % range, Solid Content %, Fastness, SDS / MSDS specs & incoming drum ViscoQC 300 curve (10→100 rpm).",
                    headerCls: "bg-indigo-950 text-white",
                    badgeCls: "bg-indigo-800 text-indigo-100 border-indigo-700",
                    defaultCategory: "Pidifine Paste" as RawMaterialCategory,
                    solidsColLabel: "Pigment % & Solids Range",
                    specColLabel: "TDS / COA / SDS Specs",
                    viscColLabel: "SDS Viscosity & ViscoQC 300",
                    match: (cat: RawMaterialCategory) => cat === "Pidifine Paste",
                  },
                  {
                    id: "group-powders-fillers",
                    title: "2. Powders, Extenders & Mineral Fillers (Talc 2 µm, Talc 2050 N, Clays & Benchmarks)",
                    subtitle:
                      "What we are entering: Solid powders, micronized Talc fillers (D50 / D97 microns, Oil Absorption), Bentone WBS / Attagel 50 rheology clays (8% Pre-Gel age) & extender benchmarks.",
                    headerCls: "bg-amber-900 text-white",
                    badgeCls: "bg-amber-800 text-amber-100 border-amber-700",
                    defaultCategory: "Extender" as RawMaterialCategory,
                    solidsColLabel: "Solids %",
                    specColLabel: "Microns (D50/D97) & Oil Abs / Gel Age",
                    viscColLabel: "TDS Viscosity / Base Scan",
                    match: (cat: RawMaterialCategory) => cat === "Extender" || cat === "Rheology Clay",
                  },
                  {
                    id: "group-surfactant",
                    title: "3. Surfactants & Dispersants (DELTA-S 5225, Pidicryl 6300 J, WD 5235)",
                    subtitle:
                      "What we are entering: Wetting & dispersing surfactants. Verify active %, pH (10 : 1.5 NaOH pre-neutralization), SG, viscosity & APEO-free status.",
                    headerCls: "bg-teal-900 text-white",
                    badgeCls: "bg-teal-800 text-teal-100 border-teal-700",
                    defaultCategory: "Dispersant" as RawMaterialCategory,
                    solidsColLabel: "Active %",
                    specColLabel: "Chemistry & Key Spec",
                    viscColLabel: "Viscosity Spec / Lab Scan",
                    match: (cat: RawMaterialCategory) => cat === "Dispersant",
                  },
                  {
                    id: "group-humectant",
                    title: "4. Humectants (PEG 400, PPG 725 & Non-Volatile Open-Nozzle Liquids)",
                    subtitle:
                      "What we are entering: Non-evaporating moisture-retaining glycols that stop open tinting nozzles from drying. Track SG, pH & neat viscosity.",
                    headerCls: "bg-sky-900 text-white",
                    badgeCls: "bg-sky-800 text-sky-100 border-sky-700",
                    defaultCategory: "Humectant" as RawMaterialCategory,
                    solidsColLabel: "Non-Volatile %",
                    specColLabel: "Form & Key Role",
                    viscColLabel: "Neat Viscosity Spec",
                    match: (cat: RawMaterialCategory) => cat === "Humectant",
                  },
                  {
                    id: "group-additives-water",
                    title: "5. Functional Additives, Alkali & Process Water (25% NaOH, Defoamer, Biocide, DM Water)",
                    subtitle:
                      "What we are entering: Fixed alkali (Zero-Ammonia!), air-release defoamer, in-can biocide, and < 10 ppm TDS DM Water.",
                    headerCls: "bg-slate-800 text-white",
                    badgeCls: "bg-slate-700 text-slate-100 border-slate-600",
                    defaultCategory: "Defoamer" as RawMaterialCategory,
                    solidsColLabel: "Solids / Conc %",
                    specColLabel: "Type & Critical Rule",
                    viscColLabel: "Viscosity / State",
                    match: (cat: RawMaterialCategory) =>
                      cat === "Alkali" ||
                      cat === "Defoamer" ||
                      cat === "Biocide" ||
                      cat === "Solvent / Water",
                  },
                ]
              ).map((group) => {
                const groupItems = filteredItems.filter((item) => group.match(item.category));
                if (groupItems.length === 0) return null;

                return (
                  <section
                    key={group.id}
                    id={group.id}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden scroll-mt-20"
                  >
                    {/* Section Heading ("What We Are Entering") */}
                    <div className={`px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${group.headerCls}`}>
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-sm sm:text-base font-bold">{group.title}</h2>
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${group.badgeCls}`}>
                            {groupItems.length} {groupItems.length === 1 ? "item" : "items"}
                          </span>
                        </div>
                        <p className="text-[11px] opacity-90">{group.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCreateWithCategory(group.defaultCategory)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer shrink-0 border border-white/20"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add {group.defaultCategory}
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1140px] text-xs">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-left">
                            <th className="py-2 px-3">Material &amp; Active Lot</th>
                            <th className="py-2 px-2">Uploaded Docs (TDS · COA · SDS)</th>
                            <th className="py-2 px-2 text-right">SG (g/cm³)</th>
                            <th className="py-2 px-2 text-right">pH</th>
                            <th className="py-2 px-2 text-right">{group.solidsColLabel}</th>
                            <th className="py-2 px-2">{group.specColLabel}</th>
                            <th className="py-2 px-2">{group.viscColLabel}</th>
                            <th className="py-2 px-3 text-right">Direct Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {groupItems.map((item) => {
                            const scan = item.incomingViscoQc;
                            const p10 = scan?.points?.find((p) => p.rpm === 10)?.viscMpas;
                            const p30 = scan?.points?.find((p) => p.rpm === 30)?.viscMpas;
                            const p100 = scan?.points?.find((p) => p.rpm === 100)?.viscMpas;
                            const isSelected = selectedId === item._id;
                            const isInlineEditing = inlineEditId === item._id;
                            const viscoReady = hasViscoQcReading(item);
                            const rowKey = item._id || item.slug;
                            const currentRowTag = rowUploadTag[rowKey] || "TDS";

                            // Combine built-in linkedDocs (or fallback existingPdfPath) + R2 uploaded attachments
                            const builtInDocs =
                              item.linkedDocs && item.linkedDocs.length > 0
                                ? item.linkedDocs
                                : item.existingPdfPath
                                ? [
                                    {
                                      label: item.existingPdfPath.endsWith(".jpg")
                                        ? "Brochure JPG"
                                        : "TDS / Spec PDF",
                                      docType: (item.existingPdfPath.endsWith(".jpg")
                                        ? "Brochure"
                                        : "TDS") as "TDS" | "COA" | "SDS" | "Brochure" | "Other",
                                      path: item.existingPdfPath,
                                    },
                                  ]
                                : [];

                            return (
                              <tr
                                key={item._id || item.slug}
                                onClick={() => {
                                  if (!isInlineEditing) setSelectedId(item._id || null);
                                }}
                                className={`transition ${
                                  isInlineEditing
                                    ? "bg-amber-50/70"
                                    : isSelected
                                    ? "bg-teal-50/90 cursor-pointer"
                                    : "hover:bg-slate-50 cursor-pointer"
                                }`}
                              >
                                {/* Material & Lot */}
                                <td className="py-2 px-3 align-top">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-bold text-slate-900">{item.code}</span>
                                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                                      {item.category}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-700 font-medium">{item.name}</div>
                                  {isInlineEditing ? (
                                    <input
                                      type="text"
                                      value={inlineDraft?.lotNumber || ""}
                                      onChange={(e) =>
                                        setInlineDraft((d) => ({ ...d, lotNumber: e.target.value }))
                                      }
                                      onClick={(e) => e.stopPropagation()}
                                      placeholder="Lot #"
                                      className="mt-1 border border-amber-400 rounded px-1.5 py-0.5 font-mono text-[10px] w-40 bg-white"
                                    />
                                  ) : (
                                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                                      {item.supplier || "—"} · {item.lotNumber || "No Lot"}
                                    </div>
                                  )}
                                </td>

                                {/* All Documents (TDS / COA / SDS + Uploaded R2 Files) */}
                                <td className="py-2 px-2 align-top min-w-[185px]" onClick={(e) => e.stopPropagation()}>
                                  <div className="space-y-1.5">
                                    {/* Built-in + Uploaded Document Links */}
                                    <div className="flex flex-wrap gap-1">
                                      {builtInDocs.map((doc) => {
                                        const pillColor =
                                          doc.docType === "SDS"
                                            ? "bg-purple-100 text-purple-900 hover:bg-purple-200 border-purple-200"
                                            : doc.docType === "COA"
                                            ? "bg-sky-100 text-sky-900 hover:bg-sky-200 border-sky-200"
                                            : doc.docType === "Brochure"
                                            ? "bg-amber-100 text-amber-900 hover:bg-amber-200 border-amber-200"
                                            : "bg-emerald-100 text-emerald-900 hover:bg-emerald-200 border-emerald-200";
                                        return (
                                          <a
                                            key={`${doc.docType}-${doc.path}`}
                                            href={encodeURI(doc.path)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={doc.path}
                                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-bold text-[10px] ${pillColor}`}
                                          >
                                            <Check className="w-2.5 h-2.5" />
                                            {doc.label} ↗
                                          </a>
                                        );
                                      })}

                                      {(item.attachments || []).map((att) => (
                                        <a
                                          key={att.key}
                                          href={att.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          title={`Open ${att.name}`}
                                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-semibold text-[10px] max-w-[175px] ${
                                            att.tag === "SDS"
                                              ? "bg-purple-50 text-purple-900 border-purple-300 hover:bg-purple-100"
                                              : "bg-teal-50 text-teal-900 border-teal-300 hover:bg-teal-100"
                                          }`}
                                        >
                                          <FileText className="w-2.5 h-2.5 shrink-0" />
                                          <span className="font-bold">{att.tag}:</span>
                                          <span className="truncate">{att.name}</span>
                                        </a>
                                      ))}

                                      {builtInDocs.length === 0 && (item.attachments?.length || 0) === 0 && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 font-bold text-[10px]">
                                          <AlertTriangle className="w-3 h-3" /> No Docs Uploaded
                                        </span>
                                      )}
                                    </div>

                                    {/* Inline Quick Uploader for TDS / SDS / COA / Other */}
                                    <div className="flex items-center gap-1">
                                      <select
                                        value={currentRowTag}
                                        onChange={(e) =>
                                          setRowUploadTag((prev) => ({
                                            ...prev,
                                            [rowKey]: e.target.value as R2Attachment["tag"],
                                          }))
                                        }
                                        className="border border-slate-300 rounded px-1 py-0.5 text-[10px] bg-white font-semibold text-slate-700"
                                      >
                                        <option value="TDS">TDS</option>
                                        <option value="SDS">SDS</option>
                                        <option value="COA">COA</option>
                                        <option value="Other">Doc</option>
                                      </select>
                                      <label className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-teal-100 text-slate-800 hover:text-teal-950 font-semibold text-[10px] cursor-pointer">
                                        {rowUploadingId === item._id ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                          <Upload className="w-3 h-3" />
                                        )}
                                        <span>
                                          {rowUploadingId === item._id ? "Uploading..." : `+ Upload ${currentRowTag}`}
                                        </span>
                                        <input
                                          type="file"
                                          multiple
                                          accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.txt"
                                          onChange={(e) =>
                                            handleDirectRowTdsUpload(item, e.target.files, currentRowTag)
                                          }
                                          className="hidden"
                                        />
                                      </label>
                                    </div>
                                  </div>
                                </td>

                                {/* SG */}
                                <td
                                  className="py-2 px-2 text-right font-mono align-top"
                                  onClick={(e) => isInlineEditing && e.stopPropagation()}
                                >
                                  {isInlineEditing ? (
                                    <input
                                      type="number"
                                      step="0.001"
                                      value={inlineDraft?.measuredSg ?? ""}
                                      onChange={(e) =>
                                        setInlineDraft((d) => ({
                                          ...d,
                                          measuredSg: e.target.value === "" ? null : Number(e.target.value),
                                        }))
                                      }
                                      className="w-20 text-right border border-amber-400 rounded px-1.5 py-0.5 bg-white font-mono"
                                    />
                                  ) : (
                                    <>
                                      <div className="font-bold text-slate-900">
                                        {item.measuredSg != null ? item.measuredSg.toFixed(3) : "—"}
                                      </div>
                                      <div className="text-[10px] text-slate-500 font-sans">
                                        {item.tdsDensityRange || "—"}
                                      </div>
                                    </>
                                  )}
                                </td>

                                {/* pH */}
                                <td
                                  className="py-2 px-2 text-right font-mono align-top"
                                  onClick={(e) => isInlineEditing && e.stopPropagation()}
                                >
                                  {isInlineEditing ? (
                                    <input
                                      type="number"
                                      step="0.05"
                                      value={inlineDraft?.measuredPh ?? ""}
                                      onChange={(e) =>
                                        setInlineDraft((d) => ({
                                          ...d,
                                          measuredPh: e.target.value === "" ? null : Number(e.target.value),
                                        }))
                                      }
                                      className="w-16 text-right border border-amber-400 rounded px-1.5 py-0.5 bg-white font-mono"
                                    />
                                  ) : (
                                    <>
                                      <div className="font-bold text-slate-900">
                                        {item.measuredPh != null ? item.measuredPh : "—"}
                                      </div>
                                      <div className="text-[10px] text-slate-500 font-sans">
                                        {item.tdsPhRange || "—"}
                                      </div>
                                    </>
                                  )}
                                </td>

                                {/* Solids % / Pigment % */}
                                <td
                                  className="py-2 px-2 text-right font-mono align-top"
                                  onClick={(e) => isInlineEditing && e.stopPropagation()}
                                >
                                  {isInlineEditing ? (
                                    <input
                                      type="number"
                                      step="0.1"
                                      value={inlineDraft?.measuredSolidsPct ?? ""}
                                      onChange={(e) =>
                                        setInlineDraft((d) => ({
                                          ...d,
                                          measuredSolidsPct:
                                            e.target.value === "" ? null : Number(e.target.value),
                                        }))
                                      }
                                      className="w-16 text-right border border-amber-400 rounded px-1.5 py-0.5 bg-white font-mono"
                                    />
                                  ) : item.category === "Pidifine Paste" ? (
                                    <div className="space-y-0.5">
                                      <div className="font-bold text-indigo-950">
                                        Pig {item.tdsPigmentPct || "—"}
                                      </div>
                                      <div className="text-[10px] text-slate-700">
                                        TDS Solids: {item.tdsSolidsPct || "—"}
                                      </div>
                                      {item.measuredSolidsPct != null && (
                                        <div className="text-[10px] text-emerald-800 font-semibold">
                                          Lab: {item.measuredSolidsPct}%
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <>
                                      <div className="font-bold text-slate-900">
                                        {item.measuredSolidsPct != null ? `${item.measuredSolidsPct}%` : "—"}
                                      </div>
                                      <div className="text-[10px] text-slate-500 font-sans">
                                        {item.tdsSolidsPct || "—"}
                                      </div>
                                    </>
                                  )}
                                </td>

                                {/* TDS / COA / SDS Specs (or Microns / Oil Abs) */}
                                <td
                                  className="py-2 px-2 align-top max-w-[235px]"
                                  onClick={(e) => isInlineEditing && e.stopPropagation()}
                                >
                                  {isInlineEditing ? (
                                    <div className="space-y-1">
                                      <input
                                        type="text"
                                        value={inlineDraft?.tdsParticleSize || ""}
                                        onChange={(e) =>
                                          setInlineDraft((d) => ({
                                            ...d,
                                            tdsParticleSize: e.target.value,
                                          }))
                                        }
                                        className="w-full border border-amber-400 rounded px-1.5 py-0.5 bg-white text-[11px]"
                                      />
                                      {item.category !== "Rheology Clay" && item.slug.includes("extender") && (
                                        <input
                                          type="datetime-local"
                                          value={inlineDraft?.preGelMadeDate || ""}
                                          onChange={(e) =>
                                            setInlineDraft((d) => ({
                                              ...d,
                                              preGelMadeDate: e.target.value,
                                            }))
                                          }
                                          className="w-36 border border-amber-400 rounded px-1 py-0.5 bg-white font-mono text-[10px]"
                                        />
                                      )}
                                      {item.category === "Rheology Clay" && (
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="datetime-local"
                                            value={inlineDraft?.preGelMadeDate || ""}
                                            onChange={(e) => {
                                              const made = e.target.value;
                                              const age = computePreGelAgeHours(
                                                made,
                                                item.incomingViscoQc?.capturedAt
                                              );
                                              setInlineDraft((d) => ({
                                                ...d,
                                                preGelMadeDate: made,
                                                preGelAgeHours: age ?? d?.preGelAgeHours ?? null,
                                              }));
                                            }}
                                            className="w-36 border border-amber-400 rounded px-1 py-0.5 bg-white font-mono text-[10px]"
                                          />
                                          <input
                                            type="number"
                                            step="0.5"
                                            placeholder="h"
                                            value={inlineDraft?.preGelAgeHours ?? ""}
                                            onChange={(e) =>
                                              setInlineDraft((d) => ({
                                                ...d,
                                                preGelAgeHours:
                                                  e.target.value === "" ? null : Number(e.target.value),
                                              }))
                                            }
                                            className="w-14 text-right border border-amber-400 rounded px-1 py-0.5 bg-white font-mono text-[10px]"
                                          />
                                        </div>
                                      )}
                                    </div>
                                  ) : item.category === "Pidifine Paste" ? (
                                    <div className="space-y-0.5 text-[11px]">
                                      <div className="text-slate-800 font-semibold">
                                        LF: {item.tdsLightfastness || "—"} · WF: {item.tdsWeatherfastness || "—"}
                                      </div>
                                      <div className="text-[10px] text-slate-600">
                                        {item.tdsParticleSize}
                                        {item.tdsOilAbsorption ? ` · ${item.tdsOilAbsorption}` : ""}
                                      </div>
                                      {item.sdsHighlights && (
                                        <div className="text-[10px] text-purple-900 bg-purple-50 border border-purple-200 rounded px-1.5 py-0.5">
                                          {item.sdsHighlights}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="space-y-0.5 text-[11px]">
                                      {(() => {
                                        const psd = item.tdsParticleSize || "";
                                        const isCoarse = /20–22|22\.13|19\.63|hegman ~?6/i.test(psd);
                                        const isFine = /hegman 7|≤ 12\.5|< 0\.2|< 0\.1|< 5 µm|d97 9\.63/i.test(psd);
                                        if (isCoarse) {
                                          return (
                                            <div className="inline-block px-1.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-950 font-semibold text-[10.5px]">
                                              ⚠️ {psd}
                                            </div>
                                          );
                                        }
                                        if (isFine) {
                                          return (
                                            <div className="inline-block px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-950 font-semibold text-[10.5px]">
                                              ✓ {psd}
                                            </div>
                                          );
                                        }
                                        return (
                                          <div className="text-slate-800 font-medium">
                                            {psd || "—"}
                                          </div>
                                        );
                                      })()}
                                      {item.tdsOilAbsorption && item.tdsOilAbsorption !== "N/A" && (
                                        <div className="text-[10px] text-slate-500">
                                          Oil Abs: {item.tdsOilAbsorption}
                                        </div>
                                      )}
                                      {item.preGelMadeDate && item.category !== "Rheology Clay" && (
                                        <div className="text-[10px] text-slate-700 font-mono">
                                          Made: {formatMadeDateLabel(item.preGelMadeDate)}
                                        </div>
                                      )}
                                      {item.category === "Rheology Clay" && (
                                        <div className="space-y-0.5">
                                          {item.preGelMadeDate && (
                                            <div className="text-[10px] text-slate-700 font-mono">
                                              Made: {formatMadeDateLabel(item.preGelMadeDate)}
                                            </div>
                                          )}
                                          <div
                                            className={`text-[10px] font-semibold ${
                                              (item.preGelAgeHours ?? 0) >= 48
                                                ? "text-emerald-800"
                                                : item.preGelAgeHours != null
                                                ? "text-amber-800"
                                                : "text-slate-500"
                                            }`}
                                          >
                                            8% Gel Age:{" "}
                                            {item.preGelAgeHours != null
                                              ? `${item.preGelAgeHours} h`
                                              : "Enter Date of Making"}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </td>

                                {/* Viscosity (SDS Spec & ViscoQC 300) */}
                                <td className="py-2 px-2 align-top max-w-[235px]" onClick={(e) => e.stopPropagation()}>
                                  {isInlineEditing ? (
                                    <input
                                      type="text"
                                      value={inlineDraft?.tdsViscositySpec || ""}
                                      onChange={(e) =>
                                        setInlineDraft((d) => ({
                                          ...d,
                                          tdsViscositySpec: e.target.value,
                                        }))
                                      }
                                      placeholder="TDS / SDS viscosity spec"
                                      className="w-full border border-amber-400 rounded px-1.5 py-0.5 bg-white text-[11px]"
                                    />
                                  ) : item.category === "Pidifine Paste" ||
                                    item.category === "Rheology Clay" ||
                                    item.category === "Dispersant" ||
                                    item.category === "Humectant" ||
                                    item.slug.includes("extender") ||
                                    viscoReady ? (
                                    <div className="space-y-1">
                                      {item.tdsViscositySpec && (
                                        <div className="text-[10px] text-slate-700 font-medium">
                                          {item.tdsViscositySpec}
                                        </div>
                                      )}
                                      {viscoReady ? (
                                        <button
                                          type="button"
                                          onClick={() => openEdit(item)}
                                          className="text-left bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg px-2 py-1 cursor-pointer w-full"
                                        >
                                          <div className="font-mono font-bold text-emerald-900 text-[11px]">
                                            {scan?.spindle}
                                            {scan?.smc != null ? ` (SMC ${scan.smc})` : ""} · {scan?.tempC ?? 25}°C:{" "}
                                            {p10 ?? "—"} → {p30 ?? "—"} → {p100 ?? "—"}
                                          </div>
                                          <div className="text-[10px] text-emerald-800 flex items-center justify-between gap-1">
                                            <span>
                                              Ratio: {scan?.ratio10to100 ? `${scan.ratio10to100}:1` : "Edit curve"}
                                            </span>
                                            {scan?.capturedAt && (
                                              <span className="font-mono truncate max-w-[105px]" title={scan.capturedAt}>
                                                {scan.capturedAt}
                                              </span>
                                            )}
                                          </div>
                                        </button>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => openEdit(item)}
                                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-semibold text-[11px] cursor-pointer"
                                        >
                                          <Activity className="w-3 h-3" /> Pull / Record ViscoQC 300
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="space-y-0.5 text-[11px]">
                                      <div className="text-slate-800">{item.tdsViscositySpec || "—"}</div>
                                    </div>
                                  )}
                                </td>

                                {/* Direct Actions */}
                                <td className="py-2 px-3 text-right align-top" onClick={(e) => e.stopPropagation()}>
                                  {isInlineEditing ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={inlineSaving}
                                        onClick={() => saveInlineEdit(item)}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[11px] cursor-pointer"
                                      >
                                        {inlineSaving ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                          <Save className="w-3 h-3" />
                                        )}
                                        Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setInlineEditId(null);
                                          setInlineDraft(null);
                                        }}
                                        className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-[11px] cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => startInlineEdit(item)}
                                        title="Quick-Edit Lot, SG, pH, Solids, Microns & Viscosity Inline"
                                        className="px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-semibold text-[10px] cursor-pointer"
                                      >
                                        Quick Edit
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => openEdit(item)}
                                        title="Edit Full Specs, ViscoQC 300 & Upload Files"
                                        className="p-1.5 rounded bg-slate-100 hover:bg-teal-100 text-slate-700 hover:text-teal-900 cursor-pointer"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDelete(item)}
                                        title="Delete Material"
                                        className="p-1.5 rounded bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-800 cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                );
              })}
            </div>
        )}
      </main>

      {/* FULL-PAGE MATERIAL DETAIL, RHEOLOGY & MULTI-LINE GRAPH MODAL */}
      {activeItem && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 flex items-start justify-center p-2 sm:p-5 overflow-y-auto"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="bg-white border-2 border-teal-300 rounded-2xl shadow-2xl w-full max-w-[1440px] max-h-[94vh] overflow-y-auto p-5 space-y-5 text-xs my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3.5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold uppercase tracking-wider text-teal-700">
                  <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-900">{activeItem.category}</span>
                  <span className="font-mono text-slate-600">Lot {activeItem.lotNumber}</span>
                  {activeItem.preGelMadeDate && (
                    <span className="font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      Made: {formatMadeDateLabel(activeItem.preGelMadeDate)}
                    </span>
                  )}
                  {activeItem.category === "Rheology Clay" && activeItem.preGelAgeHours != null && (
                    <span
                      className={`font-mono px-2 py-0.5 rounded border ${
                        activeItem.preGelAgeHours >= 48
                          ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                          : "bg-amber-100 text-amber-900 border-amber-300"
                      }`}
                    >
                      Age: {activeItem.preGelAgeHours} h
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                  {activeItem.code} — {activeItem.name}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Supplier: {activeItem.supplier || "—"} · Received: {activeItem.receivedDate || "—"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(activeItem)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer shadow-xs"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit Specs / Pull ViscoQC / Upload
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

            {/* Row 1: 3-Column Specs + Lab QC + Documents/Notes */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-200 pb-1.5 mb-1">
                  Company TDS / COA Specs
                </div>
                <div><strong>Pigment %:</strong> {activeItem.tdsPigmentPct || "—"}</div>
                <div><strong>Solids %:</strong> {activeItem.tdsSolidsPct || "—"}</div>
                <div><strong>SG Range:</strong> {activeItem.tdsDensityRange || "—"}</div>
                <div><strong>pH Range:</strong> {activeItem.tdsPhRange || "—"}</div>
                {(() => {
                  const psd = activeItem.tdsParticleSize || "";
                  const isCoarse = /20–22|22\.13|19\.63|hegman ~?6/i.test(psd);
                  const isFine = /hegman 7|≤ 12\.5|< 0\.2|< 0\.1|< 5 µm|d97 9\.63/i.test(psd);
                  const cls = isCoarse
                    ? "bg-amber-50 border-amber-300 text-amber-950"
                    : isFine
                    ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                    : "bg-sky-50/70 border-sky-200 text-slate-900";
                  const badge = isCoarse
                    ? "⚠️ Coarse Top-Size (>12.5 µm)"
                    : isFine
                    ? "✓ Fine / Valve-Safe"
                    : null;
                  return (
                    <div className={`rounded-lg border px-2.5 py-1.5 my-1 ${cls}`}>
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-bold text-[11px] uppercase tracking-wide">
                          PSD / Microns:
                          <RheologyInfoButton
                            topic="psd"
                            onClick={setHelpTopic}
                            title="Explain why PSD Microns (D50/D97) & Hegman matter"
                          />
                        </span>
                        {badge && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              isCoarse
                                ? "bg-amber-200/80 text-amber-950"
                                : "bg-emerald-200/80 text-emerald-950"
                            }`}
                          >
                            {badge}
                          </span>
                        )}
                      </div>
                      <div className="font-semibold text-[11.5px] mt-0.5">{psd || "—"}</div>
                    </div>
                  );
                })()}
                <div><strong>Oil Abs. / Composition:</strong> {activeItem.tdsOilAbsorption || "—"}</div>
                <div><strong>TDS Viscosity:</strong> {activeItem.tdsViscositySpec || "—"}</div>
              </div>

              <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-emerald-950 text-xs uppercase tracking-wider border-b border-emerald-200 pb-1.5 mb-1">
                  User Lab-Measured Lot QC
                </div>
                <div><strong>Measured SG:</strong> <span className="font-mono font-bold">{activeItem.measuredSg ?? "—"}</span> g/cm³</div>
                <div><strong>Oven Solids / Conc:</strong> <span className="font-mono font-bold">{activeItem.measuredSolidsPct ?? "—"}</span> %</div>
                <div><strong>Measured pH:</strong> <span className="font-mono font-bold">{activeItem.measuredPh ?? "—"}</span></div>
                <div><strong>Moisture %:</strong> <span className="font-mono font-bold">{activeItem.measuredMoisturePct ?? "—"}</span> %</div>
                {(activeItem.category === "Rheology Clay" || activeItem.preGelMadeDate) && (
                  <>
                    <div>
                      <strong>Date of Making:</strong>{" "}
                      <span className="font-mono font-semibold">{formatMadeDateLabel(activeItem.preGelMadeDate)}</span>
                    </div>
                    <div>
                      <strong>Pre-Gel / Batch Age:</strong>{" "}
                      <span
                        className={`font-mono font-bold ${
                          (activeItem.preGelAgeHours ?? 0) >= 48
                            ? "text-emerald-800"
                            : "text-amber-700"
                        }`}
                      >
                        {activeItem.preGelAgeHours != null ? `${activeItem.preGelAgeHours} h` : "Not set"}
                      </span>
                    </div>
                  </>
                )}
                {activeItem.safetyAndHandlingNotes && (
                  <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-[11px] text-amber-950 leading-relaxed">
                    <strong>Handling Note:</strong> {activeItem.safetyAndHandlingNotes}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span>Documents (TDS · COA · SDS · R2)</span>
                  {activeItem.r2JsonKey && (
                    <a
                      href={`/api/r2-file?key=${encodeURIComponent(activeItem.r2JsonKey)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-700 hover:underline font-mono text-[10px]"
                    >
                      <FileJson className="w-3 h-3" /> spec.json ↗
                    </a>
                  )}
                </div>

                {activeItem.sdsHighlights && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-2.5 text-[11px] text-purple-950 leading-relaxed">
                    <strong>SDS / MSDS:</strong> {activeItem.sdsHighlights}
                  </div>
                )}

                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {(activeItem.linkedDocs && activeItem.linkedDocs.length > 0
                    ? activeItem.linkedDocs
                    : activeItem.existingPdfPath
                    ? [
                        {
                          label: "Built-in Local Spec / Folder",
                          docType: "TDS" as const,
                          path: activeItem.existingPdfPath,
                        },
                      ]
                    : []
                  ).map((doc) => (
                    <a
                      key={`${doc.docType}-${doc.path}`}
                      href={encodeURI(doc.path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-between px-3 py-1.5 rounded-lg border hover:bg-slate-50 font-semibold ${
                        doc.docType === "SDS"
                          ? "border-purple-200 bg-purple-50/40 text-purple-900"
                          : "border-slate-200 text-teal-800"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 shrink-0" /> {doc.label}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ))}

                  {(activeItem.attachments || []).map((att) => (
                    <a
                      key={att.key}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <span className="flex items-center gap-2 truncate text-slate-800">
                        {att.contentType.startsWith("image/") ? (
                          <ImageIcon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold">
                          {att.tag}
                        </span>
                        <span className="truncate font-medium">{att.name}</span>
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Full ViscoQC 300 Speed Scan & Derived Rheology Cards */}
            {activeItem.incomingViscoQc && (
              <div className="border border-indigo-200 rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="flex flex-wrap items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-300" />
                    ViscoQC 300 Latest Scan — {activeItem.incomingViscoQc.spindle}
                    {activeItem.incomingViscoQc.smc != null ? ` (SMC ${activeItem.incomingViscoQc.smc})` : ""} ·{" "}
                    {activeItem.incomingViscoQc.tempC ?? 25} °C · {activeItem.incomingViscoQc.cup || "200 mL"}
                    {activeItem.incomingViscoQc.measuredAt && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10.5px]">
                        {activeItem.incomingViscoQc.measuredAt}
                      </span>
                    )}
                    {activeItem.incomingViscoQc.sampleName && (
                      <span className="font-mono text-[10.5px] text-indigo-200">
                        ({activeItem.incomingViscoQc.sampleName})
                      </span>
                    )}
                  </span>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                    {activeItem.incomingViscoQc.capturedAt && (
                      <span className="text-indigo-200">Tested: {activeItem.incomingViscoQc.capturedAt}</span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-indigo-800 border border-indigo-600">
                      Ratio 10÷100:{" "}
                      {activeItem.incomingViscoQc.ratio10to100
                        ? `${activeItem.incomingViscoQc.ratio10to100}:1`
                        : "—"}
                    </span>
                  </div>
                </div>

                {/* 10-Speed Strip */}
                <div className="p-3 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 text-center font-mono text-[11px] bg-white">
                  {activeItem.incomingViscoQc.points.map((pt) => {
                    const sgUsed = activeItem.measuredSg ?? activeItem.incomingViscoQc?.sampleDensityGcm3;
                    const kin =
                      sgUsed && sgUsed > 0 && pt.viscMpas != null
                        ? Number((pt.viscMpas / sgUsed).toFixed(1))
                        : null;
                    return (
                      <div key={pt.rpm} className="bg-slate-50 border border-slate-200 rounded-lg p-2 space-y-0.5">
                        <div className="text-[10px] font-bold text-slate-500">{pt.rpm} rpm</div>
                        <div className="text-sm font-extrabold text-slate-900">
                          {pt.viscMpas != null ? pt.viscMpas : "—"}
                        </div>
                        <div className="text-[10px] font-semibold text-indigo-700">
                          {pt.torquePct != null ? `${pt.torquePct}% Tq` : "—"}
                        </div>
                        {kin != null && (
                          <div className="text-[9.5px] text-sky-800" title="Calculated Kinematic Viscosity (mPa·s / SG)">
                            ν {kin}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Auto-Derived Rheology Analytics Strip */}
                {(() => {
                  const scan = activeItem.incomingViscoQc!;
                  const deriv =
                    scan.derivatives ??
                    computeViscoQcDerivatives(scan.points, {
                      densityGcm3: activeItem.measuredSg ?? scan.sampleDensityGcm3,
                      tempC: scan.tempC,
                      spindle: scan.spindle,
                      smc: scan.smc,
                      scf: scan.scf,
                    });
                  const hasAnyPt = scan.points.some((p) => p.viscMpas != null);
                  if (!hasAnyPt) return null;
                  return (
                    <div className="p-3 bg-indigo-50/50 border-t border-indigo-200 space-y-2">
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono text-[11px]">
                        <div className="bg-white border border-indigo-200 rounded-lg p-2.5">
                          <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500 flex items-center justify-between">
                            <span>Power-Law n / K</span>
                            <RheologyInfoButton
                              topic="powerLaw"
                              onClick={setHelpTopic}
                              title="Explain Power-Law n & K in plain English"
                            />
                          </div>
                          <div className="font-bold text-indigo-950">n = {deriv.powerLawN ?? "—"}</div>
                          <div className="text-[10px] text-slate-600">
                            K={deriv.powerLawK ?? "—"} · R²={deriv.powerLawR2 ?? "—"}
                          </div>
                        </div>
                        <div className="bg-white border border-indigo-200 rounded-lg p-2.5">
                          <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500 flex items-center justify-between">
                            <span>Yield Torque T₀%</span>
                            <RheologyInfoButton
                              topic="yield"
                              onClick={setHelpTopic}
                              title="Explain Yield Torque T₀% & Est. KU"
                            />
                          </div>
                          <div className="font-bold text-emerald-800">
                            {deriv.zeroRpmTorqueInterceptPct != null ? `${deriv.zeroRpmTorqueInterceptPct}%` : "—"}
                          </div>
                          <div className="text-[10px] text-slate-600">
                            {deriv.minTorquePct ?? "—"}–{deriv.maxTorquePct ?? "—"}% Tq · Est. {deriv.estStormerKu ?? "—"} KU
                          </div>
                        </div>
                        <div className="bg-white border border-indigo-200 rounded-lg p-2.5">
                          <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">
                            Kin. Visc ({deriv.sampleDensityUsedGcm3 != null ? `@${deriv.sampleDensityUsedGcm3}` : "Need SG"})
                          </div>
                          <div className="font-bold text-sky-900">
                            10 rpm: {deriv.kinVisc10Mm2s ?? "—"}
                          </div>
                          <div className="text-[10px] text-slate-600">
                            100 rpm: {deriv.kinVisc100Mm2s ?? "—"} mm²/s
                          </div>
                        </div>
                        <div className="bg-white border border-indigo-200 rounded-lg p-2.5">
                          <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">Split Ratios</div>
                          <div className="font-bold text-slate-900">10÷30: {deriv.ratio10to30 ?? "—"}</div>
                          <div className="text-[10px] text-slate-600">
                            10÷50: {deriv.ratio10to50 ?? "—"} · 50÷100: {deriv.ratio50to100 ?? "—"}
                          </div>
                        </div>
                        <div className="bg-white border border-indigo-200 rounded-lg p-2.5">
                          <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">Extrapolated High RPM</div>
                          <div className="font-bold text-slate-900">250 rpm: {deriv.pred250RpmMpas ?? "—"}</div>
                          <div className="text-[10px] text-slate-600">
                            200: {deriv.pred200RpmMpas ?? "—"} · 300: {deriv.pred300RpmMpas ?? "—"}
                          </div>
                        </div>
                        <div className="bg-white border border-indigo-200 rounded-lg p-2.5">
                          <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">Normalized @ 25 °C</div>
                          <div className="font-bold text-slate-900">
                            {deriv.vis10At25C ?? "—"} → {deriv.vis100At25C ?? "—"}
                          </div>
                          <div className="text-[10px] text-slate-600">
                            Max 100rpm: {deriv.fullScale100RpmMpas ?? "—"}
                          </div>
                        </div>
                      </div>
                      {(scan.scf != null || scan.msUid || scan.totalRuntimeSec) && (
                        <div className="text-[10.5px] font-mono text-indigo-900 flex flex-wrap gap-3">
                          {scan.msUid && <span>MS UID: {scan.msUid}</span>}
                          {scan.scf != null && <span>SCF (Multiplier): {scan.scf}</span>}
                          {scan.src != null && <span>SRC: {scan.src}</span>}
                          {scan.ymc != null && <span>YMC: {scan.ymc}</span>}
                          {scan.totalRuntimeSec ? <span>Duration: {formatDurationCompact(scan.totalRuntimeSec)}</span> : null}
                          {deriv.recommendedSpindle && <span>· {deriv.recommendedSpindle}</span>}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {(activeItem.incomingViscoQc.extraPoints?.length ||
                  activeItem.incomingViscoQc.extraFields ||
                  activeItem.incomingViscoQc.rawStreamText) && (
                  <details className="border-t border-indigo-200 bg-slate-50/80 text-[11px]">
                    <summary className="px-4 py-2 font-bold text-indigo-950 cursor-pointer hover:bg-indigo-50/60">
                      View All ViscoQC Export Fields &amp; Exact Raw Serial Stream
                      {activeItem.incomingViscoQc.extraFields
                        ? ` (${Object.keys(activeItem.incomingViscoQc.extraFields).length} live fields)`
                        : ""}
                    </summary>
                    <div className="p-3 space-y-2.5 border-t border-indigo-100">
                      {activeItem.incomingViscoQc.extraFields && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-1.5 text-[10px]">
                          {Object.entries(activeItem.incomingViscoQc.extraFields).map(([k, v]) => (
                            <div key={k} className="bg-white border border-slate-200 rounded px-2 py-1">
                              <span className="text-slate-500 font-semibold">{k}: </span>
                              <span className="font-mono font-bold text-slate-900">{v}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {activeItem.incomingViscoQc.rawStreamText && (
                        <pre className="p-3 rounded-lg bg-slate-950 text-emerald-200 font-mono text-[10.5px] max-h-60 overflow-auto whitespace-pre-wrap">
                          {activeItem.incomingViscoQc.rawStreamText}
                        </pre>
                      )}
                    </div>
                  </details>
                )}

                {(activeItem.viscoHistory?.length || 0) > 0 && (
                  <div className="border-t border-indigo-200 bg-white px-4 py-3 space-y-1.5 text-[11px]">
                    <div className="font-bold text-indigo-950 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" /> Archived / Prior Scans ({activeItem.viscoHistory!.length})
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {activeItem.viscoHistory!.map((hs, idx) => {
                        const h10 = hs.points.find((p) => p.rpm === 10)?.viscMpas;
                        const h100 = hs.points.find((p) => p.rpm === 100)?.viscMpas;
                        return (
                          <div
                            key={`${hs.capturedAt || idx}-${idx}`}
                            className="flex items-center justify-between font-mono text-[10.5px] bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 gap-2"
                          >
                            <span className="truncate">
                              #{idx + 1} ·{" "}
                              <strong className="font-sans text-indigo-950">
                                {hs.measuredAt || hs.sampleName || "Saved"}
                              </strong>
                              {hs.sampleName && hs.measuredAt !== hs.sampleName ? ` (${hs.sampleName})` : ""} ·{" "}
                              {hs.capturedAt || "Saved"} · {hs.spindle} ({hs.tempC ?? 25}°C)
                            </span>
                            <span className="font-bold text-slate-900 shrink-0 ml-2">
                              {h10 ?? "—"} → {h100 ?? "—"} mPa·s
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Row 2B: 2-Temperature Thermal Self-Calibration Profile */}
            <div className="bg-sky-50/60 border border-sky-200 rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-sky-950 flex items-center gap-2">
                    <span>Temperature Normalization &amp; 2-Point Self-Calibration (15–35 °C Core · 36–50 °C Hot Extender)</span>
                    {activeItem.thermalProfile ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold">
                        Calibrated ({activeItem.thermalProfile.refTemp1C}°C ↔ {activeItem.thermalProfile.refTemp2C}°C)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold">
                        Using Dual-Slope Estimator
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Use <strong>As-Is | 15°C | 20°C | 25°C | 30°C | 35°C</strong> (Safe Core) or <strong>45°C / 50°C / custom °C</strong> (Summer Thinning Floor) in the graph toolbar below without altering raw ViscoQC readings.
                  </p>
                </div>

                {activeItem.thermalProfile && (
                  <button
                    type="button"
                    disabled={savingThermal}
                    onClick={() => handleSaveThermalProfile(activeItem, null)}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 font-semibold cursor-pointer disabled:opacity-50 text-[11px]"
                  >
                    Clear Custom Calibration
                  </button>
                )}
              </div>

              {activeItem.thermalProfile ? (
                <div className="bg-white border border-emerald-200 rounded-lg p-3 space-y-1.5 text-[11px]">
                  <div className="font-semibold text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Active Material Profile: {activeItem.thermalProfile.sourceNote || "2-Temp Pair"} · Mean sensitivity{" "}
                      {(activeItem.thermalProfile.meanBetaPerC * 100).toFixed(2)}%/°C
                    </span>
                    <span className="font-mono text-emerald-800">
                      10 rpm: {activeItem.thermalProfile.pctPerCAt10 ?? "—"}%/°C · 100 rpm:{" "}
                      {activeItem.thermalProfile.pctPerCAt100 ?? "—"}%/°C
                    </span>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 font-mono text-[10px] pt-1">
                    {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((r) => {
                      const b = activeItem.thermalProfile?.betaByRpm?.[r];
                      const pct = b != null ? ((Math.exp(b) - 1) * 100).toFixed(2) : "—";
                      return (
                        <div key={r} className="bg-emerald-50 border border-emerald-200 rounded px-1.5 py-1 text-center">
                          <div className="text-[9px] text-slate-500">{r} rpm</div>
                          <div className="font-bold text-emerald-900">{pct}%/°C</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                (() => {
                  const estN = activeItem.incomingViscoQc?.derivatives?.powerLawN ?? null;
                  const p10 = ((Math.exp(estimateBetaPerC(10, estN)) - 1) * 100).toFixed(2);
                  const p100 = ((Math.exp(estimateBetaPerC(100, estN)) - 1) * 100).toFixed(2);
                  return (
                    <div className="bg-white border border-sky-200 rounded-lg px-3 py-2 text-[11px] text-slate-700 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong>Current Generic Dual-Slope Estimate:</strong> ~<strong>{p10}%/°C</strong> at 10 rpm (clay structure) → ~<strong>{p100}%/°C</strong> at 100 rpm (liquid carrier).
                      </span>
                      <span className="text-[10.5px] text-sky-900 font-medium">
                        {activeCalibrationScans.length < 2
                          ? "Tip: Measure this same material once at another room temperature (≥ 2 °C apart, e.g. 25 °C & 30 °C) and save to calibrate exact per-RPM %/°C."
                          : "Select two scans ≥ 2 °C apart below to calibrate exact per-RPM %/°C."}
                      </span>
                    </div>
                  );
                })()
              )}

              {activeCalibrationScans.length >= 2 &&
                (() => {
                  const scA = activeCalibrationScans[calIdxA]?.scan;
                  const scB = activeCalibrationScans[calIdxB]?.scan;
                  const candidate =
                    scA && scB && calIdxA !== calIdxB
                      ? computeTwoTempCalibration(scA, scB)
                      : null;
                  return (
                    <div className="bg-white border border-sky-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-800">Calibrate from Two Scans:</span>
                        <select
                          value={calIdxA}
                          onChange={(e) => setCalIdxA(Number(e.target.value))}
                          className="border border-slate-300 rounded px-2 py-1 bg-white font-mono text-[10.5px]"
                        >
                          {activeCalibrationScans.map((entry, idx) => (
                            <option key={idx} value={idx}>
                              {entry.label}
                            </option>
                          ))}
                        </select>
                        <span className="font-bold text-slate-400">vs</span>
                        <select
                          value={calIdxB}
                          onChange={(e) => setCalIdxB(Number(e.target.value))}
                          className="border border-slate-300 rounded px-2 py-1 bg-white font-mono text-[10.5px]"
                        >
                          {activeCalibrationScans.map((entry, idx) => (
                            <option key={idx} value={idx}>
                              {entry.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {candidate ? (
                        <button
                          type="button"
                          disabled={savingThermal}
                          onClick={() => handleSaveThermalProfile(activeItem, candidate)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer disabled:opacity-50"
                        >
                          {savingThermal ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Save className="w-3.5 h-3.5" />
                          )}
                          Save {candidate.refTemp1C}°C ↔ {candidate.refTemp2C}°C Calibration (10rpm {candidate.pctPerCAt10}%/°C · 100rpm {candidate.pctPerCAt100}%/°C)
                        </button>
                      ) : (
                        <span className="text-[10.5px] font-medium text-amber-800">
                          Choose 2 scans of the same material at least 2 °C apart (e.g. 25 °C &amp; 30 °C) to compute calibration.
                        </span>
                      )}
                    </div>
                  );
                })()}
            </div>

            {/* Row 3: Full-Width Multi-Color Viscosity Curve & Future-Reading Deviation Graph */}
            <RawMaterialViscoComparePanel
              items={items}
              focusMaterialId={activeItem._id || activeItem.slug}
            />
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {editingRecord && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] overflow-y-auto p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {isCreating ? "Add Raw Material / New Incoming Lot" : `Edit ${editingRecord.code} — ${editingRecord.name}`}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Saves to MongoDB + mirrors spec.json inside Cloudflare R2 (kolor-canvas/Machine Colorants/raw-materials/)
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

            {/* Identity & Lot */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Material Code *</span>
                <input
                  required
                  type="text"
                  value={editingRecord.code || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, code: e.target.value })}
                  placeholder="e.g. P 765 or TALC-2UM"
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-slate-700">Material Name *</span>
                <input
                  required
                  type="text"
                  value={editingRecord.name || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Category *</span>
                <select
                  value={editingRecord.category || "Pidifine Paste"}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      category: e.target.value as RawMaterialCategory,
                    })
                  }
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                >
                  {CATEGORIES.filter((c) => c !== "ALL").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Supplier</span>
                <input
                  type="text"
                  value={editingRecord.supplier || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, supplier: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Active Lot / Drum #</span>
                <input
                  type="text"
                  value={editingRecord.lotNumber || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, lotNumber: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                />
              </label>
            </div>

            {/* Measured Lab QC */}
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-emerald-950">
                  User Lab-Measured Lot QC (Overrides Assumed Specs)
                </span>
                {editingRecord.category === "Rheology Clay" && (
                  <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full">
                    Target 8% WBS Pre-Gel Age ≥ 48 h · SG ~1.050 g/cm³ · pH 8.5–10.5
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold">Measured SG (g/cm³)</span>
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
                    className="w-full border border-emerald-300 rounded px-2 py-1 font-mono bg-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold">Solids / Conc %</span>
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
                    className="w-full border border-emerald-300 rounded px-2 py-1 font-mono bg-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold">Measured pH</span>
                  <input
                    type="number"
                    step="0.05"
                    value={editingRecord.measuredPh ?? ""}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        measuredPh: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="w-full border border-emerald-300 rounded px-2 py-1 font-mono bg-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold">Moisture %</span>
                  <input
                    type="number"
                    step="0.1"
                    value={editingRecord.measuredMoisturePct ?? ""}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        measuredMoisturePct: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="w-full border border-emerald-300 rounded px-2 py-1 font-mono bg-white"
                  />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-[11px] font-semibold">Date of Making (Pre-Gel / Batch)</span>
                  <input
                    type="datetime-local"
                    value={editingRecord.preGelMadeDate || ""}
                    onChange={(e) => {
                      const made = e.target.value;
                      const calcAge = computePreGelAgeHours(
                        made,
                        editingRecord.incomingViscoQc?.capturedAt
                      );
                      setEditingRecord({
                        ...editingRecord,
                        preGelMadeDate: made,
                        preGelAgeHours: calcAge ?? editingRecord.preGelAgeHours ?? null,
                      });
                    }}
                    className="w-full border border-emerald-300 rounded px-2 py-1 font-mono bg-white text-[11px]"
                  />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold">Pre-Gel Age (hrs)</span>
                    {editingRecord.preGelMadeDate && (
                      <button
                        type="button"
                        onClick={() => {
                          const calc = computePreGelAgeHours(
                            editingRecord.preGelMadeDate,
                            editingRecord.incomingViscoQc?.capturedAt
                          );
                          if (calc != null) {
                            setEditingRecord({ ...editingRecord, preGelAgeHours: calc });
                          }
                        }}
                        className="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Auto-calc
                      </button>
                    )}
                  </div>
                  <input
                    type="number"
                    step="0.5"
                    value={editingRecord.preGelAgeHours ?? ""}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        preGelAgeHours: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    placeholder="e.g. 48"
                    className="w-full border border-emerald-300 rounded px-2 py-1 font-mono bg-white"
                  />
                </label>
              </div>
            </div>

            {/* Incoming ViscoQC 300 Scan */}
            {editingRecord.incomingViscoQc && (
              <div className="bg-indigo-50/50 border border-indigo-200 rounded-xl p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-indigo-950 block">
                      ViscoQC 300 Lab Scan — Raw Paste / 8% Pre-Gel (10 → 100 rpm · mPa·s &amp; Torque %)
                    </span>
                    <span className="text-[10px] text-indigo-800">
                      Pull via USB COM or paste/load your V-Collect export — Spindle, SMC, Date/Time &amp; speeds auto-fill.
                      {editingRecord.incomingViscoQc.ratio10to100 != null && (
                        <strong className="ml-2 font-mono">
                          · Ratio 10÷100 = {editingRecord.incomingViscoQc.ratio10to100}:1
                        </strong>
                      )}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViscoUsbOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer shadow-xs"
                    >
                      <Usb className="w-3.5 h-3.5" /> Pull from ViscoQC DB / USB / Log
                    </button>
                    {editingRecord.incomingViscoQc.points.some((p) => p.viscMpas != null) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Clear the current ViscoQC 300 scan from this raw material? (Click Save Material Spec to apply to MongoDB)"
                            )
                          ) {
                            setEditingRecord({
                              ...editingRecord,
                              incomingViscoQc: createEmptyViscoQcScan(
                                editingRecord.incomingViscoQc?.spindle || "RH4",
                                "Baseline Scan"
                              ),
                            });
                            setStatusMsg("Cleared current ViscoQC scan on form — click Save Material Spec to persist.");
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Clear Current Scan
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-white border border-indigo-200 rounded-lg p-2.5">
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-bold text-indigo-950">Spindle #</span>
                    <select
                      value={editingRecord.incomingViscoQc.spindle}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          incomingViscoQc: {
                            ...editingRecord.incomingViscoQc!,
                            spindle: e.target.value as ViscoQcScan["spindle"],
                          },
                        })
                      }
                      className="w-full border border-indigo-300 rounded px-2 py-1 bg-white font-semibold"
                    >
                      {["RH2", "RH3", "RH4", "RH5", "RH6", "RH7"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-bold text-indigo-950">SMC (Auto/Manual)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={editingRecord.incomingViscoQc.smc ?? ""}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          incomingViscoQc: {
                            ...editingRecord.incomingViscoQc!,
                            smc: e.target.value === "" ? null : Number(e.target.value),
                          },
                        })
                      }
                      placeholder="e.g. 20"
                      className="w-full border border-indigo-300 rounded px-2 py-1 bg-white font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-bold text-indigo-950">Measuring Cup</span>
                    <select
                      value={editingRecord.incomingViscoQc.cup || "200 mL (70 mm groove)"}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          incomingViscoQc: {
                            ...editingRecord.incomingViscoQc!,
                            cup: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-indigo-300 rounded px-2 py-1 bg-white font-semibold"
                    >
                      <option value="200 mL (70 mm groove)">200 mL (70 mm groove)</option>
                      <option value="250 mL Beaker">250 mL Beaker</option>
                      <option value="600 mL + Guard R">600 mL + Guard R</option>
                    </select>
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-bold text-indigo-950">Temp (°C)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={editingRecord.incomingViscoQc.tempC ?? ""}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          incomingViscoQc: {
                            ...editingRecord.incomingViscoQc!,
                            tempC: e.target.value === "" ? null : Number(e.target.value),
                          },
                        })
                      }
                      placeholder="25"
                      className="w-full border border-indigo-300 rounded px-2 py-1 bg-white font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-bold text-indigo-950">Test Date/Time</span>
                    <input
                      type="text"
                      value={editingRecord.incomingViscoQc.capturedAt || ""}
                      onChange={(e) => {
                        const cap = e.target.value;
                        const age = computePreGelAgeHours(editingRecord.preGelMadeDate, cap);
                        setEditingRecord({
                          ...editingRecord,
                          preGelAgeHours: age ?? editingRecord.preGelAgeHours ?? null,
                          incomingViscoQc: {
                            ...editingRecord.incomingViscoQc!,
                            capturedAt: cap,
                          },
                        });
                      }}
                      placeholder="Auto from ViscoQC"
                      className="w-full border border-indigo-300 rounded px-2 py-1 bg-white font-mono text-[11px]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {editingRecord.incomingViscoQc.points.map((pt) => (
                    <div key={pt.rpm} className="bg-white border border-indigo-200 rounded-lg p-2 space-y-1">
                      <div className="font-bold text-indigo-900 text-[11px]">{pt.rpm} rpm</div>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="mPa·s"
                        value={pt.viscMpas ?? ""}
                        onChange={(e) => updateViscoPoint(pt.rpm, "viscMpas", e.target.value)}
                        className="w-full border border-slate-300 rounded px-1.5 py-0.5 font-mono text-[11px]"
                      />
                      <input
                        type="number"
                        step="0.1"
                        placeholder="Tq %"
                        value={pt.torquePct ?? ""}
                        onChange={(e) => updateViscoPoint(pt.rpm, "torquePct", e.target.value)}
                        className="w-full border border-slate-200 rounded px-1.5 py-0.5 font-mono text-[10px]"
                      />
                    </div>
                  ))}
                </div>

                <label className="block space-y-1">
                  <span className="text-[10px] font-bold text-indigo-950">ViscoQC / Gel Appearance Notes</span>
                  <input
                    type="text"
                    value={editingRecord.incomingViscoQc.notes || ""}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        incomingViscoQc: {
                          ...editingRecord.incomingViscoQc!,
                          notes: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Smooth translucent 8% WBS pre-gel, no lumps, zero water separation"
                    className="w-full border border-indigo-200 rounded px-2 py-1 bg-white text-[11px]"
                  />
                </label>

                    {(editingRecord.incomingViscoQc.extraFields ||
                  editingRecord.incomingViscoQc.rawStreamText) && (
                  <details className="bg-white border border-indigo-200 rounded-lg overflow-hidden text-[11px]">
                    <summary className="px-3 py-1.5 bg-indigo-100/70 font-bold text-indigo-950 cursor-pointer">
                      Saved ViscoQC Export Metadata &amp; Exact Raw Serial Log (
                      {editingRecord.incomingViscoQc.extraFields
                        ? `${Object.keys(editingRecord.incomingViscoQc.extraFields).length} live fields`
                        : "Raw"}
                      {editingRecord.incomingViscoQc.rawStreamText
                        ? ` · ${editingRecord.incomingViscoQc.rawStreamText.length.toLocaleString()} chars`
                        : ""}
                      )
                    </summary>
                    <div className="p-2.5 space-y-2">
                      {editingRecord.incomingViscoQc.extraFields && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px]">
                          {Object.entries(editingRecord.incomingViscoQc.extraFields).map(([k, v]) => (
                            <div key={k} className="bg-slate-50 border border-slate-200 rounded px-2 py-1">
                              <div className="text-slate-500 font-semibold truncate">{k}</div>
                              <div className="font-mono font-bold text-slate-900 truncate" title={v}>
                                {v}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      {editingRecord.incomingViscoQc.rawStreamText && (
                        <pre className="p-2.5 rounded bg-slate-950 text-emerald-200 font-mono text-[10px] max-h-56 overflow-auto whitespace-pre-wrap">
                          {editingRecord.incomingViscoQc.rawStreamText}
                        </pre>
                      )}
                    </div>
                  </details>
                )}

                {/* Historical / Time-Series Scans Management */}
                <div className="bg-white border border-indigo-200 rounded-lg p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-indigo-700" />
                      Time-Series / Future Scan History ({editingRecord.viscoHistory?.length || 0} saved)
                    </span>
                    <button
                      type="button"
                      disabled={!editingRecord.incomingViscoQc.points.some((p) => p.viscMpas != null)}
                      onClick={() => {
                        const cur = editingRecord.incomingViscoQc!;
                        setEditingRecord({
                          ...editingRecord,
                          viscoHistory: [...(editingRecord.viscoHistory || []), cur],
                          incomingViscoQc: createEmptyViscoQcScan(
                            cur.spindle,
                            "Follow-up / Future Scan"
                          ),
                        });
                        setStatusMsg("Archived current scan into History Log — ready to record or pull next reading!");
                      }}
                      className="px-2.5 py-1 rounded bg-indigo-100 hover:bg-indigo-200 text-indigo-950 font-bold text-[10.5px] cursor-pointer disabled:opacity-40"
                    >
                      + Archive Current Scan &amp; Start New Reading
                    </button>
                  </div>
                  {(editingRecord.viscoHistory?.length || 0) > 0 ? (
                    <div className="space-y-1">
                      {editingRecord.viscoHistory!.map((hs, idx) => {
                        const h10 = hs.points.find((p) => p.rpm === 10)?.viscMpas;
                        const h100 = hs.points.find((p) => p.rpm === 100)?.viscMpas;
                        return (
                          <div
                            key={`${hs.capturedAt || idx}-${idx}`}
                            className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-mono text-[10.5px]"
                          >
                            <span>
                              #{idx + 1} · {hs.capturedAt || hs.measuredAt || "Archived"} · {hs.spindle} ({hs.tempC ?? 25}°C) ·{" "}
                              <strong>
                                {h10 ?? "—"} → {h100 ?? "—"} mPa·s
                              </strong>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setEditingRecord({
                                  ...editingRecord,
                                  viscoHistory: (editingRecord.viscoHistory || []).filter((_, i) => i !== idx),
                                })
                              }
                              className="text-red-600 hover:text-red-800 cursor-pointer font-sans font-semibold"
                            >
                              Remove
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-500">
                      Pulling a new USB scan automatically archives the previous scan here so every future reading appears on the Multi-Color Deviation Graph.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TDS Fields */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <label className="space-y-1">
                <span className="text-[11px] font-semibold">TDS Pigment %</span>
                <input
                  type="text"
                  value={editingRecord.tdsPigmentPct || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, tdsPigmentPct: e.target.value })}
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-semibold">TDS Solids %</span>
                <input
                  type="text"
                  value={editingRecord.tdsSolidsPct || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, tdsSolidsPct: e.target.value })}
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-semibold">TDS SG Range</span>
                <input
                  type="text"
                  value={editingRecord.tdsDensityRange || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, tdsDensityRange: e.target.value })}
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-semibold">TDS pH Range</span>
                <input
                  type="text"
                  value={editingRecord.tdsPhRange || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, tdsPhRange: e.target.value })}
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold">Particle Size / Microns (D50/D97)</span>
                <input
                  type="text"
                  value={editingRecord.tdsParticleSize || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, tdsParticleSize: e.target.value })}
                  placeholder="e.g. D50 1.98 µm · D97 9.63 µm"
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-semibold">Oil Absorption</span>
                <input
                  type="text"
                  value={editingRecord.tdsOilAbsorption || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, tdsOilAbsorption: e.target.value })}
                  placeholder="e.g. 47.20 g/100g"
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-semibold">TDS Viscosity Spec</span>
                <input
                  type="text"
                  value={editingRecord.tdsViscositySpec || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, tdsViscositySpec: e.target.value })}
                  placeholder="e.g. 1.0–2.0 Pa·s"
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold">Lightfastness / Weatherfastness</span>
                <input
                  type="text"
                  value={`${editingRecord.tdsLightfastness || ""}${editingRecord.tdsWeatherfastness ? ` · ${editingRecord.tdsWeatherfastness}` : ""}`}
                  onChange={(e) => setEditingRecord({ ...editingRecord, tdsLightfastness: e.target.value })}
                  placeholder="e.g. Full 8 / Red 7"
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold">SDS / MSDS Summary &amp; Safety Notes</span>
                <input
                  type="text"
                  value={editingRecord.sdsHighlights || ""}
                  onChange={(e) => setEditingRecord({ ...editingRecord, sdsHighlights: e.target.value })}
                  placeholder="e.g. Water-miscible · Flash pt N/A · Avoid Amines & Ammonia"
                  className="w-full border border-slate-300 rounded px-2 py-1"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">Handling &amp; Formulation Notes</span>
              <textarea
                rows={2}
                value={editingRecord.safetyAndHandlingNotes || ""}
                onChange={(e) =>
                  setEditingRecord({ ...editingRecord, safetyAndHandlingNotes: e.target.value })
                }
                className="w-full border border-slate-300 rounded-lg p-2"
              />
            </label>

            {/* Cloudflare R2 Upload */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-800">
                  Upload COA / TDS / SDS / Incoming ViscoQC Photo to Cloudflare R2
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={uploadTag}
                    onChange={(e) => setUploadTag(e.target.value as R2Attachment["tag"])}
                    className="border border-slate-300 rounded px-2 py-1 bg-white"
                  >
                    {["TDS", "SDS", "COA", "ViscoQC", "CSV", "Other"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer">
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{uploading ? "Uploading..." : "Choose File(s)"}</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.txt"
                      onChange={(e) => handleFileUpload(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {(editingRecord.attachments || []).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {(editingRecord.attachments || []).map((att) => (
                    <div
                      key={att.key}
                      className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px]"
                    >
                      <span className="font-bold text-teal-800">{att.tag}</span>
                      <a href={att.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {att.name}
                      </a>
                      <button
                        type="button"
                        onClick={() => removeAttachment(att)}
                        className="text-red-600 hover:text-red-800 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Material Spec to MongoDB + R2
              </button>
            </div>
          </form>
        </div>
      )}

      <ViscoQcUsbModal
        open={viscoUsbOpen}
        onClose={() => setViscoUsbOpen(false)}
        mode="raw-materials"
        defaultTarget="incomingViscoQc"
        defaultDensity={editingRecord?.measuredSg ?? null}
        targetLabel={
          editingRecord ? `${editingRecord.code || "Raw"} — ${editingRecord.name || "Material"}` : "Raw Material"
        }
        onApplyImport={(payload) => {
          setEditingRecord((prev) => {
            if (!prev) return prev;
            const autoAge = computePreGelAgeHours(
              prev.preGelMadeDate,
              payload.scan.capturedAt
            );
            const existingHasPts = Boolean(
              prev.incomingViscoQc?.points?.some((p) => p.viscMpas != null)
            );
            const isDifferentScan =
              existingHasPts &&
              (prev.incomingViscoQc?.capturedAt !== payload.scan.capturedAt ||
                prev.incomingViscoQc?.sampleUid !== payload.scan.sampleUid);
            const nextHistory = isDifferentScan
              ? [...(prev.viscoHistory || []), prev.incomingViscoQc!]
              : prev.viscoHistory || [];
            let nextLot = prev.lotNumber;
            if (!nextLot || /UNVERIFIED|DEFAULT|-\d{4}$/i.test(nextLot)) {
              const capMs = payload.scan.capturedAt ? Date.parse(payload.scan.capturedAt) : NaN;
              if (Number.isFinite(capMs)) {
                const d = new Date(capMs);
                const moYr = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
                const dyMo = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
                nextLot = `${moYr} Batch (${dyMo})`;
              }
            }
            return {
              ...prev,
              lotNumber: nextLot,
              incomingViscoQc: payload.scan,
              viscoHistory: nextHistory,
              preGelAgeHours: autoAge ?? prev.preGelAgeHours ?? null,
              measuredSg:
                prev.measuredSg != null
                  ? prev.measuredSg
                  : payload.scan.sampleDensityGcm3 ?? null,
            };
          });
          setStatusMsg(
            `Pulled ${payload.run.points.length} point(s) from Anton Paar ${payload.run.deviceType} (S/N ${payload.run.deviceSerial}) · Spindle ${payload.scan.spindle}${
              payload.scan.smc != null ? ` (SMC ${payload.scan.smc})` : ""
            } · ${payload.manualTempC} °C${
              payload.scan.capturedAt ? ` · ${payload.scan.capturedAt}` : ""
            }.`
          );
        }}
      />
      <RheologyMetricsInfoModal
        topic={helpTopic}
        onClose={() => setHelpTopic(null)}
        onSelectTopic={setHelpTopic}
      />
    </div>
  );
}
