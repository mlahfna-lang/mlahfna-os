"use client";

import * as React from "react";
import Link from "next/link";
import {
  Menu,
  Languages,
  LogIn,
  UserCheck,
  Search,
  AlertOctagon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface HeaderUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  permissions?: string[];
  companyName?: string | null;
  avatarUrl?: string | null;
}

export interface HeaderProps {
  locale: "ar" | "fr";
  onToggleLocale: () => void;
  onOpenMobileMenu: () => void;
  user?: HeaderUser | null;
  onOpenCommandPalette?: () => void;
}

export function Header({
  locale,
  onToggleLocale,
  onOpenMobileMenu,
  user,
  onOpenCommandPalette,
}: HeaderProps) {
  const isRtl = locale === "ar";
  const [emergencyActive, setEmergencyActive] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-700/80 bg-[#0b0f19]/95 px-4 lg:px-6 backdrop-blur-md">
      {/* Start: Mobile menu button + Brand context */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileMenu}
          className="lg:hidden text-slate-300 hover:text-white"
          aria-label={isRtl ? "فتح القائمة" : "Ouvrir le menu"}
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2.5">
          <span className="text-sm font-black text-white tracking-tight">
            MLAHFNA OS
          </span>
          <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            v4.0 Hyper-Enterprise
          </span>
          <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>HOLDING ONLINE</span>
          </div>
        </div>
      </div>

      {/* Center: Global Command Palette Quick Trigger */}
      <div className="hidden sm:flex items-center justify-center flex-1 max-w-md mx-4">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200 hover:border-amber-500/50 transition-all text-xs font-mono shadow-inner cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-amber-500" />
            <span>
              {isRtl ? "البحث في الـ 30 قطاعاً، الأقمشة، الفروع..." : "Recherche 30 piliers, tissus, dépôts..."}
            </span>
          </span>
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-amber-500">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* End: Emergency Toggle + Language + Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Emergency Hold Toggle */}
        <button
          onClick={() => setEmergencyActive((prev) => !prev)}
          title={isRtl ? "بروتوكول الطوارئ والحماية" : "Protocole d'urgence Fail-Safe"}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            emergencyActive
              ? "bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/30"
              : "bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200"
          }`}
        >
          <AlertOctagon className="h-3.5 w-3.5 text-rose-500" />
          <span className="hidden xl:inline text-[11px]">
            {emergencyActive ? "HOLD ENGAGED" : "FAIL-SAFE"}
          </span>
        </button>

        {/* Language switcher */}
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleLocale}
          className="h-8 px-2.5 bg-slate-900 border-slate-700 text-xs text-slate-300 hover:text-white hover:bg-slate-800"
          aria-label={isRtl ? "التبديل إلى الفرنسية" : "Basculer vers l'Arabe"}
        >
          <Languages className="h-3.5 w-3.5 text-emerald-400 me-1" />
          <span>{isRtl ? "FR" : "عربي"}</span>
        </Button>

        {/* User profile */}
        {user?.email ? (
          <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1">
            <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <div className="hidden md:flex flex-col text-start">
              <span className="text-xs font-bold text-white leading-none">
                {user.name ?? user.email}
              </span>
              <span className="text-[10px] font-mono text-amber-500 mt-0.5">
                {user.role ?? "OMEGA-1"}
              </span>
            </div>
          </div>
        ) : (
          <Link href="/login">
            <Button
              size="sm"
              className="h-8 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
            >
              <LogIn className="h-3.5 w-3.5 me-1" />
              <span>{isRtl ? "دخول" : "Login"}</span>
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
