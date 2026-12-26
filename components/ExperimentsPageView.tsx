"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  ExternalLink,
  FileJson,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Usb,
  X,
} from "lucide-react";
import AppNavbar from "./AppNavbar";
import ViscosityComparePanel from "./ViscosityComparePanel";
import {
  SpectroBridgeRunner,
  SpectroStabilityReportView,
} from "./SpectroStabilityPanel";
import ViscoQcUsbModal, {
  type ViscoQcImportPayload,
  type ViscoQcImportTarget,
} from "./ViscoQcUsbModal";
import LiveViscosityGuardrailsPanel from "./LiveViscosityGuardrailsPanel";
import {
  evaluateViscosity,
  type ViscosityProfileMode,
} from "@/lib/evaluateViscosity";
import {
  computeRatio10to100,
  createEmptyOutputs,
  createEmptyViscoQcScan,
  normalizeViscoQcScan,
  type ExpandedWeightsSnapshot,
  type ExperimentOutputs,
  type ExperimentRecord,
  type ExperimentVerdict,
  type OpticalStabilityReport,
  type R2Attachment,
  type RawMaterialLotSnapshot,
  type RawMaterialRecord,
  type StudioPageType,
  type TargetScopeType,
  type ViscoQcScan,
} from "@/lib/experimentTypes";
import { evaluatePidifineRecipe, PIDIFINE_PASTES } from "@/lib/pidifineData";
import {
  DEFAULT_EXTENDER_BLENDS,
  expandExtenderBlendToWeights,
  EXTENDER_BASE_PRESETS,
  getExtenderBaseWaterPct,
  LOW_TINT_25_BASE,
} from "@/lib/pidifineExtenderData";

const EXPERIMENT_COLOR_FAMILIES = [
  {
    id: "fam-reds",
    title: "2. Red Colorants (4 Reds — P 721, P 705, P 748, P 751)",
    subtitle: "Red Oxide + Exterior & Interior Organic Reds (exported trials with your exact formulation & bench outputs live here).",
    headerCls: "bg-rose-950 text-white",
    badgeCls: "bg-rose-800 text-rose-100 border-rose-700",
    pasteIds: ["P721", "P705", "P748", "P751"],
  },
  {
    id: "fam-yellows",
    title: "3. Yellow Colorants (4 Yellows — P 701, P 709, P 755, P 783)",
    subtitle: "Yellow Oxide + Fast, Exterior & Orange Yellows.",
    headerCls: "bg-amber-900 text-white",
    badgeCls: "bg-amber-800 text-amber-100 border-amber-700",
    pasteIds: ["P701", "P709", "P755", "P783"],
  },
  {
    id: "fam-blue",
    title: "4. Blue Colorant (P 765 · PB15:3 Fast Blue GS)",
    subtitle: "Phthalo Blue GS experiments.",
    headerCls: "bg-blue-950 text-white",
    badgeCls: "bg-blue-800 text-blue-100 border-blue-700",
    pasteIds: ["P765"],
  },
  {
    id: "fam-black",
    title: "5. Black Colorant (P 768 · PBk7 Fine Black)",
    subtitle: "Carbon Black experiments.",
    headerCls: "bg-slate-900 text-white",
    badgeCls: "bg-slate-700 text-slate-100 border-slate-600",
    pasteIds: ["P768"],
  },
  {
    id: "fam-green",
    title: "6. Green Colorant (P 731 · PG7 Fine Green)",
    subtitle: "Phthalo Green experiments.",
    headerCls: "bg-emerald-950 text-white",
    badgeCls: "bg-emerald-800 text-emerald-100 border-emerald-700",
    pasteIds: ["P731"],
  },
  {
    id: "fam-violet",
    title: "7. Violet Colorant (P 791 · PV23 Fine Violet)",
    subtitle: "Carbazole Violet experiments.",
    headerCls: "bg-purple-950 text-white",
    badgeCls: "bg-purple-800 text-purple-100 border-purple-700",
    pasteIds: ["P791"],
  },
] as const;

export const PENDING_EXPERIMENT_STORAGE_KEY = "mc_pending_experiment_state";
export const LOAD_CALC_RECIPE_STORAGE_KEY = "mc_load_calculator_recipe";

const VERDICT_COLORS: Record<ExperimentVerdict, string> = {
  "In Progress": "bg-sky-100 text-sky-900 border-sky-300",
  Pass: "bg-emerald-100 text-emerald-900 border-emerald-300",
  "Needs Trim": "bg-amber-100 text-amber-900 border-amber-300",
  Fail: "bg-red-100 text-red-900 border-red-300",
  Benchmark: "bg-indigo-100 text-indigo-900 border-indigo-300",
};

function numInputVal(v: number | null | undefined): string {
  return v === null || v === undefined ? "" : String(v);
}

function parseNullableNum(val: string): number | null {
  if (val.trim() === "") return null;
  const n = Number(val);
  return Number.isNaN(n) ? null : n;
}

function resolveViscosityProfileMode(rec: Partial<ExperimentRecord>): ViscosityProfileMode {
  if (rec.targetScope === "master-extender-base" || rec.pasteId === "MASTER-BASE") {
    return "extender40";
  }
  if (rec.studioPage === "pidifine-1pct") {
    return "lowTint1pct";
  }
  if (rec.pasteId === "P701" || rec.pasteId === "P721") {
    return "finishedOxide";
  }
  return "finishedOrganic";
}

export default function ExperimentsPageView() {
  const router = useRouter();

  const [experiments, setExperiments] = useState<ExperimentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [studioFilter, setStudioFilter] = useState<"ALL" | StudioPageType>("ALL");
  const [verdictFilter, setVerdictFilter] = useState<string>("ALL");
  const [searchQ, setSearchQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [openPastes, setOpenPastes] = useState<Record<string, boolean>>({});
  const [comparePasteFilter, setComparePasteFilter] = useState<string>("ALL");

  const toggleSection = (id: string) =>
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));

  const togglePaste = (id: string) =>
    setOpenPastes((prev) => ({ ...prev, [id]: !prev[id] }));

  const expandAll = () => {
    const secs: Record<string, boolean> = {
      "sec-visco-compare": true,
      "sec-spectro-bridge": true,
      "sec-extender-base": true,
    };
    EXPERIMENT_COLOR_FAMILIES.forEach((f) => {
      secs[f.id] = true;
    });
    const pst: Record<string, boolean> = {};
    PIDIFINE_PASTES.forEach((p) => {
      pst[p.id] = true;
    });
    setOpenSections(secs);
    setOpenPastes(pst);
  };

  const collapseAll = () => {
    setOpenSections({});
    setOpenPastes({});
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(true);
  const [draft, setDraft] = useState<Partial<ExperimentRecord> | null>(null);
  const [uploadTag, setUploadTag] = useState<R2Attachment["tag"]>("ViscoQC");
  const [rawMaterials, setRawMaterials] = useState<RawMaterialRecord[]>([]);
  const [spectroTargetExpId, setSpectroTargetExpId] = useState<string>("");
  const [workbenchOpticalReport, setWorkbenchOpticalReport] =
    useState<OpticalStabilityReport | null>(null);
  const [savingOpticalToExp, setSavingOpticalToExp] = useState(false);
  const [opticalViewerOpen, setOpticalViewerOpen] = useState(false);
  const [modalOpticalExpanded, setModalOpticalExpanded] = useState(false);
  const [viscoGuardrailsViewerOpen, setViscoGuardrailsViewerOpen] = useState(false);
  const [modalViscoGuardrailsOpen, setModalViscoGuardrailsOpen] = useState(false);
  const [viscoUsbTarget, setViscoUsbTarget] = useState<ViscoQcImportTarget | null>(null);
  const [activeUsbCheckpointId, setActiveUsbCheckpointId] = useState<string | null>(null);

  const handleApplyViscoUsbImport = (payload: ViscoQcImportPayload) => {
    setDraft((prev) => {
      if (!prev?.outputs) return prev;
      const nextOutputs = { ...prev.outputs };
      if (payload.targetSlot === "visco0h" || payload.targetSlot === "visco24h") {
        nextOutputs[payload.targetSlot] = payload.scan;
      } else if (payload.targetSlot === "customCheckpoint") {
        const list = nextOutputs.customCheckpoints || [];
        if (activeUsbCheckpointId && list.some((cp) => cp.id === activeUsbCheckpointId)) {
          nextOutputs.customCheckpoints = list.map((cp) =>
            cp.id === activeUsbCheckpointId
              ? {
                  ...cp,
                  tempC: payload.manualTempC ?? cp.tempC,
                  viscoQc: {
                    ...payload.scan,
                    measuredAt: cp.stageLabel || payload.scan.measuredAt,
                  },
                }
              : cp
          );
        } else {
          const nowIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16);
          const stageLabel = payload.run.sampleName || `USB Check #${list.length + 1}`;
          nextOutputs.customCheckpoints = [
            ...list,
            {
              id: `cp-${Date.now()}-${list.length + 1}`,
              stageLabel,
              testedAt: nowIso,
              conditionType: "Ambient Check",
              tempC: payload.manualTempC ?? payload.scan.tempC ?? 25,
              stormerKu: null,
              measuredPh: null,
              hegmanUnits: null,
              hegmanUm: null,
              syneresisObserved: "None",
              viscoQc: { ...payload.scan, measuredAt: stageLabel },
              notes: "",
            },
          ];
        }
      } else if (
        payload.targetSlot === "idle48hTop10Rpm" ||
        payload.targetSlot === "idle72hTop10Rpm" ||
        payload.targetSlot === "ovenTop10Rpm" ||
        payload.targetSlot === "ovenBottom30Decant10Rpm" ||
        payload.targetSlot === "ovenRecovery30sStir10Rpm"
      ) {
        nextOutputs[payload.targetSlot] = payload.single10RpmValue;
      }
      return { ...prev, outputs: nextOutputs };
    });
    setStatusMsg(
      `Pulled ${payload.run.points.length} point(s) from Anton Paar ${payload.run.deviceType} (S/N ${payload.run.deviceSerial}) @ ${payload.manualTempC} °C into ${payload.targetSlot === "customCheckpoint" ? "Custom Checkpoint Log" : payload.targetSlot}.`
    );
  };

  const fetchExperiments = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (studioFilter !== "ALL") params.set("studioPage", studioFilter);
      if (verdictFilter !== "ALL") params.set("verdict", verdictFilter);
      if (searchQ.trim()) params.set("q", searchQ.trim());

      const res = await fetch(`/api/experiments?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load experiments");
      setExperiments(data.items || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed loading experiments");
    } finally {
      setLoading(false);
    }
  }, [studioFilter, verdictFilter, searchQ]);

  const fetchRawMaterialLots = useCallback(
    async (pasteCode?: string): Promise<RawMaterialLotSnapshot[]> => {
      try {
        const res = await fetch("/api/raw-materials", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) return [];
        const all: RawMaterialRecord[] = data.items || [];
        setRawMaterials(all);
        const active = all.filter(
          (m) => m.category !== "Pidifine Paste" || (pasteCode ? m.code === pasteCode : false)
        );
        return active.map((m) => ({
          materialId: m._id,
          slug: m.slug,
          code: m.code,
          name: m.name,
          category: m.category,
          lotNumber: m.lotNumber,
          measuredSg: m.measuredSg,
          measuredSolidsPct: m.measuredSolidsPct,
          measuredPh: m.measuredPh,
        }));
      } catch {
        return [];
      }
    },
    []
  );

  useEffect(() => {
    fetchExperiments();
  }, [fetchExperiments]);

  // Check if user clicked "Send Recipe to Lab DB" from /pidifine-extender or /pidifine-1pct
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.sessionStorage.getItem(PENDING_EXPERIMENT_STORAGE_KEY);
    if (!raw) return;
    window.sessionStorage.removeItem(PENDING_EXPERIMENT_STORAGE_KEY);
    try {
      const incoming = JSON.parse(raw) as Partial<ExperimentRecord>;
      (async () => {
        const lots = await fetchRawMaterialLots(incoming.pasteCode);
        const dateSlug = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        const prefix = incoming.studioPage === "pidifine-1pct" ? "MC-1PCT" : "MC-EXT";
        const suffix = Math.floor(10 + Math.random() * 89);
        const isOxideOrHeavy =
          incoming.targetScope === "master-extender-base" ||
          incoming.pasteId === "P721" ||
          incoming.pasteId === "P701";
        const defaultSpindle: "RH3" | "RH4" =
          isOxideOrHeavy && incoming.studioPage !== "pidifine-1pct" ? "RH4" : "RH3";

        setIsCreating(true);
        setDraft({
          ...incoming,
          batchCode:
            incoming.batchCode || `${prefix}-${incoming.pasteId || "EXP"}-${dateSlug}-${suffix}`,
          verdict: "In Progress",
          experimentDate: new Date().toISOString().slice(0, 10),
          rawMaterialLots: lots,
          hsdRpm: 1000,
          hsdMinutes: 15,
          maxBatchTempC: 30,
          wbsPreGelAgeHours: 48,
          outputs: createEmptyOutputs(defaultSpindle),
          attachments: [],
        });
        setModalOpen(true);
        setStatusMsg(
          `Loaded formula snapshot from ${incoming.studioPage === "pidifine-1pct"
            ? "Pidifine 1% Pigment Paste"
            : "Pidifine + Ext. Base"
          }. Record your bench outputs below and save!`
        );
      })();
    } catch {
      // ignore invalid payload
    }
  }, [fetchRawMaterialLots]);

  const activeItem = useMemo(
    () => experiments.find((e) => e._id === selectedId) || null,
    [experiments, selectedId]
  );

  const summaryStats = useMemo(() => {
    const total = experiments.length;
    const passed = experiments.filter((e) => e.verdict === "Pass" || e.verdict === "Benchmark").length;
    const active = experiments.filter((e) => e.verdict === "In Progress" || e.verdict === "Needs Trim").length;
    const totalFiles = experiments.reduce((acc, e) => acc + (e.attachments?.length || 0), 0);
    return { total, passed, active, totalFiles };
  }, [experiments]);

  const recalcDraftRecipe = (
    current: Partial<ExperimentRecord>,
    overrides: Partial<{
      studioPage: StudioPageType;
      pasteId: string;
      baseId: string;
      pasteWt: number;
      extenderBaseWt: number;
      talcGrade: "2um" | "2050n";
      coHumectantType: "PPG 725" | "Glycerol";
    }>
  ): Partial<ExperimentRecord> => {
    const studioPage = overrides.studioPage ?? current.studioPage ?? "pidifine-extender";
    const pasteId = overrides.pasteId ?? current.pasteId ?? "P765";
    const spec = PIDIFINE_PASTES.find((p) => p.id === pasteId) || PIDIFINE_PASTES[8];

    const availableBases = [...EXTENDER_BASE_PRESETS, LOW_TINT_25_BASE];
    const baseId =
      overrides.baseId ??
      (studioPage === "pidifine-1pct" ? LOW_TINT_25_BASE.id : current.extenderBase?.id || EXTENDER_BASE_PRESETS[0].id);
    const extenderBase = availableBases.find((b) => b.id === baseId) || EXTENDER_BASE_PRESETS[0];

    const defaultBlend =
      studioPage === "pidifine-1pct"
        ? {
            pasteWt: 1.0,
            extenderBaseWt: 99.0,
            extraPeg400: 0,
            extraCoHumectant: 0,
            extraWbs: 0,
            extraWbsPreGel: 0,
            extraHec: 0,
            extraDeltaS: 0,
            extraNaoh: 0,
            extraDefoamer: 0,
            extraBiocide: 0,
          }
        : DEFAULT_EXTENDER_BLENDS[spec.id] ?? DEFAULT_EXTENDER_BLENDS.P765;

    const resetToPreset = Boolean(overrides.pasteId || overrides.studioPage);
    const baseBlend = resetToPreset || !current.blend ? { ...defaultBlend } : { ...current.blend };
    const blend = {
      ...baseBlend,
      pasteWt: overrides.pasteWt ?? baseBlend.pasteWt,
      extenderBaseWt:
        overrides.extenderBaseWt ??
        (studioPage === "pidifine-1pct" && overrides.pasteWt !== undefined
          ? Number((100 - overrides.pasteWt).toFixed(1))
          : baseBlend.extenderBaseWt),
    };

    const talcGrade = overrides.talcGrade ?? current.talcGrade ?? "2um";
    const coHumectantType = overrides.coHumectantType ?? current.coHumectantType ?? "PPG 725";
    const paintSystem = current.paintSystem ?? "water";
    const preGelConcPct = current.preGelConcPct ?? 8;

    const expanded = expandExtenderBlendToWeights(blend, extenderBase, preGelConcPct);
    const evalRes = evaluatePidifineRecipe(
      spec,
      expanded,
      spec.defaultAssumedPigmentPct,
      spec.defaultAssumedSolidsPct,
      talcGrade,
      coHumectantType,
      paintSystem,
      {
        preDispersedBase: blend.extenderBaseWt >= 10,
        lowTintMode: studioPage === "pidifine-1pct",
        lowTintPasteWt: blend.pasteWt,
      }
    );

    const expandedWeights: ExpandedWeightsSnapshot = {
      ...expanded,
      freeWaterAddedPct: evalRes.freeWaterAddedPct,
      totalWaterPct: evalRes.totalWaterPct,
      actualPigmentPct: evalRes.actualPigmentPct,
      totalParticulateSolidsPct: evalRes.totalParticulateSolidsPct,
      totalFilmPlasticizingLiquidsPct: evalRes.totalFilmPlasticizingLiquidsPct,
      solidsToLiquidsWt: evalRes.solidsToLiquidsWt,
      talcToPegWt: evalRes.talcToPegWt,
      theoreticalSg: Number(evalRes.estDensity.toFixed(3)),
      passCount: evalRes.passCount,
      warnCount: evalRes.warnCount,
      failCount: evalRes.failCount,
    };

    return {
      ...current,
      studioPage,
      pasteId: spec.id,
      pasteCode: spec.pidifineCode,
      pasteName: spec.name,
      pigmentCode: spec.pigmentCode,
      extenderBase: { ...extenderBase },
      blend,
      talcGrade,
      coHumectantType,
      paintSystem,
      preGelConcPct,
      expandedWeights,
      title:
        current.targetScope === "master-extender-base"
          ? `${extenderBase.talc}% Talc ${talcGrade === "2um" ? "2 µm" : "2050N"} Master Extender Base`
          : `${spec.pidifineCode} (${spec.pigmentCode}) @ ${blend.pasteWt}% Paste + ${blend.extenderBaseWt}% ${extenderBase.name}`,
    };
  };

  const openStandaloneCreate = async (
    defaultStudio: StudioPageType = "pidifine-extender",
    presetPasteId?: string,
    targetScope: TargetScopeType = "finished-colorant"
  ) => {
    setErrorMsg(null);
    setStatusMsg(null);
    const chosenPasteId = presetPasteId || (defaultStudio === "pidifine-1pct" ? "P721" : "P765");
    const chosenSpec = PIDIFINE_PASTES.find((p) => p.id === chosenPasteId) || PIDIFINE_PASTES[8];
    const lots =
      targetScope === "commercial-benchmark"
        ? []
        : await fetchRawMaterialLots(chosenSpec.pidifineCode);
    const dateSlug = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const nextNum = String(experiments.length + 1).padStart(2, "0");
    const prefix =
      targetScope === "master-extender-base"
        ? "MC-BASE"
        : targetScope === "commercial-benchmark"
        ? "MKT"
        : defaultStudio === "pidifine-1pct"
        ? "MC-1PCT"
        : "MC-EXT";
    const isOxideOrHeavy =
      targetScope === "master-extender-base" ||
      chosenPasteId === "P721" ||
      chosenPasteId === "P701" ||
      chosenSpec.midDensity >= 1.35;
    const defaultSpindle: "RH3" | "RH4" =
      targetScope === "commercial-benchmark" || (isOxideOrHeavy && defaultStudio !== "pidifine-1pct")
        ? "RH4"
        : "RH3";

    const initial = recalcDraftRecipe(
      {
        studioPage: defaultStudio,
        targetScope,
        batchSizeG: 100,
        usePreGel: true,
      },
      { studioPage: defaultStudio, pasteId: chosenPasteId }
    );

    if (targetScope === "master-extender-base") {
      initial.pasteId = "MASTER-BASE";
      initial.pasteCode = "40% TALC BASE";
      initial.pigmentCode = "TALC-2UM";
      initial.blend = {
        pasteWt: 0,
        extenderBaseWt: 100,
        extraPeg400: 0,
        extraCoHumectant: 0,
        extraWbs: 0,
        extraWbsPreGel: 0,
        extraHec: 0,
        extraDeltaS: 0,
        extraNaoh: 0,
        extraDefoamer: 0,
        extraBiocide: 0,
      };
      initial.title = "40% Talc 2 µm + 1.6% Bentone WBS Master Extender Base Trial";
    } else if (targetScope === "commercial-benchmark") {
      initial.commercialBrand = "Asian Paints";
      initial.commercialProductName = "";
      initial.blend = {
        pasteWt: 0,
        extenderBaseWt: 0,
        extraPeg400: 0,
        extraCoHumectant: 0,
        extraWbs: 0,
        extraWbsPreGel: 0,
        extraHec: 0,
        extraDeltaS: 0,
        extraNaoh: 0,
        extraDefoamer: 0,
        extraBiocide: 0,
      };
      initial.title = `Asian Paints ${chosenSpec.pigmentCode} Commercial Colorant Reference (${chosenSpec.pidifineCode} Class)`;
    }

    setIsCreating(true);
    setDraft({
      ...initial,
      batchCode:
        targetScope === "master-extender-base"
          ? `${prefix}-40-2UM-${dateSlug}-${nextNum}`
          : `${prefix}-${initial.pasteId}-${dateSlug}-${nextNum}`,
      verdict: targetScope === "commercial-benchmark" ? "Benchmark" : "In Progress",
      operatorName: targetScope === "commercial-benchmark" ? "Market Scan" : "",
      experimentDate: new Date().toISOString().slice(0, 10),
      rawMaterialLots: lots,
      hsdRpm: targetScope === "commercial-benchmark" ? null : 1000,
      hsdMinutes: targetScope === "commercial-benchmark" ? null : 15,
      maxBatchTempC: targetScope === "commercial-benchmark" ? 25.5 : 30,
      wbsPreGelAgeHours: targetScope === "commercial-benchmark" ? null : 48,
      processNotes: "",
      outputs: createEmptyOutputs(defaultSpindle),
      observations: "",
      nextAction: "",
      attachments: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (record: ExperimentRecord) => {
    setErrorMsg(null);
    setStatusMsg(null);
    setIsCreating(false);
    setDraft({
      ...record,
      outputs: {
        ...createEmptyOutputs(record.studioPage === "pidifine-1pct" ? "RH3" : "RH4"),
        ...record.outputs,
        visco0h: normalizeViscoQcScan(record.outputs?.visco0h, "RH4", "0h cooled"),
        visco24h: normalizeViscoQcScan(record.outputs?.visco24h, "RH4", "24h baseline"),
      },
    });
    setModalOpen(true);
  };

  const handleOpenInCalculator = (rec: ExperimentRecord) => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(LOAD_CALC_RECIPE_STORAGE_KEY, JSON.stringify(rec));
    }
    const targetRoute = rec.studioPage === "pidifine-1pct" ? "/pidifine-1pct?load=1" : "/pidifine-extender?load=1";
    router.push(targetRoute);
  };

  const updateOutputs = <K extends keyof ExperimentOutputs>(key: K, val: ExperimentOutputs[K]) => {
    setDraft((prev) => {
      if (!prev || !prev.outputs) return prev;
      const nextOut = { ...prev.outputs, [key]: val };
      if (key === "basePaintKuBefore" || key === "basePaintKuAfter") {
        if (nextOut.basePaintKuBefore != null && nextOut.basePaintKuAfter != null) {
          nextOut.basePaintKuDrop = Number(
            (nextOut.basePaintKuBefore - nextOut.basePaintKuAfter).toFixed(1)
          );
        }
      }
      if (key === "a3MaxTenShotTargetG" || key === "a3MaxTenShotActualG") {
        if (
          nextOut.a3MaxTenShotTargetG != null &&
          nextOut.a3MaxTenShotActualG != null &&
          nextOut.a3MaxTenShotTargetG > 0
        ) {
          nextOut.a3MaxShotErrorPct = Number(
            (
              ((nextOut.a3MaxTenShotActualG - nextOut.a3MaxTenShotTargetG) /
                nextOut.a3MaxTenShotTargetG) *
              100
            ).toFixed(2)
          );
        }
      }
      return { ...prev, outputs: nextOut };
    });
  };

  const updateScanField = (scanKey: "visco0h" | "visco24h", patch: Partial<ViscoQcScan>) => {
    setDraft((prev) => {
      if (!prev || !prev.outputs) return prev;
      const baseScan = prev.outputs[scanKey] || createEmptyViscoQcScan("RH4", scanKey);
      const updated = { ...baseScan, ...patch };
      updated.ratio10to100 = computeRatio10to100(updated);
      return { ...prev, outputs: { ...prev.outputs, [scanKey]: updated } };
    });
  };

  const updateScanPoint = (
    scanKey: "visco0h" | "visco24h",
    rpm: number,
    field: "viscMpas" | "torquePct",
    raw: string
  ) => {
    setDraft((prev) => {
      if (!prev || !prev.outputs) return prev;
      const baseScan = prev.outputs[scanKey] || createEmptyViscoQcScan("RH4", scanKey);
      const val = parseNullableNum(raw);
      const nextPoints = baseScan.points.map((pt) =>
        pt.rpm === rpm ? { ...pt, [field]: val } : pt
      );
      const updated: ViscoQcScan = { ...baseScan, points: nextPoints };
      updated.ratio10to100 = computeRatio10to100(updated);
      return { ...prev, outputs: { ...prev.outputs, [scanKey]: updated } };
    });
  };

  const addCustomCheckpoint = () => {
    const nowIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setDraft((prev) => {
      if (!prev?.outputs) return prev;
      const curList = prev.outputs.customCheckpoints || [];
      const nextCp = {
        id: `cp-${Date.now()}-${curList.length + 1}`,
        stageLabel: `${curList.length === 0 ? "36 h / Mid-Check" : `Check #${curList.length + 1}`}`,
        testedAt: nowIso,
        conditionType: "Undisturbed Top" as const,
        tempC: prev.outputs.stormerRoomTempC ?? 25,
        stormerKu: null,
        measuredPh: null,
        hegmanUnits: null,
        hegmanUm: null,
        syneresisObserved: "None" as const,
        viscoQc: createEmptyViscoQcScan(
          prev.outputs.visco24h?.spindle || "RH4",
          `Check #${curList.length + 1}`
        ),
        notes: "",
      };
      return {
        ...prev,
        outputs: {
          ...prev.outputs,
          customCheckpoints: [...curList, nextCp],
        },
      };
    });
  };

  const updateCustomCheckpoint = (
    cpId: string,
    patch: Partial<NonNullable<ExperimentOutputs["customCheckpoints"]>[number]>
  ) => {
    setDraft((prev) => {
      if (!prev?.outputs) return prev;
      return {
        ...prev,
        outputs: {
          ...prev.outputs,
          customCheckpoints: (prev.outputs.customCheckpoints || []).map((cp) =>
            cp.id === cpId ? { ...cp, ...patch } : cp
          ),
        },
      };
    });
  };

  const updateCustomCheckpointScanPoint = (
    cpId: string,
    rpm: number,
    field: "viscMpas" | "torquePct",
    raw: string
  ) => {
    setDraft((prev) => {
      if (!prev?.outputs) return prev;
      const val = parseNullableNum(raw);
      return {
        ...prev,
        outputs: {
          ...prev.outputs,
          customCheckpoints: (prev.outputs.customCheckpoints || []).map((cp) => {
            if (cp.id !== cpId) return cp;
            const baseScan = cp.viscoQc || createEmptyViscoQcScan("RH4", cp.stageLabel || "Check");
            const nextPoints = baseScan.points.map((pt) =>
              pt.rpm === rpm ? { ...pt, [field]: val } : pt
            );
            const updated: ViscoQcScan = { ...baseScan, points: nextPoints };
            updated.ratio10to100 = computeRatio10to100(updated);
            return { ...cp, viscoQc: updated };
          }),
        },
      };
    });
  };

  const removeCustomCheckpoint = (cpId: string) => {
    setDraft((prev) => {
      if (!prev?.outputs) return prev;
      return {
        ...prev,
        outputs: {
          ...prev.outputs,
          customCheckpoints: (prev.outputs.customCheckpoints || []).filter((cp) => cp.id !== cpId),
        },
      };
    });
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || !files.length || !draft) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const entitySlug = draft.batchCode || `batch-${Date.now()}`;
      const nextAttachments: R2Attachment[] = [...(draft.attachments || [])];

      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folderType", "experiments");
        fd.append("entitySlug", entitySlug);
        fd.append("tag", uploadTag);

        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Upload failed for ${file.name}`);
        nextAttachments.push(data.attachment);
      }

      setDraft((prev) => (prev ? { ...prev, attachments: nextAttachments } : prev));
      setStatusMsg(
        `Uploaded ${files.length} file(s) to R2: kolor-canvas/Machine Colorants/experiments/${entitySlug}/`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const removeAttachment = async (att: R2Attachment) => {
    try {
      await fetch(`/api/upload?key=${encodeURIComponent(att.key)}`, { method: "DELETE" });
    } catch {
      // ignore if missing
    }
    setDraft((prev) =>
      prev
        ? { ...prev, attachments: (prev.attachments || []).filter((a) => a.key !== att.key) }
        : prev
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const url = isCreating ? "/api/experiments" : `/api/experiments/${draft._id}`;
      const method = isCreating ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save experiment");

      await fetchExperiments();
      setSelectedId(data.item?._id || null);
      setModalOpen(false);
      setDraft(null);
      setStatusMsg(
        `Saved batch "${data.item?.batchCode}" to MongoDB + mirrored record.json inside Cloudflare R2 (${data.item?.r2JsonKey})`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const saveOpticalReportToExperiment = async (
    experimentId: string,
    report: OpticalStabilityReport
  ) => {
    if (!experimentId) return;
    const targetExp = experiments.find((e) => e._id === experimentId);
    if (!targetExp) return;
    setSavingOpticalToExp(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updatedOutputs: ExperimentOutputs = {
        ...targetExp.outputs,
        opticalStability: report,
      };
      const res = await fetch(`/api/experiments/${experimentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outputs: updatedOutputs }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save optical report");
      await fetchExperiments();
      setSelectedId(experimentId);
      setStatusMsg(
        `Saved Kc-spectro optical report (Overall: ${report.overallVerdict} · Max ΔE ${report.maxDeltaED65.toFixed(
          2
        )}) into "${targetExp.batchCode}" in MongoDB + Cloudflare R2.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed saving optical report");
    } finally {
      setSavingOpticalToExp(false);
    }
  };

  const handleDelete = async (rec: ExperimentRecord) => {
    if (
      !window.confirm(
        `Delete experiment "${rec.batchCode} — ${rec.title}" from MongoDB AND delete all its R2 files (${rec.r2Prefix})?`
      )
    ) {
      return;
    }
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/experiments/${rec._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      if (selectedId === rec._id) setSelectedId(null);
      setStatusMsg(`Deleted batch ${rec.batchCode} from MongoDB + Cloudflare R2.`);
      await fetchExperiments();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const sgDiff = useMemo(() => {
    if (!draft?.outputs?.measuredSg || !draft?.expandedWeights?.theoreticalSg) return null;
    return Number((draft.outputs.measuredSg - draft.expandedWeights.theoreticalSg).toFixed(3));
  }, [draft]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppNavbar activeSection="experiments" />

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 py-4 space-y-4">
        {/* Full-Width Desktop Header Banner + Integrated KPI Stats */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 text-white rounded-xl px-5 py-4 shadow-sm grid grid-cols-1 lg:grid-cols-12 items-center gap-4">
          <div className="lg:col-span-6 space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              <Database className="w-3.5 h-3.5 shrink-0" />
              Live Lab Experiment Database · MongoDB + Cloudflare R2
            </div>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight">
              Batch Bench Output, Viscosity &amp; Stability Curves
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Captures formula snapshots, active raw material lot specs, SG, pH, Hegman, Stormer KU, 0 h / 24 h
              ViscoQC 300 curves, 50–55 °C oven aging, SANTINT A3-Max shots, Kc-spectro optical ΔE, and R2 media.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="bg-white/10 border border-white/15 rounded-lg px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Batches Logged</div>
              <div className="text-xl font-extrabold text-white mt-0.5 font-mono">{summaryStats.total}</div>
              <div className="text-[10px] text-slate-300 truncate">MongoDB + R2 JSON</div>
            </div>
            <div className="bg-emerald-500/15 border border-emerald-400/35 rounded-lg px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">Passed / Refs</div>
              <div className="text-xl font-extrabold text-emerald-300 mt-0.5 font-mono">{summaryStats.passed}</div>
              <div className="text-[10px] text-emerald-200 truncate">Ready for A3-Max</div>
            </div>
            <div className="bg-amber-500/15 border border-amber-400/35 rounded-lg px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200">In Progress</div>
              <div className="text-xl font-extrabold text-amber-300 mt-0.5 font-mono">{summaryStats.active}</div>
              <div className="text-[10px] text-amber-200 truncate">24h / 72h / Oven</div>
            </div>
            <div className="bg-indigo-500/15 border border-indigo-400/35 rounded-lg px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">R2 Media Files</div>
              <div className="text-xl font-extrabold text-indigo-200 mt-0.5 font-mono">{summaryStats.totalFiles}</div>
              <div className="text-[10px] text-indigo-200 truncate">Machine Colorants/</div>
            </div>
          </div>
        </div>

        {/* Status / Error Alerts */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-300 text-red-900 rounded-xl px-4 py-3 text-xs font-medium flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            <button type="button" onClick={() => setErrorMsg(null)} className="underline cursor-pointer">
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
            <button type="button" onClick={() => setStatusMsg(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden bg-slate-50">
              {(
                [
                  ["ALL", "All Systems"],
                  ["pidifine-extender", "Pidifine + Ext. Base"],
                  ["pidifine-1pct", "Pidifine 1% Paste"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setStudioFilter(val)}
                  className={`px-3 py-1.5 font-semibold cursor-pointer ${studioFilter === val ? "bg-indigo-700 text-white" : "text-slate-700 hover:bg-slate-100"
                    }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <select
              value={verdictFilter}
              onChange={(e) => setVerdictFilter(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-semibold text-slate-700"
            >
              <option value="ALL">All Verdicts</option>
              <option value="In Progress">In Progress</option>
              <option value="Pass">Pass</option>
              <option value="Needs Trim">Needs Trim</option>
              <option value="Fail">Fail</option>
              <option value="Benchmark">Benchmark</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search batch, paste, notes..."
                className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg bg-white w-56"
              />
            </div>
            <button
              type="button"
              onClick={fetchExperiments}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>
        </div>

        {/* Main Split Layout: Color-Grouped Headings & Formulations + Right Detail Inspector */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className={`${activeItem ? "xl:col-span-8" : "xl:col-span-12"} space-y-6`}>
            {/* Quick Family Jump Navigation + Expand/Collapse All */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-slate-100 border border-slate-200 rounded-xl px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold uppercase tracking-wider text-slate-600 mr-1">
                  Headings (Closed by Default):
                </span>
                {[
                  { id: "sec-visco-compare", label: "0. Viscosity Graph & Table Comparator" },
                  { id: "sec-spectro-bridge", label: "0B. Spectro Stability (Kc-spectro)" },
                  { id: "sec-extender-base", label: "1. Extender Base (40% Talc)" },
                  { id: "fam-reds", label: "2. Reds (4)" },
                  { id: "fam-yellows", label: "3. Yellows (4)" },
                  { id: "fam-blue", label: "4. Blue (1)" },
                  { id: "fam-black", label: "5. Black (1)" },
                  { id: "fam-green", label: "6. Green (1)" },
                  { id: "fam-violet", label: "7. Violet (1)" },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => {
                      setOpenSections((prev) => ({ ...prev, [nav.id]: true }));
                      document.getElementById(nav.id)?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 border border-slate-300 hover:border-indigo-400 font-semibold text-slate-800 transition cursor-pointer"
                  >
                    {nav.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={expandAll}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-200 border border-slate-300 font-semibold text-slate-700 cursor-pointer"
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={collapseAll}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer"
                >
                  Collapse All
                </button>
              </div>
            </div>

            {loading ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                Loading experiments &amp; Master Extender Base benchmarks from MongoDB...
              </div>
            ) : (
              <>
                {/* 0. GLOBAL VISCOSITY GRAPH & TABLE COMPARATOR (CLOSED BY DEFAULT) */}
                {(() => {
                  const isCompOpen = Boolean(openSections["sec-visco-compare"]);
                  const filteredForCompare =
                    comparePasteFilter === "ALL"
                      ? experiments
                      : comparePasteFilter === "MASTER-BASE"
                      ? experiments.filter(
                          (e) =>
                            e.targetScope === "master-extender-base" ||
                            e.pasteId === "MASTER-BASE"
                        )
                      : experiments.filter(
                          (e) =>
                            e.pasteId === comparePasteFilter ||
                            e.targetScope === "master-extender-base"
                        );

                  return (
                    <section
                      id="sec-visco-compare"
                      className="bg-white border-2 border-indigo-300 rounded-xl shadow-sm overflow-hidden scroll-mt-20"
                    >
                      <div
                        onClick={() => toggleSection("sec-visco-compare")}
                        className="px-4 py-3 bg-indigo-950 text-white flex flex-wrap items-center justify-between gap-2 cursor-pointer select-none"
                      >
                        <div className="flex items-start gap-2.5">
                          {isCompOpen ? (
                            <ChevronDown className="w-4 h-4 mt-0.5 text-indigo-300 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 mt-0.5 text-indigo-300 shrink-0" />
                          )}
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <BarChart3 className="w-4 h-4 text-emerald-300 shrink-0" />
                              <h2 className="text-sm sm:text-base font-bold">
                                0. Viscosity Graph &amp; Table Comparator (Our Factory vs. Asian Paints / Market Refs)
                              </h2>
                            </div>
                            <p className="text-[11px] text-indigo-200">
                              Click to overlay ViscoQC 300 curves (Linear/Log) &amp; compare side-by-side values across any pigment or Master Base.
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold opacity-90">
                          {isCompOpen ? "Click to collapse ▲" : "Click to expand Graph & Table ▼"}
                        </span>
                      </div>

                      {isCompOpen && (
                        <div className="p-4 space-y-3 bg-slate-50/50">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <label className="flex items-center gap-2">
                              <span className="font-bold text-slate-700">Filter by Pigment / Base:</span>
                              <select
                                value={comparePasteFilter}
                                onChange={(e) => setComparePasteFilter(e.target.value)}
                                className="border border-slate-300 rounded-lg px-2.5 py-1 bg-white font-semibold"
                              >
                                <option value="ALL">All Logged Curves (Factory + Market + Master Base)</option>
                                <option value="MASTER-BASE">Master Extender Base (40% Talc Only)</option>
                                {PIDIFINE_PASTES.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.pidifineCode} ({p.pigmentCode}) + Master Base Comparison
                                  </option>
                                ))}
                              </select>
                            </label>
                            <span className="text-[11px] text-slate-500">
                              Dashed lines = Commercial Market Refs · Solid lines = Your Factory / Master Base runs
                            </span>
                          </div>
                          <ViscosityComparePanel
                            records={filteredForCompare}
                            showExtenderZone={comparePasteFilter === "MASTER-BASE"}
                          />
                        </div>
                      )}
                    </section>
                  );
                })()}

                {/* 0B. SPECTROPHOTOMETER STABILITY ANALYZER (KC-SPECTRO HMAC BRIDGE) */}
                {(() => {
                  const isSpectroOpen = Boolean(openSections["sec-spectro-bridge"]);
                  const selectedTargetExp =
                    experiments.find((e) => e._id === spectroTargetExpId) || null;
                  const activeReport =
                    workbenchOpticalReport ||
                    selectedTargetExp?.outputs?.opticalStability ||
                    null;

                  return (
                    <section
                      id="sec-spectro-bridge"
                      className="bg-white border-2 border-teal-300 rounded-xl shadow-sm overflow-hidden scroll-mt-20"
                    >
                      <div
                        onClick={() => toggleSection("sec-spectro-bridge")}
                        className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 cursor-pointer select-none"
                      >
                        <div className="flex items-start gap-2.5">
                          {isSpectroOpen ? (
                            <ChevronDown className="w-4 h-4 mt-0.5 text-teal-300 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 mt-0.5 text-teal-300 shrink-0" />
                          )}
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <Activity className="w-4 h-4 text-teal-300 shrink-0" />
                              <h2 className="text-sm sm:text-base font-bold">
                                0B. Spectrophotometer Stability Analyzer (Day 0 vs. Day 1 / Aged via Kc-spectro Bridge)
                              </h2>
                            </div>
                            <p className="text-[11px] text-slate-300">
                              Authenticated HTTPS HMAC-SHA256 pipeline to Kc-spectro · Full ΔE2000, K/S Strength %, Reflectance Overlay, Residual Drift &amp; Swatches
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold opacity-90">
                          {isSpectroOpen ? "Click to collapse ▲" : "Click to expand Spectro Analyzer ▼"}
                        </span>
                      </div>

                      {isSpectroOpen && (
                        <div className="p-4 space-y-3 bg-slate-50/50">
                          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-3 text-xs">
                            <label className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-slate-700">Link / View Batch Experiment:</span>
                              <select
                                value={spectroTargetExpId}
                                onChange={(e) => {
                                  setSpectroTargetExpId(e.target.value);
                                  setWorkbenchOpticalReport(null);
                                }}
                                className="border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-semibold max-w-md"
                              >
                                <option value="">Standalone Quick Optical Stability Check</option>
                                {experiments.map((exp) => (
                                  <option key={exp._id} value={exp._id}>
                                    {exp.batchCode} — {exp.title}
                                    {exp.outputs?.opticalStability
                                      ? ` (Saved Optical ΔE ${exp.outputs.opticalStability.maxDeltaED65.toFixed(2)})`
                                      : ""}
                                  </option>
                                ))}
                              </select>
                            </label>
                            {spectroTargetExpId && workbenchOpticalReport && (
                              <button
                                type="button"
                                disabled={savingOpticalToExp}
                                onClick={() =>
                                  saveOpticalReportToExperiment(
                                    spectroTargetExpId,
                                    workbenchOpticalReport
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer disabled:opacity-60"
                              >
                                {savingOpticalToExp && (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                )}
                                Save Optical Report into Experiment
                              </button>
                            )}
                          </div>

                          <SpectroBridgeRunner
                            report={activeReport}
                            viscoOutputs={selectedTargetExp?.outputs || null}
                            onReportGenerated={(rpt) => setWorkbenchOpticalReport(rpt)}
                          />
                        </div>
                      )}
                    </section>
                  );
                })()}

                {/* 1. MASTER EXTENDER BASE (40% TALC) */}
                {(() => {
                  const base40 = EXTENDER_BASE_PRESETS[0];
                  const baseWater = getExtenderBaseWaterPct(base40);
                  const masterRuns = experiments.filter(
                    (e) =>
                      e.targetScope === "master-extender-base" ||
                      e.pasteId === "MASTER-BASE"
                  );
                  const isOpen = Boolean(openSections["sec-extender-base"]);

                  return (
                    <section
                      id="sec-extender-base"
                      className="bg-white border-2 border-teal-300 rounded-xl shadow-sm overflow-hidden scroll-mt-20"
                    >
                      <div
                        onClick={() => toggleSection("sec-extender-base")}
                        className="px-4 py-3 bg-teal-900 text-white flex flex-wrap items-center justify-between gap-2 cursor-pointer select-none"
                      >
                        <div className="flex items-start gap-2.5">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 mt-0.5 text-teal-300 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 mt-0.5 text-teal-300 shrink-0" />
                          )}
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-sm sm:text-base font-bold">
                                1. Master Extender Base (40% Talc 2 µm + 1.6% Bentone WBS — Ready &amp; Bench-Verified)
                              </h2>
                              <span className="px-2 py-0.5 rounded-full bg-teal-800 border border-teal-700 text-[10px] font-mono font-bold">
                                {masterRuns.length} logged runs
                              </span>
                            </div>
                            <p className="text-[11px] text-teal-100">
                              Click to view your 40% Talc bulk extender base formula &amp; ViscoQC 300 scans (83 MCB 7.0 &amp; 84 MCB 7.1).
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openStandaloneCreate("pidifine-extender", "P765", "master-extender-base");
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Log Master Base Trial
                        </button>
                      </div>

                      {isOpen && (
                        <>
                          {/* Reference 40% Extender Formulation & Viscosity Summary Strip */}
                          <div className="px-4 py-2.5 bg-teal-50/70 border-b border-teal-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-slate-800">
                              <strong className="font-sans text-teal-950">Formula (100%):</strong>
                              <span>Talc 2µm <strong>{base40.talc}%</strong></span>
                              <span>WBS <strong>{base40.bentoneWbs}%</strong></span>
                              <span>DELTA-S <strong>{base40.deltaS5225}%</strong></span>
                              <span>25% NaOH <strong>{base40.naoh25}%</strong></span>
                              <span>PEG 400 <strong>{base40.peg400}%</strong></span>
                              <span>PPG 725 <strong>{base40.coHumectant}%</strong></span>
                              <span>Def/Bio <strong>{base40.defoamer}/{base40.biocide}%</strong></span>
                              <span>DM H₂O <strong>{baseWater}%</strong></span>
                            </div>
                            <div className="font-mono text-[10px] font-bold text-emerald-900 bg-white border border-emerald-300 px-2 py-0.5 rounded">
                              Colanyl MS 531 Target: 1,000–2,000 mPa·s (RH4 40–100 rpm) · Theo SG 1.38
                            </div>
                          </div>

                          {masterRuns.length === 0 ? (
                            <div className="px-4 py-4 text-xs text-slate-500">
                              No Master Extender Base trials match current filter.
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full min-w-[980px] text-xs">
                                <thead>
                                  <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 text-left">
                                    <th className="py-2 px-3">Batch Code &amp; Experiment Name</th>
                                    <th className="py-2 px-2">Talc Grade</th>
                                    <th className="py-2 px-2 text-right">SG / pH / Hegman</th>
                                    <th className="py-2 px-2 text-right">ViscoQC 300 (10 → 30 → 50 → 100 rpm)</th>
                                    <th className="py-2 px-2 text-center">Verdict</th>
                                    <th className="py-2 px-2 text-center">Files / JSON</th>
                                    <th className="py-2 px-3 text-right">Actions</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {masterRuns.map((rec) => {
                                    const v24 = rec.outputs?.visco24h;
                                    const p10 = v24?.points?.find((p) => p.rpm === 10)?.viscMpas;
                                    const p30 = v24?.points?.find((p) => p.rpm === 30)?.viscMpas;
                                    const p50 = v24?.points?.find((p) => p.rpm === 50)?.viscMpas;
                                    const p100 = v24?.points?.find((p) => p.rpm === 100)?.viscMpas;
                                    const isSelected = selectedId === rec._id;

                                    return (
                                      <tr
                                        key={rec._id || rec.batchCode}
                                        onClick={() => setSelectedId(rec._id || null)}
                                        className={`cursor-pointer transition ${
                                          isSelected ? "bg-indigo-50/90" : "hover:bg-slate-50"
                                        }`}
                                      >
                                        <td className="py-2 px-3">
                                          <div className="font-mono font-bold text-indigo-950">{rec.batchCode}</div>
                                          <div className="text-[11px] font-medium text-slate-800">{rec.title}</div>
                                          <div className="text-[10px] text-slate-500">
                                            {rec.experimentDate} · {rec.batchSizeG} g · {rec.operatorName || "Lab"}
                                          </div>
                                        </td>
                                        <td className="py-2 px-2 font-mono text-[11px] font-semibold">
                                          {rec.talcGrade === "2um" ? "2 µm Talc" : "5 µm (2050 N)"}
                                        </td>
                                        <td className="py-2 px-2 text-right font-mono">
                                          <div>
                                            SG {rec.outputs?.measuredSg ?? "—"} · pH {rec.outputs?.measuredPh ?? "—"}
                                          </div>
                                          <div className="text-[10px] text-slate-600">
                                            Hegman {rec.outputs?.hegmanUnits ?? "—"} ({rec.outputs?.hegmanUm ?? "—"} µm)
                                          </div>
                                        </td>
                                        <td className="py-2 px-2 text-right font-mono">
                                          <div className="font-bold text-emerald-900">
                                            {p10 ?? "—"} → {p30 ?? "—"} → {p50 ?? "—"} → {p100 ?? "—"}
                                          </div>
                                          <div className="text-[10px] text-slate-600">
                                            {v24?.spindle || "RH4"} @ {v24?.tempC ?? 30}°C · Ratio{" "}
                                            {v24?.ratio10to100 ? `${v24.ratio10to100}:1` : "—"}
                                          </div>
                                        </td>
                                        <td className="py-2 px-2 text-center">
                                          <span
                                            className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                                              VERDICT_COLORS[rec.verdict || "In Progress"]
                                            }`}
                                          >
                                            {rec.verdict}
                                          </span>
                                        </td>
                                        <td className="py-2 px-2 text-center" onClick={(e) => e.stopPropagation()}>
                                          <div className="inline-flex items-center gap-1.5 font-mono text-[10px]">
                                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                                              {rec.attachments?.length || 0} files
                                            </span>
                                            {rec.r2JsonKey && (
                                              <a
                                                href={`/api/r2-file?key=${encodeURIComponent(rec.r2JsonKey)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-teal-700 hover:underline inline-flex items-center gap-0.5"
                                              >
                                                <FileJson className="w-3 h-3" /> JSON
                                              </a>
                                            )}
                                          </div>
                                        </td>
                                        <td className="py-2 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                                          <div className="inline-flex items-center gap-1">
                                            <button
                                              type="button"
                                              onClick={() => openEditModal(rec)}
                                              title="Edit Outputs & Upload Photos"
                                              className="p-1.5 rounded bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-900 cursor-pointer"
                                            >
                                              <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleDelete(rec)}
                                              title="Delete Experiment"
                                              className="p-1.5 rounded bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-800 cursor-pointer"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </>
                      )}
                    </section>
                  );
                })()}

                {/* 2..7 COLLAPSIBLE COLOR FAMILIES (CLOSED BY DEFAULT · ONLY ACTUAL EXPORTED/LOGGED TRIALS SHOWN) */}
                {EXPERIMENT_COLOR_FAMILIES.map((family) => {
                  const familyRunsCount = experiments.filter(
                    (e) =>
                      e.targetScope !== "master-extender-base" &&
                      family.pasteIds.includes(e.pasteId as never)
                  ).length;
                  const isFamilyOpen = Boolean(openSections[family.id]);

                  return (
                    <section
                      key={family.id}
                      id={family.id}
                      className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden scroll-mt-20"
                    >
                      {/* Collapsible Family Group Banner */}
                      <div
                        onClick={() => toggleSection(family.id)}
                        className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 cursor-pointer select-none ${family.headerCls}`}
                      >
                        <div className="flex items-start gap-2.5">
                          {isFamilyOpen ? (
                            <ChevronDown className="w-4 h-4 mt-0.5 opacity-80 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 mt-0.5 opacity-80 shrink-0" />
                          )}
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-sm sm:text-base font-bold">{family.title}</h2>
                              <span
                                className={`px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${family.badgeCls}`}
                              >
                                {family.pasteIds.length}{" "}
                                {family.pasteIds.length === 1 ? "pigment" : "pigments"} ·{" "}
                                {familyRunsCount} logged {familyRunsCount === 1 ? "trial" : "trials"}
                              </span>
                            </div>
                            <p className="text-[11px] opacity-90">{family.subtitle}</p>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold opacity-85">
                          {isFamilyOpen ? "Click to collapse ▲" : "Click to expand ▼"}
                        </span>
                      </div>

                      {/* Individual Pigment Headings (Also Collapsible & Closed by Default) */}
                      {isFamilyOpen && (
                        <div className="divide-y divide-slate-200">
                          {family.pasteIds.map((pid) => {
                            const spec = PIDIFINE_PASTES.find((p) => p.id === pid);
                            if (!spec) return null;
                            const isPasteOpen = Boolean(openPastes[pid]);

                            const allForPaste = experiments.filter(
                              (e) =>
                                e.targetScope !== "master-extender-base" &&
                                (e.pasteId === pid || e.pasteCode === spec.pidifineCode)
                            );
                            const marketBenchmarks = allForPaste.filter(
                              (e) => e.targetScope === "commercial-benchmark"
                            );
                            const pasteTrials = allForPaste.filter(
                              (e) => e.targetScope !== "commercial-benchmark"
                            );

                            const latestMarket = marketBenchmarks[0];
                            const latestOurs = pasteTrials[0];
                            const m24 = latestMarket?.outputs?.visco24h;
                            const o24 = latestOurs?.outputs?.visco24h;

                            return (
                              <div key={pid} className="bg-white">
                                {/* Collapsible Individual Pigment Heading */}
                                <div
                                  onClick={() => togglePaste(pid)}
                                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 cursor-pointer select-none"
                                >
                                  <div className="flex items-center gap-2.5">
                                    {isPasteOpen ? (
                                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                                    )}
                                    <span
                                      className="w-4 h-4 rounded border border-black/15 shrink-0"
                                      style={{ backgroundColor: spec.swatchHex }}
                                    />
                                    <div>
                                      <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-sm font-bold text-slate-900">
                                          {spec.pidifineCode} · {spec.pigmentCode} — {spec.name}
                                        </h3>
                                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                                          {spec.category}
                                        </span>
                                        {marketBenchmarks.length > 0 && (
                                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-[10px] font-mono font-bold">
                                            {marketBenchmarks.length} Market Ref
                                          </span>
                                        )}
                                        <span
                                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                            pasteTrials.length > 0
                                              ? "bg-indigo-100 text-indigo-900"
                                              : "bg-slate-100 text-slate-600"
                                          }`}
                                        >
                                          {pasteTrials.length} {pasteTrials.length === 1 ? "Our Trial" : "Our Trials"}
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-slate-500">
                                        {spec.brochurePigmentRange} pigment · {spec.pdfSolidsRange} solids · {spec.densityRange}
                                      </p>
                                    </div>
                                  </div>

                                  <div
                                    className="flex flex-wrap items-center gap-2 text-xs"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenPastes((prev) => ({ ...prev, [pid]: true }));
                                        openStandaloneCreate(
                                          "pidifine-extender",
                                          pid,
                                          "commercial-benchmark"
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-bold text-[11px] cursor-pointer"
                                    >
                                      <Plus className="w-3 h-3" /> Add Market Ref (AP)
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenPastes((prev) => ({ ...prev, [pid]: true }));
                                        openStandaloneCreate(
                                          "pidifine-extender",
                                          pid,
                                          "finished-colorant"
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-[11px] cursor-pointer shadow-xs"
                                    >
                                      <Plus className="w-3.5 h-3.5" /> Log Our Lab Trial
                                    </button>
                                  </div>
                                </div>

                                {/* Dropdown Content: Market Benchmarks + Side-by-Side Diff + Graph/Table + Exported Lab Trials */}
                                {isPasteOpen && (
                                  <div className="px-4 pb-4 pt-1 space-y-3">
                                    {/* Per-Pigment Interactive Viscosity Graph & Table when ViscoQC data exists */}
                                    {allForPaste.some(
                                      (r) =>
                                        r.outputs?.visco24h?.points?.some((p) => p.viscMpas != null) ||
                                        r.outputs?.visco0h?.points?.some((p) => p.viscMpas != null)
                                    ) && (
                                      <ViscosityComparePanel
                                        compact
                                        records={allForPaste}
                                        title={`${spec.pidifineCode} (${spec.pigmentCode}) — ViscoQC 300 Graph & Table Comparison`}
                                      />
                                    )}

                                    {/* Side-by-Side Live Comparison Strip when both Commercial Ref & Lab Trial exist */}
                                    {latestMarket && latestOurs && m24 && o24 && (
                                      <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-bold text-indigo-950">
                                          Live Comparison ({latestOurs.batchCode} vs. {latestMarket.commercialBrand || "Market"}{" "}
                                          {latestMarket.commercialProductName || latestMarket.batchCode}):
                                        </span>
                                        <div className="flex flex-wrap gap-3 font-mono text-[11px]">
                                          {[10, 30, 100].map((rpm) => {
                                            const ov = o24.points?.find((p) => p.rpm === rpm)?.viscMpas;
                                            const mv = m24.points?.find((p) => p.rpm === rpm)?.viscMpas;
                                            const pct =
                                              ov != null && mv != null && mv > 0
                                                ? (((ov - mv) / mv) * 100).toFixed(1)
                                                : null;
                                            return (
                                              <span key={rpm}>
                                                <strong>{rpm} rpm:</strong> {ov ?? "—"} vs {mv ?? "—"} mPa·s
                                                {pct != null && (
                                                  <span className="text-indigo-800 font-bold">
                                                    {" "}
                                                    ({Number(pct) >= 0 ? "+" : ""}
                                                    {pct}%)
                                                  </span>
                                                )}
                                              </span>
                                            );
                                          })}
                                          <span>
                                            <strong>Ratio:</strong> {o24.ratio10to100 ?? "—"} vs{" "}
                                            {m24.ratio10to100 ?? "—"}:1
                                          </span>
                                        </div>
                                      </div>
                                    )}

                                    {/* Block A: Commercial Market Benchmarks */}
                                    {marketBenchmarks.length > 0 && (
                                      <div className="border border-amber-300 rounded-lg overflow-hidden">
                                        <div className="px-3 py-1.5 bg-amber-100/80 border-b border-amber-200 flex items-center justify-between text-[11px] font-bold text-amber-950">
                                          <span>
                                            Commercial Market Reference Scans (Asian Paints / Competitor — {marketBenchmarks.length})
                                          </span>
                                          <span className="font-mono text-[10px]">
                                            Compare our ViscoQC 300 curve against these targets
                                          </span>
                                        </div>
                                        <div className="overflow-x-auto">
                                          <table className="w-full min-w-[880px] text-xs">
                                            <thead>
                                              <tr className="bg-amber-50/50 text-slate-700 border-b border-amber-200 text-left">
                                                <th className="py-1.5 px-3">Brand &amp; Market Sample</th>
                                                <th className="py-1.5 px-2 text-right">SG / pH / KU</th>
                                                <th className="py-1.5 px-2 text-right">ViscoQC (10 → 20 → 30 → 50 → 100 rpm)</th>
                                                <th className="py-1.5 px-2 text-center">Files / JSON</th>
                                                <th className="py-1.5 px-3 text-right">Actions</th>
                                              </tr>
                                            </thead>
                                            <tbody className="divide-y divide-amber-100">
                                              {marketBenchmarks.map((rec) => {
                                                const v24 = rec.outputs?.visco24h;
                                                const p10 = v24?.points?.find((p) => p.rpm === 10)?.viscMpas;
                                                const p20 = v24?.points?.find((p) => p.rpm === 20)?.viscMpas;
                                                const p30 = v24?.points?.find((p) => p.rpm === 30)?.viscMpas;
                                                const p50 = v24?.points?.find((p) => p.rpm === 50)?.viscMpas;
                                                const p100 = v24?.points?.find((p) => p.rpm === 100)?.viscMpas;
                                                const isSelected = selectedId === rec._id;

                                                return (
                                                  <tr
                                                    key={rec._id || rec.batchCode}
                                                    onClick={() => setSelectedId(rec._id || null)}
                                                    className={`cursor-pointer transition ${
                                                      isSelected ? "bg-amber-100/70" : "hover:bg-amber-50/50"
                                                    }`}
                                                  >
                                                    <td className="py-2 px-3">
                                                      <div className="flex items-center gap-1.5">
                                                        <span className="px-1.5 py-0.5 rounded bg-amber-200 text-amber-950 font-bold text-[10px]">
                                                          {rec.commercialBrand || "Commercial"}
                                                        </span>
                                                        <span className="font-mono font-bold text-slate-900">
                                                          {rec.commercialProductName || rec.batchCode}
                                                        </span>
                                                      </div>
                                                      <div className="text-[11px] text-slate-700">{rec.title}</div>
                                                      <div className="text-[10px] text-slate-500">
                                                        {rec.batchCode} · {rec.experimentDate}
                                                      </div>
                                                    </td>
                                                    <td className="py-2 px-2 text-right font-mono">
                                                      <div>
                                                        SG {rec.outputs?.measuredSg ?? "—"} · KU{" "}
                                                        {rec.outputs?.stormerRoomKu ?? "—"}
                                                      </div>
                                                      <div className="text-[10px] text-slate-600">
                                                        pH {rec.outputs?.measuredPh ?? "—"} · Cold{" "}
                                                        {rec.outputs?.stormerColdKu ?? "—"} KU
                                                      </div>
                                                    </td>
                                                    <td className="py-2 px-2 text-right font-mono">
                                                      <div className="font-bold text-indigo-950">
                                                        {p10 ?? "—"} → {p20 ?? "—"} → {p30 ?? "—"} → {p50 ?? "—"} →{" "}
                                                        {p100 ?? "—"}
                                                      </div>
                                                      <div className="text-[10px] text-slate-600">
                                                        {v24?.spindle || "RH4"} @ {v24?.tempC ?? "—"}°C · Ratio{" "}
                                                        {v24?.ratio10to100 ? `${v24.ratio10to100}:1` : "—"}
                                                      </div>
                                                    </td>
                                                    <td
                                                      className="py-2 px-2 text-center"
                                                      onClick={(e) => e.stopPropagation()}
                                                    >
                                                      <div className="inline-flex items-center gap-1.5 font-mono text-[10px]">
                                                        <span>{rec.attachments?.length || 0} files</span>
                                                        {rec.r2JsonKey && (
                                                          <a
                                                            href={`/api/r2-file?key=${encodeURIComponent(
                                                              rec.r2JsonKey
                                                            )}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-teal-700 hover:underline inline-flex items-center gap-0.5"
                                                          >
                                                            <FileJson className="w-3 h-3" /> JSON
                                                          </a>
                                                        )}
                                                      </div>
                                                    </td>
                                                    <td
                                                      className="py-2 px-3 text-right"
                                                      onClick={(e) => e.stopPropagation()}
                                                    >
                                                      <div className="inline-flex items-center gap-1">
                                                        <button
                                                          type="button"
                                                          onClick={() => openEditModal(rec)}
                                                          title="Edit Market Ref & Upload ViscoQC Image"
                                                          className="p-1.5 rounded bg-slate-100 hover:bg-amber-200 text-slate-700 cursor-pointer"
                                                        >
                                                          <Pencil className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                          type="button"
                                                          onClick={() => handleDelete(rec)}
                                                          title="Delete Market Ref"
                                                          className="p-1.5 rounded bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-800 cursor-pointer"
                                                        >
                                                          <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                      </div>
                                                    </td>
                                                  </tr>
                                                );
                                              })}
                                            </tbody>
                                          </table>
                                        </div>
                                      </div>
                                    )}

                                    {/* Block B: Our Factory / Lab Trials */}
                                    {pasteTrials.length === 0 ? (
                                      <div className="px-3 py-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 text-xs text-slate-600">
                                        No in-house factory/lab trials recorded yet for <strong>{spec.pidifineCode}</strong>. Formulate
                                        your adjusted recipe on <strong>Pidifine + Ext. Base</strong> (or{" "}
                                        <strong>Pidifine 1% Paste</strong>) and click{" "}
                                        <strong>Send Recipe to Lab DB ↗</strong> — your exact used formulation and all
                                        bench outputs will appear here alongside any Market Reference.
                                      </div>
                                    ) : (
                                      <div className="overflow-x-auto border border-slate-200 rounded-lg">
                                        <table className="w-full min-w-[980px] text-xs">
                                          <thead>
                                            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                                              <th className="py-1.5 px-3">Batch Code &amp; Experiment Name</th>
                                              <th className="py-1.5 px-2">Exact Formulation Used (wt%)</th>
                                              <th className="py-1.5 px-2 text-right">SG / pH / Hegman</th>
                                              <th className="py-1.5 px-2 text-right">Stormer KU</th>
                                              <th className="py-1.5 px-2 text-right">24 h ViscoQC (10→100)</th>
                                              <th className="py-1.5 px-2 text-center">Verdict</th>
                                              <th className="py-1.5 px-2 text-center">Files / JSON</th>
                                              <th className="py-1.5 px-3 text-right">Actions</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-slate-100">
                                            {pasteTrials.map((rec) => {
                                              const v24 = rec.outputs?.visco24h;
                                              const p10 = v24?.points?.find((p) => p.rpm === 10)?.viscMpas;
                                              const p100 = v24?.points?.find((p) => p.rpm === 100)?.viscMpas;
                                              const isSelected = selectedId === rec._id;
                                              const ew = rec.expandedWeights;

                                              return (
                                                <tr
                                                  key={rec._id || rec.batchCode}
                                                  onClick={() => setSelectedId(rec._id || null)}
                                                  className={`cursor-pointer transition ${
                                                    isSelected ? "bg-indigo-50/90" : "hover:bg-slate-50"
                                                  }`}
                                                >
                                                  <td className="py-2 px-3 align-top">
                                                    <div className="font-mono font-bold text-indigo-950">
                                                      {rec.batchCode}
                                                    </div>
                                                    <div className="text-[11px] font-medium text-slate-800">
                                                      {rec.title}
                                                    </div>
                                                    <div className="text-[10px] text-slate-500">
                                                      {rec.experimentDate} · {rec.batchSizeG} g ·{" "}
                                                      {rec.operatorName || "Lab"}
                                                    </div>
                                                  </td>
                                                  <td className="py-2 px-2 font-mono text-[10px] text-slate-700 align-top max-w-[260px]">
                                                    <div>
                                                      <strong>Paste {rec.blend?.pasteWt}%</strong> + Base{" "}
                                                      <strong>{rec.blend?.extenderBaseWt}%</strong> ({rec.extenderBase?.talc ?? 0}% Talc · {rec.talcGrade})
                                                    </div>
                                                    {ew && (
                                                      <div className="text-slate-600 mt-0.5">
                                                        Talc {ew.talc}% · WBS {ew.bentoneWbs}% · DS {ew.deltaS5225}% · PEG {ew.peg400}% · {rec.coHumectantType} {ew.coHumectant}% · H₂O {ew.freeWaterAddedPct}%
                                                      </div>
                                                    )}
                                                  </td>
                                                  <td className="py-2 px-2 text-right font-mono align-top">
                                                    <div>
                                                      SG {rec.outputs?.measuredSg ?? "—"} · pH{" "}
                                                      {rec.outputs?.measuredPh ?? "—"}
                                                    </div>
                                                    <div className="text-[10px] text-slate-600">
                                                      Hegman {rec.outputs?.hegmanUnits ?? "—"} (
                                                      {rec.outputs?.hegmanUm ?? "—"} µm)
                                                    </div>
                                                  </td>
                                                  <td className="py-2 px-2 text-right font-mono align-top">
                                                    <div className="font-semibold">
                                                      {rec.outputs?.stormerRoomKu ?? "—"} KU
                                                    </div>
                                                    <div className="text-[10px] text-slate-500">
                                                      Cold {rec.outputs?.stormerColdKu ?? "—"} KU
                                                    </div>
                                                  </td>
                                                  <td className="py-2 px-2 text-right font-mono align-top">
                                                    <div className="font-semibold text-indigo-900">
                                                      {p10 ?? "—"} → {p100 ?? "—"}
                                                    </div>
                                                    <div className="text-[10px] text-slate-500">
                                                      {v24?.spindle || "—"} · Ratio{" "}
                                                      {v24?.ratio10to100 ? `${v24.ratio10to100}:1` : "—"}
                                                    </div>
                                                  </td>
                                                  <td className="py-2 px-2 text-center align-top">
                                                    <span
                                                      className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                                                        VERDICT_COLORS[rec.verdict || "In Progress"]
                                                      }`}
                                                    >
                                                      {rec.verdict}
                                                    </span>
                                                  </td>
                                                  <td
                                                    className="py-2 px-2 text-center align-top"
                                                    onClick={(e) => e.stopPropagation()}
                                                  >
                                                    <div className="inline-flex items-center gap-1.5 font-mono text-[10px]">
                                                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                                                        {rec.attachments?.length || 0} files
                                                      </span>
                                                      {rec.r2JsonKey && (
                                                        <a
                                                          href={`/api/r2-file?key=${encodeURIComponent(
                                                            rec.r2JsonKey
                                                          )}`}
                                                          target="_blank"
                                                          rel="noopener noreferrer"
                                                          className="text-teal-700 hover:underline inline-flex items-center gap-0.5"
                                                        >
                                                          <FileJson className="w-3 h-3" /> JSON
                                                        </a>
                                                      )}
                                                    </div>
                                                  </td>
                                                  <td
                                                    className="py-2 px-3 text-right align-top"
                                                    onClick={(e) => e.stopPropagation()}
                                                  >
                                                    <div className="inline-flex items-center gap-1">
                                                      <button
                                                        type="button"
                                                        onClick={() => handleOpenInCalculator(rec)}
                                                        title="Open This Recipe in Calculator"
                                                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-teal-50 hover:bg-teal-100 border border-teal-300 text-teal-900 font-semibold cursor-pointer text-[10px]"
                                                      >
                                                        <RotateCcw className="w-3 h-3" /> Calc ↗
                                                      </button>
                                                      <button
                                                        type="button"
                                                        onClick={() => openEditModal(rec)}
                                                        title="Edit Outputs & Upload Photos"
                                                        className="p-1.5 rounded bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-900 cursor-pointer"
                                                      >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                      </button>
                                                      <button
                                                        type="button"
                                                        onClick={() => handleDelete(rec)}
                                                        title="Delete Experiment"
                                                        className="p-1.5 rounded bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-800 cursor-pointer"
                                                      >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                      </button>
                                                    </div>
                                                  </td>
                                                </tr>
                                              );
                                            })}
                                          </tbody>
                                        </table>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  );
                })}
              </>
            )}
          </div>

          {/* Right Detailed Inspector */}
          {activeItem && (
            <div className="xl:col-span-4 bg-white border-2 border-indigo-200 rounded-xl shadow-sm p-4 space-y-4 text-xs self-start sticky top-4">
              <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 font-mono">
                    {activeItem.batchCode} · {activeItem.experimentDate}
                  </div>
                  <h2 className="text-base font-bold text-slate-900">{activeItem.title}</h2>
                  <p className="text-[11px] text-slate-500">
                    {activeItem.pasteCode} ({activeItem.pigmentCode}) · Base: {activeItem.extenderBase?.name}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(activeItem)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-semibold cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit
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

              {activeItem.targetScope === "commercial-benchmark" ? (
                <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-2.5 space-y-1">
                  <div className="font-bold text-amber-950 text-[11px] uppercase">Commercial Market Reference</div>
                  <div>
                    <strong>Brand:</strong> {activeItem.commercialBrand || "—"} · <strong>Sample:</strong>{" "}
                    {activeItem.commercialProductName || activeItem.batchCode}
                  </div>
                </div>
              ) : (
                <div className="bg-teal-50/50 border border-teal-200 rounded-lg p-2.5 space-y-1">
                  <div className="font-bold text-teal-950 text-[11px] uppercase">Exported Formulation Used (100%)</div>
                  <div className="font-mono text-[10px] text-slate-800">
                    Paste <strong>{activeItem.blend?.pasteWt}%</strong> + Base{" "}
                    <strong>{activeItem.blend?.extenderBaseWt}%</strong> ({activeItem.extenderBase?.talc ?? 0}% Talc · {activeItem.talcGrade})
                  </div>
                  {activeItem.expandedWeights && (
                    <div className="font-mono text-[10px] text-slate-600">
                      Talc {activeItem.expandedWeights.talc}% · WBS {activeItem.expandedWeights.bentoneWbs}% · DELTA-S{" "}
                      {activeItem.expandedWeights.deltaS5225}% · NaOH {activeItem.expandedWeights.naoh25}% · PEG{" "}
                      {activeItem.expandedWeights.peg400}% · {activeItem.coHumectantType}{" "}
                      {activeItem.expandedWeights.coHumectant}% · Free H₂O{" "}
                      {activeItem.expandedWeights.freeWaterAddedPct}%
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-1">
                  <div className="font-bold text-slate-800 text-[11px] uppercase">Physical &amp; KU</div>
                  <div><strong>SG:</strong> {activeItem.outputs?.measuredSg ?? "—"} (theo {activeItem.expandedWeights?.theoreticalSg ?? "—"})</div>
                  <div><strong>pH:</strong> {activeItem.outputs?.measuredPh ?? "—"}</div>
                  <div><strong>Hegman:</strong> {activeItem.outputs?.hegmanUnits ?? "—"} H ({activeItem.outputs?.hegmanUm ?? "—"} µm)</div>
                  <div><strong>Stormer:</strong> Rm {activeItem.outputs?.stormerRoomKu ?? "—"} / Cold {activeItem.outputs?.stormerColdKu ?? "—"} KU</div>
                </div>
                <div className="bg-amber-50/50 border border-amber-200 rounded-lg p-2.5 space-y-1">
                  <div className="font-bold text-amber-950 text-[11px] uppercase">Aging &amp; Dispenser</div>
                  <div><strong>Top Surface:</strong> {activeItem.outputs?.syneresisObserved || "None"}</div>
                  <div><strong>Spatula Floor:</strong> {activeItem.outputs?.ovenSpatulaBottomProbe || "—"}</div>
                  <div><strong>Paint Drop:</strong> {activeItem.outputs?.basePaintKuDrop ?? "—"} KU</div>
                  <div><strong>A3-Max Shot:</strong> {activeItem.outputs?.a3MaxShotErrorPct != null ? `${activeItem.outputs.a3MaxShotErrorPct}%` : "—"}</div>
                </div>
              </div>

              {/* 24h ViscoQC summary */}
              {activeItem.outputs?.visco24h && (
                <div className="border border-indigo-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-1.5 bg-indigo-50 border-b border-indigo-200 flex items-center justify-between text-[11px] font-bold text-indigo-950">
                    <span>24 h ViscoQC ({activeItem.outputs.visco24h.spindle} · {activeItem.outputs.visco24h.tempC ?? 25} °C)</span>
                    <span className="font-mono">Ratio: {activeItem.outputs.visco24h.ratio10to100 ?? "—"}:1</span>
                  </div>
                  <div className="p-2 grid grid-cols-5 gap-1 text-center font-mono text-[10px]">
                    {normalizeViscoQcScan(activeItem.outputs.visco24h).points.map((pt) => (
                      <div key={pt.rpm} className="bg-slate-50 border border-slate-200 rounded p-1">
                        <div className="text-slate-500">{pt.rpm}</div>
                        <div className="font-bold text-slate-900">{pt.viscMpas ?? "—"}</div>
                        <div className="text-indigo-700">{pt.torquePct != null ? `${pt.torquePct}%` : "—"}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Single-Batch Multi-Day Gradient Viscosity Curve */}
              {(activeItem.outputs?.visco24h?.points?.some((p) => p.viscMpas != null) ||
                activeItem.outputs?.visco0h?.points?.some((p) => p.viscMpas != null) ||
                activeItem.outputs?.customCheckpoints?.some((cp) =>
                  cp.viscoQc?.points?.some((p) => p.viscMpas != null)
                )) && (
                <ViscosityComparePanel
                  records={[activeItem]}
                  singleBatchMode
                  compact
                  title={`${activeItem.batchCode} — Viscosity Curves (Multi-Day Gradient)`}
                  showExtenderZone={activeItem.targetScope === "master-extender-base"}
                />
              )}

              {/* Saved Additional Timepoint Checks (36 h, In-Between, Future Shelf) */}
              {(activeItem.outputs?.customCheckpoints || []).length > 0 && (
                <div className="border border-amber-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-1.5 bg-amber-50 border-b border-amber-200 flex items-center justify-between text-[11px] font-bold text-amber-950">
                    <span>Flexible QC Timepoints ({activeItem.outputs!.customCheckpoints!.length})</span>
                    <span className="font-mono text-[10px]">Custom Dates &amp; °C</span>
                  </div>
                  <div className="divide-y divide-amber-100 bg-white">
                    {activeItem.outputs!.customCheckpoints!.map((cp) => {
                      const p10 = cp.viscoQc?.points?.find((p) => p.rpm === 10)?.viscMpas;
                      const p100 = cp.viscoQc?.points?.find((p) => p.rpm === 100)?.viscMpas;
                      return (
                        <div key={cp.id} className="p-2 text-[10px] space-y-1">
                          <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                            <span>
                              {cp.stageLabel} ({cp.conditionType})
                            </span>
                            <span className="font-mono text-indigo-800">
                              {cp.tempC != null ? `${cp.tempC} °C` : "— °C"}
                              {cp.stormerKu != null ? ` · ${cp.stormerKu} KU` : ""}
                            </span>
                          </div>
                          <div className="font-mono text-slate-700 flex flex-wrap gap-2">
                            {p10 != null && <span>10 rpm: {p10} mPa·s</span>}
                            {p100 != null && <span>100 rpm: {p100} mPa·s</span>}
                            {cp.measuredPh != null && <span>pH: {cp.measuredPh}</span>}
                            {cp.hegmanUnits != null && (
                              <span>
                                Hegman: {cp.hegmanUnits} ({cp.hegmanUm ?? "—"} µm)
                              </span>
                            )}
                            {cp.syneresisObserved !== "None" && (
                              <span className="text-rose-700 font-bold">{cp.syneresisObserved}</span>
                            )}
                          </div>
                          {cp.notes && <div className="text-slate-600">{cp.notes}</div>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeItem.observations && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-[11px] text-slate-800">
                  <strong>Observations:</strong> {activeItem.observations}
                </div>
              )}

              {/* Live Viscosity Guardrails Summary Card */}
              {activeItem.outputs && (() => {
                const activeScan = activeItem.outputs.visco24h?.points?.some((p) => p.viscMpas != null)
                  ? activeItem.outputs.visco24h
                  : activeItem.outputs.visco0h;
                const vEval = evaluateViscosity({
                  mode: resolveViscosityProfileMode(activeItem),
                  spindle: activeScan?.spindle || "RH4",
                  tempC: activeScan?.tempC ?? activeItem.outputs.stormerRoomTempC ?? 25,
                  points: activeScan?.points || [],
                  visco0h10Rpm: activeItem.outputs.visco24h?.points?.some((p) => p.viscMpas != null)
                    ? (activeItem.outputs.visco0h?.points?.find((p) => p.rpm === 10)?.viscMpas ?? null)
                    : null,
                  roomKu: activeItem.outputs.stormerRoomKu,
                  coldKu: activeItem.outputs.stormerColdKu,
                  hotKu: activeItem.outputs.stormerHotKu,
                  agedTop10Rpm:
                    activeItem.outputs.ovenTop10Rpm ??
                    activeItem.outputs.idle72hTop10Rpm ??
                    activeItem.outputs.idle48hTop10Rpm,
                  agedBottom10Rpm: activeItem.outputs.ovenBottom30Decant10Rpm,
                  recovery10Rpm: activeItem.outputs.ovenRecovery30sStir10Rpm,
                  ovenWeightLossG: activeItem.outputs.ovenWeightLossG,
                  basePaintKuDrop: activeItem.outputs.basePaintKuDrop,
                  openCup24hShiftPct: activeItem.outputs.openCup24hShiftPct,
                  a3MaxShotErrorPct: activeItem.outputs.a3MaxShotErrorPct,
                  batchSizeG: activeItem.batchSizeG || 100,
                  preGelConcPct: activeItem.preGelConcPct || 8,
                });
                return (
                  <div className="border border-indigo-200 rounded-lg overflow-hidden bg-indigo-50/30">
                    <div className="px-3 py-1.5 bg-slate-900 text-white flex items-center justify-between text-[11px] font-bold">
                      <span>Live Viscosity Guardrails</span>
                      <span className="font-mono">
                        {vEval.passCount} PASS
                        {vEval.warnCount > 0 ? ` · ${vEval.warnCount} WARN` : ""}
                        {vEval.failCount > 0 ? ` · ${vEval.failCount} FAIL` : ""}
                      </span>
                    </div>
                    <div className="p-2.5 space-y-1.5 text-[10px]">
                      <div className="flex flex-wrap gap-2 font-mono">
                        <span>Ratio: <strong>{vEval.shearRatio10to100 ?? "—"}:1</strong></span>
                        <span>Power-Law n: <strong>{vEval.powerLawN ?? "—"}</strong></span>
                        <span>Est 300 rpm: <strong>{vEval.projected300Rpm ?? "—"}</strong></span>
                      </div>
                      <div className="text-slate-700 font-medium">{vEval.trimPlan.headline}</div>
                      <button
                        type="button"
                        onClick={() => setViscoGuardrailsViewerOpen(true)}
                        className="w-full py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-bold cursor-pointer"
                      >
                        View All Viscosity Checkpoints &amp; Trim Plan ↗
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Saved Optical Stability Card */}
              <div className="border border-teal-200 rounded-lg overflow-hidden bg-teal-50/30">
                <div className="px-3 py-1.5 bg-teal-900 text-white flex items-center justify-between text-[11px] font-bold">
                  <span>Kc-spectro Optical Stability</span>
                  {activeItem.outputs?.opticalStability && (
                    <span className="font-mono">
                      Max ΔE {activeItem.outputs.opticalStability.maxDeltaED65.toFixed(2)} ({activeItem.outputs.opticalStability.overallVerdict})
                    </span>
                  )}
                </div>
                {activeItem.outputs?.opticalStability ? (
                  <div className="p-2.5 space-y-2 text-[11px]">
                    <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                      <div className="bg-white border border-slate-200 rounded p-1.5">
                        <span className="text-slate-500">Top vs Bottom ΔE: </span>
                        <strong>{activeItem.outputs.opticalStability.topVsBottomDeltaE?.toFixed(2) ?? "—"}</strong>
                      </div>
                      <div className="bg-white border border-slate-200 rounded p-1.5">
                        <span className="text-slate-500">Rub-Out ΔE: </span>
                        <strong>{activeItem.outputs.opticalStability.rubOutDeltaE?.toFixed(2) ?? "—"}</strong>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {activeItem.outputs.opticalStability.stages.slice(0, 4).map((st) => (
                        <div key={st.id} className="flex items-center justify-between bg-white border border-slate-200 rounded px-2 py-1 text-[10px]">
                          <span className="font-semibold truncate">{st.label}</span>
                          <span className="font-mono shrink-0">
                            ΔE {st.deltaEByIlluminant.D65.toFixed(2)} · {st.tintingStrengthPct.toFixed(1)}% Str
                          </span>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpticalViewerOpen(true)}
                      className="w-full py-1.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-bold cursor-pointer"
                    >
                      View Full 4-Graph Optical Report &amp; Explanations ↗
                    </button>
                  </div>
                ) : (
                  <div className="p-2.5 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                    <span>No Day 0 vs Aged spectro scan attached yet.</span>
                    <button
                      type="button"
                      onClick={() => {
                        openEditModal(activeItem);
                        setModalOpticalExpanded(true);
                      }}
                      className="px-2 py-1 rounded bg-teal-700 text-white font-semibold shrink-0 cursor-pointer"
                    >
                      + Run Kc-spectro
                    </button>
                  </div>
                )}
              </div>

              {/* R2 Attachments */}
              <div className="space-y-1.5">
                <div className="font-bold text-slate-800 text-[11px] uppercase flex items-center justify-between">
                  <span>Uploaded Photos, CSVs &amp; R2 JSON</span>
                  {activeItem.r2JsonKey && (
                    <a
                      href={`/api/r2-file?key=${encodeURIComponent(activeItem.r2JsonKey)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-700 hover:underline font-mono text-[10px]"
                    >
                      <FileJson className="w-3 h-3" /> record.json ↗
                    </a>
                  )}
                </div>
                {(activeItem.attachments || []).length === 0 ? (
                  <p className="text-[11px] text-slate-500">No attachments uploaded yet.</p>
                ) : (
                  activeItem.attachments.map((att) => (
                    <a
                      key={att.key}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <span className="flex items-center gap-2 truncate">
                        {att.contentType.startsWith("image/") ? (
                          <ImageIcon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        <span className="font-bold text-[10px] px-1.5 py-0.5 rounded bg-slate-100">{att.tag}</span>
                        <span className="truncate">{att.name}</span>
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && draft && draft.outputs && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[93vh] overflow-y-auto p-5 space-y-4 text-xs"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  <FlaskConical className="w-3.5 h-3.5" />
                  {isCreating ? "New Experiment Record" : `Edit Experiment ${draft.batchCode}`} · Saves to MongoDB &amp; R2
                </div>
                <h3 className="text-base font-bold text-slate-900">{draft.title || "Lab Experiment Log"}</h3>
                <p className="text-[11px] text-slate-500">
                  Recipe: <strong>{draft.pasteCode}</strong> ({draft.blend?.pasteWt}% Paste +{" "}
                  {draft.blend?.extenderBaseWt}% Base) · Theoretical SG:{" "}
                  <strong className="font-mono">{draft.expandedWeights?.theoreticalSg}</strong> · Guardrails:{" "}
                  <strong>
                    {draft.expandedWeights?.passCount} Pass / {draft.expandedWeights?.warnCount} Warn /{" "}
                    {draft.expandedWeights?.failCount} Fail
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Recipe Picker (Only for in-house formulation trials) */}
            {isCreating && draft.targetScope !== "commercial-benchmark" && (
              <div className="bg-teal-50/50 border border-teal-200 rounded-xl p-3 space-y-2.5">
                <div className="font-bold text-teal-950">Formula Setup (Pre-filled if sent from Calculator, or choose here)</div>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  <label className="space-y-0.5 sm:col-span-2">
                    <span className="text-[10px] font-semibold">System Page</span>
                    <select
                      value={draft.studioPage || "pidifine-extender"}
                      onChange={(e) =>
                        setDraft((d) =>
                          d ? recalcDraftRecipe(d, { studioPage: e.target.value as StudioPageType }) : d
                        )
                      }
                      className="w-full border border-teal-300 rounded px-2 py-1 bg-white"
                    >
                      <option value="pidifine-extender">Pidifine + Ext. Base (30/40/60%)</option>
                      <option value="pidifine-1pct">Pidifine 1% Pigment Paste (25% Base)</option>
                    </select>
                  </label>
                  <label className="space-y-0.5 sm:col-span-2">
                    <span className="text-[10px] font-semibold">Pidifine Paste</span>
                    <select
                      value={draft.pasteId || "P765"}
                      onChange={(e) =>
                        setDraft((d) => (d ? recalcDraftRecipe(d, { pasteId: e.target.value }) : d))
                      }
                      className="w-full border border-teal-300 rounded px-2 py-1 bg-white"
                    >
                      {PIDIFINE_PASTES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.pidifineCode} ({p.pigmentCode}) — {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold">Paste %</span>
                    <input
                      type="number"
                      step="0.5"
                      value={draft.blend?.pasteWt ?? 0}
                      onChange={(e) =>
                        setDraft((d) =>
                          d ? recalcDraftRecipe(d, { pasteWt: Number(e.target.value) || 0 }) : d
                        )
                      }
                      className="w-full border border-teal-300 rounded px-2 py-1 bg-white font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] font-semibold">Ext. Base %</span>
                    <input
                      type="number"
                      step="0.5"
                      value={draft.blend?.extenderBaseWt ?? 0}
                      onChange={(e) =>
                        setDraft((d) =>
                          d ? recalcDraftRecipe(d, { extenderBaseWt: Number(e.target.value) || 0 }) : d
                        )
                      }
                      className="w-full border border-teal-300 rounded px-2 py-1 bg-white font-mono"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* 1. Identity & Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-slate-700">Batch Code *</span>
                <input
                  required
                  readOnly={!isCreating}
                  type="text"
                  value={draft.batchCode || ""}
                  onChange={(e) => setDraft({ ...draft, batchCode: e.target.value })}
                  className={`w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono font-bold ${!isCreating ? "bg-slate-100 text-slate-600" : "bg-white"
                    }`}
                />
              </label>
              <label className="space-y-1 sm:col-span-4">
                <span className="font-semibold text-slate-700">Experiment Title *</span>
                <input
                  required
                  type="text"
                  value={draft.title || ""}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-slate-700">Scope</span>
                <select
                  value={draft.targetScope || "finished-colorant"}
                  onChange={(e) => setDraft({ ...draft, targetScope: e.target.value as TargetScopeType })}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                >
                  <option value="finished-colorant">Our Lab / Factory Colorant Trial</option>
                  <option value="master-extender-base">Master Extender Base Only</option>
                  <option value="commercial-benchmark">Commercial Benchmark (Asian Paints / Market)</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-1">
                <span className="font-semibold text-slate-700">Verdict</span>
                <select
                  value={draft.verdict || "In Progress"}
                  onChange={(e) => setDraft({ ...draft, verdict: e.target.value as ExperimentVerdict })}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-semibold"
                >
                  {["In Progress", "Pass", "Needs Trim", "Fail", "Benchmark"].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-semibold text-slate-700">Date</span>
                <input
                  type="date"
                  value={draft.experimentDate || ""}
                  onChange={(e) => setDraft({ ...draft, experimentDate: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="space-y-1 sm:col-span-1">
                <span className="font-semibold text-slate-700">Operator</span>
                <input
                  type="text"
                  value={draft.operatorName || ""}
                  onChange={(e) => setDraft({ ...draft, operatorName: e.target.value })}
                  placeholder="Name"
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              </label>
            </div>

            {/* 2. Commercial Brand Info OR Dispersion Process & Active Lots */}
            {draft.targetScope === "commercial-benchmark" ? (
              <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 space-y-2.5">
                <div className="font-bold text-amber-950">
                  Commercial / Competitor Sample Details (No internal formula required)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <label className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-slate-700">Brand / Manufacturer</span>
                    <input
                      type="text"
                      value={draft.commercialBrand || ""}
                      onChange={(e) => setDraft({ ...draft, commercialBrand: e.target.value })}
                      placeholder="e.g. Asian Paints, Berger, Nerolac, Colanyl"
                      className="w-full border border-amber-300 rounded px-2.5 py-1.5 bg-white"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-slate-700">Market Canister Code / Name</span>
                    <input
                      type="text"
                      value={draft.commercialProductName || ""}
                      onChange={(e) => setDraft({ ...draft, commercialProductName: e.target.value })}
                      placeholder="e.g. 63 ap Deep Blue"
                      className="w-full border border-amber-300 rounded px-2.5 py-1.5 bg-white font-mono"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-slate-700">Matched Pigment Class</span>
                    <select
                      value={draft.pasteId || "P765"}
                      onChange={(e) => {
                        const chosen = PIDIFINE_PASTES.find((p) => p.id === e.target.value);
                        if (!chosen) return;
                        setDraft({
                          ...draft,
                          pasteId: chosen.id,
                          pasteCode: chosen.pidifineCode,
                          pasteName: chosen.name,
                          pigmentCode: chosen.pigmentCode,
                        });
                      }}
                      className="w-full border border-amber-300 rounded px-2.5 py-1.5 bg-white"
                    >
                      {PIDIFINE_PASTES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.pigmentCode} — {p.pidifineCode}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  Dispersion Process &amp; Active Raw Material Lots ({draft.rawMaterialLots?.length || 0} snapshotted)
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const lots = await fetchRawMaterialLots(draft.pasteCode);
                    setDraft((prev) => (prev ? { ...prev, rawMaterialLots: lots } : prev));
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Sync Latest Lots ({rawMaterials.length || "DB"})
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <label className="space-y-0.5">
                  <span className="text-[11px] text-slate-600">HSD Speed (rpm)</span>
                  <input
                    type="number"
                    value={numInputVal(draft.hsdRpm)}
                    onChange={(e) => setDraft({ ...draft, hsdRpm: parseNullableNum(e.target.value) })}
                    className="w-full border border-slate-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[11px] text-slate-600">Mix Time (min)</span>
                  <input
                    type="number"
                    value={numInputVal(draft.hsdMinutes)}
                    onChange={(e) => setDraft({ ...draft, hsdMinutes: parseNullableNum(e.target.value) })}
                    className="w-full border border-slate-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[11px] text-slate-600">Max Batch Temp (°C)</span>
                  <input
                    type="number"
                    step="0.5"
                    value={numInputVal(draft.maxBatchTempC)}
                    onChange={(e) => setDraft({ ...draft, maxBatchTempC: parseNullableNum(e.target.value) })}
                    className="w-full border border-slate-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[11px] text-slate-600">8% WBS Pre-Gel Age (h)</span>
                  <input
                    type="number"
                    value={numInputVal(draft.wbsPreGelAgeHours)}
                    onChange={(e) => setDraft({ ...draft, wbsPreGelAgeHours: parseNullableNum(e.target.value) })}
                    className="w-full border border-slate-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
              </div>
            </div>
            )}

            {/* 3. Physical QC & Stormer KU */}
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-emerald-950">
                  1. Density (SG), pH, Hegman &amp; Stormer KU Readings
                </span>
                {sgDiff !== null && (
                  <span
                    className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${Math.abs(sgDiff) > 0.05
                        ? "bg-amber-100 text-amber-900"
                        : "bg-emerald-100 text-emerald-900"
                      }`}
                  >
                    SG Delta vs Theo ({draft.expandedWeights?.theoreticalSg}): {sgDiff >= 0 ? "+" : ""}
                    {sgDiff}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-8 gap-2">
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Measured SG</span>
                  <input
                    type="number"
                    step="0.001"
                    value={numInputVal(draft.outputs.measuredSg)}
                    onChange={(e) => updateOutputs("measuredSg", parseNullableNum(e.target.value))}
                    className="w-full border border-emerald-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Measured pH</span>
                  <input
                    type="number"
                    step="0.05"
                    value={numInputVal(draft.outputs.measuredPh)}
                    onChange={(e) => updateOutputs("measuredPh", parseNullableNum(e.target.value))}
                    className="w-full border border-emerald-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Hegman (0–8)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={numInputVal(draft.outputs.hegmanUnits)}
                    onChange={(e) => updateOutputs("hegmanUnits", parseNullableNum(e.target.value))}
                    className="w-full border border-emerald-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Hegman (µm)</span>
                  <input
                    type="number"
                    step="0.5"
                    value={numInputVal(draft.outputs.hegmanUm)}
                    onChange={(e) => updateOutputs("hegmanUm", parseNullableNum(e.target.value))}
                    className="w-full border border-emerald-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Stormer Room KU</span>
                  <input
                    type="number"
                    step="0.5"
                    value={numInputVal(draft.outputs.stormerRoomKu)}
                    onChange={(e) => updateOutputs("stormerRoomKu", parseNullableNum(e.target.value))}
                    className="w-full border border-emerald-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Room Temp °C</span>
                  <input
                    type="number"
                    step="0.5"
                    value={numInputVal(draft.outputs.stormerRoomTempC)}
                    onChange={(e) => updateOutputs("stormerRoomTempC", parseNullableNum(e.target.value))}
                    className="w-full border border-emerald-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Cold (&lt;20°C) KU / °C</span>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="KU"
                      value={numInputVal(draft.outputs.stormerColdKu)}
                      onChange={(e) => updateOutputs("stormerColdKu", parseNullableNum(e.target.value))}
                      className="w-3/5 border border-emerald-300 rounded px-1.5 py-1 bg-white font-mono"
                    />
                    <input
                      type="number"
                      step="0.5"
                      placeholder="°C"
                      title="Cold Test Temperature (°C)"
                      value={numInputVal(draft.outputs.stormerColdTempC ?? null)}
                      onChange={(e) => updateOutputs("stormerColdTempC", parseNullableNum(e.target.value))}
                      className="w-2/5 border border-emerald-300 rounded px-1 py-1 bg-white font-mono text-[10px]"
                    />
                  </div>
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Hot (45–50°C) KU / °C</span>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="KU"
                      value={numInputVal(draft.outputs.stormerHotKu)}
                      onChange={(e) => updateOutputs("stormerHotKu", parseNullableNum(e.target.value))}
                      className="w-3/5 border border-emerald-300 rounded px-1.5 py-1 bg-white font-mono"
                    />
                    <input
                      type="number"
                      step="0.5"
                      placeholder="°C"
                      title="Hot Test Temperature (°C)"
                      value={numInputVal(draft.outputs.stormerHotTempC ?? null)}
                      onChange={(e) => updateOutputs("stormerHotTempC", parseNullableNum(e.target.value))}
                      className="w-2/5 border border-emerald-300 rounded px-1 py-1 bg-white font-mono text-[10px]"
                    />
                  </div>
                </label>
              </div>
            </div>

            {/* 4. ViscoQC 300 Curves */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {(["visco0h", "visco24h"] as const).map((scanKey) => {
                const scan = draft.outputs![scanKey]!;
                return (
                  <div
                    key={scanKey}
                    className="bg-indigo-50/40 border border-indigo-200 rounded-xl p-3 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-indigo-700" />
                        {scanKey === "visco0h"
                          ? "2A. ViscoQC 300 @ 0 h (Cooled Post-HSD)"
                          : "2B. ViscoQC 300 @ 24 h (True Day-1 Baseline)"}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveUsbCheckpointId(null);
                            setViscoUsbTarget(scanKey);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                          title="Pull directly via COM port (19200 baud) from ViscoQC 300 USB"
                        >
                          <Usb className="w-3 h-3" /> Pull DB / USB
                        </button>
                        <select
                          aria-label="ViscoQC Spindle"
                          value={scan.spindle}
                          onChange={(e) =>
                            updateScanField(scanKey, {
                              spindle: e.target.value as ViscoQcScan["spindle"],
                            })
                          }
                          className="border border-indigo-300 rounded px-1.5 py-0.5 bg-white font-semibold"
                        >
                          {["RH2", "RH3", "RH4", "RH5", "RH6", "RH7"].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <label className="inline-flex items-center gap-1 bg-white border border-indigo-300 rounded px-1.5 py-0.5">
                          <span className="text-[10px] font-bold text-indigo-900">Temp:</span>
                          <input
                            type="number"
                            step="0.1"
                            placeholder="25.0"
                            value={numInputVal(scan.tempC)}
                            onChange={(e) =>
                              updateScanField(scanKey, { tempC: parseNullableNum(e.target.value) })
                            }
                            className="w-12 bg-transparent font-mono font-bold text-right focus:outline-none"
                          />
                          <span className="text-[10px] font-bold text-indigo-700">°C</span>
                        </label>
                        <span className="px-2 py-0.5 rounded bg-indigo-900 text-white font-mono text-[10px] font-bold">
                          Ratio {scan.ratio10to100 ? `${scan.ratio10to100}:1` : "—"}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {scan.points.map((pt) => (
                        <div key={pt.rpm} className="bg-white border border-indigo-200 rounded p-1.5 space-y-1">
                          <div className="text-[10px] font-bold text-indigo-900 text-center">{pt.rpm} rpm</div>
                          <input
                            type="number"
                            step="0.1"
                            placeholder="mPa·s"
                            value={numInputVal(pt.viscMpas)}
                            onChange={(e) => updateScanPoint(scanKey, pt.rpm, "viscMpas", e.target.value)}
                            className="w-full border border-slate-300 rounded px-1 py-0.5 font-mono text-[11px]"
                          />
                          <input
                            type="number"
                            step="0.1"
                            placeholder="Tq%"
                            value={numInputVal(pt.torquePct)}
                            onChange={(e) => updateScanPoint(scanKey, pt.rpm, "torquePct", e.target.value)}
                            className="w-full border border-slate-200 rounded px-1 py-0.5 font-mono text-[10px]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4B. Live Viscosity Guardrails Inside Modal */}
            <div className="border border-indigo-300 rounded-xl overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setModalViscoGuardrailsOpen((v) => !v)}
                className="w-full px-3.5 py-2 bg-slate-900 text-white flex items-center justify-between text-xs font-bold cursor-pointer"
              >
                <span>
                  Live Viscosity Guardrails, Power-Law n &amp; Trim Calculator (Evaluates ViscoQC + Stormer KU + Oven Above)
                </span>
                <span className="text-[11px] text-indigo-200">
                  {modalViscoGuardrailsOpen ? "Collapse ▲" : "Expand Guardrails ▼"}
                </span>
              </button>
              {modalViscoGuardrailsOpen && (
                <div className="p-3">
                  <LiveViscosityGuardrailsPanel
                    modeType="embedded"
                    profileMode={resolveViscosityProfileMode(draft)}
                    outputs={draft.outputs}
                    batchSizeG={draft.batchSizeG || 100}
                    preGelConcPct={draft.preGelConcPct || 8}
                  />
                </div>
              )}
            </div>

            {/* 5. Undisturbed Shelf & 50-55°C Accelerated Oven Aging */}
            <div className="bg-amber-50/45 border border-amber-200 rounded-xl p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-amber-950">
                  3. Undisturbed Idle Stability (48/72 h Top @ 70 mm) &amp; 50–55 °C Sealed Glass Jar Oven Aging
                </div>
                <button
                  type="button"
                  onClick={() => setViscoUsbTarget("ovenTop10Rpm")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-800 hover:bg-amber-700 text-white text-[10px] font-bold cursor-pointer"
                >
                  <Usb className="w-3 h-3" /> Pull 10 rpm Stability Point via USB
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">48 h Top 10 rpm</span>
                  <input
                    type="number"
                    step="1"
                    value={numInputVal(draft.outputs.idle48hTop10Rpm)}
                    onChange={(e) => updateOutputs("idle48hTop10Rpm", parseNullableNum(e.target.value))}
                    className="w-full border border-amber-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">72 h Top 10 rpm</span>
                  <input
                    type="number"
                    step="1"
                    value={numInputVal(draft.outputs.idle72hTop10Rpm)}
                    onChange={(e) => updateOutputs("idle72hTop10Rpm", parseNullableNum(e.target.value))}
                    className="w-full border border-amber-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5 sm:col-span-2">
                  <span className="text-[10px] font-semibold">Syneresis / Oil Bleed (Top Layer)</span>
                  <select
                    value={draft.outputs.syneresisObserved}
                    onChange={(e) =>
                      updateOutputs(
                        "syneresisObserved",
                        e.target.value as ExperimentOutputs["syneresisObserved"]
                      )
                    }
                    className="w-full border border-amber-300 rounded px-2 py-1 bg-white"
                  >
                    <option value="None">None (Uniform Top)</option>
                    <option value="Clear Water Puddle">Clear Water Puddle (Syneresis)</option>
                    <option value="Amber/Yellow Oil (PPG Bleed)">Amber/Yellow Oil (PPG 725 / Surfactant Bleed)</option>
                    <option value="Skin / Crust">Skin / Crust</option>
                  </select>
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Oven Days / °C</span>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      placeholder="d"
                      value={numInputVal(draft.outputs.ovenDays)}
                      onChange={(e) => updateOutputs("ovenDays", parseNullableNum(e.target.value))}
                      className="w-1/2 border border-amber-300 rounded px-1.5 py-1 bg-white font-mono"
                    />
                    <input
                      type="number"
                      placeholder="°C"
                      value={numInputVal(draft.outputs.ovenTempC)}
                      onChange={(e) => updateOutputs("ovenTempC", parseNullableNum(e.target.value))}
                      className="w-1/2 border border-amber-300 rounded px-1.5 py-1 bg-white font-mono"
                    />
                  </div>
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Jar Wt Loss (g)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={numInputVal(draft.outputs.ovenWeightLossG)}
                    onChange={(e) => updateOutputs("ovenWeightLossG", parseNullableNum(e.target.value))}
                    className="w-full border border-amber-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5 sm:col-span-2">
                  <span className="text-[10px] font-semibold">Spatula Floor Probe (Post-Oven)</span>
                  <select
                    value={draft.outputs.ovenSpatulaBottomProbe}
                    onChange={(e) =>
                      updateOutputs(
                        "ovenSpatulaBottomProbe",
                        e.target.value as ExperimentOutputs["ovenSpatulaBottomProbe"]
                      )
                    }
                    className="w-full border border-amber-300 rounded px-2 py-1 bg-white"
                  >
                    <option value="Clean / Liquid to Floor">Clean / Liquid to Floor</option>
                    <option value="Soft Fluffy Pillow">Soft Fluffy Pillow (Resettles Easily)</option>
                    <option value="Hard Putty / Cake">Hard Putty / Cake (Caking Fail)</option>
                  </select>
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Oven Top 10 rpm</span>
                  <input
                    type="number"
                    step="1"
                    value={numInputVal(draft.outputs.ovenTop10Rpm)}
                    onChange={(e) => updateOutputs("ovenTop10Rpm", parseNullableNum(e.target.value))}
                    className="w-full border border-amber-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Bottom 30% 10 rpm</span>
                  <input
                    type="number"
                    step="1"
                    value={numInputVal(draft.outputs.ovenBottom30Decant10Rpm)}
                    onChange={(e) =>
                      updateOutputs("ovenBottom30Decant10Rpm", parseNullableNum(e.target.value))
                    }
                    className="w-full border border-amber-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5 sm:col-span-2">
                  <span className="text-[10px] font-semibold">After 30s Stir Recovery 10 rpm</span>
                  <input
                    type="number"
                    step="1"
                    value={numInputVal(draft.outputs.ovenRecovery30sStir10Rpm)}
                    onChange={(e) =>
                      updateOutputs("ovenRecovery30sStir10Rpm", parseNullableNum(e.target.value))
                    }
                    className="w-full border border-amber-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
              </div>
            </div>

            {/* 5B. Flexible Unlimited QC Timepoints (+ Any Hour / Any Future Date) */}
            <div className="bg-teal-50/40 border-2 border-teal-200 rounded-xl p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-teal-950">
                    3B. Flexible Time-Series QC Logs — Any Date, In-Between Hour (e.g. 6 h, 36 h, 10 d) or Future Check
                  </div>
                  <div className="text-[10.5px] text-teal-800">
                    Log unlimited checks anytime without fixed-hour limits — Temp (°C), Stormer KU, pH, Hegman, Full ViscoQC USB Curve &amp; Notes.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addCustomCheckpoint}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-[11px] font-bold cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Check Log
                </button>
              </div>

              {(draft.outputs.customCheckpoints || []).length === 0 ? (
                <div className="rounded-lg border border-dashed border-teal-300 bg-white/80 px-3 py-2.5 text-[11px] text-slate-600 flex items-center justify-between gap-2">
                  <span>
                    No intermediate or future checkpoints added yet. Click <strong>+ Add Check Log</strong> to record any custom-time check (Temp °C, Stormer KU, ViscoQC USB curve, pH, Hegman, notes).
                  </span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {(draft.outputs.customCheckpoints || []).map((cp, idx) => {
                    const cpScan = normalizeViscoQcScan(cp.viscoQc, draft.outputs?.visco24h?.spindle || "RH4", cp.stageLabel);
                    return (
                      <div
                        key={cp.id}
                        className="bg-white border border-teal-300 rounded-xl p-3 space-y-2.5 shadow-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <span className="font-bold text-teal-950 text-xs">
                            Check Log #{idx + 1}: {cp.stageLabel || "Custom Check"}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveUsbCheckpointId(cp.id);
                                setViscoUsbTarget("customCheckpoint");
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                            >
                              <Usb className="w-3 h-3" /> Pull DB / USB Into This Check
                            </button>
                            <button
                              type="button"
                              onClick={() => removeCustomCheckpoint(cp.id)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-semibold cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-[11px]">
                          <label className="space-y-0.5 sm:col-span-2">
                            <span className="text-[10px] font-semibold">Timepoint / Stage Label *</span>
                            <input
                              type="text"
                              value={cp.stageLabel}
                              placeholder="e.g. 36 h Undisturbed, 14 Days"
                              onChange={(e) => updateCustomCheckpoint(cp.id, { stageLabel: e.target.value })}
                              className="w-full border border-slate-300 rounded px-2 py-1"
                            />
                          </label>
                          <label className="space-y-0.5 sm:col-span-2">
                            <span className="text-[10px] font-semibold">Date &amp; Time Tested</span>
                            <input
                              type="datetime-local"
                              value={cp.testedAt}
                              onChange={(e) => updateCustomCheckpoint(cp.id, { testedAt: e.target.value })}
                              className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span className="text-[10px] font-semibold">Condition</span>
                            <select
                              value={cp.conditionType}
                              onChange={(e) =>
                                updateCustomCheckpoint(cp.id, {
                                  conditionType: e.target.value as NonNullable<ExperimentOutputs["customCheckpoints"]>[number]["conditionType"],
                                })
                              }
                              className="w-full border border-slate-300 rounded px-1.5 py-1 bg-white"
                            >
                              <option value="Undisturbed Top">Undisturbed Top</option>
                              <option value="After 30s Stir">After 30s Stir</option>
                              <option value="Post-Oven">Post-Oven</option>
                              <option value="Ambient Check">Ambient Check</option>
                              <option value="Bottom 30% Decant">Bottom 30% Decant</option>
                            </select>
                          </label>
                          <label className="space-y-0.5">
                            <span className="text-[10px] font-bold text-amber-900">Sample Temp (°C) *</span>
                            <div className="flex items-center border border-amber-400 rounded bg-amber-50/40 px-2 py-1">
                              <input
                                type="number"
                                step="0.1"
                                placeholder="25.0"
                                value={numInputVal(cp.tempC)}
                                onChange={(e) => {
                                  const t = parseNullableNum(e.target.value);
                                  updateCustomCheckpoint(cp.id, {
                                    tempC: t,
                                    viscoQc: { ...cpScan, tempC: t },
                                  });
                                }}
                                className="w-full bg-transparent font-mono font-bold focus:outline-none"
                              />
                              <span className="text-[10px] font-bold text-amber-800 ml-1">°C</span>
                            </div>
                          </label>

                          <label className="space-y-0.5">
                            <span className="text-[10px] font-semibold">Stormer KU</span>
                            <input
                              type="number"
                              step="0.5"
                              value={numInputVal(cp.stormerKu)}
                              onChange={(e) =>
                                updateCustomCheckpoint(cp.id, { stormerKu: parseNullableNum(e.target.value) })
                              }
                              className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span className="text-[10px] font-semibold">pH</span>
                            <input
                              type="number"
                              step="0.05"
                              value={numInputVal(cp.measuredPh)}
                              onChange={(e) =>
                                updateCustomCheckpoint(cp.id, { measuredPh: parseNullableNum(e.target.value) })
                              }
                              className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span className="text-[10px] font-semibold">Hegman (0–8)</span>
                            <input
                              type="number"
                              step="0.1"
                              value={numInputVal(cp.hegmanUnits)}
                              onChange={(e) =>
                                updateCustomCheckpoint(cp.id, { hegmanUnits: parseNullableNum(e.target.value) })
                              }
                              className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                            />
                          </label>
                          <label className="space-y-0.5">
                            <span className="text-[10px] font-semibold">Hegman (µm)</span>
                            <input
                              type="number"
                              step="0.5"
                              value={numInputVal(cp.hegmanUm)}
                              onChange={(e) =>
                                updateCustomCheckpoint(cp.id, { hegmanUm: parseNullableNum(e.target.value) })
                              }
                              className="w-full border border-slate-300 rounded px-2 py-1 font-mono"
                            />
                          </label>
                          <label className="space-y-0.5 sm:col-span-2">
                            <span className="text-[10px] font-semibold">Syneresis / Oil Bleed / Notes</span>
                            <div className="flex gap-1">
                              <select
                                value={cp.syneresisObserved}
                                onChange={(e) =>
                                  updateCustomCheckpoint(cp.id, {
                                    syneresisObserved: e.target.value as NonNullable<ExperimentOutputs["customCheckpoints"]>[number]["syneresisObserved"],
                                  })
                                }
                                className="w-1/2 border border-slate-300 rounded px-1.5 py-1 bg-white"
                              >
                                <option value="None">None</option>
                                <option value="Clear Water Puddle">Water Puddle</option>
                                <option value="Amber/Yellow Oil (PPG Bleed)">Amber Oil Bleed</option>
                                <option value="Skin / Crust">Skin / Crust</option>
                              </select>
                              <input
                                type="text"
                                placeholder="Observations..."
                                value={cp.notes}
                                onChange={(e) => updateCustomCheckpoint(cp.id, { notes: e.target.value })}
                                className="w-1/2 border border-slate-300 rounded px-2 py-1"
                              />
                            </div>
                          </label>
                        </div>

                        {/* Optional Full 10-Speed ViscoQC 300 Grid for this Check Log */}
                        <div className="bg-indigo-50/40 border border-indigo-200 rounded-lg p-2 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                            <span className="font-bold text-indigo-950">
                              ViscoQC 300 Curve ({cpScan.spindle} · {cpScan.tempC ?? cp.tempC ?? "—"} °C · Ratio {cpScan.ratio10to100 ? `${cpScan.ratio10to100}:1` : "—"})
                            </span>
                            <select
                              value={cpScan.spindle}
                              onChange={(e) =>
                                updateCustomCheckpoint(cp.id, {
                                  viscoQc: {
                                    ...cpScan,
                                    spindle: e.target.value as ViscoQcScan["spindle"],
                                  },
                                })
                              }
                              className="border border-indigo-300 rounded px-1.5 py-0.5 bg-white font-semibold"
                            >
                              {["RH2", "RH3", "RH4", "RH5", "RH6", "RH7"].map((s) => (
                                <option key={s} value={s}>
                                  Spindle {s}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
                            {cpScan.points.map((pt) => (
                              <div key={pt.rpm} className="bg-white border border-indigo-200 rounded p-1 space-y-0.5">
                                <div className="text-[9px] font-bold text-indigo-900 text-center">{pt.rpm}</div>
                                <input
                                  type="number"
                                  step="0.1"
                                  placeholder="mPa·s"
                                  value={numInputVal(pt.viscMpas)}
                                  onChange={(e) =>
                                    updateCustomCheckpointScanPoint(cp.id, pt.rpm, "viscMpas", e.target.value)
                                  }
                                  className="w-full border border-slate-300 rounded px-1 py-0.5 font-mono text-[10px]"
                                />
                                <input
                                  type="number"
                                  step="0.1"
                                  placeholder="Tq%"
                                  value={numInputVal(pt.torquePct)}
                                  onChange={(e) =>
                                    updateCustomCheckpointScanPoint(cp.id, pt.rpm, "torquePct", e.target.value)
                                  }
                                  className="w-full border border-slate-200 rounded px-1 py-0.5 font-mono text-[9px]"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Live Batch Multi-Day Gradient Curve inside Edit Modal */}
              {(draft.outputs.visco0h?.points?.some((p) => p.viscMpas != null) ||
                draft.outputs.visco24h?.points?.some((p) => p.viscMpas != null) ||
                (draft.outputs.customCheckpoints || []).some((cp) =>
                  cp.viscoQc?.points?.some((p) => p.viscMpas != null)
                )) && (
                <div className="pt-2">
                  <ViscosityComparePanel
                    records={[draft as ExperimentRecord]}
                    singleBatchMode
                    compact
                    title={`${draft.batchCode} — Live Multi-Day Viscosity Curve (Gradient = Timepoints)`}
                    showExtenderZone={draft.targetScope === "master-extender-base"}
                  />
                </div>
              )}
            </div>

            {/* 6. Open Tip, Paint Compatibility & SANTINT A3-Max */}
            <div className="bg-sky-50/45 border border-sky-200 rounded-xl p-3 space-y-2.5">
              <div className="font-bold text-sky-950">
                4. Open-Air Tip Test, Base Paint Drop-Down (&lt; 10 KU), 75 µm Film &amp; SANTINT A3-Max Shot Precision
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-8 gap-2">
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">18 h Tip (0–5)</span>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="1"
                    value={numInputVal(draft.outputs.openTip18hScore)}
                    onChange={(e) => updateOutputs("openTip18hScore", parseNullableNum(e.target.value))}
                    className="w-full border border-sky-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Open 24h Shift%</span>
                  <input
                    type="number"
                    step="0.5"
                    value={numInputVal(draft.outputs.openCup24hShiftPct)}
                    onChange={(e) => updateOutputs("openCup24hShiftPct", parseNullableNum(e.target.value))}
                    className="w-full border border-sky-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Base KU Before</span>
                  <input
                    type="number"
                    step="0.5"
                    value={numInputVal(draft.outputs.basePaintKuBefore)}
                    onChange={(e) => updateOutputs("basePaintKuBefore", parseNullableNum(e.target.value))}
                    className="w-full border border-sky-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Base KU After</span>
                  <input
                    type="number"
                    step="0.5"
                    value={numInputVal(draft.outputs.basePaintKuAfter)}
                    onChange={(e) => updateOutputs("basePaintKuAfter", parseNullableNum(e.target.value))}
                    className="w-full border border-sky-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5 sm:col-span-2">
                  <span className="text-[10px] font-semibold">75 µm Dry Film Tack</span>
                  <select
                    value={draft.outputs.film75umDryTack}
                    onChange={(e) =>
                      updateOutputs(
                        "film75umDryTack",
                        e.target.value as ExperimentOutputs["film75umDryTack"]
                      )
                    }
                    className="w-full border border-sky-300 rounded px-2 py-1 bg-white"
                  >
                    <option value="Hard / Non-Tacky">Hard / Non-Tacky (Pass)</option>
                    <option value="Slight Tack">Slight Tack</option>
                    <option value="Permanently Tacky">Permanently Tacky (Humectant Overload)</option>
                  </select>
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">10×1mL Target (g)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={numInputVal(draft.outputs.a3MaxTenShotTargetG)}
                    onChange={(e) => updateOutputs("a3MaxTenShotTargetG", parseNullableNum(e.target.value))}
                    className="w-full border border-sky-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] font-semibold">Actual (g)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={numInputVal(draft.outputs.a3MaxTenShotActualG)}
                    onChange={(e) => updateOutputs("a3MaxTenShotActualG", parseNullableNum(e.target.value))}
                    className="w-full border border-sky-300 rounded px-2 py-1 bg-white font-mono"
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] font-mono">
                {draft.outputs.basePaintKuDrop != null && (
                  <span
                    className={`px-2 py-0.5 rounded ${draft.outputs.basePaintKuDrop <= 10
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-red-100 text-red-900"
                      }`}
                  >
                    Paint Drop: {draft.outputs.basePaintKuDrop} KU (Target &lt; 10 KU)
                  </span>
                )}
                {draft.outputs.a3MaxShotErrorPct != null && (
                  <span
                    className={`px-2 py-0.5 rounded ${Math.abs(draft.outputs.a3MaxShotErrorPct) <= 3.0
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-red-100 text-red-900"
                      }`}
                  >
                    A3-Max Shot Error: {draft.outputs.a3MaxShotErrorPct >= 0 ? "+" : ""}
                    {draft.outputs.a3MaxShotErrorPct}% (Target ±3.0%)
                  </span>
                )}
              </div>
            </div>

            {/* 6B. Spectrophotometer & Optical Stability (Kc-spectro HMAC Bridge) */}
            <div className="border-2 border-indigo-200 rounded-xl overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setModalOpticalExpanded((v) => !v)}
                className="w-full px-3.5 py-2.5 bg-indigo-950 text-white flex items-center justify-between text-xs font-bold cursor-pointer"
              >
                <span>
                  5. Spectrophotometer &amp; Optical Stability (Day 0 vs Day 1 / Aged via Kc-spectro)
                  {draft.outputs.opticalStability
                    ? ` · Max ΔE ${draft.outputs.opticalStability.maxDeltaED65.toFixed(2)} (${draft.outputs.opticalStability.overallVerdict})`
                    : ""}
                </span>
                <span className="text-[11px] text-indigo-200">
                  {modalOpticalExpanded ? "Collapse ▲" : "Open Spectro Bridge ▼"}
                </span>
              </button>
              {modalOpticalExpanded && (
                <div className="p-3">
                  <SpectroBridgeRunner
                    compact
                    report={draft.outputs.opticalStability || null}
                    viscoOutputs={draft.outputs}
                    onReportGenerated={(rpt) => updateOutputs("opticalStability", rpt)}
                  />
                </div>
              )}
            </div>

            {/* 7. Observations & Next Action */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Lab Observations (Readable by AI)</span>
                <textarea
                  rows={2}
                  value={draft.observations || ""}
                  onChange={(e) => setDraft({ ...draft, observations: e.target.value })}
                  placeholder="Describe flow, smoothness, air bubbles, jar top surface, color strength..."
                  className="w-full border border-slate-300 rounded-lg p-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Next Action / Trim Plan</span>
                <textarea
                  rows={2}
                  value={draft.nextAction || ""}
                  onChange={(e) => setDraft({ ...draft, nextAction: e.target.value })}
                  placeholder="e.g. Add +0.15% WBS Pre-Gel, test chilled 18°C KU..."
                  className="w-full border border-slate-300 rounded-lg p-2"
                />
              </label>
            </div>

            {/* 8. Multi-File Upload to Cloudflare R2 */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  Upload ViscoQC Photos, Hegman Drawdowns, Jar Aging Photos or CSVs → Cloudflare R2 (Machine Colorants/)
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={uploadTag}
                    onChange={(e) => setUploadTag(e.target.value as R2Attachment["tag"])}
                    className="border border-slate-300 rounded px-2 py-1 bg-white font-semibold"
                  >
                    {["ViscoQC", "Hegman", "Jar Aging", "CSV", "Other"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer">
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{uploading ? "Uploading to R2..." : "Upload File(s)"}</span>
                    <input
                      type="file"
                      multiple
                      accept=".png,.jpg,.jpeg,.webp,.pdf,.csv,.txt"
                      onChange={(e) => handleFileUpload(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {(draft.attachments || []).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {(draft.attachments || []).map((att) => (
                    <div
                      key={att.key}
                      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px]"
                    >
                      {att.contentType.startsWith("image/") ? (
                        <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                      <span className="font-bold text-indigo-800">{att.tag}</span>
                      <a
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline font-medium inline-flex items-center gap-1"
                      >
                        {att.name} <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                      <button
                        type="button"
                        onClick={() => removeAttachment(att)}
                        className="text-red-600 hover:text-red-800 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Save Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-bold cursor-pointer disabled:opacity-60 shadow-sm"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isCreating ? "Save Experiment to MongoDB + R2" : "Update Experiment + Sync R2 JSON"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Full-Screen Optical Report Viewer Modal for Selected Experiment */}
      {opticalViewerOpen && activeItem?.outputs?.opticalStability && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-start justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-6xl bg-slate-50 rounded-2xl border border-slate-300 shadow-2xl overflow-hidden my-4">
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">
                  {activeItem.batchCode} — {activeItem.title} · Optical Stability Report
                </h2>
                <p className="text-[11px] text-slate-300">
                  Day 0 Reference vs Comparison Stages (ΔE2000, Kubelka–Munk K/S, Residual Drift &amp; Swatches)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpticalViewerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <SpectroStabilityReportView
                report={activeItem.outputs.opticalStability}
                viscoOutputs={activeItem.outputs}
              />
            </div>
          </div>
        </div>
      )}

      <ViscoQcUsbModal
        open={viscoUsbTarget !== null}
        onClose={() => setViscoUsbTarget(null)}
        mode="experiments"
        defaultTarget={viscoUsbTarget || "visco24h"}
        defaultDensity={draft?.outputs?.measuredSg ?? draft?.expandedWeights?.theoreticalSg ?? null}
        targetLabel={draft ? `${draft.batchCode || "Draft"} — ${draft.title || "Experiment"}` : "Lab Experiment"}
        onApplyImport={handleApplyViscoUsbImport}
      />

      {viscoGuardrailsViewerOpen && activeItem?.outputs && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-start justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-5xl bg-slate-50 rounded-2xl border border-slate-300 shadow-2xl overflow-hidden my-4">
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">
                  {activeItem.batchCode} — {activeItem.title} · Viscosity Guardrails &amp; Trim Plan
                </h2>
                <p className="text-[11px] text-slate-300">
                  Patent checkpoints, Shear Ratio, Power-Law n, 25 °C normalization &amp; Bentone/Water trim calculator
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViscoGuardrailsViewerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <LiveViscosityGuardrailsPanel
                modeType="embedded"
                profileMode={resolveViscosityProfileMode(activeItem)}
                outputs={activeItem.outputs}
                batchSizeG={activeItem.batchSizeG || 100}
                preGelConcPct={activeItem.preGelConcPct || 8}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
