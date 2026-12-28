"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Copy,
  Database,
  Download,
  FileUp,
  Filter,
  Loader2,
  Plug,
  PlugZap,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Square,
  Thermometer,
  Trash2,
  Usb,
  X,
} from "lucide-react";
import AppNavbar from "./AppNavbar";
import type { ViscoQcStoredRun } from "@/lib/models/ViscoQcRunModel";
import {
  computeViscoQcDerivatives,
  decodeCp850,
  formatDurationCompact,
  parseViscoQcStream,
  VISCOQC_SERIAL_CONFIG,
  type ViscoQcParsedRun,
} from "@/lib/viscoQcSerialParser";
import {
  getViscoQcSerialState,
  releaseViscoQcSerialHandles,
  type NavigatorWithSerial,
  type SerialPortLike,
} from "@/lib/viscoQcSerialHelper";

import type { ViscoQcCustomPoint } from "@/lib/experimentTypes";

type FilterStatus = "all" | "unassigned" | "assigned" | "overload";
type CaptureState = "idle" | "connecting" | "listening" | "stopped" | "error";

function isPointOverload(pt: ViscoQcCustomPoint): boolean {
  if (pt.viscMpas == null && pt.torquePct == null) return true;
  if (/>>>|overload|overflow/i.test(pt.status || "")) return true;
  if (pt.rawPointFields && Object.values(pt.rawPointFields).some((v) => v.includes(">>>"))) {
    return true;
  }
  return false;
}

function buildRunSignature(run: ViscoQcParsedRun): string {
  const overloadCount = run.points.filter(isPointOverload).length;
  return `${run.runKey}::pts=${run.points.length}::exp=${run.expectedPoints ?? ""}::ov=${overloadCount}`;
}

export default function ViscoQcDatabaseView() {
  // Database runs
  const [runs, setRuns] = useState<ViscoQcStoredRun[]>([]);
  const [loadingRuns, setLoadingRuns] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<{
    tone: "ok" | "warn" | "err";
    text: string;
  } | null>(null);

  // Filters & inspector state
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [uidSortDir, setUidSortDir] = useState<"asc" | "desc">("asc");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Inline edits on expanded / row items
  const [tempDrafts, setTempDrafts] = useState<Record<string, string>>({});
  const [notesDrafts, setNotesDrafts] = useState<Record<string, string>>({});
  const [nameDrafts, setNameDrafts] = useState<Record<string, string>>({});
  const [savingMetaId, setSavingMetaId] = useState<string | null>(null);

  // Live Unlimited COM6 Bulk Listener state
  const [webSerialSupported, setWebSerialSupported] = useState(false);
  const [savedPortsCount, setSavedPortsCount] = useState(0);
  const [showAllPorts, setShowAllPorts] = useState(false);
  const [captureState, setCaptureState] = useState<CaptureState>("idle");
  const [statusNote, setStatusNote] = useState<string>("");
  const [portInfoLabel, setPortInfoLabel] = useState<string>("");
  const [bytesCount, setBytesCount] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveRawText, setLiveRawText] = useState("");
  const [showLiveRaw, setShowLiveRaw] = useState(false);
  const [liveDetectedRuns, setLiveDetectedRuns] = useState<ViscoQcParsedRun[]>([]);
  const [liveBlocksCount, setLiveBlocksCount] = useState(0);
  const [autoSaveTotals, setAutoSaveTotals] = useState({
    inserted: 0,
    upgraded: 0,
    skipped: 0,
    saving: false,
  });

  // File / Paste Bulk Importer state
  const [importOpen, setImportOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [importingFile, setImportingFile] = useState(false);

  // Refs for serial capture without closing prematurely
  const portRef = useRef<SerialPortLike | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const listeningActiveRef = useRef(false);
  const bytesAccRef = useRef<number[]>([]);
  const capturedTextRef = useRef<string>("");
  const savedSignaturesRef = useRef<Map<string, string>>(new Map());
  const flushChainRef = useRef<Promise<void>>(Promise.resolve());
  const captureStartMsRef = useRef<number | null>(null);

  const loadRuns = useCallback(async () => {
    setLoadingRuns(true);
    setDbError(null);
    try {
      const res = await fetch("/api/viscoqc-runs", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed loading ViscoQC database");
      const items = (data.items || []) as ViscoQcStoredRun[];
      setRuns(items);
    } catch (err) {
      setDbError(err instanceof Error ? err.message : "Failed loading ViscoQC database");
    } finally {
      setLoadingRuns(false);
    }
  }, []);

  useEffect(() => {
    void loadRuns();
  }, [loadRuns]);

  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const nav = navigator as NavigatorWithSerial;
    const supported = Boolean(nav.serial?.requestPort);
    setWebSerialSupported(supported);
    if (supported && nav.serial?.getPorts) {
      nav.serial
        .getPorts()
        .then((ports) => setSavedPortsCount(ports.length))
        .catch(() => setSavedPortsCount(0));
    }
  }, []);

  // Elapsed timer while actively listening
  useEffect(() => {
    if (captureState !== "listening") return;
    if (!captureStartMsRef.current) {
      captureStartMsRef.current = Date.now();
    }
    const id = window.setInterval(() => {
      if (captureStartMsRef.current) {
        setElapsedSec(Math.floor((Date.now() - captureStartMsRef.current) / 1000));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [captureState]);

  // Clean release on unmount
  useEffect(() => {
    return () => {
      listeningActiveRef.current = false;
      void releaseViscoQcSerialHandles(portRef, readerRef);
    };
  }, []);

  const queueBulkUpsert = useCallback(
    (runsToSave: ViscoQcParsedRun[], captureSource: "usb-bulk" | "file-import") => {
      const pending = runsToSave.filter((r) => {
        if (!r.runKey || r.points.length === 0) return false;
        const sig = buildRunSignature(r);
        return savedSignaturesRef.current.get(r.runKey) !== sig;
      });
      if (pending.length === 0) return flushChainRef.current;

      // Mark optimistically before awaiting so rapid chunks do not duplicate POSTs
      for (const r of pending) {
        savedSignaturesRef.current.set(r.runKey, buildRunSignature(r));
      }

      flushChainRef.current = flushChainRef.current.then(async () => {
        setAutoSaveTotals((prev) => ({ ...prev, saving: true }));
        try {
          const res = await fetch("/api/viscoqc-runs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ runs: pending, captureSource }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Auto-save failed");
          setAutoSaveTotals((prev) => ({
            inserted: prev.inserted + Number(data.inserted || 0),
            upgraded: prev.upgraded + Number(data.upgraded || 0),
            skipped: prev.skipped + Number(data.skipped || 0),
            saving: false,
          }));
          void loadRuns();
        } catch (err) {
          // Clear signatures on failure so a subsequent flush retries them
          for (const r of pending) {
            savedSignaturesRef.current.delete(r.runKey);
          }
          setAutoSaveTotals((prev) => ({ ...prev, saving: false }));
          setActionBanner({
            tone: "err",
            text: err instanceof Error ? err.message : "Auto-save to MongoDB failed",
          });
        }
      });

      return flushChainRef.current;
    },
    [loadRuns]
  );

  const stopBulkSession = useCallback(
    async (flushFinal = true) => {
      listeningActiveRef.current = false;
      await releaseViscoQcSerialHandles(portRef, readerRef);
      if (flushFinal && capturedTextRef.current.trim().length > 0) {
        const parsed = parseViscoQcStream(capturedTextRef.current);
        setLiveDetectedRuns(parsed.runs);
        setLiveBlocksCount(parsed.totalBlocksParsed);
        if (parsed.isVerifiedAntonPaar && parsed.runs.length > 0) {
          await queueBulkUpsert(parsed.runs, "usb-bulk");
        }
      }
      setCaptureState("stopped");
      setStatusNote(
        `Bulk listener stopped and COM port released cleanly. ${bytesAccRef.current.length.toLocaleString()} bytes processed.`
      );
    },
    [queueBulkUpsert]
  );

  const startSerialReadLoop = useCallback(
    async (port: SerialPortLike) => {
      const serialState = getViscoQcSerialState();
      await releaseViscoQcSerialHandles(portRef, readerRef);

      const info = port.getInfo?.();
      if (info?.usbVendorId === 0x0403) {
        setPortInfoLabel("Anton Paar ViscoQC 300 USB Bridge (FTDI 0x0403 · 19200 8N1)");
      } else {
        setPortInfoLabel("Paired COM Port (19200 8N1)");
      }

      if (port.readable && !port.readable.locked) {
        try {
          await port.close();
        } catch {
          // ignore and reuse if Chromium holds handle open
        }
      }

      if (!port.readable) {
        try {
          await port.open({
            baudRate: VISCOQC_SERIAL_CONFIG.baudRate,
            dataBits: VISCOQC_SERIAL_CONFIG.dataBits,
            parity: VISCOQC_SERIAL_CONFIG.parity,
            stopBits: VISCOQC_SERIAL_CONFIG.stopBits,
          });
        } catch (openErr) {
          const msg = openErr instanceof Error ? openErr.message : String(openErr);
          const curReadable = port.readable as ReadableStream<Uint8Array> | null;
          if (/already open/i.test(msg) && curReadable && !curReadable.locked) {
            // already open and unlocked
          } else {
            throw openErr;
          }
        }
      } else if (port.readable.locked) {
        throw new Error(
          "COM port stream is locked by an earlier tab/modal session. Click 'Close Browser COM Lock' or refresh once."
        );
      }

      await port.setSignals?.({ dataTerminalReady: true, requestToSend: true });
      portRef.current = port;
      serialState.port = port;
      listeningActiveRef.current = true;
      bytesAccRef.current = [];
      capturedTextRef.current = "";
      savedSignaturesRef.current.clear();
      captureStartMsRef.current = Date.now();
      setElapsedSec(0);
      setBytesCount(0);
      setLiveRawText("");
      setLiveDetectedRuns([]);
      setLiveBlocksCount(0);
      setAutoSaveTotals({ inserted: 0, upgraded: 0, skipped: 0, saving: false });
      setCaptureState("listening");
      setStatusNote(
        "Unlimited Bulk Capture LIVE (no timeout)! On ViscoQC 300: Data Memory > Select All > Print/Export to V-Collect. Completed runs save automatically to MongoDB as they arrive."
      );

      if (!port.readable) {
        throw new Error("COM port stream is not readable.");
      }

      const reader = port.readable.getReader();
      readerRef.current = reader;
      serialState.reader = reader;

      let lastParseAtMs = 0;

      while (listeningActiveRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        if (!value || value.length === 0) continue;

        for (let i = 0; i < value.length; i++) {
          bytesAccRef.current.push(value[i]);
        }
        const totalBytes = bytesAccRef.current.length;
        setBytesCount(totalBytes);

        // Throttle full CP850 re-parse slightly on huge multi-MB streams while keeping live telemetry responsive
        const nowMs = Date.now();
        if (nowMs - lastParseAtMs >= 450 || value.length > 512) {
          lastParseAtMs = nowMs;
          const decoded = decodeCp850(new Uint8Array(bytesAccRef.current));
          capturedTextRef.current = decoded;
          setLiveRawText(decoded);

          const parsed = parseViscoQcStream(decoded);
          setLiveDetectedRuns(parsed.runs);
          setLiveBlocksCount(parsed.totalBlocksParsed);

          if (parsed.isVerifiedAntonPaar && parsed.runs.length > 0) {
            // Every run BEFORE the final active run is definitely complete;
            // and the final run itself is saved once it reaches expectedPoints!
            const readyRuns = parsed.runs.filter((run, idx) => {
              if (idx < parsed.runs.length - 1) return true;
              if (run.expectedPoints != null && run.points.length >= run.expectedPoints) {
                return true;
              }
              return false;
            });
            if (readyRuns.length > 0) {
              void queueBulkUpsert(readyRuns, "usb-bulk");
            }
          }
        }
      }

      // If stream ended naturally (e.g., unplug), decode full bytes and flush all
      if (bytesAccRef.current.length > 0) {
        const decoded = decodeCp850(new Uint8Array(bytesAccRef.current));
        capturedTextRef.current = decoded;
        setLiveRawText(decoded);
        const parsed = parseViscoQcStream(decoded);
        setLiveDetectedRuns(parsed.runs);
        setLiveBlocksCount(parsed.totalBlocksParsed);
        if (parsed.isVerifiedAntonPaar && parsed.runs.length > 0) {
          await queueBulkUpsert(parsed.runs, "usb-bulk");
        }
      }
    },
    [queueBulkUpsert]
  );

  const handleSelectPortAndListen = async () => {
    const nav = navigator as NavigatorWithSerial;
    if (!nav.serial?.requestPort) return;
    try {
      setCaptureState("connecting");
      setStatusNote("Waiting for COM port selection in Chrome dialog (select FTDI / USB Serial COM6)...");
      const port = await nav.serial.requestPort(
        showAllPorts ? undefined : { filters: [{ usbVendorId: 0x0403 }] }
      );
      const ports = (await nav.serial.getPorts?.()) || [];
      setSavedPortsCount(ports.length);
      await startSerialReadLoop(port);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to open COM port";
      if (/cancel|no port selected/i.test(msg)) {
        setCaptureState("idle");
        setStatusNote("Port selection cancelled.");
      } else {
        setCaptureState("error");
        setStatusNote(msg);
      }
      await releaseViscoQcSerialHandles(portRef, readerRef);
    }
  };

  const handleQuickReconnect = async () => {
    const nav = navigator as NavigatorWithSerial;
    if (!nav.serial?.getPorts) return;
    try {
      setCaptureState("connecting");
      setStatusNote("Reconnecting to paired ViscoQC 300 COM port...");
      const ports = await nav.serial.getPorts();
      setSavedPortsCount(ports.length);
      if (ports.length === 0) {
        setCaptureState("idle");
        setStatusNote("No paired COM port cached yet — click Select COM Port first.");
        return;
      }
      const ftdiPort = ports.find((p) => p.getInfo?.().usbVendorId === 0x0403) || ports[0];
      await startSerialReadLoop(ftdiPort);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reconnect COM port";
      setCaptureState("error");
      setStatusNote(msg);
      await releaseViscoQcSerialHandles(portRef, readerRef);
    }
  };

  const handleFlushSaveNow = async () => {
    if (bytesAccRef.current.length === 0) return;
    const decoded = decodeCp850(new Uint8Array(bytesAccRef.current));
    capturedTextRef.current = decoded;
    setLiveRawText(decoded);
    const parsed = parseViscoQcStream(decoded);
    setLiveDetectedRuns(parsed.runs);
    setLiveBlocksCount(parsed.totalBlocksParsed);
    if (!parsed.isVerifiedAntonPaar || parsed.runs.length === 0) {
      setActionBanner({
        tone: "warn",
        text: "No verified Anton Paar measurement run blocks found in buffer yet.",
      });
      return;
    }
    await queueBulkUpsert(parsed.runs, "usb-bulk");
    setActionBanner({
      tone: "ok",
      text: `Flushed ${parsed.runs.length} captured run(s) to MongoDB viscoqc_runs.`,
    });
  };

  const handleImportRawText = async (raw: string) => {
    if (!raw.trim()) return;
    setImportingFile(true);
    setActionBanner(null);
    try {
      const res = await fetch("/api/viscoqc-runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: raw, captureSource: "file-import" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed importing ViscoQC serial dump");
      setActionBanner({
        tone: "ok",
        text: `Imported ViscoQC dump: +${data.inserted} new run(s), ~${data.upgraded} upgraded, ${data.skipped} unchanged.`,
      });
      setPasteText("");
      await loadRuns();
    } catch (err) {
      setActionBanner({
        tone: "err",
        text: err instanceof Error ? err.message : "Failed importing ViscoQC dump",
      });
    } finally {
      setImportingFile(false);
    }
  };

  const handleSaveRunMeta = async (run: ViscoQcStoredRun) => {
    if (!run._id) return;
    setSavingMetaId(run._id);
    setActionBanner(null);
    try {
      const tempStr = tempDrafts[run._id];
      const parsedTemp =
        tempStr !== undefined
          ? tempStr.trim() === ""
            ? null
            : Number(tempStr.trim())
          : run.manualTempC;

      if (parsedTemp !== null && (!Number.isFinite(parsedTemp) || parsedTemp < -10 || parsedTemp > 90)) {
        throw new Error("Temperature must be between -10 °C and 90 °C (or leave blank).");
      }

      const payload: Record<string, unknown> = {};
      if (tempStr !== undefined) payload.manualTempC = parsedTemp;
      if (notesDrafts[run._id] !== undefined) payload.notes = notesDrafts[run._id];
      if (nameDrafts[run._id] !== undefined && nameDrafts[run._id].trim()) {
        payload.sampleName = nameDrafts[run._id].trim();
      }

      const res = await fetch(`/api/viscoqc-runs/${encodeURIComponent(run._id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed updating ViscoQC run");
      const updated = data.item as ViscoQcStoredRun;
      setRuns((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
      setActionBanner({
        tone: "ok",
        text: `Saved metadata for UID #${updated.sampleUid || "—"} (${updated.sampleName}).`,
      });
    } catch (err) {
      setActionBanner({
        tone: "err",
        text: err instanceof Error ? err.message : "Failed saving ViscoQC run metadata",
      });
    } finally {
      setSavingMetaId(null);
    }
  };

  const handleDeleteRun = async (id: string) => {
    setDeletingId(id);
    setActionBanner(null);
    try {
      const res = await fetch(`/api/viscoqc-runs/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed deleting ViscoQC run");
      setRuns((prev) => prev.filter((r) => r._id !== id));
      setConfirmDeleteId(null);
      if (expandedId === id) setExpandedId(null);
      setActionBanner({ tone: "ok", text: "Deleted ViscoQC run from MongoDB archive." });
    } catch (err) {
      setActionBanner({
        tone: "err",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const summary = useMemo(() => {
    let unassigned = 0;
    let assigned = 0;
    let overload = 0;
    for (const r of runs) {
      if (r.assignedLinks.length === 0) unassigned++;
      else assigned++;
      if (r.points.some(isPointOverload)) overload++;
    }
    return { total: runs.length, unassigned, assigned, overload };
  }, [runs]);

  const filteredRuns = useMemo(() => {
    const q = query.trim().toLowerCase();
    const parseUid = (uid?: string) => {
      const m = String(uid || "").match(/\d+/);
      return m ? Number(m[0]) : Number.MAX_SAFE_INTEGER;
    };
    const matched = runs.filter((r) => {
      const hasOverload = r.points.some(isPointOverload);
      if (filterStatus === "unassigned" && r.assignedLinks.length > 0) return false;
      if (filterStatus === "assigned" && r.assignedLinks.length === 0) return false;
      if (filterStatus === "overload" && !hasOverload) return false;
      if (!q) return true;
      return (
        r.sampleName.toLowerCase().includes(q) ||
        r.sampleUid.toLowerCase().includes(q) ||
        r.spindle.toLowerCase().includes(q) ||
        r.dateTime.toLowerCase().includes(q) ||
        r.batchNo.toLowerCase().includes(q) ||
        r.methodName.toLowerCase().includes(q) ||
        r.assignedLinks.some(
          (lnk) =>
            lnk.targetName.toLowerCase().includes(q) ||
            lnk.targetSlot.toLowerCase().includes(q)
        )
      );
    });
    return [...matched].sort((a, b) => {
      const ua = parseUid(a.sampleUid);
      const ub = parseUid(b.sampleUid);
      if (ua !== ub) return uidSortDir === "asc" ? ua - ub : ub - ua;
      return String(a.dateTime || a.createdAt || "").localeCompare(
        String(b.dateTime || b.createdAt || "")
      );
    });
  }, [runs, query, filterStatus, uidSortDir]);

  const streamingActiveRun = liveDetectedRuns[liveDetectedRuns.length - 1] ?? null;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <AppNavbar
        activeSection="viscoqc-database"
        subtitle="Unlimited Bulk USB Capture & Saved ViscoQC 300 MongoDB Runs"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Hero Banner */}
        <section className="bg-slate-900 text-white rounded-2xl p-5 shadow-md border border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
              <Database className="w-3.5 h-3.5" />
              Dedicated MongoDB Collection: <code className="font-mono">viscoqc_runs</code>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              ViscoQC 300 Bulk Capture &amp; One-Click Pull Archive
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
              Stream all stored ViscoQC 300 measurements over COM6 (<code className="font-mono text-emerald-200">19200 8N1</code>, zero timeout)
              or import a <code className="font-mono text-emerald-200">.log/.txt</code> dump. Every completed run auto-saves incrementally into MongoDB so you can pull any curve in 1 click inside Raw Materials, Lab Experiments, Commercial POS Refs, and Formulator Studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/raw-materials"
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100"
            >
              Pull in Raw Materials →
            </Link>
            <Link
              href="/experiments"
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100"
            >
              Pull in Lab Experiments →
            </Link>
            <Link
              href="/viscoqc-300"
              className="px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-xs font-bold text-white"
            >
              Spindles &amp; KU Guide
            </Link>
          </div>
        </section>

        {/* Action Banner */}
        {actionBanner && (
          <div
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 ${
              actionBanner.tone === "ok"
                ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                : actionBanner.tone === "warn"
                  ? "bg-amber-50 border-amber-300 text-amber-950"
                  : "bg-red-50 border-red-300 text-red-950"
            }`}
          >
            <span>{actionBanner.text}</span>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Unlimited-Duration Live USB Bulk Listener Card */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Usb className="w-5 h-5 text-emerald-300" />
              <div>
                <h2 className="text-sm sm:text-base font-bold">
                  Step 1 — Unlimited-Duration COM6 Bulk Listener (Incremental Auto-Save)
                </h2>
                <p className="text-[11px] text-indigo-200">
                  No 1.5 s cutoff timer: handles multi-minute or 50+ run ViscoQC memory batch dumps continuously (~40 s per 10-pt run).
                </p>
              </div>
            </div>
            {portInfoLabel && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-400/50 text-emerald-200 text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {portInfoLabel}
              </span>
            )}
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {!webSerialSupported ? (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-950">
                <strong>Browser Notice:</strong> Direct COM6 Web Serial listening requires desktop Google Chrome or Microsoft Edge. You can still upload/paste a captured <code className="font-mono">.log/.txt</code> file below.
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {captureState !== "listening" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleSelectPortAndListen()}
                        disabled={captureState === "connecting"}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold cursor-pointer shadow-xs disabled:opacity-50"
                      >
                        <Plug className="w-4 h-4" />
                        Select COM Port &amp; Start Unlimited Bulk Listener
                      </button>

                      {savedPortsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => void handleQuickReconnect()}
                          disabled={captureState === "connecting"}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                        >
                          <PlugZap className="w-4 h-4" />
                          Quick Reconnect Paired Anton Paar
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => void stopBulkSession(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer shadow-xs"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                        Stop Listener &amp; Save Remaining Runs
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleFlushSaveNow()}
                        disabled={bytesCount === 0}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer disabled:opacity-40"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Force Flush Partial/Completed to DB Now
                      </button>
                    </>
                  )}

                  {captureState === "error" && /locked/i.test(statusNote) && (
                    <button
                      type="button"
                      onClick={() =>
                        releaseViscoQcSerialHandles(portRef, readerRef).then(() => {
                          setCaptureState("idle");
                          setStatusNote("Browser COM lock cleared. Try connecting again.");
                        })
                      }
                      className="px-3 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Close Browser COM Lock
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showAllPorts}
                      onChange={(e) => setShowAllPorts(e.target.checked)}
                    />
                    Show non-FTDI COM ports
                  </label>
                  <button
                    type="button"
                    onClick={() => setImportOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5 text-indigo-700" />
                    {importOpen ? "Hide File / Paste Import" : "Import .log / .txt Dump"}
                  </button>
                </div>
              </div>
            )}

            {/* Status & Telemetry Grid */}
            {(statusNote || captureState === "listening" || bytesCount > 0) && (
              <div className="space-y-3">
                {statusNote && (
                  <div
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                      captureState === "listening"
                        ? "bg-sky-50 border-sky-300 text-sky-950"
                        : captureState === "error"
                          ? "bg-red-50 border-red-300 text-red-950"
                          : "bg-slate-50 border-slate-200 text-slate-800"
                    }`}
                  >
                    {captureState === "listening" ? (
                      <Loader2 className="w-4 h-4 animate-spin text-sky-600 shrink-0 mt-0.5" />
                    ) : captureState === "error" ? (
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    ) : (
                      <Activity className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    )}
                    <div className="font-semibold flex-1">{statusNote}</div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Elapsed Time</div>
                    <div className="font-mono font-extrabold text-slate-900 text-sm">
                      {formatDurationCompact(elapsedSec)}
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Raw Bytes</div>
                    <div className="font-mono font-extrabold text-slate-900 text-sm">
                      {bytesCount.toLocaleString()} B
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Point Blocks</div>
                    <div className="font-mono font-extrabold text-indigo-900 text-sm">
                      {liveBlocksCount} pts
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Runs Detected</div>
                    <div className="font-mono font-extrabold text-indigo-900 text-sm">
                      {liveDetectedRuns.length} run{liveDetectedRuns.length === 1 ? "" : "s"}
                    </div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase text-emerald-800">Auto-Saved MongoDB</div>
                    <div className="font-mono font-extrabold text-emerald-950 text-sm">
                      +{autoSaveTotals.inserted} new / ~{autoSaveTotals.upgraded} upd
                      {autoSaveTotals.saving && " · saving..."}
                    </div>
                  </div>
                  <div className="bg-sky-50 border border-sky-200 rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase text-sky-800">Streaming Active Run</div>
                    <div className="font-mono font-bold text-sky-950 text-[11px] truncate">
                      {streamingActiveRun
                        ? `#${streamingActiveRun.sampleUid || "?"} ${streamingActiveRun.sampleName || "Unnamed"} (${streamingActiveRun.points.length}${
                            streamingActiveRun.expectedPoints ? `/${streamingActiveRun.expectedPoints}` : ""
                          } pts)`
                        : "Waiting for print trigger..."}
                    </div>
                  </div>
                </div>

                {liveRawText.length > 0 && (
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowLiveRaw((v) => !v)}
                      className="w-full px-3.5 py-2 bg-slate-900 text-teal-300 text-xs font-bold flex items-center justify-between cursor-pointer"
                    >
                      <span>Live Serial Stream Buffer ({liveRawText.length.toLocaleString()} chars)</span>
                      <div className="flex items-center gap-2">
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            const blob = new Blob([liveRawText], { type: "text/plain;charset=utf-8" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `viscoqc-bulk-capture-${bytesCount}B.log`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="px-2 py-0.5 rounded bg-indigo-700 hover:bg-indigo-600 text-white text-[10.5px] inline-flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> Download .log
                        </span>
                        {showLiveRaw ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </button>
                    {showLiveRaw && (
                      <pre className="p-3 bg-slate-950 text-emerald-200 font-mono text-[10.5px] max-h-64 overflow-auto whitespace-pre-wrap">
                        {liveRawText.slice(-24000)}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Collapsible File Upload & Raw Text Bulk Importer */}
            {importOpen && (
              <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <ClipboardPaste className="w-4 h-4 text-indigo-700" />
                    Bulk Import from Captured Log File (<code className="font-mono">.log / .txt / .serial</code>) or Paste
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold cursor-pointer">
                    <FileUp className="w-3.5 h-3.5 text-indigo-700" />
                    Choose Log File (CP850 / UTF-8)
                    <input
                      type="file"
                      accept=".txt,.log,.serial,.csv"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const buf = await f.arrayBuffer();
                        const txt = decodeCp850(new Uint8Array(buf));
                        setPasteText(txt);
                        await handleImportRawText(txt);
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={5}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste full ViscoQC serial batch stream separated by ----------------------------------------"
                  className="w-full border border-slate-300 rounded-lg p-2.5 font-mono text-[11px] bg-white"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void handleImportRawText(pasteText)}
                    disabled={importingFile || !pasteText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {importingFile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                    Parse &amp; Bulk Save All Runs to MongoDB
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Summary Strip + Filters */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setFilterStatus("all")}
                className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
                  filterStatus === "all"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                }`}
              >
                All Runs ({summary.total})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("unassigned")}
                className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
                  filterStatus === "unassigned"
                    ? "bg-amber-600 text-white border-amber-600"
                    : "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
                }`}
              >
                Unassigned ({summary.unassigned})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("assigned")}
                className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
                  filterStatus === "assigned"
                    ? "bg-emerald-700 text-white border-emerald-700"
                    : "bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                Linked to Pages ({summary.assigned})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("overload")}
                className={`px-3 py-1.5 rounded-lg font-bold border cursor-pointer ${
                  filterStatus === "overload"
                    ? "bg-red-700 text-white border-red-700"
                    : "bg-red-50 text-red-900 border-red-200 hover:bg-red-100"
                }`}
              >
                Has &gt;&gt;&gt; Overload ({summary.overload})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search UID, Sample Name, Spindle, Linked Material..."
                  className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs w-64 sm:w-80 bg-white"
                />
              </div>
              <button
                type="button"
                onClick={() => setUidSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-950 text-xs font-bold cursor-pointer"
                title="Toggle numeric Sample UID order"
              >
                {uidSortDir === "asc" ? "UID ↑ (Increasing)" : "UID ↓ (Decreasing)"}
              </button>
              <button
                type="button"
                onClick={() => void loadRuns()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingRuns ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>

          {dbError && (
            <div className="bg-red-50 border border-red-300 text-red-900 rounded-xl p-3 text-xs font-semibold">
              {dbError}
            </div>
          )}

          {/* Database Runs List */}
          {loadingRuns ? (
            <div className="py-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-700" />
              Loading saved ViscoQC runs from MongoDB...
            </div>
          ) : filteredRuns.length === 0 ? (
            <div className="py-12 px-4 text-center border-2 border-dashed border-slate-200 rounded-xl space-y-2">
              <Filter className="w-7 h-7 text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-slate-700">
                {runs.length === 0
                  ? "Your ViscoQC MongoDB Archive Is Ready & Clean (0 runs captured yet)"
                  : "No runs match your current search/filter"}
              </div>
              <p className="text-xs text-slate-500 max-w-lg mx-auto">
                {runs.length === 0
                  ? "Click 'Select COM Port & Start Unlimited Bulk Listener' above, then tap Select All -> Print/Export on your ViscoQC 300 touchscreen. Completed runs will appear here live."
                  : "Try clearing the search box or switching to All Runs."}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredRuns.map((run) => {
                const runId = run._id || run.runKey;
                const isExpanded = expandedId === runId;
                const hasOverload = run.points.some(isPointOverload);
                const deriv = computeViscoQcDerivatives(run.points, {
                  densityGcm3: 1.0,
                  tempC: run.manualTempC ?? run.probeTempC ?? run.suggestedTempC,
                  spindle: run.spindle,
                  smc: run.smc,
                  scf: run.scf,
                });
                const p10 = run.points.find((p) => p.rpm === 10);
                const p50 = run.points.find((p) => p.rpm === 50);
                const p100 = run.points.find((p) => p.rpm === 100);
                const effTemp =
                  tempDrafts[runId] ??
                  (run.manualTempC != null
                    ? String(run.manualTempC)
                    : run.probeTempC != null
                      ? String(run.probeTempC)
                      : run.suggestedTempC != null
                        ? String(run.suggestedTempC)
                        : "");

                return (
                  <div
                    key={runId}
                    className={`border rounded-xl overflow-hidden transition ${
                      isExpanded ? "border-indigo-400 bg-indigo-50/10" : "border-slate-200 bg-white"
                    }`}
                  >
                    {/* Summary Row */}
                    <div className="p-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-indigo-900 text-white font-mono text-[11px] font-bold">
                            UID #{run.sampleUid || "—"}
                          </span>
                          <span className="font-bold text-slate-900 text-sm truncate">
                            {run.sampleName || "Unnamed Sample"}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[11px] font-semibold text-slate-800">
                            {run.spindle} {run.smc != null ? `(SMC ${run.smc})` : ""}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              run.expectedPoints && run.points.length < run.expectedPoints
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : "bg-sky-50 text-sky-900 border border-sky-200"
                            }`}
                          >
                            {run.points.length}
                            {run.expectedPoints ? `/${run.expectedPoints}` : ""} pts
                          </span>
                          {hasOverload && (
                            <span className="px-2 py-0.5 rounded bg-red-100 border border-red-300 text-red-900 text-[10.5px] font-bold">
                              &gt;&gt;&gt; Torque/Visc Overload
                            </span>
                          )}
                          <span className="text-[11px] font-mono text-slate-500">
                            {run.dateTime || "No Date"}
                          </span>
                        </div>

                        {/* Quick 10 / 50 / 100 + Linked Targets */}
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                          <span className="font-mono bg-slate-50 border border-slate-200 rounded px-2 py-0.5">
                            10 rpm: <strong>{p10?.viscMpas != null ? `${p10.viscMpas}` : p10 && isPointOverload(p10) ? ">>>" : "—"}</strong>
                            {" · "}50 rpm: <strong>{p50?.viscMpas != null ? `${p50.viscMpas}` : p50 && isPointOverload(p50) ? ">>>" : "—"}</strong>
                            {" · "}100 rpm: <strong>{p100?.viscMpas != null ? `${p100.viscMpas}` : p100 && isPointOverload(p100) ? ">>>" : "—"}</strong> mPa·s
                          </span>
                          {deriv.powerLawN != null && (
                            <span className="font-mono text-indigo-800 bg-indigo-50 border border-indigo-200 rounded px-2 py-0.5">
                              n={deriv.powerLawN} · T₀={deriv.zeroRpmTorqueInterceptPct ?? "—"}% · ~{deriv.estStormerKu ?? "—"} KU
                            </span>
                          )}
                          {run.assignedLinks.length === 0 ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-bold text-[10.5px]">
                              Unassigned — ready for 1-click pull
                            </span>
                          ) : (
                            run.assignedLinks.map((lnk, idx) => (
                              <span
                                key={`${lnk.targetType}-${lnk.targetSlot}-${idx}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold text-[10.5px]"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                {lnk.targetType}: {lnk.targetName} ({lnk.targetSlot})
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Controls: Temp °C + Inspect + Delete */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1 bg-amber-50/70 border border-amber-200 rounded-lg px-2 py-1">
                          <Thermometer className="w-3.5 h-3.5 text-amber-700" />
                          <input
                            type="number"
                            step="0.1"
                            value={effTemp}
                            onChange={(e) =>
                              setTempDrafts((prev) => ({ ...prev, [runId]: e.target.value }))
                            }
                            placeholder="°C"
                            className="w-16 bg-white border border-amber-300 rounded px-1.5 py-0.5 font-mono text-xs font-bold"
                          />
                          <span className="text-[11px] font-bold text-amber-900">°C</span>
                          {tempDrafts[runId] !== undefined && (
                            <button
                              type="button"
                              onClick={() => void handleSaveRunMeta(run)}
                              disabled={savingMetaId === runId}
                              className="ml-1 px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[10.5px] font-bold cursor-pointer"
                            >
                              {savingMetaId === runId ? "..." : "Save"}
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : runId)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold cursor-pointer"
                        >
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          {isExpanded ? "Hide Details" : "Inspect Curve & Raw"}
                        </button>

                        {confirmDeleteId === runId ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleDeleteRun(runId)}
                              disabled={deletingId === runId}
                              className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                            >
                              {deletingId === runId ? "Deleting..." : "Confirm Delete"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(runId)}
                            className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer"
                            title="Delete ViscoQC run from MongoDB"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expanded Curve + Notes + Raw Stream */}
                    {isExpanded && (
                      <div className="border-t border-slate-200 bg-slate-50/70 p-4 space-y-4 text-xs">
                        {/* Metadata Editor */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white border border-slate-200 rounded-xl p-3">
                          <label className="md:col-span-4 space-y-1">
                            <span className="font-bold text-slate-700">Sample Name Label</span>
                            <input
                              type="text"
                              value={nameDrafts[runId] ?? run.sampleName}
                              onChange={(e) =>
                                setNameDrafts((prev) => ({ ...prev, [runId]: e.target.value }))
                              }
                              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                            />
                          </label>
                          <label className="md:col-span-6 space-y-1">
                            <span className="font-bold text-slate-700">Bench Notes / Batch Reference</span>
                            <input
                              type="text"
                              value={notesDrafts[runId] ?? run.notes}
                              onChange={(e) =>
                                setNotesDrafts((prev) => ({ ...prev, [runId]: e.target.value }))
                              }
                              placeholder="Optional notes (e.g., Sampled after 48h pre-gel resting)"
                              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                            />
                          </label>
                          <div className="md:col-span-2 flex items-end">
                            <button
                              type="button"
                              onClick={() => void handleSaveRunMeta(run)}
                              disabled={savingMetaId === runId}
                              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-bold cursor-pointer"
                            >
                              {savingMetaId === runId ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Save className="w-3.5 h-3.5" />
                              )}
                              Save Edits
                            </button>
                          </div>
                        </div>

                        {/* Instrument Multipliers + Points Table */}
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                          <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                            <span>
                              <strong>S/N:</strong> {run.deviceSerial || "—"} · <strong>MS UID:</strong> {run.msUid || "—"} ·{" "}
                              <strong>SMC:</strong> {run.smc ?? "—"} · <strong>SCF:</strong> {run.scf ?? 1} ·{" "}
                              <strong>Method:</strong> {run.methodName || run.measMode || "—"}
                            </span>
                            <span className="text-slate-600">
                              Capture: {run.captureSource} · {run.totalFieldsPerBlock} fields/block
                            </span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left font-mono text-[11px]">
                              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                                <tr>
                                  <th className="px-3 py-1.5">Speed</th>
                                  <th className="px-3 py-1.5">Dyn. Visc (mPa·s)</th>
                                  <th className="px-3 py-1.5">Torque %</th>
                                  <th className="px-3 py-1.5">Shear Rate (1/s)</th>
                                  <th className="px-3 py-1.5">Shear Stress (Pa)</th>
                                  <th className="px-3 py-1.5">Interval</th>
                                  <th className="px-3 py-1.5">Flags</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {run.points.map((pt, idx) => {
                                  const ov = isPointOverload(pt);
                                  return (
                                    <tr key={`${pt.rpm ?? idx}-${idx}`} className={ov ? "bg-red-50/60" : ""}>
                                      <td className="px-3 py-1.5 font-bold">{pt.rpm ?? "—"} rpm</td>
                                      <td className="px-3 py-1.5 font-bold text-indigo-950">
                                        {pt.viscMpas != null ? pt.viscMpas : ov ? ">>> Overload" : "—"}
                                      </td>
                                      <td className="px-3 py-1.5">
                                        {pt.torquePct != null ? `${pt.torquePct}%` : ov ? ">>> >100%" : "—"}
                                      </td>
                                      <td className="px-3 py-1.5">{pt.shearRate != null ? pt.shearRate : "— (SRC 0)"}</td>
                                      <td className="px-3 py-1.5">{pt.shearStress != null ? pt.shearStress : "—"}</td>
                                      <td className="px-3 py-1.5">{pt.runtime || "—"}</td>
                                      <td className="px-3 py-1.5">
                                        {ov ? (
                                          <span className="text-red-700 font-bold">Torque Limit (&gt;&gt;&gt;)</span>
                                        ) : pt.torquePct != null && pt.torquePct < 10 ? (
                                          <span className="text-amber-700 font-semibold">&lt;10% Torque</span>
                                        ) : (
                                          <span className="text-emerald-700 font-semibold">OK</span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Raw Stream Copy / Download */}
                        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-slate-100">
                          <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-bold text-teal-300">
                              Stored Raw Anton Paar Stream ({run.rawRunText.length.toLocaleString()} chars)
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(run.rawRunText);
                                  setCopiedId(runId);
                                  setTimeout(() => setCopiedId(null), 1600);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                              >
                                {copiedId === runId ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                {copiedId === runId ? "Copied" : "Copy Raw"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const blob = new Blob([run.rawRunText], { type: "text/plain;charset=utf-8" });
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement("a");
                                  a.href = url;
                                  a.download = `viscoqc-${run.sampleUid || "run"}-${(run.sampleName || "raw").replace(/[^a-z0-9_-]+/gi, "_")}.log`;
                                  a.click();
                                  URL.revokeObjectURL(url);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-semibold cursor-pointer"
                              >
                                <Download className="w-3 h-3" /> .log
                              </button>
                            </div>
                          </div>
                          <pre className="p-3 max-h-60 overflow-auto font-mono text-[10px] leading-relaxed text-emerald-200 whitespace-pre-wrap">
                            {run.rawRunText}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
