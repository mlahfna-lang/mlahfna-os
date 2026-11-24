"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Ship,
  Search,
  FileCheck2,
  ArrowUpLeft,
  FolderOpen,
} from "lucide-react";
import {
  ContainerCabinetDrawer,
  MARITIME_CONTAINERS,
  type MaritimeContainerProfile,
} from "./ContainerCabinetDrawer";
import { ContainerTreeWms } from "@/features/wms/components/ContainerTreeWms";

export function ContainersHubClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<"ALL" | "STAGE_5" | "IN_CUSTOMS">("ALL");
  const [selectedContainer, setSelectedContainer] =
    useState<MaritimeContainerProfile | null>(null);
  const [showWmsTree, setShowWmsTree] = useState(false);

  const visibleContainers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MARITIME_CONTAINERS.filter((c) => {
      if (stageFilter === "STAGE_5" && c.stageIndex < 5) return false;
      if (stageFilter === "IN_CUSTOMS" && c.stageIndex >= 5) return false;
      if (q) {
        const hay = `${c.containerId} ${c.vesselName} ${c.portNetRef} ${c.originPort}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, stageFilter]);

  return (
    <div className="min-h-screen w-full bg-[#121418] text-white space-y-5">
      {/* 2-Row Executive Header */}
      <div className="rounded-2xl bg-[#1A1D24] border border-[#262A34] divide-y divide-[#262A34]">
        <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-black text-[#F8FAFC]">
              الحاويات وخزنة الوثائق (CONTAINERS &amp; PDF Vault)
            </h1>
            <span className="rounded-full bg-[#151C08]/50 border border-[#4C621A]/50 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#D8EB8A]">
              PortNet • Tanger-Med
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setShowWmsTree((prev) => !prev)}
              className="rounded-xl bg-[#121418] border border-[#262A34] hover:border-[#D8EB8A] px-3 py-2 font-bold text-slate-200 cursor-pointer"
            >
              {showWmsTree ? "عرض بطاقات الحاويات" : "شجرة WMS والكراتين"}
            </button>
            <Link
              href="/inventory"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4C621A] hover:bg-[#151C08] px-3.5 py-2 font-bold text-white"
            >
              <span>محطة Dépotage QR</span>
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "ALL", label: `الكل (${MARITIME_CONTAINERS.length})` },
                { id: "STAGE_5", label: "المرحلة 5 — بالمستودع (2)" },
                { id: "IN_CUSTOMS", label: "قيد الجمارك (1)" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStageFilter(t.id)}
                className={`rounded-xl border px-3 py-1.5 font-bold cursor-pointer ${
                  stageFilter === t.id
                    ? "bg-[#151C08]/45 border-[#4C621A] text-white"
                    : "bg-[#121418] border-[#262A34] text-[#94A3B8] hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-72">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث برقم الحاوية MSCU، الباخرة، PortNet..."
              className="w-full rounded-xl bg-[#121418] border border-[#262A34] pr-9 pl-3 py-2 text-white focus:border-[#4C621A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {showWmsTree ? (
        <ContainerTreeWms />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {visibleContainers.map((c) => {
            const totalLanded =
              c.fobValueMad +
              c.freightMad +
              c.customsDutyMad +
              c.tvaImportMad +
              c.transitPortNetMad;

            return (
              <button
                key={c.containerId}
                type="button"
                onClick={() => setSelectedContainer(c)}
                className="text-start rounded-2xl bg-[#1A1D24] border border-[#262A34] hover:border-[#D8EB8A]/50 p-5 space-y-4 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#151C08]/60 border border-[#4C621A]/40 flex items-center justify-center text-[#D8EB8A]">
                      <Ship className="h-5 w-5" />
                    </div>
                    <div>
                      <p dir="ltr" className="font-mono text-sm font-black text-white">
                        {c.containerId}
                      </p>
                      <p className="text-[11px] text-[#94A3B8]">{c.vesselName}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      c.stageIndex >= 5
                        ? "bg-emerald-500/15 text-[#10B981]"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    Stage {c.stageIndex}/5
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums text-xs">
                  <div className="rounded-xl bg-[#121418] border border-[#262A34] p-2">
                    <span className="block text-[10px] text-[#94A3B8]">الكراتين</span>
                    <span className="font-bold text-white">{c.totalCartons}</span>
                  </div>
                  <div className="rounded-xl bg-[#121418] border border-[#262A34] p-2">
                    <span className="block text-[10px] text-[#94A3B8]">الوثائق</span>
                    <span className="font-bold text-[#10B981]">{c.documents.length} PDF</span>
                  </div>
                  <div className="rounded-xl bg-[#121418] border border-[#262A34] p-2">
                    <span className="block text-[10px] text-[#94A3B8]">Landed</span>
                    <span className="font-bold text-[#D8EB8A]">
                      {Math.round(totalLanded / 1000)}k
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#262A34] text-xs">
                  <span className="text-[#94A3B8] inline-flex items-center gap-1">
                    <FileCheck2 className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>{c.portNetRef}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#D8EB8A]">
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>فتح خزانة الحاوية</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <ContainerCabinetDrawer
        container={selectedContainer}
        onClose={() => setSelectedContainer(null)}
      />
    </div>
  );
}
