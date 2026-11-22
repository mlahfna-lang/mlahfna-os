"use client";

import * as React from "react";

export const CRYSTAL_EASE_ENTER = [0.16, 1, 0.3, 1] as const;
export const CRYSTAL_EASE_DISMISS = [0.4, 0, 1, 1] as const;

export const CRYSTAL_TIMINGS = {
  micro: 0.15,
  surface: 0.24,
  overlay: 0.28,
  staggerStepSec: 0.035,
  staggerMaxCapSec: 0.35,
} as const;

export interface CrystalSpotlightCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CrystalSpotlightCard({
  children,
  className = "",
  onMouseMove,
  ...rest
}: CrystalSpotlightCardProps) {
  const handleMouseMove = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
      onMouseMove?.(e);
    },
    [onMouseMove]
  );

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`crystal-card crystal-spotlight ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export type TelemetryTone = "success" | "warning" | "danger" | "neutral";

export interface TabularOdometerProps {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  tone?: TelemetryTone;
  className?: string;
}

export function TabularOdometer({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  tone = "neutral",
  className = "",
}: TabularOdometerProps) {
  const [displayValue, setDisplayValue] = React.useState<number>(value);
  const [pulseKey, setPulseKey] = React.useState<number>(0);
  const prevRef = React.useRef<number>(value);

  React.useEffect(() => {
    const startVal = prevRef.current;
    const endVal = value;
    if (startVal === endVal) return;

    prevRef.current = endVal;
    setPulseKey((k) => k + 1);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplayValue(endVal);
      return;
    }

    const durationMs = 260;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplayValue(startVal + (endVal - startVal) * eased);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(endVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const formatted = React.useMemo(() => {
    return displayValue.toLocaleString("fr-MA", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }, [displayValue, decimals]);

  const pulseClass =
    pulseKey > 0 && tone !== "neutral" ? `telemetry-pulse-${tone}` : "";

  return (
    <span
      key={pulseKey}
      data-numeric="true"
      className={`font-mono tabular-nums inline-block rounded-md px-1 transition-colors ${pulseClass} ${className}`}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
