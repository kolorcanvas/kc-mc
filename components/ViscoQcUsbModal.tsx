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
  ExternalLink,
  FileText,
  Loader2,
  Plug,
  PlugZap,
  RefreshCw,
  Search,
  ShieldCheck,
  Thermometer,
  Trash2,
  Usb,
  X,
} from "lucide-react";
import {
  buildViscoQcScanFromRun,
  computeViscoQcDerivatives,
  decodeCp850,
  formatDurationCompact,
  parseViscoQcStream,
  VISCOQC_SERIAL_CONFIG,
  type ViscoQcParsedRun,
  type ViscoQcStreamParseResult,
} from "@/lib/viscoQcSerialParser";
import {
  getViscoQcSerialState as getGlobalSerialState,
  releaseViscoQcSerialHandles as releaseSerialHandles,
  type NavigatorWithSerial,
  type SerialPortLike,
} from "@/lib/viscoQcSerialHelper";
import type { ViscoQcStoredRun } from "@/lib/models/ViscoQcRunModel";
import type { ViscoQcScan } from "@/lib/experimentTypes";

export type ViscoQcImportTarget =
  | "visco24h"
  | "visco0h"
  | "idle48hTop10Rpm"
  | "idle72hTop10Rpm"
  | "ovenTop10Rpm"
  | "ovenBottom30Decant10Rpm"
  | "ovenRecovery30sStir10Rpm"
  | "customCheckpoint"
  | "incomingViscoQc";

export interface ViscoQcImportPayload {
  targetSlot: ViscoQcImportTarget;
  scan: ViscoQcScan;
  single10RpmValue: number | null;
  run: ViscoQcParsedRun;
  manualTempC: number | null;
}

interface ViscoQcUsbModalProps {
  open: boolean;
  onClose: () => void;
  mode: "experiments" | "raw-materials";
  defaultTarget?: ViscoQcImportTarget;
  defaultDensity?: number | null;
  targetLabel?: string;
  onApplyImport: (payload: ViscoQcImportPayload) => void;
}

const EXPERIMENT_TARGET_OPTIONS: Array<{ value: ViscoQcImportTarget; label: string }> = [
  { value: "visco24h", label: "2B. ViscoQC 300 @ 24 h (True Day-1 Baseline Curve)" },
  { value: "visco0h", label: "2A. ViscoQC 300 @ 0 h (Cooled Post-HSD Curve)" },
  { value: "idle48hTop10Rpm", label: "48 h Undisturbed Top 10 rpm (Single Value)" },
  { value: "idle72hTop10Rpm", label: "72 h Undisturbed Top 10 rpm (Single Value)" },
  { value: "ovenTop10Rpm", label: "Oven Aging Top 10 rpm (Single Value)" },
  { value: "ovenBottom30Decant10Rpm", label: "Oven Bottom 30% Decant 10 rpm (Single Value)" },
  { value: "ovenRecovery30sStir10Rpm", label: "Oven 30s Stir Recovery 10 rpm (Single Value)" },
  { value: "customCheckpoint", label: "Custom Checkpoint Log (Full Curve + °C)" },
];

export default function ViscoQcUsbModal({
  open,
  onClose,
  mode,
  defaultTarget,
  defaultDensity,
  targetLabel,
  onApplyImport,
}: ViscoQcUsbModalProps) {
  const [inputMode, setInputMode] = useState<"database" | "usb" | "paste">("database");
  const [showAllPorts, setShowAllPorts] = useState(false);

  // Saved ViscoQC Database Picker state
  const [dbRuns, setDbRuns] = useState<ViscoQcStoredRun[]>([]);
  const [dbLoading, setDbLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [dbQuery, setDbQuery] = useState("");
  const [dbUnassignedOnly, setDbUnassignedOnly] = useState(false);
  const [selectedDbRunId, setSelectedDbRunId] = useState<string | null>(null);
  const [confirmDeleteDbId, setConfirmDeleteDbId] = useState<string | null>(null);
  const [deletingDbId, setDeletingDbId] = useState<string | null>(null);
  const [savingToDb, setSavingToDb] = useState(false);
  const [dbSaveBanner, setDbSaveBanner] = useState<string | null>(null);

  const [webSerialSupported, setWebSerialSupported] = useState(true);
  const [savedPortsCount, setSavedPortsCount] = useState(0);
  const [portState, setPortState] = useState<"idle" | "connecting" | "listening" | "done" | "error">("idle");
  const [portInfoLabel, setPortInfoLabel] = useState<string>("");
  const [statusNote, setStatusNote] = useState<string>("");

  const [bytesCount, setBytesCount] = useState(0);
  const [rawText, setRawText] = useState("");
  const [pasteDraft, setPasteDraft] = useState("");

  const [parsed, setParsed] = useState<ViscoQcStreamParseResult | null>(null);
  const [selectedRunIdx, setSelectedRunIdx] = useState(0);

  const [manualTempC, setManualTempC] = useState<string>("");
  const [sampleDensityInput, setSampleDensityInput] = useState<string>(
    defaultDensity != null && defaultDensity > 0 ? String(defaultDensity) : ""
  );
  const [cupName, setCupName] = useState<string>("200 mL (70 mm groove)");
  const [targetSlot, setTargetSlot] = useState<ViscoQcImportTarget>(
    defaultTarget || (mode === "raw-materials" ? "incomingViscoQc" : "visco24h")
  );
  const [tempError, setTempError] = useState<string | null>(null);
  const [showAllFields, setShowAllFields] = useState<boolean>(true);
  const [showRawStream, setShowRawStream] = useState<boolean>(false);
  const [copiedRaw, setCopiedRaw] = useState<boolean>(false);

  const portRef = useRef<SerialPortLike | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bytesAccRef = useRef<number[]>([]);

  const stopSerialSession = useCallback(async () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    await releaseSerialHandles(portRef, readerRef);
  }, []);

  const loadSavedDbRuns = useCallback(async () => {
    setDbLoading(true);
    setDbError(null);
    try {
      const res = await fetch("/api/viscoqc-runs");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load saved ViscoQC runs");
      const list = Array.isArray(data.items) ? (data.items as ViscoQcStoredRun[]) : [];
      setDbRuns(list);
      return list;
    } catch (err) {
      setDbError(err instanceof Error ? err.message : "Failed to load saved ViscoQC runs");
      return [] as ViscoQcStoredRun[];
    } finally {
      setDbLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      stopSerialSession();
      return;
    }
    setSelectedDbRunId(null);
    setDbSaveBanner(null);
    setTargetSlot(defaultTarget || (mode === "raw-materials" ? "incomingViscoQc" : "visco24h"));
    setSampleDensityInput(defaultDensity != null && defaultDensity > 0 ? String(defaultDensity) : "");
    void loadSavedDbRuns().then((list) => {
      setInputMode(list.length > 0 ? "database" : "usb");
    });
    const nav = typeof navigator !== "undefined" ? (navigator as unknown as NavigatorWithSerial) : null;
    const supported = Boolean(nav?.serial);
    setWebSerialSupported(supported);
    if (supported && nav?.serial?.getPorts) {
      nav.serial
        .getPorts()
        .then((ports) => setSavedPortsCount(ports.length))
        .catch(() => setSavedPortsCount(0));
    }
  }, [open, mode, defaultTarget, defaultDensity, stopSerialSession, loadSavedDbRuns]);

  const filteredDbRuns = useMemo(() => {
    const q = dbQuery.trim().toLowerCase();
    const parseUid = (uid?: string) => {
      const m = String(uid || "").match(/\d+/);
      return m ? Number(m[0]) : Number.MAX_SAFE_INTEGER;
    };
    const matched = dbRuns.filter((r) => {
      if (dbUnassignedOnly && r.assignedLinks && r.assignedLinks.length > 0) return false;
      if (!q) return true;
      return (
        r.sampleName.toLowerCase().includes(q) ||
        r.sampleUid.toLowerCase().includes(q) ||
        r.spindle.toLowerCase().includes(q) ||
        r.dateTime.toLowerCase().includes(q) ||
        (r.batchNo || "").toLowerCase().includes(q)
      );
    });
    return [...matched].sort((a, b) => {
      const ua = parseUid(a.sampleUid);
      const ub = parseUid(b.sampleUid);
      if (ua !== ub) return ua - ub;
      return String(a.dateTime || a.createdAt || "").localeCompare(
        String(b.dateTime || b.createdAt || "")
      );
    });
  }, [dbRuns, dbQuery, dbUnassignedOnly]);

  const handleSelectDbRun = (stored: ViscoQcStoredRun) => {
    setSelectedDbRunId(stored._id || stored.runKey);
    setParsed({
      isVerifiedAntonPaar: true,
      verificationReason: `Saved DB Run · ${stored.deviceType || "ViscoQC 300"} (S/N ${stored.deviceSerial}${stored.sampleUid ? ` · UID ${stored.sampleUid}` : ""})`,
      totalBlocksParsed: stored.points.length,
      runs: [stored],
    });
    setSelectedRunIdx(0);
    setRawText(stored.rawRunText || "");
    const autoT = stored.manualTempC ?? stored.probeTempC ?? stored.suggestedTempC;
    setManualTempC(autoT != null ? String(autoT) : "");
    setTempError(null);
  };

  const handleDeleteDbRun = async (stored: ViscoQcStoredRun) => {
    if (!stored._id) return;
    setDeletingDbId(stored._id);
    setDbError(null);
    try {
      const res = await fetch(`/api/viscoqc-runs/${encodeURIComponent(stored._id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed deleting ViscoQC DB run");
      setDbRuns((prev) => prev.filter((r) => r._id !== stored._id));
      if (selectedDbRunId === stored._id || selectedDbRunId === stored.runKey) {
        setSelectedDbRunId(null);
        setParsed(null);
        setRawText("");
      }
      setConfirmDeleteDbId(null);
    } catch (err) {
      setDbError(err instanceof Error ? err.message : "Failed deleting ViscoQC run");
    } finally {
      setDeletingDbId(null);
    }
  };

  const handleSaveParsedToDb = async () => {
    if (!parsed?.isVerifiedAntonPaar || parsed.runs.length === 0) return;
    setSavingToDb(true);
    setDbSaveBanner(null);
    try {
      const tVal = manualTempC.trim() ? Number(manualTempC.trim()) : null;
      const runsPayload = parsed.runs.map((r, i) => ({
        ...r,
        manualTempC: i === selectedRunIdx && tVal != null && Number.isFinite(tVal) ? tVal : r.probeTempC ?? r.suggestedTempC,
      }));
      const res = await fetch("/api/viscoqc-runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          runs: runsPayload,
          captureSource: inputMode === "usb" ? "usb-single" : "file-import",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed saving to ViscoQC DB");
      setDbSaveBanner(`Saved to ViscoQC DB (+${data.inserted} new, ${data.upgraded} updated).`);
      void loadSavedDbRuns();
    } catch (err) {
      setDbSaveBanner(err instanceof Error ? err.message : "Failed saving to ViscoQC DB");
    } finally {
      setSavingToDb(false);
    }
  };

  const applyParsedStream = useCallback(
    (text: string) => {
      const res = parseViscoQcStream(text);
      setParsed(res);
      setSelectedRunIdx(0);
      if (res.runs[0]) {
        const r0 = res.runs[0];
        const autoTemp = r0.probeTempC ?? r0.suggestedTempC;
        setManualTempC(autoTemp != null ? String(autoTemp) : "");
        if (defaultDensity != null && defaultDensity > 0) {
          setSampleDensityInput(String(defaultDensity));
        }
      }
    },
    [defaultDensity]
  );

  useEffect(() => {
    if (!parsed?.runs[selectedRunIdx]) return;
    const r = parsed.runs[selectedRunIdx];
    const autoTemp = r.probeTempC ?? r.suggestedTempC;
    setManualTempC(autoTemp != null ? String(autoTemp) : "");
  }, [selectedRunIdx, parsed]);

  const startReadingPort = useCallback(
    async (port: SerialPortLike) => {
      await stopSerialSession();
      setPortState("connecting");
      setStatusNote("Opening COM port at 19200 baud (8N1)...");
      setParsed(null);
      setRawText("");
      setBytesCount(0);
      bytesAccRef.current = [];
      setTempError(null);

      let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
      try {
        const info = port.getInfo?.();
        const isFtdi = info?.usbVendorId === VISCOQC_SERIAL_CONFIG.ftdiVendorId;
        const vidHex = info?.usbVendorId ? `0x${info.usbVendorId.toString(16).padStart(4, "0").toUpperCase()}` : "Unknown";
        const pidHex = info?.usbProductId ? `0x${info.usbProductId.toString(16).padStart(4, "0").toUpperCase()}` : "Unknown";

        setPortInfoLabel(
          isFtdi
            ? `USB FTDI Bridge Verified (VID ${vidHex} · PID ${pidHex})`
            : `Serial Port (VID ${vidHex} · PID ${pidHex})`
        );

        // If Chromium already holds this port open from a previous session, close or reuse it cleanly
        if (port.readable && !port.readable.locked) {
          try {
            await port.close();
          } catch {
            // ignore and reuse below if still open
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
            const openMsg = openErr instanceof Error ? openErr.message : String(openErr);
            const curReadable = port.readable as ReadableStream<Uint8Array> | null;
            if (/already open/i.test(openMsg) && curReadable && !curReadable.locked) {
              // Port is already open and unlocked in this tab — reuse it directly
            } else {
              throw openErr;
            }
          }
        } else if (port.readable.locked) {
          throw new Error(
            "COM port stream is still locked by an earlier session. Refresh the page (F5 / Ctrl+R) once to clear the browser COM lock."
          );
        }

        await port.setSignals?.({ dataTerminalReady: true, requestToSend: true });
        portRef.current = port;
        getGlobalSerialState().port = port;
        setPortState("listening");
        setStatusNote(
          "COM port active (19200 8N1)! On your ViscoQC 300 touchscreen: go to Menu > Data > Memory (or Print) -> Export/Send to V-Collect -> press OK."
        );

        if (!port.readable) {
          throw new Error("Selected COM port stream is not readable.");
        }

        reader = port.readable.getReader();
        readerRef.current = reader;
        getGlobalSerialState().reader = reader;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 0) {
            for (let i = 0; i < value.length; i++) {
              bytesAccRef.current.push(value[i]);
            }
            const total = bytesAccRef.current.length;
            setBytesCount(total);

            const decoded = decodeCp850(new Uint8Array(bytesAccRef.current));
            setRawText(decoded);

            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
              applyParsedStream(decoded);
              setPortState("done");
              setStatusNote(`Capture complete (${total.toLocaleString()} bytes received · COM port auto-released).`);
              void releaseSerialHandles(portRef, readerRef);
            }, 1500);
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed reading COM port";
        // Ignore user clicking Stop
        if (!/cancel/i.test(msg)) {
          setPortState("error");
          if (/failed to open serial port|access denied/i.test(msg)) {
            setStatusNote(
              `${msg} — Close Excel V-Collect, PuTTY, or any other browser tab using this COM port, then click Quick Reconnect.`
            );
          } else {
            setStatusNote(msg);
          }
        }
      } finally {
        if (reader) {
          try {
            reader.releaseLock();
          } catch {
            // ignore if already released
          }
          if (readerRef.current === reader) readerRef.current = null;
          if (getGlobalSerialState().reader === reader) {
            getGlobalSerialState().reader = null;
          }
        }
      }
    },
    [stopSerialSession, applyParsedStream]
  );

  const handleConnectNewPort = async () => {
    const nav = navigator as unknown as NavigatorWithSerial;
    if (!nav?.serial) return;
    try {
      const filters = showAllPorts
        ? undefined
        : [
            {
              usbVendorId: VISCOQC_SERIAL_CONFIG.ftdiVendorId,
              usbProductId: VISCOQC_SERIAL_CONFIG.ftdiProductId,
            },
            { usbVendorId: VISCOQC_SERIAL_CONFIG.ftdiVendorId },
          ];
      const port = await nav.serial.requestPort(filters ? { filters } : undefined);
      const allPorts = await nav.serial.getPorts();
      setSavedPortsCount(allPorts.length);
      await startReadingPort(port);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Port selection cancelled";
      if (!/No port selected/i.test(msg)) {
        setPortState("error");
        setStatusNote(msg);
      }
    }
  };

  const handleQuickReconnect = async () => {
    const nav = navigator as unknown as NavigatorWithSerial;
    if (!nav?.serial?.getPorts) return;
    const ports = await nav.serial.getPorts();
    if (!ports.length) {
      await handleConnectNewPort();
      return;
    }
    const ftdi =
      ports.find((p) => p.getInfo?.().usbVendorId === VISCOQC_SERIAL_CONFIG.ftdiVendorId) ||
      ports[0];
    await startReadingPort(ftdi);
  };

  const handleFinishNow = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    applyParsedStream(rawText);
    setPortState("done");
  };

  const handleParseManualText = () => {
    applyParsedStream(pasteDraft);
  };

  const handleConfirmImport = async () => {
    if (!parsed?.isVerifiedAntonPaar || !parsed.runs[selectedRunIdx]) return;
    const run = parsed.runs[selectedRunIdx];
    const trimmedT = manualTempC.trim();
    const tVal = trimmedT === "" ? null : Number(trimmedT);
    if (tVal === null || !Number.isFinite(tVal)) {
      setTempError("Please enter the manual thermometer temperature (°C) before importing.");
      return;
    }
    setTempError(null);

    const measuredAtLabel =
      targetSlot === "visco0h"
        ? "0h cooled"
        : targetSlot === "visco24h"
          ? "24h baseline"
          : targetSlot === "incomingViscoQc"
            ? "Incoming Drum (ViscoQC USB)"
            : targetSlot;

    const parsedSg = Number(sampleDensityInput);
    const effectiveRho =
      sampleDensityInput.trim() !== "" && Number.isFinite(parsedSg) && parsedSg > 0
        ? parsedSg
        : null;

    const scan = buildViscoQcScanFromRun(run, {
      manualTempC: tVal,
      cup: cupName,
      measuredAt: measuredAtLabel,
      rawStreamText: run.rawRunText || rawText,
      sampleDensityGcm3: effectiveRho,
    });

    const p10 =
      scan.points.find((p) => p.rpm === 10)?.viscMpas ??
      run.points.find((p) => p.viscMpas != null)?.viscMpas ??
      null;

    if (selectedDbRunId) {
      void fetch(`/api/viscoqc-runs/${encodeURIComponent(selectedDbRunId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manualTempC: tVal,
          addLink: {
            targetType: mode === "raw-materials" ? "raw-material" : "experiment",
            targetName: targetLabel || (mode === "raw-materials" ? "Raw Material" : "Lab Experiment"),
            targetSlot: measuredAtLabel,
          },
        }),
      }).catch(() => undefined);
    }

    onApplyImport({
      targetSlot,
      scan,
      single10RpmValue: p10,
      run,
      manualTempC: tVal,
    });
    await stopSerialSession();
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      stopSerialSession();
      onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, stopSerialSession, onClose]);

  if (!open) return null;

  const activeRun = parsed?.runs[selectedRunIdx] || null;
  const parsedDensityNum = Number(sampleDensityInput);
  const liveRho =
    sampleDensityInput.trim() !== "" && Number.isFinite(parsedDensityNum) && parsedDensityNum > 0
      ? parsedDensityNum
      : null;
  const parsedManualTempNum = Number(manualTempC);
  const liveTempForCalc =
    manualTempC.trim() !== "" && Number.isFinite(parsedManualTempNum)
      ? parsedManualTempNum
      : activeRun?.probeTempC ?? activeRun?.suggestedTempC ?? 25;
  const liveDerivatives = activeRun
    ? computeViscoQcDerivatives(activeRun.points, {
        densityGcm3: liveRho,
        tempC: liveTempForCalc,
        spindle: activeRun.spindle,
        smc: activeRun.smc,
        scf: activeRun.scf,
      })
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-start justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-4 text-xs">
        {/* Header */}
        <div className="px-5 py-3.5 bg-indigo-950 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Usb className="w-5 h-5 text-emerald-300" />
            <div>
              <h2 className="text-sm sm:text-base font-bold">
                Anton Paar ViscoQC 300 Direct USB Pull (COM Port V-Collect Gateway)
              </h2>
              <p className="text-[11px] text-indigo-200">
                19200 baud · 8N1 · CP850 · Works on COM3–COM7+ · Verifies Anton Paar Device Signature + Manual °C Entry
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSerialSession();
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-indigo-800 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
            <div className="inline-flex flex-wrap rounded-lg border border-slate-300 overflow-hidden bg-slate-50">
              <button
                type="button"
                onClick={() => setInputMode("database")}
                className={`px-3 py-1.5 font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  inputMode === "database"
                    ? "bg-emerald-700 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Database className="w-3.5 h-3.5" /> Saved ViscoQC Database ({dbRuns.length})
              </button>
              <button
                type="button"
                onClick={() => setInputMode("usb")}
                className={`px-3 py-1.5 font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  inputMode === "usb" ? "bg-indigo-700 text-white" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <PlugZap className="w-3.5 h-3.5" /> Live USB COM Port
              </button>
              <button
                type="button"
                onClick={() => setInputMode("paste")}
                className={`px-3 py-1.5 font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  inputMode === "paste" ? "bg-indigo-700 text-white" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <ClipboardPaste className="w-3.5 h-3.5" /> Paste / Upload Log
              </button>
            </div>

            {portInfoLabel && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {portInfoLabel}
              </span>
            )}
          </div>

          {inputMode === "database" ? (
            <div className="bg-emerald-50/40 border border-emerald-200 rounded-xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                    <input
                      type="text"
                      value={dbQuery}
                      onChange={(e) => setDbQuery(e.target.value)}
                      placeholder="Filter by UID, sample name, spindle..."
                      className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg bg-white text-xs w-60"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dbUnassignedOnly}
                      onChange={(e) => setDbUnassignedOnly(e.target.checked)}
                    />
                    Unassigned only
                  </label>
                  <button
                    type="button"
                    onClick={() => void loadSavedDbRuns()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>
                <Link
                  href="/viscoqc-database"
                  onClick={() => {
                    stopSerialSession();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-teal-700 text-white text-[11px] font-bold"
                >
                  <Database className="w-3.5 h-3.5" /> Open Bulk Catch &amp; Database <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              {dbError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 text-red-900 text-[11px]">
                  {dbError}
                </div>
              )}

              {dbLoading ? (
                <div className="py-6 flex items-center justify-center gap-2 text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                  Loading bulk ViscoQC database...
                </div>
              ) : filteredDbRuns.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-lg p-5 text-center space-y-2 text-slate-600">
                  <div className="font-bold text-slate-800">
                    No matching ViscoQC runs saved in database yet
                  </div>
                  <p className="text-[11px]">
                    Go to{" "}
                    <Link
                      href="/viscoqc-database"
                      onClick={() => {
                        stopSerialSession();
                        onClose();
                      }}
                      className="text-teal-700 font-bold underline"
                    >
                      ViscoQC Bulk Capture &amp; Database
                    </Link>{" "}
                    to catch an entire ViscoQC 300 batch dump on COM6, or switch to{" "}
                    <strong>Live USB COM Port</strong> right above.
                  </p>
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-lg bg-white divide-y divide-slate-100">
                  {filteredDbRuns.map((r) => {
                    const keyId = r._id || r.runKey;
                    const isSelected = selectedDbRunId === keyId;
                    const p10 = r.points.find((p) => p.rpm != null && Math.abs(p.rpm - 10) < 1)?.viscMpas;
                    const p100 = r.points.find((p) => p.rpm != null && Math.abs(p.rpm - 100) < 1)?.viscMpas;
                    const isAssigned = (r.assignedLinks?.length ?? 0) > 0;
                    const hasOverload = r.points.length > 0 && r.points.every((p) => p.viscMpas == null);
                    return (
                      <div
                        key={keyId}
                        className={`w-full px-3 py-2 flex flex-wrap items-center justify-between gap-2 transition ${
                          isSelected ? "bg-emerald-100/70" : "hover:bg-slate-50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectDbRun(r)}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-900">
                              UID {r.sampleUid || "?"}
                            </span>
                            <span className="font-bold text-teal-950 truncate">
                              {r.sampleName || "Unnamed Sample"}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                              {r.spindle}
                            </span>
                            <span className="text-[10px] font-mono text-slate-600">
                              {r.points.length}
                              {r.expectedPoints ? `/${r.expectedPoints}` : ""} pts
                            </span>
                            {hasOverload && (
                              <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-900 text-[10px] font-bold">
                                &gt;&gt;&gt; Overload
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {r.dateTime}
                            {r.manualTempC != null ? ` · ${r.manualTempC}°C` : ""}
                            {p10 != null ? ` · 10rpm: ${p10}` : ""}
                            {p100 != null ? ` → 100rpm: ${p100} mPa·s` : ""}
                          </div>
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSelectDbRun(r)}
                            className={`px-2 py-0.5 rounded font-bold text-[10.5px] cursor-pointer ${
                              isSelected
                                ? "bg-emerald-700 text-white"
                                : "bg-indigo-600 hover:bg-indigo-700 text-white"
                            }`}
                          >
                            {isSelected ? "Selected ✓" : "Select"}
                          </button>
                          {isAssigned ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-bold">
                              Linked ({r.assignedLinks.length})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-bold">
                              Unassigned
                            </span>
                          )}
                          {r._id && (
                            confirmDeleteDbId === r._id ? (
                              <span className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={deletingDbId === r._id}
                                  onClick={() => void handleDeleteDbRun(r)}
                                  className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold cursor-pointer"
                                >
                                  {deletingDbId === r._id ? "..." : "Confirm"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteDbId(null)}
                                  className="px-1.5 py-0.5 rounded border border-slate-300 bg-white text-[10px] font-semibold cursor-pointer"
                                >
                                  No
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteDbId(r._id!)}
                                title="Delete run from ViscoQC DB (viscoqc_runs)"
                                className="p-1 rounded border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : inputMode === "usb" ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
              {!webSerialSupported ? (
                <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 text-amber-950">
                  <strong>Browser Notice:</strong> Direct COM port access requires Google Chrome or Microsoft Edge (desktop). Open this app in Chrome/Edge, or use the &ldquo;Paste / Upload Serial Log&rdquo; tab.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConnectNewPort}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-bold cursor-pointer shadow-xs"
                      >
                        <Plug className="w-4 h-4" />
                        Select COM Port &amp; Activate Listener
                      </button>

                      {savedPortsCount > 0 && portState !== "listening" && (
                        <button
                          type="button"
                          onClick={handleQuickReconnect}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Quick Reconnect Paired Anton Paar
                        </button>
                      )}

                      {portState === "listening" && (
                        <>
                          <button
                            type="button"
                            onClick={handleFinishNow}
                            disabled={bytesCount === 0}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer disabled:opacity-40"
                          >
                            Parse Received Data ({bytesCount.toLocaleString()} bytes)
                          </button>
                          <button
                            type="button"
                            onClick={() => stopSerialSession().then(() => setPortState("idle"))}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold cursor-pointer"
                          >
                            Disconnect
                          </button>
                        </>
                      )}
                    </div>

                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showAllPorts}
                        onChange={(e) => setShowAllPorts(e.target.checked)}
                      />
                      Show non-FTDI COM ports too
                    </label>
                  </div>

                  {/* Connection Status Banner */}
                  {statusNote && (
                    <div
                      className={`flex items-start gap-2 rounded-lg border p-2.5 text-[11px] ${
                        portState === "listening"
                          ? "bg-sky-50 border-sky-300 text-sky-950"
                          : portState === "done"
                            ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                            : portState === "error"
                              ? "bg-red-50 border-red-300 text-red-950"
                              : "bg-white border-slate-200 text-slate-700"
                      }`}
                    >
                      {portState === "listening" ? (
                        <Loader2 className="w-4 h-4 animate-spin text-sky-600 shrink-0 mt-0.5" />
                      ) : portState === "done" ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : portState === "error" ? (
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      ) : (
                        <Activity className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1 flex-1">
                        <div className="font-semibold">{statusNote}</div>
                        {portState === "error" && /locked/i.test(statusNote) && (
                          <div className="pt-1 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => window.location.reload()}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-700 hover:bg-red-600 text-white font-bold text-[11px] cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" /> Reload Page Once to Clear Old Lock
                            </button>
                            <span className="text-[10px] text-red-800">
                              (Browser Web Serial lock from before this update — only needed once.)
                            </span>
                          </div>
                        )}
                        {portState === "listening" && (
                          <div className="font-mono text-[10px] text-sky-800">
                            Bytes received so far: <strong>{bytesCount.toLocaleString()}</strong> · Wait 1.5s after V-Collect finishes sending, or click &ldquo;Parse Received Data&rdquo;.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-800">
                  Paste captured ViscoQC V-Collect text or load a .log / .txt file:
                </span>
                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 text-white font-semibold cursor-pointer text-[11px]">
                  <FileText className="w-3.5 h-3.5" /> Load .log/.txt
                  <input
                    type="file"
                    accept=".log,.txt,.csv"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const buf = new Uint8Array(await f.arrayBuffer());
                      const txt = decodeCp850(buf);
                      setPasteDraft(txt);
                      applyParsedStream(txt);
                    }}
                  />
                </label>
              </div>
              <textarea
                rows={4}
                value={pasteDraft}
                onChange={(e) => setPasteDraft(e.target.value)}
                placeholder="Paste Device Type: ViscoQC 300-R ... blocks separated by ----------------------------------------"
                className="w-full border border-slate-300 rounded-lg p-2 font-mono text-[11px] bg-white"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleParseManualText}
                  disabled={!pasteDraft.trim()}
                  className="px-4 py-1.5 rounded-lg bg-indigo-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  Verify &amp; Parse Stream
                </button>
              </div>
            </div>
          )}

          {/* Anton Paar Verification Banner + Parsed Run Inspector */}
          {parsed && !parsed.isVerifiedAntonPaar && (
            <div className="bg-red-50 border border-red-300 text-red-900 rounded-xl p-3 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <div>
                <div className="font-bold">Anton Paar Verification Failed</div>
                <div className="text-[11px]">{parsed.verificationReason}</div>
              </div>
            </div>
          )}

          {parsed?.isVerifiedAntonPaar && activeRun && (
            <div className="border-2 border-emerald-300 bg-emerald-50/30 rounded-xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-700" />
                  <div>
                    <div className="font-bold text-emerald-950 text-sm">
                      {parsed.verificationReason}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Captured {parsed.runs.length} measurement run{parsed.runs.length === 1 ? "" : "s"} ({parsed.totalBlocksParsed} speed points)
                    </div>
                  </div>
                </div>

                {parsed.runs.length > 1 && (
                  <div className="flex flex-wrap gap-1">
                    {parsed.runs.map((r, i) => (
                      <button
                        key={r.runKey}
                        type="button"
                        onClick={() => setSelectedRunIdx(i)}
                        className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                          selectedRunIdx === i
                            ? "bg-indigo-700 text-white border-indigo-700"
                            : "bg-white text-slate-700 border-slate-300"
                        }`}
                      >
                        Run #{i + 1}: {r.sampleUid} {r.sampleName}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Mandatory Manual Temperature + Density (SG) + Cup + Target Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white border border-slate-200 rounded-xl p-3">
                <label className="sm:col-span-3 space-y-1">
                  <span className="font-bold text-amber-950 flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                    Sample Temp (°C) *
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={manualTempC}
                    onChange={(e) => {
                      setManualTempC(e.target.value);
                      setTempError(null);
                    }}
                    placeholder="e.g. 25.5"
                    className={`w-full border-2 rounded-lg px-2.5 py-1.5 font-mono font-bold ${
                      manualTempC.trim() === ""
                        ? "border-amber-400 bg-amber-50/70"
                        : "border-emerald-400 bg-white"
                    }`}
                  />
                  <span className="block text-[10px] text-slate-500">
                    {activeRun.probeTempC != null
                      ? `From probe: ${activeRun.probeTempC} °C`
                      : activeRun.suggestedTempC != null
                        ? `Hinted ${activeRun.suggestedTempC} °C from sample name`
                        : "No probe attached — enter °C"}
                  </span>
                </label>

                <label className="sm:col-span-2 space-y-1">
                  <span className="font-bold text-slate-700">Sample SG (g/cm³)</span>
                  <input
                    type="number"
                    step="0.001"
                    value={sampleDensityInput}
                    onChange={(e) => setSampleDensityInput(e.target.value)}
                    placeholder="1.000"
                    className="w-full border border-slate-300 rounded-lg px-2 py-1.5 font-mono font-bold bg-white"
                  />
                  <span className="block text-[10px] text-slate-500">
                    Used for ν = η / ρ
                  </span>
                </label>

                <label className="sm:col-span-3 space-y-1">
                  <span className="font-bold text-slate-700">Measuring Cup</span>
                  <select
                    value={cupName}
                    onChange={(e) => setCupName(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-semibold"
                  >
                    <option value="200 mL (70 mm groove)">200 mL (70 mm groove)</option>
                    <option value="600 mL + Guard R">600 mL + Guard R</option>
                    <option value="250 mL Beaker">250 mL Beaker</option>
                  </select>
                </label>

                {mode === "experiments" ? (
                  <label className="sm:col-span-4 space-y-1">
                    <span className="font-bold text-slate-700">Save Pulled Data Into Slot</span>
                    <select
                      value={targetSlot}
                      onChange={(e) => setTargetSlot(e.target.value as ViscoQcImportTarget)}
                      className="w-full border border-indigo-300 rounded-lg px-2.5 py-1.5 bg-indigo-50/40 font-bold text-indigo-950"
                    >
                      {EXPERIMENT_TARGET_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <div className="sm:col-span-4 space-y-1">
                    <span className="font-bold text-slate-700">Target Slot</span>
                    <div className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/50 font-bold text-indigo-950">
                      Raw Material / Pre-Gel ViscoQC 300
                    </div>
                  </div>
                )}
              </div>

              {tempError && (
                <div className="bg-amber-50 border border-amber-400 text-amber-950 rounded-lg px-3 py-2 text-[11px] font-semibold">
                  {tempError}
                </div>
              )}

              {/* Run Summary + Instrument Multipliers + Points Table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 space-y-1 text-[11px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong>Sample:</strong> {activeRun.sampleUid ? `#${activeRun.sampleUid} ` : ""}
                      {activeRun.sampleName || "Unnamed"} · <strong>Method:</strong>{" "}
                      {activeRun.methodName || activeRun.measMode || "Scan"} · <strong>User:</strong>{" "}
                      {activeRun.user || "—"}
                    </div>
                    <div className="font-mono font-bold text-indigo-950">
                      Start Date/Time: {activeRun.dateTime || "—"} · Duration:{" "}
                      {formatDurationCompact(activeRun.totalRuntimeSec)}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-slate-700">
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      <strong>Spindle:</strong> {activeRun.spindle}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      <strong>MS UID:</strong> {activeRun.msUid || "—"}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      <strong>SMC:</strong> {activeRun.smc ?? "—"}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      <strong>SCF (Multiplier):</strong> {activeRun.scf ?? 1}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      <strong>SRC:</strong> {activeRun.src ?? 0} {activeRun.src === 0 ? "(Relative Disk/RH)" : ""}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      <strong>YMC:</strong> {activeRun.ymc ?? 0}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      <strong>Lab SG (for ν):</strong>{" "}
                      {liveRho != null ? `${liveRho.toFixed(3)} g/cm³` : "Not entered (Anton Paar Kin. ignored)"}
                    </span>
                  </div>
                </div>
                <div className="overflow-x-auto max-h-60 overflow-y-auto">
                  <table className="w-full text-left border-collapse font-mono text-[11px]">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-500 sticky top-0">
                      <tr>
                        <th className="py-1.5 px-2.5">#</th>
                        <th className="py-1.5 px-2.5">Speed (rpm)</th>
                        <th className="py-1.5 px-2.5 text-right">Dyn. Visc. (mPa·s)</th>
                        <th className="py-1.5 px-2.5 text-right">Torque %</th>
                        <th className="py-1.5 px-2.5 text-right">
                          {liveRho != null
                            ? `Calc Kin. Visc. (mm²/s @ ${liveRho.toFixed(3)})`
                            : "Calc Kin. Visc. (Enter SG)"}
                        </th>
                        <th className="py-1.5 px-2.5 text-right">TR %</th>
                        <th className="py-1.5 px-2.5">Shear Rate / Stress</th>
                        <th className="py-1.5 px-2.5">Runtime</th>
                        <th className="py-1.5 px-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeRun.points.map((pt) => {
                        const kinCorr =
                          liveRho != null && pt.viscMpas != null
                            ? Number((pt.viscMpas / liveRho).toFixed(1))
                            : null;
                        return (
                          <tr key={pt.pointIndex} className="hover:bg-slate-50">
                            <td className="py-1 px-2.5 text-slate-500">{pt.pointIndex}</td>
                            <td className="py-1 px-2.5 font-bold text-indigo-900">{pt.rpm ?? "—"} rpm</td>
                            <td className="py-1 px-2.5 text-right font-bold text-slate-900">
                              {pt.viscMpas != null ? pt.viscMpas : "—"}
                            </td>
                            <td
                              className={`py-1 px-2.5 text-right ${
                                pt.torquePct != null && pt.torquePct >= 15 && pt.torquePct <= 90
                                  ? "text-emerald-700 font-semibold"
                                  : "text-amber-700 font-bold"
                              }`}
                            >
                              {pt.torquePct != null ? `${pt.torquePct}%` : "—"}
                            </td>
                            <td className="py-1 px-2.5 text-right font-semibold text-sky-900">
                              {kinCorr != null ? kinCorr : "—"}
                            </td>
                            <td className="py-1 px-2.5 text-right text-slate-600">
                              {pt.torqueRedPct != null ? `${pt.torqueRedPct}%` : "—"}
                            </td>
                            <td className="py-1 px-2.5 text-slate-600">
                              {pt.shearRate != null || pt.shearStress != null
                                ? `${pt.shearRate ?? "—"} s⁻¹ · ${pt.shearStress ?? "—"} N/m²`
                                : "— (SRC=0)"}
                            </td>
                            <td className="py-1 px-2.5 text-slate-500">{pt.runtime || "—"}</td>
                            <td className="py-1 px-2.5">{pt.status || "OK"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Computed Rheology Derivatives Card (Saved Permanently) */}
              {liveDerivatives && (
                <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3 space-y-2 text-[11px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-indigo-950">
                      Auto-Derived Rheology Analytics (Saved to MongoDB + R2)
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white border border-indigo-200 text-indigo-900 font-semibold">
                      {liveDerivatives.recommendedSpindle || `${activeRun.spindle} (SMC ${activeRun.smc ?? "—"})`}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 font-mono">
                    <div className="bg-white border border-indigo-200 rounded-lg p-2">
                      <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">Power-Law n / K</div>
                      <div className="font-bold text-indigo-950">
                        n = {liveDerivatives.powerLawN ?? "—"}
                      </div>
                      <div className="text-[10px] text-slate-600">
                        K = {liveDerivatives.powerLawK ?? "—"} · R² {liveDerivatives.powerLawR2 ?? "—"}
                      </div>
                    </div>
                    <div className="bg-white border border-indigo-200 rounded-lg p-2">
                      <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">Yield Torque T₀%</div>
                      <div className="font-bold text-emerald-800">
                        {liveDerivatives.zeroRpmTorqueInterceptPct != null
                          ? `${liveDerivatives.zeroRpmTorqueInterceptPct}% Tq`
                          : "—"}
                      </div>
                      <div className="text-[10px] text-slate-600">
                        {liveDerivatives.minTorquePct ?? "—"}–{liveDerivatives.maxTorquePct ?? "—"}% range
                      </div>
                    </div>
                    <div className="bg-white border border-indigo-200 rounded-lg p-2">
                      <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">Shear Ratios</div>
                      <div className="font-bold text-slate-900">
                        10÷100:{" "}
                        {activeRun.points.find((p) => p.rpm === 10)?.viscMpas &&
                        activeRun.points.find((p) => p.rpm === 100)?.viscMpas
                          ? `${(
                              Number(activeRun.points.find((p) => p.rpm === 10)!.viscMpas) /
                              Number(activeRun.points.find((p) => p.rpm === 100)!.viscMpas)
                            ).toFixed(2)}:1`
                          : "—"}
                      </div>
                      <div className="text-[10px] text-slate-600">
                        10÷50: {liveDerivatives.ratio10to50 ?? "—"} · 50÷100: {liveDerivatives.ratio50to100 ?? "—"}
                      </div>
                    </div>
                    <div className="bg-white border border-indigo-200 rounded-lg p-2">
                      <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">Kin. Visc (ν=η/ρ)</div>
                      <div className="font-bold text-sky-900">
                        {liveDerivatives.kinVisc10Mm2s != null
                          ? `10 rpm: ${liveDerivatives.kinVisc10Mm2s}`
                          : "Enter Sample SG"}
                      </div>
                      <div className="text-[10px] text-slate-600">
                        {liveDerivatives.kinVisc100Mm2s != null
                          ? `100 rpm: ${liveDerivatives.kinVisc100Mm2s} mm²/s`
                          : "Not taken from machine"}
                      </div>
                    </div>
                    <div className="bg-white border border-indigo-200 rounded-lg p-2">
                      <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">200 / 250 rpm &amp; KU</div>
                      <div className="font-bold text-slate-900">
                        250: {liveDerivatives.pred250RpmMpas ?? "—"} mPa·s
                      </div>
                      <div className="text-[10px] text-slate-600">
                        200: {liveDerivatives.pred200RpmMpas ?? "—"} · Est. {liveDerivatives.estStormerKu ?? "—"} KU
                      </div>
                    </div>
                    <div className="bg-white border border-indigo-200 rounded-lg p-2">
                      <div className="text-[9.5px] font-sans font-bold uppercase text-slate-500">Normalized @ 25 °C</div>
                      <div className="font-bold text-slate-900">
                        10: {liveDerivatives.vis10At25C ?? "—"}
                      </div>
                      <div className="text-[10px] text-slate-600">
                        100: {liveDerivatives.vis100At25C ?? "—"} · Max {liveDerivatives.fullScale100RpmMpas ?? "—"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* All 171 ViscoQC Export Fields Inspector (Non-Empty vs Placeholder "---") */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowAllFields((v) => !v)}
                  className="w-full px-3 py-2 bg-slate-100 hover:bg-slate-200/70 border-b border-slate-200 flex items-center justify-between gap-2 text-[11px] font-bold text-slate-800 cursor-pointer"
                >
                  <span>
                    Complete ViscoQC Export Fields ({Object.keys(activeRun.nonEmptyFields).length} Live Fields ·{" "}
                    {activeRun.emptyFieldKeys.length} Empty/No-Probe <code className="font-mono">---</code> ·{" "}
                    {activeRun.totalFieldsPerBlock} Fields/Block)
                  </span>
                  {showAllFields ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showAllFields && (
                  <div className="p-3 space-y-3 text-[11px]">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {Object.entries(activeRun.nonEmptyFields).map(([k, v]) => (
                        <div key={k} className="bg-emerald-50/50 border border-emerald-200 rounded-lg px-2 py-1">
                          <div className="text-[10px] font-semibold text-emerald-900 truncate" title={k}>
                            {k}
                          </div>
                          <div className="font-mono font-bold text-slate-900 truncate" title={v}>
                            {v}
                          </div>
                        </div>
                      ))}
                    </div>
                    {activeRun.emptyFieldKeys.length > 0 && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                        <div className="text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Fields sent as <code className="font-mono">---</code> (Unused / No External Sensor):
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {activeRun.emptyFieldKeys.map((k) => (
                            <span
                              key={k}
                              className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-[10px] text-slate-500"
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Exact Raw Serial Text Viewer (Every Byte Sent by ViscoQC 300) */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-slate-100">
                <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowRawStream((v) => !v)}
                    className="inline-flex items-center gap-1.5 font-bold text-teal-300 hover:text-teal-200 cursor-pointer"
                  >
                    {showRawStream ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    <span>
                      Exact Raw ViscoQC Serial Stream ({(rawText || activeRun.rawRunText).length.toLocaleString()} chars
                      {bytesCount > 0 ? ` · ${bytesCount.toLocaleString()} bytes` : ""})
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const txt = rawText || activeRun.rawRunText;
                        navigator.clipboard?.writeText(txt);
                        setCopiedRaw(true);
                        setTimeout(() => setCopiedRaw(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                    >
                      {copiedRaw ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedRaw ? "Copied" : "Copy Raw"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const txt = rawText || activeRun.rawRunText;
                        const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `viscoqc-${activeRun.sampleUid || "run"}-${(activeRun.sampleName || "raw").replace(/[^a-z0-9_-]+/gi, "_")}.log`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-semibold cursor-pointer"
                    >
                      <Download className="w-3 h-3" /> Save .log
                    </button>
                  </div>
                </div>
                {showRawStream && (
                  <pre className="p-3 max-h-80 overflow-auto font-mono text-[10.5px] leading-relaxed text-emerald-200 whitespace-pre-wrap select-all">
                    {rawText || activeRun.rawRunText}
                  </pre>
                )}
              </div>

              {dbSaveBanner && (
                <div className="bg-indigo-50 border border-indigo-300 text-indigo-950 rounded-lg px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2">
                  <span>{dbSaveBanner}</span>
                  <button
                    type="button"
                    onClick={() => setDbSaveBanner(null)}
                    className="text-indigo-700 hover:text-indigo-950 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                {inputMode !== "database" ? (
                  <button
                    type="button"
                    onClick={handleSaveParsedToDb}
                    disabled={savingToDb}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-bold cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {savingToDb ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                    Save Run{parsed.runs.length > 1 ? `s (${parsed.runs.length})` : ""} to ViscoQC DB
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-emerald-900">
                    Pulling from Saved MongoDB ViscoQC Archive
                    {targetLabel ? ` → ${targetLabel}` : ""}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm Temp &amp; Load Readings into Form
                </button>
              </div>
            </div>
          )}

          {/* Raw stream preview even if parsing has not verified yet */}
          {!parsed?.isVerifiedAntonPaar && rawText.trim().length > 0 && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-slate-100">
              <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px]">
                <span className="font-bold text-amber-300">
                  Raw Captured Stream Preview ({rawText.length.toLocaleString()} chars · {bytesCount.toLocaleString()} bytes)
                </span>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(rawText)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                >
                  <Copy className="w-3 h-3" /> Copy Raw
                </button>
              </div>
              <pre className="p-3 max-h-64 overflow-auto font-mono text-[10.5px] text-emerald-200 whitespace-pre-wrap">
                {rawText}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
