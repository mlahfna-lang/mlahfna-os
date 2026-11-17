"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutList,
  Columns3,
  ShoppingBag,
  RefreshCw,
  X,
  CheckCircle2,
  Clock,
  Truck,
  DollarSign,
} from "lucide-react";
import { OrdersTable, MOCK_ORDERS } from "@/components/dashboard/OrdersTable";
import { OrdersKanban } from "@/components/dashboard/OrdersKanban";
import { OrderDrawer } from "@/components/dashboard/OrderDrawer";
import type { Order, MoroccanOrderStatus } from "@/types/orders";

export default function UnifiedOrderHubPage() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [viewMode, setViewMode] = useState<"TABLE" | "KANBAN">("TABLE");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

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

  // Handle Order Status Update (Inline from Table or Drag-and-Drop from Kanban)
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

    // Update state: update primary and delete duplicate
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

  // KPI Calculations
  const kpis = useMemo(() => {
    const totalCount = orders.length;
    const toConfirmCount = orders.filter(
      (o) => o.status === "En Cours" || o.status === "Reporté" || o.status === "Injoignable"
    ).length;
    const inTransitCount = orders.filter((o) => o.status === "Ramassé").length;
    const deliveredCount = orders.filter(
      (o) => o.status === "Livré" || o.status === "Payé"
    ).length;
    const totalVolumeMad = orders.reduce((sum, o) => sum + o.price, 0);

    return { totalCount, toConfirmCount, inTransitCount, deliveredCount, totalVolumeMad };
  }, [orders]);

  return (
    <div className="min-h-screen bg-[#1B1E2F] p-4 lg:p-8 text-white space-y-6">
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
        {/* LIVE SYNC SLIDING BANNER (Framer Motion)                              */}
        {/* ==================================================================== */}
        <AnimatePresence>
          {showLiveBanner && (
            <motion.div
              initial={{ y: -25, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -25, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex items-center justify-between gap-4 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/15 via-[#242F49]/80 to-[#1B1E2F] p-3.5 px-5 shadow-xl backdrop-blur-xl"
            >
              <div className="flex items-center gap-3 text-xs">
                <span className="flex h-3 w-3 items-center justify-center">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                </span>
                <span className="font-semibold text-emerald-300">
                  3 Nouvelles commandes reçues à l&apos;instant
                </span>
                <span className="hidden sm:inline text-slate-400 font-mono text-[11px]">
                  • Synchronisation active avec le flux WhatsApp & E-Commerce
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    showToast("Flux de commandes actualisé");
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-3 py-1 text-[11px] font-mono font-bold text-emerald-200 hover:bg-emerald-500/30 transition-colors"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Rafraîchir</span>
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
        {/* HEADER SECTION (Title, View Toggle & Actions)                        */}
        {/* ==================================================================== */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FFA586]/20 bg-[#FFA586]/10 text-[#FFA586]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white lg:text-3xl">
                  Unified Order Hub
                </h1>
                <p className="text-xs text-slate-400">
                  Pilotage centralisé COD Maroc • Table TanStack & Kanban DND-Kit
                </p>
              </div>
            </div>
          </div>

          {/* View Toggle: Table vs Kanban */}
          <div className="flex items-center gap-2 rounded-2xl border border-[#384358] bg-[#242F49]/80 p-1.5 shadow-xl backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setViewMode("TABLE")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                viewMode === "TABLE"
                  ? "bg-[#FFA586] text-[#1B1E2F] shadow-lg shadow-[#FFA586]/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <LayoutList className="h-4 w-4" />
              <span>Vue Tableau</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("KANBAN")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                viewMode === "KANBAN"
                  ? "bg-[#FFA586] text-[#1B1E2F] shadow-lg shadow-[#FFA586]/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Columns3 className="h-4 w-4" />
              <span>Vue Kanban</span>
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* KPI SUMMARY CARDS                                                    */}
        {/* ==================================================================== */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div className="rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Commandes</span>
              <ShoppingBag className="h-4 w-4 text-slate-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-white">
              {kpis.totalCount}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">Flux actif Maroc</div>
          </div>

          <div className="rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>À Confirmer</span>
              <Clock className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-amber-400">
              {kpis.toConfirmCount}
            </div>
            <div className="mt-0.5 text-[11px] text-amber-500/80">En attente appel/validation</div>
          </div>

          <div className="rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>En Livraison</span>
              <Truck className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-sky-400">
              {kpis.inTransitCount}
            </div>
            <div className="mt-0.5 text-[11px] text-sky-500/80">Remis aux transporteurs</div>
          </div>

          <div className="rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Livrées / Payées</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-emerald-400">
              {kpis.deliveredCount}
            </div>
            <div className="mt-0.5 text-[11px] text-emerald-500/80">Encaissements validés</div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-3xl border border-[#384358] bg-[#242F49]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Volume COD Total</span>
              <DollarSign className="h-4 w-4 text-[#FFA586]" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono text-[#FFA586] tabular-nums">
              {kpis.totalVolumeMad.toLocaleString("fr-FR")}{" "}
              <span className="text-xs font-normal">MAD</span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">Chiffre d&apos;affaires brut</div>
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
                onSelectOrder={handleSelectOrder}
                onUpdateStatus={handleUpdateStatus}
                onUpdateLivreur={handleUpdateLivreur}
                onMergeOrders={handleMergeOrders}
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
      {/* ORDER 360 DETAILS DRAWER                                             */}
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
      />
    </div>
  );
}
