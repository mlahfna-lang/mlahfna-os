import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  Package,
  Truck,
  MapPin,
  Phone,
  MessageCircle,
  Building2,
  RotateCcw,
} from "lucide-react";

interface TrackingPageProps {
  params: Promise<{ qrToken: string }>;
}

export default async function PublicTrackingPage({ params }: TrackingPageProps) {
  const { qrToken } = await params;

  const order = await prisma.order.findUnique({
    where: { qrToken },
    include: {
      customer: {
        select: {
          fullName: true,
          city: true,
          phone: true,
        },
      },
      items: {
        select: {
          productName: true,
          qty: true,
          sku: true,
        },
      },
      scanEvents: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!order) {
    notFound();
  }

  // Sanitized phone for customer privacy (e.g. +212 6 •••• 5479)
  const maskedPhone = order.customer.phone.replace(
    /(\+\d{3}|\d{2})(\d{2})\d{4}(\d{2})/,
    "$1 $2 •••• $3"
  );

  // Moroccan Status Stages Mapping (6 Stages)
  const stages = [
    { key: "A_CONFIRMER", label: "1. Commande Reçue", desc: "En attente de confirmation téléphonique" },
    { key: "CONFIRME", label: "2. Validée & Confirmée", desc: "Affectée à l'équipe logistique" },
    { key: "EMBALLE", label: "3. Colis Emballé & QR Scanné", desc: "Vérifié et étiqueté au centre WMS" },
    { key: "EN_TRANSIT", label: "4. En Transit Hub", desc: "Acheminement vers le hub régional" },
    { key: "EN_COURS", label: "5. En Cours de Distribution", desc: "Remis au livreur de tournée" },
    { key: "LIVRE", label: "6. Colis Livré & Encaissé", desc: "Remis en main propre au destinataire" },
  ];

  const getStageIndex = (status: string) => {
    switch (status) {
      case "A_CONFIRMER":
        return 0;
      case "CONFIRME":
        return 1;
      case "EMBALLE":
        return 2;
      case "EN_COURS":
        return order.driverName ? 4 : 3;
      case "REPORTE":
        return 4;
      case "LIVRE":
        return 5;
      default:
        return 1;
    }
  };

  const currentIdx = getStageIndex(order.status);
  const isReturned = order.status === "RETOURNE";

  // WhatsApp Support Link
  const supportPhone = "212661234567";
  const whatsappUrl = `https://wa.me/${supportPhone}?text=${encodeURIComponent(
    `Bonjour, je souhaite des informations sur le suivi de ma commande ${order.trackingCode} (${order.customer.fullName})`
  )}`;

  return (
    <main className="min-h-screen bg-[#0B0B0E] text-slate-100 p-4 sm:p-6 lg:p-10 flex flex-col items-center justify-center font-sans">
      {/* Background Gradients */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-[#FF3B1D]/10 blur-[130px]" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 rounded-full bg-[#FF3B1D]/5 blur-[140px]" />
      </div>

      <div className="relative z-10 w-full max-w-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#FF3B1D] text-xs font-mono font-semibold">
            <Building2 className="w-3.5 h-3.5" />
            <span>Mlahfna Holding • Suivi Logistique</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Suivi de Votre Commande
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-mono">
            Réf Colis : <strong className="text-white">{order.trackingCode}</strong>
          </p>
        </div>

        {/* Main Glassmorphic Tracking Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121216]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {/* Status Alert Banner */}
          {isReturned ? (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 p-4 flex items-center gap-3 text-rose-200">
              <RotateCcw className="w-6 h-6 text-rose-400 shrink-0" />
              <div>
                <h2 className="text-sm font-bold">Colis Retourné</h2>
                <p className="text-xs opacity-80">
                  Le colis n&apos;a pas pu être remis ou a été retourné à notre entrepôt.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase text-emerald-400 tracking-wider block font-bold">
                    Statut Actuel
                  </span>
                  <span className="text-base font-bold text-white">
                    {order.status === "LIVRE"
                      ? "Colis Livré avec Succès"
                      : order.status === "EN_COURS"
                      ? "Colis en Cours d'Acheminement"
                      : order.status === "EMBALLE"
                      ? "Colis Préparé & Prêt pour Expédition"
                      : "Commande Validée"}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 block">Montant COD</span>
                <span className="text-lg font-black font-mono text-[#FF3B1D]">
                  {Number(order.codAmountMAD).toLocaleString("fr-FR")} MAD
                </span>
              </div>
            </div>
          )}

          {/* Stepper Timeline */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider">
              Chronologie de Livraison (6 Étapes)
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/[0.08]">
              {stages.map((stage, idx) => {
                const isCompleted = idx <= currentIdx && !isReturned;
                const isCurrent = idx === currentIdx && !isReturned;

                return (
                  <div key={stage.key} className="relative flex items-start gap-4">
                    <span
                      className={`absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-mono font-bold transition-all ${
                        isCompleted
                          ? "bg-[#10B981] border-emerald-400 text-black shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                          : isCurrent
                          ? "bg-[#FF3B1D] border-[#FF3B1D] text-white animate-pulse"
                          : "bg-[#1A1A22] border-white/[0.08] text-slate-500"
                      }`}
                    >
                      {isCompleted ? "✓" : idx + 1}
                    </span>

                    <div className="space-y-0.5">
                      <p
                        className={`text-xs font-bold ${
                          isCompleted || isCurrent ? "text-white" : "text-slate-500"
                        }`}
                      >
                        {stage.label}
                      </p>
                      <p className="text-[11px] text-slate-400">{stage.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery & Destination Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/[0.08] text-xs">
            <div className="p-3.5 rounded-2xl bg-[#0B0B0E] border border-white/[0.08] space-y-1.5">
              <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">
                Destinataire
              </span>
              <div className="font-semibold text-white">{order.customer.fullName}</div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
                <Phone className="w-3 h-3 text-cyan-400" />
                <span>{maskedPhone}</span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[#FF3B1D]" />
                <span>Ville : {order.customer.city}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0F1320] border border-[#384358]/60 space-y-1.5">
              <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">
                Acheminement & Livreur
              </span>
              <div className="font-semibold text-white flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#FFA586]" />
                <span>{order.carrier.replace("_", " ")}</span>
              </div>
              {order.driverName && (
                <div className="text-[11px] text-slate-300">
                  Livreur : <strong>{order.driverName}</strong>
                </div>
              )}
              {order.driverPhone && (
                <a
                  href={`tel:${order.driverPhone}`}
                  className="text-[11px] text-sky-400 hover:underline flex items-center gap-1 font-mono"
                >
                  <Phone className="w-3 h-3" />
                  <span>Appeler le livreur ({order.driverPhone})</span>
                </a>
              )}
            </div>
          </div>

          {/* Items Summary */}
          <div className="p-3.5 rounded-2xl bg-[#0F1320] border border-[#384358]/60 text-xs space-y-2">
            <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold">
              Articles dans le colis
            </span>
            <div className="divide-y divide-slate-800">
              {order.items.map((it, idx) => (
                <div key={idx} className="py-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-white font-medium">{it.productName}</span>
                  </div>
                  <span className="font-mono text-slate-400">Qté : {it.qty}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons: WhatsApp Support */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Contacter le Support WhatsApp</span>
            </a>
            <Link
              href="/"
              className="py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold text-center transition-all"
            >
              Accueil Mlahfna
            </Link>
          </div>
        </div>

        {/* Security Footer */}
        <div className="text-center text-[11px] text-slate-500 font-mono">
          Système Sécurisé Mlahfna OS • Protection des Données Personnelles (Loi 09-08)
        </div>
      </div>
    </main>
  );
}
