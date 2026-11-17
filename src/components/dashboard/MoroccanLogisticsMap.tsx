"use client";

import React from "react";
import { Truck, MapPin, Navigation } from "lucide-react";

interface LogisticsNode {
  city: string;
  status: string;
  top: string;
  left: string;
  color: string;
}

export function MoroccanLogisticsMap() {
  const logisticsNodes: LogisticsNode[] = [
    { city: "طنجة (Tanger Hub)", status: "نشط - انطلاق", top: "15%", left: "45%", color: "#EF4444" },
    { city: "الرباط (Rabat)", status: "تمرير شحنات", top: "35%", left: "40%", color: "#EF4444" },
    { city: "الدار البيضاء (Casablanca Crossdock)", status: "مركز التوزيع الرئيسي", top: "48%", left: "35%", color: "#EF4444" },
    { city: "مراكش (Marrakech Atelier)", status: "معالجة الطلبيات", top: "65%", left: "30%", color: "#EF4444" },
    { city: "العيون (Laayoune High Delivery)", status: "توصيل نهائي 48h", top: "85%", left: "20%", color: "#EF4444" },
  ];

  return (
    <div className="rounded-2xl bg-[#121418]/80 backdrop-blur-xl border border-white/15 p-6 shadow-2xl relative overflow-hidden transition-all duration-300 hover:border-[#EF4444]/40 hover:shadow-[0_0_25px_rgba(239,68,68,0.12)]">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#EF4444]">
            <Navigation className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">
              الخريطة اللوجستية الوطنية (Morocco Vector Map)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              تتبع مسار شحنات Mlahfna Holding عبر الأقاليم والمدن
            </p>
          </div>
        </div>
        <span className="text-xs text-[#EF4444] bg-[#EF4444]/10 px-3 py-1 rounded-full border border-[#EF4444]/20 font-medium flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444] animate-ping" />
          بيانات حية (Live GPS)
        </span>
      </div>

      {/* Morocco SVG Vector Map */}
      <div className="relative h-96 w-full rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-center p-4 overflow-hidden">
        {/* Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:2rem_2rem]" />

        {/* Morocco Outline & Route */}
        <svg
          viewBox="0 0 400 500"
          className="absolute h-full w-full opacity-35 stroke-[#EF4444] fill-white/[0.03]"
          strokeWidth="2"
        >
          <path d="M 180 40 L 220 50 L 250 90 L 230 140 L 190 180 L 170 220 L 150 270 L 120 330 L 90 400 L 70 460 L 110 430 L 140 370 L 170 310 L 200 250 L 210 180 L 190 120 Z" />
          <path
            d="M 190 80 Q 180 150 160 230 T 100 420"
            fill="none"
            stroke="#EF4444"
            strokeWidth="3"
            strokeDasharray="6 6"
            className="animate-pulse"
          />
        </svg>

        {/* Active City Nodes */}
        {logisticsNodes.map((node) => (
          <div
            key={node.city}
            className="absolute flex items-center gap-2 group cursor-pointer"
            style={{ top: node.top, left: node.left }}
          >
            <div className="relative flex h-4 w-4 items-center justify-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EF4444] opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-[#EF4444]" />
            </div>

            <div className="bg-[#121418]/90 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-xl shadow-xl group-hover:border-[#EF4444]/50 transition-colors">
              <p className="text-xs font-bold text-white whitespace-nowrap flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[#EF4444] shrink-0" />
                <span>{node.city}</span>
              </p>
              <p className="text-[10px] text-slate-400 whitespace-nowrap">{node.status}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 text-center">
        <div>
          <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
            <Truck className="h-3.5 w-3.5 text-[#EF4444]" />
            <span>شركاء التوصيل</span>
          </p>
          <p className="text-sm font-bold text-white mt-1">Ozon Express &amp; Digylog</p>
        </div>
        <div>
          <p className="text-xs text-slate-400">مدة التوصيل المتوسطة</p>
          <p dir="ltr" className="text-sm font-bold text-white tabular-nums mt-1">
            48h (Maroc)
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">رسوم الشحن الموحدة</p>
          <p dir="ltr" className="text-sm font-bold text-[#EF4444] tabular-nums mt-1">
            50 MAD
          </p>
        </div>
      </div>
    </div>
  );
}
