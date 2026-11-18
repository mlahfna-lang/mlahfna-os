"use client";

import * as React from "react";
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  CheckCircle2,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { CorePillarConfig } from "@/lib/pillars-data";
import {
  StaggeredContainer,
  StaggeredItem,
  StaggeredTableBody,
  StaggeredTableRow,
} from "@/components/ui/StaggeredAnimationEngine";

export interface PillarModuleViewProps {
  pillar: CorePillarConfig;
}

export function PillarModuleView({ pillar }: PillarModuleViewProps) {
  const [activeTab, setActiveTab] = React.useState(pillar.tabs[0]?.id || "overview");
  const [tableSearch, setTableSearch] = React.useState("");
  const [isPerformingAction, setIsPerformingAction] = React.useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = React.useState<string | null>(null);

  const filteredRows = React.useMemo(() => {
    if (!tableSearch.trim()) return pillar.tableRows;
    const q = tableSearch.toLowerCase();
    return pillar.tableRows.filter((row) =>
      Object.values(row).some((val) =>
        String(val).toLowerCase().includes(q)
      )
    );
  }, [pillar.tableRows, tableSearch]);

  const handleActionClick = (actionId: string, label: string) => {
    setIsPerformingAction(actionId);
    setTimeout(() => {
      setIsPerformingAction(null);
      setActionSuccessMsg(`Action "${label}" executed successfully under OMEGA-1 clearance.`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
    }, 800);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Feedback */}
      {actionSuccessMsg && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* TOP EXECUTIVE BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30">
              PILLAR #{String(pillar.pillarNumber).padStart(2, "0")}
            </span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
              {pillar.badge}
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE TELEMETRY
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {pillar.title}
            </h1>
            <span className="text-sm sm:text-base font-bold text-[#EF4444]" dir="rtl">
              {pillar.titleAr}
            </span>
          </div>

          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            {pillar.description}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {pillar.actions.map((act) => {
            const isLoading = isPerformingAction === act.id;
            const isDanger = act.variant === "danger";
            const isSecondary = act.variant === "secondary";

            return (
              <button
                key={act.id}
                disabled={isLoading}
                onClick={() => handleActionClick(act.id, act.label)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold font-mono transition-all duration-200 cursor-pointer shadow-md ${
                  isDanger
                    ? "bg-rose-600/20 text-rose-300 border border-rose-500/40 hover:bg-rose-600/30"
                    : isSecondary
                    ? "bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 hover:text-white"
                    : "bg-gradient-to-r from-[#EF4444] to-[#EF4444] text-slate-950 font-black hover:opacity-95 shadow-[#EF4444]/20"
                }`}
              >
                {isLoading ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>{act.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 EXECUTIVE KPI CARDS (Staggered 80ms) */}
      <StaggeredContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {pillar.metrics.map((metric, idx) => (
          <StaggeredItem
            key={idx}
            className="p-4 sm:p-5 rounded-2xl bg-[#1B1E2F] border border-[#242F49] shadow-lg hover:border-[#EF4444]/40 transition-all flex flex-col justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider line-clamp-1">
                  {metric.label}
                </span>
                <span className="text-[11px] font-bold text-slate-400" dir="rtl">
                  {metric.labelAr}
                </span>
              </div>
              <div className="pt-2">
                <span className="text-2xl font-black font-mono tracking-tight text-white tabular-nums">
                  {metric.value}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#242F49] mt-3 text-xs font-mono">
              <span
                className={`flex items-center gap-1 font-semibold tabular-nums ${
                  metric.isPositive ? "text-[#22C55E]" : "text-[#EF4444]"
                }`}
              >
                {metric.trend === "up" ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                <span>{metric.change}</span>
              </span>
              <span className="text-[10px] text-slate-400">Validated Real-Time</span>
            </div>
          </StaggeredItem>
        ))}
      </StaggeredContainer>

      {/* TABBED INTERFACE */}
      <div className="rounded-2xl bg-[#1B1E2F] border border-[#242F49] shadow-xl overflow-hidden">
        {/* Tab Headers */}
        <div className="flex items-center gap-1 p-2 bg-[#121418] border-b border-[#242F49] overflow-x-auto">
          {pillar.tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-[#1B1E2F] text-[#EF4444] border border-[#EF4444]/40 shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-[#1B1E2F]/60"
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-[#EF4444]/20 text-[#EF4444]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content & Table Area */}
        <div className="p-4 sm:p-6 space-y-4">
          {/* Executive Brief Box if available */}
          {pillar.executiveBrief && (
            <div className="p-4 rounded-xl bg-[#121418] border border-[#242F49] text-xs space-y-2">
              <div className="flex items-center gap-2 font-mono font-bold text-[#EF4444] uppercase tracking-wide">
                <ShieldCheck className="h-4 w-4 text-[#EF4444]" />
                <span>Executive Operational Intelligence</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                {pillar.executiveBrief}
              </p>
              {pillar.executiveBriefAr && (
                <p className="text-slate-400 leading-relaxed font-bold" dir="rtl">
                  {pillar.executiveBriefAr}
                </p>
              )}
            </div>
          )}

          {/* Table Search & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
            <div className="relative w-full sm:w-80">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Filter table records..."
                className="w-full ps-9 pe-3 py-2 rounded-xl bg-[#121418] border border-[#242F49] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#EF4444]"
              />
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-slate-400 tabular-nums">
              <span>Showing {filteredRows.length} of {pillar.tableRows.length} records</span>
            </div>
          </div>

          {/* Master Operational Table */}
          <div className="overflow-x-auto rounded-xl border border-[#242F49] bg-[#121418]">
            <table className="w-full text-start text-xs font-mono tabular-nums">
              <thead className="bg-[#1B1E2F] text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#242F49]">
                <tr>
                  {pillar.tableHeaders.map((hdr) => (
                    <th key={hdr.key} className="px-4 py-3 text-start font-bold">
                      <div>{hdr.label}</div>
                      <div className="text-slate-500 text-[9px]" dir="rtl">{hdr.labelAr}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <StaggeredTableBody className="divide-y divide-[#242F49] text-slate-300">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={pillar.tableHeaders.length}
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      No records found matching &quot;{tableSearch}&quot;
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, rIdx) => (
                    <StaggeredTableRow
                      key={String(row.id ?? rIdx)}
                      className="hover:bg-[#1B1E2F]/60 transition-colors"
                    >
                      {pillar.tableHeaders.map((hdr) => (
                        <td key={hdr.key} className="px-4 py-3 whitespace-nowrap">
                          {String(row[hdr.key] ?? "—")}
                        </td>
                      ))}
                    </StaggeredTableRow>
                  ))
                )}
              </StaggeredTableBody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
