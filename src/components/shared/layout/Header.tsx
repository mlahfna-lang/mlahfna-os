"use client";

import * as React from "react";
import Link from "next/link";
import {
  Menu,
  Languages,
  LogIn,
  UserCheck,
  Search,
  Plus,
  Bell,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateColisOrderModal } from "@/components/colis/ColisModals";
import {
  createColisParcelFromInput,
  INITIAL_COLIS_PARCELS,
} from "@/features/colis/colis-engine";
import type { ColisParcelRecord, CreateColisOrderInput } from "@/features/colis/types";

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

const COLIS_STORAGE_KEY = "mlahfna_colis_hub_v1";

const CARRIER_NAMES: Record<string, string> = {
  "ozon-express": "Ozon Express",
  cathedis: "Cathedis",
  aramex: "Aramex",
};

const LIVE_NOTIFICATIONS = [
  {
    id: "n1",
    title: "تنبيه 🚨🚨 موزع Ozon Express",
    body: "تم إخطار الموزع 0667445566 والزبون للطلبية MLH-2026-4102",
    time: "منذ 4 دقائق",
    tone: "amber" as const,
  },
  {
    id: "n2",
    title: "مطابقة فيرمون CIH BANK ✓",
    body: "تم تأكيد تحويل 1,290 MAD للطلبية MLH-2026-4105 (Facturé & Viré)",
    time: "منذ 18 دقيقة",
    tone: "emerald" as const,
  },
  {
    id: "n3",
    title: "مرتجع بانتظار الفحص البصري QR",
    body: "MLH-2026-4106 (LE REEM) في طريق العودة من طنجة",
    time: "منذ 35 دقيقة",
    tone: "red" as const,
  },
];

export function Header({
  locale,
  onToggleLocale,
  onOpenMobileMenu,
  user,
  onOpenCommandPalette,
}: HeaderProps) {
  const isRtl = locale === "ar";
  const [quickOrderOpen, setQuickOrderOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [createdBanner, setCreatedBanner] = React.useState<string | null>(null);

  const handleQuickCreateOrder = (input: CreateColisOrderInput) => {
    try {
      const raw = window.localStorage.getItem(COLIS_STORAGE_KEY);
      const existing: ColisParcelRecord[] = raw
        ? (JSON.parse(raw) as ColisParcelRecord[])
        : INITIAL_COLIS_PARCELS;
      const created = createColisParcelFromInput(
        input,
        existing.map((p) => p.unifiedCode),
        CARRIER_NAMES[input.carrierSlug] ?? input.carrierSlug
      );
      window.localStorage.setItem(
        COLIS_STORAGE_KEY,
        JSON.stringify([created, ...existing])
      );
      setCreatedBanner(`تمت إضافة ${created.unifiedCode} إلى COLIS`);
      window.setTimeout(() => setCreatedBanner(null), 4000);
    } catch {
      // Ignore storage failure
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#262A34] bg-[#0B0D11]/90 px-4 lg:px-6 backdrop-blur-xl">
        {/* Start: Mobile menu button + Brand context + 5m Sync Telemetry Pill */}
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
            <Link
              href="/dashboard"
              className="text-sm font-black text-white tracking-tight hover:text-[#FFA586] transition-colors"
            >
              MLAHFNA OS
            </Link>
            <Link
              href="/carriers"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-mono font-bold text-[#10B981] hover:border-[#10B981]/60 transition-colors"
              title="مزامنة شركات التوصيل كل 5 دقائق (24/7)"
            >
              <RefreshCw className="h-3 w-3" />
              <span>5m Sync • Active</span>
            </Link>
            {createdBanner && (
              <span className="hidden xl:inline-flex rounded-full bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                {createdBanner}
              </span>
            )}
          </div>
        </div>

        {/* Center: Global Command Palette Quick Trigger (Cmd+K) */}
        <div className="hidden sm:flex items-center justify-center flex-1 max-w-md mx-4">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#1A1D24]/80 border border-[#262A34] text-[#94A3B8] hover:text-white hover:border-[#FFA586]/40 transition-all text-xs cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 text-[#FFA586] shrink-0" />
              <span className="truncate">
                {isRtl
                  ? "بحث سريع: MLH-XXXX، الهاتف، الحاوية، SKU..."
                  : "Quick search: MLH-XXXX, Phone, Container, SKU..."}
              </span>
            </span>
            <kbd
              dir="ltr"
              className="px-1.5 py-0.5 rounded bg-[#121418] border border-[#262A34] text-[10px] font-mono text-slate-300 tabular-nums shrink-0"
            >
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* End: + Quick 6-Field Order | Notifications Bell | Language | Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setQuickOrderOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#690C25] to-[#B51A2B] hover:from-[#B51A2B] hover:to-[#690C25] text-white text-xs font-bold shadow-md shadow-[#B51A2B]/25 transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {isRtl ? "طلبية جديدة" : "Nouvelle Commande"}
            </span>
          </button>

          {/* Notifications Bell Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="الإشعارات"
              className="relative h-8 w-8 rounded-xl bg-[#1A1D24] border border-[#262A34] hover:border-[#FFA586]/50 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#B51A2B] ring-2 ring-[#0B0D11]" />
            </button>

            {notifOpen && (
              <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-[#1A1D24] border border-[#262A34] shadow-2xl p-3 z-50 space-y-2 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#262A34]">
                  <span className="font-bold text-white">نبض التنبيهات الحية</span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] text-[#94A3B8] hover:text-white cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>
                {LIVE_NOTIFICATIONS.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl bg-[#121418] border border-[#262A34] p-2.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">{n.title}</span>
                      <span className="text-[10px] text-[#94A3B8]">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{n.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Language switcher */}
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleLocale}
            className="h-8 px-2.5 bg-[#1A1D24] border-[#262A34] text-xs text-slate-300 hover:text-white hover:bg-white/[0.06]"
            aria-label={isRtl ? "التبديل إلى الفرنسية" : "Basculer vers l'Arabe"}
          >
            <Languages className="h-3.5 w-3.5 text-[#FFA586] me-1" />
            <span>{isRtl ? "FR" : "عربي"}</span>
          </Button>

          {/* User profile */}
          {user?.email ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#262A34] bg-[#1A1D24] px-2.5 py-1">
              <UserCheck className="h-4 w-4 text-[#10B981] shrink-0" />
              <div className="hidden lg:flex flex-col text-start">
                <span className="text-xs font-bold text-white leading-none">
                  {user.name ?? user.email}
                </span>
                <span className="text-[10px] font-mono text-[#94A3B8] mt-0.5">
                  {user.role ?? "SUPER_ADMIN"}
                </span>
              </div>
            </div>
          ) : (
            <Link href="/login">
              <Button
                size="sm"
                className="h-8 bg-[#B51A2B] hover:bg-[#690C25] text-white font-bold text-xs"
              >
                <LogIn className="h-3.5 w-3.5 me-1" />
                <span>{isRtl ? "دخول" : "Login"}</span>
              </Button>
            </Link>
          )}
        </div>
      </header>

      <CreateColisOrderModal
        isOpen={quickOrderOpen}
        onClose={() => setQuickOrderOpen(false)}
        onCreate={handleQuickCreateOrder}
      />
    </>
  );
}
