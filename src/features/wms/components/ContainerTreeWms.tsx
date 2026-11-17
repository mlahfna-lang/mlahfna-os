"use client";

import * as React from "react";
import {
  Ship,
  Anchor,
  Box,
  Layers,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRightLeft,
  ChevronRight,
  ChevronDown,
  Barcode,
  Search,
  Zap,
} from "lucide-react";
import type {
  MaritimeContainer,
  DualApprovalTransfer,
  ContainerStatus,
} from "../types/wms";

const INITIAL_CONTAINERS: MaritimeContainer[] = [
  {
    id: "cnt-01",
    containerNumber: "MSKU-982410-4",
    containerType: "40HC",
    shippingLine: "Maersk",
    vesselName: "Maersk Mc-Kinney Møller",
    billOfLading: "MSK-NB-TNG-88912",
    originPort: "Ningbo-Zhoushan, China",
    destinationPort: "Tanger-Med Terminal 2, Morocco",
    departureDate: "2025-01-14",
    estimatedArrival: "2025-02-18",
    status: "AT_SEA",
    customsDUM: "DUM-2025-TNG-1892",
    totalCartons: 420,
    totalRolls: 4200,
    declaredValueMad: 1850000,
    customsDutyPaidMad: 462500,
    tvaImportPaidMad: 370000,
    logisticsPartner: "Ayoub Ait Fkir Freight & Transit",
    masterCartons: [
      {
        id: "crt-01-01",
        cartonNumber: "MC-NB-001",
        cartonBarcode: "CART-8912001",
        status: "SEALED",
        fabricType: "Ghaz Ghlid (Voile Épais)",
        totalRolls: 10,
        totalWeightKg: 45.5,
        cbm: 0.18,
        rolls: [
          {
            id: "rol-01-01-01",
            barcode: "MLH-GHZ-R001",
            fabricName: "Ghaz Ghlid - Teinte Saharienne",
            fabricCode: "GHAZ_GHLID",
            lengthMeters: 4.5,
            widthMeters: 1.5,
            weightKg: 4.5,
            unitCostMad: 50,
            retailValueMad: 70,
            isInspected: true,
            qrCodeDigest: "a8f7c9e01",
          },
          {
            id: "rol-01-01-02",
            barcode: "MLH-GHZ-R002",
            fabricName: "Ghaz Ghlid - Bleu Indigo",
            fabricCode: "GHAZ_GHLID",
            lengthMeters: 4.5,
            widthMeters: 1.5,
            weightKg: 4.5,
            unitCostMad: 50,
            retailValueMad: 70,
            isInspected: false,
            qrCodeDigest: "b3d810f92",
          },
        ],
      },
      {
        id: "crt-01-02",
        cartonNumber: "MC-NB-002",
        cartonBarcode: "CART-8912002",
        status: "SEALED",
        fabricType: "Turkish 3D Textured Voile",
        totalRolls: 10,
        totalWeightKg: 42.0,
        cbm: 0.16,
        rolls: [
          {
            id: "rol-01-02-01",
            barcode: "MLH-TRK-R010",
            fabricName: "Turkish 3D Relief Floral",
            fabricCode: "TURKISH_3D",
            lengthMeters: 4.5,
            widthMeters: 1.5,
            weightKg: 4.2,
            unitCostMad: 60,
            retailValueMad: 80,
            isInspected: true,
            qrCodeDigest: "7e91ca820",
          },
        ],
      },
    ],
  },
  {
    id: "cnt-02",
    containerNumber: "CMAU-772190-2",
    containerType: "40HC",
    shippingLine: "CMA CGM",
    vesselName: "CMA CGM Palais Royal",
    billOfLading: "CMA-NB-TNG-44129",
    originPort: "Ningbo-Zhoushan, China",
    destinationPort: "Tanger-Med Terminal 2, Morocco",
    departureDate: "2025-01-08",
    estimatedArrival: "2025-02-10",
    status: "CUSTOMS_HOLD",
    customsDUM: "DUM-2025-TNG-1504",
    totalCartons: 380,
    totalRolls: 3800,
    declaredValueMad: 2100000,
    customsDutyPaidMad: 525000,
    tvaImportPaidMad: 420000,
    logisticsPartner: "Ayoub Ait Fkir Freight & Transit",
    masterCartons: [
      {
        id: "crt-02-01",
        cartonNumber: "MC-CMA-101",
        cartonBarcode: "CART-4412101",
        status: "INSPECTED",
        fabricType: "Al-Mehjer Premium Voile",
        totalRolls: 10,
        totalWeightKg: 40.0,
        cbm: 0.15,
        rolls: [
          {
            id: "rol-02-01-01",
            barcode: "MLH-MHJ-R101",
            fabricName: "Al-Mehjer Écru Royal",
            fabricCode: "AL_MEHJER",
            lengthMeters: 4.5,
            widthMeters: 1.5,
            weightKg: 4.0,
            unitCostMad: 70,
            retailValueMad: 90,
            isInspected: true,
            qrCodeDigest: "f01cba991",
          },
        ],
      },
    ],
  },
  {
    id: "cnt-03",
    containerNumber: "COSU-620914-8",
    containerType: "40HC",
    shippingLine: "COSCO",
    vesselName: "COSCO Shipping Universe",
    billOfLading: "COS-NB-TNG-90182",
    originPort: "Ningbo-Zhoushan, China",
    destinationPort: "Tanger-Med Terminal 2, Morocco",
    departureDate: "2024-12-28",
    estimatedArrival: "2025-02-02",
    status: "WAREHOUSE_RECEIVED",
    customsDUM: "DUM-2025-TNG-0891",
    totalCartons: 450,
    totalRolls: 4500,
    declaredValueMad: 2450000,
    customsDutyPaidMad: 612500,
    tvaImportPaidMad: 490000,
    logisticsPartner: "Ayoub Ait Fkir Freight & Transit",
    masterCartons: [
      {
        id: "crt-03-01",
        cartonNumber: "MC-COS-201",
        cartonBarcode: "CART-9018201",
        status: "TRANSFERRED",
        fabricType: "Ghaz Ghlid (Wholesale Rolls)",
        totalRolls: 10,
        totalWeightKg: 46.0,
        cbm: 0.19,
        rolls: [
          {
            id: "rol-03-01-01",
            barcode: "MLH-GHZ-R501",
            fabricName: "Ghaz Ghlid Noir Carbone",
            fabricCode: "GHAZ_GHLID",
            lengthMeters: 4.5,
            widthMeters: 1.5,
            weightKg: 4.6,
            unitCostMad: 50,
            retailValueMad: 70,
            isInspected: true,
            qrCodeDigest: "98ab01cde",
          },
        ],
      },
    ],
  },
];

const INITIAL_TRANSFERS: DualApprovalTransfer[] = [
  {
    id: "trf-01",
    transferRef: "TRF-SAP-2025-0089",
    sourceWarehouse: "Sapino Central Distribution Hub - Nouaceur",
    destinationBranch: "Maarif - Casablanca",
    branchManager: "Youssef Fassi",
    makerName: "Tariq Mansouri (WMS Lead)",
    makerTimestamp: "2025-02-14 09:30",
    barcodeScanVerified: true,
    barcodeScannedBy: "Anas Chraibi (Sapino Barcode Station)",
    status: "PENDING_CHECKER",
    items: [
      {
        sku: "MLH-GHZ-50",
        description: "Ghaz Ghlid (4.50m x 1.50m) - Lot A1",
        quantityRolls: 150,
        declaredValueMad: 7500,
        scannedBarcodeList: ["CART-8912001", "CART-8912002"],
      },
      {
        sku: "MLH-TRK-60",
        description: "Turkish 3D Premium Fabric - Lot C2",
        quantityRolls: 100,
        declaredValueMad: 6000,
        scannedBarcodeList: ["CART-8912003"],
      },
    ],
    notes: "Restock Maarif ahead of Ramadan high-velocity demand. Authorized by Youssef Fassi.",
  },
  {
    id: "trf-02",
    transferRef: "TRF-SAP-2025-0090",
    sourceWarehouse: "Sapino Central Distribution Hub - Nouaceur",
    destinationBranch: "Gueliz - Marrakech",
    branchManager: "Salma Bennani",
    makerName: "Tariq Mansouri (WMS Lead)",
    makerTimestamp: "2025-02-14 11:15",
    checkerName: "Brahim Mlahfna (Executive Approval)",
    checkerTimestamp: "2025-02-14 11:45",
    barcodeScanVerified: true,
    barcodeScannedBy: "Anas Chraibi",
    status: "APPROVED",
    items: [
      {
        sku: "MLH-MHJ-70",
        description: "Al-Mehjer Luxury Voiles - Special Boutique Cut",
        quantityRolls: 80,
        declaredValueMad: 5600,
        scannedBarcodeList: ["CART-4412101"],
      },
      {
        sku: "MQM-SLH-550",
        description: "Muqam Gulf Selham Without Hood (550 MAD Edition)",
        quantityRolls: 40,
        declaredValueMad: 15200,
        scannedBarcodeList: ["CART-9018201"],
      },
    ],
    notes: "Gueliz boutique special event replenishment. Verified by Salma Bennani.",
  },
];

export function ContainerTreeWms() {
  const containers = INITIAL_CONTAINERS;
  const [transfers, setTransfers] = React.useState<DualApprovalTransfer[]>(INITIAL_TRANSFERS);
  const [activeTab, setActiveTab] = React.useState<"containers" | "transfers" | "scanner">("containers");

  // Expanded Tree nodes
  const [expandedContainers, setExpandedContainers] = React.useState<Record<string, boolean>>({
    "cnt-01": true,
  });
  const [expandedCartons, setExpandedCartons] = React.useState<Record<string, boolean>>({
    "crt-01-01": true,
  });

  // Scanner state
  const [scannedInput, setScannedInput] = React.useState("");
  const [scanResult, setScanResult] = React.useState<{
    success: boolean;
    message: string;
    itemDetails?: { code: string; type: string; status: string; valueMad: number };
  } | null>(null);

  // Transfer approval state
  const [selectedTransferForAction, setSelectedTransferForAction] = React.useState<DualApprovalTransfer | null>(null);
  const [approvalFeedback, setApprovalFeedback] = React.useState<string | null>(null);

  // Search filter
  const [searchQuery, setSearchQuery] = React.useState("");

  const toggleContainer = (id: string) => {
    setExpandedContainers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCarton = (id: string) => {
    setExpandedCartons((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSimulateScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedInput.trim()) return;

    const trimmed = scannedInput.trim().toUpperCase();

    // Check against containers, cartons, or rolls
    const foundRoll = containers
      .flatMap((c) => c.masterCartons)
      .flatMap((mc) => mc.rolls)
      .find((r) => r.barcode.toUpperCase() === trimmed);

    if (foundRoll) {
      setScanResult({
        success: true,
        message: `VALID ROLL: ${foundRoll.fabricName} (${foundRoll.lengthMeters}m x ${foundRoll.widthMeters}m)`,
        itemDetails: {
          code: foundRoll.barcode,
          type: foundRoll.fabricCode,
          status: foundRoll.isInspected ? "INSPECTED_OK" : "PENDING_QUALITY_AUDIT",
          valueMad: foundRoll.retailValueMad,
        },
      });
      return;
    }

    const foundCarton = containers
      .flatMap((c) => c.masterCartons)
      .find((mc) => mc.cartonBarcode.toUpperCase() === trimmed || mc.cartonNumber.toUpperCase() === trimmed);

    if (foundCarton) {
      setScanResult({
        success: true,
        message: `MASTER CARTON VERIFIED: ${foundCarton.cartonNumber} - ${foundCarton.fabricType} (${foundCarton.totalRolls} rolls)`,
        itemDetails: {
          code: foundCarton.cartonBarcode,
          type: "MASTER_CARTON",
          status: foundCarton.status,
          valueMad: foundCarton.totalRolls * 70,
        },
      });
      return;
    }

    const foundContainer = containers.find((c) => c.containerNumber.toUpperCase() === trimmed);
    if (foundContainer) {
      setScanResult({
        success: true,
        message: `MARITIME CONTAINER LOCATED: ${foundContainer.containerNumber} (${foundContainer.originPort} -> ${foundContainer.destinationPort})`,
        itemDetails: {
          code: foundContainer.containerNumber,
          type: `CONTAINER_${foundContainer.containerType}`,
          status: foundContainer.status,
          valueMad: foundContainer.declaredValueMad,
        },
      });
      return;
    }

    setScanResult({
      success: false,
      message: `BARCODE NOT FOUND IN ACTIVE MANIFEST: ${trimmed}. Flagged for security audit.`,
    });
  };

  const handleApproveTransfer = (transferId: string) => {
    setTransfers((prev) =>
      prev.map((t) =>
        t.id === transferId
          ? {
              ...t,
              status: "APPROVED",
              checkerName: "Brahim Mlahfna (Executive Checker)",
              checkerTimestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
            }
          : t
      )
    );
    setApprovalFeedback(`Transfer ${transferId} has been successfully validated by the Executive Checker. Stock dispatched.`);
    setTimeout(() => setApprovalFeedback(null), 4000);
    setSelectedTransferForAction(null);
  };

  const handleRejectTransfer = (transferId: string) => {
    setTransfers((prev) =>
      prev.map((t) =>
        t.id === transferId
          ? {
              ...t,
              status: "REJECTED",
              checkerName: "Audit Safety Guard",
              checkerTimestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
            }
          : t
      )
    );
    setApprovalFeedback(`Transfer ${transferId} has been REJECTED. Barcode mismatch or audit discrepancy.`);
    setTimeout(() => setApprovalFeedback(null), 4000);
    setSelectedTransferForAction(null);
  };

  const getStatusBadge = (status: ContainerStatus) => {
    switch (status) {
      case "AT_SEA":
        return <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20">AT SEA (EN TRANSIT)</span>;
      case "CUSTOMS_HOLD":
        return <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20">DOUANE TANGER-MED</span>;
      case "CLEARED":
        return <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">DÉDOUANÉ (B.A.E)</span>;
      case "UNLOADING":
        return <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20">DÉPOTAGE EN COURS</span>;
      case "WAREHOUSE_RECEIVED":
        return <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">RÉCEPTIONNÉ SAPINO</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner KPI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Ship className="w-3.5 h-3.5 text-[#EF4444]" />
              Maritime Fleet
            </span>
            <span className="text-[#EF4444] font-mono">Ningbo ➔ Tanger</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">14 <span className="text-xs text-gray-500 font-normal">x 40ft HC</span></div>
          <p className="text-xs text-gray-400 mt-1">Total cargo value: <span className="text-emerald-400 font-mono font-semibold">24,000,000 MAD</span></p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Box className="w-3.5 h-3.5 text-[#EF4444]" />
              Master Cartons Tree
            </span>
            <span className="text-[#EF4444] font-mono">1,250 Cartons</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">12,500 <span className="text-xs text-gray-500 font-normal">Rolls</span></div>
          <p className="text-xs text-gray-400 mt-1">Fabric lines: <span className="text-[#EF4444] font-mono">Ghaz Ghlid, 3D, Mehjer</span></p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#EF4444]" />
              Maker-Checker Dual Controls
            </span>
            <span className="text-[#EF4444] font-mono">Zero Discrepancy</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {transfers.filter((t) => t.status === "PENDING_CHECKER").length}{" "}
            <span className="text-xs text-[#EF4444] font-normal">Awaiting Review</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Branches: <span className="text-gray-300 font-medium">Maarif &amp; Gueliz</span></p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Anchor className="w-3.5 h-3.5 text-emerald-400" />
              Transit Partner
            </span>
            <span className="text-emerald-400 font-mono">DUM Ready</span>
          </div>
          <div className="text-base font-bold font-sans text-white truncate">Ayoub Ait Fkir</div>
          <p className="text-xs text-gray-400 mt-1">Customs Transit &amp; Freight Forwarding</p>
        </div>
      </div>

      {/* Tabs & Search Navigation */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("containers")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === "containers"
                ? "bg-[#EF4444] text-black shadow-lg shadow-[#EF4444]/20"
                : "bg-gray-800/80 text-gray-300 hover:bg-gray-800"
            }`}
          >
            <Ship className="w-4 h-4" />
            Container Tree Manifest (14x 40ft)
          </button>
          <button
            onClick={() => setActiveTab("transfers")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === "transfers"
                ? "bg-[#EF4444] text-black shadow-lg shadow-[#EF4444]/20"
                : "bg-gray-800/80 text-gray-300 hover:bg-gray-800"
            }`}
          >
            <ArrowRightLeft className="w-4 h-4" />
            Maker-Checker Transfers ({transfers.length})
          </button>
          <button
            onClick={() => setActiveTab("scanner")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === "scanner"
                ? "bg-[#EF4444] text-black shadow-lg shadow-[#EF4444]/20"
                : "bg-gray-800/80 text-gray-300 hover:bg-gray-800"
            }`}
          >
            <Barcode className="w-4 h-4" />
            Barcode Scan Terminal
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search container, carton, SKU, barcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-80 pl-9 pr-3 py-1.5 bg-[#0b0f19] border border-gray-700 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#EF4444]"
          />
        </div>
      </div>

      {approvalFeedback && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {approvalFeedback}
        </div>
      )}

      {/* TAB 1: CONTAINER-CARTON-ITEM TREE HIERARCHY */}
      {activeTab === "containers" && (
        <div className="space-y-4">
          {containers.map((container) => {
            const isExpanded = !!expandedContainers[container.id];
            return (
              <div
                key={container.id}
                className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden transition-all duration-200"
              >
                {/* Container Row */}
                <div
                  onClick={() => toggleContainer(container.id)}
                  className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 cursor-pointer hover:bg-gray-800/50"
                >
                  <div className="flex items-center gap-3">
                    <button className="text-gray-400 hover:text-white">
                      {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </button>
                    <div className="p-2.5 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444]">
                      <Ship className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white text-sm">{container.containerNumber}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300 font-mono">
                          {container.containerType}
                        </span>
                        {getStatusBadge(container.status)}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        <span className="text-gray-300">{container.shippingLine}</span> • Vessel: {container.vesselName} • B/L: {container.billOfLading}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-xs text-gray-400">
                    <div>
                      <span className="text-gray-500 block">Voyage</span>
                      <span className="text-gray-200 font-medium">Ningbo ➔ Tanger-Med</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">DUM Customs Ref</span>
                      <span className="font-mono text-[#EF4444]">{container.customsDUM}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Cartons / Rolls</span>
                      <span className="font-mono text-white font-semibold">{container.totalCartons} / {container.totalRolls}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-500 block">Declared Value</span>
                      <span className="font-mono text-emerald-400 font-bold">{container.declaredValueMad.toLocaleString()} MAD</span>
                    </div>
                  </div>
                </div>

                {/* Sub-Tree: Master Cartons & Rolls */}
                {isExpanded && (
                  <div className="border-t border-gray-800/80 bg-[#0b0f19]/60 p-4 pl-12 space-y-3">
                    <div className="text-xs font-mono text-gray-400 uppercase tracking-wider flex items-center justify-between pb-2 border-b border-gray-800">
                      <span className="flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5 text-[#EF4444]" />
                        Master Cartons Manifest ({container.masterCartons.length} cartons recorded)
                      </span>
                      <span className="text-gray-500">Logistics Partner: {container.logisticsPartner}</span>
                    </div>

                    {container.masterCartons.map((carton) => {
                      const isCartonExpanded = !!expandedCartons[carton.id];
                      return (
                        <div key={carton.id} className="border border-gray-800/80 rounded-lg bg-[#111827]/70 p-3">
                          <div
                            onClick={() => toggleCarton(carton.id)}
                            className="flex items-center justify-between cursor-pointer hover:text-[#EF4444]"
                          >
                            <div className="flex items-center gap-3">
                              <button className="text-gray-400">
                                {isCartonExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4 text-gray-500" />}
                              </button>
                              <Box className="w-4 h-4 text-[#EF4444]" />
                              <span className="font-mono font-semibold text-white text-xs">{carton.cartonNumber}</span>
                              <span className="text-xs text-gray-400 font-mono">Barcode: {carton.cartonBarcode}</span>
                              <span className="text-xs text-gray-300 font-medium">({carton.fabricType})</span>
                            </div>

                            <div className="flex items-center gap-4 text-xs font-mono">
                              <span className="text-gray-400">{carton.totalRolls} Rolls</span>
                              <span className="text-gray-400">{carton.totalWeightKg} kg</span>
                              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                {carton.status}
                              </span>
                            </div>
                          </div>

                          {/* Individual Rolls Drill-Down */}
                          {isCartonExpanded && (
                            <div className="mt-3 pt-3 border-t border-gray-800 pl-6 space-y-2">
                              <div className="text-[11px] text-gray-400 font-mono uppercase flex items-center gap-1.5 mb-1">
                                <QrCode className="w-3 h-3 text-emerald-400" />
                                Fabric Rolls Item-Level Barcodes &amp; QC Status
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {carton.rolls.map((roll) => (
                                  <div
                                    key={roll.id}
                                    className="p-2 rounded bg-[#0b0f19] border border-gray-800 flex items-center justify-between text-xs"
                                  >
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="font-mono text-[#EF4444] font-semibold">{roll.barcode}</span>
                                        <span className="text-[10px] font-mono text-gray-500">Digest: {roll.qrCodeDigest}</span>
                                      </div>
                                      <div className="text-gray-300 font-medium text-[11px]">{roll.fabricName}</div>
                                      <div className="text-gray-500 text-[10px]">
                                        Dimensions: {roll.lengthMeters}m x {roll.widthMeters}m ({roll.weightKg} kg)
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <div className="font-mono text-white text-[11px]">Cost: {roll.unitCostMad} MAD</div>
                                      <div className="font-mono text-emerald-400 text-[11px]">Retail: {roll.retailValueMad} MAD</div>
                                      <span
                                        className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-mono ${
                                          roll.isInspected
                                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                            : "bg-gray-800 text-gray-400"
                                        }`}
                                      >
                                        {roll.isInspected ? "QC AUDITED" : "AWAITING QC"}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: DUAL-APPROVAL STOCK TRANSFERS (MAKER-CHECKER) */}
      {activeTab === "transfers" && (
        <div className="space-y-4">
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#EF4444]" />
                  Dual-Approval (Maker-Checker) Stock Inter-Branch Transfers
                </h3>
                <p className="text-xs text-gray-400">
                  Transfers from Sapino Nouaceur to Maarif (Youssef Fassi) and Gueliz (Salma Bennani) require dual authorization.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444] text-xs font-mono">
                Maker-Checker Policy v4.0 Active
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-300">
                <thead className="bg-[#0b0f19] text-gray-400 uppercase font-mono text-[11px] border-b border-gray-800">
                  <tr>
                    <th className="py-2.5 px-3">Transfer Ref</th>
                    <th className="py-2.5 px-3">Origin ➔ Destination</th>
                    <th className="py-2.5 px-3">Branch Manager</th>
                    <th className="py-2.5 px-3">Maker (Created)</th>
                    <th className="py-2.5 px-3">Barcode Scan</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {transfers.map((trf) => (
                    <tr key={trf.id} className="hover:bg-gray-800/40">
                      <td className="py-3 px-3 font-mono font-semibold text-white">{trf.transferRef}</td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-white">{trf.destinationBranch}</div>
                        <div className="text-[10px] text-gray-500">From: {trf.sourceWarehouse}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-gray-800 font-medium text-gray-200">
                          {trf.branchManager}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-gray-200">{trf.makerName}</div>
                        <div className="text-[10px] text-gray-500 font-mono">{trf.makerTimestamp}</div>
                      </td>
                      <td className="py-3 px-3 font-mono">
                        {trf.barcodeScanVerified ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verified ({trf.barcodeScannedBy})
                          </span>
                        ) : (
                          <span className="text-[#EF4444] text-[11px] flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> Unscanned
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {trf.status === "PENDING_CHECKER" && (
                          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20">
                            AWAITING CHECKER
                          </span>
                        )}
                        {trf.status === "APPROVED" && (
                          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            APPROVED &amp; DISPATCHED
                          </span>
                        )}
                        {trf.status === "REJECTED" && (
                          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-red-500/10 text-red-400 border border-red-500/20">
                            REJECTED
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {trf.status === "PENDING_CHECKER" ? (
                          <button
                            onClick={() => setSelectedTransferForAction(trf)}
                            className="px-2.5 py-1 bg-[#EF4444] hover:bg-[#EF4444]/15 text-black font-semibold rounded text-xs transition"
                          >
                            Review &amp; Sign
                          </button>
                        ) : (
                          <span className="text-gray-500 text-[11px] font-mono">Closed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal / Action Drawer for Checker Approval */}
          {selectedTransferForAction && (
            <div className="bg-[#111827] border-2 border-[#EF4444]/40 rounded-xl p-5 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#EF4444]" />
                  <span className="font-bold text-white text-sm">
                    Dual-Approval Authorization: {selectedTransferForAction.transferRef}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedTransferForAction(null)}
                  className="text-gray-400 hover:text-white text-xs"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4 text-xs">
                <div className="space-y-1 bg-[#0b0f19] p-3 rounded-lg border border-gray-800">
                  <div className="text-gray-400">Maker (Originating Officer):</div>
                  <div className="font-semibold text-white">{selectedTransferForAction.makerName}</div>
                  <div className="text-[10px] text-gray-500">{selectedTransferForAction.makerTimestamp}</div>
                  <div className="pt-2 text-gray-400">Destination Branch:</div>
                  <div className="font-semibold text-[#EF4444]">{selectedTransferForAction.destinationBranch}</div>
                  <div className="text-gray-400">Authorized Manager: {selectedTransferForAction.branchManager}</div>
                </div>

                <div className="space-y-1 bg-[#0b0f19] p-3 rounded-lg border border-gray-800">
                  <div className="text-gray-400">Barcode Scan Audit:</div>
                  <div className="text-emerald-400 font-mono font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Passed 100% Verification
                  </div>
                  <div className="text-gray-400 pt-2">Notes:</div>
                  <div className="text-gray-300 italic">{selectedTransferForAction.notes}</div>
                </div>
              </div>

              {/* Items in transfer */}
              <div className="mb-4 bg-[#0b0f19] p-3 rounded-lg border border-gray-800">
                <div className="text-[11px] font-mono text-gray-400 uppercase mb-2">Transferred SKUs:</div>
                <div className="space-y-2">
                  {selectedTransferForAction.items.map((it, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-gray-800/50 pb-1">
                      <div>
                        <span className="font-mono text-[#EF4444] font-bold">{it.sku}</span> - {it.description}
                      </div>
                      <div className="font-mono text-white">
                        {it.quantityRolls} Rolls ({it.declaredValueMad.toLocaleString()} MAD)
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => handleRejectTransfer(selectedTransferForAction.id)}
                  className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-semibold transition"
                >
                  Reject &amp; Flag Transfer
                </button>
                <button
                  onClick={() => handleApproveTransfer(selectedTransferForAction.id)}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-lg text-xs transition flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve as Executive Checker
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BARCODE SCANNER TERMINAL SIMULATOR */}
      {activeTab === "scanner" && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center">
              <div className="inline-flex p-3 rounded-2xl bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444] mb-2">
                <Barcode className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-white">High-Speed Laser Barcode &amp; QR Terminal</h3>
              <p className="text-xs text-gray-400 mt-1">
                Scan or enter Container, Carton, or Roll Barcode to verify cargo manifests and QC status in real time.
              </p>
            </div>

            <form onSubmit={handleSimulateScan} className="flex gap-2">
              <input
                type="text"
                placeholder="Scan or type barcode (e.g. CART-8912001, MLH-GHZ-R001, MSKU-982410-4)..."
                value={scannedInput}
                onChange={(e) => setScannedInput(e.target.value)}
                autoFocus
                className="flex-1 px-4 py-2.5 bg-[#0b0f19] border border-gray-700 rounded-lg text-sm font-mono text-white placeholder-gray-500 focus:outline-none focus:border-[#EF4444]"
              />
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#EF4444] hover:bg-[#EF4444]/15 text-black font-bold rounded-lg text-xs flex items-center gap-2 transition"
              >
                <Zap className="w-4 h-4" />
                Scan Item
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-gray-400">
              <span>Quick tests:</span>
              <button
                type="button"
                onClick={() => setScannedInput("CART-8912001")}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 font-mono text-[#EF4444]"
              >
                CART-8912001
              </button>
              <button
                type="button"
                onClick={() => setScannedInput("MLH-GHZ-R001")}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 font-mono text-emerald-400"
              >
                MLH-GHZ-R001
              </button>
              <button
                type="button"
                onClick={() => setScannedInput("MSKU-982410-4")}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 font-mono text-[#EF4444]"
              >
                MSKU-982410-4
              </button>
            </div>

            {scanResult && (
              <div
                className={`p-4 rounded-xl border ${
                  scanResult.success
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-red-500/10 border-red-500/30 text-red-300"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  {scanResult.success ? <CheckCircle2 className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5 text-red-400" />}
                  {scanResult.message}
                </div>

                {scanResult.itemDetails && (
                  <div className="mt-3 pt-3 border-t border-emerald-500/20 grid grid-cols-2 gap-2 text-xs font-mono">
                    <div>
                      <span className="text-gray-400 block">Identifier:</span>
                      <span className="text-white font-bold">{scanResult.itemDetails.code}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Entity Type:</span>
                      <span className="text-[#EF4444]">{scanResult.itemDetails.type}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Manifest Status:</span>
                      <span className="text-emerald-400">{scanResult.itemDetails.status}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Valuation:</span>
                      <span className="text-white">{scanResult.itemDetails.valueMad.toLocaleString()} MAD</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
