"use client";

import React from "react";

export interface KpiCardProps {
  titleAr: string;
  titleFr: string;
  value: string;
  unit?: string;
  subtitleAr: string;
  subtitleFr: string;
  trend: string;
  trendPositive?: boolean;
  badgeText: string;
  dir: "rtl" | "ltr";
  icon: React.ComponentType<{ className?: string }>;
}

export function KpiCard({
  titleAr,
  titleFr,
  value,
  unit,
  subtitleAr,
  subtitleFr,
  trend,
  trendPositive = true,
  badgeText,
  dir,
  icon: Icon,
}: KpiCardProps) {
  const isRtl = dir === "rtl";

  return (
    <article className="relative overflow-hidden rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-lg hover:border-emerald-500/40 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 truncate">
            {isRtl ? titleAr : titleFr}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-white tabular-nums">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-semibold text-emerald-400 font-mono">
                {unit}
              </span>
            )}
          </div>
        </div>

        <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
            trendPositive
              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
              : "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30"
          }`}
        >
          {trend}
        </span>
        <span className="text-slate-400 truncate text-[11px]">
          {isRtl ? subtitleAr : subtitleFr}
        </span>
        <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
          {badgeText}
        </span>
      </div>
    </article>
  );
}
