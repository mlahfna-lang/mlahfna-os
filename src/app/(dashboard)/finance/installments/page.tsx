"use client";

import React, { useState, useEffect, useTransition, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  Building2,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  MessageCircle,
  Clock,
  Search,
  ShieldAlert,
  Wallet,
  Receipt,
  X,
  Phone,
} from "lucide-react";
import {
  getB2BCustomersWithInstallmentsAction,
  processInstallmentPayment,
  sendWhatsAppPaymentReminderAction,
  type B2bCustomerWithPlans,
  type B2bCustomerPlan,
} from "@/lib/actions/b2b-actions";

export default function InstallmentsTrackerPage() {
  const [customers, setCustomers] = useState<B2bCustomerWithPlans[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ON_TIME" | "LATE" | "SETTLED">("ALL");

  // Payment Modal State
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState<string>("");
  const [payMethod, setPayMethod] = useState<
    "VIREMENT_BANCAIRE_5141" | "CHEQUE" | "EFFET_DE_COMMERCE" | "CASH_5161"
  >("VIREMENT_BANCAIRE_5141");
  const [payRefDoc, setPayRefDoc] = useState("");
  const [payError, setPayError] = useState<string | null>(null);
  const [paySuccessMsg, setPaySuccessMsg] = useState<string | null>(null);
  const [isPaying, startPayingTransition] = useTransition();

  // WhatsApp Reminder State
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);
  const [whatsAppNotice, setWhatsAppNotice] = useState<{
    phone: string;
    message: string;
  } | null>(null);

  const refreshCustomers = useCallback(async () => {
    const result = await getB2BCustomersWithInstallmentsAction();
    if (result.success && result.data.customers.length > 0) {
      setCustomers(result.data.customers);
      setSelectedCustomerId((prev) => prev || result.data.customers[0]?.id || "");
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;
    getB2BCustomersWithInstallmentsAction().then((result) => {
      if (!isCancelled && result.success && result.data.customers.length > 0) {
        setCustomers(result.data.customers);
        const firstCust = result.data.customers[0];
        setSelectedCustomerId((prev) => prev || firstCust?.id || "");
        if (firstCust?.installmentPlans?.[0]) {
          setSelectedPlanId((prev) => prev || firstCust.installmentPlans[0]!.id);
        }
      }
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || customers[0] || null,
    [customers, selectedCustomerId]
  );

  const selectedPlan = useMemo(() => {
    if (!selectedCustomer) return null;
    return (
      selectedCustomer.installmentPlans.find((p) => p.id === selectedPlanId) ||
      selectedCustomer.installmentPlans[0] ||
      null
    );
  }, [selectedCustomer, selectedPlanId]);

  // KPIs
  const kpis = useMemo(() => {
    let totalReceivables = 0;
    let totalPaid = 0;
    let activePlansCount = 0;
    let latePlansCount = 0;

    for (const c of customers) {
      totalReceivables += c.currentDebt;
      for (const p of c.installmentPlans) {
        totalPaid += p.paidAmountMad;
        if (p.status !== "SETTLED") {
          activePlansCount += 1;
        }
        if (p.status === "LATE") {
          latePlansCount += 1;
        }
      }
    }

    return { totalReceivables, totalPaid, activePlansCount, latePlansCount };
  }, [customers]);

  // Filtered customer list for Master pane
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchesSearch =
        c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.customerCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.city.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (statusFilter === "ALL") return true;
      if (statusFilter === "ON_TIME")
        return c.installmentPlans.some((p) => p.status === "ON_TIME");
      if (statusFilter === "LATE")
        return c.installmentPlans.some((p) => p.status === "LATE");
      if (statusFilter === "SETTLED")
        return c.installmentPlans.every((p) => p.status === "SETTLED");

      return true;
    });
  }, [customers, searchQuery, statusFilter]);

  // Handle Register Payment
  const handleRegisterPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    const amountNum = parseFloat(payAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setPayError("Le montant doit être strictement supérieur à 0 MAD.");
      return;
    }

    if (amountNum > selectedPlan.remainingAmountMad) {
      setPayError(
        `Le montant (${amountNum} MAD) ne peut pas excéder le reliquat restant (${selectedPlan.remainingAmountMad} MAD).`
      );
      return;
    }

    setPayError(null);

    startPayingTransition(async () => {
      const result = await processInstallmentPayment(
        selectedPlan.id,
        amountNum,
        payMethod,
        payRefDoc || `VIR-${Date.now().toString().slice(-6)}`
      );

      if (!result.success) {
        setPayError(result.error);
        return;
      }

      setPaySuccessMsg(
        `Encaissement de ${amountNum.toLocaleString("fr-FR")} MAD validé. Pièce comptable 5141 : ${result.data.journalEntryNumber}.`
      );
      setPayAmount("");
      setPayRefDoc("");
      await refreshCustomers();

      setTimeout(() => {
        setPaySuccessMsg(null);
        setIsPayModalOpen(false);
      }, 3000);
    });
  };

  // Handle WhatsApp Reminder Dispatch
  const handleSendReminder = async (plan: B2bCustomerPlan) => {
    setIsSendingWhatsApp(true);
    try {
      const result = await sendWhatsAppPaymentReminderAction({
        planId: plan.id,
      });

      if (result.success) {
        setWhatsAppNotice({
          phone: result.data.sentToPhone,
          message: result.data.messagePreview,
        });
        setTimeout(() => setWhatsAppNotice(null), 7000);
      }
    } finally {
      setIsSendingWhatsApp(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1B1E2F] text-slate-100 p-6 lg:p-8 space-y-8 font-sans">
      {/* HEADER & EXECUTIVE METRICS */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 flex items-center gap-1.5">
                <Receipt className="h-3.5 w-3.5" />
                Direction Financière & Comptabilité CGNC
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Portefeuille Créances Clients (Compte 3421)
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white mt-2">
              Suivi des Échéanciers & Facilités BNPL B2B
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Gestion centralisée des facilités de paiement grossistes, recouvrement des traites (LCN) et réconciliation Attijariwafa Bank 5141.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => refreshCustomers()}
              className="px-4 py-2.5 rounded-xl bg-[#242F49] hover:bg-slate-700/80 border border-[#384358] text-xs font-mono text-slate-200 transition-colors flex items-center gap-2"
            >
              <Clock className="h-4 w-4 text-[#EF4444]" />
              <span>Actualiser Échéanciers</span>
            </button>
          </div>
        </div>

        {/* 4 KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Receivables */}
          <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Total Encours BNPL (3421)</span>
              <Wallet className="h-4 w-4 text-[#EF4444]" />
            </div>
            <div className="text-2xl font-black text-white font-mono mt-2 tabular-nums">
              {kpis.totalReceivables.toLocaleString("fr-FR")}{" "}
              <span className="text-xs font-normal text-slate-400">MAD</span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-1">
              Dette active répartie sur {customers.length} grossistes
            </div>
          </div>

          {/* Card 2: Total Collected */}
          <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Encaissé Banque 5141</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono mt-2 tabular-nums">
              {kpis.totalPaid.toLocaleString("fr-FR")}{" "}
              <span className="text-xs font-normal text-slate-400">MAD</span>
            </div>
            <div className="text-[11px] text-emerald-500/80 font-mono mt-1">
              Règlements reçus et réconciliés
            </div>
          </div>

          {/* Card 3: Active Contracts */}
          <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Plans BNPL Actifs</span>
              <CreditCard className="h-4 w-4 text-[#EF4444]" />
            </div>
            <div className="text-2xl font-black text-[#EF4444] font-mono mt-2 tabular-nums">
              {kpis.activePlansCount}
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-1">
              Contrats d&apos;échéances 3 à 6 mois
            </div>
          </div>

          {/* Card 4: Overdue Alert */}
          <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Échéances en Retard</span>
              <ShieldAlert className="h-4 w-4 text-rose-400" />
            </div>
            <div className="text-2xl font-black text-rose-400 font-mono mt-2 tabular-nums">
              {kpis.latePlansCount}
            </div>
            <div className="text-[11px] text-rose-400/80 font-mono mt-1">
              Nécessite relance WhatsApp ou appel
            </div>
          </div>
        </div>
      </div>

      {/* WHATSAPP REMINDER DISPATCH NOTIFICATION BANNER */}
      <AnimatePresence>
        {whatsAppNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <MessageCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">
                  Rappel WhatsApp Déclenché avec Succès vers {whatsAppNotice.phone} !
                </span>
                <p className="text-[11px] text-emerald-400/90 mt-1 font-mono">
                  &ldquo;{whatsAppNotice.message}&rdquo;
                </p>
              </div>
            </div>
            <button
              onClick={() => setWhatsAppNotice(null)}
              className="text-emerald-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MASTER-DETAIL LAYOUT: LEFT MASTER LIST (CLIENTS) | RIGHT DETAIL (PAYMENT SCHEDULE) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT MASTER PANE: B2B CLIENTS LIST (5 Columns) */}
        <div className="lg:col-span-5 bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#EF4444]" />
              Grossistes avec Échéanciers ({filteredCustomers.length})
            </h2>
          </div>

          {/* Search & Status Filters */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Rechercher grossiste, ICE, ville..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-[#EF4444]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono pt-1">
              {(["ALL", "ON_TIME", "LATE", "SETTLED"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? "bg-[#EF4444] text-slate-950 font-bold"
                      : "bg-slate-800/80 text-slate-400 hover:text-white"
                  }`}
                >
                  {st === "ALL"
                    ? "Tous"
                    : st === "ON_TIME"
                    ? "À Jour"
                    : st === "LATE"
                    ? "En Retard"
                    : "Soldés"}
                </button>
              ))}
            </div>
          </div>

          {/* Client Cards List */}
          <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {filteredCustomers.map((client) => {
              const isSelected = selectedCustomer?.id === client.id;
              const hasLate = client.installmentPlans.some((p) => p.status === "LATE");

              return (
                <div
                  key={client.id}
                  onClick={() => {
                    setSelectedCustomerId(client.id);
                    if (client.installmentPlans[0]) {
                      setSelectedPlanId(client.installmentPlans[0].id);
                    }
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? "bg-[#EF4444]/10 border-[#EF4444] shadow-lg ring-1 ring-[#EF4444]"
                      : "bg-slate-900/60 border-slate-700/70 hover:border-slate-600 hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">
                          {client.companyName}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">
                          {client.city}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">
                        {client.customerCode} • {client.tier}
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                        hasLate
                          ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                          : client.currentDebt === 0
                          ? "bg-slate-700 text-slate-300"
                          : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      }`}
                    >
                      {hasLate
                        ? "Retard"
                        : client.currentDebt === 0
                        ? "Soldé"
                        : "À Jour"}
                    </span>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                    <div>
                      <span className="text-slate-500 text-[11px]">Reliquat : </span>
                      <span className="text-[#EF4444] font-bold">
                        {client.currentDebt.toLocaleString("fr-FR")} MAD
                      </span>
                    </div>

                    <div className="text-slate-400 text-[11px]">
                      {client.activePlansCount} plan(s)
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT DETAIL PANE: CLIENT PAYMENT SCHEDULE & AUDIT (7 Columns) */}
        <div className="lg:col-span-7 space-y-6">
          {selectedCustomer ? (
            <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 lg:p-8 shadow-2xl space-y-6">
              {/* Selected Customer Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-700/60">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#EF4444]/20 text-[#EF4444]">
                      {selectedCustomer.tier} • Compte Tiers 3421
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      ICE : {selectedCustomer.ice || "001928374000082"}
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold text-white mt-1.5">
                    {selectedCustomer.companyName}
                  </h2>

                  <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-1">
                    <span>Contact : <strong className="text-slate-300">{selectedCustomer.contactName}</strong></span>
                    <span>•</span>
                    <a
                      href={`tel:${selectedCustomer.phone}`}
                      className="text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <Phone className="h-3 w-3" />
                      {selectedCustomer.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      if (selectedPlan) {
                        setPayAmount(String(selectedPlan.monthlyPaymentMad));
                      }
                      setIsPayModalOpen(true);
                    }}
                    disabled={!selectedPlan || selectedPlan.remainingAmountMad <= 0}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-lg flex items-center gap-2 ${
                      selectedPlan && selectedPlan.remainingAmountMad > 0
                        ? "bg-gradient-to-r from-emerald-600 to-teal-500 hover:opacity-95 text-white"
                        : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
                    }`}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Enregistrer Paiement</span>
                  </button>
                </div>
              </div>

              {/* Plan Switcher Tabs (if customer has multiple plans) */}
              {selectedCustomer.installmentPlans.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 font-mono text-xs">
                  <span className="text-slate-500 text-xs mr-1">Échéanciers :</span>
                  {selectedCustomer.installmentPlans.map((plan) => (
                    <button
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`px-3 py-1.5 rounded-xl transition-all ${
                        selectedPlan?.id === plan.id
                          ? "bg-[#EF4444] text-slate-950 font-bold"
                          : "bg-slate-900 border border-slate-700 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {plan.planCode} ({plan.remainingAmountMad} MAD)
                    </button>
                  ))}
                </div>
              )}

              {/* Active Plan Overview Card */}
              {selectedPlan ? (
                <div className="space-y-6">
                  <div className="bg-slate-900/80 border border-slate-700/80 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold font-mono text-white">
                            {selectedPlan.planCode}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            (Réf. {selectedPlan.orderId})
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">
                          Formule : {selectedPlan.monthsCount} mensualités de{" "}
                          <strong className="text-white">
                            {selectedPlan.monthlyPaymentMad.toLocaleString("fr-FR")} MAD
                          </strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                            selectedPlan.status === "ON_TIME"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : selectedPlan.status === "LATE"
                              ? "bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30"
                              : selectedPlan.status === "SETTLED"
                              ? "bg-slate-700 text-slate-300"
                              : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                          }`}
                        >
                          {selectedPlan.status === "ON_TIME"
                            ? "À Jour"
                            : selectedPlan.status === "LATE"
                            ? "En Retard de Règlement"
                            : selectedPlan.status === "SETTLED"
                            ? "Contrat Entièrement Soldé"
                            : "Défaut de Paiement"}
                        </span>

                        {selectedPlan.status !== "SETTLED" && (
                          <button
                            onClick={() => handleSendReminder(selectedPlan)}
                            disabled={isSendingWhatsApp}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-400 text-xs font-mono flex items-center gap-1.5 transition-colors"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>Relancer WhatsApp</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-slate-400">Progression Remboursement :</span>
                        <span className="text-white font-bold">
                          {Math.round(
                            (selectedPlan.paidAmountMad / selectedPlan.totalAmountMad) * 100
                          )}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
                          style={{
                            width: `${Math.round(
                              (selectedPlan.paidAmountMad / selectedPlan.totalAmountMad) * 100
                            )}%`,
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-400 pt-1">
                        <span>Total : {selectedPlan.totalAmountMad.toLocaleString("fr-FR")} MAD</span>
                        <span>Payé : {selectedPlan.paidAmountMad.toLocaleString("fr-FR")} MAD</span>
                        <span className="text-[#EF4444] font-bold">
                          Reste : {selectedPlan.remainingAmountMad.toLocaleString("fr-FR")} MAD
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Monthly Payments Schedule Table */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#EF4444]" />
                      Tableau d&apos;Amortissement des Échéances Mensuelles
                    </h3>

                    <div className="overflow-x-auto rounded-2xl border border-slate-700/80">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-700">
                          <tr>
                            <th className="py-3 px-3.5">Échéance</th>
                            <th className="py-3 px-3">Date Prévue</th>
                            <th className="py-3 px-3 text-right">Montant Dû</th>
                            <th className="py-3 px-3 text-right">Montant Encaissé</th>
                            <th className="py-3 px-3 text-center">Statut</th>
                            <th className="py-3 px-3.5">Réf. Règlement</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800 bg-slate-900/40">
                          {selectedPlan.payments.map((pmt) => (
                            <tr key={pmt.id} className="hover:bg-slate-800/40">
                              <td className="py-3 px-3.5 font-bold text-white">
                                Traite #{pmt.installmentNumber}
                              </td>
                              <td className="py-3 px-3 text-slate-300">
                                {new Date(pmt.dueDate).toLocaleDateString("fr-FR", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </td>
                              <td className="py-3 px-3 text-right text-white font-bold">
                                {pmt.dueAmountMad.toLocaleString("fr-FR")} MAD
                              </td>
                              <td className="py-3 px-3 text-right text-emerald-400 font-bold">
                                {pmt.paidAmountMad > 0
                                  ? `${pmt.paidAmountMad.toLocaleString("fr-FR")} MAD`
                                  : "—"}
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    pmt.status === "PAID"
                                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                      : pmt.status === "OVERDUE"
                                      ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                                      : "bg-slate-800 text-slate-400 border border-slate-700"
                                  }`}
                                >
                                  {pmt.status === "PAID"
                                    ? "Réglé"
                                    : pmt.status === "OVERDUE"
                                    ? "Échu / En Retard"
                                    : "En Attente"}
                                </span>
                              </td>
                              <td className="py-3 px-3.5 text-slate-400 text-[11px]">
                                {pmt.referenceDoc || (pmt.status === "PAID" ? "Vir. 5141" : "—")}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 font-mono text-xs">
                  Aucun plan d&apos;échéances actif pour ce compte grossiste.
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-12 text-center text-slate-400 font-mono text-sm">
              Sélectionnez un client grossiste dans la liste à gauche.
            </div>
          )}
        </div>
      </div>

      {/* REGISTER PAYMENT MODAL (ADMIN VIEW) */}
      <AnimatePresence>
        {isPayModalOpen && selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#242F49] border border-[#384358] rounded-3xl p-6 lg:p-8 max-w-lg w-full shadow-2xl relative"
            >
              <button
                onClick={() => setIsPayModalOpen(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Enregistrer un Encaissement BNPL
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Plan : {selectedPlan.planCode} • {selectedCustomer?.companyName}
                  </p>
                </div>
              </div>

              {paySuccessMsg ? (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>{paySuccessMsg}</span>
                </div>
              ) : (
                <form onSubmit={handleRegisterPayment} className="space-y-4">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono flex justify-between">
                    <span className="text-slate-400">Reliquat Plan Actuel :</span>
                    <span className="text-[#EF4444] font-bold">
                      {selectedPlan.remainingAmountMad.toLocaleString("fr-FR")} MAD
                    </span>
                  </div>

                  {/* Payment Amount */}
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">
                      Montant Reçu (MAD) :
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="100"
                      max={selectedPlan.remainingAmountMad}
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      placeholder="Ex: 28000"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono font-bold text-sm focus:outline-none focus:border-[#EF4444]"
                    />
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">
                      Canal d&apos;Encaissement :
                    </label>
                    <select
                      value={payMethod}
                      onChange={(e) =>
                        setPayMethod(
                          e.target.value as
                            | "VIREMENT_BANCAIRE_5141"
                            | "CHEQUE"
                            | "EFFET_DE_COMMERCE"
                            | "CASH_5161"
                        )
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#EF4444]"
                    >
                      <option value="VIREMENT_BANCAIRE_5141">
                        Virement Attijariwafa Bank (Compte 5141)
                      </option>
                      <option value="EFFET_DE_COMMERCE">
                        Lettre de Change / Effet Traite (Compte 3425)
                      </option>
                      <option value="CHEQUE">Chèque Bancaire Encaissé</option>
                      <option value="CASH_5161">Espèces Caisse Centrale (Compte 5161)</option>
                    </select>
                  </div>

                  {/* Reference Document */}
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">
                      Référence Bordereau ou N° de Virement :
                    </label>
                    <input
                      type="text"
                      value={payRefDoc}
                      onChange={(e) => setPayRefDoc(e.target.value)}
                      placeholder="Ex: VIR-ATTIJARI-89210-LAY"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs font-mono placeholder:text-slate-500 focus:outline-none focus:border-[#EF4444]"
                    />
                  </div>

                  {payError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{payError}</span>
                    </div>
                  )}

                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPayModalOpen(false)}
                      className="w-1/2 py-3 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-700"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={isPaying}
                      className="w-1/2 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-xs shadow-lg hover:opacity-95 flex items-center justify-center gap-2"
                    >
                      {isPaying ? (
                        <>
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                          <span>Validation CGNC...</span>
                        </>
                      ) : (
                        <span>Valider l&apos;Écriture</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
