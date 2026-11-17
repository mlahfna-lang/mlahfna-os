"use client";

import React, { useState, useMemo, useEffect, startTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutList,
  Columns3,
  ShoppingBag,
  RefreshCw,
  X,
  CheckCircle2,
  Truck,
  DollarSign,
  Scan,
  Plus,
  RotateCcw,
  Users,
  Coins,
  Percent,
} from "lucide-react";
import { OrdersTable, MOCK_ORDERS } from "@/components/dashboard/OrdersTable";
import { OrdersKanban } from "@/components/dashboard/OrdersKanban";
import { OrderDrawer } from "@/components/dashboard/OrderDrawer";
import { QrScannerModal } from "@/components/orders/QrScannerModal";
import { ThermalLabelModal } from "@/components/orders/ThermalLabelModal";
import { NewOrderModal } from "@/components/orders/NewOrderModal";
import { QuarantineAuditModal } from "@/components/orders/QuarantineAuditModal";
import type { Order, MoroccanOrderStatus } from "@/types/orders";
import { getOrdersListAction, getOrdersKpiSummaryAction } from "@/actions/orders";
import { AnimatedNumber, PulsingStatusDot } from "@/components/ui/MotionPrimitives";

export default function UnifiedOrderHubPage() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [viewMode, setViewMode] = useState<"TABLE" | "KANBAN">("TABLE");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState("ALL");

  // Modals state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isThermalLabelOpen, setIsThermalLabelOpen] = useState(false);
  const [thermalOrder, setThermalOrder] = useState<Order | null>(null);
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [isQuarantineOpen, setIsQuarantineOpen] = useState(false);
  const [pendingQuarantineCount, setPendingQuarantineCount] = useState(1);

  // Live Sync Banner State
  const [showLiveBanner, setShowLiveBanner] = useState(true);

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "SUCCESS" | "INFO";
  } | null>(null);

  const showToast = (text: string, type: "SUCCESS" | "INFO" = "SUCCESS") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Load live DB orders & KPIs
  const refreshLiveOrders = async () => {
    try {
      const [ordersRes, kpiRes] = await Promise.all([
        getOrdersListAction({ limit: 50 }),
        getOrdersKpiSummaryAction(),
      ]);

      if (kpiRes.success && kpiRes.data) {
        setPendingQuarantineCount(kpiRes.data.pendingQuarantineCount || 1);
      }

      if (ordersRes.success && ordersRes.data && ordersRes.data.length > 0) {
        // Map database orders to table structure while preserving UI mock compatibility
        const mappedOrders: Order[] = ordersRes.data.map((dbOrder) => ({
          id: dbOrder.orderNumber,
          customerName: dbOrder.customer.fullName || "Client Particulier",
          phone: dbOrder.customer.phone,
          city: dbOrder.customer.city,
          addressDetails: dbOrder.customer.address,
          price: dbOrder.codAmountMAD,
          date: new Date(dbOrder.createdAt).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: dbOrder.status as MoroccanOrderStatus,
          carrier: dbOrder.carrier.replace("_", " "),
          trackingNumber: dbOrder.trackingCode,
          brand: dbOrder.brand,
          qrToken: dbOrder.qrToken,
          livreurName: dbOrder.driverName || undefined,
          livreurPhone: dbOrder.driverPhone || undefined,
          paymentStatus:
            dbOrder.paymentStatus === "ENCAISSE"
              ? "Encaissé"
              : dbOrder.paymentStatus === "EN_COURS_VERSEMENT"
              ? "En cours de versement"
              : "Impayé",
          eta: "18 Nov",
          customerRiskScore: dbOrder.customer.riskScore,
          returnRate:
            dbOrder.customer.totalOrders > 0
              ? (dbOrder.customer.returnedCount / dbOrder.customer.totalOrders) * 100
              : 0,
          risk: {
            level:
              dbOrder.customer.riskTier === "VIP" || dbOrder.customer.riskTier === "LOW"
                ? "TRUSTED"
                : dbOrder.customer.riskTier === "HIGH" || dbOrder.customer.riskTier === "BLACKLISTED"
                ? "HIGH_RISK"
                : "MODERATE",
            scorePercent: dbOrder.customer.riskScore,
            badgeText: `${dbOrder.customer.riskTier} (${dbOrder.customer.riskScore}% Risque)`,
            previousOrdersCount: dbOrder.customer.totalOrders,
            successfulDeliveriesCount: dbOrder.customer.deliveredCount,
            returnsCount: dbOrder.customer.returnedCount,
          },
          financials: {
            codAmount: dbOrder.codAmountMAD,
            shippingFee: dbOrder.shippingFeeMAD,
            cogs: dbOrder.items.reduce((s, it) => s + it.qty * it.unitCogsMAD, 0),
            netProfit: dbOrder.netProfitMAD,
            packagingFee: dbOrder.packagingCostMAD,
          },
          timeline: [
            {
              id: `tl-create`,
              title: "Commande enregistrée",
              description: `Enregistrée sur la marque ${dbOrder.brand}`,
              timestamp: new Date(dbOrder.createdAt).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              status: "completed",
            },
          ],
          notes: [],
          items: dbOrder.items.map((it) => ({
            id: it.id,
            name: it.productName,
            sku: it.sku,
            quantity: it.qty,
            unitPriceMad: it.unitPriceMAD,
            totalPriceMad: it.qty * it.unitPriceMAD,
          })),
        }));

        // Merge with existing MOCK_ORDERS so prototype stays rich and responsive
        setOrders([...mappedOrders, ...MOCK_ORDERS]);
      }
    } catch (err) {
      console.warn("Could not fetch live DB orders, continuing with offline catalog:", err);
    }
  };

  useEffect(() => {
    startTransition(() => {
      void refreshLiveOrders();
    });
  }, []);

  // Compute Duplicate Phone Map for Smart Merge Alert
  const duplicatePhoneMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    orders.forEach((o) => {
      const cleanPhone = o.phone.trim();
      if (!map[cleanPhone]) {
        map[cleanPhone] = [];
      }
      map[cleanPhone].push(o.id);
    });
    return map;
  }, [orders]);

  // Handle Order Status Update
  const handleUpdateStatus = (orderId: string, newStatus: MoroccanOrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updatedTimeline = [
            ...o.timeline,
            {
              id: `tl-${Date.now()}`,
              title: `Statut modifié : ${newStatus}`,
              description: `Mise à jour via Unified Order Hub`,
              timestamp: new Date().toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              status: "completed" as const,
            },
          ];
          return {
            ...o,
            status: newStatus,
            timeline: updatedTimeline,
          };
        }
        return o;
      })
    );

    showToast(`Commande ${orderId} passée à l'état "${newStatus}"`);
  };

  // Handle Livreur Assignment Update
  const handleUpdateLivreur = (orderId: string, livreurName: string, livreurPhone: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updatedTimeline = [
            ...o.timeline,
            {
              id: `tl-livreur-${Date.now()}`,
              title: `Livreur assigné : ${livreurName}`,
              description: `Attribution au livreur ${livreurName} (${livreurPhone})`,
              timestamp: new Date().toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              status: "completed" as const,
            },
          ];
          return {
            ...o,
            livreurName,
            livreurPhone,
            timeline: updatedTimeline,
          };
        }
        return o;
      })
    );

    showToast(`Livreur ${livreurName} assigné à la commande ${orderId}`);
  };

  // Handle Smart Merge of Duplicate Phone Orders
  const handleMergeOrders = (primaryId: string, duplicateId: string) => {
    const primary = orders.find((o) => o.id === primaryId);
    const duplicate = orders.find((o) => o.id === duplicateId);

    if (!primary || !duplicate) return;

    const mergedPrice = primary.price + duplicate.price;
    const mergedItems = [...(primary.items || []), ...(duplicate.items || [])];

    const mergedNotes = [
      ...primary.notes,
      {
        id: `note-merge-${Date.now()}`,
        author: "Smart Merge AI Engine",
        role: "Système",
        timestamp: "À l'instant",
        text: `Fusion automatique effectuée : commande doublon ${duplicate.id} (${duplicate.price} MAD) consolidée dans ce bon de commande. Nouveau montant global : ${mergedPrice} MAD.`,
      },
      ...duplicate.notes,
    ];

    const mergedTimeline = [
      ...primary.timeline,
      {
        id: `tl-merge-${Date.now()}`,
        title: `Fusion de commande réussie`,
        description: `Consolidation du doublon ${duplicate.id} (${duplicate.customerName})`,
        timestamp: new Date().toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: "completed" as const,
      },
    ];

    setOrders((prev) =>
      prev
        .filter((o) => o.id !== duplicateId)
        .map((o) =>
          o.id === primaryId
            ? {
                ...o,
                price: mergedPrice,
                items: mergedItems,
                notes: mergedNotes,
                timeline: mergedTimeline,
              }
            : o
        )
    );

    showToast(
      `Commandes ${primary.id} et ${duplicate.id} fusionnées avec succès ! Nouveau total: ${mergedPrice.toLocaleString(
        "fr-FR"
      )} MAD`
    );
  };

  // Select an order to open the Drawer
  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsDrawerOpen(true);
  };

  const handleOpenThermal = (order: Order) => {
    setThermalOrder(order);
    setIsThermalLabelOpen(true);
  };

  // 6 KPI Calculations
  const kpis = useMemo(() => {
    const totalCount = orders.length;
    const confirmedCount = orders.filter(
      (o) => o.status === "Confirmé" || o.status === "Ramassé" || o.status === "Livré" || o.status === "Payé"
    ).length;
    const deliveredCount = orders.filter(
      (o) => o.status === "Livré" || o.status === "Payé"
    ).length;
    const returnedCount = orders.filter(
      (o) => o.status === "Retourné" || o.status === "Refusé" || o.status === "Annulé"
    ).length;

    const confirmationRate = totalCount > 0 ? Math.round((confirmedCount / totalCount) * 100) : 0;
    const deliveryRate = totalCount > 0 ? Math.round((deliveredCount / totalCount) * 100) : 0;
    const returnRate = totalCount > 0 ? Math.round((returnedCount / totalCount) * 100) : 0;

    const codInTransit = orders
      .filter((o) => o.status === "En Cours" || o.status === "Ramassé" || o.status === "Reporté")
      .reduce((sum, o) => sum + o.price, 0);

    const netProfitDelivered = orders
      .filter((o) => o.status === "Livré" || o.status === "Payé")
      .reduce((sum, o) => sum + (o.financials?.netProfit || o.price * 0.45), 0);

    return {
      totalCount,
      confirmationRate,
      deliveryRate,
      returnRate,
      codInTransit,
      netProfitDelivered,
    };
  }, [orders]);

  return (
    <div className="min-h-screen bg-[#0B0B0E] p-4 lg:p-8 text-white space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className="fixed top-6 left-1/2 z-50 flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/20 px-4 py-2.5 text-xs font-mono font-bold text-emerald-300 shadow-2xl backdrop-blur-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-7xl space-y-6">
        {/* ==================================================================== */}
        {/* LIVE SYNC SLIDING BANNER                                             */}
        {/* ==================================================================== */}
        <AnimatePresence>
          {showLiveBanner && (
            <motion.div
              initial={{ y: -25, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -25, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/15 via-[#121216]/90 to-[#0B0B0E] p-3.5 px-5 shadow-xl backdrop-blur-xl"
            >
              <div className="flex items-center gap-3 text-xs">
                <PulsingStatusDot color="emerald" size="sm" />
                <span className="font-semibold text-emerald-300">
                  Synchronisation WMS &amp; WhatsApp Cloud active
                </span>
                <span className="hidden sm:inline text-slate-400 font-mono text-[11px]">
                  • Scan-to-Pack, Barrière COD 5 étapes et calculs de marges automatiques
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    refreshLiveOrders();
                    showToast("Flux de commandes actualisé depuis la base PostgreSQL");
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-3 py-1 text-[11px] font-mono font-bold text-emerald-200 hover:bg-emerald-500/30 transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Actualiser</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowLiveBanner(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ==================================================================== */}
        {/* HEADER SECTION (Title, Primary Buttons & View Toggle)                */}
        {/* ==================================================================== */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FF3B1D]/30 bg-[#FF3B1D]/15 text-[#FF3B1D] shadow-lg shadow-[#FF3B1D]/20">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white lg:text-3xl flex items-center gap-2">
                <span>Unified Order Hub</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[#FF3B1D]/20 border border-[#FF3B1D]/40 text-[#FF3B1D]">
                  v4.0 Central Nervous System
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Logistique COD Multi-Marques • Scan-to-Pack • WMS &amp; Barrière Financière CGNC
              </p>
            </div>
          </div>

          {/* Action Toolbar & View Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Primary Action 1: New Order */}
            <button
              type="button"
              onClick={() => setIsNewOrderOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#FF3B1D] hover:bg-[#E02E12] text-white text-xs font-bold shadow-lg shadow-[#FF3B1D]/30 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>+ Nouvelle Commande</span>
            </button>

            {/* Primary Action 2: Scan QR */}
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-bold text-white transition-all cursor-pointer"
            >
              <Scan className="h-4 w-4 text-[#FF3B1D]" />
              <span>Scanner QR</span>
            </button>

            {/* Primary Action 3: Quarantine Audits */}
            <button
              type="button"
              onClick={() => setIsQuarantineOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#F43F5E]/15 hover:bg-[#F43F5E]/25 border border-[#F43F5E]/30 text-xs font-bold text-[#F43F5E] transition-all cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 text-[#F43F5E]" />
              <span>Quarantaine Retours</span>
              {pendingQuarantineCount > 0 && (
                <span className="h-4 w-4 rounded-full bg-[#F43F5E] text-white text-[10px] flex items-center justify-center font-mono">
                  {pendingQuarantineCount}
                </span>
              )}
            </button>

            {/* Primary Action 4: Customers CRM Directory Link */}
            <Link
              href="/customers"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-semibold text-slate-300 hover:text-white transition-all"
            >
              <Users className="h-4 w-4 text-cyan-400" />
              <span>Annuaire Clients</span>
            </Link>

            {/* View Toggle */}
            <div className="flex items-center gap-1 rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-1 shadow-xl">
              <button
                type="button"
                onClick={() => setViewMode("TABLE")}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === "TABLE"
                    ? "bg-[#FF3B1D] text-white font-bold shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Table</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("KANBAN")}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === "KANBAN"
                    ? "bg-[#FF3B1D] text-white font-bold shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Columns3 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Kanban</span>
              </button>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* 6 TOP KPI & LIVE TELEMETRY CARDS (dir="ltr" + tabular-nums)          */}
        {/* ==================================================================== */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" dir="ltr">
          {/* Card 1: Total Orders */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 backdrop-blur-xl shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Commandes</span>
              <ShoppingBag className="h-4 w-4 text-slate-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-white tabular-nums">
              <AnimatedNumber value={kpis.totalCount} />
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500 font-mono">Période active</div>
          </div>

          {/* Card 2: Confirmation Rate */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 backdrop-blur-xl shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Taux Confirmation</span>
              <Percent className="h-4 w-4 text-[#F59E0B]" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-[#F59E0B] tabular-nums">
              <AnimatedNumber value={kpis.confirmationRate} suffix="%" />
            </div>
            <div className="mt-0.5 text-[10px] text-amber-500/80 font-mono">Validation vocale</div>
          </div>

          {/* Card 3: Delivery Rate */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 backdrop-blur-xl shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Taux de Livraison</span>
              <Truck className="h-4 w-4 text-[#10B981]" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-[#10B981] tabular-nums">
              <AnimatedNumber value={kpis.deliveryRate} suffix="%" />
            </div>
            <div className="mt-0.5 text-[10px] text-emerald-500/80 font-mono">Taux de réussite</div>
          </div>

          {/* Card 4: Return Rate */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 backdrop-blur-xl shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Taux de Retour</span>
              <RotateCcw className="h-4 w-4 text-[#F43F5E]" />
            </div>
            <div
              className={`mt-2 text-2xl font-bold font-mono tabular-nums ${
                kpis.returnRate > 25 ? "text-[#F43F5E] animate-pulse" : "text-slate-300"
              }`}
            >
              <AnimatedNumber value={kpis.returnRate} suffix="%" />
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500 font-mono">
              {kpis.returnRate > 25 ? "Alerte seuil > 25%" : "Sous contrôle"}
            </div>
          </div>

          {/* Card 5: COD in Transit */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 backdrop-blur-xl shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>COD en Transit</span>
              <DollarSign className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 text-xl font-bold font-mono text-sky-400 tabular-nums truncate">
              <AnimatedNumber value={kpis.codInTransit} suffix=" MAD" />
            </div>
            <div className="mt-0.5 text-[10px] text-sky-500/80 font-mono">Étapes 1 à 4</div>
          </div>

          {/* Card 6: Real Net Profit */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-4 backdrop-blur-xl shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Bénéfice Net Réel</span>
              <Coins className="h-4 w-4 text-[#10B981]" />
            </div>
            <div className="mt-2 text-xl font-bold font-mono text-[#10B981] tabular-nums truncate">
              +<AnimatedNumber value={kpis.netProfitDelivered} suffix=" MAD" />
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500 font-mono">Commandes livrées</div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* VIEW CONTAINER: TABLE OR KANBAN                                      */}
        {/* ==================================================================== */}
        <AnimatePresence mode="wait">
          {viewMode === "TABLE" ? (
            <motion.div
              key="table"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <OrdersTable
                orders={orders}
                selectedBrand={selectedBrand}
                onSelectBrand={setSelectedBrand}
                onSelectOrder={handleSelectOrder}
                onUpdateStatus={handleUpdateStatus}
                onUpdateLivreur={handleUpdateLivreur}
                onMergeOrders={handleMergeOrders}
                onPrintThermalLabel={handleOpenThermal}
                duplicatePhoneMap={duplicatePhoneMap}
              />
            </motion.div>
          ) : (
            <motion.div
              key="kanban"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <OrdersKanban
                orders={orders}
                onSelectOrder={handleSelectOrder}
                onUpdateStatus={handleUpdateStatus}
                onMergeOrders={handleMergeOrders}
                duplicatePhoneMap={duplicatePhoneMap}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================================================================== */}
      {/* 360° ORDER DETAILS DRAWER (5 TABS)                                   */}
      {/* ==================================================================== */}
      <OrderDrawer
        order={selectedOrder}
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedOrder(null);
        }}
        onUpdateOrderNotes={(orderId, updatedNotes) => {
          setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, notes: updatedNotes } : o))
          );
        }}
        onOpenThermalLabel={handleOpenThermal}
      />

      {/* ==================================================================== */}
      {/* LIVE QR SCANNER MODAL (USB + Webcam Dual Mode)                        */}
      {/* ==================================================================== */}
      <QrScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={() => {
          refreshLiveOrders();
          showToast("Scan traité avec succès");
        }}
      />

      {/* ==================================================================== */}
      {/* THERMAL LABEL 100x150MM PRINT MODAL                                  */}
      {/* ==================================================================== */}
      <ThermalLabelModal
        isOpen={isThermalLabelOpen}
        onClose={() => {
          setIsThermalLabelOpen(false);
          setThermalOrder(null);
        }}
        order={
          thermalOrder
            ? {
                orderNumber: thermalOrder.id,
                trackingCode: thermalOrder.trackingNumber || thermalOrder.id,
                qrToken: (thermalOrder as unknown as { qrToken?: string }).qrToken || thermalOrder.id.replace("#", ""),
                brand: thermalOrder.brand || "MLAHFNA",
                carrier: thermalOrder.carrier,
                codAmountMAD: thermalOrder.price,
                createdAt: thermalOrder.date,
                customer: {
                  fullName: thermalOrder.customerName,
                  phone: thermalOrder.phone,
                  city: thermalOrder.city,
                  address: thermalOrder.addressDetails || `${thermalOrder.city}, Maroc`,
                },
                items: thermalOrder.items?.map((it) => ({
                  productName: it.name,
                  qty: it.quantity,
                  sku: it.sku,
                })),
              }
            : null
        }
      />

      {/* ==================================================================== */}
      {/* NEW ORDER MODAL                                                      */}
      {/* ==================================================================== */}
      <NewOrderModal
        isOpen={isNewOrderOpen}
        onClose={() => setIsNewOrderOpen(false)}
        onOrderCreated={() => {
          refreshLiveOrders();
          showToast("Nouvelle commande créée avec succès");
        }}
      />

      {/* ==================================================================== */}
      {/* QUARANTINE RETURNS AUDIT MODAL                                       */}
      {/* ==================================================================== */}
      <QuarantineAuditModal
        isOpen={isQuarantineOpen}
        onClose={() => setIsQuarantineOpen(false)}
        pendingAudits={[
          {
            id: "audit-01",
            orderId: "#11263497",
            orderNumber: "#11263497",
            sku: "MLH-MSS-70",
            qty: 1,
            condition: "PENDING",
            customerName: "Driss Al-Ghaouti",
            city: "Agadir",
            notes: "Refus à la livraison / Injoignable - Reçu au hub Agadir",
          },
        ]}
        onAuditResolved={() => {
          refreshLiveOrders();
          showToast("Audit de quarantaine enregistré");
        }}
      />
    </div>
  );
}
