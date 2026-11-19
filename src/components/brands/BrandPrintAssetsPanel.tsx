"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Printer,
  Plus,
  Eye,
  Download,
  Trash2,
  X,
  Upload,
  FileImage,
  FlipHorizontal2,
  Layers,
} from "lucide-react";
import {
  addBrandPrintAsset,
  deleteBrandPrintAsset,
  getBrandPrintAssets,
  PRINT_ASSET_CATEGORY_LABELS,
  type BrandPrintAsset,
  type BrandPrintAssetCategory,
} from "@/lib/brands/brand-print-assets-store";
import { BRANDS_UPDATED_EVENT } from "@/lib/brands/holding-brands-store";
import {
  StaggeredContainer,
  StaggeredItem,
} from "@/components/ui/StaggeredAnimationEngine";

const FILTER_PILLS: Array<{ id: BrandPrintAssetCategory | "ALL"; label: string }> = [
  { id: "ALL", label: "الكل" },
  { id: "carte_visite", label: "Carte de Visite" },
  { id: "thank_you_card", label: "ورقة الشكر" },
  { id: "gift_card", label: "بطاقة الهدية" },
  { id: "packaging_label", label: "التغليف والملصقات" },
];

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Invalid file result"));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function BrandPrintAssetsPanel({
  brandSlug,
  brandName,
  brandNameAr,
}: {
  brandSlug: string;
  brandName: string;
  brandNameAr: string;
}) {
  const [assets, setAssets] = useState<BrandPrintAsset[]>(() =>
    getBrandPrintAssets(brandSlug)
  );
  const [categoryFilter, setCategoryFilter] = useState<BrandPrintAssetCategory | "ALL">("ALL");
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [previewAsset, setPreviewAsset] = useState<BrandPrintAsset | null>(null);
  const [previewSide, setPreviewSide] = useState<"FRONT" | "BACK">("FRONT");

  // Add Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BrandPrintAssetCategory>("carte_visite");
  const [dimensions, setDimensions] = useState("85 × 55 mm");
  const [paperSpec, setPaperSpec] = useState("350g Mat Pelliculé");
  const [notes, setNotes] = useState("");
  const [frontFile, setFrontFile] = useState<{
    url: string;
    type: string;
    size: string;
  } | null>(null);
  const [backFileUrl, setBackFileUrl] = useState<string | undefined>(undefined);

  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const sync = () => setAssets(getBrandPrintAssets(brandSlug));
    sync();
    window.addEventListener(BRANDS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(BRANDS_UPDATED_EVENT, sync);
  }, [brandSlug]);

  const filteredAssets =
    categoryFilter === "ALL"
      ? assets
      : assets.filter((a) => a.category === categoryFilter);

  const handleFrontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url =
      file.size <= 3 * 1024 * 1024
        ? await readFileAsDataUrl(file)
        : URL.createObjectURL(file);
    const ext = file.name.split(".").pop()?.toUpperCase() ?? "FILE";
    setFrontFile({ url, type: ext, size: formatSize(file.size) });
  };

  const handleBackUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url =
      file.size <= 3 * 1024 * 1024
        ? await readFileAsDataUrl(file)
        : URL.createObjectURL(file);
    setBackFileUrl(url);
  };

  const handleSaveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newAsset: BrandPrintAsset = {
      id: `pa-${Date.now()}`,
      title: title.trim(),
      category,
      dimensions: dimensions.trim() || "Standard",
      paperSpec: paperSpec.trim() || undefined,
      fileType: frontFile?.type ?? "Print-Ready",
      fileSize: frontFile?.size ?? "—",
      previewUrl: frontFile?.url,
      backPreviewUrl: backFileUrl,
      notes: notes.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    addBrandPrintAsset(brandSlug, newAsset);
    setTitle("");
    setNotes("");
    setFrontFile(null);
    setBackFileUrl(undefined);
    if (frontInputRef.current) frontInputRef.current.value = "";
    if (backInputRef.current) backInputRef.current.value = "";
    setAddModalOpen(false);
  };

  const handleDownloadAsset = (asset: BrandPrintAsset) => {
    if (asset.previewUrl) {
      const a = document.createElement("a");
      a.href = asset.previewUrl;
      a.download = `${brandSlug}-${asset.title.replace(/\s+/g, "-").toLowerCase()}`;
      a.click();
      return;
    }
    const specText = [
      `MLAHFNA HOLDING OS — PRINT SPECIFICATION`,
      `Brand: ${brandName} (${brandNameAr})`,
      `Title: ${asset.title}`,
      `Category: ${PRINT_ASSET_CATEGORY_LABELS[asset.category].fr}`,
      `Dimensions: ${asset.dimensions}`,
      `Paper Spec: ${asset.paperSpec ?? "Standard"}`,
      `Notes: ${asset.notes ?? "—"}`,
    ].join("\n");
    const blob = new Blob([specText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${brandSlug}-${asset.id}-spec.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
            <Printer className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span>مكتبة تصاميم المطبوعات والهوية ({brandName})</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/5 border border-white/10 text-[#94A3B8] tabular-nums">
                {assets.length} تصاميم
              </span>
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Carte de Visite، أوراق الشكر، بطاقات الهدايا، وملصقات التغليف الجاهزة للطباعة
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/20"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>+ حفظ تصميم مطبوعات جديد</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {FILTER_PILLS.map((pill) => {
          const active = categoryFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setCategoryFilter(pill.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? "bg-[#EF4444] text-white"
                  : "bg-white/[0.03] border border-white/10 text-[#94A3B8] hover:text-white"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Assets Grid */}
      {filteredAssets.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-10 text-center space-y-3">
          <Layers className="h-8 w-8 text-[#94A3B8] mx-auto opacity-60" />
          <p className="text-xs text-[#94A3B8]">
            لا توجد تصاميم مطبوعات محفوظة لـ {brandName} في هذا التصنيف حالياً.
          </p>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[#EF4444]" />
            <span>إضافة أول تصميم مطبوعات</span>
          </button>
        </div>
      ) : (
        <StaggeredContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAssets.map((asset) => {
            const isFlipped = Boolean(flippedMap[asset.id]);
            const activePreview =
              isFlipped && asset.backPreviewUrl ? asset.backPreviewUrl : asset.previewUrl;
            const isImage =
              activePreview &&
              (activePreview.startsWith("data:image/") ||
                /\.(png|jpe?g|webp|svg)$/i.test(activePreview));

            return (
              <StaggeredItem
                key={asset.id}
                className="rounded-2xl bg-white/[0.02] border border-white/10 hover:border-white/25 p-4 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-3">
                  {/* Visual Thumbnail Preview */}
                  <div className="relative h-36 rounded-xl bg-[#121418] border border-white/10 overflow-hidden flex items-center justify-center">
                    {activePreview && isImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activePreview}
                        alt={asset.title}
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <div className="text-center p-4 space-y-1.5">
                        <FileImage className="h-7 w-7 text-[#94A3B8] mx-auto opacity-70" />
                        <div className="text-[11px] font-bold text-white">{asset.title}</div>
                        <div dir="ltr" className="text-[10px] font-mono text-[#94A3B8] tabular-nums">
                          {asset.dimensions} • {asset.fileType}
                        </div>
                      </div>
                    )}

                    {/* Front / Back Toggle when two sides exist */}
                    {asset.backPreviewUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setFlippedMap((prev) => ({
                            ...prev,
                            [asset.id]: !prev[asset.id],
                          }))
                        }
                        className="absolute bottom-2 end-2 inline-flex items-center gap-1 rounded-lg bg-[#121418]/90 border border-white/15 px-2 py-1 text-[10px] font-mono text-white hover:border-[#EF4444] cursor-pointer"
                      >
                        <FlipHorizontal2 className="h-3 w-3 text-[#EF4444]" />
                        <span>{isFlipped ? "الخلف (Back)" : "الوجه (Front)"}</span>
                      </button>
                    )}
                  </div>

                  {/* Title & Category */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30">
                        {PRINT_ASSET_CATEGORY_LABELS[asset.category].ar}
                      </span>
                      <span dir="ltr" className="text-[10px] font-mono text-[#94A3B8] tabular-nums">
                        {asset.fileSize ?? asset.fileType}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{asset.title}</h3>
                    <div dir="ltr" className="text-xs font-mono text-[#94A3B8] tabular-nums">
                      {asset.dimensions}
                      {asset.paperSpec ? ` · ${asset.paperSpec}` : ""}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewSide("FRONT");
                        setPreviewAsset(asset);
                      }}
                      className="inline-flex items-center gap-1 text-white hover:text-[#EF4444] font-semibold cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>معاينة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadAsset(asset)}
                      className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-white cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>تحميل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-white cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>طباعة</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteBrandPrintAsset(brandSlug, asset.id)}
                    className="text-[#94A3B8] hover:text-[#EF4444] p-1 cursor-pointer"
                    title="حذف"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </StaggeredItem>
            );
          })}
        </StaggeredContainer>
      )}

      {/* PREVIEW MODAL */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setPreviewAsset(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
          />
          <div className="relative z-10 w-full max-w-3xl rounded-2xl bg-[#121418] border border-white/15 p-6 shadow-2xl space-y-4 animate-in zoom-in-95 fade-in duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">{previewAsset.title}</h3>
                <p dir="ltr" className="text-xs font-mono text-[#94A3B8] tabular-nums">
                  {previewAsset.dimensions}
                  {previewAsset.paperSpec ? ` · ${previewAsset.paperSpec}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {previewAsset.backPreviewUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewSide((s) => (s === "FRONT" ? "BACK" : "FRONT"))
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-1.5 text-xs text-white cursor-pointer"
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5 text-[#EF4444]" />
                    <span>{previewSide === "FRONT" ? "عرض الخلف" : "عرض الوجه"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewAsset(null)}
                  className="p-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 flex items-center justify-center min-h-[280px]">
              {(() => {
                const url =
                  previewSide === "BACK" && previewAsset.backPreviewUrl
                    ? previewAsset.backPreviewUrl
                    : previewAsset.previewUrl;
                if (url && (url.startsWith("data:image/") || /\.(png|jpe?g|webp|svg)$/i.test(url))) {
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={url}
                      alt={previewAsset.title}
                      className="max-h-[55vh] rounded-lg object-contain"
                    />
                  );
                }
                if (url) {
                  return (
                    <iframe
                      src={url}
                      title={previewAsset.title}
                      className="w-full h-[55vh] rounded-lg bg-white"
                    />
                  );
                }
                return (
                  <div className="text-center space-y-2 max-w-md">
                    <Printer className="h-10 w-10 text-[#EF4444] mx-auto" />
                    <div className="text-sm font-bold text-white">{previewAsset.title}</div>
                    <div dir="ltr" className="text-xs font-mono text-[#94A3B8] tabular-nums">
                      {previewAsset.dimensions} · {previewAsset.paperSpec}
                    </div>
                    {previewAsset.notes && (
                      <p className="text-xs text-[#94A3B8] leading-relaxed pt-1">
                        {previewAsset.notes}
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownloadAsset(previewAsset)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                <span>تحميل</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>طباعة</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD NEW PRINT ASSET MODAL */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setAddModalOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
          />
          <form
            onSubmit={handleSaveAsset}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-[#121418] border border-white/15 p-6 shadow-2xl space-y-4 animate-in zoom-in-95 fade-in duration-200"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white">+ حفظ تصميم مطبوعات جديد ({brandName})</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-lg text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  اسم التصميم *
                </label>
                <input
                  className={inputCls}
                  placeholder="مثال: Carte de Visite 2026"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  التصنيف
                </label>
                <select
                  className={inputCls}
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BrandPrintAssetCategory)}
                >
                  {Object.entries(PRINT_ASSET_CATEGORY_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k} className="bg-[#121418]">
                      {lbl.ar}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  الأبعاد المطبوعة
                </label>
                <input
                  dir="ltr"
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="85 × 55 mm"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  مواصفات الورق والطباعة
                </label>
                <input
                  className={inputCls}
                  placeholder="350g Mat Pelliculé + Vernis"
                  value={paperSpec}
                  onChange={(e) => setPaperSpec(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  ملف الوجه (Front - صورة / PDF)
                </label>
                <label className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] border border-dashed border-[#EF4444]/60 px-3 py-2 text-xs font-bold text-white cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>{frontFile ? `تم (${frontFile.type})` : "رفع الوجه"}</span>
                  <input
                    ref={frontInputRef}
                    type="file"
                    accept="image/*,application/pdf,.pdf"
                    onChange={handleFrontUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  ملف الخلف (Back - اختياري)
                </label>
                <label className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] border border-dashed border-white/20 px-3 py-2 text-xs font-bold text-[#94A3B8] hover:text-white cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{backFileUrl ? "تم إرفاق الخلف" : "رفع الخلف"}</span>
                  <input
                    ref={backInputRef}
                    type="file"
                    accept="image/*,application/pdf,.pdf"
                    onChange={handleBackUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                  ملاحظات المطبعة
                </label>
                <textarea
                  rows={2}
                  className={inputCls}
                  placeholder="CMYK 300 DPI، هوامش القص 3mm..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2 text-xs font-bold text-[#94A3B8] hover:text-white cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>حفظ في المكتبة</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
