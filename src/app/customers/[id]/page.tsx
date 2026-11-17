import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  MapPin,
  Phone,
  ArrowLeft,
  ShoppingBag,
  ExternalLink,
  MessageCircle,
} from "lucide-react";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        include: {
          items: true,
        },
      },
    },
  });

  if (!customer) {
    notFound();
  }

  const successRate =
    customer.totalOrders > 0
      ? Math.round((customer.deliveredCount / customer.totalOrders) * 100)
      : 0;

  const whatsappUrl = `https://wa.me/${customer.phone.replace(/\D/g, "")}`;

  return (
    <div className="min-h-screen bg-[#121418] p-4 sm:p-6 lg:p-8 text-white space-y-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Breadcrumb / Back button */}
        <div className="flex items-center justify-between">
          <Link
            href="/customers"
            className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à l&apos;annuaire clients</span>
          </Link>

          <Link
            href="/orders"
            className="px-3 py-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] text-xs font-semibold text-slate-300 hover:text-white"
          >
            Hub Commandes
          </Link>
        </div>

        {/* Customer 360 Header Card */}
        <div className="rounded-2xl border border-white/15 bg-[#121418]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#EF4444] to-[#DC2626] flex items-center justify-center text-white text-2xl font-black shrink-0 shadow-lg shadow-[#EF4444]/25">
                {customer.fullName ? customer.fullName.charAt(0).toUpperCase() : "C"}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold text-white">
                    {customer.fullName || "Client Particulier"}
                  </h1>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${
                      customer.riskTier === "VIP"
                        ? "bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]"
                        : customer.riskTier === "BLACKLISTED"
                        ? "bg-[#F43F5E]/20 border-[#F43F5E]/50 text-[#F43F5E]"
                        : "bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]"
                    }`}
                  >
                    Tier : {customer.riskTier} ({customer.riskScore}% Risque)
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap font-mono">
                  <span className="flex items-center gap-1 text-[#EF4444]">
                    <Phone className="w-3.5 h-3.5" />
                    {customer.phone}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-[#EF4444]" />
                    {customer.city}
                  </span>
                  {customer.iceNumber && (
                    <>
                      <span>•</span>
                      <span>ICE: {customer.iceNumber}</span>
                    </>
                  )}
                </div>

                <p className="text-xs text-slate-400 pt-1">{customer.address}</p>
              </div>
            </div>

            {/* Quick Contact Buttons */}
            <div className="flex items-center gap-2 self-start">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`tel:${customer.phone}`}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EF4444] hover:bg-[#EF4444] text-white text-xs font-bold shadow"
              >
                <Phone className="w-4 h-4" />
                <span>Appeler</span>
              </a>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[#384358]/60 text-center font-mono">
            <div className="p-3 rounded-2xl bg-[#0F1320]">
              <span className="text-[10px] text-slate-400 uppercase block">Total Commandes</span>
              <span className="text-xl font-bold text-white">{customer.totalOrders}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#0F1320]">
              <span className="text-[10px] text-slate-400 uppercase block">Livrées avec succès</span>
              <span className="text-xl font-bold text-emerald-400">
                {customer.deliveredCount} ({successRate}%)
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-[#0F1320]">
              <span className="text-[10px] text-slate-400 uppercase block">Colis Retournés</span>
              <span className="text-xl font-bold text-rose-400">{customer.returnedCount}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#0F1320]">
              <span className="text-[10px] text-slate-400 uppercase block">Total Dépensé</span>
              <span className="text-xl font-bold text-[#EF4444]">
                {Number(customer.totalSpentMAD).toLocaleString("fr-FR")} MAD
              </span>
            </div>
          </div>
        </div>

        {/* Orders History Across All Brands */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#EF4444]" />
            <span>Historique des Commandes Multi-Marques ({customer.orders.length})</span>
          </h2>

          <div className="space-y-3">
            {customer.orders.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[#161B2A]/90 border border-[#384358] text-slate-400 text-xs">
                Aucune commande enregistrée pour ce client.
              </div>
            ) : (
              customer.orders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#161B2A]/90 border border-[#384358] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-500 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white text-xs">
                        {order.orderNumber}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-[#EF4444] font-mono border border-slate-700">
                        {order.brand}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                        {order.status}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 font-mono">
                      {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" • "}
                      Réf: {order.trackingCode}
                    </div>

                    <div className="text-xs text-slate-300">
                      {order.items.map((it) => `${it.qty}x ${it.productName}`).join(", ")}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="text-right font-mono">
                      <span className="text-xs font-bold text-[#EF4444] block">
                        {Number(order.codAmountMAD).toLocaleString("fr-FR")} MAD
                      </span>
                      <span className="text-[10px] text-slate-400">{order.paymentStatus}</span>
                    </div>

                    <Link
                      href={`/track/${order.qrToken}`}
                      target="_blank"
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Page de suivi client"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
