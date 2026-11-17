"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  PhoneCall,
  PhoneOff,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  X,
  History,
  Package,
  MapPin,
  Bot,
  Plus,
  ShieldAlert,
  Building2,
  Download,
  BadgeCheck,
  DollarSign,
  Wallet,
  Loader2,
  Check,
} from "lucide-react";
import {
  confirmOrderAndNext,
  simulateAIAnalysis,
  updateLeadOutcome,
  recordB2bPayment,
  type CrmLead,
  type AICopilotAnalysis,
  type LeadOutcomeType,
  type B2bPaymentRecord,
} from "@/lib/actions/crm-actions";

// ============================================================================
// INITIAL REALISTIC MOROCCAN COD & B2B WHOLESALE CALL CENTER QUEUE
// ============================================================================

export const INITIAL_LEADS: CrmLead[] = [
  // --- B2C COD LEADS ---
  {
    id: "lead-1",
    orderNumber: "#11263489",
    customerName: "Lalla Fatima Zahra Mansouri",
    phone: "0654565479",
    city: "Casablanca",
    cityAr: "الدار البيضاء (أنفا)",
    address: "Boulevard d'Anfa, Résidence Les Jardins N° 14",
    createdAt: "Il y a 6 min",
    status: "A_APPELER",
    orderType: "B2C",
    product: {
      sku: "MLH-MHJ-70",
      name: "Mlahfa Al-Mehjer (Crêpe Satin d'Or)",
      nameAr: "ملحفة المهجر (كريب ساتان ملكي مذهب)",
      quantity: 1,
      priceMad: 850,
      fabricDetails: "4.50m × 1.50m • Crêpe de soie lourd bleu royal et fil d'or",
    },
    risk: {
      level: "TRUSTED",
      returnRatePct: 8.5,
      successfulOrders: 5,
      returnsCount: 0,
      badgeLabel: "Client Vérifié • Risque Faible (0 Retour)",
    },
    pastOrders: [
      {
        id: "po-1",
        orderNumber: "CMD-2026-8812",
        date: "28 Oct 2026",
        status: "LIVRE",
        itemsSummary: "Pack 2 Mlahfas Ghaz Ghlid",
        totalMad: 700,
        carrier: "Amana Express",
      },
      {
        id: "po-2",
        orderNumber: "CMD-2026-7910",
        date: "14 Sep 2026",
        status: "LIVRE",
        itemsSummary: "Voile Guédra Indigo",
        totalMad: 180,
        carrier: "Ozon Express",
      },
      {
        id: "po-3",
        orderNumber: "CMD-2026-6419",
        date: "02 Jul 2026",
        status: "LIVRE",
        itemsSummary: "Satin Royal Saharien",
        totalMad: 920,
        carrier: "Amana Express",
      },
    ],
    notes: [
      {
        id: "nt-1",
        author: "Agent Sarah B.",
        role: "Confirmation",
        timestamp: "Il y a 5 min",
        text: "Cliente très polie. A demandé si la livraison pouvait avoir lieu avant 14h à Anfa.",
      },
    ],
  },
  {
    id: "lead-2",
    orderNumber: "#11263490",
    customerName: "Sidi Mohamed El Amrani",
    phone: "0661248910",
    city: "Marrakech",
    cityAr: "مراكش (جليز)",
    address: "Avenue Mohammed V, Résidence Al Andalous N° 22",
    createdAt: "Il y a 12 min",
    status: "A_APPELER",
    orderType: "B2C",
    product: {
      sku: "MQM-SLH-550",
      name: "Selham Muqam du Golfe (Laine Fine)",
      nameAr: "سلهام مقام الخليجي بدون قب (صوف رفيع)",
      quantity: 1,
      priceMad: 1200,
      fabricDetails: "Taille L • Drap de laine mérinos fine brodé fil argenté",
    },
    risk: {
      level: "MODERATE",
      returnRatePct: 15.0,
      successfulOrders: 2,
      returnsCount: 1,
      badgeLabel: "Client Modéré (1 Retour)",
      warningNote: "Un colis retourné en Juin suite à un voyage imprévu.",
    },
    pastOrders: [
      {
        id: "po-4",
        orderNumber: "CMD-2026-7840",
        date: "15 Aoû 2026",
        status: "LIVRE",
        itemsSummary: "Pack 5 Pulls Jacquard Muqam",
        totalMad: 590,
        carrier: "Speedaf Express",
      },
      {
        id: "po-5",
        orderNumber: "CMD-2026-6912",
        date: "10 Jun 2026",
        status: "RETOURNE",
        itemsSummary: "Mlahfa Turkish 3D",
        totalMad: 320,
        carrier: "Amana Express",
      },
    ],
    notes: [
      {
        id: "nt-2",
        author: "Widad Belaaissoui",
        role: "Superviseur",
        timestamp: "Hier à 18h",
        text: "Confirmer impérativement l'adresse avant remise au livreur Speedaf Marrakech.",
      },
    ],
  },
  {
    id: "lead-3",
    orderNumber: "#11263491",
    customerName: "Lalla Khadija Bennani",
    phone: "0670984123",
    city: "Tanger",
    cityAr: "طنجة (مالاباطا)",
    address: "Résidence Malabata Beach, Bloc B, Appt 4",
    createdAt: "Il y a 20 min",
    status: "RAPPEL",
    orderType: "B2C",
    product: {
      sku: "MLH-TRK-60",
      name: "Mlahfa Turkish 3D Jacquard",
      nameAr: "ملحفة تركية 3D جاكار مذهب",
      quantity: 2,
      priceMad: 640,
      fabricDetails: "4.50m × 1.50m • Fibre micro-modal en relief 3D thermo-fixé",
    },
    risk: {
      level: "HIGH_RISK",
      returnRatePct: 33.3,
      successfulOrders: 1,
      returnsCount: 2,
      badgeLabel: "Attention: Risque de Retour Élevé (33%)",
      warningNote: "2 retours consécutifs pour motif 'Absent au rendez-vous'.",
    },
    pastOrders: [
      {
        id: "po-6",
        orderNumber: "CMD-2026-7100",
        date: "05 Jul 2026",
        status: "RETOURNE",
        itemsSummary: "Mlahfa Ghaz Ghlid",
        totalMad: 350,
        carrier: "Speedaf Express",
      },
      {
        id: "po-7",
        orderNumber: "CMD-2026-6540",
        date: "12 Mai 2026",
        status: "RETOURNE",
        itemsSummary: "Caftan Coton Satin",
        totalMad: 490,
        carrier: "Ozon Express",
      },
    ],
    notes: [
      {
        id: "nt-3",
        author: "Agent Sarah B.",
        role: "Confirmation",
        timestamp: "Il y a 25 min",
        text: "Client injoignable au 1er essai. Rappel programmé.",
      },
    ],
    callbackScheduledAt: "Aujourd'hui à 15:30",
  },
  {
    id: "lead-4",
    orderNumber: "#11263492",
    customerName: "Sidi Omar Ould Cheikh",
    phone: "0661998877",
    city: "Laâyoune",
    cityAr: "العيون (شارع السمارة)",
    address: "Avenue Smara, Face Pharmacie Centrale",
    createdAt: "Il y a 35 min",
    status: "A_APPELER",
    orderType: "B2C",
    product: {
      sku: "MLH-STN-85",
      name: "Satin Royal Saharien Impérial",
      nameAr: "ساتان ملكي صحراوي أصيل",
      quantity: 3,
      priceMad: 1450,
      fabricDetails: "4.50m × 1.50m • Soie nacrée réfléchissante bleu nuit",
    },
    risk: {
      level: "TRUSTED",
      returnRatePct: 0,
      successfulOrders: 8,
      returnsCount: 0,
      badgeLabel: "Client VIP Laâyoune (100% Livré)",
    },
    pastOrders: [
      {
        id: "po-8",
        orderNumber: "CMD-2026-9102",
        date: "02 Nov 2026",
        status: "LIVRE",
        itemsSummary: "Lot 3 Mlahfas Ghaz Ghlid",
        totalMad: 1050,
        carrier: "Ozon Express",
      },
    ],
    notes: [
      {
        id: "nt-4",
        author: "Anas Chraibi",
        role: "WMS Sapino",
        timestamp: "Il y a 30 min",
        text: "Client régulier de Laâyoune. Priorité expédition Ozon Express.",
      },
    ],
  },

  // --- B2B WHOLESALE & INSTALLMENTS (التقسيط) LEADS ---
  {
    id: "lead-b2b-1",
    orderNumber: "#B2B-2026-904",
    customerName: "Hadj Brahim Ould Souilam",
    businessName: "Comptoir Saharien de Tissus (Gros)",
    phone: "0661332211",
    city: "Laâyoune",
    cityAr: "العيون (المنطقة الصناعية)",
    address: "Zone Industrielle Port d'El Marsa, Dépôt N° 4",
    createdAt: "Il y a 40 min",
    status: "A_APPELER",
    orderType: "B2B",
    b2bStatus: "VIP Trader",
    product: {
      sku: "MLH-GHZ-50-BULK",
      name: "Ghaz Ghlid Traditionnel Saharien (Lot 50 pcs)",
      nameAr: "غاز غليظ صحراوي أصيل (دفعة 50 ملحفة بالجملة)",
      quantity: 50,
      priceMad: 17500,
      fabricDetails: "4.50m × 1.50m • Coton gaze dense 140g/m² • Tarif gros 350 MAD/pc",
    },
    wholesaleDetails: {
      unitPriceMad: 350,
      paidUpfrontMad: 7500,
      remainingBalanceMad: 10000,
      nextInstallmentDate: "01 Décembre 2026",
      installmentMonthsCount: 3,
      installmentPlan: true,
    },
    financials: {
      businessName: "Comptoir Saharien de Tissus SARL",
      ice: "002819482000034",
      creditLimitMad: 80000,
      currentDebtMad: 22000,
      paymentDelayDays: 0,
      paymentRiskStatus: "ON_TIME",
      paymentHistory: [
        {
          id: "pay-1",
          date: "10 Nov 2026",
          amountMad: 15000,
          method: "VIREMENT_BANCAIRE",
          reference: "VIR-ATTIJARI-8841",
          note: "Acompte commande précédente",
        },
        {
          id: "pay-2",
          date: "24 Oct 2026",
          amountMad: 25000,
          method: "CHEQUE",
          reference: "CHQ-BP-004921",
          note: "Règlement solde Facture F2026-104",
        },
      ],
    },
    risk: {
      level: "TRUSTED",
      returnRatePct: 0,
      successfulOrders: 14,
      returnsCount: 0,
      badgeLabel: "Grossiste VIP • Plafond 80,000 MAD Accordé",
    },
    pastOrders: [
      {
        id: "po-b1",
        orderNumber: "CMD-B2B-841",
        date: "20 Oct 2026",
        status: "LIVRE",
        itemsSummary: "Lot 80 Mlahfas Al-Mehjer",
        totalMad: 44000,
        carrier: "Flotte Interne Mlahfna",
      },
    ],
    notes: [
      {
        id: "nt-b1",
        author: "Directeur Commercial",
        role: "B2B Key Accounts",
        timestamp: "Il y a 35 min",
        text: "Client stratégique Sahara. Expédier les 50 pièces en conteneur sécurisé.",
      },
    ],
  },
  {
    id: "lead-b2b-2",
    orderNumber: "#B2B-2026-905",
    customerName: "Moulay Rachid El Fassi",
    businessName: "Comptoir Textile Fès & Médina",
    phone: "0663445566",
    city: "Fès",
    cityAr: "فاس (حي بنسودة)",
    address: "Zone Industrielle Bensouda, Rue 12 N° 8",
    createdAt: "Il y a 1h",
    status: "A_APPELER",
    orderType: "B2B",
    b2bStatus: "Installment Active",
    product: {
      sku: "MLH-TRK-60-BULK",
      name: "Mlahfa Turkish 3D Jacquard (Lot 100 pcs)",
      nameAr: "ملحفة تركية 3D جاكار (دفعة 100 قطعة بالجملة)",
      quantity: 100,
      priceMad: 32000,
      fabricDetails: "4.50m × 1.50m • Micro-modal 3D jacquard • Tarif gros 320 MAD/pc",
    },
    wholesaleDetails: {
      unitPriceMad: 320,
      paidUpfrontMad: 12000,
      remainingBalanceMad: 20000,
      nextInstallmentDate: "15 Décembre 2026",
      installmentMonthsCount: 4,
      installmentPlan: true,
    },
    financials: {
      businessName: "Textiles Fassi Frères SARL AU",
      ice: "001948291000092",
      creditLimitMad: 50000,
      currentDebtMad: 31000,
      paymentDelayDays: 3,
      paymentRiskStatus: "ON_TIME",
      paymentHistory: [
        {
          id: "pay-3",
          date: "01 Nov 2026",
          amountMad: 10000,
          method: "EFFET",
          reference: "EFF-CIH-2940",
          note: "Échéance Novembre réglée à date",
        },
        {
          id: "pay-4",
          date: "15 Oct 2026",
          amountMad: 12000,
          method: "VIREMENT_BANCAIRE",
          reference: "VIR-CDM-1049",
          note: "Acompte initial lot Turkish",
        },
      ],
    },
    risk: {
      level: "MODERATE",
      returnRatePct: 4.5,
      successfulOrders: 6,
      returnsCount: 0,
      badgeLabel: "Échéancier Actif • Règlements réguliers",
    },
    pastOrders: [
      {
        id: "po-b2",
        orderNumber: "CMD-B2B-789",
        date: "12 Aoû 2026",
        status: "LIVRE",
        itemsSummary: "Lot 60 Selhams Muqam",
        totalMad: 27000,
        carrier: "Voie Ferrée ONCF Express",
      },
    ],
    notes: [
      {
        id: "nt-b2",
        author: "Agent Sarah B.",
        role: "Recouvrement & Vente",
        timestamp: "Il y a 50 min",
        text: "Client en accord sur le paiement en 4 fois. Confirmer date livraison atelier Fès.",
      },
    ],
  },
  {
    id: "lead-b2b-3",
    orderNumber: "#B2B-2026-906",
    customerName: "Si Abdelilah Taoussi",
    businessName: "Boutique Palais du Caftan & Mlahfa",
    phone: "0668778899",
    city: "Casablanca",
    cityAr: "الدار البيضاء (درب عمر)",
    address: "Derb Omar, Rue Souk Dhaheb N° 45",
    createdAt: "Il y a 2h",
    status: "RAPPEL",
    orderType: "B2B",
    b2bStatus: "Credit Due",
    product: {
      sku: "MLH-MHJ-70-BULK",
      name: "Mlahfa Al-Mehjer Satin Crêpe Royal (Lot 40 pcs)",
      nameAr: "ملحفة المهجر ساتان كريب ملكي (دفعة 40 قطعة)",
      quantity: 40,
      priceMad: 22000,
      fabricDetails: "4.50m × 1.50m • Crêpe de soie lourd moucheté or • Tarif gros 550 MAD/pc",
    },
    wholesaleDetails: {
      unitPriceMad: 550,
      paidUpfrontMad: 5000,
      remainingBalanceMad: 17000,
      nextInstallmentDate: "28 Novembre 2026 (En Retard)",
      installmentMonthsCount: 2,
      installmentPlan: true,
    },
    financials: {
      businessName: "Établissements Taoussi & Fils",
      ice: "003189201000078",
      creditLimitMad: 40000,
      currentDebtMad: 36500,
      paymentDelayDays: 12,
      paymentRiskStatus: "DELAYED",
      paymentHistory: [
        {
          id: "pay-5",
          date: "20 Sep 2026",
          amountMad: 8000,
          method: "ESPECES",
          reference: "ESP-REC-901",
          note: "Versement espèces caisse centrale Derb Omar",
        },
      ],
    },
    risk: {
      level: "HIGH_RISK",
      returnRatePct: 18.0,
      successfulOrders: 3,
      returnsCount: 1,
      badgeLabel: "Crédit Échu (+12 jours) • Exiger Régularisation",
      warningNote: "Plafond presque atteint (36,500 / 40,000 MAD). Retard sur la traite précédente.",
    },
    pastOrders: [
      {
        id: "po-b3",
        orderNumber: "CMD-B2B-610",
        date: "14 Mai 2026",
        status: "LIVRE",
        itemsSummary: "Lot 30 Mlahfas Al-Mehjer",
        totalMad: 16500,
        carrier: "Livraison Locale Casa",
      },
    ],
    notes: [
      {
        id: "nt-b3",
        author: "Agent Sarah B.",
        role: "Confirmation",
        timestamp: "Il y a 1h",
        text: "Demander versement partiel de 5,000 MAD avant déblocage de ce nouveau lot.",
      },
    ],
    callbackScheduledAt: "Demain à 10:00",
  },
];

// ============================================================================
// PAYMENT MODAL (Framer Motion)
// ============================================================================

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: CrmLead | null;
  onSuccess: (payment: B2bPaymentRecord, newRemaining: number) => void;
}

function RecordPaymentModal({ isOpen, onClose, lead, onSuccess }: RecordPaymentModalProps) {
  const [amount, setAmount] = useState<number | string>(
    lead?.wholesaleDetails?.remainingBalanceMad ?? 5000
  );
  const [method, setMethod] = useState<"VIREMENT_BANCAIRE" | "CHEQUE" | "ESPECES" | "EFFET">(
    "VIREMENT_BANCAIRE"
  );
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !lead) return null;

  const remaining = lead.wholesaleDetails?.remainingBalanceMad ?? 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg("Veuillez saisir un montant valide supérieur à 0 MAD.");
      return;
    }

    setLoading(true);

    try {
      const res = await recordB2bPayment({
        leadId: lead.id,
        orderNumber: lead.orderNumber,
        amountMad: numericAmount,
        method,
        reference: reference.trim() || undefined,
        note: note.trim() || undefined,
      });

      if (res.success && res.data) {
        const newRemaining = Math.max(0, remaining - numericAmount);
        onSuccess(
          {
            id: res.data.paymentId,
            date: res.data.date,
            amountMad: res.data.amountMad,
            method: res.data.method,
            reference: res.data.reference,
            note: note.trim() || "Règlement B2B enregistré",
          },
          newRemaining
        );
        onClose();
      } else {
        setErrorMsg(res.error || "Impossible d'enregistrer le paiement.");
      }
    } catch {
      setErrorMsg("Erreur réseau lors de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#0B0F19]/80 backdrop-blur-md"
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#384358] bg-[#1E2538]/95 p-6 shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#384358]/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Enregistrer un Paiement B2B</h3>
              <p className="text-xs text-slate-400">
                {lead.businessName || lead.customerName} • {lead.orderNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl p-2 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error notice */}
        {errorMsg && (
          <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Outstanding Balance Banner */}
          <div className="flex items-center justify-between rounded-2xl border border-[#384358] bg-[#242F49]/40 p-3.5">
            <div>
              <div className="text-[11px] text-slate-400">Solde restant à recouvrer</div>
              <div className="text-xl font-black text-rose-400 font-mono tabular-nums">
                {remaining.toLocaleString("fr-FR")} MAD
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAmount(remaining)}
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
            >
              Solder la totalité
            </button>
          </div>

          {/* Amount input & presets */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Montant du Versement (MAD)
            </label>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-2xl border border-[#384358] bg-[#1B1E2F] px-4 py-2.5 text-base font-mono font-bold text-white focus:border-[#EF4444] focus:outline-none"
            />
            {/* Quick Presets */}
            <div className="mt-2 flex flex-wrap gap-2">
              {[2500, 5000, 10000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className="rounded-xl border border-[#384358] bg-[#242F49]/60 px-2.5 py-1 text-[11px] font-mono text-slate-300 hover:border-slate-500 hover:text-white"
                >
                  +{preset.toLocaleString("fr-FR")} MAD
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Mode de Règlement (Journal CGNC)
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { id: "VIREMENT_BANCAIRE", label: "Virement (5141)" },
                { id: "CHEQUE", label: "Chèque" },
                { id: "ESPECES", label: "Espèces (5161)" },
                { id: "EFFET", label: "Effet / LCR" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    setMethod(m.id as "VIREMENT_BANCAIRE" | "CHEQUE" | "ESPECES" | "EFFET")
                  }
                  className={`rounded-2xl border p-2 text-center text-xs font-medium transition-all ${
                    method === m.id
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300 font-semibold"
                      : "border-[#384358] bg-[#242F49]/30 text-slate-400 hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Reference Document */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Référence Pièce / N° Chèque / Reçu
            </label>
            <input
              type="text"
              placeholder="ex. VIR-ATTIJARI-9821 ou CHQ-0029148"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full rounded-2xl border border-[#384358] bg-[#1B1E2F] px-3.5 py-2 text-xs font-mono text-white placeholder-slate-600 focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Note Comptable (Optionnel)
            </label>
            <input
              type="text"
              placeholder="ex. Acompte sur commande de 50 pièces Mlahfa"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-2xl border border-[#384358] bg-[#1B1E2F] px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-2xl border border-[#384358] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-[#1B1E2F] shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              <span>Valider le Règlement</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ============================================================================
// MAIN CYBERPUNK CALL CENTER PAGE
// ============================================================================

export default function CyberpunkCallCenterPage() {
  const [leads, setLeads] = useState<CrmLead[]>(INITIAL_LEADS);
  const [activeLeadId, setActiveLeadId] = useState<string>("lead-1");
  const [isAutoDialNext, setIsAutoDialNext] = useState<boolean>(true);

  // Tab State: 4 Tabs
  const [activeTab, setActiveTab] = useState<
    "ALL_B2C" | "CALLBACKS" | "HIGH_RISK" | "B2B_INSTALLMENTS"
  >("ALL_B2C");

  // Active call state & timer
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [callDurationSeconds, setCallDurationSeconds] = useState<number>(0);

  // Modals
  const [isCallbackModalOpen, setIsCallbackModalOpen] = useState<boolean>(false);
  const [callbackTimeInput, setCallbackTimeInput] = useState<string>("Dans 30 minutes");
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);

  // AI Copilot state
  const [aiAnalysis, setAiAnalysis] = useState<AICopilotAnalysis | null>(null);

  // Note addition state
  const [newNoteText, setNewNoteText] = useState<string>("");

  // Confirmation banner / status feedback
  const [actionNotice, setActionNotice] = useState<{
    type: "SUCCESS" | "INFO" | "WARNING";
    text: string;
  } | null>(null);

  const [, startTransition] = useTransition();

  // Lead queue statistics
  const queueStats = useMemo(() => {
    const toCall = leads.filter((l) => l.status === "A_APPELER").length;
    const callbacks = leads.filter((l) => l.status === "RAPPEL").length;
    const confirmed = leads.filter((l) => l.status === "CONFIRME").length;
    const b2bTotal = leads.filter((l) => l.orderType === "B2B").length;
    const totalProcessed = leads.length;
    const confirmationRatePct =
      totalProcessed > 0 ? Math.round((confirmed / totalProcessed) * 100) : 84;

    return { toCall, callbacks, confirmed, b2bTotal, confirmationRatePct };
  }, [leads]);

  // Tab Filtered Leads
  const filteredLeads = useMemo(() => {
    switch (activeTab) {
      case "B2B_INSTALLMENTS":
        return leads.filter((l) => l.orderType === "B2B");
      case "CALLBACKS":
        return leads.filter((l) => l.status === "RAPPEL");
      case "HIGH_RISK":
        return leads.filter((l) => l.risk.level === "HIGH_RISK");
      case "ALL_B2C":
      default:
        return leads.filter((l) => l.orderType !== "B2B");
    }
  }, [leads, activeTab]);

  // Active Lead Object: gracefully falls back to first lead of current tab
  const activeLead = useMemo(() => {
    const found = filteredLeads.find((l) => l.id === activeLeadId);
    return found || filteredLeads[0] || null;
  }, [filteredLeads, activeLeadId]);

  // Timer interval for active call
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDurationSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCallActive]);

  // Run AI Copilot when active lead changes (for B2C leads)
  useEffect(() => {
    let isCancelled = false;
    if (activeLead && activeLead.orderType !== "B2B") {
      simulateAIAnalysis(activeLead.id).then((res) => {
        if (!isCancelled && res.success && res.data) {
          setAiAnalysis(res.data);
        }
      });
    }
    return () => {
      isCancelled = true;
    };
  }, [activeLead]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleToggleCall = () => {
    if (isCallActive) {
      setIsCallActive(false);
      setCallDurationSeconds(0);
    } else {
      setCallDurationSeconds(0);
      setIsCallActive(true);
    }
  };

  const moveToNextLead = () => {
    const currentIndex = filteredLeads.findIndex((l) => l.id === activeLeadId);
    if (currentIndex !== -1 && currentIndex < filteredLeads.length - 1) {
      setActiveLeadId(filteredLeads[currentIndex + 1].id);
    } else if (filteredLeads.length > 0) {
      setActiveLeadId(filteredLeads[0].id);
    }
  };

  // Outcome: Confirm B2C Order
  const handleConfirmLead = () => {
    if (!activeLead) return;
    setIsCallActive(false);

    startTransition(async () => {
      const res = await confirmOrderAndNext(activeLead.id);
      if (res.success) {
        setLeads((prev) =>
          prev.map((l) => (l.id === activeLead.id ? { ...l, status: "CONFIRME" } : l))
        );
        setActionNotice({
          type: "SUCCESS",
          text: `Commande ${activeLead.orderNumber} confirmée avec succès !`,
        });
        setTimeout(() => setActionNotice(null), 3500);

        if (isAutoDialNext) {
          moveToNextLead();
        }
      }
    });
  };

  // Outcome: Confirm B2B Order to WMS
  const handleConfirmB2bOrder = () => {
    if (!activeLead) return;
    setIsCallActive(false);

    startTransition(async () => {
      const res = await confirmOrderAndNext(activeLead.id);
      if (res.success) {
        setLeads((prev) =>
          prev.map((l) => (l.id === activeLead.id ? { ...l, status: "CONFIRME" } : l))
        );
        setActionNotice({
          type: "SUCCESS",
          text: `Commande Gros ${activeLead.orderNumber} transmise au WMS Sapino pour préparation palette !`,
        });
        setTimeout(() => setActionNotice(null), 4000);

        if (isAutoDialNext) {
          moveToNextLead();
        }
      }
    });
  };

  // Generic Outcome handler
  const handleLeadOutcome = (outcome: LeadOutcomeType) => {
    if (!activeLead) return;
    setIsCallActive(false);

    if (outcome === "RAPPEL") {
      setIsCallbackModalOpen(true);
      return;
    }

    startTransition(async () => {
      await updateLeadOutcome({
        leadId: activeLead.id,
        outcome,
        notes: `Outcome set by dialer agent Sarah B.`,
      });

      setLeads((prev) =>
        prev.map((l) =>
          l.id === activeLead.id
            ? {
                ...l,
                status:
                  outcome === "CONFIRME"
                    ? "CONFIRME"
                    : outcome === "PAS_DE_REPONSE"
                    ? "PAS_DE_REPONSE"
                    : "ANNULE",
              }
            : l
        )
      );

      setActionNotice({
        type: outcome === "CONFIRME" ? "SUCCESS" : "WARNING",
        text: `Statut ${outcome} appliqué au prospect ${activeLead.customerName}.`,
      });
      setTimeout(() => setActionNotice(null), 3000);

      if (isAutoDialNext) {
        moveToNextLead();
      }
    });
  };

  // Save Callback
  const handleSaveCallback = () => {
    if (!activeLead) return;
    startTransition(async () => {
      await updateLeadOutcome({
        leadId: activeLead.id,
        outcome: "RAPPEL",
        callbackTime: callbackTimeInput,
      });

      setLeads((prev) =>
        prev.map((l) =>
          l.id === activeLead.id
            ? { ...l, status: "RAPPEL", callbackScheduledAt: callbackTimeInput }
            : l
        )
      );

      setIsCallbackModalOpen(false);
      setActionNotice({
        type: "INFO",
        text: `Rappel programmé (${callbackTimeInput}) pour ${activeLead.customerName}.`,
      });
      setTimeout(() => setActionNotice(null), 3500);

      if (isAutoDialNext) {
        moveToNextLead();
      }
    });
  };

  // Handle Payment Success from Modal
  const handlePaymentSuccess = (payment: B2bPaymentRecord, newRemaining: number) => {
    if (!activeLead) return;

    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== activeLead.id) return l;

        const currentWholesale = l.wholesaleDetails;
        const currentFinancials = l.financials;

        return {
          ...l,
          wholesaleDetails: currentWholesale
            ? {
                ...currentWholesale,
                paidUpfrontMad: currentWholesale.paidUpfrontMad + payment.amountMad,
                remainingBalanceMad: newRemaining,
              }
            : undefined,
          financials: currentFinancials
            ? {
                ...currentFinancials,
                currentDebtMad: Math.max(0, currentFinancials.currentDebtMad - payment.amountMad),
                paymentHistory: [payment, ...currentFinancials.paymentHistory],
              }
            : undefined,
        };
      })
    );

    setActionNotice({
      type: "SUCCESS",
      text: `Règlement de ${payment.amountMad.toLocaleString("fr-FR")} MAD validé et imputé au compte client !`,
    });
    setTimeout(() => setActionNotice(null), 4000);
  };

  // Add Internal Note
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !activeLead) return;

    const newNote = {
      id: `nt-${Date.now()}`,
      author: "Agent Sarah B.",
      role: "Confirmation",
      timestamp: "À l'instant",
      text: newNoteText.trim(),
    };

    setLeads((prev) =>
      prev.map((l) =>
        l.id === activeLead.id ? { ...l, notes: [newNote, ...l.notes] } : l
      )
    );

    setNewNoteText("");
  };

  // Direct WhatsApp Link Generator
  const waLink = activeLead
    ? activeLead.orderType === "B2B"
      ? `https://wa.me/212${activeLead.phone.replace(/^0/, "")}?text=${encodeURIComponent(
          `السلام عليكم سيدي ${activeLead.customerName} (${activeLead.businessName}). معكم إدارة المبيعات بالجملة من شركة ملحفنة بخصوص طلبيتكم رقم ${activeLead.orderNumber} الخاصة بـ ${activeLead.product.quantity} قطعة. واش دفعة التسليم لمدينة ${activeLead.city} جاهزة للإرسال مع الشاحنة؟`
        )}`
      : `https://wa.me/212${activeLead.phone.replace(/^0/, "")}?text=${encodeURIComponent(
          `السلام عليكم ورحمة الله، لالة ${activeLead.customerName}. معكم فريق التأكيد من شركة ملحفنة بخصوص طلبيتكم رقم ${activeLead.orderNumber} (${activeLead.product.name}). واش العنوان ديالكم بـ ${activeLead.city} مضبوط باش نخرجو الكولية مع الموزع اليوم؟`
        )}`
    : "#";

  return (
    <div className="min-h-screen bg-[#1B1E2F] text-slate-100 p-4 lg:p-6 space-y-4 font-sans select-none">
      {/* ===================================================================== */}
      {/* TOP NOTIFICATION TOAST */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {actionNotice && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-3.5 rounded-2xl border text-xs font-mono flex items-center justify-between gap-3 shadow-2xl ${
              actionNotice.type === "SUCCESS"
                ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                : actionNotice.type === "WARNING"
                ? "bg-rose-500/20 border-rose-500/50 text-rose-300"
                : "bg-[#EF4444]/20 border-[#EF4444]/50 text-[#EF4444]"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{actionNotice.text}</span>
            </div>
            <button
              onClick={() => setActionNotice(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* TOP NAVIGATION TABS (4 TABS)                                          */}
      {/* ===================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#384358] bg-[#242F49]/60 p-2.5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTab("ALL_B2C")}
            className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-medium transition-all ${
              activeTab === "ALL_B2C"
                ? "bg-[#EF4444] text-[#1B1E2F] font-bold shadow-lg shadow-[#EF4444]/20"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Tous les Appels (B2C)</span>
            <span className="rounded-full bg-black/20 px-1.5 py-0.2 text-[10px] font-mono">
              {leads.filter((l) => l.orderType !== "B2B").length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("CALLBACKS")}
            className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-medium transition-all ${
              activeTab === "CALLBACKS"
                ? "bg-[#EF4444] text-[#1B1E2F] font-bold shadow-lg shadow-[#EF4444]/20"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>À Rappeler</span>
            <span className="rounded-full bg-[#EF4444]/20 text-[#EF4444] px-1.5 py-0.2 text-[10px] font-mono">
              {queueStats.callbacks}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("HIGH_RISK")}
            className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-medium transition-all ${
              activeTab === "HIGH_RISK"
                ? "bg-[#EF4444] text-[#1B1E2F] font-bold shadow-lg shadow-[#EF4444]/20"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Risque Élevé & Litiges</span>
            <span className="rounded-full bg-rose-500/20 text-rose-300 px-1.5 py-0.2 text-[10px] font-mono">
              {leads.filter((l) => l.risk.level === "HIGH_RISK").length}
            </span>
          </button>

          {/* TAB 4: B2B & التقسيط */}
          <button
            onClick={() => setActiveTab("B2B_INSTALLMENTS")}
            className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-medium transition-all border ${
              activeTab === "B2B_INSTALLMENTS"
                ? "border-emerald-400/80 bg-gradient-to-r from-emerald-500 to-teal-600 text-[#1B1E2F] font-bold shadow-lg shadow-emerald-500/20"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Tab 4: B2B & التقسيط (نصف الجملة)</span>
            <span className="rounded-full bg-black/30 px-1.5 py-0.2 text-[10px] font-mono text-emerald-100">
              {queueStats.b2bTotal} Grossistes
            </span>
          </button>
        </div>

        {/* Global Auto-Dial Switch */}
        <div className="flex items-center gap-2.5 px-3">
          <span className="text-[11px] font-mono text-slate-400">Auto-Dial Suivant:</span>
          <button
            type="button"
            onClick={() => setIsAutoDialNext(!isAutoDialNext)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
              isAutoDialNext ? "bg-emerald-500" : "bg-slate-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                isAutoDialNext ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* THREE-PANEL CYBERPUNK LAYOUT (25% | 45% | 30%)                        */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ================================================================= */}
        {/* PANEL 1: THE QUEUE (Left - 25% width / 3 cols)                    */}
        {/* ================================================================= */}
        <div className="lg:col-span-3 bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-5 shadow-2xl space-y-4">
          {/* Top Queue KPIs */}
          <div className="grid grid-cols-3 gap-2 pb-4 border-b border-slate-700/60 text-center">
            <div className="p-2 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400">À Appeler</div>
              <div className="text-lg font-black text-white font-mono mt-0.5">
                {queueStats.toCall}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400">Rappels</div>
              <div className="text-lg font-black text-[#EF4444] font-mono mt-0.5">
                {queueStats.callbacks}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400">Taux Conf.</div>
              <div className="text-lg font-black text-emerald-400 font-mono mt-0.5">
                {queueStats.confirmationRatePct}%
              </div>
            </div>
          </div>

          {/* Queue Header */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="font-semibold text-white">
              {activeTab === "B2B_INSTALLMENTS" ? "Comptoirs Gros B2B" : "File d'attente"}
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {filteredLeads.length} prospects
            </span>
          </div>

          {/* Leads List with Framer Motion */}
          <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            <AnimatePresence mode="popLayout">
              {filteredLeads.map((lead) => {
                const isSelected = lead.id === activeLead?.id;
                const isB2b = lead.orderType === "B2B";

                return (
                  <motion.div
                    key={lead.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setActiveLeadId(lead.id)}
                    className={`p-3.5 rounded-2xl cursor-pointer border transition-all duration-200 relative overflow-hidden ${
                      isSelected
                        ? isB2b
                          ? "bg-emerald-950/40 border-emerald-400/80 shadow-lg shadow-emerald-500/10"
                          : "bg-slate-800/90 border-[#EF4444] shadow-lg shadow-[#EF4444]/10"
                        : "bg-slate-900/60 border-slate-700/60 hover:bg-slate-800/60 hover:border-slate-600"
                    }`}
                  >
                    {/* B2B specific Card Layout */}
                    {isB2b ? (
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-emerald-300 font-semibold text-xs truncate">
                              <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              <span className="truncate">{lead.businessName}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">
                              {lead.customerName} • {lead.city}
                            </div>
                          </div>

                          {/* B2B Status Badge */}
                          <span
                            className={`shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                              lead.b2bStatus === "VIP Trader"
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                : lead.b2bStatus === "Credit Due"
                                ? "bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/40"
                                : "bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/40"
                            }`}
                          >
                            {lead.b2bStatus}
                          </span>
                        </div>

                        {/* Order Total & Quantity */}
                        <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-xs font-mono">
                          <span className="text-[11px] text-slate-400">
                            Lot: <strong className="text-white">{lead.product.quantity} pcs</strong>
                          </span>
                          <span className="text-emerald-400 font-black tabular-nums">
                            {lead.product.priceMad.toLocaleString("fr-FR")} MAD
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* Standard B2C Lead Card */
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-mono text-slate-400">{lead.orderNumber}</span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {lead.createdAt}
                          </span>
                        </div>
                        <div className="font-semibold text-sm text-white truncate">
                          {lead.customerName}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center justify-between mt-1">
                          <span className="truncate">{lead.city}</span>
                          <span className="font-mono font-bold text-[#EF4444] tabular-nums">
                            {lead.product.priceMad} MAD
                          </span>
                        </div>

                        {/* Priority / Risk pill */}
                        <div className="mt-2.5 flex items-center justify-between">
                          <span
                            className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-md border ${
                              lead.risk.level === "TRUSTED"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                : lead.risk.level === "MODERATE"
                                ? "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30"
                                : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                            }`}
                          >
                            {lead.risk.level}
                          </span>

                          <span className="text-[10px] font-mono text-slate-500">
                            {lead.status === "A_APPELER"
                              ? "À contacter"
                              : lead.status === "RAPPEL"
                              ? "Rappel programmé"
                              : "Confirmé"}
                          </span>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* ================================================================= */}
        {/* PANEL 2: ACTIVE LEAD & DIALER (Center - 45% width / 5 cols)       */}
        {/* ================================================================= */}
        <div className="lg:col-span-5 bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 shadow-2xl space-y-5">
          {activeLead ? (
            <>
              {/* Header: Customer Profile */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-700/60 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">
                      {activeLead.orderNumber}
                    </span>

                    {activeLead.orderType === "B2B" && (
                      <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        GROSSISTE B2B
                      </span>
                    )}

                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        activeLead.risk.level === "TRUSTED"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                          : activeLead.risk.level === "MODERATE"
                          ? "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30"
                          : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                      }`}
                    >
                      {activeLead.risk.badgeLabel}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-white tracking-wide">
                    {activeLead.businessName
                      ? `${activeLead.businessName} (${activeLead.customerName})`
                      : activeLead.customerName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 font-mono">
                    <span className="flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-[#EF4444]" />
                      {activeLead.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#EF4444]" />
                      {activeLead.city} ({activeLead.cityAr})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 pt-0.5">
                    {activeLead.address}
                  </div>
                </div>

                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 shadow-lg shadow-emerald-500/10 transition-all hover:bg-emerald-500/20 active:scale-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* ============================================================= */}
              {/* IF B2B CLIENT: B2B ORDER DETAILS & PAYMENT BREAKDOWN          */}
              {/* ============================================================= */}
              {activeLead.orderType === "B2B" && activeLead.wholesaleDetails ? (
                <div className="space-y-4">
                  {/* Order Details Card */}
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                        <Package className="h-4 w-4" />
                        <span>Détails Commande Wholesale</span>
                      </div>
                      <span className="font-mono text-xs text-slate-400">
                        SKU: {activeLead.product.sku}
                      </span>
                    </div>

                    <div className="text-sm font-semibold text-white">
                      {activeLead.product.name}
                    </div>
                    <div className="text-xs text-slate-300">
                      {activeLead.product.fabricDetails}
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-700/60 font-mono">
                      <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Quantité de Gros</div>
                        <div className="text-base font-black text-white mt-0.5">
                          {activeLead.product.quantity} pcs
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Tarif Gros / Unité</div>
                        <div className="text-base font-black text-[#EF4444] mt-0.5">
                          {activeLead.wholesaleDetails.unitPriceMad} MAD
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                        <div className="text-[10px] text-slate-400">Montant Total HT</div>
                        <div className="text-lg font-black text-emerald-400 tabular-nums mt-0.5">
                          {activeLead.product.priceMad.toLocaleString("fr-FR")} MAD
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Breakdown (التقسيط & Décomposition) */}
                  <div className="rounded-2xl border border-[#384358] bg-slate-900/70 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">
                        Décomposition des Règlements & Échéances (التقسيط)
                      </span>
                      <span className="text-[10px] font-mono text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/30 px-2 py-0.5 rounded-full">
                        Plan {activeLead.wholesaleDetails.installmentMonthsCount} Mois
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                        <div className="text-[10px] text-emerald-400">Payé d&apos;avance (Acompte)</div>
                        <div className="text-base font-bold text-emerald-300 mt-1 tabular-nums">
                          {activeLead.wholesaleDetails.paidUpfrontMad.toLocaleString("fr-FR")} MAD
                        </div>
                      </div>

                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                        <div className="text-[10px] text-rose-400">Reste à payer</div>
                        <div className="text-base font-bold text-rose-300 mt-1 tabular-nums">
                          {activeLead.wholesaleDetails.remainingBalanceMad.toLocaleString("fr-FR")} MAD
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-3">
                        <div className="text-[10px] text-[#EF4444]">Prochaine Échéance</div>
                        <div className="text-xs font-bold text-[#EF4444] mt-1.5 truncate">
                          {activeLead.wholesaleDetails.nextInstallmentDate}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>Progression du règlement</span>
                        <span>
                          {Math.round(
                            (activeLead.wholesaleDetails.paidUpfrontMad /
                              activeLead.product.priceMad) *
                              100
                          )}
                          % réglé
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          style={{
                            width: `${Math.min(
                              100,
                              (activeLead.wholesaleDetails.paidUpfrontMad /
                                activeLead.product.priceMad) *
                                100
                            )}%`,
                          }}
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* B2B Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={handleConfirmB2bOrder}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-500 hover:to-emerald-400 active:scale-95 transition-all"
                    >
                      <Check className="h-4 w-4" />
                      <span>Confirmer Commande B2B</span>
                    </button>

                    <button
                      onClick={() => setIsPaymentModalOpen(true)}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/80 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-300 shadow-md hover:bg-emerald-500/25 active:scale-95 transition-all"
                    >
                      <DollarSign className="h-4 w-4" />
                      <span>Enregistrer un Paiement</span>
                    </button>

                    <button
                      onClick={handleToggleCall}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-[#EF4444]/50 bg-[#EF4444]/10 px-4 py-2.5 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/20"
                    >
                      <PhoneCall className="h-4 w-4" />
                      <span>{isCallActive ? "Raccrocher" : "Rappel / Appel Gros"}</span>
                    </button>

                    <button
                      onClick={() => {
                        setActionNotice({
                          type: "INFO",
                          text: `Facture B2B proforma ${activeLead.orderNumber}.pdf générée et envoyée par email !`,
                        });
                        setTimeout(() => setActionNotice(null), 3500);
                      }}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      <Download className="h-4 w-4" />
                      <span>Télécharger Facture B2B</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* =========================================================== */
                /* IF STANDARD B2C CLIENT: PRODUCT CARD & CALL DIALER          */
                /* =========================================================== */
                <div className="space-y-4">
                  {/* Product Card */}
                  <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-700/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
                        <Package className="h-6 w-6 text-[#EF4444]" />
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-white">
                          {activeLead.product.name}
                        </div>
                        <div className="text-xs text-slate-400 font-mono">
                          SKU: {activeLead.product.sku}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {activeLead.product.fabricDetails}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-mono text-slate-400">Montant COD</div>
                      <div className="text-xl font-black text-[#EF4444] font-mono tabular-nums">
                        {activeLead.product.priceMad} <span className="text-xs font-normal">MAD</span>
                      </div>
                      <div className="text-[10px] text-emerald-400 font-mono">
                        Qté: {activeLead.product.quantity} pc
                      </div>
                    </div>
                  </div>

                  {/* Pulsing Call Button with Live Stopwatch */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <motion.div
                        animate={{
                          scale: isCallActive ? [1, 1.15, 1] : 1,
                        }}
                        transition={{
                          repeat: isCallActive ? Infinity : 0,
                          duration: 1.2,
                        }}
                        className={`h-12 w-12 rounded-2xl flex items-center justify-center ${
                          isCallActive
                            ? "bg-rose-500 text-white shadow-lg shadow-rose-500/40"
                            : "bg-[#EF4444] text-[#1B1E2F] shadow-lg shadow-[#EF4444]/20"
                        }`}
                      >
                        {isCallActive ? <PhoneOff className="h-6 w-6" /> : <PhoneCall className="h-6 w-6" />}
                      </motion.div>

                      <div>
                        <div className="text-xs font-mono text-slate-400">
                          {isCallActive ? "Appel En Cours..." : "Prêt à composer"}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              isCallActive ? "bg-rose-500 animate-ping" : "bg-slate-600"
                            }`}
                          />
                          <span
                            className={`font-bold tabular-nums text-sm font-mono ${
                              isCallActive ? "text-emerald-400" : "text-slate-500"
                            }`}
                          >
                            {formatTimer(callDurationSeconds)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${activeLead.phone}`}
                        onClick={handleToggleCall}
                        className={`px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg ${
                          isCallActive
                            ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30"
                            : "bg-[#EF4444] hover:bg-[#ff9773] text-[#1B1E2F] shadow-[#EF4444]/20"
                        }`}
                      >
                        <Phone className="h-4 w-4" />
                        <span>{isCallActive ? "Raccrocher" : "Appeler Maintenant"}</span>
                      </a>
                    </div>
                  </div>

                  {/* Outcome Decision Grid */}
                  <div className="space-y-2 pt-1">
                    <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
                      <span>Décision d&apos;Appel</span>
                      <span className="text-[10px] text-slate-500">
                        {isAutoDialNext ? "Passera au suivant après clic" : "Maintien sur la fiche"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <button
                        onClick={handleConfirmLead}
                        className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-emerald-500/25 active:scale-95 transition-all shadow-md shadow-emerald-500/10"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        <span>Confirmé</span>
                      </button>

                      <button
                        onClick={() => handleLeadOutcome("PAS_DE_REPONSE")}
                        className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-slate-700 active:scale-95 transition-all"
                      >
                        <Clock className="h-4 w-4 text-slate-400" />
                        <span>Pas de réponse</span>
                      </button>

                      <button
                        onClick={() => handleLeadOutcome("RAPPEL")}
                        className="p-3 rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-[#EF4444]/25 active:scale-95 transition-all"
                      >
                        <Calendar className="h-4 w-4 text-[#EF4444]" />
                        <span>Rappel</span>
                      </button>

                      <button
                        onClick={() => handleLeadOutcome("ANNULE")}
                        className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-rose-500/25 active:scale-95 transition-all"
                      >
                        <X className="h-4 w-4 text-rose-400" />
                        <span>Annulé</span>
                      </button>

                      <button
                        onClick={() => handleLeadOutcome("ANNULE")}
                        className="p-3 rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-[#EF4444]/25 active:scale-95 transition-all col-span-2 sm:col-span-2"
                      >
                        <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
                        <span>Numéro incorrect / Injoignable</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="p-8 text-center text-slate-400">Aucun prospect sélectionné</div>
          )}
        </div>

        {/* ================================================================= */}
        {/* PANEL 3: CUSTOMER 360 & FINANCIAL STATUS (Right - 30% / 4 cols)   */}
        {/* ================================================================= */}
        <div className="lg:col-span-4 bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-5 shadow-2xl space-y-4">
          {activeLead && activeLead.orderType === "B2B" && activeLead.financials ? (
            /* =============================================================== */
            /* B2B FINANCIAL STATUS & CREDIT 360 VIEW                          */
            /* =============================================================== */
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <Wallet className="h-4 w-4" />
                  <span>Situation Financière Grossiste</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  ICE: {activeLead.financials.ice}
                </span>
              </div>

              {/* Credit Limit & Debt Metrics */}
              <div className="grid grid-cols-2 gap-2.5 font-mono">
                <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-3">
                  <div className="text-[10px] text-slate-400">Plafond de Crédit</div>
                  <div className="text-base font-bold text-white mt-1 tabular-nums">
                    {activeLead.financials.creditLimitMad.toLocaleString("fr-FR")} MAD
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-3">
                  <div className="text-[10px] text-slate-400">Dette En Cours</div>
                  <div className="text-base font-bold text-[#EF4444] mt-1 tabular-nums">
                    {activeLead.financials.currentDebtMad.toLocaleString("fr-FR")} MAD
                  </div>
                </div>
              </div>

              {/* Credit Utilization Gauge */}
              <div className="rounded-2xl border border-slate-700/60 bg-slate-900/50 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Utilisation du Crédit</span>
                  <span
                    className={
                      activeLead.financials.currentDebtMad /
                        activeLead.financials.creditLimitMad >
                      0.75
                        ? "text-rose-400 font-bold"
                        : "text-emerald-400 font-bold"
                    }
                  >
                    {Math.round(
                      (activeLead.financials.currentDebtMad /
                        activeLead.financials.creditLimitMad) *
                        100
                    )}
                    %
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        (activeLead.financials.currentDebtMad /
                          activeLead.financials.creditLimitMad) *
                          100
                      )}%`,
                    }}
                    className={`h-full transition-all duration-500 ${
                      activeLead.financials.currentDebtMad /
                        activeLead.financials.creditLimitMad >
                      0.75
                        ? "bg-rose-500"
                        : "bg-emerald-500"
                    }`}
                  />
                </div>
              </div>

              {/* Risk Score Based on Payment Delays */}
              <div
                className={`flex items-center justify-between rounded-2xl border p-3 text-xs ${
                  activeLead.financials.paymentRiskStatus === "ON_TIME"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  {activeLead.financials.paymentRiskStatus === "ON_TIME" ? (
                    <BadgeCheck className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-rose-400" />
                  )}
                  <span className="font-semibold">
                    {activeLead.financials.paymentDelayDays === 0
                      ? "Payeur à temps (0 jour de retard)"
                      : `Retard de paiement (+${activeLead.financials.paymentDelayDays} jours)`}
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase">
                  {activeLead.financials.paymentRiskStatus}
                </span>
              </div>

              {/* Payment History (Historique des Règlements) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <History className="h-3.5 w-3.5 text-[#EF4444]" />
                    <span>Historique des Règlements</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {activeLead.financials.paymentHistory.length} entrées
                  </span>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {activeLead.financials.paymentHistory.map((pay) => (
                    <div
                      key={pay.id}
                      className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-2.5 text-xs font-mono space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-400">
                          +{pay.amountMad.toLocaleString("fr-FR")} MAD
                        </span>
                        <span className="text-[10px] text-slate-500">{pay.date}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{pay.method.replace("_", " ")}</span>
                        <span className="text-slate-500">{pay.reference}</span>
                      </div>
                      {pay.note && (
                        <div className="text-[10px] text-slate-500 italic pt-0.5">
                          {pay.note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Wholesale Notes Timeline */}
              <div className="space-y-2 pt-1 border-t border-slate-700/60">
                <div className="text-xs font-semibold text-slate-300">
                  Accords & Notes Commerciales
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {activeLead.notes.map((note) => (
                    <div
                      key={note.id}
                      className="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className="font-semibold text-slate-300">{note.author}</span>
                        <span>{note.timestamp}</span>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">{note.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Ajouter une note de négociation..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    className="flex-1 bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#EF4444]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-semibold hover:bg-emerald-500/30"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>
          ) : activeLead ? (
            /* =============================================================== */
            /* B2C STANDARD CUSTOMER 360 & AI COPILOT VIEW                     */
            /* =============================================================== */
            <div className="space-y-4">
              {/* Customer Past Orders History */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 border-b border-slate-700/60 pb-2">
                  <div className="flex items-center gap-1.5">
                    <History className="h-4 w-4 text-[#EF4444]" />
                    <span>Historique Client 360 (3 Derniers Colis)</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {activeLead.pastOrders.length} commandes
                  </span>
                </div>

                <div className="space-y-2">
                  {activeLead.pastOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-3 rounded-2xl bg-slate-900/60 border border-slate-700/60 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white">{order.itemsSummary}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {order.orderNumber} • {order.date}
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${
                            order.status === "LIVRE"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                          }`}
                        >
                          {order.status === "LIVRE" ? "Livré" : "Retourné"}
                        </span>
                        <div className="text-[10px] font-mono text-slate-400 mt-1">
                          {order.totalMad} MAD
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Sales Copilot ("The WOW Factor") */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#242F49] to-slate-900 border border-[#EF4444]/40 shadow-xl relative overflow-hidden space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="h-4 w-4 text-[#EF4444] animate-pulse" />
                    <span className="text-xs font-bold text-white tracking-wide">
                      AI Sales Copilot
                    </span>
                  </div>
                  {aiAnalysis && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40">
                      Score: {aiAnalysis.confidenceScorePct}%
                    </span>
                  )}
                </div>

                {aiAnalysis ? (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#EF4444]">
                      {aiAnalysis.recommendationTitle}
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {aiAnalysis.offerText}
                    </p>

                    {/* Darija Pitch Box */}
                    <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-right dir-rtl space-y-1">
                      <div className="text-[10px] font-mono text-slate-400">
                        اقتراح الحديث بالدارجة المغربية:
                      </div>
                      <div className="text-xs text-[#EF4444] font-sans leading-relaxed">
                        &quot;{aiAnalysis.pitchDarija}&quot;
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400">Analyse en cours...</div>
                )}
              </div>

              {/* Internal Agent Notes Timeline */}
              <div className="space-y-2 pt-1 border-t border-slate-700/60">
                <div className="text-xs font-semibold text-slate-300">Notes Internes & Historique</div>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {activeLead.notes.map((note) => (
                    <div
                      key={note.id}
                      className="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className="font-semibold text-slate-300">{note.author}</span>
                        <span>{note.timestamp}</span>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">{note.text}</p>
                    </div>
                  ))}
                </div>

                {/* Quick Add Note Input */}
                <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Ajouter une note..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    className="flex-1 bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#EF4444]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40 text-xs font-semibold hover:bg-[#EF4444]/30"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* RECORD B2B PAYMENT MODAL                                              */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isPaymentModalOpen && activeLead && (
          <RecordPaymentModal
            isOpen={isPaymentModalOpen}
            onClose={() => setIsPaymentModalOpen(false)}
            lead={activeLead}
            onSuccess={handlePaymentSuccess}
          />
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* CALLBACK MINI-CALENDAR MODAL                                          */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isCallbackModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCallbackModalOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm rounded-3xl border border-[#384358] bg-[#1E2538] p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Calendar className="h-4 w-4 text-[#EF4444]" />
                  <span>Programmer un Rappel</span>
                </div>
                <button
                  onClick={() => setIsCallbackModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-300">Délai avant recontact:</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    "Dans 30 minutes",
                    "Dans 2 heures",
                    "Aujourd'hui à 18h",
                    "Demain matin (10h)",
                    "Demain après-midi (16h)",
                    "Après-demain",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCallbackTimeInput(preset)}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        callbackTimeInput === preset
                          ? "bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444] font-bold"
                          : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setIsCallbackModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSaveCallback}
                  className="px-4 py-2 rounded-xl bg-[#EF4444] text-[#1B1E2F] font-bold text-xs hover:bg-[#EF4444]/15 shadow-lg shadow-[#EF4444]/20"
                >
                  Enregistrer Rappel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
