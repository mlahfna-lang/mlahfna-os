"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Ship,
  X,
  FileCheck2,
  Package,
  MapPin,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  ArrowUpLeft,
  ShieldCheck,
} from "lucide-react";
import { INITIAL_CONTAINER_SKUS } from "@/features/inventory-catalog/inventory-catalog-engine";
import { INITIAL_COLIS_PARCELS } from "@/features/colis/colis-engine";
import { CompactProductSticker } from "@/components/shared/CompactProductSticker";

export interface MaritimeContainerProfile {
  containerId: string;
  vesselName: string;
  importerName: string;
  importerIce: string;
  portNetRef: string;
  stageIndex: number; // 1..5
  stageLabelAr: string;
  originPort: string;
  destinationPort: string;
  etaDate: string;
  totalCartons: number;
  totalWeightKg: number;
  fobValueMad: number;
  freightMad: number;
  customsDutyMad: number;
  tvaImportMad: number;
  transitPortNetMad: number;
  documents: Array<{
    id: string;
    name: string;
    fileName: string;
    status: "VERIFIED" | "WARNING";
    auditNote: string;
  }>;
}

export const MARITIME_CONTAINERS: MaritimeContainerProfile[] = [
  {
    containerId: "MSCU-849201-4",
    vesselName: "MSC GULSUN (40ft HC)",
    importerName: "MLAHFNA SARL AU",
    importerIce: "002849102000048",
    portNetRef: "PN-TNG-2026-88412",
    stageIndex: 5,
    stageLabelAr: "المرحلة 5 — وصلت للمستودع (Dépotage QR)",
    originPort: "Ningbo-Zhoushan, China",
    destinationPort: "Tanger-Med Terminal 2 ➔ Dépôt Casa",
    etaDate: "2026-11-18",
    totalCartons: 142,
    totalWeightKg: 4820,
    fobValueMad: 31_000,
    freightMad: 8_200,
    customsDutyMad: 4_800,
    tvaImportMad: 2_600,
    transitPortNetMad: 1_400,
    documents: [
      { id: "d1", name: "Commercial Invoice (CI)", fileName: "CI-MSCU-849201-4.pdf", status: "VERIFIED", auditNote: "تطابق تام للمبلغ FOB والعملة مع تصريح PortNet" },
      { id: "d2", name: "Packing List PDF", fileName: "PL-MSCU-849201-4.pdf", status: "VERIFIED", auditNote: "142 كرتونة / 4,820 kg مطابقة لبوليصة الشحن B/L" },
      { id: "d3", name: "Bill of Lading (B/L)", fileName: "BL-MSC-849201.pdf", status: "VERIFIED", auditNote: "رقم الحاوية والختم الجمركي متطابقان" },
      { id: "d4", name: "DUM Douane & BAD PortNet", fileName: "DUM-TNG-88412.pdf", status: "VERIFIED", auditNote: "ترخيص السحب BAD مفعل ومطابق للـ ICE" },
    ],
  },
  {
    containerId: "CMAU-552109-8",
    vesselName: "CMA CGM MARCO POLO (40ft HC)",
    importerName: "MLAHFNA SARL AU",
    importerIce: "002849102000048",
    portNetRef: "PN-TNG-2026-90144",
    stageIndex: 4,
    stageLabelAr: "المرحلة 4 — تخليص جمركي (Tanger-Med)",
    originPort: "Guangzhou / Shenzhen, China",
    destinationPort: "Tanger-Med Terminal 1",
    etaDate: "2026-11-24",
    totalCartons: 118,
    totalWeightKg: 3910,
    fobValueMad: 23_500,
    freightMad: 6_800,
    customsDutyMad: 3_400,
    tvaImportMad: 1_800,
    transitPortNetMad: 1_000,
    documents: [
      { id: "d5", name: "Commercial Invoice (CI)", fileName: "CI-CMAU-552109-8.pdf", status: "VERIFIED", auditNote: "تطابق تام للقيمة الجمركية" },
      { id: "d6", name: "Packing List PDF", fileName: "PL-CMAU-552109-8.pdf", status: "WARNING", auditNote: "فرق 2 كرتونة بانتظار التحقق عند Dépotage" },
      { id: "d7", name: "Bill of Lading (B/L)", fileName: "BL-CMA-552109.pdf", status: "VERIFIED", auditNote: "مؤكد من الناقل البحري" },
      { id: "d8", name: "DUM Douane", fileName: "DUM-TNG-90144.pdf", status: "VERIFIED", auditNote: "قيد إصدار BAD النهائي" },
    ],
  },
  {
    containerId: "HLXU-309412-2",
    vesselName: "HAPAG-LLOYD BERLIN EXPRESS (40ft HC)",
    importerName: "MLAHFNA SARL AU",
    importerIce: "002849102000048",
    portNetRef: "PN-TNG-2026-85201",
    stageIndex: 5,
    stageLabelAr: "المرحلة 5 — وصلت للمستودع (مُفرّغة)",
    originPort: "Yiwu / Ningbo, China",
    destinationPort: "Tanger-Med ➔ Dépôt Laâyoune",
    etaDate: "2026-11-10",
    totalCartons: 130,
    totalWeightKg: 4310,
    fobValueMad: 26_800,
    freightMad: 7_400,
    customsDutyMad: 3_900,
    tvaImportMad: 2_000,
    transitPortNetMad: 1_100,
    documents: [
      { id: "d9", name: "Commercial Invoice (CI)", fileName: "CI-HLXU-309412-2.pdf", status: "VERIFIED", auditNote: "مطابق 100%" },
      { id: "d10", name: "Packing List PDF", fileName: "PL-HLXU-309412-2.pdf", status: "VERIFIED", auditNote: "130/130 كرتونة ممسوحة QR" },
      { id: "d11", name: "Bill of Lading (B/L)", fileName: "BL-HLX-309412.pdf", status: "VERIFIED", auditNote: "مكتمل" },
      { id: "d12", name: "DUM Douane & BAD", fileName: "DUM-TNG-85201.pdf", status: "VERIFIED", auditNote: "مُصفّى محاسبياً" },
    ],
  },
];

type CabinetTab = "OVERVIEW" | "PDF_VAULT" | "MANIFEST_SKUS" | "ROUTE" | "SIMULATOR";

const emptySubscribe = () => () => {};

export function ContainerCabinetDrawer({
  container,
  onClose,
}: {
  container: MaritimeContainerProfile | null;
  onClose: () => void;
}) {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [activeTab, setActiveTab] = useState<CabinetTab>("OVERVIEW");
  const [simFreight, setSimFreight] = useState(0);
  const [simCustoms, setSimCustoms] = useState(0);

  useEffect(() => {
    if (!container) return;
    setSimFreight(container.freightMad);
    setSimCustoms(container.customsDutyMad);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [container, onClose]);

  const linkedSkus = useMemo(
    () =>
      container
        ? INITIAL_CONTAINER_SKUS.filter(
            (s) => s.originContainerId === container.containerId
          )
        : [],
    [container]
  );

  const linkedParcels = useMemo(
    () =>
      container
        ? INITIAL_COLIS_PARCELS.filter(
            (p) => p.containerId === container.containerId
          )
        : [],
    [container]
  );

  if (!container || !isClient) return null;

  const totalUnits = linkedSkus.reduce(
    (s, sk) => s + sk.buckets.stockDisponible + sk.buckets.stockReserve + sk.buckets.stockFiAlGhayeb,
    0
  );
  const simulatedTotalLanded =
    container.fobValueMad +
    simFreight +
    simCustoms +
    container.tvaImportMad +
    container.transitPortNetMad;
  const simulatedUnitCost =
    totalUnits > 0 ? Math.round(simulatedTotalLanded / totalUnits) : 0;
  const linkedBankRevenue = linkedParcels
    .filter((p) => p.status === "FACTURE_VIRE" && p.bankVirementProof?.verified)
    .reduce((s, p) => s + (p.bankVirementProof?.netBankAmountMad ?? 0), 0);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[8px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(78vw, 1280px)",
          maxWidth: "100vw",
          backgroundColor: "#121418",
          borderInlineStart: "1px solid #262A34",
        }}
        className="no-glass flex flex-col h-full text-white shadow-2xl overflow-hidden"
      >
        {/* Top Header */}
        <header className="shrink-0 bg-[#1A1D24] border-b border-[#262A34] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span dir="ltr" className="text-lg font-black font-mono text-white">
              {container.containerId}
            </span>
            <span className="rounded-lg bg-[#690C25]/70 border border-[#B51A2B]/50 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#FFA586]">
              خزانة الحاوية
            </span>
            <span className="rounded-full bg-emerald-500/15 border border-emerald-500/35 px-3 py-0.5 text-[11px] font-bold text-[#10B981]">
              {container.stageLabelAr}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/inventory"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B51A2B] hover:bg-[#690C25] px-3.5 py-2 text-xs font-bold text-white"
            >
              <span>فتح Dépotage QR</span>
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="h-9 w-9 rounded-xl bg-[#121418] border border-[#262A34] hover:border-slate-500 flex items-center justify-center text-[#94A3B8] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* 5 Clean Cabinet Drawer Tabs */}
        <div className="shrink-0 bg-[#121418] border-b border-[#262A34] px-6 py-3 flex items-center gap-2 overflow-x-auto text-xs">
          {[
            { id: "OVERVIEW", label: "1. نظرة عامة & ICE / PortNet", icon: Ship },
            { id: "PDF_VAULT", label: "2. خزنة PDF والتدقيق التلقائي", icon: FileCheck2 },
            { id: "MANIFEST_SKUS", label: `3. المانيفست والـ SKUs (${linkedSkus.length})`, icon: Package },
            { id: "ROUTE", label: "4. مسار الصين ➔ المغرب", icon: MapPin },
            { id: "SIMULATOR", label: "5. محاكي التكلفة والربح", icon: Calculator },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as CabinetTab)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-bold cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#B51A2B] border-[#B51A2B] text-white"
                    : "bg-[#1A1D24] border-[#262A34] text-[#94A3B8] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {activeTab === "OVERVIEW" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">بيانات المستورد و PortNet</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">المستورد:</span>
                    <span className="font-bold text-white">{container.importerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">ICE المستورد (15 رقم):</span>
                    <span dir="ltr" className="font-mono font-bold text-[#FFA586]">
                      {container.importerIce}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">مرجع PortNet / BAD:</span>
                    <span dir="ltr" className="font-mono text-white">{container.portNetRef}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">الباخرة:</span>
                    <span dir="ltr" className="font-mono text-white">{container.vesselName}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">ملخص الشحنة والوزن</h3>
                <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                  <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3">
                    <span className="block text-[10px] text-[#94A3B8]">الكراتين</span>
                    <span className="text-lg font-black text-white">{container.totalCartons}</span>
                  </div>
                  <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3">
                    <span className="block text-[10px] text-[#94A3B8]">الوزن الإجمالي</span>
                    <span className="text-lg font-black text-[#FFA586]">{container.totalWeightKg} kg</span>
                  </div>
                  <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3">
                    <span className="block text-[10px] text-[#94A3B8]">التكلفة الإجمالية</span>
                    <span className="text-base font-black text-white">
                      {simulatedTotalLanded.toLocaleString("en-US")} MAD
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3">
                    <span className="block text-[10px] text-[#94A3B8]">تاريخ الوصول ETA</span>
                    <span className="text-base font-black text-[#10B981]">{container.etaDate}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "PDF_VAULT" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                  <span>خزنة الوثائق PDF والتدقيق التلقائي المتقاطع (Cross-Document Auto-Audit)</span>
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {container.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className={`rounded-2xl border p-4 space-y-2 ${
                      doc.status === "VERIFIED"
                        ? "bg-[#1A1D24] border-[#262A34]"
                        : "bg-amber-500/10 border-amber-500/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{doc.name}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          doc.status === "VERIFIED"
                            ? "bg-emerald-500/15 text-[#10B981]"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {doc.status === "VERIFIED" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <AlertTriangle className="h-3 w-3" />
                        )}
                        <span>{doc.status}</span>
                      </span>
                    </div>
                    <p dir="ltr" className="font-mono text-[11px] text-[#FFA586]">
                      {doc.fileName}
                    </p>
                    <p className="text-slate-300 leading-relaxed">{doc.auditNote}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "MANIFEST_SKUS" && (
            <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] overflow-hidden">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#262A34] bg-[#121418] text-[#94A3B8] font-mono">
                    <th className="py-3 px-4 text-start">SKU / المنتج</th>
                    <th className="py-3 px-4 text-start">ملصق (50×30mm)</th>
                    <th className="py-3 px-4 text-start">البراند</th>
                    <th className="py-3 px-4 text-end">المتوفر (Disponible)</th>
                    <th className="py-3 px-4 text-end">في الغايب</th>
                    <th className="py-3 px-4 text-end">Unit Landed Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262A34] font-mono tabular-nums">
                  {linkedSkus.map((s) => (
                    <tr key={s.sku}>
                      <td className="py-3 px-4 font-sans">
                        <p className="font-bold text-white">{s.titleAr}</p>
                        <p dir="ltr" className="text-[11px] font-mono text-[#94A3B8]">
                          {s.sku} • {s.variantSpec}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <CompactProductSticker
                          sku={s.sku}
                          barcodeValue={`C128-${s.sku.replace(/-/g, "")}`}
                          brand={s.brand}
                          subtitle={s.variantSpec}
                          priceMad={s.retailPriceMad}
                          size="sm"
                          showPrintButton
                        />
                      </td>
                      <td className="py-3 px-4 text-[#FFA586] font-bold">{s.brand}</td>
                      <td dir="ltr" className="py-3 px-4 text-end text-[#10B981] font-bold">
                        {s.buckets.stockDisponible}
                      </td>
                      <td dir="ltr" className="py-3 px-4 text-end text-amber-300">
                        {s.buckets.stockFiAlGhayeb}
                      </td>
                      <td dir="ltr" className="py-3 px-4 text-end text-white font-bold">
                        {s.unitLandedCostMad} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "ROUTE" && (
            <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">
                مسار الشحن من المصنع بالصين إلى مستودع المغرب (Door-to-Door)
              </h3>
              {[
                { step: 1, label: "المصنع وفحص الجودة (Yiwu / Guangzhou QC)", done: true },
                { step: 2, label: `ميناء الإقلاع (${container.originPort})`, done: container.stageIndex >= 2 },
                { step: 3, label: "العبور البحري إلى ميناء طنجة المتوسط (Tanger-Med)", done: container.stageIndex >= 3 },
                { step: 4, label: "التخليص الجمركي DUM وإصدار BAD PortNet", done: container.stageIndex >= 4 },
                { step: 5, label: `وصول المستودع وتفريغ Dépotage QR (${container.destinationPort})`, done: container.stageIndex >= 5 },
              ].map((st) => (
                <div
                  key={st.step}
                  className="rounded-xl bg-[#121418] border border-[#262A34] p-3.5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center font-mono font-bold ${
                        st.done
                          ? "bg-emerald-500/15 text-[#10B981] border border-[#10B981]"
                          : "bg-amber-500/15 text-[#FFA586] border border-[#FFA586]"
                      }`}
                    >
                      {st.done ? "✓" : st.step}
                    </span>
                    <span className="font-bold text-white">{st.label}</span>
                  </div>
                  <span className={st.done ? "text-[#10B981] font-bold" : "text-amber-300 font-bold"}>
                    {st.done ? "مكتمل" : "قيد التنفيذ"}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "SIMULATOR" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">محاكي التكلفة الحقيقية للوحدة (Landed Cost Simulator)</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[#94A3B8] mb-1">الشحن البحري (Freight MAD)</label>
                    <input
                      type="number"
                      value={simFreight}
                      onChange={(e) => setSimFreight(Math.max(0, Number(e.target.value) || 0))}
                      dir="ltr"
                      className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[#94A3B8] mb-1">الرسوم الجمركية (Douane MAD)</label>
                    <input
                      type="number"
                      value={simCustoms}
                      onChange={(e) => setSimCustoms(Math.max(0, Number(e.target.value) || 0))}
                      dir="ltr"
                      className="w-full rounded-xl bg-[#121418] border border-[#262A34] px-3 py-2 font-mono text-white"
                    />
                  </div>
                  <div className="pt-3 border-t border-[#262A34] flex items-center justify-between font-mono">
                    <span className="font-sans font-bold text-white">Coût de Revient Unitaire</span>
                    <span dir="ltr" className="text-lg font-black text-[#FFA586]">
                      {simulatedUnitCost} MAD / قطعة
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">الطلبيات والسيولة البنكية المرتبطة بالحاوية</h3>
                <div className="rounded-xl bg-[#121418] border border-[#262A34] p-3.5 flex items-center justify-between font-mono">
                  <span className="font-sans text-[#94A3B8]">طلبيات COLIS المرتبطة</span>
                  <span className="font-bold text-white">{linkedParcels.length} طلبيات</span>
                </div>
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 p-3.5 flex items-center justify-between font-mono">
                  <span className="font-sans font-bold text-emerald-300">الكاش البنكي المؤكد (Virement PDF)</span>
                  <span dir="ltr" className="text-base font-black text-[#10B981]">
                    {linkedBankRevenue.toLocaleString("en-US")} MAD
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
