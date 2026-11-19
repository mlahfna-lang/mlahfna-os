"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Plus,
  Layers,
  Sparkles,
  Upload,
  Image as ImageIcon,
  QrCode,
  FileText,
  Trash2,
  RotateCcw,
} from "lucide-react";
import {
  buildBrandSkuPrefix,
  buildSkuQrPayload,
  registerBrandInventoryStock,
  registerCustomBrand,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";
import {
  addCustomLegalDocs,
  CATEGORY_LABELS,
  type BrandLegalDocument,
  type LegalDocCategory,
} from "@/features/holding/components/BrandLegalDocumentsPanel";

interface StagedLegalDoc {
  id: string;
  category: LegalDocCategory;
  title: string;
  referenceNumber: string;
  fileName: string;
  fileSize: string;
  dataUrl?: string;
}

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none transition-colors";

export function AddBrandModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const legalFileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [industry, setIndustry] = useState("");

  // 1. Brand Logo state (replaces accent color swatches)
  const [logoDataUrl, setLogoDataUrl] = useState<string | undefined>(undefined);

  // 2. Auto Brand-Linked SKU + Stock & QR state
  const [sku, setSku] = useState("BRD-001");
  const [skuManuallyEdited, setSkuManuallyEdited] = useState(false);
  const [productName, setProductName] = useState("");
  const [dimensions, setDimensions] = useState("4.50m x 1.50m");
  const [initialStockQty, setInitialStockQty] = useState("100");
  const [wholesalePrice, setWholesalePrice] = useState("120");
  const [retailPrice, setRetailPrice] = useState("150");

  // 3. Legal Documents staging state
  const [docCategory, setDocCategory] = useState<LegalDocCategory>("RC");
  const [docTitle, setDocTitle] = useState("");
  const [docRef, setDocRef] = useState("");
  const [stagedDocs, setStagedDocs] = useState<StagedLegalDoc[]>([]);

  if (!open) return null;

  const computedSlug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "new-brand";

  const initials = (name.trim().slice(0, 2) || "BR").toUpperCase();
  const parsedQty = Math.max(0, Number(initialStockQty) || 0);
  const qrPayloadPreview = buildSkuQrPayload(computedSlug, sku, parsedQty);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!skuManuallyEdited) {
      setSku(`${buildBrandSkuPrefix(val)}-001`);
    }
  };

  const handleResetAutoSku = () => {
    setSkuManuallyEdited(false);
    setSku(`${buildBrandSkuPrefix(name)}-001`);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddLegalFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    files.forEach((file) => {
      const sizeMb = file.size / (1024 * 1024);
      const formattedSize =
        sizeMb >= 1
          ? `${sizeMb.toFixed(1)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === "string" ? reader.result : undefined;
        const catInfo = CATEGORY_LABELS[docCategory];
        setStagedDocs((prev) => [
          ...prev,
          {
            id: `staged-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            category: docCategory,
            title: docTitle.trim() || catInfo.ar,
            referenceNumber:
              docRef.trim() || `${docCategory}-${Date.now().toString().slice(-5)}`,
            fileName: file.name,
            fileSize: formattedSize,
            dataUrl,
          },
        ]);
      };
      // Store data URL for preview (fallback to undefined if file is very large)
      if (file.size <= 2 * 1024 * 1024) {
        reader.readAsDataURL(file);
      } else {
        const catInfo = CATEGORY_LABELS[docCategory];
        setStagedDocs((prev) => [
          ...prev,
          {
            id: `staged-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            category: docCategory,
            title: docTitle.trim() || catInfo.ar,
            referenceNumber:
              docRef.trim() || `${docCategory}-${Date.now().toString().slice(-5)}`,
            fileName: file.name,
            fileSize: formattedSize,
            dataUrl: URL.createObjectURL(file),
          },
        ]);
      }
    });

    setDocTitle("");
    setDocRef("");
    if (legalFileInputRef.current) {
      legalFileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const slug =
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `brand-${Date.now()}`;

    const finalSku = sku.trim().toUpperCase() || `${buildBrandSkuPrefix(name)}-001`;
    const finalQrValue = buildSkuQrPayload(slug, finalSku, parsedQty);
    const finalProductName = productName.trim() || `${name.trim()} Flagship Item`;

    const newBrand: HoldingBrandRecord = {
      slug,
      name: name.trim(),
      nameAr: nameAr.trim() || name.trim(),
      dotColor: "#EF4444",
      logoInitials: initials,
      logoDataUrl,
      industry: industry.trim() || "Mlahfna Holding Venture",
      tagline: `${name.trim()} — Mlahfna Holding OS`,
      taglineAr: `علامة ${nameAr.trim() || name.trim()} التجارية المستقلة`,
      shippingRuleAr: "50 MAD عبر Ozon Express (48-72 ساعة)",
      shippingFeeMAD: 50,
      products: [
        {
          sku: finalSku,
          name: finalProductName,
          nameAr: productName.trim() || `المنتج الرئيسي — ${nameAr.trim() || name.trim()}`,
          dimensions: dimensions.trim() || "Standard",
          wholesalePriceMAD: Number(wholesalePrice) || 120,
          retailPriceMAD: Number(retailPrice) || 150,
          initialStockQty: parsedQty,
          qrCodeValue: finalQrValue,
        },
      ],
    };

    // 1. Register Brand
    registerCustomBrand(newBrand);

    // 2. Wire SKU directly into Inventory / Stock & QR Code generator store
    registerBrandInventoryStock({
      brandSlug: slug,
      brandName: newBrand.name,
      sku: finalSku,
      productName: finalProductName,
      initialStockQty: parsedQty,
      qrCodeValue: finalQrValue,
      createdAt: new Date().toISOString(),
    });

    // 3. Persist all uploaded Legal Documents into the brand's Legal Documents repository
    if (stagedDocs.length > 0) {
      const legalDocsToSave: BrandLegalDocument[] = stagedDocs.map((d) => ({
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        brandId: slug,
        category: d.category,
        titleAr: `${d.title} — ${newBrand.nameAr}`,
        titleFr: `${CATEGORY_LABELS[d.category].fr} — ${newBrand.name}`,
        referenceNumber: d.referenceNumber,
        issuedDate: new Date().toISOString().slice(0, 10),
        fileSize: d.fileSize,
        fileName: d.fileName,
        objectUrl: d.dataUrl,
        status: "VERIFIED",
      }));
      addCustomLegalDocs(slug, legalDocsToSave);
    }

    // Reset & Navigate
    setName("");
    setNameAr("");
    setIndustry("");
    setLogoDataUrl(undefined);
    setSku("BRD-001");
    setSkuManuallyEdited(false);
    setProductName("");
    setInitialStockQty("100");
    setStagedDocs([]);
    onClose();
    router.push(`/brands/${slug}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#121418] border border-white/15 p-6 shadow-2xl space-y-5 animate-in zoom-in-95 fade-in duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                إضافة علامة تجارية جديدة (+ Add Brand)
              </h3>
              <p className="text-[11px] text-[#94A3B8]">
                رفع الشعار، توليد SKU ورمز QR للمخزون، وإرفاق الوثائق القانونية
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#EF4444] text-[#94A3B8] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 1. Brand Identity + Brand Logo Uploader */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* Brand Logo Preview & Uploader */}
          <div className="sm:col-span-4 flex flex-col items-center justify-center rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2.5">
            <span className="text-[11px] font-bold text-[#94A3B8]">
              شعار البراند (Brand Logo)
            </span>
            {logoDataUrl ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoDataUrl}
                  alt={name || "Brand Logo"}
                  className="h-16 w-16 rounded-2xl object-cover border border-white/15 shadow-md"
                />
                <button
                  type="button"
                  onClick={() => {
                    setLogoDataUrl(undefined);
                    if (logoInputRef.current) logoInputRef.current.value = "";
                  }}
                  className="absolute -top-1.5 -end-1.5 h-5 w-5 rounded-full bg-[#EF4444] text-white flex items-center justify-center text-[10px] cursor-pointer"
                  title="حذف الشعار"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-white/[0.05] border border-white/15 flex items-center justify-center text-lg font-black font-mono text-white">
                {initials}
              </div>
            )}

            <label className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer transition-colors">
              <ImageIcon className="h-3.5 w-3.5 text-[#EF4444]" />
              <span>{logoDataUrl ? "تغيير الشعار" : "رفع شعار البراند"}</span>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Brand Name & Industry Fields */}
          <div className="sm:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                اسم البراند (English) *
              </label>
              <input
                className={inputCls}
                placeholder="مثال: Zayna"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                اسم البراند (بالعربية)
              </label>
              <input
                className={inputCls}
                placeholder="مثال: زينة"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#94A3B8] mb-1">
                المجال التجاري (Industry)
              </label>
              <input
                className={inputCls}
                placeholder="مثال: Luxury Moroccan Textiles & Cosmetics"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* 2. Automatic Brand-Linked SKU + Stock & QR Code Generator */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#EF4444]" />
              <span>المنتج الافتتاحي، ربط المخزون وتوليد رمز QR</span>
            </span>
            {skuManuallyEdited && (
              <button
                type="button"
                onClick={handleResetAutoSku}
                className="inline-flex items-center gap-1 text-[10px] font-mono text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>توليد SKU تلقائي</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">SKU (مربوط بالبراند)</label>
              <input
                dir="ltr"
                className={`${inputCls} font-mono tabular-nums`}
                placeholder="ZAY-001"
                value={sku}
                onChange={(e) => {
                  setSkuManuallyEdited(true);
                  setSku(e.target.value.toUpperCase());
                }}
                required
              />
            </div>
            <div className="col-span-1 sm:col-span-3">
              <label className="block text-[10px] text-[#94A3B8] mb-1">اسم المنتج الافتتاحي</label>
              <input
                className={inputCls}
                placeholder="مثال: ملحفة زينة الحصرية"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">المقاس / الأبعاد</label>
              <input
                dir="ltr"
                className={`${inputCls} font-mono tabular-nums`}
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">الكمية الافتتاحية (Stock)</label>
              <input
                type="number"
                min={0}
                dir="ltr"
                className={`${inputCls} font-mono tabular-nums`}
                value={initialStockQty}
                onChange={(e) => setInitialStockQty(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">سعر الجملة (MAD)</label>
              <input
                type="number"
                min={0}
                dir="ltr"
                className={`${inputCls} font-mono tabular-nums`}
                value={wholesalePrice}
                onChange={(e) => setWholesalePrice(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8] mb-1">سعر التجزئة (MAD)</label>
              <input
                type="number"
                min={0}
                dir="ltr"
                className={`${inputCls} font-mono tabular-nums`}
                value={retailPrice}
                onChange={(e) => setRetailPrice(e.target.value)}
              />
            </div>
          </div>

          {/* Live QR Code Payload Preview */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <QrCode className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="text-[#94A3B8] shrink-0">رمز التتبع QR الجاهز:</span>
              <span dir="ltr" className="font-mono text-white truncate tabular-nums">
                {qrPayloadPreview}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
              QR READY
            </span>
          </div>
        </div>

        {/* 3. Upload All Legal Documents Directly */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-[#EF4444]" />
              <span>إضافة جميع الوثائق القانونية (RC, Modèle J, OMPIC...)</span>
            </span>
            <span className="text-[11px] font-mono text-[#94A3B8] tabular-nums">
              {stagedDocs.length} ملفات مرفقة
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-4">
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value as LegalDocCategory)}
                className={inputCls}
              >
                {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k} className="bg-[#121418] text-white">
                    {lbl.ar}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-4">
              <input
                className={inputCls}
                placeholder="عنوان الوثيقة أو المرجع (اختياري)"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
              />
            </div>
            <div className="sm:col-span-4">
              <label className="flex items-center justify-center gap-1.5 w-full rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-dashed border-[#EF4444]/60 px-3 py-2 text-xs font-bold text-white cursor-pointer transition-colors">
                <Upload className="h-3.5 w-3.5 text-[#EF4444]" />
                <span>إرفاق ملفات PDF</span>
                <input
                  ref={legalFileInputRef}
                  type="file"
                  multiple
                  accept="application/pdf,.pdf"
                  onChange={handleAddLegalFiles}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {stagedDocs.length > 0 && (
            <div className="space-y-1.5 max-h-36 overflow-y-auto rounded-xl bg-white/[0.02] border border-white/10 p-2.5">
              {stagedDocs.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-2 text-xs px-2 py-1.5 rounded-lg bg-[#121418] border border-white/10"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#EF4444]/15 text-[#EF4444]">
                      {d.category}
                    </span>
                    <span className="text-white truncate font-medium">{d.title}</span>
                    <span dir="ltr" className="text-[10px] font-mono text-[#94A3B8] tabular-nums shrink-0">
                      ({d.fileName} • {d.fileSize})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setStagedDocs((prev) => prev.filter((item) => item.id !== d.id))
                    }
                    className="text-[#94A3B8] hover:text-[#EF4444] p-1 cursor-pointer"
                    title="إزالة"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2 text-xs font-bold text-[#94A3B8] hover:text-white cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-5 py-2 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/25"
          >
            <Plus className="h-4 w-4" />
            <span>تسجيل البراند، المخزون والوثائق</span>
          </button>
        </div>
      </form>
    </div>
  );
}
