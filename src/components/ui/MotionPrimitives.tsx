"use client";

import React, { useEffect, useState } from "react";
import { motion, MotionConfig, useSpring } from "framer-motion";

export const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.8,
};

export const SPRING_TAB_PILL = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
};

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={SPRING_TRANSITION}>
      {children}
    </MotionConfig>
  );
}

// ============================================================================
// ANIMATED NUMBER COUNTER (Smooth count-up / interpolation)
// ============================================================================
export function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const spring = useSpring(value, {
    stiffness: 300,
    damping: 30,
    mass: 0.8,
  });

  const [displayValue, setDisplayValue] = useState(
    `${prefix}${value.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`
  );

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    return spring.on("change", (latest) => {
      setDisplayValue(
        `${prefix}${Number(latest).toLocaleString("fr-FR", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })}${suffix}`
      );
    });
  }, [spring, prefix, suffix, decimals]);

  return (
    <span dir="ltr" className={`tabular-nums font-mono ${className}`}>
      {displayValue}
    </span>
  );
}

// ============================================================================
// STAGGER GRID & ITEM CONTAINER
// ============================================================================
export function StaggerGrid({
  children,
  className = "",
  staggerDelay = 0.05,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        show: {
          opacity: 1,
          y: 0,
          transition: SPRING_TRANSITION,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================================================
// PULSING LIVE STATUS DOT
// ============================================================================
export function PulsingStatusDot({
  color = "emerald",
  size = "md",
}: {
  color?: "emerald" | "amber" | "rose" | "vermilion";
  size?: "sm" | "md" | "lg";
}) {
  const colorMap = {
    emerald: "bg-[#10B981]",
    amber: "bg-[#F59E0B]",
    rose: "bg-[#F43F5E]",
    vermilion: "bg-[#FF3B1D]",
  };

  const pingMap = {
    emerald: "bg-[#10B981]/50",
    amber: "bg-[#F59E0B]/50",
    rose: "bg-[#F43F5E]/50",
    vermilion: "bg-[#FF3B1D]/50",
  };

  const sizeClass = size === "sm" ? "h-2 w-2" : size === "lg" ? "h-3.5 w-3.5" : "h-2.5 w-2.5";

  return (
    <span className="relative flex items-center justify-center">
      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pingMap[color]}`} />
      <span className={`relative inline-flex rounded-full ${sizeClass} ${colorMap[color]}`} />
    </span>
  );
}

// ============================================================================
// LASER SCAN LINE (for QR and barcode scanning)
// ============================================================================
export function LaserScanLine() {
  return (
    <motion.div
      animate={{ y: ["0%", "100%", "0%"] }}
      transition={{
        repeat: Infinity,
        duration: 2.2,
        ease: "easeInOut",
      }}
      className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#FF3B1D] to-transparent shadow-[0_0_12px_#FF3B1D] pointer-events-none z-20"
    />
  );
}

// ============================================================================
// ANIMATED 5-STAGE CASH BARRIER COMPONENT
// ============================================================================
export const CASH_BARRIER_STEPS = [
  { id: 1, key: "1_CLIENT_PAID", title: "1. Client Payé", sub: "Paiement en main propre" },
  { id: 2, key: "2_LIVREUR_HELD", title: "2. Livreur Détient", sub: "Espèces chez le coursier" },
  { id: 3, key: "3_CARRIER_AGENCY", title: "3. Agence Dépôt", sub: "Versement au hub local" },
  { id: 4, key: "4_CIH_BANK_TRANSFER", title: "4. Virement CIH", sub: "Transfert bancaire B2B" },
  { id: 5, key: "5_TREASURY_SETTLED", title: "5. Trésorerie Saisie", sub: "Rapprochement 5141 final" },
];

export function AnimatedCashBarrier({
  currentStageNumber = 2,
  onReconcile,
  isReconciling = false,
}: {
  currentStageNumber?: number;
  onReconcile?: () => void;
  isReconciling?: boolean;
}) {
  const percent = Math.min(100, Math.max(0, (currentStageNumber / 5) * 100));

  return (
    <div className="p-4 rounded-2xl bg-[#121216] border border-white/[0.08] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Cash Barrier COD Marocain (5 Étapes)
          </h4>
          <p className="text-[11px] text-slate-400">
            Verrouillage financier de l&apos;encaissement client à la trésorerie CIH Bank
          </p>
        </div>

        <span
          dir="ltr"
          className="text-xs font-bold font-mono px-2.5 py-1 rounded-full bg-[#FF3B1D]/15 text-[#FF3B1D] border border-[#FF3B1D]/30"
        >
          {percent}% Sécurisé
        </span>
      </div>

      {/* Progress Track */}
      <div className="relative h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-[#FF3B1D] via-[#F59E0B] to-[#10B981] rounded-full"
        />
      </div>

      {/* 5 Stages Grid */}
      <div className="grid grid-cols-5 gap-1.5 pt-1 text-center">
        {CASH_BARRIER_STEPS.map((st) => {
          const isDone = st.id <= currentStageNumber;
          const isCurrent = st.id === currentStageNumber;

          return (
            <div
              key={st.id}
              className={`p-2 rounded-xl transition-all border ${
                isDone
                  ? isCurrent
                    ? "bg-[#FF3B1D]/15 border-[#FF3B1D]/50 text-white shadow-[0_0_15px_rgba(255,59,29,0.2)]"
                    : "bg-[#10B981]/10 border-[#10B981]/30 text-emerald-300"
                  : "bg-white/[0.02] border-white/[0.04] text-slate-500"
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                {isCurrent && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF3B1D] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF3B1D]" />
                  </span>
                )}
                <span className="text-[10px] font-bold block">{st.title}</span>
              </div>
              <span className="text-[9px] opacity-75 block truncate mt-0.5">{st.sub}</span>
            </div>
          );
        })}
      </div>

      {currentStageNumber >= 4 && onReconcile && (
        <div className="pt-2 flex justify-end">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onReconcile}
            disabled={isReconciling}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#10B981] to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            <span>Clôturer Rapprochement (Étape 5)</span>
          </motion.button>
        </div>
      )}
    </div>
  );
}
