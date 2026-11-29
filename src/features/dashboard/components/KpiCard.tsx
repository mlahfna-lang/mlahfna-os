"use client";

import React from "react";
import Link from "next/link";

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
  onClick?: () => void;
  href?: string;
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
  onClick,
  href,
}: KpiCardProps) {
  const isRtl = dir === "rtl";

  const content = (
    <article
      onClick={!href ? onClick : undefined}
      className={`relative overflow-hidden rounded-2xl bg-brand-surface backdrop-blur-xl border border-brand-muted/30 p-5 shadow-xl transition-all duration-200 hover:border-brand-primary hover:shadow-2xl ${
        onClick || href ? "cursor-pointer" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-brand-ice truncate">
            {isRtl ? titleAr : titleFr}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-mono font-black tracking-tight text-brand-ice tabular-nums">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-mono font-bold text-brand-muted">
                {unit}
              </span>
            )}
          </div>
        </div>

        <div className="h-10 w-10 shrink-0 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-ice">
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-brand-muted/20 flex items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
            trendPositive
              ? "bg-semantic-success/15 text-semantic-success border border-semantic-success/30"
              : "bg-semantic-danger/15 text-semantic-danger border border-semantic-danger/30"
          }`}
        >
          {trend}
        </span>
        <span className="text-brand-muted truncate text-[11px]">
          {isRtl ? subtitleAr : subtitleFr}
        </span>
        <span className="shrink-0 rounded bg-brand-canvas/70 border border-brand-muted/30 px-1.5 py-0.5 font-mono text-[10px] text-brand-ice">
          {badgeText}
        </span>
      </div>
    </article>
  );

  if (href) {
    return (
      <Link href={href} className="block group">
        {content}
      </Link>
    );
  }

  return content;
}
