"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { TrendingUp, TrendingDown, ArrowUpRight } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, Tooltip } from "recharts";

export type TelemetrySemanticTone = "red" | "amber" | "green";

export interface TelemetrySparkPoint {
  period: string;
  value: number;
}

export interface DashboardTelemetryCardProps {
  id: string;
  index: number;
  tone: TelemetrySemanticTone;
  icon: React.ComponentType<{ className?: string }>;
  titleAr: string;
  fullTitleAr?: string;
  subtitle: string;
  fullSubtitle?: string;
  value: string;
  currency?: string;
  badgeText: string;
  timeframeText: string;
  fullTimeframeText?: string;
  goalPercent: number;
  isPositiveTrend?: boolean;
  isPrivacyBlurred?: boolean;
  sparkline: TelemetrySparkPoint[];
  isMounted: boolean;
  onClick: () => void;
  href?: string;
}

export const TELEMETRY_TONE_STYLES: Record<
  TelemetrySemanticTone,
  { hex: string; badgeCls: string; hoverCls: string }
> = {
  red: {
    hex: "#EF4444",
    badgeCls: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35",
    hoverCls:
      "hover:border-[#EF4444]/70 hover:shadow-[0_12px_32px_rgba(239,68,68,0.16)]",
  },
  amber: {
    hex: "#F59E0B",
    badgeCls: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35",
    hoverCls:
      "hover:border-[#F59E0B]/60 hover:shadow-[0_12px_32px_rgba(245,158,11,0.14)]",
  },
  green: {
    hex: "#10B981",
    badgeCls: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30",
    hoverCls:
      "hover:border-[#10B981]/60 hover:shadow-[0_12px_32px_rgba(16,185,129,0.14)]",
  },
};

const GoalRing = ({ percent, color }: { percent: number; color: string }) => {
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(percent, 100));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center h-9 w-9 shrink-0">
      <svg className="w-9 h-9 transform -rotate-90" viewBox="0 0 36 36">
        <circle
          cx="18"
          cy="18"
          r={radius}
          className="stroke-[#021024]/60"
          strokeWidth="3"
          fill="transparent"
        />
        <circle
          cx="18"
          cy="18"
          r={radius}
          stroke={color}
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <span className="absolute text-[9px] font-mono font-bold text-[#C1E8FF] tabular-nums">
        {Math.round(clamped)}%
      </span>
    </div>
  );
};

export const DashboardTelemetryCard: React.FC<DashboardTelemetryCardProps> = ({
  id,
  index,
  tone,
  icon: Icon,
  titleAr,
  fullTitleAr,
  subtitle,
  fullSubtitle,
  value,
  currency,
  badgeText,
  timeframeText,
  fullTimeframeText,
  goalPercent,
  isPositiveTrend = true,
  isPrivacyBlurred = false,
  sparkline,
  isMounted,
  onClick,
  href,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const toneStyle = TELEMETRY_TONE_STYLES[tone];
  const primaryColor = toneStyle.hex;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : { y: -4, scale: 1.012, transition: { duration: 0.15 } }
      }
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      onClick={onClick}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-brand-surface backdrop-blur-xl border border-brand-muted/30 p-4 sm:p-5 shadow-xl cursor-pointer transition-colors duration-300 break-inside-avoid print:break-inside-avoid print:bg-white print:text-[#021024] print:border-slate-300 print:shadow-none print:backdrop-blur-none ${toneStyle.hoverCls}`}
    >
      {/* Subtle top ambient glow */}
      <div
        className="absolute -top-12 -right-12 h-24 w-24 rounded-full blur-2xl opacity-20 group-hover:opacity-45 transition-opacity pointer-events-none"
        style={{ backgroundColor: primaryColor }}
      />

      {/* Occasional Light-Sweep Shimmer */}
      <div
        aria-hidden="true"
        className="kpi-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
        style={{ animationDelay: `${index * 0.55}s` }}
      />

      {/* CARD HEADER: ICON + TITLE + LIVE BEACON + GOAL RING */}
      <div className="relative z-10 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex items-center justify-center h-10 w-10 rounded-2xl border transition-colors shadow-inner shrink-0"
              style={{
                backgroundColor: `${primaryColor}18`,
                borderColor: `${primaryColor}40`,
                color: primaryColor,
              }}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5" dir="rtl">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span
                    className="kpi-beacon-ping absolute inline-flex h-full w-full rounded-full"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <span
                    className="relative inline-flex rounded-full h-2 w-2"
                    style={{ backgroundColor: primaryColor }}
                  />
                </span>
                <p
                  title={fullTitleAr ?? titleAr}
                  className="text-xs font-bold text-brand-ice print:text-[#021024] tracking-wide truncate"
                >
                  {titleAr}
                </p>
              </div>
              <p
                title={fullSubtitle ?? subtitle}
                className="text-[11px] font-medium text-brand-muted print:text-slate-600 truncate"
              >
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {href && (
              <Link
                href={href}
                onClick={(e) => e.stopPropagation()}
                className="h-8 w-8 rounded-xl bg-brand-canvas/60 border border-brand-muted/30 flex items-center justify-center text-brand-muted hover:text-brand-ice hover:bg-brand-primary/20 hover:border-brand-primary transition-colors cursor-pointer"
                title="الانتقال المباشر للقسم"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
            <GoalRing percent={goalPercent} color={primaryColor} />
          </div>
        </div>

        {/* MAIN NUMERICAL VALUE WITH LIVE PULSE */}
        <div className="pt-1">
          <div className="flex items-baseline gap-1.5">
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      scale: [1, 1.025, 1],
                    }
              }
              transition={{
                duration: 1.2,
                repeat: Infinity,
                repeatDelay: 3,
                ease: "easeInOut",
              }}
              dir="ltr"
              className={`text-2xl sm:text-[28px] font-black font-mono tracking-tight text-brand-ice print:text-[#021024] tabular-nums ${
                isPrivacyBlurred ? "blur-md select-none" : ""
              }`}
            >
              {value}
            </motion.span>
            {currency && (
              <span
                dir="ltr"
                className="text-xs font-mono font-bold shrink-0 text-[#7DA0CA]"
              >
                {currency}
              </span>
            )}
          </div>

          {/* Trend / Status Badge & Short Timeframe */}
          <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px]">
            <div
              dir="ltr"
              className={`flex items-center gap-1 font-mono font-semibold px-2 py-0.5 rounded-lg border tabular-nums shrink-0 ${toneStyle.badgeCls}`}
            >
              {isPositiveTrend ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span>{badgeText}</span>
            </div>

            <span
              title={fullTimeframeText ?? timeframeText}
              className="text-[#7DA0CA] truncate text-[10px]"
            >
              {timeframeText}
            </span>
          </div>
        </div>
      </div>

      {/* CARD FOOTER: RECHARTS WAVE + LIVE HORIZONTAL TRACK */}
      <div className="relative z-10 mt-3 pt-2 border-t border-[#5483B3]/20 space-y-2">
        <div className="h-10 w-full -mx-1">
          {isMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={sparkline}
                margin={{ top: 2, right: 2, left: 2, bottom: 0 }}
              >
                <defs>
                  <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={primaryColor} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={primaryColor} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const point = payload[0].payload as TelemetrySparkPoint;
                      return (
                        <div className="rounded-lg bg-[#021024] border border-[#5483B3]/40 px-2 py-1 text-[10px] font-mono text-[#C1E8FF] shadow-xl">
                          <span className="text-[#7DA0CA]">{point.period}: </span>
                          <span className="font-bold" style={{ color: primaryColor }}>
                            {isPrivacyBlurred
                              ? "••••••"
                              : point.value.toLocaleString()}
                          </span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={primaryColor}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill={`url(#grad-${id})`}
                  isAnimationActive={!prefersReducedMotion}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded bg-[#021024]/40 animate-pulse" />
          )}
        </div>

        {/* Crisp Horizontal Progress / Telemetry Bar Track */}
        <div className="h-1.5 w-full rounded-full bg-[#021024]/60 overflow-hidden">
          <motion.div
            initial={prefersReducedMotion ? false : { width: 0 }}
            animate={{ width: `${Math.max(6, Math.min(goalPercent, 100))}%` }}
            transition={{ delay: index * 0.04 + 0.15, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full"
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 0 10px ${primaryColor}80`,
            }}
          />
        </div>
      </div>
    </motion.div>
  );
};
