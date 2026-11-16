"use client";

import React, { useState, useEffect, useTransition, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  CreditCard,
  Wallet,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  X,
} from "lucide-react";
import { B2BCatalog } from "@/components/b2b/B2BCatalog";
import {
  getB2BCustomersWithInstallmentsAction,
  processInstallmentPayment,
  type CustomerCreditStatus,
  type B2bCustomerWithPlans,
  type B2bCustomerPlan,
} from "@/lib/actions/b2b-actions";

export default function B2BPortalPage() {
  const [customers, setCustomers] = useState<B2bCustomerWithPlans[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [, setIsLoading] = useState(true);
  const [isPayDebtModalOpen, setIsPayDebtModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<
    "VIREMENT_BANCAIRE_5141" | "CHEQUE" | "EFFET_DE_COMMERCE" | "CASH_5161"
  >("VIREMENT_BANCAIRE_5141");
  const [selectedPlanToPayId, setSelectedPlanToPayId] = useState<string>("");
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isPaying, startPayingTransition] = useTransition();

  const refreshData = useCallback(async () => {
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
        setSelectedCustomerId((prev) => prev || result.data.customers[0]?.id || "");
        setIsLoading(false);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  const activeCustomer: B2bCustomerWithPlans | null =
    customers.find((c) => c.id === selectedCustomerId) || customers[0] || null;

  const creditStatus: CustomerCreditStatus = activeCustomer
    ? {
        customerId: activeCustomer.id,
        customerCode: activeCustomer.customerCode,
        companyName: activeCustomer.companyName,
        creditLimit: activeCustomer.creditLimit,
        currentDebt: activeCustomer.currentDebt,
        availableCredit: activeCustomer.availableCredit,
        orderTotal: 0,
        allowed: activeCustomer.availableCredit > 0,
        tier: activeCustomer.tier,
        pendingPlansCount: activeCustomer.activePlansCount,
      }
    : {
        customerId: "demo",
        customerCode: "B2B-LAY-001",
        companyName: "Comptoir Textile du Sud S.A.R.L",
        creditLimit: 250000,
        currentDebt: 84000,
        availableCredit: 166000,
        orderTotal: 0,
        allowed: true,
        tier: "VIP_ROYAL",
        pendingPlansCount: 1,
      };

  const handlePayDebtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(paymentAmount);

    if (isNaN(amountNum) || amountNum <= 0) {
      setPaymentError("Veuillez saisir un montant valide supérieur à 0 MAD.");
      return;
    }

    const planToPay = activeCustomer?.installmentPlans.find(
      (p: B2bCustomerPlan) => p.id === selectedPlanToPayId || p.status !== "SETTLED"
    );

    if (!planToPay) {
      setPaymentError("Aucun plan d'échéances actif trouvé pour ce compte.");
      return;
    }

    if (amountNum > planToPay.remainingAmountMad) {
      setPaymentError(
        `Le montant (${amountNum} MAD) dépasse le reliquat restant (${planToPay.remainingAmountMad} MAD).`
      );
      return;
    }

    setPaymentError(null);

    startPayingTransition(async () => {
      const result = await processInstallmentPayment(
        planToPay.id,
        amountNum,
        paymentMethod,
        `VIR-PORTAL-${Date.now().toString().slice(-5)}`
      );

      if (!result.success) {
        setPaymentError(result.error);
        return;
      }

      setPaymentSuccessMsg(
        `Règlement de ${amountNum.toLocaleString("fr-FR")} MAD enregistré avec succès. Écriture CGNC : ${result.data.journalEntryNumber}.`
      );
      setPaymentAmount("");
      await refreshData();
      setTimeout(() => {
        setPaymentSuccessMsg(null);
        setIsPayDebtModalOpen(false);
      }, 3000);
    });
  };

  return (
    <div className="min-h-screen bg-[#1B1E2F] text-slate-100 p-6 lg:p-8 space-y-8 font-sans">
      {/* HEADER: CLIENT IDENTITY & CREDIT LINE SUMMARY */}
      <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 lg:p-8 shadow-2xl relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFA586]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FFA586]/15 text-[#FFA586] border border-[#FFA586]/30 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" />
                Portail Grossistes Partenaires B2B • Mlahfna Holding OS
              </span>

              {activeCustomer && (
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {activeCustomer.tier} • Compte 3421
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                {activeCustomer ? activeCustomer.companyName : "Chargement..."}
              </h1>

              {/* Account Switcher for Demo / Multi-Account */}
              {customers.length > 1 && (
                <div className="relative inline-block">
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="bg-slate-900/90 text-xs text-slate-300 font-mono border border-slate-700 rounded-xl px-3 py-1.5 focus:outline-none focus:border-[#FFA586] cursor-pointer"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName} ({c.city})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 font-mono">
              <span>Code : <strong className="text-white">{activeCustomer?.customerCode}</strong></span>
              <span>•</span>
              <span>ICE : <strong className="text-white">{activeCustomer?.ice || "001928374000082"}</strong></span>
              <span>•</span>
              <span>Ville : <strong className="text-white">{activeCustomer?.city}</strong></span>
              <span>•</span>
              <span>Contact : <strong className="text-slate-300">{activeCustomer?.contactName}</strong></span>
            </div>
          </div>

          {/* CREDIT METRICS & ACTION BUTTON */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Available Credit Box */}
            <div className="bg-slate-900/80 border border-slate-700/80 rounded-2xl p-4 min-w-[180px]">
              <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-emerald-400" />
                Crédit Disponible
              </div>
              <div className="text-xl lg:text-2xl font-black text-emerald-400 font-mono mt-1 tabular-nums">
                {creditStatus.availableCredit.toLocaleString("fr-FR")} <span className="text-xs font-normal">MAD</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                Plafond : {creditStatus.creditLimit.toLocaleString("fr-FR")} MAD
              </div>
            </div>

            {/* Current Outstanding Debt */}
            <div className="bg-slate-900/80 border border-slate-700/80 rounded-2xl p-4 min-w-[180px]">
              <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#FFA586]" />
                Encours Actuel (Dette)
              </div>
              <div className="text-xl lg:text-2xl font-black text-[#FFA586] font-mono mt-1 tabular-nums">
                {creditStatus.currentDebt.toLocaleString("fr-FR")} <span className="text-xs font-normal">MAD</span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                {activeCustomer?.activePlansCount || 0} plan(s) BNPL en cours
              </div>
            </div>

            {/* Pay Debt Action Button */}
            <button
              onClick={() => {
                const firstPendingPlan = activeCustomer?.installmentPlans.find(
                  (p: B2bCustomerPlan) => p.status !== "SETTLED"
                );
                if (firstPendingPlan) {
                  setSelectedPlanToPayId(firstPendingPlan.id);
                  setPaymentAmount(String(firstPendingPlan.monthlyPaymentMad));
                }
                setIsPayDebtModalOpen(true);
              }}
              disabled={creditStatus.currentDebt <= 0}
              className={`px-5 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all shadow-xl flex items-center gap-2 ${
                creditStatus.currentDebt > 0
                  ? "bg-gradient-to-r from-emerald-600 to-teal-500 hover:opacity-95 text-white"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
              }`}
            >
              <CreditCard className="h-4 w-4" />
              <span>Régler Dette / Échéance</span>
            </button>
          </div>
        </div>
      </div>

      {/* MAIN WHOLESALE CATALOG & BULK ORDER FORM */}
      <B2BCatalog
        creditStatus={creditStatus}
        customerId={activeCustomer?.id || "demo"}
        onOrderSuccess={() => {
          refreshData();
        }}
      />

      {/* RECENT B2B BNPL INSTALLMENT CONTRACTS PREVIEW */}
      {activeCustomer && activeCustomer.installmentPlans?.length > 0 && (
        <div className="bg-[#242F49]/80 backdrop-blur-xl border border-[#384358] rounded-3xl p-6 lg:p-8 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/60 mb-6">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#FFA586]" />
                Historique des Échéanciers BNPL (Facilités Mourabaha)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Suivi transparent de vos règlements mensuels et des dates d&apos;échéance convenues.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeCustomer.installmentPlans.map((plan: B2bCustomerPlan) => (
              <div
                key={plan.id}
                className="bg-slate-900/80 border border-slate-700/80 rounded-2xl p-5 space-y-4 hover:border-slate-600 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">
                    {plan.planCode}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                      plan.status === "ON_TIME"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : plan.status === "LATE"
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        : plan.status === "SETTLED"
                        ? "bg-slate-700 text-slate-300"
                        : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                    }`}
                  >
                    {plan.status === "ON_TIME"
                      ? "À Jour"
                      : plan.status === "LATE"
                      ? "En Retard"
                      : plan.status === "SETTLED"
                      ? "Soldé"
                      : "Contentieux"}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span>Montant Total :</span>
                    <span className="text-white font-bold">
                      {plan.totalAmountMad.toLocaleString("fr-FR")} MAD
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Payé :</span>
                    <span className="text-emerald-400 font-bold">
                      {plan.paidAmountMad.toLocaleString("fr-FR")} MAD
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Reste à Payer :</span>
                    <span className="text-[#FFA586] font-bold">
                      {plan.remainingAmountMad.toLocaleString("fr-FR")} MAD
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Échéance Prochaine :</span>
                    <span className="text-slate-200">
                      {new Date(plan.nextDueDate).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
                    style={{
                      width: `${Math.round(
                        (plan.paidAmountMad / plan.totalAmountMad) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PAY DEBT MODAL */}
      <AnimatePresence>
        {isPayDebtModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#242F49] border border-[#384358] rounded-3xl p-6 lg:p-8 max-w-lg w-full shadow-2xl relative"
            >
              <button
                onClick={() => setIsPayDebtModalOpen(false)}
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
                    Règlement d&apos;Échéance BNPL
                  </h3>
                  <p className="text-xs text-slate-400">
                    {activeCustomer?.companyName} • Compte CGNC 3421
                  </p>
                </div>
              </div>

              {paymentSuccessMsg ? (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>{paymentSuccessMsg}</span>
                </div>
              ) : (
                <form onSubmit={handlePayDebtSubmit} className="space-y-4">
                  {/* Select Plan */}
                  {activeCustomer?.installmentPlans && activeCustomer.installmentPlans.length > 1 && (
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">
                        Sélectionner l&apos;Échéancier :
                      </label>
                      <select
                        value={selectedPlanToPayId}
                        onChange={(e) => {
                          setSelectedPlanToPayId(e.target.value);
                          const p = activeCustomer.installmentPlans.find(
                            (x: B2bCustomerPlan) => x.id === e.target.value
                          );
                          if (p) {
                            setPaymentAmount(String(p.monthlyPaymentMad));
                          }
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#FFA586]"
                      >
                        {activeCustomer.installmentPlans
                          .filter((p: B2bCustomerPlan) => p.status !== "SETTLED")
                          .map((p: B2bCustomerPlan) => (
                            <option key={p.id} value={p.id}>
                              {p.planCode} — Reliquat : {p.remainingAmountMad} MAD
                            </option>
                          ))}
                      </select>
                    </div>
                  )}

                  {/* Payment Amount */}
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">
                      Montant du Règlement (MAD) :
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="100"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder="Ex: 28000"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono font-bold text-sm focus:outline-none focus:border-[#FFA586]"
                    />
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">
                      Mode de Règlement :
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value as
                            | "VIREMENT_BANCAIRE_5141"
                            | "CHEQUE"
                            | "EFFET_DE_COMMERCE"
                            | "CASH_5161"
                        )
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#FFA586]"
                    >
                      <option value="VIREMENT_BANCAIRE_5141">
                        Virement Bancaire (Attijariwafa 5141)
                      </option>
                      <option value="EFFET_DE_COMMERCE">
                        Lettre de Change / Effet (LCN 3425)
                      </option>
                      <option value="CHEQUE">Chèque Bancaire Certifié</option>
                      <option value="CASH_5161">Espèces au Dépôt Central (5161)</option>
                    </select>
                  </div>

                  {paymentError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{paymentError}</span>
                    </div>
                  )}

                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPayDebtModalOpen(false)}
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
                          <span>Comptabilisation...</span>
                        </>
                      ) : (
                        <span>Confirmer le Paiement</span>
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
