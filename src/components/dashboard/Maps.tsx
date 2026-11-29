"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Ship,
  Anchor,
  Clock,
  Radio,
  Globe2,
} from "lucide-react";

export interface MapsProps {
  isPrivacyMode?: boolean;
}

export interface MapCityMarker {
  id: string;
  name: string;
  nameAr: string;
  xPct: number; // percentage coordinate in SVG viewbox (0-100)
  yPct: number;
  orders: string;
  returnRate: string;
  salesMad: string;
  isHighReturn: boolean;
  isHighDelivery: boolean;
  statusText: string;
  color: string;
  glowColor: string;
}

// Strategic Moroccan Hubs & Cities
const MOROCCO_CITIES: MapCityMarker[] = [
  {
    id: "casa",
    name: "Casablanca (Nouaceur Hub)",
    nameAr: "الدار البيضاء (النواصر)",
    xPct: 62,
    yPct: 32,
    orders: "11,840 Commandes",
    returnRate: "7.8% (Taux Élevé - Surveillance)",
    salesMad: "9,240,000 MAD",
    isHighReturn: true,
    isHighDelivery: false,
    statusText: "Spike Retours & Volume Critique",
    color: "#052659", // Deep Red (High returns warning)
    glowColor: "rgba(84, 131, 179, 0.6)",
  },
  {
    id: "rabat",
    name: "Rabat (Centre Administratif)",
    nameAr: "الرباط (المركز)",
    xPct: 66,
    yPct: 27,
    orders: "5,420 Commandes",
    returnRate: "3.4% (Faible)",
    salesMad: "3,810,000 MAD",
    isHighReturn: false,
    isHighDelivery: false,
    statusText: "Opérations Fluides & B2G",
    color: "#5483B3", // Peach
    glowColor: "rgba(125, 160, 202, 0.6)",
  },
  {
    id: "tanger",
    name: "Tanger-Med Port & Logistics",
    nameAr: "ميناء طنجة المتوسط",
    xPct: 70,
    yPct: 15,
    orders: "4,620 Commandes",
    returnRate: "3.8% (Sous Seuil)",
    salesMad: "4,120,000 MAD",
    isHighReturn: false,
    isHighDelivery: true,
    statusText: "Dédouanement Express 1.8j",
    color: "#5483B3", // Emerald
    glowColor: "rgba(16, 185, 129, 0.6)",
  },
  {
    id: "agadir",
    name: "Agadir (Pôle Souss-Massa)",
    nameAr: "أكادير (سوس ماسة)",
    xPct: 48,
    yPct: 49,
    orders: "2,840 Commandes",
    returnRate: "4.4% (Optimal)",
    salesMad: "1,840,000 MAD",
    isHighReturn: false,
    isHighDelivery: false,
    statusText: "Hub Régional Agro & Textile",
    color: "#5483B3", // Peach
    glowColor: "rgba(125, 160, 202, 0.6)",
  },
  {
    id: "laayoune",
    name: "Laâyoune (Comptoir Sud Sahara)",
    nameAr: "العيون (القطب الجنوبي)",
    xPct: 34,
    yPct: 72,
    orders: "2,190 Commandes",
    returnRate: "2.1% (Excellence)",
    salesMad: "1,850,000 MAD",
    isHighReturn: false,
    isHighDelivery: true,
    statusText: "Livraison Record 98.6% COD",
    color: "#5483B3", // Cyan (High Delivery performance)
    glowColor: "rgba(56, 189, 248, 0.7)",
  },
  {
    id: "dakhla",
    name: "Dakhla (Port Oued Ed-Dahab)",
    nameAr: "الداخلة (وادي الذهب)",
    xPct: 22,
    yPct: 90,
    orders: "920 Commandes",
    returnRate: "2.8% (Faible)",
    salesMad: "890,000 MAD",
    isHighReturn: false,
    isHighDelivery: true,
    statusText: "Expansion Corridor Atlantique",
    color: "#5483B3", // Cyan
    glowColor: "rgba(56, 189, 248, 0.6)",
  },
];

// Maritime Waypoints: Guangzhou / Ningbo -> Tanger Med
const MARITIME_WAYPOINTS = [
  { name: "Guangzhou / Ningbo (Chine)", xPct: 88, yPct: 48, label: "Départ", eta: "01 Nov" },
  { name: "Détroit de Malacca", xPct: 72, yPct: 62, label: "Contrôle", eta: "06 Nov" },
  { name: "Canal de Suez / Mer Rouge", xPct: 46, yPct: 44, label: "Passage", eta: "12 Nov" },
  { name: "Méditerranée Centrale", xPct: 28, yPct: 36, label: "En Transit", eta: "16 Nov" },
  { name: "Tanger-Med (Maroc)", xPct: 12, yPct: 34, label: "Arrivée", eta: "18 Nov (36h)" },
];

export const DashboardMaps: React.FC<MapsProps> = ({ isPrivacyMode = false }) => {
  const [activeTab, setActiveTab] = useState<"ALL" | "MOROCCO" | "MARITIME">("ALL");
  const [hoveredCity, setHoveredCity] = useState<MapCityMarker | null>(null);

  return (
    <div className="w-full space-y-4">
      {/* Top Map Mode Switcher */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-[#5483B3]" />
          <h2 className="text-sm font-bold tracking-wider text-slate-200 uppercase font-mono">
            Cartographie Stratégique & Flux Maritimes
          </h2>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#021024]/80 border border-[#5483B3]/25 text-xs">
          <button
            onClick={() => setActiveTab("ALL")}
            className={`px-3 py-1 rounded-xl font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === "ALL"
                ? "bg-[#5483B3] text-[#021024] font-black shadow-sm"
                : "text-[#7DA0CA] hover:text-white"
            }`}
          >
            Vue Bento Combinée
          </button>
          <button
            onClick={() => setActiveTab("MOROCCO")}
            className={`px-3 py-1 rounded-xl font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === "MOROCCO"
                ? "bg-[#5483B3] text-[#021024] font-black shadow-sm"
                : "text-[#7DA0CA] hover:text-white"
            }`}
          >
            Maroc Hubs
          </button>
          <button
            onClick={() => setActiveTab("MARITIME")}
            className={`px-3 py-1 rounded-xl font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
              activeTab === "MARITIME"
                ? "bg-[#5483B3] text-[#021024] font-black shadow-sm"
                : "text-[#7DA0CA] hover:text-white"
            }`}
          >
            Chine ➔ Tanger
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* ============================================================ */}
      {/* 1. MOROCCO DOMESTIC LOGISTICS MAP CARD (COL-SPAN 7)          */}
      {/* ============================================================ */}
      <div
        className={`${
          activeTab === "MARITIME" ? "hidden" : "block"
        } ${activeTab === "MOROCCO" ? "lg:col-span-12" : "lg:col-span-7"} relative overflow-hidden rounded-3xl bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 p-5 lg:p-6 shadow-2xl flex flex-col justify-between`}
      >
        {/* Glow ambient background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#5483B3]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4 z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#5483B3] animate-pulse" />
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Réseau Logistique National</span>
                <span className="text-[11px] font-mono text-[#7DA0CA] font-normal">
                  (Royaume du Maroc)
                </span>
              </h3>
            </div>
            <p className="text-xs text-[#7DA0CA] mt-0.5" dir="rtl">
              توزيع الطلبيات، معدلات المرتجعات، وتغطية الأقاليم الجنوبية
            </p>
          </div>

          {/* Map Legend */}
          <div className="flex flex-wrap items-center gap-2 bg-[#021024]/80 border border-[#5483B3]/25 px-3 py-1.5 rounded-2xl text-[10px] font-mono">
            <span className="flex items-center gap-1.5 text-[#EF4444] font-semibold">
              <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
              Casablanca (Retours)
            </span>
            <span className="text-[#5483B3]/50">•</span>
            <span className="flex items-center gap-1.5 text-[#10B981] font-semibold">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Laâyoune (High Delivery)
            </span>
          </div>
        </div>

        {/* MAP CONTAINER (Interactive SVG Visualization) */}
        <div className="relative w-full h-[360px] sm:h-[400px] flex items-center justify-center rounded-2xl bg-[#021024]/70 border border-[#5483B3]/30 overflow-hidden my-2">
          {/* Grid lines overlay for Sci-Fi radar look */}
          <div className="absolute inset-0 bg-[radial-gradient(rgba(84,131,179,0.25)_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

          {/* Stylized Moroccan Map SVG Outline */}
          <svg
            className="w-full h-full p-6 text-slate-700/60 transition-transform duration-500"
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Coastline / Moroccan Geographic Shape */}
            <path
              d="M 68 12 L 73 18 L 71 24 L 64 28 L 60 34 L 54 42 L 46 51 L 38 64 L 32 76 L 24 88 L 18 94 L 14 90 L 16 82 L 22 70 L 28 58 L 34 46 L 40 38 L 48 26 L 56 16 L 68 12 Z"
              fill="rgba(5, 38, 89, 0.45)"
              stroke="#5483B3"
              strokeWidth="0.8"
              strokeDasharray="2 1"
            />
            {/* Eastern Boundary */}
            <path
              d="M 68 12 L 80 18 L 82 30 L 76 42 L 68 54 L 58 66 L 48 76 L 36 86 L 24 94"
              fill="none"
              stroke="#5483B3"
              strokeWidth="0.5"
              strokeDasharray="1.5 1.5"
            />

            {/* Connecting Logistics Fiber Lines between Hubs */}
            <line x1="70" y1="15" x2="66" y2="27" stroke="#5483B3" strokeWidth="0.6" strokeDasharray="1 1" opacity="0.6" />
            <line x1="66" y1="27" x2="62" y2="32" stroke="#5483B3" strokeWidth="0.8" strokeDasharray="1 1" opacity="0.8" />
            <line x1="62" y1="32" x2="48" y2="49" stroke="#5483B3" strokeWidth="0.6" strokeDasharray="1 1" opacity="0.6" />
            <line x1="48" y1="49" x2="34" y2="72" stroke="#5483B3" strokeWidth="0.8" strokeDasharray="1.5 1" opacity="0.8" />
            <line x1="34" y1="72" x2="22" y2="90" stroke="#5483B3" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.7" />
          </svg>

          {/* Interactive City Nodes (Glowing Dots) */}
          {MOROCCO_CITIES.map((city) => (
            <div
              key={city.id}
              style={{
                left: `${city.xPct}%`,
                top: `${city.yPct}%`,
              }}
              onMouseEnter={() => setHoveredCity(city)}
              onMouseLeave={() => setHoveredCity(null)}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
            >
              {/* Outer Pulsing Wave Ring */}
              <motion.span
                animate={{
                  scale: [1, 2.2, 1],
                  opacity: [0.7, 0, 0.7],
                }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{ backgroundColor: city.color }}
                className="absolute inset-0 -m-1 rounded-full opacity-60 pointer-events-none"
              />

              {/* Central Glowing Dot */}
              <div
                style={{
                  backgroundColor: city.color,
                  boxShadow: `0 0 16px ${city.glowColor}, 0 0 4px ${city.color}`,
                }}
                className="relative h-4 w-4 rounded-full border-2 border-white transition-transform duration-200 group-hover:scale-135 flex items-center justify-center"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              </div>

              {/* City Name Pin Label */}
              <span className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-mono font-bold tracking-tight text-[#C1E8FF] bg-[#021024]/90 px-2 py-0.5 rounded-md border border-[#5483B3]/30 shadow-md pointer-events-none">
                {city.name.split(" ")[0]}
              </span>
            </div>
          ))}

          {/* HOVER TOOLTIP POPUP */}
          <AnimatePresence>
            {hoveredCity && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 10 }}
                transition={{ duration: 0.15 }}
                style={{
                  left: `${Math.min(Math.max(hoveredCity.xPct, 22), 78)}%`,
                  top: `${Math.max(hoveredCity.yPct - 18, 12)}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-full z-30 pointer-events-none w-64 rounded-2xl bg-[#021024]/95 backdrop-blur-2xl border border-[#5483B3]/40 p-3.5 shadow-2xl"
              >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-[#5483B3]/25 pb-2 mb-2">
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#5483B3]" />
                      <span>{hoveredCity.name}</span>
                    </h4>
                    <p className="text-[11px] font-bold text-[#7DA0CA]" dir="rtl">
                      {hoveredCity.nameAr}
                    </p>
                  </div>
                  <span
                    style={{ backgroundColor: `${hoveredCity.color}25`, color: hoveredCity.color }}
                    className="text-[9px] font-mono px-2 py-0.5 rounded-full border border-current font-semibold"
                  >
                    {hoveredCity.isHighReturn
                      ? "ALERT RETURN"
                      : hoveredCity.isHighDelivery
                      ? "HIGH PERFORMANCE"
                      : "ACTIVE"}
                  </span>
                </div>

                {/* Metrics */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-[11px] text-[#7DA0CA]">Total Commandes:</span>
                    <span className="font-mono font-bold text-white tabular-nums">
                      {hoveredCity.orders}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-[11px] text-[#7DA0CA]">Taux de Retour:</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        hoveredCity.isHighReturn
                          ? "text-[#EF4444]"
                          : hoveredCity.isHighDelivery
                          ? "text-[#10B981]"
                          : "text-[#5483B3]"
                      }`}
                    >
                      {hoveredCity.returnRate}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-[11px] text-[#7DA0CA]">Chiffre d&apos;Affaires:</span>
                    <span
                      className={`font-mono font-bold text-[#C1E8FF] tabular-nums ${
                        isPrivacyMode ? "blur-sm select-none" : ""
                      }`}
                    >
                      {hoveredCity.salesMad}
                    </span>
                  </div>
                </div>

                {/* Status footnote */}
                <div className="mt-2.5 pt-2 border-t border-[#5483B3]/25 text-[10px] text-[#7DA0CA] font-medium">
                  Statut: <span className="text-slate-200">{hoveredCity.statusText}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer info bar */}
        <div className="flex flex-wrap items-center justify-between text-xs text-[#7DA0CA] pt-2 border-t border-[#5483B3]/25">
          <span className="font-mono text-[11px]">
            Couverture: <strong className="text-white">12 Régions</strong> • Taux national de succès: <strong className="text-[#10B981] tabular-nums">95.2%</strong>
          </span>
          <span className="text-[11px] text-[#5483B3] flex items-center gap-1 font-mono">
            <Radio className="h-3 w-3 animate-pulse" />
            Flotte GPS Connectée
          </span>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. CHINA ➔ TANGER MED MARITIME IMPORT ROUTE (COL-SPAN 5)     */}
      {/* ============================================================ */}
      <div
        className={`${
          activeTab === "MOROCCO" ? "hidden" : "block"
        } ${activeTab === "MARITIME" ? "lg:col-span-12" : "lg:col-span-5"} relative overflow-hidden rounded-3xl bg-[#052659]/80 backdrop-blur-xl border border-[#5483B3]/25 p-5 lg:p-6 shadow-2xl flex flex-col justify-between`}
      >
        {/* Glow ambient background */}
        <div className="absolute top-0 right-0 w-52 h-52 bg-[#5483B3]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="mb-3 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ship className="h-4 w-4 text-[#5483B3]" />
              <h3 className="text-base font-bold text-white tracking-tight">
                Route Maritime Ningbo ➔ Tanger
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#5483B3]/15 text-[#C1E8FF] border border-[#5483B3]/30 font-semibold uppercase">
              Maritime Silk Road
            </span>
          </div>
          <p className="text-xs text-[#7DA0CA] mt-0.5" dir="rtl">
            تتبع الشحن البحري، الباخرة CMA CGM، وقرب الرسو بطنجة المتوسط
          </p>
        </div>

        {/* MARITIME ROUTE ANIMATED SVG MAP */}
        <div className="relative w-full h-[240px] sm:h-[260px] rounded-2xl bg-[#021024]/80 border border-[#5483B3]/30 p-4 overflow-hidden flex flex-col justify-between">
          {/* Subtle Global Latitude/Longitude Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(84,131,179,0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgba(84,131,179,0.2)_1px,transparent_1px)] bg-[size:32px_32px] opacity-25 pointer-events-none" />

          {/* SVG Canvas with Animated Path and Moving Ship */}
          <svg className="w-full h-full" viewBox="0 0 100 60" preserveAspectRatio="none">
            <defs>
              <linearGradient id="routeGradient" x1="1" y1="0" x2="0" y2="0">
                <stop offset="0%" stopColor="#5483B3" />
                <stop offset="50%" stopColor="#7DA0CA" />
                <stop offset="100%" stopColor="#C1E8FF" />
              </linearGradient>
            </defs>

            {/* Maritime Route Arc Path */}
            <path
              id="shipRoute"
              d="M 88 45 C 72 65, 52 46, 30 36 S 18 34, 12 34"
              fill="none"
              stroke="#5483B3"
              strokeWidth="1.8"
            />
            {/* Animated Dashed Glow Path */}
            <path
              d="M 88 45 C 72 65, 52 46, 30 36 S 18 34, 12 34"
              fill="none"
              stroke="url(#routeGradient)"
              strokeWidth="2"
              strokeDasharray="4 3"
              className="animate-[dash_20s_linear_infinite]"
            />

            {/* Waypoint dots */}
            {MARITIME_WAYPOINTS.map((wp, i) => (
              <g key={i}>
                <circle
                  cx={wp.xPct}
                  cy={wp.yPct * 0.6}
                  r="2.2"
                  fill="#021024"
                  stroke={i === 4 ? "#10B981" : i === 0 ? "#5483B3" : "#7DA0CA"}
                  strokeWidth="1.2"
                />
              </g>
            ))}
          </svg>

          {/* ANIMATED MOVING SHIP ICON (Framer Motion) */}
          <motion.div
            animate={{
              x: ["380%", "240%", "120%", "40%", "-40%"],
              y: ["30%", "65%", "40%", "-10%", "-15%"],
            }}
            transition={{
              duration: 16,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute top-1/2 right-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="relative flex items-center justify-center h-8 w-8 rounded-full bg-[#021024] border border-[#5483B3] text-[#C1E8FF] shadow-lg shadow-[#5483B3]/40">
              <Ship className="h-4 w-4 animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5483B3] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#5483B3]" />
              </span>
            </div>
          </motion.div>

          {/* Route Milestones Overlay Labels */}
          <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#7DA0CA] px-1 pt-1">
            <div className="text-left">
              <span className="text-[#7DA0CA]/70 block text-[9px]">ORIGINE</span>
              <strong className="text-[#C1E8FF]">Ningbo / Guangzhou</strong>
            </div>

            <div className="text-center px-2 py-0.5 rounded-full bg-[#021024]/90 border border-[#5483B3]/30">
              <span className="text-[#10B981] font-bold tabular-nums">Méditerranée (82% accompli)</span>
            </div>

            <div className="text-right">
              <span className="text-[#7DA0CA]/70 block text-[9px]">DESTINATION</span>
              <strong className="text-[#10B981]">Tanger-Med Port</strong>
            </div>
          </div>
        </div>

        {/* SHIP LIVE STATUS CARD */}
        <div className="mt-4 p-3.5 rounded-2xl bg-[#021024]/90 border border-[#5483B3]/25 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Anchor className="h-4 w-4 text-[#5483B3]" />
              <span className="text-xs font-bold text-white">
                CMA CGM TANGER MED EXPRESS
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#5483B3] font-bold">
              ETA: 36h (18 Nov)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-xl bg-[#052659]/60 border border-[#5483B3]/25">
              <span className="text-[10px] text-[#7DA0CA] font-mono block">
                Conteneurs 40ft:
              </span>
              <strong className="text-white font-mono text-sm tabular-nums">14 Unités Scellées</strong>
            </div>

            <div className="p-2 rounded-xl bg-[#052659]/60 border border-[#5483B3]/25">
              <span className="text-[10px] text-[#7DA0CA] font-mono block">
                Valeur Marchandise:
              </span>
              <strong
                className={`text-[#10B981] font-mono text-sm tabular-nums ${
                  isPrivacyMode ? "blur-sm select-none" : ""
                }`}
              >
                24,800,000 MAD
              </strong>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#7DA0CA] font-mono pt-1">
            <span className="flex items-center gap-1 text-slate-300">
              <Clock className="h-3 w-3 text-[#5483B3]" />
              Dédouanement BAD Anticipé: <strong className="text-[#10B981]">Prêt</strong>
            </span>
            <span className="text-[#C1E8FF] font-mono">DUM #904812</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

export const Maps = DashboardMaps;
