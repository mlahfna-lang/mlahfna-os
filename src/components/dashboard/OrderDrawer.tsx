"use client";

import React, { useState, useEffect, useTransition } from "react";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import {
  X,
  MessageCircle,
  Copy,
  Check,
  ShieldCheck,
  Clock,
  Send,
  FileText,
  Coins,
  QrCode,
  Printer,
  CheckCircle2,
  Package,
} from "lucide-react";
import type { Order, OrderNote } from "@/types/orders";
import { reconcileOrderDeliveredPaidAction } from "@/actions/orders";

export interface OrderDrawerProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateOrderNotes?: (orderId: string, updatedNotes: OrderNote[]) => void;
  onOpenThermalLabel?: (order: Order) => void;
}

type DrawerTab = "APERÇU" | "QR_CODE" | "CLIENT_RISK" | "CASH_BARRIER" | "WHATSAPP";

function OrderDrawerContent({
  order,
  onClose,
  onUpdateOrderNotes,
  onOpenThermalLabel,
}: {
  order: Order;
  onClose: () => void;
  onUpdateOrderNotes?: (orderId: string, updatedNotes: OrderNote[]) => void;
  onOpenThermalLabel?: (order: Order) => void;
}) {
  const [activeTab, setActiveTab] = useState<DrawerTab>("APERÇU");
  const [newNoteText, setNewNoteText] = useState("");
  const [localNotes, setLocalNotes] = useState<OrderNote[]>(order.notes || []);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedTrackLink, setCopiedTrackLink] = useState(false);
  const [qrSvgUrl, setQrSvgUrl] = useState("");
  const [isReconciling, startReconcile] = useTransition();
  const [reconciled, setReconciled] = useState(
    order.paymentStatus === "Encaissé" || order.status === "Payé" || order.status === "Livré"
  );

  // Generate QR code data URL
  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://mlahfna.ma";
    const qrToken = (order as unknown as { qrToken?: string }).qrToken || order.id.replace("#", "");
    const trackUrl = `${origin}/track/${qrToken}`;

    QRCode.toDataURL(trackUrl, {
      width: 220,
      margin: 1,
      color: { dark: "#000000", light: "#FFFFFF" },
    })
      .then(setQrSvgUrl)
      .catch(() => {});
  }, [order]);

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(order.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleCopyTrackLink = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://mlahfna.ma";
    const qrToken = (order as unknown as { qrToken?: string }).qrToken || order.id.replace("#", "");
    navigator.clipboard.writeText(`${origin}/track/${qrToken}`);
    setCopiedTrackLink(true);
    setTimeout(() => setCopiedTrackLink(false), 2000);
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

  const handleReconcilePaid = () => {
    startReconcile(async () => {
      await reconcileOrderDeliveredPaidAction({
        orderId: order.id,
        bankRef: "Virement CIH Agence Centrale",
      });
      setReconciled(true);
    });
  };

  // WhatsApp Darija message templates
  const clientFirstName = order.customerName.split(" ")[0] || "Lalla/Sidi";
  const darijaTemplates = [
    {
      title: "1. Confirmation Commande",
      text: `السلام عليكم ${clientFirstName}، معاك فريق ملحفنة. بغينا نأكدوا معاك الطلبية رقم ${order.id} ديالك (${order.price} درهم) اللي غتوصلك لـ ${order.city}. واش العنوان مزيان؟ شكراً بزاف.`,
    },
    {
      title: "2. Suivi Livreur (Colis Sorti)",
      text: `السلام عليكم ${clientFirstName}، الكولية ديالك رقم ${order.id} راها مع الليفور دابا فـ ${order.city}. غادي يتصل بيك فالرقم ديالك ${order.phone}. المبلغ اللي غادي تخلص هو ${order.price} درهم. بالصحة والراحة!`,
    },
    {
      title: "3. Relance Client Injoignable / Reporté",
      text: `السلام عليكم ${clientFirstName}، الليفور حاول يتصل بيك بخصوص طلبية ملحفنة ${order.id} ولكن التلفون ما جاوبش. عفاك وقتاش يناسبك يوصلها ليك؟ حنا فالخدمة.`,
    },
  ];

  const handleSendWhatsAppTemplate = (msg: string) => {
    const cleanPhone = order.phone.replace(/\D/g, "");
    const intlPhone = cleanPhone.startsWith("0") ? `212${cleanPhone.slice(1)}` : cleanPhone;
    window.open(`https://wa.me/${intlPhone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="flex flex-col h-full bg-[#0D111E] text-white">
      {/* ============================================================ */}
      {/* DRAWER TOP BAR                                               */}
      {/* ============================================================ */}
      <div className="p-5 border-b border-[#384358]/80 bg-[#161B2C] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-[#FFA586]/15 border border-[#FFA586]/30 flex items-center justify-center text-[#FFA586]">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold font-mono text-white tracking-wide">
                {order.id}
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-800 text-[#FFA586] border border-slate-700">
                {order.status}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Destination : <strong className="text-slate-200">{order.city}</strong> • {order.carrier}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right mr-2 font-mono">
            <span className="text-[10px] text-slate-400 block uppercase">Montant COD</span>
            <span className="text-xl font-black text-[#FFA586]">
              {order.price.toLocaleString("fr-FR")} MAD
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 5-TAB NAVIGATION BAR                                         */}
      {/* ============================================================ */}
      <div className="flex items-center gap-1 px-4 py-2 bg-[#121624] border-b border-[#384358]/80 overflow-x-auto text-xs font-mono shrink-0">
        {[
          { id: "APERÇU", label: "1. Aperçu & Articles" },
          { id: "QR_CODE", label: "2. QR Code & Suivi" },
          { id: "CLIENT_RISK", label: "3. Client & Risque IA" },
          { id: "CASH_BARRIER", label: "4. Cash Barrier (5 St.)" },
          { id: "WHATSAPP", label: "5. WhatsApp & Suivi" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as DrawerTab)}
            className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-[#FFA586] text-[#0D111E] font-bold shadow"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ============================================================ */}
      {/* TAB CONTENT (Scrollable)                                     */}
      {/* ============================================================ */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar text-xs">
        {/* TAB 1: APERÇU & ARTICLES */}
        {activeTab === "APERÇU" && (
          <div className="space-y-4">
            {/* Articles List */}
            <div className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-3">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-[#FFA586]" />
                Articles commandés
              </span>

              <div className="divide-y divide-slate-800">
                {order.items && order.items.length > 0 ? (
                  order.items.map((it) => (
                    <div key={it.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-white">{it.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          SKU: <span className="text-[#FFA586]">{it.sku}</span> • Qté: {it.quantity}
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="font-bold text-white">
                          {it.totalPriceMad.toLocaleString("fr-FR")} MAD
                        </div>
                        <div className="text-[10px] text-slate-500">
                          ({it.unitPriceMad} MAD / unité)
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-3 text-slate-400 text-center">
                    Mlahfa Ghaz Ghlid Bleu Indigo (1 unité)
                  </div>
                )}
              </div>
            </div>

            {/* Financial P&L Margin Breakdown */}
            <div className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-3">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#FFA586]" />
                Rentabilité &amp; Marge Nette Réelle
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-center">
                <div className="p-2.5 rounded-xl bg-[#0F1320] border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Montant COD</span>
                  <span className="text-sm font-bold text-white">
                    {order.financials?.codAmount || order.price} MAD
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0F1320] border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Coût Produit (COGS)</span>
                  <span className="text-sm font-bold text-amber-400">
                    -{order.financials?.cogs || 220} MAD
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0F1320] border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Frais Transport</span>
                  <span className="text-sm font-bold text-rose-400">
                    -{order.financials?.shippingFee || 35} MAD
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40">
                  <span className="text-[10px] text-emerald-400 block font-bold">Bénéfice Net</span>
                  <span className="text-base font-black text-emerald-300">
                    +{order.financials?.netProfit || (order.price - 255)} MAD
                  </span>
                </div>
              </div>
            </div>

            {/* Timeline Preview */}
            <div className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-2">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FFA586]" />
                Derniers Événements Logistiques
              </span>
              <div className="space-y-2 font-mono text-[11px] text-slate-400">
                {order.timeline?.map((step, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-800/60">
                    <span className="text-slate-200">{step.title}</span>
                    <span>{step.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: QR CODE & SUIVI */}
        {activeTab === "QR_CODE" && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-[#161B2A] border border-[#384358] flex flex-col items-center justify-center text-center space-y-3">
              <div className="p-3 bg-white rounded-2xl shadow-xl">
                {qrSvgUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrSvgUrl} alt="QR Code" className="w-40 h-40 object-contain" />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center text-black">
                    <QrCode className="w-16 h-16" />
                  </div>
                )}
              </div>

              <div>
                <span className="text-[10px] font-mono text-slate-400 block">QR Token Unique</span>
                <span className="font-mono text-sm font-bold text-[#FFA586]">
                  {(order as unknown as { qrToken?: string }).qrToken || order.id}
                </span>
              </div>

              <div className="flex gap-2 w-full pt-2">
                <button
                  type="button"
                  onClick={() => onOpenThermalLabel?.(order)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#B51A2B] to-[#FFA586] text-white font-bold flex items-center justify-center gap-2 shadow cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimer Étiquette 100×150mm</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyTrackLink}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-[11px] flex items-center gap-1.5"
                >
                  {copiedTrackLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedTrackLink ? "Copié !" : "Lien Public"}</span>
                </button>
              </div>
            </div>

            {/* AI-CCTV Packing Clip */}
            <div className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-2">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Vérification Vidéo AI-CCTV Emballage
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Chaque colis est enregistré et horodaté par les caméras du quai d&apos;emballage WMS pour garantir l&apos;intégrité des articles expédiés.
              </p>
              <div className="p-2.5 rounded-xl bg-[#0B0F19] border border-slate-800 text-[11px] font-mono text-slate-300 flex items-center justify-between">
                <span>Clip ID : CLIP-20261116-WMS01</span>
                <span className="text-emerald-400 font-bold">Vérifié Intact</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CLIENT & RISQUE IA */}
        {activeTab === "CLIENT_RISK" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white text-sm">{order.customerName}</h3>
                  <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                    <span>{order.phone} • {order.city}</span>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="text-slate-500 hover:text-slate-300 transition-colors p-0.5 rounded"
                      title="Copier le numéro"
                    >
                      {copiedPhone ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full font-mono text-xs font-bold border ${
                    order.risk?.level === "TRUSTED"
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                      : order.risk?.level === "HIGH_RISK"
                      ? "bg-rose-500/20 border-rose-500/40 text-rose-300"
                      : "bg-amber-500/20 border-amber-500/40 text-amber-300"
                  }`}
                >
                  Score IA: {order.customerRiskScore || order.risk?.scorePercent || 90}%
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-center pt-2">
                <div className="p-2.5 rounded-xl bg-[#0F1320]">
                  <span className="text-[10px] text-slate-400 block">Commandes</span>
                  <span className="text-sm font-bold text-white">
                    {order.risk?.previousOrdersCount || 5}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0F1320]">
                  <span className="text-[10px] text-slate-400 block">Livrées</span>
                  <span className="text-sm font-bold text-emerald-400">
                    {order.risk?.successfulDeliveriesCount || 5}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0F1320]">
                  <span className="text-[10px] text-slate-400 block">Retours</span>
                  <span className="text-sm font-bold text-rose-400">
                    {order.risk?.returnsCount || 0}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <a
                  href={`tel:${order.phone}`}
                  className="flex-1 py-2 rounded-xl bg-sky-600/20 border border-sky-500/40 text-sky-300 font-bold text-center"
                >
                  Appeler Client
                </a>
                <a
                  href={`https://wa.me/212${order.phone.replace(/\D/g, "").slice(1)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold text-center"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CASH BARRIER & COMPTA */}
        {activeTab === "CASH_BARRIER" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-4">
              <span className="text-xs font-bold text-white flex items-center justify-between">
                <span>Barrière de Sécurité COD (5 Étapes)</span>
                <span className="text-[10px] font-mono text-emerald-400">Audit CGNC 5141</span>
              </span>

              {/* Visual 5-Stage Stepper */}
              <div className="space-y-2">
                {[
                  { stage: "Stage 1", name: "Client a Payé en Espèces", completed: true },
                  { stage: "Stage 2", name: "En Main Propre du Livreur", completed: true },
                  { stage: "Stage 3", name: "Dépôt Agence Transporteur", completed: order.status === "Livré" || order.status === "Payé" },
                  { stage: "Stage 4", name: "Virement Bancaire CIH Reçu", completed: reconciled },
                  { stage: "Stage 5", name: "Rapprochement Trésorerie Clôturé", completed: reconciled },
                ].map((st, i) => (
                  <div
                    key={i}
                    className={`p-2.5 rounded-xl border flex items-center justify-between font-mono text-[11px] ${
                      st.completed
                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
                        : "bg-[#0F1320] border-slate-800 text-slate-500"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${st.completed ? "bg-emerald-400" : "bg-slate-600"}`} />
                      <strong>{st.stage} :</strong> {st.name}
                    </span>
                    <span>{st.completed ? "VALIDÉ ✓" : "EN ATTENTE"}</span>
                  </div>
                ))}
              </div>

              {!reconciled && (
                <button
                  type="button"
                  onClick={handleReconcilePaid}
                  disabled={isReconciling}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Marquer Encaissé &amp; Rapproché en Trésorerie</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: WHATSAPP & SUIVI */}
        {activeTab === "WHATSAPP" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-3">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                Modèles WhatsApp Darija (1 Clic)
              </span>

              <div className="space-y-2.5">
                {darijaTemplates.map((tpl, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-[#0F1320] border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white text-[11px]">{tpl.title}</span>
                      <button
                        type="button"
                        onClick={() => handleSendWhatsAppTemplate(tpl.text)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>Envoyer</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-300 font-arabic leading-relaxed">
                      {tpl.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes Section */}
            <div className="p-4 rounded-2xl bg-[#161B2A] border border-[#384358] space-y-3">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#FFA586]" />
                Notes &amp; Consignes Internes
              </span>

              <form onSubmit={handleAddNote} className="space-y-2">
                <textarea
                  rows={2}
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Ajouter une instruction interne..."
                  className="w-full p-2.5 rounded-xl bg-[#0B0F19] border border-slate-800 text-white text-xs focus:border-[#FFA586] focus:outline-none resize-none"
                />
                <button
                  type="submit"
                  disabled={!newNoteText.trim()}
                  className="px-3 py-1.5 rounded-xl bg-[#B51A2B] text-white text-xs font-bold disabled:opacity-50"
                >
                  Enregistrer Note
                </button>
              </form>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {localNotes.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl bg-[#0B0F19] text-[11px]">
                    <div className="flex justify-between text-slate-400 font-mono text-[10px] mb-1">
                      <span className="text-white font-semibold">{n.author}</span>
                      <span>{n.timestamp}</span>
                    </div>
                    <p className="text-slate-300">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderDrawer({
  order,
  isOpen,
  onClose,
  onUpdateOrderNotes,
  onOpenThermalLabel,
}: OrderDrawerProps) {
  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="w-full max-w-xl h-full shadow-2xl border-l border-[#384358]"
      >
        <OrderDrawerContent
          key={order.id}
          order={order}
          onClose={onClose}
          onUpdateOrderNotes={onUpdateOrderNotes}
          onOpenThermalLabel={onOpenThermalLabel}
        />
      </motion.div>
    </div>
  );
}
