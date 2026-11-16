"use client";

import React, { useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
  SortingState,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Phone,
  MapPin,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Merge,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  ChevronDown,
  Truck,
} from "lucide-react";
import type { Order, MoroccanOrderStatus } from "@/types/orders";

// ============================================================================
// RICH MOCK DATA (With Risk Scores, Return Rates & Duplicate Phones)
// ============================================================================

export const MOCK_ORDERS: Order[] = [
  {
    id: "#11263489",
    customerName: "Lalla Fatima Zahra Mansouri",
    phone: "0654565479",
    city: "Zagora",
    addressDetails: "Hay Al Massira, Rue 14, N° 28",
    price: 850,
    date: "16 Nov 2026, 14:32",
    status: "Livré",
    carrier: "Amana Express",
    trackingNumber: "AMN-ZG-89102",
    customerRiskScore: 96,
    returnRate: 4.2,
    risk: {
      level: "TRUSTED",
      scorePercent: 96,
      badgeText: "Client Fidèle (4.2% Retour)",
      previousOrdersCount: 6,
      successfulDeliveriesCount: 6,
      returnsCount: 0,
    },
    financials: {
      codAmount: 850,
      shippingFee: 35,
      cogs: 240,
      netProfit: 575,
      packagingFee: 12,
    },
    timeline: [
      { id: "t1", title: "Commande créée", description: "Saisie via WhatsApp Boutique", timestamp: "14 Nov 2026, 10:15", status: "completed" },
      { id: "t2", title: "Validée par agent", description: "Confirmation vocale effectuée", timestamp: "14 Nov 2026, 11:30", status: "completed" },
      { id: "t3", title: "Livrée et encaissée", description: "Colis remis en main propre", timestamp: "16 Nov 2026, 14:32", status: "completed" },
    ],
    notes: [
      { id: "n1", author: "Sarah B.", role: "Confirmation", timestamp: "14 Nov 2026, 10:18", text: "Cliente très polie. A commandé 2 Melfas Ghaz Ghlid indigo." },
    ],
    items: [
      { id: "i1", name: "Mlahfa Ghaz Ghlid (Bleu Indigo)", sku: "MLH-GHZ-50", quantity: 2, unitPriceMad: 425, totalPriceMad: 850 },
    ],
  },
  {
    id: "#11263490",
    customerName: "Hassan El Amrani",
    phone: "0661248910",
    city: "Marrakech",
    addressDetails: "Guéliz, Avenue Mohammed V, Résidence Al Andalous N° 12",
    price: 1200,
    date: "16 Nov 2026, 13:45",
    status: "Payé",
    carrier: "Ozon Express",
    trackingNumber: "OZN-RAK-44120",
    customerRiskScore: 82,
    returnRate: 14.5,
    risk: {
      level: "MODERATE",
      scorePercent: 82,
      badgeText: "Client Moyen (14.5% Retour)",
      previousOrdersCount: 4,
      successfulDeliveriesCount: 3,
      returnsCount: 1,
    },
    financials: {
      codAmount: 1200,
      shippingFee: 25,
      cogs: 380,
      netProfit: 795,
      packagingFee: 15,
    },
    timeline: [
      { id: "t1", title: "Commande en ligne", description: "Boutique web", timestamp: "15 Nov 2026, 09:10", status: "completed" },
      { id: "t2", title: "Paiement validé", description: "Encaissé au livreur", timestamp: "16 Nov 2026, 13:45", status: "completed" },
    ],
    notes: [
      { id: "n1", author: "Youssef Fassi", role: "Maarif", timestamp: "15 Nov 2026, 10:00", text: "Priorité expédition Marrakech." },
    ],
    items: [
      { id: "i1", name: "Selham Royal Muqam Sans Capuche", sku: "MQM-SLH-550", quantity: 2, unitPriceMad: 600, totalPriceMad: 1200 },
    ],
  },
  {
    id: "#11263491",
    customerName: "Khadija Benjelloun",
    phone: "0701894231",
    city: "Casablanca",
    addressDetails: "Maârif Extension, Rue Jean Jaurès, Imm 44",
    price: 380,
    date: "16 Nov 2026, 12:20",
    status: "En Cours",
    carrier: "Mlahfna Fleet",
    trackingNumber: "MLH-CAS-0081",
    customerRiskScore: 28,
    returnRate: 38.0,
    risk: {
      level: "HIGH_RISK",
      scorePercent: 28,
      badgeText: "Risque Élevé (38% Retour)",
      previousOrdersCount: 5,
      successfulDeliveriesCount: 2,
      returnsCount: 3,
    },
    financials: {
      codAmount: 380,
      shippingFee: 20,
      cogs: 110,
      netProfit: 250,
      packagingFee: 10,
    },
    timeline: [
      { id: "t1", title: "Commande passée", description: "En attente d'expédition", timestamp: "16 Nov 2026, 12:20", status: "current" },
    ],
    notes: [],
    items: [
      { id: "i1", name: "Voile Guédra Saharien Indigo", sku: "SBR-VOI-180", quantity: 1, unitPriceMad: 380, totalPriceMad: 380 },
    ],
  },
  {
    id: "#11263492",
    customerName: "Fatima Zahra Mansouri (2ème Commande)",
    phone: "0654565479", // DUPLICATE PHONE OF #11263489
    city: "Zagora",
    addressDetails: "Hay Al Massira, Rue 14, N° 28",
    price: 450,
    date: "16 Nov 2026, 14:40",
    status: "En Cours",
    carrier: "Amana Express",
    customerRiskScore: 96,
    returnRate: 4.2,
    risk: {
      level: "TRUSTED",
      scorePercent: 96,
      badgeText: "Même cliente Zagora",
      previousOrdersCount: 6,
      successfulDeliveriesCount: 6,
      returnsCount: 0,
    },
    financials: {
      codAmount: 450,
      shippingFee: 35,
      cogs: 120,
      netProfit: 295,
    },
    timeline: [
      { id: "t1", title: "Commande complémentaire", description: "Ajoutée 8 min après la 1ère", timestamp: "16 Nov 2026, 14:40", status: "current" },
    ],
    notes: [
      { id: "n1", author: "Sarah B.", role: "Agent", timestamp: "16 Nov 2026, 14:42", text: "Cliente a souhaité ajouter un foulard assorti." },
    ],
    items: [
      { id: "i1", name: "Foulard Guédra Brodé Or", sku: "FLR-GDR-220", quantity: 1, unitPriceMad: 450, totalPriceMad: 450 },
    ],
  },
  {
    id: "#11263493",
    customerName: "Hassan El Amrani (Boutique Marrakech)",
    phone: "0661248910", // DUPLICATE PHONE OF #11263490
    city: "Marrakech",
    addressDetails: "Guéliz, Avenue Mohammed V",
    price: 750,
    date: "16 Nov 2026, 14:10",
    status: "En Cours",
    carrier: "Ozon Express",
    customerRiskScore: 82,
    returnRate: 14.5,
    risk: {
      level: "MODERATE",
      scorePercent: 82,
      badgeText: "Doublon panier Marrakech",
      previousOrdersCount: 4,
      successfulDeliveriesCount: 3,
      returnsCount: 1,
    },
    financials: {
      codAmount: 750,
      shippingFee: 25,
      cogs: 220,
      netProfit: 505,
    },
    timeline: [
      { id: "t1", title: "Commande 2ème lot", description: "Saisie séparément", timestamp: "16 Nov 2026, 14:10", status: "current" },
    ],
    notes: [],
    items: [
      { id: "i1", name: "Mlahfa Turkish 3D Jacquard", sku: "MLH-TRK-60", quantity: 1, unitPriceMad: 750, totalPriceMad: 750 },
    ],
  },
  {
    id: "#11263494",
    customerName: "Sidi Omar Ould Cheikh",
    phone: "0661998877",
    city: "Laâyoune",
    addressDetails: "Avenue Smara, Face Pharmacie Centrale",
    price: 1450,
    date: "16 Nov 2026, 11:15",
    status: "Ramassé",
    carrier: "Ozon Express",
    trackingNumber: "OZN-LAY-9912",
    customerRiskScore: 99,
    returnRate: 0.0,
    risk: {
      level: "TRUSTED",
      scorePercent: 99,
      badgeText: "Client VIP Laâyoune (0% Retour)",
      previousOrdersCount: 8,
      successfulDeliveriesCount: 8,
      returnsCount: 0,
    },
    financials: {
      codAmount: 1450,
      shippingFee: 40,
      cogs: 450,
      netProfit: 960,
    },
    timeline: [
      { id: "t1", title: "Ramassé par Ozon", description: "En transit vers Laâyoune Hub", timestamp: "16 Nov 2026, 11:15", status: "completed" },
    ],
    notes: [],
    items: [
      { id: "i1", name: "Satin Royal Saharien Impérial", sku: "MLH-STN-85", quantity: 3, unitPriceMad: 483, totalPriceMad: 1450 },
    ],
  },
  {
    id: "#11263495",
    customerName: "Khadija Bennani",
    phone: "0670984123",
    city: "Tanger",
    addressDetails: "Malabata Beach, Bloc B",
    price: 640,
    date: "16 Nov 2026, 10:50",
    status: "Reporté",
    carrier: "Speedaf Express",
    customerRiskScore: 31,
    returnRate: 35.0,
    risk: {
      level: "HIGH_RISK",
      scorePercent: 31,
      badgeText: "Client Risqué (35% Retour)",
      previousOrdersCount: 4,
      successfulDeliveriesCount: 1,
      returnsCount: 2,
    },
    financials: {
      codAmount: 640,
      shippingFee: 30,
      cogs: 210,
      netProfit: 400,
    },
    timeline: [
      { id: "t1", title: "Reporté par client", description: "Demande livraison après 17h", timestamp: "16 Nov 2026, 10:50", status: "current" },
    ],
    notes: [],
    items: [
      { id: "i1", name: "Mlahfa Turkish 3D Jacquard", sku: "MLH-TRK-60", quantity: 2, unitPriceMad: 320, totalPriceMad: 640 },
    ],
  },
  {
    id: "#11263496",
    customerName: "Moulay Rachid El Fassi",
    phone: "0663445566",
    city: "Fès",
    addressDetails: "Zone Bensouda, Rue 12",
    price: 3200,
    date: "16 Nov 2026, 09:30",
    status: "Payé",
    carrier: "ONCF Express",
    customerRiskScore: 94,
    returnRate: 5.5,
    risk: {
      level: "TRUSTED",
      scorePercent: 94,
      badgeText: "Grossiste Fès (5.5% Retour)",
      previousOrdersCount: 7,
      successfulDeliveriesCount: 7,
      returnsCount: 0,
    },
    financials: {
      codAmount: 3200,
      shippingFee: 60,
      cogs: 1100,
      netProfit: 2040,
    },
    timeline: [],
    notes: [],
    items: [
      { id: "i1", name: "Lot 10 Mlahfas Al-Mehjer", sku: "MLH-MHJ-LOT10", quantity: 10, unitPriceMad: 320, totalPriceMad: 3200 },
    ],
  },
];

// Available Moroccan order statuses for inline quick change
export const AVAILABLE_STATUSES: MoroccanOrderStatus[] = [
  "En Cours",
  "Payé",
  "Ramassé",
  "Livré",
  "Reporté",
  "Injoignable",
  "Retourné",
  "Refusé",
  "Annulé",
];

// ============================================================================
// STATUS BADGE WITH INLINE DROPDOWN
// ============================================================================

interface InlineStatusBadgeProps {
  status: MoroccanOrderStatus;
  onSelectStatus: (newStatus: MoroccanOrderStatus) => void;
}

function InlineStatusBadge({ status, onSelectStatus }: InlineStatusBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getBadgeStyle = (st: MoroccanOrderStatus) => {
    switch (st) {
      case "Livré":
      case "Payé":
        return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25";
      case "Ramassé":
      case "En Cours":
        return "bg-sky-500/15 text-sky-300 border-sky-500/40 hover:bg-sky-500/25";
      case "Reporté":
      case "Reporté aujourd'hui":
        return "bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25";
      case "Injoignable":
      case "Boite Vocal":
        return "bg-purple-500/15 text-purple-300 border-purple-500/40 hover:bg-purple-500/25";
      case "Retourné":
      case "Refusé":
      case "Annulé":
        return "bg-rose-500/15 text-rose-300 border-rose-500/40 hover:bg-rose-500/25";
      default:
        return "bg-slate-700/50 text-slate-300 border-slate-600";
    }
  };

  return (
    <div className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono font-semibold transition-all ${getBadgeStyle(
          status
        )}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        <span>{status}</span>
        <ChevronDown className="h-3 w-3 opacity-70" />
      </button>

      {/* Popover Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop click dismiss */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 z-50 mt-1.5 w-44 overflow-hidden rounded-2xl border border-[#384358] bg-[#1E2538] p-1.5 shadow-2xl backdrop-blur-xl"
            >
              <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-700/60 mb-1">
                Modifier Statut
              </div>
              <div className="space-y-0.5">
                {AVAILABLE_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onSelectStatus(st);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-mono transition-all ${
                      st === status
                        ? "bg-[#FFA586]/20 text-[#FFA586] font-bold"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span>{st}</span>
                    {st === status && <CheckCircle2 className="h-3 w-3 text-[#FFA586]" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// AI RISK SHIELD DOT COMPONENT
// ============================================================================

interface AiRiskShieldProps {
  returnRate?: number;
  riskScore?: number;
  returnsCount?: number;
}

export function AiRiskShield({ returnRate = 0, riskScore = 95, returnsCount = 0 }: AiRiskShieldProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  // Thresholds: Green <10%, Yellow 10-30%, Red >30%
  const isHighRisk = returnRate > 30;
  const isAverage = returnRate >= 10 && returnRate <= 30;

  const dotColor = isHighRisk
    ? "bg-rose-500 shadow-rose-500/50"
    : isAverage
    ? "bg-amber-400 shadow-amber-400/50"
    : "bg-emerald-400 shadow-emerald-400/50";

  const label = isHighRisk
    ? `🔴 Risque Élevé: ${returnRate}% de retours (${returnsCount} échecs)`
    : isAverage
    ? `🟡 Profil Moyen: ${returnRate}% de retours`
    : `🟢 Client Sûr: ${returnRate}% de retours (Score: ${riskScore}/100)`;

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={(e) => e.stopPropagation()}
    >
      <span
        className={`h-2.5 w-2.5 rounded-full shadow-sm cursor-help transition-transform hover:scale-125 ${dotColor}`}
      />

      {/* Tooltip */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            className="absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#384358] bg-[#0B0F19]/95 px-3 py-1.5 text-[11px] font-mono text-slate-200 shadow-2xl backdrop-blur-md"
          >
            {label}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#0B0F19]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// MAIN ORDERS TABLE (TanStack Table Implementation)
// ============================================================================

export interface OrdersTableProps {
  orders?: Order[];
  onSelectOrder?: (order: Order) => void;
  onUpdateStatus?: (orderId: string, newStatus: MoroccanOrderStatus) => void;
  onMergeOrders?: (primaryId: string, duplicateId: string) => void;
  duplicatePhoneMap?: Record<string, string[]>;
  selectedOrderId?: string;
}

export function OrdersTable({
  orders = MOCK_ORDERS,
  onSelectOrder,
  onUpdateStatus,
  onMergeOrders,
  duplicatePhoneMap = {},
  selectedOrderId,
}: OrdersTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }]);
  const [globalFilter, setGlobalFilter] = useState("");

  // TanStack Columns Definition
  const columns = useMemo<ColumnDef<Order, unknown>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Réf. Commande",
        cell: (info) => (
          <div className="font-mono text-xs font-bold text-white tracking-wide">
            {String(info.getValue() ?? "")}
          </div>
        ),
      },
      {
        accessorKey: "customerName",
        header: "Client & Risque AI",
        cell: ({ row }) => {
          const order = row.original;
          const duplicates = duplicatePhoneMap[order.phone] || [];
          const hasDuplicate = duplicates.length > 1;
          const otherDuplicateId = duplicates.find((id) => id !== order.id);

          return (
            <div className="space-y-1 min-w-[200px]">
              <div className="flex items-center gap-2">
                <AiRiskShield
                  returnRate={order.returnRate ?? order.risk.returnsCount * 10}
                  riskScore={order.customerRiskScore ?? order.risk.scorePercent}
                  returnsCount={order.risk.returnsCount}
                />
                <span className="font-semibold text-xs text-white hover:text-[#FFA586] transition-colors">
                  {order.customerName}
                </span>
              </div>

              {/* Phone + Smart Merge Badge */}
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3 text-cyan-400" />
                  {order.phone}
                </span>

                {/* Smart Merge Alert Badge */}
                {hasDuplicate && otherDuplicateId && onMergeOrders && (
                  <button
                    type="button"
                    title={`Numéro en double avec ${otherDuplicateId}. Cliquez pour fusionner.`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMergeOrders(order.id, otherDuplicateId);
                    }}
                    className="flex items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-300 hover:bg-rose-500/25 transition-colors animate-pulse"
                  >
                    <Merge className="h-2.5 w-2.5" />
                    <span>Doublon Tél</span>
                  </button>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "city",
        header: "Destination",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-[#FFA586] shrink-0" />
            <span>{row.original.city}</span>
          </div>
        ),
      },
      {
        accessorKey: "price",
        header: "Montant COD",
        cell: (info) => (
          <div className="font-mono text-xs font-black text-[#FFA586] tabular-nums">
            {Number(info.getValue() ?? 0).toLocaleString("fr-FR")} MAD
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Statut (Inline Edit)",
        cell: ({ row }) => (
          <InlineStatusBadge
            status={row.original.status}
            onSelectStatus={(newSt) => onUpdateStatus?.(row.original.id, newSt)}
          />
        ),
      },
      {
        accessorKey: "carrier",
        header: "Transporteur",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
            <Truck className="h-3.5 w-3.5 text-slate-500" />
            <span>{row.original.carrier}</span>
          </div>
        ),
      },
      {
        accessorKey: "date",
        header: "Date Saisie",
        cell: (info) => (
          <div className="text-[11px] font-mono text-slate-400">
            {String(info.getValue() ?? "")}
          </div>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => onSelectOrder?.(row.original)}
            className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-[#FFA586]/60 hover:text-white transition-all"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Détails 360</span>
          </button>
        ),
      },
    ],
    [duplicatePhoneMap, onMergeOrders, onSelectOrder, onUpdateStatus]
  );

  // TanStack Table Instance
  const table = useReactTable({
    data: orders,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 8,
      },
    },
  });

  return (
    <div className="space-y-4">
      {/* Table Top Controls (Search & Quick stats) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Rechercher par client, téléphone, ville..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="w-full rounded-2xl border border-[#384358] bg-[#1B1E2F] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-[#FFA586] focus:outline-none focus:ring-1 focus:ring-[#FFA586]"
          />
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <span>
            Affichage: <strong className="text-white">{table.getRowModel().rows.length}</strong> / {orders.length} commandes
          </span>
        </div>
      </div>

      {/* Main Glassmorphism Table Container */}
      <div className="overflow-hidden rounded-3xl border border-[#384358] bg-[#242F49]/80 shadow-2xl backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-[#384358]/80 bg-[#1E2538]/90 text-[11px] font-mono uppercase tracking-wider text-slate-400"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const isSorted = header.column.getIsSorted();

                    return (
                      <th
                        key={header.id}
                        onClick={header.column.getToggleSortingHandler()}
                        className={`px-4 py-3.5 ${
                          canSort ? "cursor-pointer select-none hover:text-white" : ""
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {canSort && (
                            <span className="text-slate-500">
                              {isSorted === "asc" ? (
                                <ArrowUp className="h-3 w-3 text-[#FFA586]" />
                              ) : isSorted === "desc" ? (
                                <ArrowDown className="h-3 w-3 text-[#FFA586]" />
                              ) : (
                                <ArrowUpDown className="h-3 w-3 opacity-40" />
                              )}
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>

            <tbody className="divide-y divide-[#384358]/50">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-12 text-center text-xs text-slate-400">
                    Aucune commande trouvée pour ces critères.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onSelectOrder?.(row.original)}
                    className={`cursor-pointer transition-colors duration-150 hover:bg-white/[0.04] ${
                      selectedOrderId === row.original.id ? "bg-white/[0.06] border-l-2 border-[#FFA586]" : ""
                    }`}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3.5 align-middle">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between border-t border-[#384358]/60 bg-[#1E2538]/60 px-5 py-3 text-xs font-mono text-slate-400">
          <div>
            Page <strong className="text-white">{table.getState().pagination.pageIndex + 1}</strong> sur{" "}
            <strong className="text-white">{Math.max(1, table.getPageCount())}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1 text-slate-300 transition-colors hover:bg-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Précédent</span>
            </button>

            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1 text-slate-300 transition-colors hover:bg-slate-700 disabled:opacity-40"
            >
              <span>Suivant</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
