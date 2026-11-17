"use client";

import {
  useMemo,
  useState,
  useTransition,
  type DragEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  QrCode,
  Barcode,
  Printer,
  Download,
  Layers,
  Sparkles,
  ScanLine,
  CheckCircle2,
  AlertTriangle,
  GripVertical,
  Eye,
  EyeOff,
  Terminal,
  Package,
  Boxes,
  ArrowUp,
  ArrowDown,
  Copy,
  Check,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import {
  assignScannedLabelAction,
  generateLabelBatch,
  lookupScannedLabelAction,
  type AssignableCatalogItem,
  type SerializedLabelRecord,
} from "@/features/labels/actions";
import {
  computeDeterministicBarcodeBars,
  computeDeterministicQrMatrix,
  DEFAULT_DESIGNER_ELEMENTS,
  generateZplBatchStream,
  LABEL_SHEET_FORMATS,
  type LabelDesignerElement,
} from "@/features/labels/lib/label-engine";
import { generateLabelsPdfDocument } from "@/features/labels/lib/label-pdf-printer";
import type {
  LabelElementType,
  LabelTypeValue,
  SheetFormatId,
} from "@/features/labels/schemas";

export interface LabelEngineWorkspaceProps {
  initialLabels: SerializedLabelRecord[];
  catalogItems: AssignableCatalogItem[];
  companyName: string;
}

function MiniQrSvg({
  payload,
  sizePx = 42,
}: {
  payload: string;
  sizePx?: number;
}) {
  const matrix = useMemo(
    () => computeDeterministicQrMatrix(payload, 21),
    [payload]
  );

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox="0 0 21 21"
      className="shrink-0 bg-white p-0.5 rounded-[2px] border border-slate-300"
      aria-label="QR Code"
    >
      {matrix.map((row, rIdx) =>
        row.map((cell, cIdx) =>
          cell ? (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx}
              y={rIdx}
              width={1.03}
              height={1.03}
              fill="#0f172a"
            />
          ) : null
        )
      )}
    </svg>
  );
}

function MiniBarcodeSvg({
  code,
  heightPx = 18,
}: {
  code: string;
  heightPx?: number;
}) {
  const bars = useMemo(() => computeDeterministicBarcodeBars(code), [code]);
  const totalUnits = useMemo(
    () => bars.reduce((acc, v) => acc + v, 0),
    [bars]
  );

  const positions = useMemo(() => {
    const rects: { x: number; w: number }[] = [];
    let cursor = 0;
    bars.forEach((w, idx) => {
      if (idx % 2 === 0) {
        rects.push({ x: cursor, w });
      }
      cursor += w;
    });
    return rects;
  }, [bars]);

  return (
    <svg
      viewBox={`0 0 ${totalUnits} ${heightPx}`}
      className="w-full h-4 bg-white px-0.5 rounded-[1px]"
      preserveAspectRatio="none"
      aria-label="1D Barcode"
    >
      {positions.map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x}
          y={0}
          width={bar.w}
          height={heightPx}
          fill="#0f172a"
        />
      ))}
    </svg>
  );
}

export function LabelEngineWorkspaceClient({
  initialLabels,
  catalogItems,
  companyName,
}: LabelEngineWorkspaceProps) {
  const [labels, setLabels] = useState<SerializedLabelRecord[]>(initialLabels);
  const [isPending, startTransition] = useTransition();

  // Batch Generation Controls
  const [batchType, setBatchType] = useState<LabelTypeValue>("ITEM");
  const [batchQuantity, setBatchQuantity] = useState<number>(24);
  const [sheetFormat, setSheetFormat] =
    useState<SheetFormatId>("AVERY_A4_3X8");
  const [productNamePlaceholder, setProductNamePlaceholder] =
    useState<string>("");

  // Mini Drag & Drop Designer State
  const [elements, setElements] = useState<LabelDesignerElement[]>(() =>
    DEFAULT_DESIGNER_ELEMENTS.map((el) => ({ ...el }))
  );
  const [draggedId, setDraggedId] = useState<LabelElementType | null>(null);
  const [showCutGuides, setShowCutGuides] = useState<boolean>(true);
  const [previewMode, setPreviewMode] = useState<"A4_SHEET" | "SINGLE_ZOOM" | "ZPL_CODE">(
    "A4_SHEET"
  );
  const [copiedZpl, setCopiedZpl] = useState<boolean>(false);

  // Stick & Scan State
  const [scanCodeInput, setScanCodeInput] = useState<string>(
    initialLabels.find((l) => l.status === "UNASSIGNED")?.code ??
      "ITM-2026-00001"
  );
  const [scannedPromptLabel, setScannedPromptLabel] =
    useState<SerializedLabelRecord | null>(() => {
      const firstUnassigned = initialLabels.find(
        (l) => l.status === "UNASSIGNED"
      );
      return firstUnassigned ?? null;
    });
  const [selectedCatalogKey, setSelectedCatalogKey] = useState<string>(
    catalogItems[0] ? `${catalogItems[0].category}:${catalogItems[0].id}` : ""
  );
  const [customAssignedTitle, setCustomAssignedTitle] = useState<string>("");
  const [scanLocation, setScanLocation] = useState<string>(
    "المستودع المركزي عين السبع — الدار البيضاء"
  );

  // Status feedback banner
  const [banner, setBanner] = useState<{
    kind: "ok" | "err" | "prompt";
    text: string;
  } | null>(null);

  const currentFormatSpec = LABEL_SHEET_FORMATS[sheetFormat];

  const activeElementsSorted = useMemo(
    () =>
      [...elements]
        .filter((el) => el.enabled)
        .sort((a, b) => a.order - b.order),
    [elements]
  );

  const activeSet = useMemo(
    () => new Set(activeElementsSorted.map((e) => e.id)),
    [activeElementsSorted]
  );

  const previewLabels = useMemo(() => {
    const filtered = labels.filter((l) => l.type === batchType);
    const source = filtered.length > 0 ? filtered : labels;
    const maxSlots = currentFormatSpec.cols * currentFormatSpec.rows;
    return source.slice(0, maxSlots);
  }, [labels, batchType, currentFormatSpec]);

  const liveZplStream = useMemo(
    () =>
      generateZplBatchStream(
        previewLabels.slice(0, 6),
        sheetFormat,
        elements
      ),
    [previewLabels, sheetFormat, elements]
  );

  const unassignedCount = useMemo(
    () => labels.filter((l) => l.status === "UNASSIGNED").length,
    [labels]
  );
  const assignedCount = useMemo(
    () => labels.filter((l) => l.status === "ASSIGNED").length,
    [labels]
  );

  // Drag and drop handlers for Designer Elements
  function handleDragStart(e: DragEvent<HTMLDivElement>, id: LabelElementType) {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  function handleDrop(e: DragEvent<HTMLDivElement>, targetId: LabelElementType) {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }

    setElements((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const fromIndex = sorted.findIndex((item) => item.id === draggedId);
      const toIndex = sorted.findIndex((item) => item.id === targetId);
      if (fromIndex < 0 || toIndex < 0) return prev;

      const updated = [...sorted];
      const [moved] = updated.splice(fromIndex, 1);
      if (!moved) return prev;
      updated.splice(toIndex, 0, moved);
      return updated.map((item, idx) => ({ ...item, order: idx }));
    });
    setDraggedId(null);
  }

  function moveElementOrder(id: LabelElementType, direction: "UP" | "DOWN") {
    setElements((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((item) => item.id === id);
      if (idx < 0) return prev;
      const targetIdx = direction === "UP" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= sorted.length) return prev;

      const copy = [...sorted];
      const temp = copy[idx]!;
      copy[idx] = copy[targetIdx]!;
      copy[targetIdx] = temp;
      return copy.map((el, i) => ({ ...el, order: i }));
    });
  }

  function toggleElementEnabled(id: LabelElementType) {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, enabled: !el.enabled } : el))
    );
  }

  // Generate Batch Action
  function handleGenerateBatchSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner(null);

    startTransition(async () => {
      const res = await generateLabelBatch({
        type: batchType,
        quantity: batchQuantity,
        sheetFormat,
        productNamePlaceholder: productNamePlaceholder.trim() || undefined,
      });

      if (!res.success) {
        setBanner({ kind: "err", text: res.error });
        return;
      }

      setLabels((prev) => [...res.data.labels, ...prev]);
      const firstNew = res.data.labels[0];
      if (firstNew) {
        setScanCodeInput(firstNew.code);
        setScannedPromptLabel(firstNew);
      }

      setBanner({
        kind: "ok",
        text: `تم توليد ${res.data.generatedCount} ملصق (${batchType}) مشفر بـ Crypto UUID وحفظه بحالة UNASSIGNED جاهز للطباعة والمسح!`,
      });
    });
  }

  // Export & Download Millimeter-Exact PDF
  function handleDownloadPdf() {
    const targetList =
      labels.filter((l) => l.type === batchType).slice(0, batchQuantity) ||
      labels.slice(0, 24);

    const doc = generateLabelsPdfDocument({
      labels: targetList.length > 0 ? targetList : labels.slice(0, 24),
      sheetFormat,
      elements,
      companyTitle: companyName.toUpperCase(),
      showCutGuides,
    });

    const filename = `MLAHFNA-LABELS-${batchType}-${sheetFormat}-${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`;
    doc.save(filename);

    setBanner({
      kind: "ok",
      text: `تم تصدير ملف PDF جاهز للطباعة بدقة المليمتر (${currentFormatSpec.pageWidthMm}×${currentFormatSpec.pageHeightMm}mm): ${filename}`,
    });
  }

  // Download ZPL II file for Zebra thermal printers
  function handleDownloadZpl() {
    const blob = new Blob([liveZplStream], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MLAHFNA-ZEBRA-${batchType}-${sheetFormat}.zpl`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCopyZpl() {
    navigator.clipboard.writeText(liveZplStream);
    setCopiedZpl(true);
    setTimeout(() => setCopiedZpl(false), 2000);
  }

  // Step 1 of Stick & Scan: Warehouse Worker Scans Sticker
  function handleScanStickerLookup(codeToScan?: string) {
    const targetCode = (codeToScan ?? scanCodeInput).trim();
    if (!targetCode) return;

    setScanCodeInput(targetCode);
    setBanner(null);

    // Check local state first for instant responsiveness, then verify with Server Action
    const localMatch = labels.find(
      (l) =>
        l.code.toUpperCase() === targetCode.toUpperCase() ||
        l.serialNumber.toUpperCase() === targetCode.toUpperCase() ||
        l.code.toUpperCase().startsWith(targetCode.toUpperCase())
    );

    if (localMatch) {
      setScannedPromptLabel(localMatch);
      if (localMatch.status === "UNASSIGNED") {
        setBanner({
          kind: "prompt",
          text: `تم مسح الملصق الفارغ [${localMatch.code}] بنجاح! السؤال: أي منتج أو دفعة يمثل هذا الملصق؟ اختر المنتج أدناه للربط الفوري.`,
        });
      } else {
        setBanner({
          kind: "ok",
          text: `الملصق [${localMatch.code}] مربوط مسبقاً بـ: ${localMatch.productName} (يمكنك إعادة التعيين إذا لزم الأمر).`,
        });
      }
    }

    startTransition(async () => {
      const res = await lookupScannedLabelAction(targetCode);
      if (!res.success) {
        if (!localMatch) {
          setBanner({ kind: "err", text: res.error });
        }
        return;
      }
      setScannedPromptLabel(res.data.label);
      if (res.data.requiresAssignment) {
        setBanner({
          kind: "prompt",
          text: `تم مسح الملصق الفارغ [${res.data.label.code}] — Which item is this? اختر المنتج أو الدفعة لربطه في قاعدة البيانات.`,
        });
      }
    });
  }

  // Step 2 of Stick & Scan: Link Scanned Sticker to Selected Product/Batch
  function handleAssignScannedSubmit(e: FormEvent) {
    e.preventDefault();
    const targetCode = scannedPromptLabel?.code ?? scanCodeInput.trim();
    if (!targetCode) return;

    const [catType, catId] = selectedCatalogKey.split(":");
    const targetType = (catType || "PRODUCT") as
      | "PRODUCT"
      | "BATCH"
      | "RAW_MATERIAL"
      | "MANUFACTURING_ORDER";

    startTransition(async () => {
      const res = await assignScannedLabelAction({
        code: targetCode,
        targetType,
        productId: targetType === "PRODUCT" ? catId : undefined,
        batchId: targetType === "BATCH" ? catId : undefined,
        rawMaterialId: targetType === "RAW_MATERIAL" ? catId : undefined,
        manufacturingOrderId:
          targetType === "MANUFACTURING_ORDER" ? catId : undefined,
        customProductName: customAssignedTitle.trim() || undefined,
        locationName: scanLocation,
      });

      if (!res.success) {
        setBanner({ kind: "err", text: res.error });
        return;
      }

      setLabels((prev) =>
        prev.map((item) =>
          item.code === res.data.label.code ? res.data.label : item
        )
      );
      setScannedPromptLabel(res.data.label);

      setBanner({
        kind: "ok",
        text: `تم ربط الملصق [${res.data.label.code}] بـ "${res.data.linkedTitle}" وتحديث حالته إلى ASSIGNED في قاعدة البيانات${
          res.data.traceabilityHash
            ? ` (Hash: ${res.data.traceabilityHash})`
            : "!"
        }`,
      });
    });
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 lg:p-8 space-y-6"
    >
      {/* Top Command Bar */}
      <header className="rounded-2xl border border-emerald-500/30 bg-gradient-to-l from-emerald-950/60 via-slate-900 to-slate-950 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
              <QrCode className="h-4 w-4" />
              <span>
                PHASE 7.5 • IN-HOUSE LABEL GENERATION & PDF/ZPL PRINTING ENGINE
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              محرك توليد وتصميم وطباعة الملصقات الذكية (A4 & Zebra ZPL)
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl">
              توليد رموز QR وباركود مشفرة بـ Crypto UUID عالية العشوائية، مع مصمم
              السحب والإفلات، ومعاينة طباعة A4 بدقة المليمتر، ونظام{" "}
              <span className="text-emerald-400 font-semibold">
                Stick & Scan
              </span>{" "}
              لربط الملصقات الفارغة بالمنتجات والكراتين فور مسحها في المستودع.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/traceability"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-white transition"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>غرفة التتبع الكمي</span>
            </Link>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/60 transition cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>تحميل ملف الطباعة PDF (دقة مليمترية)</span>
            </button>
          </div>
        </div>

        {/* KPI Bar */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
            <div className="text-xs text-slate-400">إجمالي الملصقات المشفرة</div>
            <div className="mt-1 text-2xl font-bold text-white">
              {labels.length.toLocaleString()}
            </div>
            <div className="text-[11px] text-emerald-400">
              CSPRNG 128-bit UUID + Prefix
            </div>
          </div>

          <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/20 p-3.5">
            <div className="text-xs text-[#EF4444]">
              ملصقات مطبوعة بانتظار المسح (UNASSIGNED)
            </div>
            <div className="mt-1 text-2xl font-bold text-[#EF4444]">
              {unassignedCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#EF4444]/80">
              جاهزة للصق والمسح (Stick & Scan)
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5">
            <div className="text-xs text-emerald-300">
              ملصقات مربوطة بالمنتجات (ASSIGNED)
            </div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">
              {assignedCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-emerald-300/80">
              موثقة في TraceabilityLog
            </div>
          </div>

          <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/20 p-3.5">
            <div className="text-xs text-[#EF4444]">مقاس الورق المحدد حالياً</div>
            <div className="mt-1 text-lg font-bold text-[#EF4444] truncate">
              {currentFormatSpec.cols}×{currentFormatSpec.rows} ({currentFormatSpec.labelWidthMm}×
              {currentFormatSpec.labelHeightMm}mm)
            </div>
            <div className="text-[11px] text-[#EF4444]/80">
              {currentFormatSpec.pageWidthMm}×{currentFormatSpec.pageHeightMm}mm •{" "}
              {currentFormatSpec.dpi} DPI
            </div>
          </div>
        </div>
      </header>

      {/* Status / Prompt Banner */}
      {banner && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3.5 text-sm flex items-center justify-between gap-3 ${
            banner.kind === "ok"
              ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-200"
              : banner.kind === "prompt"
              ? "border-[#EF4444]/50 bg-[#EF4444]/60 text-[#EF4444]"
              : "border-rose-500/40 bg-rose-950/50 text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {banner.kind === "ok" ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            ) : banner.kind === "prompt" ? (
              <ScanLine className="h-5 w-5 text-[#EF4444] shrink-0 animate-pulse" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
            )}
            <span className="font-medium">{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* Main 12-Column Grid: Left Controls & Designer (5 cols) | Right Live A4 Print Preview & ZPL (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 1. Batch Generator + 2. Drag & Drop Designer */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card 1: Cryptographic Label Batch Generator */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">
                  1. توليد دفعة ملصقات مشفرة (generateLabelBatch)
                </h2>
              </div>
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                Crypto High-Entropy
              </span>
            </div>

            <form onSubmit={handleGenerateBatchSubmit} className="space-y-4">
              {/* Type Selector: ITEM vs CARTON */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setBatchType("ITEM")}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-right transition cursor-pointer ${
                    batchType === "ITEM"
                      ? "border-emerald-500 bg-emerald-950/40 text-white"
                      : "border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Package className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold">ملصقات قطع (ITEM)</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      ITM-2026-00001
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBatchType("CARTON")}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-right transition cursor-pointer ${
                    batchType === "CARTON"
                      ? "border-emerald-500 bg-emerald-950/40 text-white"
                      : "border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Boxes className="h-5 w-5 text-[#EF4444] shrink-0" />
                  <div>
                    <div className="text-xs font-bold">ملصقات كراتين (CARTON)</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      CRT-2026-00001
                    </div>
                  </div>
                </button>
              </div>

              {/* Sheet Format Selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  تنسيق ورق الملصقات أو الرول الحراري (Sheet Format)
                </label>
                <select
                  value={sheetFormat}
                  onChange={(e) =>
                    setSheetFormat(e.target.value as SheetFormatId)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  {Object.values(LABEL_SHEET_FORMATS).map((fmt) => (
                    <option key={fmt.id} value={fmt.id}>
                      {fmt.nameAr} — ({fmt.nameFr})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity & Optional Initial Label Text */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    الكمية المطلوب توليدها (Quantity)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={batchQuantity}
                    onChange={(e) =>
                      setBatchQuantity(
                        Math.max(1, Math.min(10000, Number(e.target.value) || 1))
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <div className="flex gap-1.5 pt-1">
                    {[14, 24, 48, 100, 500].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setBatchQuantity(preset)}
                        className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] font-mono text-slate-300 hover:border-emerald-500 hover:text-white cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    نص مبدئي على الملصق (اختياري قبل المسح)
                  </label>
                  <input
                    type="text"
                    value={productNamePlaceholder}
                    onChange={(e) => setProductNamePlaceholder(e.target.value)}
                    placeholder="UNASSIGNED — STICK & SCAN"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400">
                    يبقى الملصق UNASSIGNED حتى يمسحه العامل في المستودع.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-white shadow-lg transition cursor-pointer"
              >
                {isPending ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <QrCode className="h-4 w-4" />
                )}
                <span>
                  توليد وحفظ {batchQuantity} ملصق ({batchType}) بحالة UNASSIGNED
                </span>
              </button>
            </form>
          </section>

          {/* Card 2: Mini Drag-and-Drop Label Designer */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-[#EF4444]" />
                <h2 className="text-base font-bold text-white">
                  2. مصمم الملصقات بالسحب والإفلات (Drag & Drop Designer)
                </h2>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCutGuides}
                  onChange={(e) => setShowCutGuides(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-500"
                />
                <span>خطوط القص المليمترية</span>
              </label>
            </div>

            <p className="text-xs text-slate-400">
              اسحب وأفلت العناصر لتغيير ترتيب ظهورها على الملصق، أو فعّل/عطّل ما
              تريد طباعته (شعار الشركة، رمز QR، الباركود، اسم المنتج، الرقم
              التسلسلي):
            </p>

            <div className="space-y-2">
              {[...elements]
                .sort((a, b) => a.order - b.order)
                .map((el, idx, arr) => (
                  <div
                    key={el.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, el.id)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, el.id)}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition select-none ${
                      draggedId === el.id
                        ? "border-[#EF4444] bg-[#EF4444]/40 opacity-75"
                        : el.enabled
                        ? "border-slate-700 bg-slate-950/90 hover:border-slate-600"
                        : "border-slate-800/60 bg-slate-950/40 opacity-55"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 cursor-grab active:cursor-grabbing">
                      <GripVertical className="h-4 w-4 text-slate-500 shrink-0" />
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-slate-800 text-[10px] font-mono text-slate-300">
                        {idx + 1}
                      </span>
                      <div className="truncate">
                        <div className="text-xs font-semibold text-white truncate">
                          {el.labelAr}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {el.labelFr}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveElementOrder(el.id, "UP")}
                        disabled={idx === 0}
                        title="تحريك لأعلى"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveElementOrder(el.id, "DOWN")}
                        disabled={idx === arr.length - 1}
                        title="تحريك لأسفل"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleElementEnabled(el.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                          el.enabled
                            ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-400 border border-slate-700"
                        }`}
                      >
                        {el.enabled ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>مفعّل</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>مخفي</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        </div>

        {/* Right Column (7 cols): Live Millimeter A4 Sheet Preview / Single Sticker Zoom / ZPL II Code */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Printer className="h-5 w-5 text-emerald-400" />
                  <span>
                    3. معاينة الطباعة الحية بدقة المليمتر (Live Print Preview & ZPL)
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  المعاينة مطابقة تماماً لورقة الطباعة{" "}
                  {currentFormatSpec.pageWidthMm}×{currentFormatSpec.pageHeightMm}{" "}
                  ملم ({currentFormatSpec.cols} أعمدة × {currentFormatSpec.rows}{" "}
                  صفوف)
                </p>
              </div>

              {/* Preview Mode Tabs */}
              <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => setPreviewMode("A4_SHEET")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    previewMode === "A4_SHEET"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  ورقة كاملة ({currentFormatSpec.cols}×{currentFormatSpec.rows})
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("SINGLE_ZOOM")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    previewMode === "SINGLE_ZOOM"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  تكبير الملصق (HD)
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("ZPL_CODE")}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    previewMode === "ZPL_CODE"
                      ? "bg-[#EF4444] text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>كود Zebra ZPL</span>
                </button>
              </div>
            </div>

            {/* Mode A: Full Sheet Millimeter Grid Preview */}
            {previewMode === "A4_SHEET" && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/90 p-4 md:p-6 overflow-x-auto">
                <div className="mb-3 flex flex-wrap items-center justify-between w-full text-[11px] text-slate-400">
                  <span>
                    أبعاد الصفحة: {currentFormatSpec.pageWidthMm}mm ×{" "}
                    {currentFormatSpec.pageHeightMm}mm (هوامش:{" "}
                    {currentFormatSpec.marginTopMm}mm أعلى /{" "}
                    {currentFormatSpec.marginLeftMm}mm يسار)
                  </span>
                  <span>
                    حجم كل ملصق: {currentFormatSpec.labelWidthMm}mm ×{" "}
                    {currentFormatSpec.labelHeightMm}mm
                  </span>
                </div>

                {/* Proportional Paper Sheet */}
                <div
                  dir="ltr"
                  className="bg-white text-slate-900 shadow-2xl rounded-sm border border-slate-300 relative transition-all"
                  style={{
                    width:
                      currentFormatSpec.category === "A4_SHEET"
                        ? "min(100%, 560px)"
                        : "min(100%, 360px)",
                    aspectRatio: `${currentFormatSpec.pageWidthMm} / ${currentFormatSpec.pageHeightMm}`,
                    paddingTop: `${
                      (currentFormatSpec.marginTopMm /
                        currentFormatSpec.pageHeightMm) *
                      100
                    }%`,
                    paddingBottom: `${
                      (currentFormatSpec.marginTopMm /
                        currentFormatSpec.pageHeightMm) *
                      100
                    }%`,
                    paddingLeft: `${
                      (currentFormatSpec.marginLeftMm /
                        currentFormatSpec.pageWidthMm) *
                      100
                    }%`,
                    paddingRight: `${
                      (currentFormatSpec.marginLeftMm /
                        currentFormatSpec.pageWidthMm) *
                      100
                    }%`,
                  }}
                >
                  <div
                    className="grid h-full w-full"
                    style={{
                      gridTemplateColumns: `repeat(${currentFormatSpec.cols}, minmax(0, 1fr))`,
                      gridTemplateRows: `repeat(${currentFormatSpec.rows}, minmax(0, 1fr))`,
                      columnGap: `${
                        (currentFormatSpec.gapXMm /
                          currentFormatSpec.pageWidthMm) *
                        100
                      }%`,
                      rowGap: `${
                        (currentFormatSpec.gapYMm /
                          currentFormatSpec.pageHeightMm) *
                        100
                      }%`,
                    }}
                  >
                    {Array.from({
                      length: currentFormatSpec.cols * currentFormatSpec.rows,
                    }).map((_, slotIdx) => {
                      const item =
                        previewLabels[slotIdx % Math.max(1, previewLabels.length)];
                      const code = item?.code ?? `ITM-2026-0000${slotIdx + 1}-9F4A2C8B`;
                      const qrPayload =
                        item?.qrPayload ?? `https://mlahfna.ma/scan/${code}`;
                      const status = item?.status ?? "UNASSIGNED";
                      const prodTitle =
                        item?.productName ?? "UNASSIGNED — STICK & SCAN";

                      return (
                        <div
                          key={slotIdx}
                          onClick={() => {
                            if (item) {
                              handleScanStickerLookup(item.code);
                            }
                          }}
                          title="اضغط لمحاكاة مسح هذا الملصق ضوئياً (Stick & Scan)"
                          className={`flex flex-col justify-between p-1 overflow-hidden transition cursor-pointer hover:bg-emerald-50/70 ${
                            showCutGuides
                              ? "border border-dashed border-slate-300 rounded-[3px]"
                              : ""
                          }`}
                        >
                          {/* Company Logo Bar */}
                          {activeSet.has("COMPANY_LOGO") && (
                            <div className="flex items-center justify-between bg-slate-900 text-white px-1 py-[1px] rounded-[1px] text-[6px] font-bold tracking-tight leading-tight">
                              <span className="truncate">
                                MLAHFNA • {item?.type ?? batchType}
                              </span>
                              <span
                                className={
                                  status === "ASSIGNED"
                                    ? "text-emerald-300"
                                    : "text-[#EF4444]"
                                }
                              >
                                {status}
                              </span>
                            </div>
                          )}

                          {/* Middle Row: QR + Product + Barcode */}
                          <div className="flex items-center gap-1 min-w-0 my-auto">
                            {activeSet.has("QR_CODE") && (
                              <MiniQrSvg
                                payload={qrPayload}
                                sizePx={
                                  currentFormatSpec.rows >= 8
                                    ? 26
                                    : currentFormatSpec.rows === 7
                                    ? 32
                                    : 56
                                }
                              />
                            )}
                            <div className="flex-1 min-w-0 space-y-0.5">
                              {activeSet.has("PRODUCT_NAME") && (
                                <div className="text-[6.5px] font-bold text-slate-900 truncate leading-tight">
                                  {prodTitle}
                                </div>
                              )}
                              {activeSet.has("BARCODE") && (
                                <MiniBarcodeSvg code={code} heightPx={12} />
                              )}
                            </div>
                          </div>

                          {/* Footer Serial Number */}
                          {activeSet.has("SERIAL_NUMBER") && (
                            <div className="text-[5.5px] font-mono font-bold text-slate-700 truncate border-t border-slate-200 pt-[1px]">
                              SN: {code}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Mode B: Single Sticker High-Definition Zoom Preview */}
            {previewMode === "SINGLE_ZOOM" && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950 p-8">
                {(() => {
                  const sample = previewLabels[0] ?? {
                    code: "ITM-2026-00001-9F4A2C8B",
                    serialNumber: "ITM-2026-00001",
                    cryptoUuid: "ITM-2026-00001-UUID",
                    type: batchType,
                    status: "UNASSIGNED" as const,
                    productName: "UNASSIGNED — STICK & SCAN",
                    qrPayload:
                      "https://mlahfna.ma/scan/ITM-2026-00001-9F4A2C8B",
                  };

                  return (
                    <div
                      dir="ltr"
                      className="w-full max-w-md rounded-xl bg-white text-slate-950 p-5 shadow-2xl border-2 border-dashed border-slate-300 space-y-3"
                    >
                      {activeElementsSorted.map((el) => {
                        if (el.id === "COMPANY_LOGO") {
                          return (
                            <div
                              key={el.id}
                              className="flex items-center justify-between rounded-md bg-slate-900 text-white px-3 py-1.5 text-xs font-bold"
                            >
                              <span>
                                {companyName.toUpperCase()} • {sample.type}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] ${
                                  sample.status === "ASSIGNED"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "bg-[#EF4444]/20 text-[#EF4444]"
                                }`}
                              >
                                {sample.status}
                              </span>
                            </div>
                          );
                        }
                        if (el.id === "QR_CODE") {
                          return (
                            <div
                              key={el.id}
                              className="flex items-center gap-4 py-1"
                            >
                              <MiniQrSvg
                                payload={sample.qrPayload}
                                sizePx={88}
                              />
                              <div className="text-xs text-slate-600 space-y-1">
                                <div className="font-bold text-slate-900">
                                  2D Cryptographic QR
                                </div>
                                <div className="font-mono text-[11px] break-all">
                                  {sample.qrPayload}
                                </div>
                              </div>
                            </div>
                          );
                        }
                        if (el.id === "PRODUCT_NAME") {
                          return (
                            <div
                              key={el.id}
                              className="rounded-md bg-slate-100 px-3 py-2 text-sm font-bold text-slate-900"
                            >
                              {sample.productName ??
                                "UNASSIGNED — STICK & SCAN"}
                            </div>
                          );
                        }
                        if (el.id === "BARCODE") {
                          return (
                            <div key={el.id} className="py-1">
                              <MiniBarcodeSvg
                                code={sample.code}
                                heightPx={32}
                              />
                            </div>
                          );
                        }
                        if (el.id === "SERIAL_NUMBER") {
                          return (
                            <div
                              key={el.id}
                              className="flex items-center justify-between border-t border-slate-200 pt-2 font-mono text-xs font-bold text-slate-800"
                            >
                              <span>SN: {sample.code}</span>
                              <span>{sample.serialNumber}</span>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Mode C: Zebra ZPL II Industrial Printer Stream */}
            {previewMode === "ZPL_CODE" && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[#EF4444]">
                    Zebra Programming Language (ZPL II) — 203 DPI (8 dots/mm)
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyZpl}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[#EF4444] cursor-pointer"
                    >
                      {copiedZpl ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>تم النسخ!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>نسخ كود ZPL</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadZpl}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#EF4444] hover:bg-[#EF4444] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>تنزيل ملف .ZPL</span>
                    </button>
                  </div>
                </div>
                <pre
                  dir="ltr"
                  className="max-h-96 overflow-y-auto rounded-lg bg-slate-900/90 p-4 font-mono text-xs text-emerald-300 leading-relaxed border border-slate-800"
                >
                  {liveZplStream}
                </pre>
              </div>
            )}

            {/* Action Footer inside Preview Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <div className="text-xs text-slate-400">
                اضغط على أي ملصق في المعاينة لمحاكاة قارئ الباركود في المستودع.
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadZpl}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/30 hover:bg-[#EF4444]/60 px-3.5 py-2 text-xs font-semibold text-[#EF4444] transition cursor-pointer"
                >
                  <Barcode className="h-4 w-4" />
                  <span>تصدير ZPL للطابعة الحرارية</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-md transition cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>طباعة / تحميل ورقة A4 PDF</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Section 4: The "Stick & Scan" Warehouse Worker POS / Scanner Station */}
      <section className="rounded-2xl border border-[#EF4444]/30 bg-gradient-to-l from-[#EF4444]/25 via-slate-900 to-slate-950 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EF4444]">
              <ScanLine className="h-4 w-4" />
              <span>4. THE &ldquo;STICK &amp; SCAN&rdquo; WAREHOUSE WORKFLOW</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              محطة المسح والربط الفوري في المستودع (Stick & Scan POS Terminal)
            </h2>
            <p className="text-xs text-slate-300">
              عندما يلصق عامل المستودع ملصقاً فارغاً (UNASSIGNED) على الكرتونة أو
              الثوب ويمسحه بالكاميرا أو القارئ الليزري، يسأله النظام:{" "}
              <strong className="text-[#EF4444]">
                &ldquo;Which item is this? / أي منتج يمثل هذا الملصق؟&rdquo;
              </strong>{" "}
              ليتم ربطه فوراً في قاعدة البيانات.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Scanner Input Box (5 cols) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-4">
            <label className="block text-xs font-bold text-slate-200">
              الخطوة 1: امسح أو أدخل كود الملصق المطبوع (QR / Barcode)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={scanCodeInput}
                onChange={(e) => setScanCodeInput(e.target.value)}
                placeholder="ITM-2026-00001-..."
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#EF4444] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleScanStickerLookup()}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#EF4444]/15 px-4 py-2.5 text-xs font-bold text-slate-950 transition cursor-pointer shrink-0"
              >
                <ScanLine className="h-4 w-4" />
                <span>مسح الملصق</span>
              </button>
            </div>

            {/* Quick-pick Unassigned Stickers to simulate handheld scanner */}
            <div className="space-y-1.5">
              <div className="text-[11px] text-slate-400">
                أو اختر ملصقاً غير مخصص (UNASSIGNED) لمحاكاة قارئ الباركود:
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {labels
                  .filter((l) => l.status === "UNASSIGNED")
                  .slice(0, 8)
                  .map((u) => (
                    <button
                      key={u.code}
                      type="button"
                      onClick={() => handleScanStickerLookup(u.code)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] transition cursor-pointer ${
                        scannedPromptLabel?.code === u.code
                          ? "border-[#EF4444] bg-[#EF4444]/20 text-[#EF4444] font-bold"
                          : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      {u.code}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Interactive Prompt: "Which item is this?" -> Select Product & Link (7 cols) */}
          <form
            onSubmit={handleAssignScannedSubmit}
            className="lg:col-span-7 rounded-xl border border-[#EF4444]/40 bg-slate-950/95 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#EF4444]/20 text-[#EF4444] font-bold text-xs">
                  ؟
                </span>
                <div>
                  <div className="text-sm font-bold text-[#EF4444]">
                    Which item is this? — أي منتج أو دفعة يمثل هذا الملصق؟
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    الملصق الممسوح:{" "}
                    <span className="text-white font-bold">
                      {scannedPromptLabel?.code ?? scanCodeInput}
                    </span>{" "}
                    ({scannedPromptLabel?.status ?? "UNASSIGNED"})
                  </div>
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  scannedPromptLabel?.status === "ASSIGNED"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30"
                }`}
              >
                {scannedPromptLabel?.status ?? "UNASSIGNED"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  اختر المنتج / الدفعة / أمر التصنيع من الكتالوج
                </label>
                <select
                  value={selectedCatalogKey}
                  onChange={(e) => setSelectedCatalogKey(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  {catalogItems.map((item) => (
                    <option
                      key={`${item.category}:${item.id}`}
                      value={`${item.category}:${item.id}`}
                    >
                      [{item.category}] {item.name} — ({item.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  موقع المسح في المستودع / نقطة البيع
                </label>
                <input
                  type="text"
                  value={scanLocation}
                  onChange={(e) => setScanLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                أو أدخل وصفاً مخصصاً للمنتج / الكرتونة (اختياري)
              </label>
              <input
                type="text"
                value={customAssignedTitle}
                onChange={(e) => setCustomAssignedTitle(e.target.value)}
                placeholder="مثال: ملحفنة صحراوية ملكية — كرتون شحن رقم #42"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-5 py-3 text-xs font-bold text-white shadow-lg transition cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>
                تأكيد الربط الفوري (Link Sticker to Product & Commit TraceabilityLog)
              </span>
            </button>
          </form>
        </div>
      </section>

      {/* Section 5: Live Registry Table of Generated Labels */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-white">
            سجل الملصقات المشفرة في قاعدة البيانات (Label Registry —{" "}
            {labels.length} ملصق)
          </h2>
          <span className="text-xs text-slate-400">
            انقر على زر &ldquo;مسح وربط&rdquo; بجانب أي ملصق UNASSIGNED لتفعيل
            سؤال Stick & Scan
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">الكود المشفر (Code)</th>
                <th className="py-2.5 px-3">الرقم التسلسلي</th>
                <th className="py-2.5 px-3">النوع</th>
                <th className="py-2.5 px-3">الحالة</th>
                <th className="py-2.5 px-3">المنتج / الكرتونة المربوطة</th>
                <th className="py-2.5 px-3">تنسيق الورق</th>
                <th className="py-2.5 px-3">إجراء المسح</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {labels.slice(0, 30).map((lbl) => (
                <tr
                  key={lbl.code}
                  className="hover:bg-slate-800/40 transition"
                >
                  <td className="py-2.5 px-3 font-mono font-bold text-emerald-300">
                    {lbl.code}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-300">
                    {lbl.serialNumber}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        lbl.type === "CARTON"
                          ? "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30"
                          : "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30"
                      }`}
                    >
                      {lbl.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        lbl.status === "ASSIGNED"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30"
                      }`}
                    >
                      {lbl.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-200 max-w-xs truncate">
                    {lbl.productName ?? "UNASSIGNED — STICK & SCAN"}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">
                    {lbl.sheetFormat}
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => handleScanStickerLookup(lbl.code)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/30 hover:bg-[#EF4444] hover:text-slate-950 px-2.5 py-1 text-[11px] font-semibold text-[#EF4444] transition cursor-pointer"
                    >
                      <ScanLine className="h-3 w-3" />
                      <span>مسح وربط</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
