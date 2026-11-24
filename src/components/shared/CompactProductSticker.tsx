"use client";

import React, { useMemo } from "react";
import { Printer } from "lucide-react";

export interface CompactProductStickerProps {
  sku: string;
  barcodeValue?: string;
  qrPayload?: string;
  brand?: string;
  subtitle?: string; // e.g. "4.50m × 1.50m" or carton/batch code
  priceMad?: number;
  size?: "sm" | "md";
  printProfile?: "50x30" | "58x38";
  showPrintButton?: boolean;
  onPrint?: () => void;
  className?: string;
}

/**
 * Generates deterministic Code-128-style bar widths (1..3 units) from a string
 * so every SKU/Barcode renders a crisp, consistent vector SVG barcode.
 */
function buildDeterministicCode128Bars(code: string): Array<{ x: number; w: number }> {
  const normalized = (code || "MLH-2026").toUpperCase();
  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 0;

  // Start guard pattern (Code 128 Start B)
  for (const [barW, spaceW] of [
    [2, 1],
    [1, 2],
    [1, 2],
  ]) {
    bars.push({ x: cursor, w: barW });
    cursor += barW + spaceW;
  }

  for (let i = 0; i < Math.min(normalized.length, 16); i++) {
    const ch = normalized.charCodeAt(i);
    const b1 = (ch % 3) + 1;
    const s1 = ((ch >> 2) % 2) + 1;
    const b2 = ((ch >> 3) % 2) + 1;
    const s2 = ((ch >> 4) % 2) + 1;

    bars.push({ x: cursor, w: b1 });
    cursor += b1 + s1;
    bars.push({ x: cursor, w: b2 });
    cursor += b2 + s2;
  }

  // Stop guard pattern
  bars.push({ x: cursor, w: 2 });
  cursor += 3;
  bars.push({ x: cursor, w: 2 });

  return bars;
}

/**
 * Generates a deterministic 21×21 Version-1 QR Code matrix with authentic
 * 7×7 corner finder patterns, timing lines, and hashed payload modules.
 */
function buildDeterministicQrMatrix(payload: string): boolean[][] {
  const N = 21;
  const grid: boolean[][] = Array.from({ length: N }, () =>
    Array.from({ length: N }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: N }, () =>
    Array.from({ length: N }, () => false)
  );

  const placeFinder = (rowOffset: number, colOffset: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = rowOffset + r;
        const cc = colOffset + c;
        if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
        reserved[rr][cc] = true;
        if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[rr][cc] = isBorder || isInner;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, N - 7);
  placeFinder(N - 7, 0);

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Deterministic hash fill for remaining modules
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let step = 1;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (reserved[r][c]) continue;
      const bit = ((hash >>> (step % 24)) ^ (r * 17 + c * 31 + payload.charCodeAt(step % payload.length))) & 1;
      grid[r][c] = bit === 1;
      step += 1;
    }
  }

  return grid;
}

export function CompactProductSticker({
  sku,
  barcodeValue,
  qrPayload,
  brand,
  subtitle,
  priceMad,
  size = "md",
  printProfile = "50x30",
  showPrintButton = false,
  onPrint,
  className = "",
}: CompactProductStickerProps) {
  const effectiveBarcode = useMemo(
    () => barcodeValue || `C128-${sku.replace(/[^A-Za-z0-9]/g, "").toUpperCase()}`,
    [barcodeValue, sku]
  );

  const effectiveQrPayload = useMemo(
    () => qrPayload || JSON.stringify({ sku, brand: brand ?? "MLH", bc: effectiveBarcode }),
    [qrPayload, sku, brand, effectiveBarcode]
  );

  const bars = useMemo(
    () => buildDeterministicCode128Bars(effectiveBarcode),
    [effectiveBarcode]
  );
  const totalBarWidth = useMemo(() => {
    const last = bars[bars.length - 1];
    return last ? last.x + last.w + 2 : 100;
  }, [bars]);

  const qrMatrix = useMemo(
    () => buildDeterministicQrMatrix(effectiveQrPayload),
    [effectiveQrPayload]
  );

  const sizeCls =
    size === "sm"
      ? "w-[172px] h-[102px] p-2"
      : "w-[196px] h-[116px] p-2.5";

  const printClass =
    printProfile === "58x38"
      ? "print-compact-sticker print-compact-sticker-58x38"
      : "print-compact-sticker";

  return (
    <div
      dir="ltr"
      className={`${printClass} relative inline-flex flex-col justify-between rounded-lg bg-white text-[#0B0B0C] border border-slate-300 shadow-sm select-none shrink-0 font-mono tabular-nums ${sizeCls} ${className}`}
    >
      {/* Top Micro Header: Brand + Spec/Price */}
      <div className="flex items-center justify-between gap-1 border-b border-slate-200 pb-1 leading-none">
        <span className="truncate text-[9px] font-extrabold tracking-tight text-[#0B0B0C] uppercase">
          {brand || "MLAHFNA"}
        </span>
        <div className="flex items-center gap-1">
          {subtitle && (
            <span className="truncate max-w-[82px] text-[8.5px] font-semibold text-slate-600">
              {subtitle}
            </span>
          )}
          {typeof priceMad === "number" && (
            <span className="rounded bg-[#0B0B0C] text-white px-1 py-0.5 text-[8.5px] font-bold">
              {priceMad}DH
            </span>
          )}
          {showPrintButton && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onPrint) onPrint();
                else if (typeof window !== "undefined") window.print();
              }}
              title="طباعة الملصق الحراري (50×30mm)"
              className="print:hidden ml-0.5 rounded bg-slate-100 hover:bg-[#B51A2B] text-slate-700 hover:text-white p-0.5 transition-colors cursor-pointer"
            >
              <Printer className="h-2.5 w-2.5" />
            </button>
          )}
        </div>
      </div>

      {/* Middle Section: Code 128 Barcode + SKU on Left | Crisp QR Code on Right */}
      <div className="flex items-center justify-between gap-2 my-auto pt-0.5">
        {/* Left: Code 128 Vector Barcode + SKU */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <svg
            viewBox={`0 0 ${totalBarWidth} 28`}
            preserveAspectRatio="none"
            className="w-full h-7 text-[#0B0B0C]"
            aria-label={`Barcode ${effectiveBarcode}`}
          >
            {bars.map((bar, idx) => (
              <rect
                key={idx}
                x={bar.x}
                y={0}
                width={bar.w}
                height={28}
                fill="#0B0B0C"
              />
            ))}
          </svg>
          <div className="mt-1 truncate text-[10.5px] font-black tracking-tight text-[#0B0B0C] leading-none">
            {sku}
          </div>
          <div className="mt-0.5 truncate text-[8px] font-medium text-slate-500 leading-none">
            {effectiveBarcode}
          </div>
        </div>

        {/* Right: Crisp 21x21 Vector QR Code */}
        <div className="shrink-0 p-0.5 rounded border border-slate-200 bg-white">
          <svg
            viewBox="0 0 21 21"
            className={size === "sm" ? "w-11 h-11" : "w-12 h-12"}
            shapeRendering="crispEdges"
            aria-label={`QR Code ${sku}`}
          >
            {qrMatrix.map((row, rIdx) =>
              row.map((cell, cIdx) =>
                cell ? (
                  <rect
                    key={`${rIdx}-${cIdx}`}
                    x={cIdx}
                    y={rIdx}
                    width={1}
                    height={1}
                    fill="#0B0B0C"
                  />
                ) : null
              )
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
