"use client";

import React, { useState, useEffect, useMemo, useTransition, useCallback } from "react";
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
} from "lucide-react";
import {
  confirmOrderAndNext,
  simulateAIAnalysis,
  updateLeadOutcome,
  type CrmLead,
  type AICopilotAnalysis,
  type LeadOutcomeType,
} from "@/lib/actions/crm-actions";

// ============================================================================
// INITIAL REALISTIC MOROCCAN COD CALL CENTER QUEUE
// ============================================================================

export const INITIAL_LEADS: CrmLead[] = [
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
];

export default function CyberpunkCallCenterPage() {
  const [leads, setLeads] = useState<CrmLead[]>(INITIAL_LEADS);
  const [activeLeadId, setActiveLeadId] = useState<string>("lead-1");
  const [isAutoDialNext, setIsAutoDialNext] = useState<boolean>(true);

  // Active call state & timer
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [callDurationSeconds, setCallDurationSeconds] = useState<number>(0);

  // Mini-calendar callback modal
  const [isCallbackModalOpen, setIsCallbackModalOpen] = useState<boolean>(false);
  const [callbackTimeInput, setCallbackTimeInput] = useState<string>("Dans 30 minutes");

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

  const activeLead = useMemo(() => {
    return leads.find((l) => l.id === activeLeadId) || leads[0] || null;
  }, [leads, activeLeadId]);

  // Lead queue statistics
  const queueStats = useMemo(() => {
    const toCall = leads.filter((l) => l.status === "A_APPELER").length;
    const callbacks = leads.filter((l) => l.status === "RAPPEL").length;
    const confirmed = leads.filter((l) => l.status === "CONFIRME").length;
    const totalProcessed = leads.length;
    const confirmationRatePct =
      totalProcessed > 0 ? Math.round((confirmed / totalProcessed) * 100) : 78;

    return { toCall, callbacks, confirmed, confirmationRatePct };
  }, [leads]);

  // Call timer simulation
  useEffect(() => {
    if (!isCallActive) return;
    const interval = setInterval(() => {
      setCallDurationSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCallActive]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  useEffect(() => {
    if (!activeLead) return;
    let isCancelled = false;
    simulateAIAnalysis(activeLead.id, {
      city: activeLead.city,
      cartValueMad: activeLead.product.priceMad,
      returnRatePct: activeLead.risk.returnRatePct,
    }).then((result) => {
      if (!isCancelled && result.success && result.data) {
        setAiAnalysis(result.data);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [activeLead]);

  // Toggle Dialer Call
  const handleToggleCall = () => {
    if (!isCallActive) {
      setCallDurationSeconds(0);
      setIsCallActive(true);
      // Trigger native phone dialer protocol
      if (activeLead) {
        window.location.href = `tel:${activeLead.phone}`;
      }
    } else {
      setIsCallActive(false);
      setCallDurationSeconds(0);
    }
  };

  // Move to next lead in queue
  const moveToNextLead = useCallback(() => {
    const currentIndex = leads.findIndex((l) => l.id === activeLeadId);
    const nextLead = leads[(currentIndex + 1) % leads.length];
    if (nextLead) {
      setActiveLeadId(nextLead.id);
      setIsCallActive(false);
    }
  }, [leads, activeLeadId]);

  // Handle Outcome: Confirmé
  const handleConfirmLead = () => {
    if (!activeLead) return;

    startTransition(async () => {
      setIsCallActive(false);
      const result = await confirmOrderAndNext(activeLead.orderNumber, "agent-sarah-01");

      if (result.success) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === activeLead.id ? { ...l, status: "CONFIRME" as const } : l
          )
        );

        setActionNotice({
          type: "SUCCESS",
          text: `Commande ${activeLead.orderNumber} confirmée avec succès ! Message WhatsApp envoyé.`,
        });

        setTimeout(() => setActionNotice(null), 4000);

        if (isAutoDialNext) {
          moveToNextLead();
        }
      }
    });
  };

  // Handle Outcome: Other actions
  const handleSetOutcome = (outcome: LeadOutcomeType) => {
    if (!activeLead) return;

    if (outcome === "RAPPEL") {
      setIsCallbackModalOpen(true);
      return;
    }

    startTransition(async () => {
      setIsCallActive(false);
      await updateLeadOutcome({
        leadId: activeLead.id,
        outcome,
        agentId: "agent-sarah-01",
      });

      const newStatus =
        outcome === "PAS_DE_REPONSE"
          ? ("PAS_DE_REPONSE" as const)
          : outcome === "ANNULE"
          ? ("ANNULE" as const)
          : ("A_APPELER" as const);

      setLeads((prev) =>
        prev.map((l) => (l.id === activeLead.id ? { ...l, status: newStatus } : l))
      );

      setActionNotice({
        type: "INFO",
        text: `Statut enregistré : ${outcome}.`,
      });

      setTimeout(() => setActionNotice(null), 3000);

      if (isAutoDialNext) {
        moveToNextLead();
      }
    });
  };

  // Submit Callback
  const handleConfirmCallback = () => {
    if (!activeLead) return;

    startTransition(async () => {
      setIsCallActive(false);
      await updateLeadOutcome({
        leadId: activeLead.id,
        outcome: "RAPPEL",
        callbackTime: callbackTimeInput,
        agentId: "agent-sarah-01",
      });

      setLeads((prev) =>
        prev.map((l) =>
          l.id === activeLead.id
            ? { ...l, status: "RAPPEL" as const, callbackScheduledAt: callbackTimeInput }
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
    ? `https://wa.me/212${activeLead.phone.replace(/^0/, "")}?text=${encodeURIComponent(
        `السلام عليكم ورحمة الله، لالة ${activeLead.customerName}. معكم فريق التأكيد من شركة ملحفنة بخصوص طلبيتكم رقم ${activeLead.orderNumber} (${activeLead.product.name}). واش العنوان ديالكم بـ ${activeLead.city} مضبوط باش نخرجو الكولية مع الموزع اليوم؟`
      )}`
    : "#";

  return (
    <div className="min-h-screen bg-[#1B1E2F] text-slate-100 p-4 lg:p-6 space-y-4 font-sans select-none">
      {/* TOP NOTIFICATION TOAST */}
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
                : "bg-sky-500/20 border-sky-500/50 text-sky-300"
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

      {/* THREE-PANEL CYBERPUNK LAYOUT (25% | 45% | 30%) */}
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
              <div className="text-lg font-black text-sky-400 font-mono mt-0.5">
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

          {/* Predictive Dialer Switch */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/90 border border-slate-700/80">
            <div className="flex items-center gap-2">
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  isAutoDialNext ? "bg-emerald-400 animate-pulse" : "bg-slate-600"
                }`}
              />
              <div>
                <span className="text-xs font-bold text-white block">
                  Predictive Dialer
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  Auto-Dial Suivant
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAutoDialNext(!isAutoDialNext)}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                isAutoDialNext ? "bg-[#FFA586]" : "bg-slate-700"
              }`}
            >
              <div
                className={`bg-slate-950 w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  isAutoDialNext ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Leads List */}
          <div className="space-y-2.5 max-h-[calc(100vh-270px)] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {leads.map((lead) => {
                const isActive = lead.id === activeLeadId;

                return (
                  <motion.div
                    key={lead.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => {
                      setActiveLeadId(lead.id);
                      setIsCallActive(false);
                    }}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      isActive
                        ? "bg-[#FFA586]/15 border-[#FFA586] ring-1 ring-[#FFA586] shadow-lg"
                        : "bg-slate-900/60 border-slate-700/70 hover:border-slate-600 hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono font-bold text-white">
                            {lead.orderNumber}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-slate-800 text-slate-300">
                            {lead.city}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-slate-200 mt-1 line-clamp-1">
                          {lead.customerName}
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold shrink-0 ${
                          lead.status === "CONFIRME"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : lead.status === "RAPPEL"
                            ? "bg-sky-500/20 text-sky-400 border border-sky-500/30"
                            : lead.status === "PAS_DE_REPONSE"
                            ? "bg-slate-700 text-slate-300"
                            : lead.status === "ANNULE"
                            ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                            : "bg-[#FFA586]/20 text-[#FFA586] border border-[#FFA586]/30"
                        }`}
                      >
                        {lead.status === "CONFIRME"
                          ? "Confirmé"
                          : lead.status === "RAPPEL"
                          ? "Rappel"
                          : lead.status === "PAS_DE_REPONSE"
                          ? "Pas réponse"
                          : lead.status === "ANNULE"
                          ? "Annulé"
                          : "À Appeler"}
                      </span>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">{lead.createdAt}</span>
                      <span className="text-[#FFA586] font-bold">
                        {lead.product.priceMad} MAD
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* ================================================================= */}
        {/* PANEL 2: ACTIVE LEAD & DIALER (Center - 45% width / 5 cols)       */}
        {/* ================================================================= */}
        <div className="lg:col-span-5 bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 shadow-2xl space-y-6">
          {activeLead ? (
            <>
              {/* Customer Header */}
              <div className="pb-5 border-b border-slate-700/60">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#FFA586]">
                        {activeLead.orderNumber}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">• Reçu {activeLead.createdAt}</span>
                    </div>
                    <h2 className="text-xl font-extrabold text-white">
                      {activeLead.customerName}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-slate-300 font-mono">
                      <MapPin className="h-3.5 w-3.5 text-[#FFA586]" />
                      <span>{activeLead.address} ({activeLead.city})</span>
                    </div>
                  </div>

                  {/* Risk Badge */}
                  <div className="shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono ${
                        activeLead.risk.level === "TRUSTED"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                          : activeLead.risk.level === "MODERATE"
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                          : "bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse"
                      }`}
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {activeLead.risk.badgeLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Product Details Card */}
              <div className="bg-slate-900/80 border border-slate-700/80 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl bg-[#242F49] border border-[#384358] flex items-center justify-center text-[#FFA586] font-bold text-lg shrink-0">
                    <Package className="h-7 w-7" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      SKU: {activeLead.product.sku}
                    </span>
                    <h3 className="text-sm font-bold text-white mt-1">
                      {activeLead.product.name}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                      {activeLead.product.fabricDetails}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[10px] font-mono text-slate-400">Montant COD</div>
                  <div className="text-xl font-black text-[#FFA586] font-mono tabular-nums">
                    {activeLead.product.priceMad} <span className="text-xs font-normal">MAD</span>
                  </div>
                  <div className="text-[10px] text-emerald-400 font-mono">
                    Qté: {activeLead.product.quantity} pc
                  </div>
                </div>
              </div>

              {/* The Cyberpunk Dialer Engine */}
              <div className="bg-slate-900/90 border border-slate-700/90 rounded-3xl p-6 text-center space-y-5 relative overflow-hidden">
                {/* Visual pulse glow when in call */}
                {isCallActive && (
                  <div className="absolute inset-0 bg-emerald-500/5 animate-pulse pointer-events-none" />
                )}

                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span className="font-mono font-bold text-white text-base">
                      {activeLead.phone}
                    </span>
                  </div>

                  {/* Timer */}
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        isCallActive ? "bg-rose-500 animate-ping" : "bg-slate-600"
                      }`}
                    />
                    <span
                      className={`font-bold tabular-nums text-sm ${
                        isCallActive ? "text-emerald-400" : "text-slate-500"
                      }`}
                    >
                      {formatTimer(callDurationSeconds)}
                    </span>
                  </div>
                </div>

                {/* Big Dialer Action Button with Framer Motion Pulse */}
                <div className="relative flex justify-center py-2">
                  {isCallActive && (
                    <motion.div
                      animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="absolute w-28 h-28 rounded-full bg-emerald-500/30 -top-2"
                    />
                  )}

                  <button
                    type="button"
                    onClick={handleToggleCall}
                    className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center font-bold text-xs uppercase tracking-wider shadow-2xl transition-all transform active:scale-95 ${
                      isCallActive
                        ? "bg-rose-600 hover:bg-rose-700 text-white ring-4 ring-rose-500/40"
                        : "bg-gradient-to-tr from-emerald-600 to-teal-400 hover:opacity-95 text-white ring-4 ring-emerald-500/30"
                    }`}
                  >
                    {isCallActive ? (
                      <>
                        <PhoneOff className="h-7 w-7 mb-1" />
                        <span>Raccrocher</span>
                      </>
                    ) : (
                      <>
                        <PhoneCall className="h-7 w-7 mb-1" />
                        <span>Appeler</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick Smart WhatsApp Confirmation Button */}
                <div className="pt-2">
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Envoyer Modèle WhatsApp de Confirmation (wa.me)</span>
                  </a>
                </div>
              </div>

              {/* Call Outcome Action Grid (5 Decision Buttons) */}
              <div className="space-y-2.5">
                <div className="text-xs font-mono text-slate-400">
                  Résultat de l&apos;Appel (Passer au prospect suivant) :
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {/* 1. Confirmed */}
                  <button
                    type="button"
                    onClick={handleConfirmLead}
                    className="p-3 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>🟢 Confirmé</span>
                  </button>

                  {/* 2. No Answer */}
                  <button
                    type="button"
                    onClick={() => handleSetOutcome("PAS_DE_REPONSE")}
                    className="p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>🔘 Pas de réponse</span>
                  </button>

                  {/* 3. Callback */}
                  <button
                    type="button"
                    onClick={() => handleSetOutcome("RAPPEL")}
                    className="p-3 rounded-2xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    <Calendar className="h-4 w-4 text-sky-400" />
                    <span>🔵 Rappel</span>
                  </button>

                  {/* 4. Cancelled */}
                  <button
                    type="button"
                    onClick={() => handleSetOutcome("ANNULE")}
                    className="p-3 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    <X className="h-4 w-4 text-rose-400" />
                    <span>🔴 Annulé</span>
                  </button>

                  {/* 5. Wrong Number */}
                  <button
                    type="button"
                    onClick={() => handleSetOutcome("NUMERO_INCORRECT")}
                    className="col-span-2 sm:col-span-2 p-3 rounded-2xl bg-amber-900/30 hover:bg-amber-900/40 border border-amber-700/50 text-amber-300 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                    <span>🟤 Faux Numéro / Invalide</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-24 text-center text-slate-500 font-mono text-sm">
              Aucun prospect actif dans la file.
            </div>
          )}
        </div>

        {/* ================================================================= */}
        {/* PANEL 3: CUSTOMER 360 & AI ASSIST (Right - 30% width / 4 cols)    */}
        {/* ================================================================= */}
        <div className="lg:col-span-4 space-y-5">
          {/* THE WOW FACTOR: AI SALES COPILOT */}
          <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#FFA586]/40 rounded-3xl p-5 shadow-2xl relative overflow-hidden ring-1 ring-[#FFA586]/20">
            {/* Glowing Aura */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#FFA586]/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between pb-3 border-b border-slate-700/60 relative z-10">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-[#FFA586]/20 text-[#FFA586]">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                    AI Sales Copilot
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Analyse Prédictive en Direct
                  </span>
                </div>
              </div>

              {aiAnalysis && (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {aiAnalysis.confidenceScorePct}% Confiance
                </span>
              )}
            </div>

            <div className="mt-4 space-y-3 relative z-10">
              {aiAnalysis ? (
                <>
                  <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700/80 space-y-1.5">
                    <span className="text-xs font-bold text-[#FFA586] block">
                      {aiAnalysis.recommendationTitle}
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      {aiAnalysis.offerText}
                    </p>
                  </div>

                  {/* Moroccan Darija Ready Pitch */}
                  <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 space-y-1">
                    <div className="text-[10px] font-mono text-emerald-400 font-bold uppercase">
                      🎙️ Phrase d&apos;accroche suggérée (Darija) :
                    </div>
                    <p
                      className="text-xs text-emerald-200 font-arabic font-medium leading-relaxed"
                      dir="rtl"
                    >
                      &ldquo;{aiAnalysis.pitchDarija}&rdquo;
                    </p>
                  </div>

                  {aiAnalysis.upsellName && (
                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">Article Upsell :</span>
                      <span className="text-[#FFA586] font-bold">
                        {aiAnalysis.upsellName} (-{aiAnalysis.upsellDiscountMad} MAD)
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-xs text-slate-400 py-4 text-center font-mono">
                  Sélectionnez un lead pour activer l&apos;analyse IA.
                </div>
              )}
            </div>
          </div>

          {/* Customer History (Past 3 Orders) */}
          <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/60">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <History className="h-4 w-4 text-[#FFA586]" />
                Historique Commandes (360°)
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">
                {activeLead?.pastOrders.length || 0} commande(s)
              </span>
            </div>

            <div className="space-y-2">
              {activeLead && activeLead.pastOrders.length > 0 ? (
                activeLead.pastOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs font-mono space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300 font-bold">{ord.orderNumber}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                          ord.status === "LIVRE"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-rose-500/20 text-rose-400"
                        }`}
                      >
                        {ord.status === "LIVRE" ? "Livré" : "Retourné"}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">
                      {ord.itemsSummary}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                      <span>{ord.date} • {ord.carrier}</span>
                      <span className="text-[#FFA586] font-bold">{ord.totalMad} MAD</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500 py-3 text-center font-mono">
                  Nouveau client (Premier achat).
                </div>
              )}
            </div>
          </div>

          {/* Internal Agent Notes Timeline */}
          <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-5 shadow-2xl space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-slate-700/60">
              Notes Internes & Timeline
            </h3>

            {/* Note Input */}
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                placeholder="Ajouter une note d'appel..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FFA586]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#FFA586] text-slate-950 font-bold text-xs shrink-0 hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            {/* Notes List */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {activeLead?.notes.map((note) => (
                <div
                  key={note.id}
                  className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span className="text-slate-300 font-bold">{note.author}</span>
                    <span>{note.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans">{note.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MINI-CALENDAR CALLBACK MODAL */}
      <AnimatePresence>
        {isCallbackModalOpen && activeLead && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#242F49] border border-[#384358] rounded-3xl p-6 max-w-md w-full shadow-2xl relative space-y-4"
            >
              <button
                onClick={() => setIsCallbackModalOpen(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center border border-sky-500/40">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Programmer un Rappel
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {activeLead.customerName} • {activeLead.phone}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono text-slate-300">
                  Créneau de Rappel Recommandé :
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  {[
                    "Dans 30 minutes",
                    "Dans 1 heure",
                    "Aujourd'hui à 16:30",
                    "Aujourd'hui à 18:00",
                    "Demain matin (10:00)",
                    "Demain après-midi (15:00)",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCallbackTimeInput(preset)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        callbackTimeInput === preset
                          ? "bg-sky-500/20 border-sky-500 text-sky-300 font-bold"
                          : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsCallbackModalOpen(false)}
                  className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCallback}
                  className="w-1/2 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-lg transition-colors"
                >
                  Valider le Rappel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
