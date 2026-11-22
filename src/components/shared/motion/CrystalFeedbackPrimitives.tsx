"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw, RotateCcw } from "lucide-react";

export type RadarStatus = "success" | "warning" | "danger";

export interface LiveRadarDotProps {
  status: RadarStatus;
  label?: string;
  className?: string;
}

export function LiveRadarDot({ status, label, className = "" }: LiveRadarDotProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`radar-dot radar-dot-${status}`} aria-hidden="true" />
      {label ? <span className="text-xs font-medium">{label}</span> : null}
    </span>
  );
}

export interface CrystalErrorBannerProps {
  message: string;
  shakeKey?: number | string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function CrystalErrorBanner({
  message,
  shakeKey = 0,
  onRetry,
  retryLabel = "إعادة المحاولة",
}: CrystalErrorBannerProps) {
  return (
    <div
      key={shakeKey}
      role="alert"
      aria-live="assertive"
      className="crystal-error-banner crystal-micro-shake flex items-center justify-between gap-3 px-4 py-3 text-sm"
    >
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0 text-[#EF4444]" />
        <span className="font-medium text-red-200">{message}</span>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-[12px] border border-[#EF4444]/40 bg-[#EF4444]/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#EF4444]/30 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{retryLabel}</span>
        </button>
      ) : null}
    </div>
  );
}

export interface CrystalEmptyStateProps {
  title: string;
  description: string;
  onReset?: () => void;
  resetLabel?: string;
}

export function CrystalEmptyState({
  title,
  description,
  onReset,
  resetLabel = "إعادة ضبط الفلاتر",
}: CrystalEmptyStateProps) {
  return (
    <div className="crystal-card flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <p className="text-base font-bold text-white">{title}</p>
      <p className="max-w-md text-xs text-slate-400">{description}</p>
      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="crystal-btn-primary mt-1 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{resetLabel}</span>
        </button>
      ) : null}
    </div>
  );
}

export interface CrystalFloatingBulkBarProps {
  selectedCount: number;
  label?: string;
  children: React.ReactNode;
  onClear?: () => void;
}

export function CrystalFloatingBulkBar({
  selectedCount,
  label = "عنصر محدد",
  children,
  onClear,
}: CrystalFloatingBulkBarProps) {
  if (selectedCount <= 0) return null;
  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="crystal-bulk-bar fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 px-5 py-3"
    >
      <span className="crystal-pill bg-[#EF4444]/20 border border-[#EF4444]/40 px-2.5 py-1 text-xs font-bold text-red-200 font-mono tabular-nums">
        {selectedCount}
      </span>
      <span className="text-xs font-semibold text-slate-200">{label}</span>
      <div className="h-4 w-px bg-white/15" />
      <div className="flex items-center gap-2">{children}</div>
      {onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="ms-1 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          إلغاء
        </button>
      ) : null}
    </div>
  );
}
