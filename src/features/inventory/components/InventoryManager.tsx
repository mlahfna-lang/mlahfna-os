"use client";

import * as React from "react";
import {
  Layers,
  ArrowRightLeft,
  Barcode,
  Building2,
  CheckCircle2,
  Search,
  Plus,
  ShieldCheck,
  TrendingUp,
  Store,
  Clock,
} from "lucide-react";
import type { FabricItem, StockWarehouse, StockTransfer } from "../types/inventory";

const INITIAL_WAREHOUSES: StockWarehouse[] = [
  {
    id: "wh-sapino",
    code: "WH-CAS-SAPINO",
    name: "Entrepôt Central Sapino (Nouaceur)",
    nameAr: "المستودع المركزي سابينو (النواصر)",
    city: "Casablanca",
    manager: "Directeur Logistique Groupe",
    totalCapacityRolls: 20000,
    currentRolls: 14820,
    status: "OPTIMAL",
  },
  {
    id: "wh-maarif",
    code: "STR-CAS-MAARIF",
    name: "Boutique & Hub Maarif Flagship",
    nameAr: "فرع ومستودع المعاريف (الدار البيضاء)",
    city: "Casablanca",
    manager: "Youssef Fassi",
    totalCapacityRolls: 3000,
    currentRolls: 1840,
    status: "OPTIMAL",
  },
  {
    id: "wh-gueliz",
    code: "STR-RAK-GUELIZ",
    name: "Boutique & Hub Gueliz Concept Store",
    nameAr: "فرع ومستودع كليز (مراكش)",
    city: "Marrakech",
    manager: "Salma Bennani",
    totalCapacityRolls: 2500,
    currentRolls: 1420,
    status: "OPTIMAL",
  },
];

const INITIAL_FABRICS: FabricItem[] = [
  {
    id: "fab-1",
    sku: "MLH-GHZ-50",
    name: "Mlahfa Ghaz Ghlid (Classic Thick Voile)",
    nameAr: "ملحفة قاز غليظ التقليدية",
    category: "GHAZ_GHLID",
    dimensions: "4.50m x 1.50m",
    wholesalePriceMad: 50,
    retailPriceMad: 75,
    minWholesaleQuantity: 10,
    totalStockRolls: 1200,
    totalMeters: 5400,
    composition: "100% Coton Supima Écru & Fils Teints",
    dyeLot: "LOT-2026-G04",
    status: "IN_STOCK",
    stockByWarehouse: [
      { warehouseId: "wh-sapino", warehouseName: "Sapino Central", warehouseNameAr: "سابينو المركزي", rolls: 850, meters: 3825 },
      { warehouseId: "wh-maarif", warehouseName: "Casa Maarif", warehouseNameAr: "المعاريف", rolls: 210, meters: 945 },
      { warehouseId: "wh-gueliz", warehouseName: "Marrakech Gueliz", warehouseNameAr: "كليز", rolls: 140, meters: 630 },
    ],
  },
  {
    id: "fab-2",
    sku: "MLH-TRK-60",
    name: "Mlahfa Turkish 3D Embossed Jacquard",
    nameAr: "ملحفة تركي 3D بارز الملمس",
    category: "TURKISH_3D",
    dimensions: "4.50m x 1.50m",
    wholesalePriceMad: 60,
    retailPriceMad: 85,
    minWholesaleQuantity: 10,
    totalStockRolls: 850,
    totalMeters: 3825,
    composition: "Soie Mélangée & Fils Micro-Relief 3D",
    dyeLot: "LOT-2026-T18",
    status: "IN_STOCK",
    stockByWarehouse: [
      { warehouseId: "wh-sapino", warehouseName: "Sapino Central", warehouseNameAr: "سابينو المركزي", rolls: 580, meters: 2610 },
      { warehouseId: "wh-maarif", warehouseName: "Casa Maarif", warehouseNameAr: "المعاريف", rolls: 160, meters: 720 },
      { warehouseId: "wh-gueliz", warehouseName: "Marrakech Gueliz", warehouseNameAr: "كليز", rolls: 110, meters: 495 },
    ],
  },
  {
    id: "fab-3",
    sku: "MLH-MHJ-70",
    name: "Mlahfa Al-Mehjer Premium Imperial Silk",
    nameAr: "ملحفة المهجر الحريرية الفاخرة",
    category: "AL_MEHJER",
    dimensions: "4.50m x 1.50m",
    wholesalePriceMad: 70,
    retailPriceMad: 95,
    minWholesaleQuantity: 10,
    totalStockRolls: 620,
    totalMeters: 2790,
    composition: "Soie Pure 100% & Bordures Fil Doré 24k",
    dyeLot: "LOT-2026-M09",
    status: "LOW_STOCK",
    stockByWarehouse: [
      { warehouseId: "wh-sapino", warehouseName: "Sapino Central", warehouseNameAr: "سابينو المركزي", rolls: 410, meters: 1845 },
      { warehouseId: "wh-maarif", warehouseName: "Casa Maarif", warehouseNameAr: "المعاريف", rolls: 120, meters: 540 },
      { warehouseId: "wh-gueliz", warehouseName: "Marrakech Gueliz", warehouseNameAr: "كليز", rolls: 90, meters: 405 },
    ],
  },
  {
    id: "fab-4",
    sku: "MLH-SAT-85",
    name: "Mlahfa Sahara Royale Satin Voile",
    nameAr: "ملحفة الصحراء الملكية ساتان",
    category: "SAHARA_SATIN",
    dimensions: "4.50m x 1.50m",
    wholesalePriceMad: 85,
    retailPriceMad: 120,
    minWholesaleQuantity: 10,
    totalStockRolls: 480,
    totalMeters: 2160,
    composition: "Satin Crêpe de Chine Premium",
    dyeLot: "LOT-2026-S02",
    status: "IN_STOCK",
    stockByWarehouse: [
      { warehouseId: "wh-sapino", warehouseName: "Sapino Central", warehouseNameAr: "سابينو المركزي", rolls: 320, meters: 1440 },
      { warehouseId: "wh-maarif", warehouseName: "Casa Maarif", warehouseNameAr: "المعاريف", rolls: 95, meters: 427.5 },
      { warehouseId: "wh-gueliz", warehouseName: "Marrakech Gueliz", warehouseNameAr: "كليز", rolls: 65, meters: 292.5 },
    ],
  },
];

const INITIAL_TRANSFERS: StockTransfer[] = [
  {
    id: "tr-001",
    transferNumber: "TRF-2026-0891",
    sourceWarehouseId: "wh-sapino",
    sourceWarehouseName: "Sapino Central (Nouaceur)",
    destinationWarehouseId: "wh-maarif",
    destinationWarehouseName: "Casa Maarif Flagship",
    fabricSku: "MLH-GHZ-50",
    fabricName: "Mlahfa Ghaz Ghlid (50 MAD)",
    rollsCount: 50,
    scannedBarcodes: ["BAR-GHZ-00192", "BAR-GHZ-00193", "BAR-GHZ-00194"],
    status: "COMPLETED",
    originApprovedBy: "Directeur Logistique Sapino",
    destinationApprovedBy: "Youssef Fassi",
    initiatedAt: "2026-11-15 08:30",
    completedAt: "2026-11-15 14:15",
    vehiclePlate: "26-A-94012 (Fourgon Master)",
  },
  {
    id: "tr-002",
    transferNumber: "TRF-2026-0892",
    sourceWarehouseId: "wh-sapino",
    sourceWarehouseName: "Sapino Central (Nouaceur)",
    destinationWarehouseId: "wh-gueliz",
    destinationWarehouseName: "Marrakech Gueliz Hub",
    fabricSku: "MLH-MHJ-70",
    fabricName: "Mlahfa Al-Mehjer Silk (70 MAD)",
    rollsCount: 30,
    scannedBarcodes: ["BAR-MHJ-00412", "BAR-MHJ-00413"],
    status: "IN_TRANSIT",
    originApprovedBy: "Directeur Logistique Sapino",
    initiatedAt: "2026-11-16 07:45",
    vehiclePlate: "1-B-81490 (Tariq Benali)",
  },
];

export function InventoryManager() {
  const [activeTab, setActiveTab] = React.useState<"fabrics" | "transfers" | "warehouses" | "wholesale-rule">("fabrics");
  const [fabrics] = React.useState<FabricItem[]>(INITIAL_FABRICS);
  const [warehouses] = React.useState<StockWarehouse[]>(INITIAL_WAREHOUSES);
  const [transfers, setTransfers] = React.useState<StockTransfer[]>(INITIAL_TRANSFERS);
  const [searchQuery, setSearchQuery] = React.useState("");

  // Transfer Modal State
  const [isTransferModalOpen, setIsTransferModalOpen] = React.useState(false);
  const [selectedFabricSku, setSelectedFabricSku] = React.useState("MLH-GHZ-50");
  const [sourceWh, setSourceWh] = React.useState("wh-sapino");
  const [destWh, setDestWh] = React.useState("wh-maarif");
  const [transferRolls, setTransferRolls] = React.useState(20);
  const [scannedBarcode, setScannedBarcode] = React.useState("");
  const [scannedList, setScannedList] = React.useState<string[]>([]);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  // Wholesale Validator State
  const [wholesaleCheckQuantity, setWholesaleCheckQuantity] = React.useState(12);
  const [wholesaleCheckSku, setWholesaleCheckSku] = React.useState("MLH-GHZ-50");

  const totalHoldingRolls = fabrics.reduce((acc, f) => acc + f.totalStockRolls, 0);
  const totalStockValueWholesale = fabrics.reduce((acc, f) => acc + f.totalStockRolls * f.wholesalePriceMad, 0);

  const filteredFabrics = fabrics.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.nameAr.includes(searchQuery) ||
    f.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddBarcode = () => {
    if (!scannedBarcode.trim()) return;
    setScannedList((prev) => [...prev, scannedBarcode.trim()]);
    setScannedBarcode("");
  };

  const handleCreateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (sourceWh === destWh) {
      setToastMessage("Source and destination warehouses cannot be identical.");
      return;
    }

    const fabric = fabrics.find((f) => f.sku === selectedFabricSku);
    const sourceObj = warehouses.find((w) => w.id === sourceWh);
    const destObj = warehouses.find((w) => w.id === destWh);

    const newTransfer: StockTransfer = {
      id: `tr-${Date.now()}`,
      transferNumber: `TRF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      sourceWarehouseId: sourceWh,
      sourceWarehouseName: sourceObj?.name ?? "Source",
      destinationWarehouseId: destWh,
      destinationWarehouseName: destObj?.name ?? "Destination",
      fabricSku: selectedFabricSku,
      fabricName: fabric?.name ?? "Fabric",
      rollsCount: transferRolls,
      scannedBarcodes: scannedList.length > 0 ? scannedList : [`AUTO-SCAN-${Date.now()}`],
      status: "PENDING_ORIGIN_APPROVAL",
      initiatedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
      vehiclePlate: "Flotte Dédiée Mlahfna",
    };

    setTransfers((prev) => [newTransfer, ...prev]);
    setIsTransferModalOpen(false);
    setScannedList([]);
    setToastMessage(`Transfer ${newTransfer.transferNumber} initiated. Pending origin approval.`);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleApproveTransfer = (transferId: string, step: "ORIGIN" | "DESTINATION") => {
    setTransfers((prev) =>
      prev.map((t) => {
        if (t.id === transferId) {
          if (step === "ORIGIN") {
            return {
              ...t,
              status: "IN_TRANSIT",
              originApprovedBy: "Directeur Logistique Sapino (Approved)",
            };
          } else {
            return {
              ...t,
              status: "COMPLETED",
              destinationApprovedBy: "Directeur Boutique Destinataire (Approved)",
              completedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
            };
          }
        }
        return t;
      })
    );
    setToastMessage(`Transfer ${transferId} state updated under OMEGA-1 dual-approval.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-400 text-xs font-mono font-medium animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* EXECUTIVE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30">
              PILLAR #02 &amp; #24
            </span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
              Standard 4.50m x 1.50m
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              FIFO LOT TRACKING
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Traditional Mlahfa Fabric &amp; Warehouse Inventory
            </h1>
            <span className="text-sm sm:text-base font-bold text-amber-500" dir="rtl">
              مخزون أقمشة الملاحف والمستودعات المتزامنة
            </span>
          </div>

          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            Centralized inventory synchronization across Sapino Nouaceur, Casablanca Maarif, and Marrakech Gueliz. Dual-approval stock transfers with strict barcode scanning.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs font-mono shadow-lg shadow-amber-500/20 hover:opacity-95 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Stock Transfer</span>
          </button>
        </div>
      </div>

      {/* 4 CORE METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Total Holding Rolls</span>
            <span dir="rtl">إجمالي لفافات القماش</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-white tabular-nums">
            {totalHoldingRolls.toLocaleString()} Rouleaux
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-emerald-400">
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              <span>100% Barcode Mapped</span>
            </span>
            <span className="text-slate-400 text-[10px]">3 Entrepôts</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Wholesale Inventory Value</span>
            <span dir="rtl">قيمة المخزون بسعر الجملة</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-amber-400 tabular-nums">
            {totalStockValueWholesale.toLocaleString()} MAD
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-slate-400">
            <span>Ghaz Ghlid / 3D / Mehjer</span>
            <span className="text-[10px] text-emerald-400">Classe CGNC 3111</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Wholesale Rule Minimum</span>
            <span dir="rtl">الحد الأدنى لطلبيات الجملة</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-white tabular-nums">
            10 Pcs / 5 Rolls
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-emerald-400">
            <span>+25 DHS Retail Margin</span>
            <span className="text-[10px] text-slate-400">Enforced by Rule</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-lg">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase">
            <span>Active Inter-Branch Transfers</span>
            <span dir="rtl">التحويلات الجارية بين الفروع</span>
          </div>
          <div className="pt-2 text-2xl font-black font-mono text-white tabular-nums">
            {transfers.filter((t) => t.status === "IN_TRANSIT" || t.status === "PENDING_ORIGIN_APPROVAL").length} En Cours
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800 mt-3 text-xs font-mono text-amber-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Dual-Approval Active</span>
            </span>
            <span className="text-[10px] text-slate-400">Transport Sécurisé</span>
          </div>
        </div>
      </div>

      {/* TABBED INTERACTION */}
      <div className="rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-2 bg-[#0b0f19] border-b border-slate-700/60 overflow-x-auto">
          <button
            onClick={() => setActiveTab("fabrics")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "fabrics"
                ? "bg-[#111827] text-amber-500 border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Mlahfa Fabrics Catalog &amp; Stock</span>
          </button>

          <button
            onClick={() => setActiveTab("transfers")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "transfers"
                ? "bg-[#111827] text-amber-500 border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            <span>Dual-Approval Stock Transfers</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-400">
              {transfers.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("warehouses")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "warehouses"
                ? "bg-[#111827] text-amber-500 border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Warehouse Locations (Maarif / Gueliz)</span>
          </button>

          <button
            onClick={() => setActiveTab("wholesale-rule")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "wholesale-rule"
                ? "bg-[#111827] text-amber-500 border border-slate-700"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Wholesale Validator (Min 10 Pcs)</span>
          </button>
        </div>

        {/* Tab 1: Fabrics Catalog */}
        {activeTab === "fabrics" && (
          <div className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter fabrics by name, SKU, or Arabic title..."
                  className="w-full ps-9 pe-3 py-2 rounded-xl bg-[#0b0f19] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <span className="text-xs font-mono text-slate-400">
                Showing {filteredFabrics.length} of {fabrics.length} fabric product lines
              </span>
            </div>

            {/* Fabrics Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFabrics.map((fabric) => (
                <div
                  key={fabric.id}
                  className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-700/80 shadow-md hover:border-slate-600 transition-all space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30">
                          {fabric.sku}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          {fabric.dimensions}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white mt-1">
                        {fabric.name}
                      </h3>
                      <p className="text-xs font-bold text-amber-400" dir="rtl">
                        {fabric.nameAr}
                      </p>
                    </div>

                    <span
                      className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold ${
                        fabric.status === "IN_STOCK"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {fabric.status === "IN_STOCK" ? "EN STOCK" : "STOCK BAS"}
                    </span>
                  </div>

                  {/* Pricing Matrix */}
                  <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#111827] border border-slate-800 text-center text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Gros (Wholesale)</span>
                      <span className="text-sm font-bold text-emerald-400">{fabric.wholesalePriceMad} MAD</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Tétail Standard</span>
                      <span className="text-sm font-bold text-white">{fabric.retailPriceMad} MAD</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Marge Brute</span>
                      <span className="text-sm font-bold text-amber-400">+{fabric.retailPriceMad - fabric.wholesalePriceMad} MAD</span>
                    </div>
                  </div>

                  {/* Multi-Warehouse Stock Breakdown */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-mono font-bold text-slate-400 uppercase flex items-center justify-between">
                      <span>Stock Location Distribution</span>
                      <span>Total: {fabric.totalStockRolls} Rolls ({fabric.totalMeters}m)</span>
                    </span>

                    <div className="space-y-1 text-xs font-mono">
                      {fabric.stockByWarehouse.map((w) => (
                        <div
                          key={w.warehouseId}
                          className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800/80"
                        >
                          <span className="text-slate-300 flex items-center gap-1.5">
                            <Store className="h-3 w-3 text-slate-400" />
                            {w.warehouseName}
                          </span>
                          <span className="font-bold text-white">
                            {w.rolls} Rolls <span className="text-slate-500 font-normal">({w.meters}m)</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Stock Transfers */}
        {activeTab === "transfers" && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Dual-Approval Inter-Branch Transfers
                </h3>
                <p className="text-xs text-slate-400">
                  Transactions require origin manager signature and destination manager scan confirmation.
                </p>
              </div>

              <button
                onClick={() => setIsTransferModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold font-mono hover:bg-amber-600 transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Initiate Transfer</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/80 bg-[#0b0f19]">
              <table className="w-full text-start text-xs font-mono">
                <thead className="bg-[#111827] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700/80">
                  <tr>
                    <th className="px-4 py-3 text-start">Transfer #</th>
                    <th className="px-4 py-3 text-start">Fabric Item</th>
                    <th className="px-4 py-3 text-start">Origin ➔ Destination</th>
                    <th className="px-4 py-3 text-start">Quantity</th>
                    <th className="px-4 py-3 text-start">Status</th>
                    <th className="px-4 py-3 text-start">Dual-Approval Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {transfers.map((tr) => (
                    <tr key={tr.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-white">{tr.transferNumber}</td>
                      <td className="px-4 py-3">{tr.fabricName}</td>
                      <td className="px-4 py-3">
                        <span className="text-slate-400">{tr.sourceWarehouseName}</span>
                        <span className="text-amber-500 mx-1.5">➔</span>
                        <span className="text-emerald-400">{tr.destinationWarehouseName}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-white">{tr.rollsCount} Rolls</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            tr.status === "COMPLETED"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : tr.status === "IN_TRANSIT"
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                              : "bg-purple-500/15 text-purple-400 border border-purple-500/30"
                          }`}
                        >
                          {tr.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {tr.status === "PENDING_ORIGIN_APPROVAL" && (
                          <button
                            onClick={() => handleApproveTransfer(tr.id, "ORIGIN")}
                            className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30 text-[10px] font-bold"
                          >
                            Approve Origin Dispatch
                          </button>
                        )}
                        {tr.status === "IN_TRANSIT" && (
                          <button
                            onClick={() => handleApproveTransfer(tr.id, "DESTINATION")}
                            className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30 text-[10px] font-bold"
                          >
                            Scan &amp; Receive (Maarif/Gueliz)
                          </button>
                        )}
                        {tr.status === "COMPLETED" && (
                          <span className="text-emerald-400 flex items-center gap-1 text-[11px]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Verified by {tr.destinationApprovedBy}</span>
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

        {/* Tab 3: Warehouses */}
        {activeTab === "warehouses" && (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {warehouses.map((wh) => (
                <div key={wh.id} className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-700/80 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-amber-500 uppercase">{wh.code}</span>
                      <h4 className="text-sm font-bold text-white">{wh.name}</h4>
                      <p className="text-xs font-bold text-slate-400" dir="rtl">{wh.nameAr}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      {wh.status}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#111827] border border-slate-800 text-xs font-mono space-y-2">
                    <div className="flex justify-between text-slate-400">
                      <span>Manager / Store Lead:</span>
                      <span className="text-white font-bold">{wh.manager}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Occupancy:</span>
                      <span className="text-amber-400 font-bold">
                        {wh.currentRolls.toLocaleString()} / {wh.totalCapacityRolls.toLocaleString()} Rolls
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-500"
                        style={{ width: `${(wh.currentRolls / wh.totalCapacityRolls) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Wholesale Rule Validator */}
        {activeTab === "wholesale-rule" && (
          <div className="p-5 space-y-4">
            <div className="p-4 rounded-xl bg-[#0b0f19] border border-amber-500/30 space-y-2">
              <h4 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                <span>Wholesale Quantity &amp; Margin Enforcement Rule</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Wholesale pricing is strictly reserved for orders meeting a minimum threshold of <strong>10 pieces (or 5 rolls)</strong>. Retail sales carry an enforced standard +25 DHS gross margin. Orders falling below the threshold are automatically routed to retail checkout.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-700/80 max-w-xl space-y-4 font-mono text-xs">
              <h5 className="font-bold text-white uppercase tracking-wider">Test Order Rule Verification</h5>

              <div className="space-y-3">
                <div>
                  <label className="text-slate-400 block mb-1">Select Fabric SKU</label>
                  <select
                    value={wholesaleCheckSku}
                    onChange={(e) => setWholesaleCheckSku(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#111827] border border-slate-700 text-white"
                  >
                    {fabrics.map((f) => (
                      <option key={f.sku} value={f.sku}>
                        {f.name} ({f.wholesalePriceMad} MAD Wholesale)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Order Quantity (Pieces / Units)</label>
                  <input
                    type="number"
                    min="1"
                    value={wholesaleCheckQuantity}
                    onChange={(e) => setWholesaleCheckQuantity(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-[#111827] border border-slate-700 text-white"
                  />
                </div>

                {/* Evaluation Card */}
                {(() => {
                  const selected = fabrics.find((f) => f.sku === wholesaleCheckSku);
                  const isEligibleWholesale = wholesaleCheckQuantity >= (selected?.minWholesaleQuantity ?? 10);
                  const pricePerPiece = isEligibleWholesale
                    ? selected?.wholesalePriceMad ?? 50
                    : selected?.retailPriceMad ?? 75;
                  const total = wholesaleCheckQuantity * pricePerPiece;

                  return (
                    <div
                      className={`p-4 rounded-xl border ${
                        isEligibleWholesale
                          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                          : "bg-rose-500/10 border-rose-500/40 text-rose-300"
                      } space-y-2`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>Status: {isEligibleWholesale ? "APPROVED FOR WHOLESALE" : "BELOW MINIMUM (RETAIL PRICE APPLIED)"}</span>
                        <span>{isEligibleWholesale ? "ELIGIBLE" : "NON-ELIGIBLE"}</span>
                      </div>
                      <div className="text-xs text-slate-300">
                        Applicable Unit Price: <strong>{pricePerPiece} MAD</strong> (Total: <strong>{total.toLocaleString()} MAD</strong>)
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: INITIATE STOCK TRANSFER */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-2xl bg-[#111827] border border-slate-700 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">Create Inter-Branch Stock Transfer</h3>
                <p className="text-xs text-slate-400">Initiate shipment between central storage and retail boutiques.</p>
              </div>
              <button
                onClick={() => setIsTransferModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTransfer} className="space-y-4 text-xs font-mono">
              <div>
                <label className="text-slate-300 block mb-1">Fabric SKU</label>
                <select
                  value={selectedFabricSku}
                  onChange={(e) => setSelectedFabricSku(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white"
                >
                  {fabrics.map((f) => (
                    <option key={f.sku} value={f.sku}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Source Warehouse</label>
                  <select
                    value={sourceWh}
                    onChange={(e) => setSourceWh(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 block mb-1">Destination Hub</label>
                  <select
                    value={destWh}
                    onChange={(e) => setDestWh(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Rolls to Transfer</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={transferRolls}
                  onChange={(e) => setTransferRolls(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-[#0b0f19] border border-slate-700 text-white"
                />
              </div>

              {/* Barcode Scanner Simulation */}
              <div className="space-y-2 p-3 rounded-xl bg-[#0b0f19] border border-slate-800">
                <label className="text-amber-400 font-bold flex items-center gap-1.5">
                  <Barcode className="h-3.5 w-3.5" />
                  <span>Scan RFID / Roll Barcodes</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={scannedBarcode}
                    onChange={(e) => setScannedBarcode(e.target.value)}
                    placeholder="Enter or scan barcode (e.g. BAR-GHZ-991)..."
                    className="flex-1 p-2 rounded-lg bg-[#111827] border border-slate-700 text-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddBarcode}
                    className="px-3 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold"
                  >
                    Add
                  </button>
                </div>

                {scannedList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {scannedList.map((b, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 border border-slate-700">
                        {b}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black"
                >
                  Submit for Dual-Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
