"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users,
  Search,
  Phone,
  MapPin,
  Ban,
  ArrowRight,
  ExternalLink,
  Loader2,
} from "lucide-react";
import {
  getCustomersCrmListAction,
  toggleCustomerBlacklistAction,
} from "@/actions/orders";
import { AnimatedNumber, SPRING_TAB_PILL } from "@/components/ui/MotionPrimitives";

interface CustomerRecord {
  id: string;
  fullName: string;
  phone: string;
  secondaryPhone?: string | null;
  city: string;
  address: string;
  customerType: string;
  riskScore: number;
  riskTier: "VIP" | "LOW" | "MEDIUM" | "HIGH" | "BLACKLISTED";
  totalOrders: number;
  deliveredCount: number;
  returnedCount: number;
  totalSpentMAD: number;
  unpaidLcnBalanceMAD: number;
  iceNumber?: string | null;
  createdAt: string | Date;
  _count?: { orders: number };
}

export default function CustomersDirectoryPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<
    "ALL" | "VIP" | "LOW" | "MEDIUM" | "HIGH" | "BLACKLISTED"
  >("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchCustomers = async () => {
    setIsLoading(true);
    const res = await getCustomersCrmListAction({
      search,
      riskTier: riskFilter === "ALL" ? undefined : riskFilter,
    });
    if (res.success && res.data) {
      setCustomers(res.data as unknown as CustomerRecord[]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    startTransition(() => {
      void fetchCustomers();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riskFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers();
  };

  const handleToggleBlacklist = (customerId: string) => {
    startTransition(async () => {
      const res = await toggleCustomerBlacklistAction(customerId);
      if (res.success) {
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === customerId
              ? { ...c, riskTier: res.newTier as CustomerRecord["riskTier"] }
              : c
          )
        );
      }
    });
  };

  // Top KPIs
  const totalClients = customers.length;
  const vipClients = customers.filter((c) => c.riskTier === "VIP").length;
  const blacklistedClients = customers.filter((c) => c.riskTier === "BLACKLISTED").length;
  const totalRevenueMAD = customers.reduce((sum, c) => sum + Number(c.totalSpentMAD), 0);

  return (
    <div className="min-h-screen bg-[#0B0B0E] p-4 sm:p-6 lg:p-8 text-white space-y-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF3B1D]/15 border border-[#FF3B1D]/30 text-[#FF3B1D]">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <span>Annuaire Clients &amp; CRM</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-white/[0.06] text-slate-300 border border-white/[0.1]">
                  مكان العملاء
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Profils 360° générés automatiquement depuis les flux de commandes COD
              </p>
            </div>
          </div>

          <Link
            href="/orders"
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.1] bg-white/[0.04] text-xs font-semibold text-slate-200 hover:text-white hover:border-[#FF3B1D]/60 transition-all self-start sm:self-auto cursor-pointer"
          >
            <span>Retour aux Commandes</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" dir="ltr">
          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 shadow-lg">
            <div className="text-xs text-slate-400">Total Clients Enregistrés</div>
            <div className="mt-2 text-2xl font-mono font-bold text-white tabular-nums">
              <AnimatedNumber value={totalClients} />
            </div>
            <div className="text-[11px] text-slate-500 font-mono">Multi-marques holding</div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 shadow-lg">
            <div className="text-xs text-slate-400">Clients VIP (≥ 3 Livraisons)</div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#10B981] tabular-nums">
              <AnimatedNumber value={vipClients} />
            </div>
            <div className="text-[11px] text-emerald-500/80 font-mono">Taux de retour &lt; 10%</div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 shadow-lg">
            <div className="text-xs text-slate-400">Liste Noire (Blacklist)</div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#F43F5E] tabular-nums">
              <AnimatedNumber value={blacklistedClients} />
            </div>
            <div className="text-[11px] text-rose-500/80 font-mono">Refus automatique COD</div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 shadow-lg">
            <div className="text-xs text-slate-400">Chiffre d&apos;Affaires Encaissé</div>
            <div className="mt-2 text-2xl font-mono font-bold text-[#FF3B1D] tabular-nums">
              <AnimatedNumber value={totalRevenueMAD} suffix=" MAD" />
            </div>
            <div className="text-[11px] text-slate-500 font-mono">Cumul réel livré</div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between p-2 rounded-2xl bg-[#121216]/90 border border-white/[0.08]">
          {/* Risk Tier Filter Pills */}
          <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
            {(
              [
                { id: "ALL", label: "Tous" },
                { id: "VIP", label: "VIP" },
                { id: "LOW", label: "Faible Risque" },
                { id: "MEDIUM", label: "Moyen" },
                { id: "HIGH", label: "Risque Élevé" },
                { id: "BLACKLISTED", label: "Liste Noire" },
              ] as const
            ).map((pill) => {
              const isActive = riskFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setRiskFilter(pill.id)}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                    isActive
                      ? "text-white font-bold"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="customer-risk-pill"
                      transition={SPRING_TAB_PILL}
                      className="absolute inset-0 rounded-xl bg-[#FF3B1D] shadow-sm shadow-[#FF3B1D]/30"
                    />
                  )}
                  <span className="relative z-10">{pill.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Nom, téléphone, ville, ICE..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B0B0E] border border-white/[0.08] text-xs text-white placeholder-slate-500 focus:border-[#FF3B1D] focus:outline-none"
            />
          </form>
        </div>

        {/* Customers Table */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121216]/90 shadow-2xl backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#384358]/80 bg-[#121624] text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3.5">Client & Contact</th>
                  <th className="px-4 py-3.5">Destination</th>
                  <th className="px-4 py-3.5">Risque & Statut</th>
                  <th className="px-4 py-3.5 text-center">Historique Commandes</th>
                  <th className="px-4 py-3.5 text-right">Total Dépensé (MAD)</th>
                  <th className="px-4 py-3.5 text-center">Actions & Sécurité</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#384358]/50 text-xs">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#FFA586] mb-2" />
                      <span>Chargement du répertoire client...</span>
                    </td>
                  </tr>
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      Aucun client trouvé pour ces critères.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => {
                    const successRate =
                      c.totalOrders > 0
                        ? Math.round((c.deliveredCount / c.totalOrders) * 100)
                        : 0;

                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-white/[0.03] transition-colors"
                      >
                        {/* Name & Phone */}
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-white text-sm">
                            {c.fullName || "Client Particulier"}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 mt-0.5">
                            <Phone className="w-3 h-3" />
                            <span>{c.phone}</span>
                          </div>
                          {c.iceNumber && (
                            <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                              ICE: {c.iceNumber}
                            </span>
                          )}
                        </td>

                        {/* City & Address */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5 font-medium text-slate-200">
                            <MapPin className="w-3.5 h-3.5 text-[#FFA586] shrink-0" />
                            <span>{c.city}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
                            {c.address}
                          </div>
                        </td>

                        {/* Risk Tier Badge */}
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${
                              c.riskTier === "VIP"
                                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                                : c.riskTier === "BLACKLISTED"
                                ? "bg-rose-500/20 border-rose-500/50 text-rose-300"
                                : c.riskTier === "HIGH"
                                ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                                : "bg-sky-500/15 border-sky-500/40 text-sky-300"
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            <span>{c.riskTier}</span>
                            <span className="text-[10px] opacity-70">({c.riskScore}%)</span>
                          </span>
                        </td>

                        {/* Orders Stats */}
                        <td className="px-4 py-3.5 text-center font-mono">
                          <div className="font-bold text-white">
                            {c.deliveredCount} / {c.totalOrders}{" "}
                            <span className="text-slate-400 font-normal">livrées</span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Taux de succès :{" "}
                            <strong
                              className={
                                successRate >= 80
                                  ? "text-emerald-400"
                                  : successRate >= 50
                                  ? "text-amber-400"
                                  : "text-rose-400"
                              }
                            >
                              {successRate}%
                            </strong>
                          </div>
                        </td>

                        {/* Total Spent */}
                        <td className="px-4 py-3.5 text-right font-mono">
                          <div className="font-black text-sm text-[#FFA586]">
                            {Number(c.totalSpentMAD).toLocaleString("fr-FR")} MAD
                          </div>
                          {Number(c.unpaidLcnBalanceMAD) > 0 && (
                            <span className="text-[10px] text-rose-400 block font-bold">
                              Impayé: {Number(c.unpaidLcnBalanceMAD).toLocaleString()} MAD
                            </span>
                          )}
                        </td>

                        {/* Actions: Blacklist toggle & View */}
                        <td className="px-4 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleBlacklist(c.id)}
                              disabled={isPending}
                              title={
                                c.riskTier === "BLACKLISTED"
                                  ? "Retirer de la liste noire"
                                  : "Ajouter à la liste noire (Refus COD)"
                              }
                              className={`p-1.5 rounded-lg border text-xs transition-colors ${
                                c.riskTier === "BLACKLISTED"
                                  ? "bg-rose-500/20 border-rose-500/40 text-rose-300 hover:bg-rose-500/30"
                                  : "bg-slate-800 border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/40"
                              }`}
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>

                            <Link
                              href={`/customers/${c.id}`}
                              className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:border-[#FFA586] transition-colors"
                              title="Voir fiche 360°"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
