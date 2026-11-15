"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import {
  MessageSquare,
  Ship,
  Truck,
  Thermometer,
  FileDown,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  ShoppingBag,
  Globe,
  Navigation,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  createOmnichannelOrderAction,
  recordLogisticsColdChainAction,
} from "@/actions/omega-singularity.actions";
import { generateLabelBatch } from "@/actions/labels.actions";

export interface SerializedOmnichannelOrderItem {
  id: string;
  orderNumber: string;
  channel: string;
  customerName: string;
  customerPhone: string;
  branchCode: string;
  itemsSummary: string;
  totalTtcMad: number;
  pdfReceiptHash: string;
  ecomSyncStatus: string;
  createdAtIso: string;
}

export interface SerializedLogisticsTrackerItem {
  id: string;
  trackerCode: string;
  transportMode: string;
  vesselOrTruckLabel: string;
  routeOrigin: string;
  routeDestination: string;
  latitude: number;
  longitude: number;
  speedKnotsOrKmh: number;
  temperatureC: number;
  maxAllowedTempC: number;
  isColdChainBreached: boolean;
  recordedAtIso: string;
}

export interface OmnichannelLogisticsCommandProps {
  initialTab: "OMNICHANNEL" | "LOGISTICS";
  initialOrders: SerializedOmnichannelOrderItem[];
  initialTrackers: SerializedLogisticsTrackerItem[];
  availableUnassignedLabelsCount: number;
}

export function OmnichannelLogisticsCommandClient({
  initialTab,
  initialOrders,
  initialTrackers,
  availableUnassignedLabelsCount,
}: OmnichannelLogisticsCommandProps) {
  const [activeTab, setActiveTab] = useState<"OMNICHANNEL" | "LOGISTICS">(
    initialTab
  );
  const [orders, setOrders] =
    useState<SerializedOmnichannelOrderItem[]>(initialOrders);
  const [trackers, setTrackers] =
    useState<SerializedLogisticsTrackerItem[]>(initialTrackers);
  const [unassignedCount, setUnassignedCount] = useState<number>(
    availableUnassignedLabelsCount
  );
  const [isPending, startTransition] = useTransition();
  const [banner, setBanner] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  // Omnichannel Form State
  const [channel, setChannel] = useState<
    "WHATSAPP" | "SHOPIFY_ECOM" | "B2B_PORTAL"
  >("WHATSAPP");
  const [customerName, setCustomerName] = useState<string>(
    "دار الأزياء السلطانية — العيون"
  );
  const [customerPhone, setCustomerPhone] = useState<string>("+212661998877");
  const [branchCode, setBranchCode] = useState<string>("BR-CASA-ANFA");
  const [itemsSummary, setItemsSummary] = useState<string>(
    "15x ملحفنة حرير تادلة الممشط + 2x كرتون شحن RFID"
  );
  const [totalTtcMad, setTotalTtcMad] = useState<number>(21750);
  const [autoGenerateCartonSticker, setAutoGenerateCartonSticker] =
    useState<boolean>(true);

  // Logistics Cold-Chain Form State
  const [trackerCode, setTrackerCode] = useState<string>(
    `TRK-MA-${Math.floor(1000 + Math.random() * 8999)}`
  );
  const [transportMode, setTransportMode] = useState<
    "MARINE_TRAFFIC_VESSEL" | "TRACCAR_TRUCK" | "COLD_CHAIN_REEFER"
  >("MARINE_TRAFFIC_VESSEL");
  const [vesselOrTruckLabel, setVesselOrTruckLabel] = useState<string>(
    "CMA CGM TANGER MED EXPRESS — Conteneur #MSKU-908412"
  );
  const [routeOrigin, setRouteOrigin] = useState<string>(
    "ميناء طنجة المتوسط (Tanger-Med)"
  );
  const [routeDestination, setRouteDestination] = useState<string>(
    "المركز اللوجستي الدار البيضاء -> الداخلة"
  );
  const [temperatureC, setTemperatureC] = useState<number>(18.4);
  const [maxAllowedTempC, setMaxAllowedTempC] = useState<number>(24.0);

  function handleDownloadOrderPackingSlipPdf(
    order: SerializedOmnichannelOrderItem
  ) {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 36, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("MLAHFNA HOLDING S.A. - OMNICHANNEL PACKING SLIP", 14, 16);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Order: ${order.orderNumber}  |  Channel: ${order.channel}  |  Branch: ${order.branchCode}`,
      14,
      26
    );

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Customer & Fulfillment Details", 14, 50);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Customer Phone: ${order.customerPhone}`, 14, 60);
    doc.text(`Total TTC: ${order.totalTtcMad.toLocaleString()} MAD`, 14, 68);
    doc.text(`Sync Status: ${order.ecomSyncStatus}`, 14, 76);
    doc.text(`Cryptographic Receipt Hash: ${order.pdfReceiptHash}`, 14, 84);

    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.5);
    doc.roundedRect(14, 96, 182, 42, 3, 3, "S");
    doc.setFont("courier", "bold");
    doc.text(`CARTON QR VERIFICATION: ${order.orderNumber}`, 20, 110);
    doc.text(
      `VERIFY URL: https://mlahfna.ma/scan/${order.orderNumber}`,
      20,
      120
    );
    doc.text("STATUS: STICK & SCAN READY FOR DISPATCH", 20, 130);

    doc.save(`MLAHFNA-ORDER-${order.orderNumber}.pdf`);
  }

  function handleCreateOmnichannelOrder(e: FormEvent) {
    e.preventDefault();
    setBanner(null);

    startTransition(async () => {
      const res = await createOmnichannelOrderAction({
        channel,
        customerName,
        customerPhone,
        branchCode,
        itemsSummary,
        totalTtcMad,
      });

      if (!res.success) {
        setBanner({ kind: "err", text: res.error });
        return;
      }

      let labelMsg = "";
      if (autoGenerateCartonSticker) {
        const lblRes = await generateLabelBatch({
          type: "CARTON",
          quantity: 1,
          sheetFormat: "THERMAL_100X150",
          productNamePlaceholder: `ORDER ${res.data.orderNumber} - ${branchCode}`,
        });
        if (lblRes.success && lblRes.data.labels[0]) {
          setUnassignedCount((c) => c + 1);
          labelMsg = ` + تم توليد ملصق كرتون شحن مشفر (${lblRes.data.labels[0].code})`;
        }
      }

      const newOrder: SerializedOmnichannelOrderItem = {
        id: `ord_${Date.now()}`,
        orderNumber: res.data.orderNumber,
        channel,
        customerName,
        customerPhone,
        branchCode,
        itemsSummary,
        totalTtcMad,
        pdfReceiptHash: res.data.pdfReceiptHash,
        ecomSyncStatus: "SYNCED_REALTIME",
        createdAtIso: new Date().toISOString().slice(0, 19).replace("T", " "),
      };

      setOrders((prev) => [newOrder, ...prev]);
      setBanner({
        kind: "ok",
        text: `تم تسجيل الطلب الموحد (${res.data.orderNumber}) عبر ${channel} وتوثيق إيصال PDF المشفر (${res.data.pdfReceiptHash})${labelMsg}!`,
      });
    });
  }

  function handleRecordTelemetry(e: FormEvent) {
    e.preventDefault();
    setBanner(null);

    startTransition(async () => {
      const res = await recordLogisticsColdChainAction({
        trackerCode,
        transportMode,
        vesselOrTruckLabel,
        routeOrigin,
        routeDestination,
        latitude: 35.8844,
        longitude: -5.5026,
        speedKnotsOrKmh: transportMode === "MARINE_TRAFFIC_VESSEL" ? 19.4 : 84.0,
        temperatureC,
        maxAllowedTempC,
      });

      if (!res.success) {
        setBanner({ kind: "err", text: res.error });
        return;
      }

      const newTracker: SerializedLogisticsTrackerItem = {
        id: `trk_${Date.now()}`,
        trackerCode,
        transportMode,
        vesselOrTruckLabel,
        routeOrigin,
        routeDestination,
        latitude: 35.8844,
        longitude: -5.5026,
        speedKnotsOrKmh: transportMode === "MARINE_TRAFFIC_VESSEL" ? 19.4 : 84.0,
        temperatureC,
        maxAllowedTempC,
        isColdChainBreached: res.data.isColdChainBreached,
        recordedAtIso: new Date().toISOString().slice(0, 19).replace("T", " "),
      };

      setTrackers((prev) => [newTracker, ...prev]);
      setTrackerCode(`TRK-MA-${Math.floor(1000 + Math.random() * 8999)}`);

      setBanner({
        kind: res.data.isColdChainBreached ? "err" : "ok",
        text: res.data.isColdChainBreached
          ? `تحذير سلسلة التبريد! تجاوزت درجة الحرارة (${temperatureC}°C) الحد الأقصى (${maxAllowedTempC}°C) للناقلة ${vesselOrTruckLabel}!`
          : `تم تسجيل قراءة التتبع البحري/البري (${trackerCode}) بنجاح — سلسلة التبريد آمنة (${temperatureC}°C).`,
      });
    });
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 lg:p-8 space-y-6"
    >
      {/* Header */}
      <header className="rounded-2xl border border-cyan-500/30 bg-gradient-to-l from-cyan-950/60 via-slate-900 to-slate-950 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
              <Globe className="h-4 w-4" />
              <span>
                PILLARS 6 & 8 • OMNICHANNEL COMMERCE, MARINETRAFFIC & COLD-CHAIN
                LOGISTICS
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              منصة التجارة الموحدة (WhatsApp / B2B) واللوجستيات البحرية وسلسلة
              التبريد
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl">
              مزامنة فورية لطلبات واتساب والمتجر الإلكتروني وبوابة الجملة B2B مع
              إصدار ملصقات كراتين الشحن التلقائية، وتتبع السفن والشاحنات المبردة
              عبر الممر اللوجستي المغربي.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/settings/labels"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-900/50 transition"
            >
              <QrCode className="h-4 w-4" />
              <span>محرك الملصقات ({unassignedCount} جاهز)</span>
            </Link>
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("OMNICHANNEL")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  activeTab === "OMNICHANNEL"
                    ? "bg-emerald-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Pillar 6: التجارة الموحدة</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("LOGISTICS")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  activeTab === "LOGISTICS"
                    ? "bg-cyan-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Ship className="h-3.5 w-3.5" />
                <span>Pillar 8: الملاحة وسلسلة التبريد</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3.5 text-sm flex items-center justify-between gap-3 ${
            banner.kind === "ok"
              ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-200"
              : "border-rose-500/40 bg-rose-950/50 text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {banner.kind === "ok" ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs underline cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      {activeTab === "OMNICHANNEL" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Omnichannel Order Intake Form */}
          <form
            onSubmit={handleCreateOmnichannelOrder}
            className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-emerald-400" />
                <span>تسجيل طلب موحد (WhatsApp / Shopify / B2B)</span>
              </h2>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                Real-Time Sync
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(["WHATSAPP", "SHOPIFY_ECOM", "B2B_PORTAL"] as const).map(
                (ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className={`rounded-xl border py-2 px-2 text-center text-[11px] font-bold transition cursor-pointer ${
                      channel === ch
                        ? "border-emerald-500 bg-emerald-950/50 text-emerald-300"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {ch}
                  </button>
                )
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                اسم العميل أو شريك الجملة B2B
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  هاتف واتساب العميل
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-xs text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  فرع التجهيز والشحن
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                تفاصيل الأثواب والكراتين المطلوبة
              </label>
              <input
                type="text"
                value={itemsSummary}
                onChange={(e) => setItemsSummary(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                إجمالي الطلب شامل الضريبة (TTC MAD)
              </label>
              <input
                type="number"
                min={100}
                value={totalTtcMad}
                onChange={(e) => setTotalTtcMad(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-sm text-white"
              />
            </div>

            <label className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-emerald-200 cursor-pointer">
              <input
                type="checkbox"
                checked={autoGenerateCartonSticker}
                onChange={(e) => setAutoGenerateCartonSticker(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-emerald-500"
              />
              <span>
                توليد ملصق كرتون شحن حراري (100×150mm ZPL/PDF) تلقائياً لهذا
                الطلب
              </span>
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-3 text-xs font-bold text-white shadow-lg transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>تأكيد الطلب الموحد وإصدار بوليصة الشحن PDF</span>
            </button>
          </form>

          {/* Omnichannel Orders Feed */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                سجل طلبات التجارة الموحدة (Omnichannel Orders — {orders.length})
              </h2>
              <span className="text-xs text-slate-400">
                مربوط مع محرك طباعة بوليصات PDF
              </span>
            </div>

            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {ord.orderNumber}
                      </span>
                      <span className="rounded-md bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                        {ord.channel}
                      </span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {ord.branchCode}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {ord.customerName}{" "}
                      <span className="text-xs font-mono text-slate-400">
                        ({ord.customerPhone})
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">
                      {ord.itemsSummary}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">
                      Receipt Hash: {ord.pdfReceiptHash}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="text-base font-bold text-emerald-300 font-mono">
                      {ord.totalTtcMad.toLocaleString()} MAD
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadOrderPackingSlipPdf(ord)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-600 hover:text-white px-3 py-1.5 text-xs font-semibold text-emerald-300 transition cursor-pointer"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>بوليصة الشحن PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Cold Chain & MarineTraffic Telemetry Form */}
          <form
            onSubmit={handleRecordTelemetry}
            className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Navigation className="h-5 w-5 text-cyan-400" />
                <span>تسجيل قراءة MarineTraffic / Traccar</span>
              </h2>
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                IoT Cold-Chain
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  "MARINE_TRAFFIC_VESSEL",
                  "TRACCAR_TRUCK",
                  "COLD_CHAIN_REEFER",
                ] as const
              ).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTransportMode(mode)}
                  className={`rounded-xl border py-2 px-2 text-center text-[10px] font-bold transition cursor-pointer ${
                    transportMode === mode
                      ? "border-cyan-500 bg-cyan-950/50 text-cyan-300"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  {mode.replace(/_/g, " ")}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                اسم السفينة أو الشاحنة المبردة
              </label>
              <input
                type="text"
                value={vesselOrTruckLabel}
                onChange={(e) => setVesselOrTruckLabel(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  نقطة الانطلاق
                </label>
                <input
                  type="text"
                  value={routeOrigin}
                  onChange={(e) => setRouteOrigin(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  الوجهة اللوجستية
                </label>
                <input
                  type="text"
                  value={routeDestination}
                  onChange={(e) => setRouteDestination(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  درجة الحرارة الحالية (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={temperatureC}
                  onChange={(e) => setTemperatureC(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-sm text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  الحد الأقصى المسموح (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={maxAllowedTempC}
                  onChange={(e) => setMaxAllowedTempC(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-4 py-3 text-xs font-bold text-white shadow-lg transition cursor-pointer"
            >
              <Thermometer className="h-4 w-4" />
              <span>تسجيل نبضة التتبع وفحص سلامة سلسلة التبريد</span>
            </button>
          </form>

          {/* Active Fleet & Cold-Chain Monitor */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h2 className="text-base font-bold text-white">
              أسطول النقل البحري والبري المتتبع حياً ({trackers.length} ناقلة)
            </h2>

            <div className="space-y-3">
              {trackers.map((trk) => (
                <div
                  key={trk.id}
                  className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                    trk.isColdChainBreached
                      ? "border-rose-500/50 bg-rose-950/30"
                      : "border-slate-800 bg-slate-950/90"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {trk.transportMode === "MARINE_TRAFFIC_VESSEL" ? (
                        <Ship className="h-4 w-4 text-cyan-400" />
                      ) : (
                        <Truck className="h-4 w-4 text-emerald-400" />
                      )}
                      <span className="font-mono text-xs font-bold text-cyan-300">
                        {trk.trackerCode}
                      </span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                        {trk.transportMode}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {trk.vesselOrTruckLabel}
                    </div>
                    <div className="text-xs text-slate-400">
                      {trk.routeOrigin} ⟵ {trk.routeDestination}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <div
                      className={`text-lg font-mono font-bold ${
                        trk.isColdChainBreached
                          ? "text-rose-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {trk.temperatureC.toFixed(1)}°C{" "}
                      <span className="text-xs text-slate-400">
                        / max {trk.maxAllowedTempC}°C
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        trk.isColdChainBreached
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      }`}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      <span>
                        {trk.isColdChainBreached
                          ? "COLD CHAIN BREACH"
                          : "COLD CHAIN INTACT"}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
