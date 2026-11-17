"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  ArrowRight,
  LayoutDashboard,
  Scissors,
  Ship,
  ShoppingBag,
  Store,
  Receipt,
  Cpu,
  Building2,
  Users,
  Brain,
  ShieldAlert,
  Boxes,
  Megaphone,
  Headphones,
  Server,
  LineChart,
  FileCheck,
  Terminal,
  Truck,
  Award,
  Bot,
  Globe,
  Sparkles,
  Layers,
  Wallet,
  Flame,
  Activity,
  ScrollText,
  TrendingUp,
  Factory,
} from "lucide-react";
import { ALL_30_CORE_PILLARS, type CorePillarConfig } from "@/lib/pillars-data";

const PILLAR_ICONS: Record<string, React.ElementType> = {
  LayoutDashboard,
  Scissors,
  Ship,
  ShoppingBag,
  Store,
  Receipt,
  Cpu,
  Building2,
  Users,
  Brain,
  ShieldAlert,
  Boxes,
  Megaphone,
  Headphones,
  Server,
  LineChart,
  FileCheck,
  Terminal,
  Truck,
  Award,
  Bot,
  Globe,
  Sparkles,
  Layers,
  Wallet,
  Flame,
  Activity,
  ScrollText,
  TrendingUp,
  Factory,
};

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleClose = React.useCallback(() => {
    setQuery("");
    onClose();
  }, [onClose]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) handleClose();
      } else if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  const filteredPillars = React.useMemo(() => {
    if (!query.trim()) return ALL_30_CORE_PILLARS;
    const q = query.toLowerCase();
    return ALL_30_CORE_PILLARS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.titleAr.includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  const handleSelect = (pillar: CorePillarConfig) => {
    handleClose();
    router.push(`/${pillar.slug}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-md">
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-[#111827] border border-slate-700/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-700/60 bg-[#0b0f19]">
          <Search className="h-5 w-5 text-[#EF4444] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all 30 pillars, fabrics, branches, or modules... (Ctrl+K)"
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={handleClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {filteredPillars.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No matching modules found for &quot;{query}&quot;
            </div>
          ) : (
            filteredPillars.map((pillar) => {
              const IconComponent = PILLAR_ICONS[pillar.icon] || LayoutDashboard;
              return (
                <button
                  key={pillar.id}
                  onClick={() => handleSelect(pillar)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/80 group transition-all text-start"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-slate-900 border border-slate-700 text-[#EF4444] group-hover:border-[#EF4444]/50 group-hover:bg-[#EF4444]/10 transition-colors shrink-0">
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#EF4444]">
                          #{String(pillar.pillarNumber).padStart(2, "0")}
                        </span>
                        <span className="text-sm font-semibold text-slate-200 group-hover:text-white">
                          {pillar.title}
                        </span>
                        <span className="text-[11px] font-bold text-slate-400" dir="rtl">
                          {pillar.titleAr}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {pillar.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ps-3">
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 border border-slate-700 text-slate-300">
                      /{pillar.slug}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-[#EF4444] transition-colors" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#0b0f19] border-t border-slate-800/80 text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                ↑↓
              </kbd>{" "}
              Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                ESC
              </kbd>{" "}
              Close
            </span>
          </div>
          <span className="font-mono text-emerald-500">MLAHFNA OS v4.0</span>
        </div>
      </div>
    </div>
  );
}
