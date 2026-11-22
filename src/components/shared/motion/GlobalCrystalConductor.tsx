"use client";

import * as React from "react";

/**
 * Global Crystal Spotlight Conductor (GPU-only pointer tracking across all 94 routes).
 * Updates --spot-x / --spot-y on the nearest .crystal-spotlight / .crystal-card / .obsidian-card
 * without React re-renders, respecting prefers-reduced-motion.
 */
export function GlobalCrystalConductor() {
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let rafId = 0;
    let lastEvent: PointerEvent | null = null;

    const flush = () => {
      rafId = 0;
      if (!lastEvent) return;
      const target = lastEvent.target;
      if (!(target instanceof Element)) return;
      const card = target.closest(
        ".crystal-spotlight, .crystal-card, .obsidian-card"
      );
      if (card instanceof HTMLElement) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${lastEvent.clientX - rect.left}px`);
        card.style.setProperty("--spot-y", `${lastEvent.clientY - rect.top}px`);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      lastEvent = e;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return null;
}
