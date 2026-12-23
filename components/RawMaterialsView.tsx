"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Database,
  ExternalLink,
  FileJson,
  FileText,
  FlaskConical,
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
import {
  computeRatio10to100,
  createEmptyViscoQcScan,
  normalizeViscoQcScan,
  type R2Attachment,
  type RawMaterialCategory,
  type RawMaterialRecord,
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

const openCreateWithCategory = (defaultCategory: RawMaterialCategory = "Pidifine Paste") => {
    setIsCreating(true);
    setEditingRecord({
      ...EMPTY_FORM(),
      category: defaultCategory,
      incomingViscoQc:
        defaultCategory === "Pidifine Paste"
          ? createEmptyViscoQcScan("RH3", "Incoming Drum (Lab Scan)")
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
      const url = isCreating
        ? "/api/raw-materials"
        : `/api/raw-materials/${editingRecord._id}`;
      const method = isCreating ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingRecord),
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

        {/* Main Split Layout: Structurally Separated Sections + Selected Inspector */}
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
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Grouped Raw Material Tables Separated by Spacing */}
            <div className={`${activeItem ? "xl:col-span-8" : "xl:col-span-12"} space-y-6`}>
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
                                      <div className="text-slate-800 font-medium">
                                        {item.tdsParticleSize || "—"}
                                      </div>
                                      {item.tdsOilAbsorption && item.tdsOilAbsorption !== "N/A" && (
                                        <div className="text-[10px] text-slate-500">
                                          Oil Abs: {item.tdsOilAbsorption}
                                        </div>
                                      )}
                                      {item.category === "Rheology Clay" && (
                                        <div className="text-[10px] font-semibold text-teal-800">
                                          8% Gel Age: {item.preGelAgeHours ?? 0} h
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
                                  ) : item.category === "Pidifine Paste" ? (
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
                                            {scan?.spindle} ({scan?.tempC ?? 25}°C): {p10 ?? "—"} → {p30 ?? "—"} →{" "}
                                            {p100 ?? "—"}
                                          </div>
                                          <div className="text-[10px] text-emerald-800">
                                            ViscoQC Ratio: {scan?.ratio10to100 ? `${scan.ratio10to100}:1` : "Edit curve"}
                                          </div>
                                        </button>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => openEdit(item)}
                                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-semibold text-[11px] cursor-pointer"
                                        >
                                          <Activity className="w-3 h-3" /> Record ViscoQC 300
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="space-y-0.5 text-[11px]">
                                      <div className="text-slate-800">{item.tdsViscositySpec || "—"}</div>
                                      {viscoReady && (
                                        <div className="font-mono text-[10px] text-indigo-800 font-semibold">
                                          QC ({scan?.spindle}): {p10 ?? "—"} → {p100 ?? "—"} mPa·s
                                        </div>
                                      )}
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

            {/* Right Inspector Card */}
            {activeItem && (
              <div className="xl:col-span-4 bg-white border-2 border-teal-200 rounded-xl shadow-sm p-4 space-y-4 text-xs self-start sticky top-4">
              <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                    {activeItem.category} · Lot {activeItem.lotNumber}
                  </div>
                  <h2 className="text-base font-bold text-slate-900">
                    {activeItem.code} — {activeItem.name}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Supplier: {activeItem.supplier || "—"} · Received: {activeItem.receivedDate || "—"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(activeItem)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-semibold cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit / Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Company TDS vs Measured Lab */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                  <div className="font-bold text-slate-800 text-[11px] uppercase">Company TDS / COA</div>
                  <div><strong>Pigment %:</strong> {activeItem.tdsPigmentPct || "—"}</div>
                  <div><strong>Solids %:</strong> {activeItem.tdsSolidsPct || "—"}</div>
                  <div><strong>SG Range:</strong> {activeItem.tdsDensityRange || "—"}</div>
                  <div><strong>pH Range:</strong> {activeItem.tdsPhRange || "—"}</div>
                  <div><strong>PSD:</strong> {activeItem.tdsParticleSize || "—"}</div>
                  <div><strong>Oil Abs.:</strong> {activeItem.tdsOilAbsorption || "—"}</div>
                </div>
                <div className="bg-emerald-50/50 border border-emerald-200 rounded-lg p-3 space-y-1">
                  <div className="font-bold text-emerald-950 text-[11px] uppercase">User Measured Lot QC</div>
                  <div><strong>Measured SG:</strong> {activeItem.measuredSg ?? "—"} g/cm³</div>
                  <div><strong>Oven Solids:</strong> {activeItem.measuredSolidsPct ?? "—"} %</div>
                  <div><strong>Measured pH:</strong> {activeItem.measuredPh ?? "—"}</div>
                  <div><strong>Moisture %:</strong> {activeItem.measuredMoisturePct ?? "—"} %</div>
                  {activeItem.category === "Rheology Clay" && (
                    <div>
                      <strong>8% Pre-Gel Age:</strong>{" "}
                      <span className={(activeItem.preGelAgeHours ?? 0) >= 48 ? "text-emerald-800 font-bold" : "text-amber-700 font-bold"}>
                        {activeItem.preGelAgeHours ?? 0} h
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Incoming ViscoQC Curve */}
              {activeItem.incomingViscoQc && (
                <div className="border border-indigo-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-1.5 bg-indigo-50 border-b border-indigo-200 flex items-center justify-between text-[11px] font-bold text-indigo-950">
                    <span className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-indigo-700" />
                      Incoming Drum ViscoQC 300 ({activeItem.incomingViscoQc.spindle} · {activeItem.incomingViscoQc.tempC ?? 25} °C)
                    </span>
                    <span className="font-mono">
                      Ratio: {activeItem.incomingViscoQc.ratio10to100 ? `${activeItem.incomingViscoQc.ratio10to100}:1` : "—"}
                    </span>
                  </div>
                  <div className="p-2 grid grid-cols-5 gap-1.5 text-center font-mono text-[11px]">
                    {activeItem.incomingViscoQc.points.map((pt) => (
                      <div key={pt.rpm} className="bg-slate-50 border border-slate-200 rounded p-1.5">
                        <div className="text-[10px] text-slate-500">{pt.rpm} rpm</div>
                        <div className="font-bold text-slate-900">{pt.viscMpas ?? "—"}</div>
                        <div className="text-[10px] text-indigo-700">{pt.torquePct != null ? `${pt.torquePct}%` : "—"}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SDS / Fastness & Handling */}
              {activeItem.sdsHighlights && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-[11px] text-purple-950 leading-relaxed">
                  <strong>SDS / MSDS Physical &amp; Safety Data:</strong> {activeItem.sdsHighlights}
                </div>
              )}
              {activeItem.safetyAndHandlingNotes && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[11px] text-amber-950 leading-relaxed">
                  <strong>Handling / Formulator Note:</strong> {activeItem.safetyAndHandlingNotes}
                </div>
              )}

              {/* Links & R2 Attachments */}
              <div className="space-y-2">
                <div className="font-bold text-slate-800 text-[11px] uppercase flex items-center justify-between">
                  <span>All Documents (TDS · COA · SDS · R2 Uploads)</span>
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

                <div className="space-y-1.5">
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
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border hover:bg-slate-50 font-semibold ${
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
                      className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50"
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
          )}
        </div>
        )}
      </main>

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
              <div className="font-bold text-emerald-950">User Lab-Measured Lot QC (Overrides Assumed Specs)</div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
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
                  <span className="text-[11px] font-semibold">Oven Solids %</span>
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
                <label className="space-y-1">
                  <span className="text-[11px] font-semibold">Pre-Gel Age (hrs)</span>
                  <input
                    type="number"
                    step="1"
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
                  <span className="font-bold text-indigo-950">
                    Incoming Drum / Raw Paste ViscoQC 300 Scan (mPa·s &amp; Torque %)
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViscoUsbOpen(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <Usb className="w-3.5 h-3.5" /> Pull from ViscoQC 300 (USB)
                    </button>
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
                      className="border border-indigo-300 rounded px-2 py-1 bg-white font-semibold"
                    >
                      {["RH2", "RH3", "RH4", "RH5", "RH6", "RH7"].map((s) => (
                        <option key={s} value={s}>
                          Spindle {s}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.5"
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
                      placeholder="°C"
                      className="w-20 border border-indigo-300 rounded px-2 py-1 bg-white font-mono"
                    />
                  </div>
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
        onApplyImport={(payload) => {
          setEditingRecord((prev) =>
            prev ? { ...prev, incomingViscoQc: payload.scan } : prev
          );
          setStatusMsg(
            `Pulled ${payload.run.points.length} point(s) from Anton Paar ${payload.run.deviceType} (S/N ${payload.run.deviceSerial}) @ ${payload.manualTempC} °C.`
          );
        }}
      />
    </div>
  );
}
