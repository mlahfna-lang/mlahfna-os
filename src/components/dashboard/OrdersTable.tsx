"use client";

import React, { useState, useMemo, useCallback } from "react";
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
import { SPRING_TAB_PILL } from "@/components/ui/MotionPrimitives";
import {
  Search,
  Phone,
  MessageCircle,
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
  Clock,
  AlertCircle,
  UserCheck,
  X,
  User,
  Zap,
  Printer,
  FileSpreadsheet,
  CheckSquare,
  Square,
  Building2,
} from "lucide-react";
import type { Order, MoroccanOrderStatus, MoroccanPaymentStatus } from "@/types/orders";

// ============================================================================
// RICH REAL-WORLD MOROCCAN COD MOCK DATA (10 Orders)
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
    livreurName: "Yassine Tazi",
    livreurPhone: "0612345678",
    paymentStatus: "Encaissé",
    eta: "16 Nov",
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
    livreurName: "Mehdi Zniber",
    livreurPhone: "0677889900",
    paymentStatus: "En cours de versement",
    eta: "16 Nov",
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
    livreurName: "Amine Chraibi",
    livreurPhone: "0662334455",
    paymentStatus: "En cours de versement",
    eta: "17 Nov",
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
    livreurName: "Yassine Tazi",
    livreurPhone: "0612345678",
    paymentStatus: "En cours de versement",
    eta: "17 Nov",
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
    livreurName: "Mehdi Zniber",
    livreurPhone: "0677889900",
    paymentStatus: "En cours de versement",
    eta: "17 Nov",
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
    livreurName: "Brahim Oumghar",
    livreurPhone: "0665123490",
    paymentStatus: "En cours de versement",
    eta: "18 Nov",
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
    motif: "Adresse erronée / Client injoignable",
    carrier: "Speedaf Express",
    livreurName: "Hamza Berrada",
    livreurPhone: "0655223344",
    paymentStatus: "En cours de versement",
    eta: "19 Nov",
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
    livreurName: "Tariq Naciri",
    livreurPhone: "0671112233",
    paymentStatus: "Encaissé",
    eta: "16 Nov",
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
  {
    id: "#11263497",
    customerName: "Driss Al-Ghaouti",
    phone: "0611223344",
    city: "Agadir",
    addressDetails: "Hay Dakhla, Rue 8, N° 15",
    price: 520,
    date: "15 Nov 2026, 16:15",
    status: "Retourné",
    motif: "Refus à la livraison / Injoignable",
    carrier: "Speedaf Express",
    livreurName: "Omar Ait Taleb",
    livreurPhone: "0644332211",
    paymentStatus: "Impayé",
    eta: "Retour Hub",
    customerRiskScore: 18,
    returnRate: 60.0,
    risk: {
      level: "HIGH_RISK",
      scorePercent: 18,
      badgeText: "Client Faux Numéro (60% Retour)",
      previousOrdersCount: 5,
      successfulDeliveriesCount: 1,
      returnsCount: 3,
    },
    financials: {
      codAmount: 520,
      shippingFee: 35,
      cogs: 180,
      netProfit: -35, // Shipping lost
    },
    timeline: [
      { id: "t1", title: "Retour enregistré", description: "Colis en retour vers hub Casablanca", timestamp: "16 Nov 2026, 09:00", status: "completed" },
    ],
    notes: [],
    items: [
      { id: "i1", name: "Mlahfa Sahraouia Mousseline", sku: "MLH-MSS-70", quantity: 1, unitPriceMad: 520, totalPriceMad: 520 },
    ],
  },
  {
    id: "#11263498",
    customerName: "Amina Cherkaoui",
    phone: "0655889911",
    city: "Rabat",
    addressDetails: "Agdal, Avenue Fal Ould Oumeir, N° 82",
    price: 980,
    date: "16 Nov 2026, 08:20",
    status: "Injoignable",
    motif: "3 Tentatives sans réponse (WhatsApp envoyé)",
    carrier: "Mlahfna Fleet",
    livreurName: "Zouhair Kabbaj",
    livreurPhone: "0619988776",
    paymentStatus: "Impayé",
    eta: "17 Nov",
    customerRiskScore: 65,
    returnRate: 20.0,
    risk: {
      level: "MODERATE",
      scorePercent: 65,
      badgeText: "Client Occasionnel",
      previousOrdersCount: 3,
      successfulDeliveriesCount: 2,
      returnsCount: 1,
    },
    financials: {
      codAmount: 980,
      shippingFee: 25,
      cogs: 320,
      netProfit: 635,
    },
    timeline: [
      { id: "t1", title: "Appel sans réponse", description: "Tentative de confirmation N° 2", timestamp: "16 Nov 2026, 11:00", status: "current" },
    ],
    notes: [],
    items: [
      { id: "i1", name: "Kandora Soie de Fès Broderie Or", sku: "KND-SOI-450", quantity: 1, unitPriceMad: 980, totalPriceMad: 980 },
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

// Available Fleet Livreurs for fast assignment modal
export const AVAILABLE_LIVREURS = [
  { name: "Yassine Tazi", phone: "0612345678", zone: "Casablanca-Sud / Zagora", vehicle: "Fourgonnette" },
  { name: "Amine Chraibi", phone: "0662334455", zone: "Casablanca-Nord / Maârif", vehicle: "Moto Express" },
  { name: "Mehdi Zniber", phone: "0677889900", zone: "Marrakech / Guéliz", vehicle: "Fourgonnette" },
  { name: "Brahim Oumghar", phone: "0665123490", zone: "Laâyoune & Sahara Hub", vehicle: "4x4 Tout-Terrain" },
  { name: "Hamza Berrada", phone: "0655223344", zone: "Tanger / Malabata", vehicle: "Moto Express" },
  { name: "Tariq Naciri", phone: "0671112233", zone: "Fès / Bensouda", vehicle: "Fourgonnette" },
  { name: "Zouhair Kabbaj", phone: "0619988776", zone: "Rabat / Agdal", vehicle: "Moto Express" },
  { name: "Omar Ait Taleb", phone: "0644332211", zone: "Agadir / Souss", vehicle: "Fourgonnette" },
];

export type OrderFilterPill =
  | "Tous"
  | "À confirmer"
  | "En cours"
  | "Livré"
  | "Reporté"
  | "Retourné"
  | "Impayé";

// ============================================================================
// STATUS BADGE WITH INLINE DROPDOWN
// ============================================================================

interface InlineStatusBadgeProps {
  status: MoroccanOrderStatus;
  motif?: string;
  onSelectStatus: (newStatus: MoroccanOrderStatus) => void;
}

function InlineStatusBadge({ status, motif, onSelectStatus }: InlineStatusBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getBadgeStyle = (st: MoroccanOrderStatus) => {
    switch (st) {
      case "Livré":
      case "Payé":
        return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25";
      case "Ramassé":
      case "En Cours":
        return "bg-[#5483B3]/15 text-[#5483B3] border-[#5483B3]/40 hover:bg-[#5483B3]/25";
      case "Reporté":
      case "Reporté aujourd'hui":
        return "bg-[#5483B3]/15 text-[#5483B3] border-[#5483B3]/40 hover:bg-[#5483B3]/25";
      case "Injoignable":
      case "Boite Vocal":
        return "bg-[#5483B3]/15 text-[#5483B3] border-[#5483B3]/40 hover:bg-[#5483B3]/25";
      case "Retourné":
      case "Refusé":
      case "Annulé":
        return "bg-rose-500/15 text-rose-300 border-rose-500/40 hover:bg-rose-500/25";
      default:
        return "bg-slate-700/50 text-slate-300 border-slate-600";
    }
  };

  const hasMotif = Boolean(
    motif && (status === "Reporté" || status === "Retourné" || status === "Refusé" || status === "Injoignable")
  );

  return (
    <div className="space-y-1" onClick={(e) => e.stopPropagation()}>
      <div className="relative inline-block text-left">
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
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute left-0 z-50 mt-1.5 w-44 overflow-hidden rounded-2xl border border-[#5483B3]/30 bg-[#052659]/95 p-1.5 shadow-2xl backdrop-blur-xl"
              >
                <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[#7DA0CA] border-b border-[#5483B3]/25 mb-1">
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
                          ? "bg-[#5483B3]/25 text-[#C1E8FF] font-bold"
                          : "text-[#7DA0CA] hover:bg-[#5483B3]/20 hover:text-white"
                      }`}
                    >
                      <span>{st}</span>
                      {st === status && <CheckCircle2 className="h-3 w-3 text-[#5483B3]" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Motif Display for Delayed/Returned Orders */}
      {hasMotif && (
        <div className="flex items-center gap-1 text-[10px] text-[#5483B3]/90 font-mono max-w-[190px] truncate" title={motif}>
          <AlertCircle className="h-2.5 w-2.5 shrink-0 text-[#5483B3]" />
          <span className="truncate">Motif: {motif}</span>
        </div>
      )}
    </div>
  );
}

// ==========================================
// PAYMENT STATUS BADGE (Encaissé / En cours / Impayé)
// ==========================================

function PaymentStatusBadge({ status }: { status?: MoroccanPaymentStatus }) {
  if (!status) return null;

  switch (status) {
    case "Encaissé":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Encaissé</span>
        </span>
      );
    case "En cours de versement":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[#5483B3]/40 bg-[#5483B3]/15 px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#5483B3]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#5483B3]/15" />
          <span>En cours de versement</span>
        </span>
      );
    case "Impayé":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-mono font-bold text-rose-300">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
          <span>Impayé</span>
        </span>
      );
    default:
      return null;
  }
}

// ==========================================
// AI RISK SHIELD DOT COMPONENT
// ==========================================

interface AiRiskShieldProps {
  returnRate?: number;
  riskScore?: number;
  returnsCount?: number;
}

export function AiRiskShield({ returnRate = 0, riskScore = 95, returnsCount = 0 }: AiRiskShieldProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const isHighRisk = returnRate > 30;
  const isAverage = returnRate >= 10 && returnRate <= 30;

  const dotColor = isHighRisk
    ? "bg-rose-500 shadow-rose-500/50"
    : isAverage
    ? "bg-[#5483B3]/15 shadow-[#5483B3]/50"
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

      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            className="absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-white/15 bg-[#0B0F19]/95 px-3 py-1.5 text-[11px] font-mono text-slate-200 shadow-2xl backdrop-blur-md"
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
// MAIN ORDERS TABLE COMPONENT
// ============================================================================

export interface OrdersTableProps {
  orders?: Order[];
  onSelectOrder?: (order: Order) => void;
  onUpdateStatus?: (orderId: string, newStatus: MoroccanOrderStatus) => void;
  onUpdateLivreur?: (orderId: string, livreurName: string, livreurPhone: string) => void;
  onMergeOrders?: (primaryId: string, duplicateId: string) => void;
  onPrintThermalLabel?: (order: Order) => void;
  onOpenCustomer360?: (customerId: string, customerName: string) => void;
  duplicatePhoneMap?: Record<string, string[]>;
  selectedOrderId?: string;
  selectedBrand?: string;
  onSelectBrand?: (brand: string) => void;
}

export function OrdersTable({
  orders = MOCK_ORDERS,
  onSelectOrder,
  onUpdateStatus,
  onUpdateLivreur,
  onMergeOrders,
  onPrintThermalLabel,
  onOpenCustomer360,
  duplicatePhoneMap = {},
  selectedOrderId,
  selectedBrand = "ALL",
  onSelectBrand,
}: OrdersTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [activeFilterPill, setActiveFilterPill] = useState<OrderFilterPill>("Tous");
  const [cityFilter, setCityFilter] = useState<string>("Toutes");
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  // Livreur Modal State
  const [assigningOrder, setAssigningOrder] = useState<Order | null>(null);

  // Toggle selection
  const handleToggleSelectRow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedCount = Object.values(selectedIds).filter(Boolean).length;

  const handleSelectAll = useCallback(() => {
    if (selectedCount === orders.length) {
      setSelectedIds({});
    } else {
      const all: Record<string, boolean> = {};
      orders.forEach((o) => {
        all[o.id] = true;
      });
      setSelectedIds(all);
    }
  }, [orders, selectedCount]);

  // Filter Orders based on Brand, City & Pill
  const filteredOrders = useMemo(() => {
    let result = orders;

    if (selectedBrand && selectedBrand !== "ALL" && selectedBrand !== "Tous") {
      result = result.filter(
        (o) => (o.brand || "MLAHFNA").toUpperCase() === selectedBrand.toUpperCase()
      );
    }

    if (cityFilter && cityFilter !== "Toutes") {
      const normalizedCity = cityFilter.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      result = result.filter((o) =>
        (o.city || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(normalizedCity)
      );
    }

    switch (activeFilterPill) {
      case "À confirmer":
        return result.filter(
          (o) => o.status === "En Cours" || o.status === "Injoignable" || o.status === "Boite Vocal"
        );
      case "En cours":
        return result.filter(
          (o) => o.status === "Ramassé" || o.status === "En Cours"
        );
      case "Livré":
        return result.filter(
          (o) => o.status === "Livré" || o.status === "Payé"
        );
      case "Reporté":
        return result.filter(
          (o) => o.status === "Reporté" || o.status === "Reporté aujourd'hui"
        );
      case "Retourné":
        return result.filter(
          (o) => o.status === "Retourné" || o.status === "Refusé" || o.status === "Annulé"
        );
      case "Impayé":
        return result.filter((o) => o.paymentStatus === "Impayé");
      case "Tous":
      default:
        return result;
    }
  }, [orders, activeFilterPill, selectedBrand, cityFilter]);

  // Quick Action Handlers
  const handleOpenWhatsApp = useCallback((phone: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanPhone = phone.replace(/\D/g, "");
    const intlPhone = cleanPhone.startsWith("0") ? `212${cleanPhone.slice(1)}` : cleanPhone;
    window.open(`https://wa.me/${intlPhone}`, "_blank");
  }, []);

  const handleCallPhone = useCallback((phone: string, e: React.MouseEvent) => {
    e.stopPropagation();
    window.location.href = `tel:${phone}`;
  }, []);

  const handleFastConfirm = useCallback((order: Order, e: React.MouseEvent) => {
    e.stopPropagation();
    if (order.status !== "Livré" && order.status !== "Payé") {
      onUpdateStatus?.(order.id, "Livré");
    } else {
      onUpdateStatus?.(order.id, "En Cours");
    }
  }, [onUpdateStatus]);

  // TanStack Columns Definition
  const columns = useMemo<ColumnDef<Order, unknown>[]>(
    () => [
      // 0. SELECTION CHECKBOX
      {
        id: "select",
        header: () => (
          <button
            type="button"
            onClick={handleSelectAll}
            className="p-1 text-slate-400 hover:text-white"
            title="Tout sélectionner"
          >
            {selectedCount === filteredOrders.length && filteredOrders.length > 0 ? (
              <CheckSquare className="h-4 w-4 text-[#5483B3]" />
            ) : (
              <Square className="h-4 w-4" />
            )}
          </button>
        ),
        cell: ({ row }) => (
          <button
            type="button"
            onClick={(e) => handleToggleSelectRow(row.original.id, e)}
            className="p-1 text-slate-400 hover:text-white"
          >
            {selectedIds[row.original.id] ? (
              <CheckSquare className="h-4 w-4 text-[#5483B3]" />
            ) : (
              <Square className="h-4 w-4" />
            )}
          </button>
        ),
      },
      // 1. QUICK ACTIONS (Far Left)
      {
        id: "quickActions",
        header: "Actions",
        cell: ({ row }) => {
          const order = row.original;
          return (
            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={(e) => handleOpenWhatsApp(order.phone, e)}
                title="WhatsApp Client"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 hover:scale-105 transition-all"
              >
                <MessageCircle className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => handleCallPhone(order.phone, e)}
                title="Appeler Client"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5483B3]/15 border border-[#5483B3]/30 text-[#5483B3] hover:bg-[#5483B3]/30 hover:scale-105 transition-all"
              >
                <Phone className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => handleFastConfirm(order, e)}
                title="Validation Rapide / Statut"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5483B3]/15 border border-[#5483B3]/30 text-[#5483B3] hover:bg-[#5483B3]/30 hover:scale-105 transition-all"
              >
                <Zap className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        },
      },
      // 2. CLIENT & AI RISK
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
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenCustomer360?.(order.id, order.customerName);
                  }}
                  className="font-semibold text-xs text-white hover:text-[#5483B3] transition-colors text-left"
                  title="Voir fiche 360° client"
                >
                  {order.customerName}
                </button>
              </div>

              {/* Order ID + Brand Badge + SKU Reservation status */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono text-[11px] font-bold text-[#5483B3]">
                  {order.id}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#5483B3]/15 border border-[#5483B3]/30 text-[#5483B3]">
                  {order.brand || "MLAHFNA"}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {order.items?.[0]
                    ? `${order.items[0].sku} × ${order.items[0].quantity} • Réservé`
                    : "Lot Saharien Réservé"}
                </span>
              </div>

              {/* Phone + Smart Merge Badge */}
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3 text-[#5483B3]" />
                  {order.phone}
                </span>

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
      // 3. CARRIER & LIVREUR (NEW)
      {
        id: "carrierAndLivreur",
        header: "Transporteur & Livreur",
        cell: ({ row }) => {
          const order = row.original;
          return (
            <div className="space-y-1 min-w-[170px]">
              {/* Carrier Name on top + Tracking Number */}
              <div className="flex items-center justify-between gap-1.5 text-xs font-semibold text-slate-200">
                <div className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#5483B3] shrink-0" />
                  <span>{order.carrier}</span>
                </div>
                {order.trackingNumber && (
                  <span className="font-mono text-[10px] font-bold text-[#C1E8FF] tabular-nums px-1.5 py-0.5 rounded bg-[#021024]/80 border border-[#5483B3]/25">
                    {order.trackingNumber}
                  </span>
                )}
              </div>

              {/* Livreur Name + Phone below (Clickable to change) */}
              {order.livreurName ? (
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAssigningOrder(order);
                    }}
                    className="hover:text-[#5483B3] hover:underline transition-colors flex items-center gap-1 text-slate-300 text-left"
                    title="Cliquer pour réassigner le livreur"
                  >
                    <User className="h-2.5 w-2.5 text-slate-400" />
                    <span>{order.livreurName}</span>
                  </button>

                  {/* Tiny Quick Contact Icons for Livreur */}
                  {order.livreurPhone && (
                    <div className="flex items-center gap-1 ml-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => handleOpenWhatsApp(order.livreurPhone!, e)}
                        title="WhatsApp Livreur"
                        className="text-emerald-400 hover:text-emerald-300 transition-colors"
                      >
                        <MessageCircle className="h-2.5 w-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleCallPhone(order.livreurPhone!, e)}
                        title="Appeler Livreur"
                        className="text-[#5483B3] hover:text-[#5483B3] transition-colors"
                      >
                        <Phone className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAssigningOrder(order);
                  }}
                  className="text-[10px] text-[#5483B3]/90 hover:underline flex items-center gap-1"
                >
                  <UserCheck className="h-3 w-3" />
                  <span>Assigner un livreur</span>
                </button>
              )}
            </div>
          );
        },
      },
      // 4. DESTINATION
      {
        accessorKey: "city",
        header: "Destination",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-[#5483B3] shrink-0" />
            <span className="font-medium">{row.original.city}</span>
          </div>
        ),
      },
      // 5. COD & PAYMENT STATUS (NEW)
      {
        accessorKey: "price",
        header: "COD & Paiement",
        cell: ({ row }) => {
          const order = row.original;
          return (
            <div className="space-y-1 min-w-[130px]">
              <div dir="ltr" className="font-mono text-xs font-bold text-white tabular-nums">
                {order.price.toLocaleString("fr-FR")} MAD
              </div>
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          );
        },
      },
      // 6. STATUS & MOTIF (NEW)
      {
        accessorKey: "status",
        header: "Statut & Motif",
        cell: ({ row }) => (
          <InlineStatusBadge
            status={row.original.status}
            motif={row.original.motif}
            onSelectStatus={(newSt) => onUpdateStatus?.(row.original.id, newSt)}
          />
        ),
      },
      // 7. DATE & ETA (NEW)
      {
        accessorKey: "date",
        header: "Date & ETA",
        cell: ({ row }) => {
          const order = row.original;
          return (
            <div className="space-y-0.5 text-[11px] font-mono text-slate-400 min-w-[120px]">
              <div>{order.date}</div>
              {order.eta && (
                <div className="flex items-center gap-1 text-[10px] text-[#5483B3] font-semibold">
                  <Clock className="h-2.5 w-2.5 text-[#5483B3]" />
                  <span>ETA: {order.eta}</span>
                </div>
              )}
            </div>
          );
        },
      },
      // 8. 360 DETAILS & THERMAL PRINT ACTIONS
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => onPrintThermalLabel?.(row.original)}
              title="Imprimer Étiquette Thermique QR 100x150mm"
              className="p-1.5 rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:border-[#5483B3] hover:text-[#5483B3] transition-all"
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectOrder?.(row.original)}
              className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-[#5483B3]/60 hover:text-white transition-all"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">360°</span>
            </button>
          </div>
        ),
      },
    ],
    [
      duplicatePhoneMap,
      filteredOrders.length,
      handleCallPhone,
      handleFastConfirm,
      handleOpenWhatsApp,
      handleSelectAll,
      onMergeOrders,
      onOpenCustomer360,
      onPrintThermalLabel,
      onSelectOrder,
      onUpdateStatus,
      selectedCount,
      selectedIds,
    ]
  );

  // TanStack Table Instance
  const table = useReactTable({
    data: filteredOrders,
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

  // Assign Livreur Handler
  const handleAssignLivreur = (livreur: typeof AVAILABLE_LIVREURS[0]) => {
    if (!assigningOrder) return;
    onUpdateLivreur?.(assigningOrder.id, livreur.name, livreur.phone);
    setAssigningOrder(null);
  };

  const filterPills: { id: OrderFilterPill; label: string; count: number }[] = [
    { id: "Tous", label: "Tous", count: orders.length },
    {
      id: "À confirmer",
      label: "À confirmer",
      count: orders.filter((o) => o.status === "En Cours" || o.status === "Injoignable" || o.status === "Boite Vocal").length,
    },
    {
      id: "En cours",
      label: "En cours",
      count: orders.filter((o) => o.status === "Ramassé" || o.status === "En Cours").length,
    },
    {
      id: "Livré",
      label: "Livré",
      count: orders.filter((o) => o.status === "Livré" || o.status === "Payé").length,
    },
    {
      id: "Reporté",
      label: "Reporté",
      count: orders.filter((o) => o.status === "Reporté" || o.status === "Reporté aujourd'hui").length,
    },
    {
      id: "Retourné",
      label: "Retourné",
      count: orders.filter((o) => o.status === "Retourné" || o.status === "Refusé" || o.status === "Annulé").length,
    },
    {
      id: "Impayé",
      label: "Impayé",
      count: orders.filter((o) => o.paymentStatus === "Impayé").length,
    },
  ];

  return (
    <div className="space-y-4">
      {/* ==================================================================== */}
      {/* BRAND FILTER PILLS (Sliding layoutId Tabs)                           */}
      {/* ==================================================================== */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#021024]/80 border border-[#5483B3]/25 backdrop-blur-xl text-xs font-mono">
        <span className="text-[10px] text-[#7DA0CA] uppercase tracking-wider px-2 font-bold flex items-center gap-1">
          <Building2 className="w-3 h-3 text-[#5483B3]" />
          Marque :
        </span>
        {["Tous", "MLAHFNA", "MUQAM", "LE REEM", "SABR", "ARZI", "DÔU", "CERVID"].map((b) => {
          const isSelected =
            (selectedBrand === "ALL" && b === "Tous") ||
            selectedBrand?.toUpperCase() === b.replace(/\s+/g, "_").toUpperCase() ||
            selectedBrand?.toUpperCase() === b.toUpperCase();

          return (
            <button
              key={b}
              type="button"
              onClick={() => onSelectBrand?.(b === "Tous" ? "ALL" : b.replace(/\s+/g, "_"))}
              className={`relative px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                isSelected
                  ? "text-white font-black"
                  : "text-[#7DA0CA] hover:text-[#C1E8FF] hover:bg-[#5483B3]/10"
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="brand-filter-pill"
                  transition={SPRING_TAB_PILL}
                  className="absolute inset-0 rounded-xl bg-[#5483B3] shadow-md shadow-[#5483B3]/30"
                />
              )}
              <span className="relative z-10">{b}</span>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* QUICK STATUS FILTERS BAR (Sapphire Glassmorphism Pills)              */}
      {/* ==================================================================== */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#021024]/80 border border-[#5483B3]/25 backdrop-blur-xl">
        {filterPills.map((pill) => {
          const isActive = activeFilterPill === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setActiveFilterPill(pill.id)}
              className={`relative flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-mono font-semibold transition-all cursor-pointer ${
                isActive
                  ? "text-white font-bold"
                  : "text-[#7DA0CA] hover:text-[#C1E8FF] hover:bg-[#5483B3]/10"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="status-filter-pill"
                  transition={SPRING_TAB_PILL}
                  className="absolute inset-0 rounded-xl bg-[#052659] border border-[#5483B3]/40 shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#5483B3]" />}
                <span>{pill.label}</span>
              </span>
              <span
                className={`relative z-10 rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                  isActive
                    ? "bg-[#5483B3]/30 text-[#C1E8FF] font-bold border border-[#5483B3]/40"
                    : "bg-[#052659]/60 text-[#7DA0CA]"
                }`}
              >
                {pill.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* CITY FILTER PILLS (Casablanca, Laâyoune, Kénitra, Marrakech...)      */}
      {/* ==================================================================== */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#021024]/80 border border-[#5483B3]/25 backdrop-blur-xl text-xs font-mono">
        <span className="text-[10px] text-[#7DA0CA] uppercase tracking-wider px-2 font-bold">
          Ville :
        </span>
        {["Toutes", "Casablanca", "Laâyoune", "Kénitra", "Marrakech", "Tanger", "Agadir"].map((city) => {
          const isSelected = cityFilter === city;
          return (
            <button
              key={city}
              type="button"
              onClick={() => setCityFilter(city)}
              className={`relative px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                isSelected
                  ? "text-white font-bold"
                  : "text-[#7DA0CA] hover:text-[#C1E8FF] hover:bg-[#5483B3]/10"
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="city-filter-pill"
                  transition={SPRING_TAB_PILL}
                  className="absolute inset-0 rounded-xl bg-[#5483B3] shadow-md shadow-[#5483B3]/30"
                />
              )}
              <span className="relative z-10">{city}</span>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* FLOATING BULK SELECTION ACTION BAR (Slide-up from screen bottom)      */}
      {/* ==================================================================== */}
      <AnimatePresence>
        {selectedCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 50, x: "-50%" }}
            transition={SPRING_TAB_PILL}
            className="fixed bottom-6 left-1/2 z-50 flex flex-wrap items-center justify-between gap-3 p-3.5 px-5 rounded-2xl bg-[#052659]/95 border border-[#5483B3]/40 shadow-2xl backdrop-blur-2xl w-[92%] max-w-4xl"
          >
            <div className="flex items-center gap-2.5 text-xs font-mono font-bold text-white">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5483B3] text-white text-[11px]">
                {selectedCount}
              </span>
              <span>commande(s) sélectionnée(s)</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const first = orders.find((o) => selectedIds[o.id]);
                  if (first) onPrintThermalLabel?.(first);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#021024]/70 hover:bg-[#021024] border border-[#5483B3]/30 text-xs font-semibold text-[#C1E8FF] transition-all cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5 text-[#5483B3]" />
                <span>Imprimer QR (PDF)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const first = orders.find((o) => selectedIds[o.id]);
                  if (first) setAssigningOrder(first);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#021024]/70 hover:bg-[#021024] border border-[#5483B3]/30 text-xs font-semibold text-[#C1E8FF] transition-all cursor-pointer"
              >
                <Truck className="h-3.5 w-3.5 text-[#5483B3]" />
                <span>Assigner Livreur</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const first = orders.find((o) => selectedIds[o.id]);
                  if (first) {
                    const cleanPhone = first.phone.replace(/\D/g, "");
                    window.open(`https://wa.me/212${cleanPhone.slice(1)}`, "_blank");
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#10B981]/20 hover:bg-[#10B981]/30 border border-[#10B981]/30 text-xs font-semibold text-[#10B981] transition-all cursor-pointer"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Relance WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  alert(`Manifeste d'expédition généré pour ${selectedCount} colis.`);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#021024]/70 hover:bg-[#021024] border border-[#5483B3]/30 text-xs font-semibold text-[#C1E8FF] transition-all cursor-pointer"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#5483B3]" />
                <span>Exporter CSV</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table Top Search & Row Count Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#7DA0CA]" />
          <input
            type="text"
            placeholder="Rechercher par client, livreur, ville..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="w-full rounded-2xl border border-[#5483B3]/30 bg-[#021024]/80 py-2 pl-9 pr-3 text-xs text-white placeholder-[#7DA0CA] focus:border-[#5483B3] focus:outline-none focus:ring-1 focus:ring-[#5483B3]"
          />
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-[#7DA0CA]">
          <span>
            Affichage: <strong className="text-[#C1E8FF]">{table.getRowModel().rows.length}</strong> / {orders.length} commandes
          </span>
        </div>
      </div>

      {/* Main Glassmorphism Table Container with STICKY HEADER */}
      <div className="overflow-hidden rounded-2xl border border-[#5483B3]/25 bg-[#052659]/80 shadow-2xl backdrop-blur-xl">
        <div className="overflow-x-auto max-h-[620px] scrollbar-thin scrollbar-thumb-[#5483B3]/40">
          <table className="w-full text-left border-collapse">
            {/* Sticky Table Header */}
            <thead className="sticky top-0 z-20 bg-[#021024]/95 backdrop-blur-md shadow-md">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-[#5483B3]/25 text-[11px] font-mono uppercase tracking-wider text-[#7DA0CA]"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const isSorted = header.column.getIsSorted();

                    return (
                      <th
                        key={header.id}
                        onClick={header.column.getToggleSortingHandler()}
                        className={`px-4 py-3.5 ${
                          canSort ? "cursor-pointer select-none hover:text-[#C1E8FF]" : ""
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {canSort && (
                            <span className="text-[#5483B3]">
                              {isSorted === "asc" ? (
                                <ArrowUp className="h-3 w-3 text-[#C1E8FF]" />
                              ) : isSorted === "desc" ? (
                                <ArrowDown className="h-3 w-3 text-[#C1E8FF]" />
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

            {/* Table Body with Alternating Row Shading */}
            <tbody className="divide-y divide-[#5483B3]/15">
              <AnimatePresence mode="popLayout">
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="py-12 text-center text-xs text-[#7DA0CA]">
                      Aucune commande trouvée pour ces critères.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <motion.tr
                      key={row.original.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => onSelectOrder?.(row.original)}
                      className={`cursor-pointer transition-colors duration-150 even:bg-[#021024]/40 odd:bg-transparent hover:bg-[#5483B3]/15 ${
                        selectedOrderId === row.original.id ? "bg-[#5483B3]/20 border-l-2 border-[#C1E8FF]" : ""
                      }`}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3.5 align-middle">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between border-t border-[#5483B3]/25 bg-[#021024]/80 px-5 py-3 text-xs font-mono text-[#7DA0CA]">
          <div>
            Page <strong className="text-[#C1E8FF]">{table.getState().pagination.pageIndex + 1}</strong> sur{" "}
            <strong className="text-[#C1E8FF]">{Math.max(1, table.getPageCount())}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="flex items-center gap-1 rounded-xl border border-[#5483B3]/30 bg-[#052659]/80 px-3 py-1 text-[#C1E8FF] transition-colors hover:bg-[#5483B3]/20 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Précédent</span>
            </button>

            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="flex items-center gap-1 rounded-xl border border-[#5483B3]/30 bg-[#052659]/80 px-3 py-1 text-[#C1E8FF] transition-colors hover:bg-[#5483B3]/20 disabled:opacity-40"
            >
              <span>Suivant</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* SMART LIVREUR ASSIGNMENT MODAL                                       */}
      {/* ==================================================================== */}
      <AnimatePresence>
        {assigningOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#021024]/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-md rounded-3xl border border-[#5483B3]/30 bg-[#052659]/95 p-6 shadow-2xl backdrop-blur-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#5483B3]/20">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#5483B3]" />
                  <h3 className="font-black text-white text-base">Assigner un Livreur</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAssigningOrder(null)}
                  className="rounded-lg p-1 text-[#7DA0CA] hover:bg-[#5483B3]/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="py-3 text-xs text-[#7DA0CA]">
                Commande <span className="font-mono font-bold text-[#C1E8FF]">{assigningOrder.id}</span> • {assigningOrder.city} ({assigningOrder.customerName})
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {AVAILABLE_LIVREURS.map((livreur) => (
                  <button
                    key={livreur.phone}
                    type="button"
                    onClick={() => handleAssignLivreur(livreur)}
                    className="flex w-full items-center justify-between p-3 rounded-2xl border border-[#5483B3]/20 bg-[#021024]/80 hover:border-[#5483B3] hover:bg-[#5483B3]/15 transition-all text-left group"
                  >
                    <div>
                      <div className="font-semibold text-white text-xs group-hover:text-[#C1E8FF] transition-colors">
                        {livreur.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#7DA0CA]">
                        {livreur.phone} • {livreur.zone}
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-lg bg-[#052659] border border-[#5483B3]/30 text-[#C1E8FF] font-mono">
                      {livreur.vehicle}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
