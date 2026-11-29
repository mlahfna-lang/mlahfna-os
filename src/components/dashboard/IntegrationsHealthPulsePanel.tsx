"use client";

import React, { useState } from "react";
import {
  Activity,
  MessageSquareCode,
  Megaphone,
  Webhook,
  ShieldCheck,
  Check,
  X,
} from "lucide-react";

interface ApiHealthNode {
  id: string;
  name: string;
  endpoint: string;
  latencyMs: number;
  uptime: string;
  status: "OPÉRATIONNEL" | "ACTIF";
  metricLabel: string;
  metricValue: string;
}

interface MakerCheckerAuditItem {
  auditId: string;
  actionTitle: string;
  brand: string;
  makerName: string;
  amountOrQty: string;
  timestamp: string;
  status: "EN_ATTENTE" | "APPROUVÉ" | "REJETÉ";
}

const API_HEALTH_NODES: ApiHealthNode[] = [
  {
    id: "meta-cloud",
    name: "Meta Cloud API (v21.0)",
    endpoint: "graph.facebook.com/whatsapp",
    latencyMs: 42,
    uptime: "99.98%",
    status: "OPÉRATIONNEL",
    metricLabel: "Messages / 24h",
    metricValue: "4,820",
  },
  {
    id: "whatsapp-bot",
    name: "WhatsApp Support Bot AI",
    endpoint: "api/webhooks/whatsapp",
    latencyMs: 68,
    uptime: "99.94%",
    status: "ACTIF",
    metricLabel: "Auto-Confirmations",
    metricValue: "78.4%",
  },
  {
    id: "meta-ads",
    name: "Meta Marketing / Ads API",
    endpoint: "ads/insights/campaigns",
    latencyMs: 95,
    uptime: "99.90%",
    status: "OPÉRATIONNEL",
    metricLabel: "Spend / ROAS",
    metricValue: "14,200 MAD • 4.6x",
  },
  {
    id: "carrier-webhooks",
    name: "Ozon & Digylog Webhooks",
    endpoint: "api/logistics/dispatch",
    latencyMs: 54,
    uptime: "99.97%",
    status: "OPÉRATIONNEL",
    metricLabel: "Événements Signés",
    metricValue: "1,543",
  },
];

const INITIAL_MAKER_CHECKER: MakerCheckerAuditItem[] = [
  {
    auditId: "AUD-9041",
    actionTitle: "Virement Trésorerie COD ➔ CIH Bank",
    brand: "MLAHFNA",
    makerName: "Salma B. (Finance)",
    amountOrQty: "148,500 MAD",
    timestamp: "Il y a 6 min",
    status: "EN_ATTENTE",
  },
  {
    auditId: "AUD-9042",
    actionTitle: "Entrée Lot Tissu Al-Mahjar (Ait Fkir Ali Ayoub)",
    brand: "MLAHFNA",
    makerName: "Omar K. (WMS)",
    amountOrQty: "+250 pcs (4.50m×1.50m)",
    timestamp: "Il y a 18 min",
    status: "EN_ATTENTE",
  },
  {
    auditId: "AUD-9039",
    actionTitle: "Déblocage Crédit B2B — Boutique Sahara",
    brand: "MUQAM",
    makerName: "Youssef F. (B2B)",
    amountOrQty: "64,200 MAD",
    timestamp: "Il y a 45 min",
    status: "APPROUVÉ",
  },
];

export function IntegrationsHealthPulsePanel() {
  const [auditItems, setAuditItems] = useState<MakerCheckerAuditItem[]>(INITIAL_MAKER_CHECKER);

  const handleAuditDecision = (auditId: string, decision: "APPROUVÉ" | "REJETÉ") => {
    setAuditItems((prev) =>
      prev.map((item) =>
        item.auditId === auditId ? { ...item, status: decision } : item
      )
    );
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Left: Live API & Webhooks Health Pulse */}
      <div className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 backdrop-blur-xl p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-[#5483B3]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#021024]/70 border border-[#5483B3]/30 text-[#C1E8FF]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white tracking-tight">
                Live API &amp; Webhooks Health Pulse
              </h3>
              <p className="text-xs text-[#7DA0CA] font-medium mt-0.5">
                Télémétrie Meta Cloud, WhatsApp Bot, Meta Ads ROAS &amp; Transporteurs
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#021024]/80 border border-[#5483B3]/30 px-3 py-1 text-[10px] font-mono font-bold text-[#C1E8FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5483B3] animate-ping" />
            ALL SYSTEMS LIVE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {API_HEALTH_NODES.map((node) => {
            const Icon =
              node.id === "whatsapp-bot"
                ? MessageSquareCode
                : node.id === "meta-ads"
                ? Megaphone
                : Webhook;
            return (
              <div
                key={node.id}
                className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 hover:border-[#5483B3]/50 p-4 transition-colors space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#052659]/80 border border-[#5483B3]/30 text-[#C1E8FF]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#C1E8FF]">{node.name}</p>
                      <p className="text-[10px] font-mono text-[#7DA0CA]">{node.endpoint}</p>
                    </div>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-[#5483B3] animate-pulse shrink-0 mt-1" />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#5483B3]/20 text-xs">
                  <div>
                    <p className="text-[10px] text-[#7DA0CA]">{node.metricLabel}</p>
                    <p dir="ltr" className="font-mono font-bold text-white tabular-nums mt-0.5">
                      {node.metricValue}
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <p dir="ltr" className="text-[11px] font-bold text-[#C1E8FF] tabular-nums">
                      {node.latencyMs}ms
                    </p>
                    <p dir="ltr" className="text-[10px] text-[#7DA0CA] tabular-nums">
                      {node.uptime}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Maker-Checker Dual-Approval Audit Widget */}
      <div className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 backdrop-blur-xl p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-[#5483B3]/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#021024]/70 border border-[#5483B3]/30 text-[#C1E8FF]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white tracking-tight">
                Audit Maker-Checker (Double Validation)
              </h3>
              <p className="text-xs text-[#7DA0CA] font-medium mt-0.5">
                Contrôle dual des transactions financières et mouvements WMS critiques
              </p>
            </div>
          </div>

          <span className="rounded-full bg-[#021024]/80 border border-[#5483B3]/30 px-2.5 py-1 text-[10px] font-mono font-bold text-[#C1E8FF]">
            {auditItems.filter((a) => a.status === "EN_ATTENTE").length} En Attente
          </span>
        </div>

        <div className="space-y-3">
          {auditItems.map((item) => (
            <div
              key={item.auditId}
              className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#5483B3]/50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] font-bold text-[#C1E8FF]">
                    {item.auditId}
                  </span>
                  <span className="rounded-full bg-[#052659]/80 border border-[#5483B3]/30 px-2 py-0.5 text-[10px] font-mono font-bold text-[#C1E8FF]">
                    {item.brand}
                  </span>
                  <span className="text-[10px] text-[#7DA0CA] font-mono">
                    {item.timestamp}
                  </span>
                </div>
                <p className="text-xs font-bold text-white">{item.actionTitle}</p>
                <div className="flex items-center gap-3 text-[11px] text-[#7DA0CA]">
                  <span>Maker: {item.makerName}</span>
                  <span>•</span>
                  <span dir="ltr" className="font-mono font-bold text-white tabular-nums">
                    {item.amountOrQty}
                  </span>
                </div>
              </div>

              {item.status === "EN_ATTENTE" ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAuditDecision(item.auditId, "APPROUVÉ")}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#5483B3] hover:bg-[#7DA0CA] px-3 py-1.5 text-xs font-bold text-white hover:text-[#021024] transition-colors cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approuver</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAuditDecision(item.auditId, "REJETÉ")}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#021024]/80 border border-[#5483B3]/40 hover:border-[#EF4444] px-2.5 py-1.5 text-xs font-bold text-[#C1E8FF] hover:text-[#EF4444] transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Rejeter</span>
                  </button>
                </div>
              ) : item.status === "APPROUVÉ" ? (
                <span className="inline-flex items-center rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-3 py-1 text-[10px] font-mono font-bold text-[#10B981] shrink-0">
                  {item.status}
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30 px-3 py-1 text-[10px] font-mono font-bold text-[#EF4444] shrink-0">
                  {item.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
