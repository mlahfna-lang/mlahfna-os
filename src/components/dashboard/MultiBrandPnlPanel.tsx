"use client";

import React, { useState } from "react";
import { Landmark, Users, TrendingUp, Truck, Award } from "lucide-react";

interface BrandPnlRow {
  brandCode: string;
  brandName: string;
  carrier: "Ozon Express" | "Digylog" | "Mixte (Ozon / Digylog)";
  deliveredOrders: number;
  grossCodMad: number;
  shippingFeeTotalMad: number;
  cogsMad: number;
  netProfitMad: number;
  marginPercent: number;
}

interface TeamAgentMetric {
  agentId: string;
  name: string;
  role: "Confirmation" | "Suivi Livraison";
  brandFocus: string;
  confirmedOrders: number;
  confirmationRate: number;
  deliveryRate: number;
  commissionEligibleMad: number;
}

const BRAND_PNL_DATA: BrandPnlRow[] = [
  {
    brandCode: "MLH-01",
    brandName: "MLAHFNA",
    carrier: "Ozon Express",
    deliveredOrders: 612,
    grossCodMad: 298400,
    shippingFeeTotalMad: 30600,
    cogsMad: 118500,
    netProfitMad: 149300,
    marginPercent: 50.0,
  },
  {
    brandCode: "MQM-02",
    brandName: "MUQAM",
    carrier: "Digylog",
    deliveredOrders: 284,
    grossCodMad: 170400,
    shippingFeeTotalMad: 14200,
    cogsMad: 72100,
    netProfitMad: 84100,
    marginPercent: 49.4,
  },
  {
    brandCode: "SBR-03",
    brandName: "SABR",
    carrier: "Ozon Express",
    deliveredOrders: 240,
    grossCodMad: 96000,
    shippingFeeTotalMad: 12000,
    cogsMad: 41000,
    netProfitMad: 43000,
    marginPercent: 44.8,
  },
  {
    brandCode: "REM-04",
    brandName: "LE REEM",
    carrier: "Digylog",
    deliveredOrders: 196,
    grossCodMad: 112800,
    shippingFeeTotalMad: 9800,
    cogsMad: 48600,
    netProfitMad: 54400,
    marginPercent: 48.2,
  },
  {
    brandCode: "DOU-05",
    brandName: "DÔU",
    carrier: "Mixte (Ozon / Digylog)",
    deliveredOrders: 168,
    grossCodMad: 84000,
    shippingFeeTotalMad: 8400,
    cogsMad: 35200,
    netProfitMad: 40400,
    marginPercent: 48.1,
  },
  {
    brandCode: "ARZ-06",
    brandName: "ARZI",
    carrier: "Ozon Express",
    deliveredOrders: 132,
    grossCodMad: 59400,
    shippingFeeTotalMad: 6600,
    cogsMad: 25100,
    netProfitMad: 27700,
    marginPercent: 46.6,
  },
  {
    brandCode: "CRV-07",
    brandName: "CERVID",
    carrier: "Digylog",
    deliveredOrders: 118,
    grossCodMad: 64900,
    shippingFeeTotalMad: 5900,
    cogsMad: 28400,
    netProfitMad: 30600,
    marginPercent: 47.1,
  },
];

const TEAM_PERFORMANCE: TeamAgentMetric[] = [
  {
    agentId: "AGT-101",
    name: "Salma Benjelloun",
    role: "Confirmation",
    brandFocus: "MLAHFNA • SABR",
    confirmedOrders: 412,
    confirmationRate: 86.4,
    deliveryRate: 91.2,
    commissionEligibleMad: 8240,
  },
  {
    agentId: "AGT-102",
    name: "Youssef El Fassi",
    role: "Suivi Livraison",
    brandFocus: "MUQAM • LE REEM",
    confirmedOrders: 348,
    confirmationRate: 82.1,
    deliveryRate: 89.5,
    commissionEligibleMad: 6960,
  },
  {
    agentId: "AGT-103",
    name: "Khadija Ouali",
    role: "Confirmation",
    brandFocus: "DÔU • ARZI • CERVID",
    confirmedOrders: 295,
    confirmationRate: 80.5,
    deliveryRate: 87.8,
    commissionEligibleMad: 5900,
  },
];

export function MultiBrandPnlPanel() {
  const [activeTab, setActiveTab] = useState<"PNL" | "TEAM">("PNL");

  const totalGrossCod = BRAND_PNL_DATA.reduce((sum, b) => sum + b.grossCodMad, 0);
  const totalShipping = BRAND_PNL_DATA.reduce((sum, b) => sum + b.shippingFeeTotalMad, 0);
  const totalNetProfit = BRAND_PNL_DATA.reduce((sum, b) => sum + b.netProfitMad, 0);

  return (
    <div className="rounded-2xl bg-[#052659]/80 border border-[#5483B3]/25 p-6 shadow-xl space-y-5 backdrop-blur-xl">
      {/* Header + Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#5483B3]/20">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5483B3]/20 border border-[#5483B3]/40 text-[#C1E8FF]">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#C1E8FF] tracking-tight">
              P&amp;L Multi-Marques &amp; Performance Équipe
            </h3>
            <p className="text-xs text-[#7DA0CA] mt-0.5">
              Consolidation COD (7 marques) • Frais fixes 50 MAD/colis (Ozon Express &amp; Digylog)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-[#021024]/70 border border-[#5483B3]/25 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("PNL")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "PNL"
                ? "bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/25"
                : "text-[#7DA0CA] hover:text-white"
            }`}
          >
            P&amp;L 7 Marques
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("TEAM")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeTab === "TEAM"
                ? "bg-[#5483B3] text-white shadow-md shadow-[#5483B3]/25"
                : "text-[#7DA0CA] hover:text-white"
            }`}
          >
            Performance Équipe
          </button>
        </div>
      </div>

      {/* Consolidated Financial Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 p-4">
          <p className="text-xs text-[#7DA0CA]">COD Brut Encaissé (7 Marques)</p>
          <p dir="ltr" className="text-xl font-black font-mono text-white tabular-nums mt-1">
            {totalGrossCod.toLocaleString("fr-FR")} MAD
          </p>
        </div>
        <div className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/20 p-4">
          <p className="text-xs text-[#7DA0CA] flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-[#5483B3]" />
            <span>Coûts Livraison (50 MAD fixe)</span>
          </p>
          <p dir="ltr" className="text-xl font-black font-mono text-white tabular-nums mt-1">
            {totalShipping.toLocaleString("fr-FR")} MAD
          </p>
        </div>
        <div className="rounded-xl bg-[#021024]/70 border border-[#5483B3]/30 p-4">
          <p className="text-xs text-[#7DA0CA] flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Bénéfice Net Holding</span>
          </p>
          <p dir="ltr" className="text-xl font-black font-mono text-[#10B981] tabular-nums mt-1">
            +{totalNetProfit.toLocaleString("fr-FR")} MAD
          </p>
        </div>
      </div>

      {activeTab === "PNL" ? (
        <div className="overflow-x-auto rounded-xl border border-[#5483B3]/25 bg-[#021024]/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#5483B3]/20 text-[11px] font-mono uppercase tracking-wider text-[#7DA0CA] bg-[#021024]/95">
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Marque</th>
                <th className="px-4 py-3">Partenaire Logistique</th>
                <th className="px-4 py-3">Colis Livrés</th>
                <th className="px-4 py-3">COD Brut</th>
                <th className="px-4 py-3">Livraison (50 MAD)</th>
                <th className="px-4 py-3">Bénéfice Net</th>
                <th className="px-4 py-3">Marge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#5483B3]/15 text-xs">
              {BRAND_PNL_DATA.map((row) => (
                <tr
                  key={row.brandCode}
                  className="even:bg-[#021024]/40 odd:bg-transparent hover:bg-[#5483B3]/10 transition-colors"
                >
                  <td className="px-4 py-3 font-mono font-bold text-[#C1E8FF] whitespace-nowrap">
                    {row.brandCode}
                  </td>
                  <td className="px-4 py-3 font-bold text-white whitespace-nowrap">
                    {row.brandName}
                  </td>
                  <td className="px-4 py-3 text-[#7DA0CA] whitespace-nowrap">
                    {row.carrier}
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums">
                    {row.deliveredOrders}
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums whitespace-nowrap">
                    {row.grossCodMad.toLocaleString("fr-FR")} MAD
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono text-[#7DA0CA] tabular-nums whitespace-nowrap">
                    {row.shippingFeeTotalMad.toLocaleString("fr-FR")} MAD
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-black text-[#10B981] tabular-nums whitespace-nowrap">
                    +{row.netProfitMad.toLocaleString("fr-FR")} MAD
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#10B981]">
                      {row.marginPercent.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#5483B3]/25 bg-[#021024]/80">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#5483B3]/20 text-[11px] font-mono uppercase tracking-wider text-[#7DA0CA] bg-[#021024]/95">
                <th className="px-4 py-3">Agent ID</th>
                <th className="px-4 py-3">Collaborateur</th>
                <th className="px-4 py-3">Rôle &amp; Marques</th>
                <th className="px-4 py-3">Confirmées</th>
                <th className="px-4 py-3">Taux Confirm.</th>
                <th className="px-4 py-3">Taux Livraison</th>
                <th className="px-4 py-3">Commission (Zero-Debt)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#5483B3]/15 text-xs">
              {TEAM_PERFORMANCE.map((agent) => (
                <tr
                  key={agent.agentId}
                  className="even:bg-[#021024]/40 odd:bg-transparent hover:bg-[#5483B3]/10 transition-colors"
                >
                  <td className="px-4 py-3 font-mono font-bold text-[#C1E8FF] whitespace-nowrap">
                    {agent.agentId}
                  </td>
                  <td className="px-4 py-3 font-bold text-white whitespace-nowrap flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-[#5483B3]" />
                    <span>{agent.name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-[#5483B3]/20 border border-[#5483B3]/40 px-2 py-0.5 text-[10px] font-mono font-bold text-[#C1E8FF] mr-2">
                      {agent.role}
                    </span>
                    <span className="text-[11px] text-[#7DA0CA]">{agent.brandFocus}</span>
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums">
                    {agent.confirmedOrders}
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums">
                    {agent.confirmationRate}%
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums">
                    {agent.deliveryRate}%
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-[#10B981] tabular-nums whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5 text-[#10B981]" />
                      +{agent.commissionEligibleMad.toLocaleString("fr-FR")} MAD
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
