"use client";

import * as React from "react";
import {
  Ship,
  Truck,
  ShieldAlert,
  CheckCircle2,
  AlertOctagon,
  Thermometer,
  UserX,
  Plus,
} from "lucide-react";
import type {
  MaritimeContainer,
  CourierDispatchOrder,
  BlacklistedAddress,
} from "../types/logistics";

const INITIAL_CONTAINERS: MaritimeContainer[] = [
  {
    id: "c-01",
    containerNumber: "TGHU-882031-4",
    size: "40ft_HQ",
    vessel: "CMA CGM TANGER MED EXPRESS",
    originPort: "Ningbo-Zhoushan Port (Chine)",
    destinationPort: "Port Tanger-Med (Maroc)",
    eta: "Dans 36 Heures (18 Nov)",
    contents: "Rouleaux Coton Supima Écru 120g & Soie",
    declaredValueMad: 2400000,
    weightTons: 22.4,
    iotTemperatureCelsius: 21.2,
    iotHumidityPct: 46.0,
    customsDumNumber: "DUM-904812-TGR",
    customsStatus: "SCANNER_GREEN",
    supplierPartner: "Ayoub Ait Fkir (Zhejiang Silk & Textile Exports)",
  },
  {
    id: "c-02",
    containerNumber: "TGHU-882032-0",
    size: "40ft_HQ",
    vessel: "CMA CGM TANGER MED EXPRESS",
    originPort: "Ningbo-Zhoushan Port (Chine)",
    destinationPort: "Port Tanger-Med (Maroc)",
    eta: "Dans 36 Heures (18 Nov)",
    contents: "Tissus Turkish 3D Embossed & Jacquard",
    declaredValueMad: 2100000,
    weightTons: 19.8,
    iotTemperatureCelsius: 21.0,
    iotHumidityPct: 44.5,
    customsDumNumber: "DUM-904812-TGR",
    customsStatus: "SCANNER_GREEN",
    supplierPartner: "Ayoub Ait Fkir (Zhejiang Silk & Textile Exports)",
  },
  {
    id: "c-03",
    containerNumber: "TGHU-882033-5",
    size: "40ft_HQ",
    vessel: "CMA CGM TANGER MED EXPRESS",
    originPort: "Ningbo-Zhoushan Port (Chine)",
    destinationPort: "Port Tanger-Med (Maroc)",
    eta: "À Quai Tanger-Med",
    contents: "Soie Al-Mehjer & Broderies Fil Doré 24k",
    declaredValueMad: 3200000,
    weightTons: 16.5,
    iotTemperatureCelsius: 20.8,
    iotHumidityPct: 42.0,
    customsDumNumber: "DUM-904810-TGR",
    customsStatus: "BAD_ISSUED",
    supplierPartner: "Ayoub Ait Fkir (Zhejiang Silk & Textile Exports)",
  },
  {
    id: "c-04",
    containerNumber: "TGHU-882034-1",
    size: "40ft_HQ",
    vessel: "CMA CGM TANGER MED EXPRESS",
    originPort: "Ningbo-Zhoushan Port (Chine)",
    destinationPort: "Port Tanger-Med (Maroc)",
    eta: "Dédouané • Route vers Nouaceur",
    contents: "Packs 5x Pulls Jacquard Muqam (199 MAD)",
    declaredValueMad: 1850000,
    weightTons: 21.0,
    iotTemperatureCelsius: 22.1,
    iotHumidityPct: 48.0,
    customsDumNumber: "DUM-904805-TGR",
    customsStatus: "CLEARED_WAREHOUSE",
    supplierPartner: "Zhejiang Knitwear Corp (Ayoub Ait Fkir)",
  },
];

const INITIAL_DISPATCH_ORDERS: CourierDispatchOrder[] = [
  {
    id: "ord-1",
    orderNumber: "CMD-94101",
    customerName: "Kawtar B.",
    customerPhone: "+212 661-492102",
    city: "Casablanca (Anfa)",
    address: "Boulevard d'Anfa, Résidence Al Yasmine Appt 12",
    carrier: "OZON_EXPRESS",
    amountMad: 890,
    itemsDescription: "1x Mlahfa Soie Rouge + 1x Ghaz Ghlid",
    status: "LIVRE",
    trackingCode: "OZN-MA-8849201",
    dispatchedAt: "2026-11-15 09:30",
    deliveredAt: "2026-11-15 16:45",
    codRemittanceStatus: "RECONCILED_BANK_5141",
  },
  {
    id: "ord-2",
    orderNumber: "CMD-94102",
    customerName: "Yassine M.",
    customerPhone: "+212 672-890144",
    city: "Marrakech (Gueliz)",
    address: "Avenue Mohammed V, Gueliz",
    carrier: "ASMENA",
    amountMad: 1250,
    itemsDescription: "1x Mlahfa Al-Mehjer 70 MAD Broderie",
    status: "IN_TRANSIT",
    trackingCode: "ASM-RAK-401928",
    dispatchedAt: "2026-11-16 08:15",
    codRemittanceStatus: "HELD_BY_CARRIER",
  },
  {
    id: "ord-3",
    orderNumber: "CMD-94103",
    customerName: "Aicha S.",
    customerPhone: "+212 660-319082",
    city: "Laâyoune",
    address: "Quartier Al Wahda, Rue 14",
    carrier: "AMANA_BARID",
    amountMad: 650,
    itemsDescription: "2x Mlahfa Turkish 3D Jacquard",
    status: "LIVRE",
    trackingCode: "AMN-SUD-90412",
    dispatchedAt: "2026-11-14 10:00",
    deliveredAt: "2026-11-15 18:20",
    codRemittanceStatus: "HELD_BY_CARRIER",
  },
  {
    id: "ord-4",
    orderNumber: "CMD-94104",
    customerName: "Tariq K.",
    customerPhone: "+212 655-110942",
    city: "Rabat (Agdal)",
    address: "Avenue de France, Agdal",
    carrier: "OZON_EXPRESS",
    amountMad: 199,
    itemsDescription: "Pack 5x Pulls Jacquard Muqam",
    status: "CONFIRMED",
    trackingCode: "OZN-RBT-19203",
    dispatchedAt: "2026-11-16 10:15",
    codRemittanceStatus: "PENDING_COLLECTION",
  },
];

const INITIAL_BLACKLIST: BlacklistedAddress[] = [
  {
    id: "bl-1",
    phone: "+212 611-998877",
    customerName: "Ghost Lead (Fake Identity)",
    city: "Casablanca",
    addressSnippet: "Derb Ghallef Rue 12 (Adresse Inexistante)",
    reason: "REPEATED_REFUSALS",
    refusedOrdersCount: 4,
    blacklistedAt: "2026-11-10",
    preventedLossMad: 3400,
  },
  {
    id: "bl-2",
    phone: "+212 622-445566",
    customerName: "Simulated Competitor Probe",
    city: "Marrakech",
    addressSnippet: "Numéro Injoignable après expédition",
    reason: "GHOST_PHONE",
    refusedOrdersCount: 3,
    blacklistedAt: "2026-11-12",
    preventedLossMad: 2650,
  },
];

export function LogisticsHub() {
  const [activeTab, setActiveTab] = React.useState<"china-imports" | "courier-dispatch" | "fraud-blacklist">("china-imports");
  const [containers] = React.useState<MaritimeContainer[]>(INITIAL_CONTAINERS);
  const [dispatchOrders, setDispatchOrders] = React.useState<CourierDispatchOrder[]>(INITIAL_DISPATCH_ORDERS);
  const [blacklist, setBlacklist] = React.useState<BlacklistedAddress[]>(INITIAL_BLACKLIST);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  // Blacklist modal state
  const [isBlacklistModalOpen, setIsBlacklistModalOpen] = React.useState(false);
  const [blPhone, setBlPhone] = React.useState("");
  const [blName, setBlName] = React.useState("");
  const [blCity, setBlCity] = React.useState("Casablanca");
  const [blReason, setBlReason] = React.useState<"REPEATED_REFUSALS" | "GHOST_PHONE" | "FAKE_LOCATION">("REPEATED_REFUSALS");

  const totalMaritimeValue = containers.reduce((acc, c) => acc + c.declaredValueMad, 0);
  const totalPendingCod = dispatchOrders
    .filter((o) => o.codRemittanceStatus === "HELD_BY_CARRIER" || o.codRemittanceStatus === "PENDING_COLLECTION")
    .reduce((acc, o) => acc + o.amountMad, 0);

  const handleDispatchOrder = (orderId: string, carrier: "OZON_EXPRESS" | "ASMENA") => {
    setDispatchOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return {
            ...ord,
            status: "IN_TRANSIT",
            carrier,
            trackingCode: `${carrier === "OZON_EXPRESS" ? "OZN" : "ASM"}-AUTO-${Math.floor(10000 + Math.random() * 90000)}`,
          };
        }
        return ord;
      })
    );
    setToastMessage(`Order ${orderId} automatically dispatched to ${carrier}. Tracking code generated.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleAddBlacklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blPhone.trim()) return;

    const newBl: BlacklistedAddress = {
      id: `bl-${Date.now()}`,
      phone: blPhone.trim(),
      customerName: blName.trim() || "Suspicious Buyer",
      city: blCity,
      addressSnippet: "Automatic system fraud flag",
      reason: blReason,
      refusedOrdersCount: 1,
      blacklistedAt: new Date().toISOString().split("T")[0],
      preventedLossMad: 850,
    };

    setBlacklist((prev) => [newBl, ...prev]);
    setIsBlacklistModalOpen(false);
    setBlPhone("");
    setBlName("");
    setToastMessage(`Phone ${newBl.phone} added to anti-fraud blacklist.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] text-xs font-mono font-medium animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* EXECUTIVE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30">
              PILLAR #03, #04 &amp; #19
            </span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
              Ningbo ➔ Tanger-Med
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              PORTNET EDI ACTIVE
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Global Supply Chain &amp; Domestic Logistics Hub
            </h1>
            <span className="text-sm sm:text-base font-bold text-[#EF4444]" dir="rtl">
              سلاسل الإمداد العالمية والشحن الداخلي والدفع عند الاستلام
            </span>
          </div>

          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            Maritime container tracking from Ningbo Port (China) to Tanger-Med, DUM customs clearance, courier dispatch (Ozon Express, Asmena, Amana), and anti-fraud fake address blacklisting.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsBlacklistModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-300 font-bold text-xs font-mono hover:bg-rose-600/30 transition-all cursor-pointer"
          >
            <UserX className="h-4 w-4" />
            <span>Blacklist Phone / Address</span>
          </button>
        </div>
      </div>

      {/* 4 CORE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Maritime Cargo in Transit</span>
            <span dir="rtl">قيمة البضائع البحرية الجارية</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-emerald-400 tabular-nums">
            {totalMaritimeValue.toLocaleString()} MAD
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-slate-300">
            <span>14x 40ft HQ Containers</span>
            <span className="text-[10px] text-[#EF4444]">CMA CGM Express</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Port Tanger-Med Clearance</span>
            <span dir="rtl">التخليص الجمركي بميناء طنجة</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-white tabular-nums">
            DUM #904812
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-emerald-400">
            <span>Scanner Vert • BAD Anticipé</span>
            <span className="text-[10px] text-slate-400">PortNet Conforme</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Active Domestic COD In Flight</span>
            <span dir="rtl">أموال الدفع عند الاستلام لدى الناقلين</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-[#EF4444] tabular-nums">
            {totalPendingCod.toLocaleString()} MAD
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-slate-400">
            <span>Ozon / Asmena / Amana</span>
            <span className="text-[10px] text-emerald-400">48h Remittance</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Fraud Blacklist Shield</span>
            <span dir="rtl">درع حظر العناوين الوهمية</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-rose-400 tabular-nums">
            {blacklist.length} Blocked
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-slate-400">
            <span>Économie Frais Transport</span>
            <span className="text-[10px] text-emerald-400">Loss Prevented</span>
          </div>
        </div>
      </div>

      {/* TABBED INTERACTION */}
      <div className="rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-2 bg-[#0b0f19] border-b border-slate-700/60 overflow-x-auto">
          <button
            onClick={() => setActiveTab("china-imports")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "china-imports"
                ? "bg-[#111827] text-[#EF4444] border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Ship className="h-3.5 w-3.5" />
            <span>Ningbo ➔ Tanger-Med Maritime Tree</span>
          </button>

          <button
            onClick={() => setActiveTab("courier-dispatch")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "courier-dispatch"
                ? "bg-[#111827] text-[#EF4444] border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            <span>Courier Dispatch &amp; COD Remittance</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#EF4444]/20 text-[#EF4444]">
              {dispatchOrders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("fraud-blacklist")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "fraud-blacklist"
                ? "bg-[#111827] text-[#EF4444] border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Anti-Fraud Fake Address Blacklist</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500/20 text-rose-400">
              {blacklist.length}
            </span>
          </button>
        </div>

        {/* Tab 1: China Imports Maritime Tree */}
        {activeTab === "china-imports" && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Maritime Container Tree (Partner: Ayoub Ait Fkir)
                </h3>
                <p className="text-xs text-slate-400">
                  Tracking vessel CMA CGM Tanger Med Express with integrated IoT telemetry and anticipated PortNet BAD clearance.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                14 Conteneurs • ETA 36h
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {containers.map((container) => (
                <div
                  key={container.id}
                  className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-700/80 space-y-3 font-mono text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-[#EF4444] uppercase">
                        {container.size} HQ • {container.containerNumber}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-0.5">
                        {container.contents}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Navire: <strong className="text-slate-200">{container.vessel}</strong>
                      </p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        container.customsStatus === "BAD_ISSUED" || container.customsStatus === "CLEARED_WAREHOUSE"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30"
                      }`}
                    >
                      {container.customsStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#111827] border border-slate-800 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Valeur Déclarée:</span>
                      <span className="text-emerald-400 font-bold">{container.declaredValueMad.toLocaleString()} MAD</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Dossier Douane DUM:</span>
                      <span className="text-white font-bold">{container.customsDumNumber}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Capteur IoT Temp:</span>
                      <span className="text-white flex items-center gap-1">
                        <Thermometer className="h-3 w-3 text-[#EF4444]" />
                        {container.iotTemperatureCelsius}°C ({container.iotHumidityPct}%)
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">ETA / Statut:</span>
                      <span className="text-[#EF4444] font-bold">{container.eta}</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-2 flex justify-between">
                    <span>Partenaire Sourcing:</span>
                    <span className="text-slate-200 font-semibold">{container.supplierPartner}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Courier Dispatch & COD */}
        {activeTab === "courier-dispatch" && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Domestic Express Courier Dispatch Queue
                </h3>
                <p className="text-xs text-slate-400">
                  Automated parcel handover to Ozon Express, Asmena Logistics, and Amana Barid Al-Maghrib.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-[#0b0f19]">
              <table className="w-full text-start text-xs font-mono">
                <thead className="bg-[#111827] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700/80">
                  <tr>
                    <th className="px-4 py-3 text-start">Order #</th>
                    <th className="px-4 py-3 text-start">Customer &amp; City</th>
                    <th className="px-4 py-3 text-start">Items</th>
                    <th className="px-4 py-3 text-start">Amount &amp; COD</th>
                    <th className="px-4 py-3 text-start">Carrier &amp; Tracking</th>
                    <th className="px-4 py-3 text-start">Status &amp; Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {dispatchOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-white">{ord.orderNumber}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-200">{ord.customerName}</div>
                        <div className="text-[11px] text-slate-400">{ord.city} • {ord.customerPhone}</div>
                      </td>
                      <td className="px-4 py-3">{ord.itemsDescription}</td>
                      <td className="px-4 py-3 font-bold text-[#EF4444]">{ord.amountMad} MAD</td>
                      <td className="px-4 py-3">
                        <div className="text-slate-200 font-semibold">{ord.carrier}</div>
                        <div className="text-[10px] text-slate-400">{ord.trackingCode}</div>
                      </td>
                      <td className="px-4 py-3">
                        {ord.status === "CONFIRMED" ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleDispatchOrder(ord.id, "OZON_EXPRESS")}
                              className="px-2 py-1 rounded bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/30 text-[10px] font-bold"
                            >
                              Dispatch Ozon
                            </button>
                            <button
                              onClick={() => handleDispatchOrder(ord.id, "ASMENA")}
                              className="px-2 py-1 rounded bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/30 text-[10px] font-bold"
                            >
                              Dispatch Asmena
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              ord.status === "LIVRE"
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30"
                            }`}
                          >
                            {ord.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Fraud Blacklist Shield */}
        {activeTab === "fraud-blacklist" && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-500" />
                  <span>Anti-Fraud Customer Phone &amp; Address Blacklist</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Suspicious phone numbers, competitor probing attempts, and ghost addresses are automatically blocked before dispatch to prevent delivery loss fees.
                </p>
              </div>

              <button
                onClick={() => setIsBlacklistModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold font-mono hover:bg-rose-700 transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Blacklist Rule</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-[#0b0f19]">
              <table className="w-full text-start text-xs font-mono">
                <thead className="bg-[#111827] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700/80">
                  <tr>
                    <th className="px-4 py-3 text-start">Blocked Phone</th>
                    <th className="px-4 py-3 text-start">Entity / Flag Name</th>
                    <th className="px-4 py-3 text-start">City</th>
                    <th className="px-4 py-3 text-start">Flag Reason</th>
                    <th className="px-4 py-3 text-start">Refusals</th>
                    <th className="px-4 py-3 text-start">Loss Prevented</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {blacklist.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-rose-400">{item.phone}</td>
                      <td className="px-4 py-3 text-white font-semibold">{item.customerName}</td>
                      <td className="px-4 py-3">{item.city}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                          {item.reason}
                        </span>
                      </td>
                      <td className="px-4 py-3">{item.refusedOrdersCount} Refus</td>
                      <td className="px-4 py-3 font-bold text-emerald-400">+{item.preventedLossMad} MAD</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: ADD BLACKLIST */}
      {isBlacklistModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl bg-[#111827] border border-slate-700 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertOctagon className="h-4 w-4 text-rose-500" />
                <span>Add Fraud Blacklist Record</span>
              </h3>
              <button onClick={() => setIsBlacklistModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddBlacklist} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-slate-300 block mb-1">Customer Phone (+212)</label>
                <input
                  type="text"
                  required
                  placeholder="+212 6..."
                  value={blPhone}
                  onChange={(e) => setBlPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Flag Name / Identifier</label>
                <input
                  type="text"
                  placeholder="e.g. Ghost Buyer #99"
                  value={blName}
                  onChange={(e) => setBlName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">City</label>
                <input
                  type="text"
                  value={blCity}
                  onChange={(e) => setBlCity(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Reason for Flag</label>
                <select
                  value={blReason}
                  onChange={(e) => setBlReason(e.target.value as "REPEATED_REFUSALS" | "GHOST_PHONE" | "FAKE_LOCATION")}
                  className="w-full p-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white"
                >
                  <option value="REPEATED_REFUSALS">Multiple Delivery Refusals (&gt;2)</option>
                  <option value="GHOST_PHONE">Ghost / Unreachable Phone Number</option>
                  <option value="FAKE_LOCATION">Non-Existent Address Pattern</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsBlacklistModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 text-white font-bold"
                >
                  Confirm Blacklist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
