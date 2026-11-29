"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Boxes,
  Ship,
  Scissors,
  Printer,
  ShieldCheck,
  ShieldAlert,
  QrCode,
  Globe,
  Truck,
  ArrowUpRight,
  Sparkles,
  Layers,
  ChevronDown,
  Bell,
  Search,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Camera,
  ExternalLink,
  Flame,
  Radio,
  FileText,
  User,
  Clock,
  Compass,
} from "lucide-react";
import { WmsBulkScannerModal } from "@/components/wms/WmsBulkScannerModal";

export type HoldingBrandKey =
  | "ALL"
  | "MLAHFNA"
  | "DOU"
  | "LE_REEM"
  | "MUQAM"
  | "SABR"
  | "AL_MAHJAR"
  | "SAPINO";

interface BrandOption {
  key: HoldingBrandKey;
  name: string;
  nameAr: string;
  color: string;
  category: string;
}

const BRAND_OPTIONS: BrandOption[] = [
  {
    key: "ALL",
    name: "Mlahfna Holding (All 7 Brands)",
    nameAr: "مجموعة ملاحفنا القابضة (كافة العلامات)",
    color: "#00F0FF",
    category: "Corporate Holding",
  },
  {
    key: "MLAHFNA",
    name: "Mlahfna Saharienne",
    nameAr: "ملاحفنا الصحراوية الأصيلة",
    color: "#690C25",
    category: "Heritage Melhfa",
  },
  {
    key: "DOU",
    name: "DÔU Haute Parfumerie & Soie",
    nameAr: "دُو للأزياء الحريرية والعطور",
    color: "#D4AF37",
    category: "Haute Couture",
  },
  {
    key: "LE_REEM",
    name: "Le Reem Atelier Royal",
    nameAr: "لو ريم للتطريز الملكي",
    color: "#D4AF37",
    category: "Luxury Embroidery",
  },
  {
    key: "MUQAM",
    name: "Muqam Selham & Laine",
    nameAr: "مقام السلهام والوبر الأصيل",
    color: "#5483B3",
    category: "Fine Woolens",
  },
  {
    key: "SABR",
    name: "Sabr Traditional Textile",
    nameAr: "صبر للمنسوجات التقليدية",
    color: "#E6C280",
    category: "Traditional Weaving",
  },
  {
    key: "AL_MAHJAR",
    name: "Al-Mahjar Broderie",
    nameAr: "المهجر للتطريز اليدوي",
    color: "#10B981",
    category: "Handmade Broderie",
  },
  {
    key: "SAPINO",
    name: "Sapino Confection",
    nameAr: "سابينو للخياطة والإنتاج",
    color: "#7DA0CA",
    category: "Garment Manufacturing",
  },
];

export interface MissionControlDashboardProps {
  initialInventoryCount?: number;
  initialInTransitCount?: number;
  initialActiveOrdersCount?: number;
  initialDefectRate?: number;
}

export function MissionControlDashboard({
  initialInventoryCount = 142850,
  initialInTransitCount = 48200,
  initialActiveOrdersCount = 18,
  initialDefectRate = 0.24,
}: MissionControlDashboardProps) {
  const [selectedBrand, setSelectedBrand] = useState<HoldingBrandKey>("ALL");
  const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
  const [isBulkScannerOpen, setIsBulkScannerOpen] = useState(false);
  const [scannerNotification, setScannerNotification] = useState<string | null>(null);

  const activeBrandData =
    BRAND_OPTIONS.find((b) => b.key === selectedBrand) || BRAND_OPTIONS[0];

  // Dynamic KPI Adjustments depending on selected brand
  const kpis = {
    totalInventory:
      selectedBrand === "ALL"
        ? initialInventoryCount
        : Math.round(initialInventoryCount * (selectedBrand === "MLAHFNA" ? 0.38 : selectedBrand === "DOU" ? 0.22 : 0.1)),
    unitsInTransit:
      selectedBrand === "ALL"
        ? initialInTransitCount
        : Math.round(initialInTransitCount * (selectedBrand === "MLAHFNA" ? 0.45 : selectedBrand === "DOU" ? 0.25 : 0.08)),
    activeOrders:
      selectedBrand === "ALL"
        ? initialActiveOrdersCount
        : Math.max(2, Math.round(initialActiveOrdersCount * (selectedBrand === "MLAHFNA" ? 0.4 : 0.25))),
    defectRate: initialDefectRate,
  };

  // Recent Activity Stream
  const activityEvents = [
    {
      id: "evt-01",
      type: "CARTON_RECEIVED",
      title: "Carton #MC-NB-001 Stored in FIFO Rack A1",
      titleAr: "استلام كرتون الأقمشة في رفوف FIFO A1",
      brand: "MLAHFNA",
      time: "4 min ago",
      location: "Dépôt Central Ain Sebaa",
      icon: Boxes,
      badgeColor: "bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/30",
    },
    {
      id: "evt-02",
      type: "UNIT_MANUFACTURED",
      title: "Royal Melhfa Bleu Nuit (#DNA-MLH-2026-X8849) Completed",
      titleAr: "إتمام حياكة ملحفة نيلية معتمدة من المعلم إبراهيم",
      brand: "MLAHFNA",
      time: "12 min ago",
      location: "Atelier Laâyoune Floor",
      icon: Scissors,
      badgeColor: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30",
    },
    {
      id: "evt-03",
      type: "COUNTERFEIT_BLOCKED",
      title: "Counterfeit Scan Blocked: Ed25519 Signature Mismatch",
      titleAr: "رصد وإحباط محاولة مسح كود مزور لعلامة DÔU",
      brand: "DOU",
      time: "34 min ago",
      location: "Casablanca Public IP (196.200.x.x)",
      icon: ShieldAlert,
      badgeColor: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30",
    },
    {
      id: "evt-04",
      type: "LABEL_PRINTED",
      title: "250 RFID Thermal Seals Printed for Suede Winter Cloaks",
      titleAr: "طباعة 250 لصاقة حرارية مشفرة لمعاطف دُو",
      brand: "DOU",
      time: "1 hr ago",
      location: "Station Impression Casablanca",
      icon: Printer,
      badgeColor: "bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/30",
    },
    {
      id: "evt-05",
      type: "CUSTOMS_CLEARED",
      title: "Container MSKU-982410-4 Cleared Customs Port Tanger-Med",
      titleAr: "تخليص جمركي DUM للحاوية القادمة من ميناء نينغبو",
      brand: "ALL",
      time: "2 hr ago",
      location: "Terminal 2 Tanger-Med (DUM-2025-1892)",
      icon: Ship,
      badgeColor: "bg-[#7DA0CA]/15 text-[#7DA0CA] border-[#7DA0CA]/30",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#C1E8FF] font-sans flex flex-col lg:flex-row relative overflow-x-hidden selection:bg-[#00F0FF]/30">
      {/* Background Ambient Cyberpunk Gradient Glow */}
      <div className="fixed top-0 left-1/3 w-[800px] h-[400px] bg-gradient-to-br from-[#00F0FF]/10 via-[#052659]/20 to-transparent blur-[140px] pointer-events-none" />

      {/* =================================================================== */}
      {/* 1. SIDEBAR NAVIGATION                                               */}
      {/* =================================================================== */}
      <aside className="w-full lg:w-72 bg-[#121418]/90 backdrop-blur-2xl border-b lg:border-b-0 lg:border-r border-white/[0.08] p-5 flex flex-col justify-between shrink-0 z-20">
        <div className="space-y-6">
          {/* Logo & Holding Branding */}
          <div className="flex items-center gap-3 pb-4 border-b border-white/[0.08]">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#021024] to-[#052659] border border-[#00F0FF]/50 flex items-center justify-center text-[#00F0FF] shadow-[0_0_20px_rgba(0,240,255,0.3)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold tracking-widest text-[#00F0FF] uppercase block">
                MISSION CONTROL
              </span>
              <h2 className="text-base font-bold text-white tracking-tight">
                MLAHFNA OS
              </h2>
              <span className="text-[10px] font-mono text-white/50 block">
                Holding Supply Chain
              </span>
            </div>
          </div>

          {/* Primary Navigation Menu */}
          <nav className="space-y-1.5">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider px-3 pb-1 block">
              Core Operations
            </span>

            {/* 1. Receiving */}
            <Link
              href="/receiving"
              className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-[#00F0FF]/40 text-white/80 hover:text-white transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/30 flex items-center justify-center text-[#00F0FF] group-hover:scale-105 transition-transform">
                  <Boxes className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-xs font-bold font-mono block">Receiving</span>
                  <span className="text-[10px] text-white/50 font-mono">
                    FIFO Racks &amp; Barcodes
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-[#00F0FF] bg-[#00F0FF]/10 px-2 py-0.5 rounded-full border border-[#00F0FF]/25">
                WMS
              </span>
            </Link>

            {/* 2. Traceability */}
            <Link
              href="/traceability"
              className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-[#D4AF37]/40 text-white/80 hover:text-white transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] group-hover:scale-105 transition-transform">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-xs font-bold font-mono block">Traceability</span>
                  <span className="text-[10px] text-white/50 font-mono">
                    Quantum DNA Graph
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-[#D4AF37] bg-[#D4AF37]/10 px-2 py-0.5 rounded-full border border-[#D4AF37]/25">
                Ed25519
              </span>
            </Link>

            {/* 3. Workshop */}
            <Link
              href="/workshop"
              className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-[#10B981]/40 text-white/80 hover:text-white transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981] group-hover:scale-105 transition-transform">
                  <Scissors className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-xs font-bold font-mono block">Workshop</span>
                  <span className="text-[10px] text-white/50 font-mono">
                    Atelier &amp; Operator Floor
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded-full border border-[#10B981]/25">
                Usine
              </span>
            </Link>

            {/* 4. Print Labels */}
            <Link
              href="/workshop/print-labels"
              className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-amber-400/40 text-white/80 hover:text-white transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                  <Printer className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-xs font-bold font-mono block">Print Labels</span>
                  <span className="text-[10px] text-white/50 font-mono">
                    RFID &amp; 50×30mm Thermal
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/25">
                Print
              </span>
            </Link>
          </nav>

          {/* Quick Shortcuts */}
          <div className="pt-2 border-t border-white/[0.08] space-y-2">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider px-3 pb-1 block">
              Direct Portals
            </span>

            {/* Bulk Multi-Scan Modal Launcher */}
            <button
              type="button"
              onClick={() => setIsBulkScannerOpen(true)}
              className="w-full p-2.5 rounded-xl bg-gradient-to-r from-[#00F0FF]/15 to-[#10B981]/15 border border-[#00F0FF]/35 text-[#00F0FF] hover:brightness-110 font-mono text-xs font-bold flex items-center justify-between transition-all cursor-pointer shadow-sm"
            >
              <span className="flex items-center gap-2">
                <Camera className="h-4 w-4 text-[#00F0FF]" />
                <span>Bulk Multi-Scanner</span>
              </span>
              <span className="h-2 w-2 rounded-full bg-[#10B981] animate-ping" />
            </button>

            {/* Public DPP Link */}
            <Link
              href="/trace/DNA-MLH-2026-X8849"
              target="_blank"
              className="w-full p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[#C1E8FF] font-mono text-xs font-bold flex items-center justify-between transition-all"
            >
              <span className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-[#D4AF37]" />
                <span>Public DPP Passport</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-white/50" />
            </Link>
          </div>
        </div>

        {/* User Profile Footer in Sidebar */}
        <div className="pt-4 border-t border-white/[0.08] flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#052659] border border-[#5483B3]/40 flex items-center justify-center text-white font-mono font-bold shadow-inner">
            AF
          </div>
          <div className="truncate flex-1">
            <h4 className="text-xs font-bold text-white truncate">
              Ayoub Ait Fkir
            </h4>
            <p className="text-[10px] text-white/50 font-mono truncate">
              Operations Director • Holding
            </p>
          </div>
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-400/20" />
        </div>
      </aside>

      {/* =================================================================== */}
      {/* 2. MAIN MISSION CONTROL VIEWPORT                                    */}
      {/* =================================================================== */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
        {/* =================================================================== */}
        {/* TOP BAR: BRAND SELECTOR DROPDOWN & LIVE STATUS                      */}
        {/* =================================================================== */}
        <header className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl bg-[#121418]/80 backdrop-blur-2xl border border-white/[0.08] shadow-xl">
          <div className="flex items-center gap-3">
            {/* Brand Dropdown Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsBrandDropdownOpen(!isBrandDropdownOpen)}
                className="h-11 px-4 rounded-2xl bg-[#050507] border border-white/[0.12] hover:border-white/30 text-white font-mono text-xs font-bold flex items-center gap-2.5 transition-all shadow-inner cursor-pointer"
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: activeBrandData.color }}
                />
                <span className="truncate max-w-[160px] sm:max-w-[200px]">
                  {activeBrandData.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-white/60 ml-1" />
              </button>

              {/* Brand Dropdown Popup */}
              <AnimatePresence>
                {isBrandDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    className="absolute top-13 left-0 w-72 rounded-2xl bg-[#121418] border border-white/[0.12] p-2 shadow-2xl z-50 space-y-1"
                  >
                    <div className="px-3 py-1.5 border-b border-white/[0.08] text-[10px] font-mono text-white/40 uppercase">
                      Select Holding Brand
                    </div>
                    {BRAND_OPTIONS.map((brand) => (
                      <button
                        key={brand.key}
                        type="button"
                        onClick={() => {
                          setSelectedBrand(brand.key);
                          setIsBrandDropdownOpen(false);
                        }}
                        className={`w-full p-2.5 rounded-xl text-start font-mono text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          selectedBrand === brand.key
                            ? "bg-white/[0.1] text-white font-bold"
                            : "text-white/70 hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: brand.color }}
                          />
                          <div>
                            <span className="block">{brand.name}</span>
                            <span className="text-[10px] text-white/40 block">
                              {brand.category}
                            </span>
                          </div>
                        </div>
                        {selectedBrand === brand.key && (
                          <CheckCircle2 className="h-4 w-4 text-[#00F0FF]" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Holding Status Pill */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-[11px] font-mono text-white/60">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>QUANTUM EVENT BUS: ACTIVE</span>
            </div>
          </div>

          {/* Right Top Status & Search */}
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="hidden sm:inline-block px-3 py-1.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] font-bold">
              0 COUNTERFEIT PERMITTED
            </span>

            <div className="h-10 px-3 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center gap-2 text-white/60">
              <Activity className="h-4 w-4 text-[#00F0FF]" />
              <span className="text-white text-xs font-bold tabular-nums">
                24ms LATENCY
              </span>
            </div>
          </div>
        </header>

        {/* Scan Success Banner Feedback */}
        {scannerNotification && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-[#10B981]/20 border border-[#10B981] text-[#10B981] font-mono text-xs font-bold flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>{scannerNotification}</span>
            </span>
            <button
              type="button"
              onClick={() => setScannerNotification(null)}
              className="text-white/60 hover:text-white"
            >
              ✕
            </button>
          </motion.div>
        )}

        {/* =================================================================== */}
        {/* 3. 4 KPI CARDS (TOTAL INVENTORY, IN TRANSIT, WORK ORDERS, DEFECTS) */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Card 1: Total Inventory */}
          <div className="p-5 rounded-3xl bg-[#121418]/70 backdrop-blur-xl border border-white/[0.08] shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#00F0FF]/10 rounded-full blur-2xl group-hover:scale-125 transition-transform" />
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-mono font-medium text-white/60">
                Total Inventory
              </span>
              <div className="h-9 w-9 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/30 flex items-center justify-center text-[#00F0FF]">
                <Boxes className="h-4 w-4" />
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-black font-mono text-white tabular-nums tracking-tight">
                {kpis.totalInventory.toLocaleString()}
              </h3>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#10B981]">
                <ArrowUpRight className="h-3.5 w-3.5" />
                <span>+8.4% MoM • 3 Depots Active</span>
              </div>
            </div>
          </div>

          {/* Card 2: Units in Transit */}
          <div className="p-5 rounded-3xl bg-[#121418]/70 backdrop-blur-xl border border-white/[0.08] shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#D4AF37]/10 rounded-full blur-2xl group-hover:scale-125 transition-transform" />
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-mono font-medium text-white/60">
                Units in Transit
              </span>
              <div className="h-9 w-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                <Ship className="h-4 w-4" />
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-black font-mono text-[#D4AF37] tabular-nums tracking-tight">
                {kpis.unitsInTransit.toLocaleString()}
              </h3>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-white/60">
                <span>4 Containers @ Sea (China ➔ MA)</span>
              </div>
            </div>
          </div>

          {/* Card 3: Active Work Orders */}
          <div className="p-5 rounded-3xl bg-[#121418]/70 backdrop-blur-xl border border-white/[0.08] shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#10B981]/10 rounded-full blur-2xl group-hover:scale-125 transition-transform" />
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-mono font-medium text-white/60">
                Active Work Orders
              </span>
              <div className="h-9 w-9 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                <Scissors className="h-4 w-4" />
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-black font-mono text-white tabular-nums tracking-tight">
                {kpis.activeOrders} Batches
              </h3>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#10B981]">
                <span>98.7% OEE (Atelier Laâyoune)</span>
              </div>
            </div>
          </div>

          {/* Card 4: Defect Rate / Counterfeits */}
          <div className="p-5 rounded-3xl bg-[#121418]/70 backdrop-blur-xl border border-white/[0.08] shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#EF4444]/10 rounded-full blur-2xl group-hover:scale-125 transition-transform" />
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-mono font-medium text-white/60">
                Defect / Shield
              </span>
              <div className="h-9 w-9 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 flex items-center justify-center text-[#EF4444]">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-black font-mono text-white tabular-nums tracking-tight">
                {kpis.defectRate}%
              </h3>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                <span>14 Counterfeit Scans Blocked</span>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 4. GLOBAL MARITIME MAP & CONTAINER TRACKING WIDGET                  */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Maritime Tracking Corridor (2 Cols) */}
          <div className="xl:col-span-2 p-5 sm:p-6 rounded-3xl bg-[#121418]/80 backdrop-blur-2xl border border-white/[0.08] shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#00F0FF]" />
                <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
                  Maritime Container Transit Corridor (Ningbo ➔ Tanger-Med)
                </h3>
              </div>
              <span className="text-[10px] font-mono text-[#D4AF37] bg-[#D4AF37]/10 px-2.5 py-0.5 rounded-full border border-[#D4AF37]/30 font-bold">
                VESSEL: MAERSK MC-KINNEY MØLLER
              </span>
            </div>

            {/* SVG Maritime Route Simulation */}
            <div className="relative w-full h-48 sm:h-56 rounded-2xl bg-[#050507] border border-white/[0.06] overflow-hidden flex items-center justify-center p-3">
              {/* Background Map Grid */}
              <div className="absolute inset-0 bg-[radial-gradient(#5483B3_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />

              <svg className="w-full h-full relative z-10" viewBox="0 0 460 140" fill="none">
                {/* Track Line */}
                <path
                  d="M 25 90 Q 120 20 220 70 T 435 50"
                  stroke="#5483B3"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  opacity="0.3"
                />
                <path
                  d="M 25 90 Q 120 20 220 70 T 435 50"
                  stroke="#00F0FF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Point 1: Ningbo */}
                <circle cx="25" cy="90" r="5" fill="#00F0FF" className="animate-pulse" />
                <text x="25" y="112" fill="#C1E8FF" fontSize="9" fontFamily="monospace" textAnchor="middle">
                  Ningbo (Loaded)
                </text>

                {/* Point 2: Malacca */}
                <circle cx="130" cy="55" r="3.5" fill="#5483B3" />
                <text x="130" y="42" fill="#7DA0CA" fontSize="8" fontFamily="monospace" textAnchor="middle">
                  Malacca
                </text>

                {/* Point 3: Red Sea / Suez */}
                <circle cx="250" cy="75" r="4" fill="#D4AF37" />
                <text x="250" y="95" fill="#D4AF37" fontSize="8" fontFamily="monospace" textAnchor="middle">
                  Suez Canal
                </text>

                {/* Point 4: Tanger-Med */}
                <circle cx="380" cy="50" r="5" fill="#10B981" />
                <text x="380" y="35" fill="#10B981" fontSize="9" fontFamily="monospace" textAnchor="middle">
                  Tanger-Med (Customs)
                </text>

                {/* Point 5: Laâyoune */}
                <circle cx="435" cy="50" r="6" fill="#00F0FF" className="animate-ping" />
                <circle cx="435" cy="50" r="4" fill="#00F0FF" />
                <text x="435" y="72" fill="#00F0FF" fontSize="9" fontFamily="monospace" textAnchor="middle">
                  Laâyoune Depot
                </text>
              </svg>

              {/* Status pill overlay */}
              <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#021024]/85 border border-white/[0.1] backdrop-blur-md text-[11px] font-mono">
                <span className="text-[#00F0FF] font-bold">11,840 NM</span>
                <span className="text-white/40">•</span>
                <span className="text-white/70">19.4 Knots</span>
                <span className="text-white/40">•</span>
                <span className="text-emerald-400 font-bold">ETA: 18 FEB</span>
              </div>
            </div>

            {/* Active Container Metadata Box */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] font-mono text-xs">
                <span className="text-[10px] text-white/50 block">CONTAINER ID</span>
                <span className="font-bold text-white">MSKU-982410-4 (40HC)</span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] font-mono text-xs">
                <span className="text-[10px] text-white/50 block">CUSTOMS DUM</span>
                <span className="font-bold text-[#D4AF37]">DUM-2025-TNG-1892</span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] font-mono text-xs">
                <span className="text-[10px] text-white/50 block">CARGO SPEC</span>
                <span className="font-bold text-emerald-400">4,200 Rolls Ghaz Ghlid</span>
              </div>
            </div>
          </div>

          {/* =================================================================== */}
          {/* 5. RECENT ACTIVITY FEED (IMMUTABLE LOG STREAM)                      */}
          {/* =================================================================== */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#121418]/80 backdrop-blur-2xl border border-white/[0.08] shadow-xl space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#00F0FF]" />
                  <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
                    Recent Activity Feed
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-white/50">LIVE AUDIT</span>
              </div>

              <div className="mt-3 space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {activityEvents.map((evt) => {
                  const Icon = evt.icon;
                  return (
                    <div
                      key={evt.id}
                      className="p-3 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-white/20 transition-all font-mono space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full border font-bold ${evt.badgeColor}`}
                        >
                          {evt.type}
                        </span>
                        <span className="text-[10px] text-white/40 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{evt.time}</span>
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white pt-0.5">
                        {evt.title}
                      </h4>
                      <p className="text-[10px] text-white/50">{evt.location}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-white/[0.06] text-center">
              <Link
                href="/traceability"
                className="text-xs font-mono text-[#00F0FF] hover:underline flex items-center justify-center gap-1"
              >
                <span>View Full Immutable Quantum Ledger</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Embedded WMS Bulk Multi-Scanner Modal */}
      <WmsBulkScannerModal
        isOpen={isBulkScannerOpen}
        onClose={() => setIsBulkScannerOpen(false)}
        onSuccess={(scannedCodes) => {
          setScannerNotification(
            `تم بنجاح مسح ومعالجة دفعة جديدة: ${scannedCodes.length} كود مسجل في مستودع WMS!`
          );
        }}
      />
    </div>
  );
}
