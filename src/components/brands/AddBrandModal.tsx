"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Plus, Layers, Sparkles } from "lucide-react";
import {
  registerCustomBrand,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";

const BRAND_COLORS = [
  { label: "أحمر (Red)", hex: "#EF4444" },
  { label: "أزرق (Blue)", hex: "#3B82F6" },
  { label: "أخضر (Green)", hex: "#22C55E" },
  { label: "بنفسجي (Purple)", hex: "#A855F7" },
  { label: "برتقالي (Orange)", hex: "#F97316" },
  { label: "ذهبي (Amber)", hex: "#F59E0B" },
  { label: "رمادي (Slate)", hex: "#64748B" },
];

const inputCls =
  "w-full rounded-xl bg-[#121418] border border-[#242F49] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#EF4444] focus:outline-none";

export function AddBrandModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [industry, setIndustry] = useState("");
  const [dotColor, setDotColor] = useState("#EF4444");
  const [sku, setSku] = useState("");
  const [productName, setProductName] = useState("");
  const [dimensions, setDimensions] = useState("Standard");
  const [retailPrice, setRetailPrice] = useState("150");
  const [wholesalePrice, setWholesalePrice] = useState("120");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `brand-${Date.now()}`;

    const initials = name
      .trim()
      .slice(0, 2)
      .toUpperCase();

    const newBrand: HoldingBrandRecord = {
      slug,
      name: name.trim(),
      nameAr: nameAr.trim() || name.trim(),
      dotColor,
      logoInitials: initials,
      industry: industry.trim() || "Mlahfna Holding Venture",
      tagline: `${name.trim()} — Mlahfna Holding OS`,
      taglineAr: `علامة ${nameAr.trim() || name.trim()} التجارية المستقلة`,
      shippingRuleAr: "50 MAD عبر Ozon Express (48-72 ساعة)",
      shippingFeeMAD: 50,
      products: [
        {
          sku: sku.trim().toUpperCase() || `${initials}-001`,
          name: productName.trim() || `${name.trim()} Flagship Item`,
          nameAr: productName.trim() || `المنتج الرئيسي — ${nameAr.trim() || name.trim()}`,
          dimensions: dimensions.trim() || "Standard",
          wholesalePriceMAD: Number(wholesalePrice) || 120,
          retailPriceMAD: Number(retailPrice) || 150,
        },
      ],
    };

    registerCustomBrand(newBrand);
    setName("");
    setNameAr("");
    setIndustry("");
    setSku("");
    setProductName("");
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
        className="relative z-10 w-full max-w-lg rounded-2xl bg-[#1B1E2F] border border-[#242F49] p-6 shadow-2xl space-y-5 animate-in zoom-in-95 fade-in duration-200"
      >
        <div className="flex items-center justify-between border-b border-[#242F49] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">إضافة علامة تجارية جديدة (+ Add Brand)</h3>
              <p className="text-[11px] text-slate-400">
                إنشاء مساحة عمل مستقلة، كتالوج، خزينة OMPIC، وخدمة عملاء
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#121418] border border-[#242F49] hover:border-[#EF4444] text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              اسم البراند (English) *
            </label>
            <input
              className={inputCls}
              placeholder="مثال: Zayna"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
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
            <label className="block text-[11px] font-bold text-slate-300 mb-1">
              المجال التجاري (Industry)
            </label>
            <input
              className={inputCls}
              placeholder="مثال: Luxury Moroccan Apparel & Cosmetics"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>
        </div>

        {/* Brand Indicator Color */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-slate-300">
            لون الشارة المميز في القائمة الجانبية
          </label>
          <div className="flex flex-wrap gap-2">
            {BRAND_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setDotColor(c.hex)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition-all ${
                  dotColor === c.hex
                    ? "bg-[#121418] border-[#EF4444] text-white"
                    : "bg-[#121418]/60 border-[#242F49] text-slate-400 hover:text-white"
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Initial Flagship Product */}
        <div className="pt-3 border-t border-[#242F49] space-y-3">
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#EF4444]" />
            <span>المنتج الافتتاحي في الكتالوج</span>
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input
              className={`${inputCls} font-mono`}
              placeholder="SKU (ZYN-01)"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
            <input
              className={`${inputCls} col-span-1 sm:col-span-3`}
              placeholder="اسم المنتج"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
            <input
              className={`${inputCls} col-span-2`}
              placeholder="المقاس (مثال: 4.50m x 1.50m)"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
            />
            <input
              type="number"
              className={`${inputCls} font-mono`}
              placeholder="الجملة MAD"
              value={wholesalePrice}
              onChange={(e) => setWholesalePrice(e.target.value)}
            />
            <input
              type="number"
              className={`${inputCls} font-mono`}
              placeholder="التجزئة MAD"
              value={retailPrice}
              onChange={(e) => setRetailPrice(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#121418] border border-[#242F49] px-4 py-2 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-5 py-2 text-xs font-bold text-white cursor-pointer shadow-lg shadow-[#EF4444]/30"
          >
            <Plus className="h-4 w-4" />
            <span>تسجيل البراند وفتح مساحته</span>
          </button>
        </div>
      </form>
    </div>
  );
}
