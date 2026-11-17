"use client";

import React from "react";
import { Truck, MapPin, PackageCheck, Clock, ShieldCheck, BarChart3 } from "lucide-react";

interface CityLogisticsMetric {
  hubCode: string;
  city: string;
  region: string;
  carrier: "Ozon Express" | "Digylog";
  orderVolume: number;
  confirmationRate: number;
  deliveryRate: number;
  avgTransit: string;
  shippingFeeMad: number;
  status: "Actif" | "En Transit" | "Prioritaire";
}

const CITY_LOGISTICS_METRICS: CityLogisticsMetric[] = [
  {
    hubCode: "MLH-CAS-01",
    city: "Casablanca",
    region: "Grand Casablanca • Crossdock",
    carrier: "Digylog",
    orderVolume: 482,
    confirmationRate: 84.5,
    deliveryRate: 89.4,
    avgTransit: "24h",
    shippingFeeMad: 50,
    status: "Actif",
  },
  {
    hubCode: "MLH-LAY-02",
    city: "Laayoune",
    region: "Sahara Hub • Siège Central",
    carrier: "Ozon Express",
    orderVolume: 364,
    confirmationRate: 91.2,
    deliveryRate: 94.2,
    avgTransit: "48h",
    shippingFeeMad: 50,
    status: "Prioritaire",
  },
  {
    hubCode: "MLH-RAK-03",
    city: "Marrakesh",
    region: "Marrakech-Safi • Atelier",
    carrier: "Ozon Express",
    orderVolume: 295,
    confirmationRate: 79.8,
    deliveryRate: 86.1,
    avgTransit: "24h",
    shippingFeeMad: 50,
    status: "En Transit",
  },
  {
    hubCode: "MLH-TNG-04",
    city: "Tangier",
    region: "Tanger-Tétouan • Port Hub",
    carrier: "Digylog",
    orderVolume: 218,
    confirmationRate: 76.4,
    deliveryRate: 85.0,
    avgTransit: "36h",
    shippingFeeMad: 50,
    status: "En Transit",
  },
  {
    hubCode: "MLH-KNT-05",
    city: "Kenitra",
    region: "Rabat-Salé-Kénitra • Relais",
    carrier: "Ozon Express",
    orderVolume: 184,
    confirmationRate: 81.0,
    deliveryRate: 87.8,
    avgTransit: "24h",
    shippingFeeMad: 50,
    status: "Actif",
  },
];

export function MoroccanLogisticsMap() {
  const totalOrders = CITY_LOGISTICS_METRICS.reduce((sum, item) => sum + item.orderVolume, 0);
  const maxVolume = Math.max(...CITY_LOGISTICS_METRICS.map((item) => item.orderVolume));

  return (
    <div className="rounded-2xl bg-[#121418] border border-white/10 p-6 shadow-xl flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Heatmap Commandes &amp; Performance Villes (Maroc)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Volumes, confirmation &amp; livraison • Ozon Express &amp; Digylog
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30 px-3 py-1 text-[11px] font-mono font-semibold text-[#EF4444]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444] animate-ping" />
          <span dir="ltr" className="tabular-nums">{totalOrders} Commandes</span>
        </span>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="rounded-xl bg-[#121418] border border-white/10 p-3.5">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Truck className="h-3 w-3 text-[#EF4444]" />
            <span>Transporteurs Actifs</span>
          </p>
          <p className="text-sm font-bold text-white mt-1">Ozon Express &amp; Digylog</p>
        </div>
        <div className="rounded-xl bg-[#121418] border border-white/10 p-3.5">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Clock className="h-3 w-3 text-[#EF4444]" />
            <span>Délai Moyen National</span>
          </p>
          <p dir="ltr" className="text-sm font-bold text-white tabular-nums mt-1">
            24h – 48h
          </p>
        </div>
        <div className="rounded-xl bg-[#121418] border border-white/10 p-3.5">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <ShieldCheck className="h-3 w-3 text-[#EF4444]" />
            <span>Tarif Fixe National</span>
          </p>
          <p dir="ltr" className="text-sm font-bold text-white tabular-nums mt-1">
            50 MAD
          </p>
        </div>
      </div>

      {/* Structured City Heatmap & Carrier Data Table */}
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#121418]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-400 bg-white/[0.02]">
              <th className="px-4 py-3">Hub ID</th>
              <th className="px-4 py-3">Ville</th>
              <th className="px-4 py-3">Volume &amp; Heatmap</th>
              <th className="px-4 py-3">Confirm.</th>
              <th className="px-4 py-3">Livraison</th>
              <th className="px-4 py-3">Transporteur</th>
              <th className="px-4 py-3">Tarif</th>
              <th className="px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-xs">
            {CITY_LOGISTICS_METRICS.map((row) => {
              const heatPercent = Math.round((row.orderVolume / maxVolume) * 100);
              return (
                <tr
                  key={row.hubCode}
                  className="even:bg-white/[0.025] odd:bg-transparent hover:bg-white/[0.05] transition-colors"
                >
                  <td className="px-4 py-3 font-mono font-bold text-[#EF4444] whitespace-nowrap">
                    {row.hubCode}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 font-semibold text-white">
                      <MapPin className="h-3.5 w-3.5 text-[#EF4444] shrink-0" />
                      <span>{row.city}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{row.region}</div>
                  </td>
                  <td className="px-4 py-3 min-w-[140px]">
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span dir="ltr" className="font-bold text-white tabular-nums">
                        {row.orderVolume}
                      </span>
                      <span dir="ltr" className="text-slate-400 tabular-nums">
                        {heatPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#EF4444]"
                        style={{ width: `${heatPercent}%` }}
                      />
                    </div>
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums">
                    {row.confirmationRate}%
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <PackageCheck className="h-3.5 w-3.5 text-[#EF4444]" />
                      {row.deliveryRate}%
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-white whitespace-nowrap">
                    {row.carrier}
                  </td>
                  <td dir="ltr" className="px-4 py-3 font-mono font-bold text-white tabular-nums whitespace-nowrap">
                    {row.shippingFeeMad} MAD
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#EF4444]">
                      {row.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
