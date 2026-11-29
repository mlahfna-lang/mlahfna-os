"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, QrCode, Tag, Check, Download, Layers } from "lucide-react";
import { CompactProductSticker } from "@/components/shared/CompactProductSticker";

export default function WorkshopPrintLabelsPage() {
  const [selectedBatch, setSelectedBatch] = useState("LOT-MLH-2026-001");
  const [copies, setCopies] = useState(25);
  const [printSuccess, setPrintSuccess] = useState(false);

  const handlePrint = () => {
    window.print();
    setPrintSuccess(true);
    setTimeout(() => setPrintSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#C1E8FF] p-4 sm:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-[#121418]/80 backdrop-blur-xl border border-white/[0.08]">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="h-10 w-10 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-white/70 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white font-mono">
                  طباعة لصاقات الباركود والـ RFID (Print Labels)
                </h1>
                <span className="text-[10px] font-mono font-bold text-[#00F0FF] bg-[#00F0FF]/15 px-2 py-0.5 rounded-full border border-[#00F0FF]/30">
                  THERMAL 50×30mm
                </span>
              </div>
              <p className="text-xs text-white/60 font-mono mt-0.5">
                توليد وطباعة اللصاقات المشفرة لكراتين ورولات ورشة الحياكة بالعيون
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="h-11 px-5 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#10B981] hover:brightness-110 active:scale-95 text-[#021024] font-mono text-xs font-bold flex items-center gap-2 shadow-[0_0_20px_rgba(0,240,255,0.4)] cursor-pointer"
            >
              <Printer className="h-4 w-4 stroke-[2.5]" />
              <span>{printSuccess ? "تم الإرسال للطابعة ✓" : "طباعة الدفعة الحالية"}</span>
            </button>
          </div>
        </div>

        {/* Sticker Preview Grid */}
        <div className="p-6 rounded-3xl bg-[#121418]/60 backdrop-blur-xl border border-white/[0.08] space-y-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <span className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
              <Tag className="h-4 w-4 text-[#00F0FF]" />
              <span>Aperçu de l'étiquette thermique (50mm × 30mm)</span>
            </span>
            <div className="flex items-center gap-2 font-mono text-xs text-white/60">
              <span>Copies:</span>
              <input
                type="number"
                min="1"
                max="500"
                value={copies}
                onChange={(e) => setCopies(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-16 h-8 px-2 rounded-lg bg-[#050507] border border-white/[0.1] text-center font-bold text-[#00F0FF]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 p-6 bg-black/40 rounded-2xl border border-white/[0.05]">
            <CompactProductSticker
              sku="MLH-JQD-5PK"
              barcodeValue="6111234500029"
              brand="MLAHFNA"
              subtitle="Jacquard 5-Pack Bundle • Laâyoune Dépôt Central"
            />
            <CompactProductSticker
              sku="DOU-SDE-WNT"
              barcodeValue="6111234500043"
              brand="DÔU"
              subtitle="Suede Winter Cloak (Ed. Or) • Atelier Royal Casablanca"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
