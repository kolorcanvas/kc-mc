"use client";

import { useEffect, useMemo, useState } from "react";
import AppNavbar from "./AppNavbar";
import {
  getPricingCategoryLabel,
  inferOriginalCompany,
  PRICING_CATEGORIES,
  PRICING_SOURCE_DOCS,
  type MaterialPriceRecord,
  type PricingCategory,
} from "@/lib/pricingData";
import {
  AlertTriangle,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  ExternalLink,
  IndianRupee,
  Layers,
  ListFilter,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

type StatusFilter = "ALL" | "QUOTED" | "PENDING";
type GroupMode = "category" | "company" | "flat";

const PREFERRED_COMPANY_ORDER = [
  "Pidilite (Pidifine)",
  "Elementis",
  "Harmony Additives",
  "BYK",
  "Evonik",
  "Delta Specialties",
  "BASF",
  "ADD Additives",
  "Himadri / Orion",
  "Borchers / Specialty",
  "Hawk / Silveron",
  "Micron Talc",
];

export default function PricingView() {
  const [items, setItems] = useState<MaterialPriceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | PricingCategory>("ALL");
  const [companyFilter, setCompanyFilter] = useState<string>("ALL");
  const [groupMode, setGroupMode] = useState<GroupMode>("category");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [query, setQuery] = useState("");

  // Inline row editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    baseRatePerKg: string;
    gstPct: string;
    packSizeKg: string;
    packNote: string;
    originalCompany: string;
    supplier: string;
    invoiceOrRef: string;
    quotedDate: string;
    notes: string;
  } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  // Add new item modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    code: "",
    name: "",
    category: "Dispersant & Wetting" as PricingCategory,
    originalCompany: "",
    pigmentOrSpec: "",
    supplier: "Rangsangam Inc / Local Supplier",
    packSizeKg: "25",
    packNote: "25 kg pack",
    baseRatePerKg: "",
    gstPct: "18",
    invoiceOrRef: "",
    quotedDate: "",
    notes: "",
  });
  const [creating, setCreating] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/pricing");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load pricing database");
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load pricing");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setAddForm((prev) =>
      prev.quotedDate ? prev : { ...prev, quotedDate: new Date().toISOString().slice(0, 10) }
    );
    void loadItems();
  }, []);

  const companyStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) continue;
      const comp = inferOriginalCompany(item);
      counts.set(comp, (counts.get(comp) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        const idxA = PREFERRED_COMPANY_ORDER.indexOf(a.name);
        const idxB = PREFERRED_COMPANY_ORDER.indexOf(b.name);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return b.count - a.count || a.name.localeCompare(b.name);
      });
  }, [items, categoryFilter]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      const company = inferOriginalCompany(item);
      if (companyFilter !== "ALL" && company !== companyFilter) return false;
      const isQuoted = item.baseRatePerKg !== null && item.baseRatePerKg > 0;
      if (statusFilter === "QUOTED" && !isQuoted) return false;
      if (statusFilter === "PENDING" && isQuoted) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        getPricingCategoryLabel(item.category).toLowerCase().includes(q) ||
        company.toLowerCase().includes(q) ||
        item.pigmentOrSpec.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q) ||
        item.invoiceOrRef.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [items, categoryFilter, companyFilter, statusFilter, query]);

  const groupedSections = useMemo(() => {
    if (groupMode === "flat") {
      return [
        {
          key: "all",
          title: "All Matching Materials",
          badge: `${filteredItems.length} items`,
          rows: filteredItems,
        },
      ];
    }

    if (groupMode === "category") {
      return PRICING_CATEGORIES.map((cat) => {
        const rows = filteredItems
          .filter((item) => item.category === cat)
          .sort((a, b) => a.code.localeCompare(b.code));
        return {
          key: `cat:${cat}`,
          title: getPricingCategoryLabel(cat),
          categoryKey: cat,
          rows,
        };
      }).filter((sec) => sec.rows.length > 0);
    }

    // groupMode === "company"
    const byComp = new Map<string, MaterialPriceRecord[]>();
    for (const item of filteredItems) {
      const comp = inferOriginalCompany(item);
      const list = byComp.get(comp) ?? [];
      list.push(item);
      byComp.set(comp, list);
    }
    return Array.from(byComp.entries())
      .sort(([a, listA], [b, listB]) => {
        const idxA = PREFERRED_COMPANY_ORDER.indexOf(a);
        const idxB = PREFERRED_COMPANY_ORDER.indexOf(b);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return listB.length - listA.length || a.localeCompare(b);
      })
      .map(([comp, rows]) => {
        const catRank = new Map(PRICING_CATEGORIES.map((c, idx) => [c, idx]));
        const sorted = [...rows].sort(
          (a, b) =>
            (catRank.get(a.category) ?? 99) - (catRank.get(b.category) ?? 99) ||
            a.code.localeCompare(b.code)
        );
        return {
          key: `comp:${comp}`,
          title: comp,
          rows: sorted,
        };
      });
  }, [filteredItems, groupMode]);

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const stats = useMemo(() => {
    const total = items.length;
    const quoted = items.filter((i) => i.baseRatePerKg !== null && i.baseRatePerKg > 0).length;
    const pidifineTotal = items.filter((i) => i.category === "Pidifine Paste").length;
    const pidifineQuoted = items.filter(
      (i) => i.category === "Pidifine Paste" && i.baseRatePerKg !== null && i.baseRatePerKg > 0
    ).length;
    return { total, quoted, pending: total - quoted, pidifineTotal, pidifineQuoted };
  }, [items]);

  const startEdit = (item: MaterialPriceRecord) => {
    setEditingId(item._id || item.slug);
    setEditDraft({
      baseRatePerKg: item.baseRatePerKg !== null ? String(item.baseRatePerKg) : "",
      gstPct: String(item.gstPct ?? 18),
      packSizeKg: item.packSizeKg !== null ? String(item.packSizeKg) : "",
      packNote: item.packNote || "",
      originalCompany: inferOriginalCompany(item),
      supplier: item.supplier || "",
      invoiceOrRef: item.invoiceOrRef || "",
      quotedDate: item.quotedDate || new Date().toISOString().slice(0, 10),
      notes: item.notes || "",
    });
  };

  const saveEdit = async (item: MaterialPriceRecord) => {
    if (!editDraft) return;
    const id = item._id || item.slug;
    setSavingId(id);
    setError(null);
    try {
      const parsedRate =
        editDraft.baseRatePerKg.trim() === "" ? null : Number(editDraft.baseRatePerKg);
      const parsedGst = editDraft.gstPct.trim() === "" ? 18 : Number(editDraft.gstPct);
      const parsedPack =
        editDraft.packSizeKg.trim() === "" ? null : Number(editDraft.packSizeKg);

      const res = await fetch(`/api/pricing/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseRatePerKg: parsedRate,
          gstPct: parsedGst,
          packSizeKg: parsedPack,
          packNote: editDraft.packNote,
          originalCompany: editDraft.originalCompany,
          supplier: editDraft.supplier,
          invoiceOrRef: editDraft.invoiceOrRef,
          quotedDate: editDraft.quotedDate,
          notes: editDraft.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update rate");
      setItems((prev) => prev.map((r) => ((r._id || r.slug) === id ? data.item : r)));
      setEditingId(null);
      setEditDraft(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save price");
    } finally {
      setSavingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: addForm.code,
          name: addForm.name,
          category: addForm.category,
          originalCompany: addForm.originalCompany,
          pigmentOrSpec: addForm.pigmentOrSpec,
          supplier: addForm.supplier,
          packSizeKg: addForm.packSizeKg ? Number(addForm.packSizeKg) : null,
          packNote: addForm.packNote,
          baseRatePerKg: addForm.baseRatePerKg ? Number(addForm.baseRatePerKg) : null,
          gstPct: addForm.gstPct ? Number(addForm.gstPct) : 18,
          invoiceOrRef: addForm.invoiceOrRef,
          quotedDate: addForm.quotedDate,
          notes: addForm.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add material");
      setItems((prev) => [data.item, ...prev]);
      setShowAddModal(false);
      setAddForm({
        code: "",
        name: "",
        category: "Dispersant & Wetting",
        originalCompany: "",
        pigmentOrSpec: "",
        supplier: "Rangsangam Inc / Local Supplier",
        packSizeKg: "25",
        packNote: "25 kg pack",
        baseRatePerKg: "",
        gstPct: "18",
        invoiceOrRef: "",
        quotedDate: new Date().toISOString().slice(0, 10),
        notes: "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create item");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (item: MaterialPriceRecord) => {
    const id = item._id || item.slug;
    if (!confirm(`Delete price entry "${item.code} — ${item.name}"?`)) return;
    setError(null);
    try {
      const res = await fetch(`/api/pricing/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete");
      }
      setItems((prev) => prev.filter((r) => (r._id || r.slug) !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete entry");
    }
  };

  const formatInr = (val: number | null) => {
    if (val === null || !Number.isFinite(val)) return "—";
    return `₹${val.toLocaleString("en-IN", { minimumFractionDigits: val % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
  };

  const categoryBadgeColor = (cat: PricingCategory) => {
    switch (cat) {
      case "Pidifine Paste":
        return "bg-emerald-100 text-emerald-900 border-emerald-300";
      case "Dispersant & Wetting":
        return "bg-teal-100 text-teal-900 border-teal-300";
      case "Defoamer":
        return "bg-indigo-100 text-indigo-900 border-indigo-300";
      case "Thickener & Clay":
        return "bg-sky-100 text-sky-900 border-sky-300";
      case "Pigment & Extender":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "Slip & Surface Additive":
        return "bg-purple-100 text-purple-900 border-purple-300";
      default:
        return "bg-slate-100 text-slate-800 border-slate-300";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AppNavbar
        activeSection="pricing"
        subtitle="Raw Material & Pidifine Paste Pricing · Live Editable MongoDB Register (₹/kg + GST)"
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Hero & KPIs */}
        <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                <IndianRupee className="w-3.5 h-3.5" />
                Raw Material &amp; Pigment Paste Cost Register
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
                Raw Materials, Additives &amp; Pidifine Paste Pricing Sheet (₹/kg + GST)
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Central MongoDB-backed price tracker pre-loaded with your{" "}
                <strong>Rangsangam Inc</strong> Pidifine tax invoices, handwritten{" "}
                <strong>Elementis / BYK / Himadri</strong> quote sheet, direct dispersant &amp;
                defoamer quotes, plus all remaining Pidifine pigment pastes &amp; lab inputs ready
                for inline updates.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Raw Material / Paste
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-slate-400">
                Total Tracked Items
              </div>
              <div className="text-xl font-extrabold text-white mt-0.5">{stats.total}</div>
              <div className="text-[11px] text-slate-300">Pastes + Chemicals + Fillers</div>
            </div>
            <div className="bg-emerald-950/70 border border-emerald-700/60 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-emerald-300">
                Quoted / Invoiced
              </div>
              <div className="text-xl font-extrabold text-white mt-0.5">{stats.quoted}</div>
              <div className="text-[11px] text-emerald-200">With ₹/kg + GST rates</div>
            </div>
            <div className="bg-amber-950/60 border border-amber-700/60 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-amber-300">
                Pending Quotes
              </div>
              <div className="text-xl font-extrabold text-white mt-0.5">{stats.pending}</div>
              <div className="text-[11px] text-amber-200">Click Edit on row to fill ₹/kg</div>
            </div>
            <div className="bg-sky-950/70 border border-sky-700/60 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase text-sky-300">
                Pidifine Pastes Covered
              </div>
              <div className="text-xl font-extrabold text-white mt-0.5">
                {stats.pidifineQuoted} / {stats.pidifineTotal}
              </div>
              <div className="text-[11px] text-sky-200">P722, P783, P791, P748 priced</div>
            </div>
          </div>
        </section>

        {/* Source Invoices & Sheet Reference Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PRICING_SOURCE_DOCS.map((doc) => (
            <div
              key={doc.path}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-2 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-900 border border-teal-200">
                    {doc.badge}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">{doc.supplier}</span>
                </div>
                <div className="font-bold text-slate-900 text-sm">{doc.title}</div>
                <p className="text-slate-600 leading-relaxed">{doc.summary}</p>
              </div>
              <a
                href={encodeURI(doc.path)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-teal-700 text-white font-semibold px-3 py-1.5 rounded-lg transition mt-1"
              >
                <BookOpen className="w-3.5 h-3.5" /> Open Original Document{" "}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-900 rounded-xl px-4 py-3 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filter & Grouping Bar */}
        <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          {/* Group-By View Selector + Status + Search */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-teal-700" />
                Separate / Group By:
              </span>
              <div className="flex flex-wrap bg-slate-100 p-1 rounded-lg text-xs gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setGroupMode("category");
                    setCollapsedGroups({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold cursor-pointer transition ${
                    groupMode === "category"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-200/70"
                  }`}
                >
                  <ListFilter className="w-3.5 h-3.5" />
                  Category Sections (Surfactants, Defoamers...)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGroupMode("company");
                    setCollapsedGroups({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold cursor-pointer transition ${
                    groupMode === "company"
                      ? "bg-indigo-700 text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-200/70"
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  Original Company (Harmony, Elementis, Pidifine...)
                </button>
                <button
                  type="button"
                  onClick={() => setGroupMode("flat")}
                  className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer transition ${
                    groupMode === "flat"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Flat List
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-slate-100 p-1 rounded-lg text-xs">
                {(
                  [
                    { id: "ALL", label: "All" },
                    { id: "QUOTED", label: "Quoted Only" },
                    { id: "PENDING", label: "Pending Quote" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStatusFilter(s.id)}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      statusFilter === s.id
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search P 722, Harmony, Elementis..."
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 w-60"
                />
              </div>
            </div>
          </div>

          {/* Row 1: Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wide text-slate-500 mr-1">
              Category:
            </span>
            <button
              type="button"
              onClick={() => setCategoryFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                categoryFilter === "ALL"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All ({items.length})
            </button>
            {PRICING_CATEGORIES.map((cat) => {
              const cnt = items.filter((i) => i.category === cat).length;
              if (cnt === 0) return null;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-teal-700 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {getPricingCategoryLabel(cat)} ({cnt})
                </button>
              );
            })}
          </div>

          {/* Row 2: Original Company Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="text-[10.5px] font-bold uppercase tracking-wide text-indigo-800 mr-1 flex items-center gap-1">
              <Building2 className="w-3 h-3" />
              Original Company:
            </span>
            <button
              type="button"
              onClick={() => setCompanyFilter("ALL")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                companyFilter === "ALL"
                  ? "bg-indigo-700 text-white border-indigo-700"
                  : "bg-indigo-50/50 text-indigo-950 border-indigo-200 hover:bg-indigo-100"
              }`}
            >
              All Companies
            </button>
            {companyStats.map((comp) => (
              <button
                key={comp.name}
                type="button"
                onClick={() =>
                  setCompanyFilter((prev) => (prev === comp.name ? "ALL" : comp.name))
                }
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                  companyFilter === comp.name
                    ? "bg-indigo-700 text-white border-indigo-700"
                    : "bg-white text-slate-700 border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/40"
                }`}
              >
                {comp.name} ({comp.count})
              </button>
            ))}
          </div>
        </section>

        {/* Master Pricing Table (Separated Sections or Grouped by Company) */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-300" />
              Raw Materials &amp; Pigment Pastes Price List ({filteredItems.length} rows ·{" "}
              {groupedSections.length}{" "}
              {groupMode === "company"
                ? "companies"
                : groupMode === "category"
                  ? "categories"
                  : "view"}
              )
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
              {groupedSections.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setCollapsedGroups({})}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                  >
                    Expand All
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next: Record<string, boolean> = {};
                      groupedSections.forEach((s) => {
                        next[s.key] = true;
                      });
                      setCollapsedGroups(next);
                    }}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                  >
                    Collapse All
                  </button>
                </>
              )}
              <span>
                Click <strong>Edit</strong> on any row to update ₹/kg, GST %, Brand, or Supplier
              </span>
            </div>
          </div>

          {loading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
              Loading raw material &amp; pigment paste pricing...
            </div>
          ) : groupedSections.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No materials match the selected category / company / search filters.
            </div>
          ) : (
            <div className="divide-y-4 divide-slate-200">
              {groupedSections.map((sec) => {
                const isCollapsed = Boolean(collapsedGroups[sec.key]);
                const quotedCount = sec.rows.filter(
                  (r) => r.baseRatePerKg !== null && r.baseRatePerKg > 0
                ).length;

                return (
                  <div key={sec.key}>
                    {groupMode !== "flat" && (
                      <button
                        type="button"
                        onClick={() => toggleGroup(sec.key)}
                        className={`w-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer border-b transition ${
                          groupMode === "company"
                            ? "bg-indigo-50/80 hover:bg-indigo-100/70 border-indigo-200"
                            : "bg-teal-50/70 hover:bg-teal-100/60 border-teal-200"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {isCollapsed ? (
                            <ChevronRight className="w-4 h-4 text-slate-600" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-600" />
                          )}
                          {groupMode === "company" && (
                            <Building2 className="w-4 h-4 text-indigo-700" />
                          )}
                          <span className="text-sm font-extrabold text-slate-900">
                            {sec.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-white border border-slate-300 text-[11px] font-bold text-slate-700">
                            {sec.rows.length} {sec.rows.length === 1 ? "item" : "items"}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-[11px] font-bold text-emerald-900">
                            {quotedCount} quoted
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {isCollapsed ? "Click to expand" : "Click to collapse"}
                        </span>
                      </button>
                    )}

                    {!isCollapsed && (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[1080px] text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 text-left">
                              <th className="py-2 px-3 w-[21%]">Code &amp; Material Name</th>
                              <th className="py-2 px-3 w-[13%]">Category</th>
                              <th className="py-2 px-3 w-[17%]">Original Company &amp; Supplier</th>
                              <th className="py-2 px-3 text-right w-[9%]">Base ₹/kg</th>
                              <th className="py-2 px-3 text-right w-[6%]">GST</th>
                              <th className="py-2 px-3 text-right w-[10%]">Incl. GST ₹/kg</th>
                              <th className="py-2 px-3 text-right w-[9%]">Pack Total</th>
                              <th className="py-2 px-3 w-[15%]">Ref / Date / Notes</th>
                              <th className="py-2 px-3 text-right w-[10%]">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 align-top">
                            {sec.rows.map((item) => {
                              const rowId = item._id || item.slug;
                              const isEditing = editingId === rowId;
                              const isSaving = savingId === rowId;
                              const companyName = inferOriginalCompany(item);
                              const landedPerKg =
                                item.baseRatePerKg !== null
                                  ? item.baseRatePerKg * (1 + (item.gstPct ?? 18) / 100)
                                  : null;
                              const packTotal =
                                landedPerKg !== null && item.packSizeKg !== null
                                  ? landedPerKg * item.packSizeKg
                                  : null;

                              if (isEditing && editDraft) {
                                return (
                                  <tr key={rowId} className="bg-amber-50/70">
                                    <td className="py-2.5 px-3">
                                      <div className="font-bold text-slate-900">{item.code}</div>
                                      <div className="text-[11px] text-slate-700">{item.name}</div>
                                      <div className="text-[10px] text-slate-500 mt-0.5">
                                        {item.pigmentOrSpec}
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-3">
                                      <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${categoryBadgeColor(
                                          item.category
                                        )}`}
                                      >
                                        {getPricingCategoryLabel(item.category)}
                                      </span>
                                    </td>
                                    <td className="py-2.5 px-3 space-y-1">
                                      <input
                                        type="text"
                                        list="original-company-options"
                                        value={editDraft.originalCompany}
                                        onChange={(e) =>
                                          setEditDraft({
                                            ...editDraft,
                                            originalCompany: e.target.value,
                                          })
                                        }
                                        placeholder="Original Company (e.g. Elementis)"
                                        className="w-full px-2 py-1 border border-indigo-400 rounded bg-white text-xs font-bold text-indigo-950"
                                      />
                                      <input
                                        type="text"
                                        value={editDraft.supplier}
                                        onChange={(e) =>
                                          setEditDraft({ ...editDraft, supplier: e.target.value })
                                        }
                                        placeholder="Dealer / Supplier"
                                        className="w-full px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                                      />
                                      <div className="flex gap-1">
                                        <input
                                          type="number"
                                          step="0.01"
                                          value={editDraft.packSizeKg}
                                          onChange={(e) =>
                                            setEditDraft({
                                              ...editDraft,
                                              packSizeKg: e.target.value,
                                            })
                                          }
                                          placeholder="Pack kg"
                                          className="w-20 px-2 py-1 border border-slate-300 rounded bg-white text-xs font-mono"
                                        />
                                        <input
                                          type="text"
                                          value={editDraft.packNote}
                                          onChange={(e) =>
                                            setEditDraft({ ...editDraft, packNote: e.target.value })
                                          }
                                          placeholder="Pack note"
                                          className="flex-1 px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                                        />
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-3 text-right">
                                      <input
                                        type="number"
                                        step="0.01"
                                        value={editDraft.baseRatePerKg}
                                        onChange={(e) =>
                                          setEditDraft({
                                            ...editDraft,
                                            baseRatePerKg: e.target.value,
                                          })
                                        }
                                        placeholder="₹/kg"
                                        className="w-24 px-2 py-1 border border-teal-500 rounded bg-white text-xs font-mono font-bold text-right"
                                      />
                                    </td>
                                    <td className="py-2.5 px-3 text-right">
                                      <input
                                        type="number"
                                        step="0.5"
                                        value={editDraft.gstPct}
                                        onChange={(e) =>
                                          setEditDraft({ ...editDraft, gstPct: e.target.value })
                                        }
                                        className="w-14 px-1.5 py-1 border border-slate-300 rounded bg-white text-xs font-mono text-right"
                                      />
                                    </td>
                                    <td className="py-2.5 px-3 text-right font-mono text-emerald-900 font-bold">
                                      {editDraft.baseRatePerKg
                                        ? formatInr(
                                            Number(editDraft.baseRatePerKg) *
                                              (1 + (Number(editDraft.gstPct) || 0) / 100)
                                          )
                                        : "—"}
                                    </td>
                                    <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                                      {editDraft.baseRatePerKg && editDraft.packSizeKg
                                        ? formatInr(
                                            Number(editDraft.baseRatePerKg) *
                                              (1 + (Number(editDraft.gstPct) || 0) / 100) *
                                              Number(editDraft.packSizeKg)
                                          )
                                        : "—"}
                                    </td>
                                    <td className="py-2.5 px-3 space-y-1">
                                      <input
                                        type="text"
                                        value={editDraft.invoiceOrRef}
                                        onChange={(e) =>
                                          setEditDraft({
                                            ...editDraft,
                                            invoiceOrRef: e.target.value,
                                          })
                                        }
                                        placeholder="Invoice / Quote Ref"
                                        className="w-full px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                                      />
                                      <input
                                        type="date"
                                        value={editDraft.quotedDate}
                                        onChange={(e) =>
                                          setEditDraft({ ...editDraft, quotedDate: e.target.value })
                                        }
                                        className="w-full px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                                      />
                                      <input
                                        type="text"
                                        value={editDraft.notes}
                                        onChange={(e) =>
                                          setEditDraft({ ...editDraft, notes: e.target.value })
                                        }
                                        placeholder="Notes"
                                        className="w-full px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                                      />
                                    </td>
                                    <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
                                      <button
                                        type="button"
                                        disabled={isSaving}
                                        onClick={() => void saveEdit(item)}
                                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded font-semibold cursor-pointer"
                                      >
                                        {isSaving ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                          <Check className="w-3 h-3" />
                                        )}
                                        Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingId(null);
                                          setEditDraft(null);
                                        }}
                                        className="inline-flex items-center gap-1 bg-slate-200 hover:bg-slate-300 text-slate-800 px-2 py-1 rounded font-semibold cursor-pointer"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </td>
                                  </tr>
                                );
                              }

                              return (
                                <tr key={rowId} className="hover:bg-slate-50">
                                  <td className="py-2.5 px-3">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-mono font-extrabold text-slate-900">
                                        {item.code}
                                      </span>
                                      {item.baseRatePerKg !== null && item.baseRatePerKg > 0 ? (
                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900">
                                          <CheckCircle2 className="w-2.5 h-2.5" /> Quoted
                                        </span>
                                      ) : (
                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                                          Pending Quote
                                        </span>
                                      )}
                                    </div>
                                    <div className="font-semibold text-slate-800 mt-0.5">
                                      {item.name}
                                    </div>
                                    {item.pigmentOrSpec && (
                                      <div className="text-[11px] text-slate-500 mt-0.5">
                                        {item.pigmentOrSpec}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <span
                                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${categoryBadgeColor(
                                        item.category
                                      )}`}
                                    >
                                      {getPricingCategoryLabel(item.category)}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 space-y-0.5">
                                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-950 font-bold text-[10.5px]">
                                      <Building2 className="w-3 h-3 text-indigo-700" />
                                      {companyName}
                                    </div>
                                    <div className="font-medium text-slate-700 text-[11px]">
                                      {item.supplier && item.supplier !== companyName
                                        ? `Via ${item.supplier}`
                                        : item.supplier || "—"}
                                    </div>
                                    <div className="text-[10.5px] text-slate-500">
                                      {item.packSizeKg ? `${item.packSizeKg} kg` : ""}
                                      {item.packNote
                                        ? `${item.packSizeKg ? " · " : ""}${item.packNote}`
                                        : ""}
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-mono font-extrabold text-slate-900">
                                    {formatInr(item.baseRatePerKg)}
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                                    {item.gstPct}%
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-900 bg-emerald-50/40">
                                    {formatInr(landedPerKg)}
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                                    {formatInr(packTotal)}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <div className="text-[11px] font-semibold text-slate-800">
                                      {item.invoiceOrRef || "—"}
                                    </div>
                                    {item.quotedDate && (
                                      <div className="text-[10px] text-slate-500">
                                        {item.quotedDate}
                                      </div>
                                    )}
                                    {item.notes && (
                                      <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                                        {item.notes}
                                      </div>
                                    )}
                                    {item.sourceDocPath && (
                                      <a
                                        href={encodeURI(item.sourceDocPath)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:underline mt-1"
                                      >
                                        Source Doc <ExternalLink className="w-2.5 h-2.5" />
                                      </a>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
                                    <button
                                      type="button"
                                      onClick={() => startEdit(item)}
                                      className="inline-flex items-center gap-1 bg-white border border-slate-300 hover:border-teal-500 hover:bg-teal-50 text-slate-800 px-2.5 py-1 rounded font-semibold cursor-pointer"
                                    >
                                      <Edit3 className="w-3 h-3" /> Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void handleDelete(item)}
                                      title="Delete entry"
                                      className="inline-flex items-center bg-white border border-slate-200 hover:border-red-400 hover:bg-red-50 text-slate-500 hover:text-red-700 p-1.5 rounded cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <datalist id="original-company-options">
          {PREFERRED_COMPANY_ORDER.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </main>

      {/* Add Raw Material / Pigment Paste Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="text-sm font-bold flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-300" />
                Add Raw Material or Pigment Paste Rate
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Code *</label>
                  <input
                    required
                    type="text"
                    value={addForm.code}
                    onChange={(e) => setAddForm({ ...addForm, code: e.target.value })}
                    placeholder="e.g. P 722 or TEGO 810"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category *</label>
                  <select
                    value={addForm.category}
                    onChange={(e) =>
                      setAddForm({ ...addForm, category: e.target.value as PricingCategory })
                    }
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                  >
                    {PRICING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {getPricingCategoryLabel(c)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Material Name *</label>
                  <input
                    required
                    type="text"
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    placeholder="e.g. Pidifine Fast Yellow Fine Paste (PY 74)"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Original Company / Brand
                  </label>
                  <input
                    type="text"
                    list="original-company-options"
                    value={addForm.originalCompany}
                    onChange={(e) => setAddForm({ ...addForm, originalCompany: e.target.value })}
                    placeholder="e.g. Harmony Additives, Elementis, Pidilite (Pidifine)"
                    className="w-full px-3 py-1.5 border border-indigo-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pigment / Spec</label>
                  <input
                    type="text"
                    value={addForm.pigmentOrSpec}
                    onChange={(e) => setAddForm({ ...addForm, pigmentOrSpec: e.target.value })}
                    placeholder="e.g. PY74 · 100% active"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Dealer / Local Supplier
                  </label>
                  <input
                    type="text"
                    value={addForm.supplier}
                    onChange={(e) => setAddForm({ ...addForm, supplier: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Base Rate ₹/kg (Excl. GST)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={addForm.baseRatePerKg}
                    onChange={(e) => setAddForm({ ...addForm, baseRatePerKg: e.target.value })}
                    placeholder="Leave blank if pending"
                    className="w-full px-3 py-1.5 border border-teal-400 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">GST %</label>
                  <input
                    type="number"
                    step="0.5"
                    value={addForm.gstPct}
                    onChange={(e) => setAddForm({ ...addForm, gstPct: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pack Size (kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={addForm.packSizeKg}
                    onChange={(e) => setAddForm({ ...addForm, packSizeKg: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Invoice / Quote Ref</label>
                  <input
                    type="text"
                    value={addForm.invoiceOrRef}
                    onChange={(e) => setAddForm({ ...addForm, invoiceOrRef: e.target.value })}
                    placeholder="e.g. RINC/25-26/..."
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Quoted Date</label>
                  <input
                    type="date"
                    value={addForm.quotedDate}
                    onChange={(e) => setAddForm({ ...addForm, quotedDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Notes</label>
                <input
                  type="text"
                  value={addForm.notes}
                  onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })}
                  placeholder="Dosage, pack type, Ex Godown terms..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white cursor-pointer"
              >
                {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Save Rate Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
