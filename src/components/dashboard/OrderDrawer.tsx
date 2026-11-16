"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Phone,
  MessageCircle,
  Copy,
  Check,
  ShieldCheck,
  AlertTriangle,
  Clock,
  User,
  MapPin,
  Calendar,
  Send,
  FileText,
  BadgeAlert,
  Coins,
  Sparkles,
} from "lucide-react";
import type { Order, MoroccanOrderStatus, OrderNote } from "@/types/orders";

export interface OrderDrawerProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateOrderNotes?: (orderId: string, updatedNotes: OrderNote[]) => void;
}

// Inner drawer content reset via key={order.id}
function OrderDrawerContent({
  order,
  onClose,
  onUpdateOrderNotes,
}: {
  order: Order;
  onClose: () => void;
  onUpdateOrderNotes?: (orderId: string, updatedNotes: OrderNote[]) => void;
}) {
  const [newNoteText, setNewNoteText] = useState("");
  const [localNotes, setLocalNotes] = useState<OrderNote[]>(order.notes || []);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Status Badge Helper
  const getStatusBadge = (status: MoroccanOrderStatus) => {
    switch (status) {
      case "Livré":
      case "Payé":
        return {
          bg: "bg-emerald-500/15",
          text: "text-emerald-400",
          border: "border-emerald-500/30",
          dot: "bg-emerald-400",
        };
      case "Retourné":
      case "Refusé":
      case "Annulé":
        return {
          bg: "bg-rose-500/15",
          text: "text-rose-400",
          border: "border-rose-500/30",
          dot: "bg-rose-400",
        };
      case "Reporté":
      case "Injoignable":
      case "Boite Vocal":
      case "Reporté aujourd'hui":
        return {
          bg: "bg-amber-500/15",
          text: "text-amber-400",
          border: "border-amber-500/30",
          dot: "bg-amber-400",
        };
      case "En Cours":
      case "Ramassé":
        return {
          bg: "bg-sky-500/15",
          text: "text-sky-400",
          border: "border-sky-500/30",
          dot: "bg-sky-400",
        };
      case "Zone Non-couverte":
      default:
        return {
          bg: "bg-slate-500/15",
          text: "text-slate-400",
          border: "border-slate-500/30",
          dot: "bg-slate-400",
        };
    }
  };

  const statusStyle = getStatusBadge(order.status);

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(order.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    const newNote: OrderNote = {
      id: `note-${Date.now()}`,
      author: "Widad Belaaissoui (Agent Suivi)",
      role: "Superviseur COD",
      timestamp: "À l'instant",
      text: newNoteText.trim(),
    };

    const updated = [newNote, ...localNotes];
    setLocalNotes(updated);
    setNewNoteText("");

    if (onUpdateOrderNotes) {
      onUpdateOrderNotes(order.id, updated);
    }
  };

  return (
    <>
      {/* ============================================================ */}
      {/* SECTION A: HEADER                                           */}
      {/* ============================================================ */}
      <div className="p-5 sm:p-6 border-b border-[#384358]/80 bg-[#1B1E2F]/80 flex items-start justify-between gap-4 shrink-0">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-mono font-extrabold text-white tracking-tight">
              {order.id}
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold font-mono border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
              {order.status}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <Calendar className="w-3.5 h-3.5 text-[#FFA586]" />
            <span>{order.date}</span>
            <span className="text-slate-600">•</span>
            <span>{order.carrier}</span>
            {order.trackingNumber && (
              <>
                <span className="text-slate-600">•</span>
                <span className="text-[#FFA586]">{order.trackingNumber}</span>
              </>
            )}
          </div>
        </div>

        {/* Amount & Close Button */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
              Montant COD
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[#FFA586]">
              {order.price.toLocaleString()}{" "}
              <span className="text-sm font-sans font-medium text-slate-400">MAD</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl bg-[#1B1E2F] hover:bg-[#B51A2B] text-slate-400 hover:text-white transition cursor-pointer border border-[#384358] ml-1"
            title="Fermer le Drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* SCROLLABLE BODY */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 custom-scrollbar">
        {/* ============================================================ */}
        {/* SECTION B: CUSTOMER & RISK                                  */}
        {/* ============================================================ */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#1B1E2F]/80 border border-[#384358] space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs uppercase font-mono text-slate-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#FFA586]" />
                Informations Destinataire
              </div>
              <div className="text-base font-bold text-white">
                {order.customerName}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-[#FFA586] shrink-0" />
                <span>{order.city}</span>
                {order.addressDetails && (
                  <span className="text-slate-400 truncate max-w-xs">
                    — {order.addressDetails}
                  </span>
                )}
              </div>
            </div>

            {/* Risk Badge */}
            <div className="text-right shrink-0">
              {order.risk.level === "TRUSTED" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {order.risk.badgeText}
                </span>
              )}
              {order.risk.level === "MODERATE" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {order.risk.badgeText}
                </span>
              )}
              {order.risk.level === "HIGH_RISK" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
                  <BadgeAlert className="w-3.5 h-3.5" />
                  {order.risk.badgeText}
                </span>
              )}
              <div className="text-[10px] text-slate-400 font-mono mt-1">
                Score Fiabilité: {order.risk.scorePercent}%
              </div>
            </div>
          </div>

          {/* Direct Action Telephony & WhatsApp Buttons */}
          <div className="pt-3 border-t border-[#384358]/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-slate-200 font-bold tabular-nums">
                {order.phone}
              </span>
              <button
                type="button"
                onClick={handleCopyPhone}
                className="p-1.5 rounded-xl bg-[#242F49] hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                title="Copier le numéro"
              >
                {copiedPhone ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`tel:${order.phone}`}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-black transition border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Appeler</span>
              </a>

              <a
                href={`https://wa.me/212${order.phone.substring(1)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-xl bg-[#25D366]/20 hover:bg-[#25D366] text-[#25D366] hover:text-black transition border border-[#25D366]/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* SECTION C: FINANCIALS BREAKDOWN                             */}
        {/* ============================================================ */}
        <div className="space-y-2">
          <div className="text-xs uppercase font-mono text-slate-400 flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-[#FFA586]" />
            Rentabilité &amp; Économie de la Commande
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* COD Amount */}
            <div className="p-3.5 rounded-2xl bg-[#1B1E2F]/80 border border-[#384358]">
              <div className="text-[10px] text-slate-400 font-mono uppercase">
                Montant COD
              </div>
              <div className="text-base font-bold font-mono text-white tabular-nums mt-1">
                {order.financials.codAmount.toLocaleString()} MAD
              </div>
              <div className="text-[10px] text-slate-500 font-mono">100% Espèces</div>
            </div>

            {/* Shipping Fee */}
            <div className="p-3.5 rounded-2xl bg-[#1B1E2F]/80 border border-[#384358]">
              <div className="text-[10px] text-slate-400 font-mono uppercase">
                Frais Livraison
              </div>
              <div className="text-base font-bold font-mono text-rose-400 tabular-nums mt-1">
                -{order.financials.shippingFee} MAD
              </div>
              <div className="text-[10px] text-slate-500 font-mono">Transporteur</div>
            </div>

            {/* COGS */}
            <div className="p-3.5 rounded-2xl bg-[#1B1E2F]/80 border border-[#384358]">
              <div className="text-[10px] text-slate-400 font-mono uppercase">
                Coût Produit (COGS)
              </div>
              <div className="text-base font-bold font-mono text-amber-400 tabular-nums mt-1">
                -{order.financials.cogs} MAD
              </div>
              <div className="text-[10px] text-slate-500 font-mono">Prix Usine</div>
            </div>

            {/* Net Profit (Highlighted) */}
            <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 shadow-lg shadow-emerald-500/10">
              <div className="text-[10px] text-emerald-400 font-mono font-bold uppercase flex items-center justify-between">
                <span>Bénéfice Net</span>
                <Sparkles className="w-3 h-3 text-emerald-400" />
              </div>
              <div className="text-lg font-black font-mono text-emerald-300 tabular-nums mt-1">
                {order.financials.netProfit >= 0 ? "+" : ""}
                {order.financials.netProfit.toLocaleString()} MAD
              </div>
              <div className="text-[10px] text-emerald-400/80 font-mono">
                Marge:{" "}
                {order.financials.codAmount > 0
                  ? ((order.financials.netProfit / order.financials.codAmount) * 100).toFixed(0)
                  : 0}
                %
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* SECTION D: THE VISUAL TIMELINE                              */}
        {/* ============================================================ */}
        <div className="space-y-3">
          <div className="text-xs uppercase font-mono text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FFA586]" />
              Cycle de Vie &amp; Historique d&apos;Acheminement
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              {order.timeline.length} Événements
            </span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#1B1E2F]/80 border border-[#384358] relative">
            <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#384358]">
              {order.timeline.map((step, idx) => {
                const isCompleted = step.status === "completed";
                const isCurrent = step.status === "current";

                return (
                  <motion.div
                    key={step.id || idx}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="relative"
                  >
                    {/* Animated Node Circle */}
                    <div
                      className={`absolute -left-[27px] top-0.5 w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center ${
                        isCompleted
                          ? "bg-emerald-500 border-emerald-400 shadow-md shadow-emerald-500/30"
                          : isCurrent
                          ? "bg-[#FFA586] border-white shadow-lg shadow-[#FFA586]/40 animate-pulse"
                          : "bg-[#1B1E2F] border-slate-600"
                      }`}
                    >
                      {isCompleted && <Check className="w-2.5 h-2.5 text-black stroke-[3]" />}
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span
                          className={`text-xs font-bold font-sans ${
                            isCompleted
                              ? "text-slate-100"
                              : isCurrent
                              ? "text-[#FFA586]"
                              : "text-slate-400"
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {step.timestamp}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed font-sans">
                        {step.description}
                      </p>

                      {step.actor && (
                        <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                          Responsable: <span className="text-slate-300">{step.actor}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* SECTION E: INTERNAL NOTES                                   */}
        {/* ============================================================ */}
        <div className="space-y-3">
          <div className="text-xs uppercase font-mono text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#FFA586]" />
              Notes Internes &amp; Instructions Livreur
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              {localNotes.length} Notes
            </span>
          </div>

          {/* Add Note Form */}
          <form
            onSubmit={handleAddNote}
            className="p-4 rounded-2xl bg-[#1B1E2F]/80 border border-[#384358] space-y-3"
          >
            <textarea
              rows={2}
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              placeholder="Ajouter une instruction (ex: Le client préfère livraison après 18h, appeler avant de passer)..."
              className="w-full p-3 bg-[#242F49]/70 border border-[#384358] rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#FFA586] transition resize-none font-sans"
            />

            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-mono">
                Visible par les livreurs et agents de suivi
              </span>
              <button
                type="submit"
                disabled={!newNoteText.trim()}
                className="px-4 py-1.5 bg-[#B51A2B] hover:bg-[#B51A2B]/80 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-[#B51A2B]/20"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Ajouter Note</span>
              </button>
            </div>
          </form>

          {/* List of Previous Notes */}
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {localNotes.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#1B1E2F]/40 border border-[#384358]/50 text-center text-xs text-slate-500">
                Aucune note enregistrée pour cette commande.
              </div>
            ) : (
              localNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-3 rounded-xl bg-[#1B1E2F]/90 border border-[#384358]/80 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="font-bold text-[#FFA586]">{note.author}</span>
                    <span className="text-slate-500">{note.timestamp}</span>
                  </div>
                  <p className="text-slate-200 font-sans leading-relaxed text-xs">
                    {note.text}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* DRAWER FOOTER */}
      <div className="p-4 sm:p-5 border-t border-[#384358]/80 bg-[#1B1E2F]/90 flex items-center justify-between text-xs text-slate-400 font-mono shrink-0">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Audit Traçabilité Blockchain SHA-256</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 bg-[#384358] hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
        >
          Fermer
        </button>
      </div>
    </>
  );
}

export function OrderDrawer({
  order,
  isOpen,
  onClose,
  onUpdateOrderNotes,
}: OrderDrawerProps) {
  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!order) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* BACKDROP OVERLAY */}
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 cursor-pointer"
          />

          {/* DRAWER CONTAINER */}
          <motion.div
            key="drawer-panel"
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.5 }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed top-0 right-0 h-full w-full md:w-[48%] lg:w-[40%] max-w-2xl bg-[#242F49]/95 backdrop-blur-2xl border-l border-[#384358] shadow-2xl z-50 flex flex-col overflow-hidden text-slate-100"
          >
            <OrderDrawerContent
              key={order.id}
              order={order}
              onClose={onClose}
              onUpdateOrderNotes={onUpdateOrderNotes}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
