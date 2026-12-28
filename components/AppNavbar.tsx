"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BookOpen,
  Beaker,
  ChevronDown,
  ClipboardCheck,
  Database,
  Droplets,
  FileText,
  Flame,
  FlaskConical,
  FolderOpen,
  Gauge,
  HelpCircle,
  Home,
  IndianRupee,
  Layers,
  Menu,
  MoreHorizontal,
  Package,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";

export type NavSection =
  | "home"
  | "studio"
  | "pidifine-studio"
  | "pidifine-extender"
  | "pidifine-1pct"
  | "raw-materials"
  | "commercial-colorants"
  | "experiments"
  | "viscosity-guide"
  | "two-base"
  | "formulations"
  | "mixing"
  | "solvent-mc"
  | "thickeners"
  | "defoamers"
  | "surfactants"
  | "pricing"
  | "viscoqc-300"
  | "viscoqc-database"
  | "rulebook"
  | "qc"
  | "lab-guide"
  | "patent-book"
  | "viscosity-docs"
  | "pdfs"
  | "non-ionic";

interface AppNavbarProps {
  activeSection: NavSection;
  subtitle?: React.ReactNode;
  qcCountOverride?: number;
  onHomeTabSelect?: (tab: "studio" | "rulebook" | "qc") => void;
  onLabGuideTabSelect?: (tab: "troubleshooting" | "glossary" | "correction") => void;
  onPatentTabSelect?: (tab: "akzo" | "valspar" | "lorama" | "glidden" | "industry") => void;
}

export default function AppNavbar({
  activeSection,
  subtitle,
  qcCountOverride,
  onHomeTabSelect,
  onLabGuideTabSelect,
}: AppNavbarProps) {
  const [openMenu, setOpenMenu] = useState<"studios" | "pidifine" | "more" | "refs" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [storedCount, setStoredCount] = useState<number>(0);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kc_pos_batches_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setStoredCount(parsed.length);
      }
    } catch {
      // ignore storage errors
    }
  }, [activeSection]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const qcCount = qcCountOverride ?? storedCount;

  const pillClass = (isActive: boolean, accent?: string) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
      isActive
        ? "bg-teal-600 text-white shadow"
        : accent || "text-slate-300 hover:text-white hover:bg-slate-700"
    }`;

  const mobileLinkClass = (isActive: boolean) =>
    `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition w-full text-left ${
      isActive
        ? "bg-teal-600 text-white"
        : "text-slate-200 hover:bg-slate-800 hover:text-white"
    }`;

  const renderHomeNav = (
    tab: "studio" | "rulebook" | "qc",
    section: NavSection,
    label: string,
    Icon: typeof FlaskConical,
    isMobile = false
  ) => {
    const isActive = activeSection === section;
    const cls = isMobile ? mobileLinkClass(isActive) : pillClass(isActive);
    if (onHomeTabSelect) {
      return (
        <button
          key={tab}
          onClick={() => {
            setOpenMenu(null);
            setMobileOpen(false);
            onHomeTabSelect(tab);
          }}
          className={cls}
        >
          <Icon className="w-4 h-4 shrink-0" />
          {label}
        </button>
      );
    }
    const href = tab === "studio" ? "/studio" : `/studio?tab=${tab}`;
    return (
      <Link
        key={tab}
        href={href}
        onClick={() => {
          setOpenMenu(null);
          setMobileOpen(false);
        }}
        className={cls}
      >
        <Icon className="w-4 h-4 shrink-0" />
        {label}
      </Link>
    );
  };

  return (
    <header className="print:hidden bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2">
        {/* Mobile Bar (< lg) */}
        <div className="lg:hidden w-full flex items-center justify-between gap-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 hover:text-white"
          >
            <Home className="w-3.5 h-3.5 text-teal-400" />
            <span>Home</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>{mobileOpen ? "Close" : "Menu"}</span>
          </button>
        </div>

        {/* Desktop Full-Width Navigation Links Only */}
        <nav
          ref={navRef}
          className="hidden lg:flex w-full flex-wrap items-center justify-between gap-1 bg-slate-800 p-1 rounded-lg relative"
        >
          <div className="flex flex-wrap items-center gap-1">
            <Link
              href="/"
              onClick={() => setOpenMenu(null)}
              className={pillClass(activeSection === "home")}
            >
              <Home className="w-3.5 h-3.5" />
              Home
            </Link>

            {/* Pidifine Machine MC Dropdown (Pidifine + Extender Base, 1% Pigment Paste, Pidifine Studio) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "pidifine" ? null : "pidifine"))}
                className={pillClass(
                  activeSection === "pidifine-extender" ||
                    activeSection === "pidifine-1pct" ||
                    activeSection === "pidifine-studio",
                  "text-emerald-200 hover:text-white hover:bg-emerald-700/60"
                )}
              >
                <Layers className="w-3.5 h-3.5" />
                Pidifine Machine MC
                <ChevronDown className="w-3 h-3 opacity-80" />
              </button>

              {openMenu === "pidifine" && (
                <div className="absolute left-0 mt-1.5 w-64 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                    Pidifine Machine Colorants
                  </div>
                  <Link
                    href="/pidifine-extender"
                    onClick={() => setOpenMenu(null)}
                    className={`px-3 py-2 hover:bg-emerald-50 flex items-center gap-2 font-semibold ${
                      activeSection === "pidifine-extender"
                        ? "bg-emerald-50 text-emerald-900"
                        : "text-slate-800"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-emerald-600" />
                    Pidifine + Extender Base
                  </Link>
                  <Link
                    href="/pidifine-1pct"
                    onClick={() => setOpenMenu(null)}
                    className={`px-3 py-2 hover:bg-emerald-50 flex items-center gap-2 font-semibold ${
                      activeSection === "pidifine-1pct"
                        ? "bg-emerald-50 text-emerald-900"
                        : "text-slate-800"
                    }`}
                  >
                    <Droplets className="w-3.5 h-3.5 text-emerald-600" />
                    Pidifine 1% Pigment Paste
                  </Link>
                  <Link
                    href="/pidifine-studio"
                    onClick={() => setOpenMenu(null)}
                    className={`px-3 py-2 hover:bg-emerald-50 flex items-center gap-2 font-semibold ${
                      activeSection === "pidifine-studio"
                        ? "bg-emerald-50 text-emerald-900"
                        : "text-slate-800"
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
                    Pidifine Studio
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/viscosity-guide"
              onClick={() => setOpenMenu(null)}
              className={pillClass(
                activeSection === "viscosity-guide",
                "text-indigo-200 hover:text-white hover:bg-indigo-700/60"
              )}
            >
              <Activity className="w-3.5 h-3.5" />
              Viscosity &amp; Pumpability
            </Link>

            <Link
              href="/raw-materials"
              onClick={() => setOpenMenu(null)}
              className={pillClass(
                activeSection === "raw-materials",
                "text-amber-200 hover:text-white hover:bg-amber-700/60"
              )}
            >
              <Package className="w-3.5 h-3.5" />
              Raw Materials &amp; Lots
            </Link>

            <Link
              href="/experiments"
              onClick={() => setOpenMenu(null)}
              className={pillClass(
                activeSection === "experiments",
                "text-cyan-200 hover:text-white hover:bg-cyan-700/60"
              )}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Lab Experiments
            </Link>

            <Link
              href="/commercial-colorants"
              onClick={() => setOpenMenu(null)}
              className={pillClass(
                activeSection === "commercial-colorants",
                "text-rose-200 hover:text-white hover:bg-rose-700/60"
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Commercial Machine Colorants
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-1">
          {/* Direct MC Raw Pigment Grind Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "studios" ? null : "studios"))}
              className={pillClass(
                activeSection === "studio" ||
                  activeSection === "rulebook" ||
                  activeSection === "mixing" ||
                  activeSection === "formulations" ||
                  activeSection === "two-base",
                "text-teal-200 hover:text-white hover:bg-slate-700"
              )}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Direct MC Raw Pigment Grind
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>

            {openMenu === "studios" && (
              <div className="absolute right-0 mt-1.5 w-64 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Direct MC · Raw Pigment Grind
                </div>
                {onHomeTabSelect ? (
                  <button
                    type="button"
                    onClick={() => {
                      onHomeTabSelect("studio");
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-semibold cursor-pointer ${
                      activeSection === "studio" ? "bg-teal-50 text-teal-900" : "text-slate-800"
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-teal-600" />
                    Formulator Studio
                  </button>
                ) : (
                  <Link
                    href="/studio"
                    onClick={() => setOpenMenu(null)}
                    className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-semibold ${
                      activeSection === "studio" ? "bg-teal-50 text-teal-900" : "text-slate-800"
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-teal-600" />
                    Formulator Studio
                  </Link>
                )}
                <Link
                  href="/mixing"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-semibold ${
                    activeSection === "mixing"
                      ? "bg-amber-50 text-amber-900"
                      : "text-amber-900"
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
                  Mixing &amp; Grinding (0→100)
                </Link>
                <Link
                  href="/formulations"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-semibold ${
                    activeSection === "formulations"
                      ? "bg-teal-50 text-teal-900"
                      : "text-teal-900"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-teal-600" />
                  Formulations (All Patents)
                </Link>
                <Link
                  href="/two-base"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-semibold ${
                    activeSection === "two-base" ? "bg-teal-50 text-teal-900" : "text-teal-900"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-teal-600" />
                  Own Two-Base
                </Link>
                {onHomeTabSelect ? (
                  <button
                    type="button"
                    onClick={() => {
                      onHomeTabSelect("rulebook");
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-semibold cursor-pointer ${
                      activeSection === "rulebook" ? "bg-teal-50 text-teal-900" : "text-slate-700"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                    Rulebook &amp; COAs
                  </button>
                ) : (
                  <Link
                    href="/studio?tab=rulebook"
                    onClick={() => setOpenMenu(null)}
                    className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-semibold ${
                      activeSection === "rulebook" ? "bg-teal-50 text-teal-900" : "text-slate-700"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-teal-600" />
                    Rulebook &amp; COAs
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* More Dropdown (QC, Thickeners, Defoamers, ViscoQC, Solvent MC, Lab Guide) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "more" ? null : "more"))}
              className={pillClass(
                activeSection === "qc" ||
                  activeSection === "solvent-mc" ||
                  activeSection === "thickeners" ||
                  activeSection === "defoamers" ||
                  activeSection === "surfactants" ||
                  activeSection === "pricing" ||
                  activeSection === "viscoqc-300" ||
                  activeSection === "viscoqc-database" ||
                  activeSection === "lab-guide" ||
                  activeSection === "non-ionic",
                "text-amber-300 hover:text-white hover:bg-slate-700"
              )}
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
              More
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>

            {openMenu === "more" && (
              <div className="absolute right-0 mt-1.5 w-68 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Lab QC, Materials &amp; Guides
                </div>
                {onHomeTabSelect ? (
                  <button
                    type="button"
                    onClick={() => {
                      onHomeTabSelect("qc");
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center justify-between font-medium cursor-pointer ${
                      activeSection === "qc" ? "bg-teal-50 text-teal-900 font-semibold" : ""
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <ClipboardCheck className="w-3.5 h-3.5 text-teal-600" />
                      Lab QC &amp; Log
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {qcCount}
                    </span>
                  </button>
                ) : (
                  <Link
                    href="/studio?tab=qc"
                    onClick={() => setOpenMenu(null)}
                    className={`px-3 py-2 hover:bg-slate-100 flex items-center justify-between font-medium ${
                      activeSection === "qc" ? "bg-teal-50 text-teal-900 font-semibold" : ""
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <ClipboardCheck className="w-3.5 h-3.5 text-teal-600" />
                      Lab QC &amp; Log
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {qcCount}
                    </span>
                  </Link>
                )}
                <Link
                  href="/pricing"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-emerald-50 flex items-center gap-2 font-semibold ${
                    activeSection === "pricing"
                      ? "bg-emerald-50 text-emerald-950"
                      : "text-emerald-900"
                  }`}
                >
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                  Raw Material &amp; Paste Pricing (₹/kg)
                </Link>
                <Link
                  href="/surfactants"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium ${
                    activeSection === "surfactants" ? "bg-teal-50 text-teal-900 font-semibold" : ""
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5 text-teal-600" />
                  Surfactants, Wetting &amp; Dispersants
                </Link>
                <Link
                  href="/thickeners"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium ${
                    activeSection === "thickeners" ? "bg-sky-50 text-sky-900 font-semibold" : ""
                  }`}
                >
                  <Beaker className="w-3.5 h-3.5 text-sky-600" />
                  Thickeners (Water vs. Solvent)
                </Link>
                <Link
                  href="/defoamers"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium ${
                    activeSection === "defoamers" ? "bg-indigo-50 text-indigo-900 font-semibold" : ""
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5 text-indigo-600" />
                  Defoamers (Water vs. Solvent)
                </Link>
                <Link
                  href="/viscoqc-300"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium ${
                    activeSection === "viscoqc-300" ? "bg-emerald-50 text-emerald-900 font-semibold" : ""
                  }`}
                >
                  <Gauge className="w-3.5 h-3.5 text-emerald-600" />
                  ViscoQC 300, Spindles &amp; Krebs (KU)
                </Link>
                <Link
                  href="/viscoqc-database"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium ${
                    activeSection === "viscoqc-database" ? "bg-indigo-50 text-indigo-900 font-semibold" : ""
                  }`}
                >
                  <Database className="w-3.5 h-3.5 text-indigo-600" />
                  ViscoQC Bulk Capture &amp; DB
                </Link>
                <Link
                  href="/solvent-mc"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium ${
                    activeSection === "solvent-mc" ? "bg-orange-50 text-orange-900 font-semibold" : ""
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-orange-600" />
                  Solvent MC &amp; Alkyd Thickeners
                </Link>

                <div className="my-1 border-t border-slate-100" />
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Lab Guide &amp; Bench Helpers
                </div>
                {onLabGuideTabSelect ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onLabGuideTabSelect("troubleshooting");
                        setOpenMenu(null);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium cursor-pointer"
                    >
                      <Wrench className="w-3.5 h-3.5 text-amber-600" />
                      Troubleshooting &amp; Fixes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLabGuideTabSelect("correction");
                        setOpenMenu(null);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium cursor-pointer"
                    >
                      <FlaskConical className="w-3.5 h-3.5 text-teal-600" />
                      Mid-Batch DELTA-S Fix
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLabGuideTabSelect("glossary");
                        setOpenMenu(null);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-sky-600" />
                      Newbie Lab Glossary
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/lab-guide?tab=troubleshooting"
                      onClick={() => setOpenMenu(null)}
                      className="px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium"
                    >
                      <Wrench className="w-3.5 h-3.5 text-amber-600" />
                      Troubleshooting &amp; Fixes
                    </Link>
                    <Link
                      href="/lab-guide?tab=correction"
                      onClick={() => setOpenMenu(null)}
                      className="px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium"
                    >
                      <FlaskConical className="w-3.5 h-3.5 text-teal-600" />
                      Mid-Batch DELTA-S Fix
                    </Link>
                    <Link
                      href="/lab-guide?tab=glossary"
                      onClick={() => setOpenMenu(null)}
                      className="px-3 py-2 hover:bg-slate-100 flex items-center gap-2 font-medium"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-sky-600" />
                      Newbie Lab Glossary
                    </Link>
                  </>
                )}
                <div className="my-1 border-t border-slate-100" />
                <Link
                  href="/non-ionic-agents"
                  onClick={() => setOpenMenu(null)}
                  className={`px-3 py-2 hover:bg-emerald-50 flex items-center gap-2 font-semibold text-emerald-800 ${
                    activeSection === "non-ionic" ? "bg-emerald-50" : ""
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5 text-emerald-600" />
                  Non-Ionic Wetters (Optional Buy Guide)
                </Link>
              </div>
            )}
          </div>

          {/* References Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "refs" ? null : "refs"))}
              className={pillClass(
                activeSection === "patent-book" ||
                  activeSection === "viscosity-docs" ||
                  activeSection === "pdfs",
                "text-sky-300 hover:text-white hover:bg-sky-700/50"
              )}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Patents &amp; PDFs
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>

            {openMenu === "refs" && (
              <div className="absolute right-0 mt-1.5 w-72 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Patents, Viscosity &amp; PDFs
                </div>
                <Link
                  href="/patent-book?tab=akzo"
                  onClick={() => setOpenMenu(null)}
                  className="px-3 py-2 hover:bg-emerald-50 flex items-start gap-2"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-950">Formulation Guide (Patents &amp; Suppliers)</div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      Akzo Nobel · Valspar · Lorama · Glidden · Suppliers
                    </div>
                  </div>
                </Link>
                <Link
                  href="/viscosity-docs"
                  onClick={() => setOpenMenu(null)}
                  className="px-3 py-2 hover:bg-teal-50 flex items-start gap-2"
                >
                  <BookOpen className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-teal-900">Viscosity &amp; Dispenser Study Guide (8 PDFs)</div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      Akzo · Valspar · Sherwin · R&amp;H · Glidden · COROB · SANTINT · ViscoQC
                    </div>
                  </div>
                </Link>
                <div className="my-1 border-t border-slate-100" />
                <Link
                  href="/pdfs"
                  onClick={() => setOpenMenu(null)}
                  className="px-3 py-2 hover:bg-sky-50 flex items-center gap-2 font-bold text-sky-900"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-600" />
                  PDF Library &amp; Source Docs (65)
                </Link>
              </div>
            )}
          </div>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer Menu (< lg) */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-900 px-3 py-3 space-y-3 max-h-[80vh] overflow-y-auto">
          <div className="space-y-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "home")}
            >
              <Home className="w-4 h-4 shrink-0" /> Home
            </Link>
            <Link
              href="/viscosity-guide"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "viscosity-guide")}
            >
              <Activity className="w-4 h-4 shrink-0 text-indigo-300" /> Viscosity &amp; Pumpability Guide
            </Link>
            <Link
              href="/raw-materials"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "raw-materials")}
            >
              <Package className="w-4 h-4 shrink-0 text-amber-300" /> Raw Materials &amp; Lots Registry
            </Link>
            <Link
              href="/experiments"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "experiments")}
            >
              <ClipboardCheck className="w-4 h-4 shrink-0 text-cyan-300" /> Lab Experiments Database
            </Link>
            <Link
              href="/commercial-colorants"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "commercial-colorants")}
            >
              <Sparkles className="w-4 h-4 shrink-0 text-rose-300" /> Commercial Machine Colorants
            </Link>
          </div>

          <div className="border-t border-slate-800 pt-2.5 space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Pidifine Machine MC
            </div>
            <Link
              href="/pidifine-extender"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "pidifine-extender")}
            >
              <Layers className="w-4 h-4 shrink-0 text-emerald-300" /> Pidifine + Extender Base
            </Link>
            <Link
              href="/pidifine-1pct"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "pidifine-1pct")}
            >
              <Droplets className="w-4 h-4 shrink-0 text-emerald-300" /> Pidifine 1% Pigment Paste
            </Link>
            <Link
              href="/pidifine-studio"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "pidifine-studio")}
            >
              <FlaskConical className="w-4 h-4 shrink-0 text-emerald-300" /> Pidifine Studio
            </Link>
          </div>

          <div className="border-t border-slate-800 pt-2.5 space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Direct MC Raw Pigment Grind
            </div>
            {renderHomeNav("studio", "studio", "Formulator Studio", FlaskConical, true)}
            <Link
              href="/mixing"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-amber-200 hover:bg-slate-800"
            >
              <FlaskConical className="w-3.5 h-3.5 shrink-0" /> Mixing &amp; Grinding (0→100)
            </Link>
            <Link
              href="/formulations"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-teal-200 hover:bg-slate-800"
            >
              <Layers className="w-3.5 h-3.5 shrink-0" /> Formulations (All Patents)
            </Link>
            <Link
              href="/two-base"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(activeSection === "two-base")}
            >
              <Layers className="w-4 h-4 shrink-0 text-teal-300" /> Own Two-Base System
            </Link>
            {renderHomeNav("rulebook", "rulebook", "Rulebook & COAs", BookOpen, true)}
          </div>

          <div className="border-t border-slate-800 pt-2.5 space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              More — QC, Thickeners &amp; Lab Guide
            </div>
            {renderHomeNav("qc", "qc", `Lab QC & Log (${qcCount})`, ClipboardCheck, true)}
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-300 hover:bg-slate-800"
            >
              <IndianRupee className="w-3.5 h-3.5 shrink-0" /> Raw Material &amp; Paste Pricing (₹/kg)
            </Link>
            <Link
              href="/surfactants"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-teal-200 hover:bg-slate-800"
            >
              <Droplets className="w-3.5 h-3.5 shrink-0" /> Surfactants, Wetting &amp; Dispersants
            </Link>
            <Link
              href="/thickeners"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-sky-200 hover:bg-slate-800"
            >
              <Beaker className="w-3.5 h-3.5 shrink-0" /> Thickeners (Water vs. Solvent)
            </Link>
            <Link
              href="/defoamers"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-indigo-200 hover:bg-slate-800"
            >
              <Droplets className="w-3.5 h-3.5 shrink-0" /> Defoamers (Water vs. Solvent)
            </Link>
            <Link
              href="/viscoqc-300"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-emerald-200 hover:bg-slate-800"
            >
              <Gauge className="w-3.5 h-3.5 shrink-0" /> ViscoQC 300, Spindles &amp; Krebs (KU)
            </Link>
            <Link
              href="/viscoqc-database"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-indigo-200 hover:bg-slate-800"
            >
              <Database className="w-3.5 h-3.5 shrink-0" /> ViscoQC Bulk Capture &amp; DB
            </Link>
            <Link
              href="/solvent-mc"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-orange-200 hover:bg-slate-800"
            >
              <Flame className="w-3.5 h-3.5 shrink-0" /> Solvent MC &amp; Alkyd Thickeners
            </Link>
            <Link
              href="/lab-guide?tab=troubleshooting"
              onClick={() => {
                setMobileOpen(false);
                if (onLabGuideTabSelect) onLabGuideTabSelect("troubleshooting");
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-amber-200 hover:bg-slate-800"
            >
              <Wrench className="w-3.5 h-3.5 shrink-0" /> Troubleshooting &amp; Fixes
            </Link>
            <Link
              href="/lab-guide?tab=correction"
              onClick={() => {
                setMobileOpen(false);
                if (onLabGuideTabSelect) onLabGuideTabSelect("correction");
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <FlaskConical className="w-3.5 h-3.5 shrink-0" /> Mid-Batch DELTA-S Fix
            </Link>
            <Link
              href="/lab-guide?tab=glossary"
              onClick={() => {
                setMobileOpen(false);
                if (onLabGuideTabSelect) onLabGuideTabSelect("glossary");
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" /> Newbie Lab Glossary
            </Link>
            <Link
              href="/non-ionic-agents"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-300 hover:bg-slate-800"
            >
              <Droplets className="w-3.5 h-3.5 shrink-0" /> Non-Ionic Wetters (India Buy Guide)
            </Link>
          </div>

          <div className="border-t border-slate-800 pt-2.5 space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Patents &amp; PDF Library
            </div>
            <Link
              href="/patent-book?tab=akzo"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-teal-200 hover:bg-slate-800"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" /> Formulation Guide (Akzo, Valspar, Lorama, Glidden, Suppliers)
            </Link>
            <Link
              href="/viscosity-docs"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-amber-200 hover:bg-slate-800"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" /> Viscosity &amp; Dispenser Study Guide (8 Docs)
            </Link>
            <Link
              href="/pdfs"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-sky-300 hover:bg-slate-800"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" /> PDF Library &amp; Source Docs (65)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
