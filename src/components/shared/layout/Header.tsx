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
  Sun,
  Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateColisOrderModal } from "@/components/colis/ColisModals";
import {
  LOCALE_BADGES,
  translateKey,
  type AppLocale,
  type AppTheme,
} from "@/lib/i18n/dictionary";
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
  locale: AppLocale;
  onToggleLocale: () => void;
  theme?: AppTheme;
  onToggleTheme?: () => void;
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
  theme = "dark",
  onToggleTheme,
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
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#A4C639]/20 bg-[var(--bg-surface)]/90 px-4 lg:px-6 backdrop-blur-xl transition-colors">
        {/* Start: Mobile menu button + Brand context + 5m Sync Telemetry Pill */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenMobileMenu}
            className="lg:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label={isRtl ? "فتح القائمة" : "Menu"}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="text-sm font-black text-[var(--text-primary)] tracking-tight hover:text-[#A4C639] transition-colors"
            >
              {translateKey(locale, "app.name")}
            </Link>
            <Link
              href="/carriers"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#4C621A]/20 border border-[#A4C639]/35 text-[11px] font-mono font-bold text-[#A4C639] hover:border-[#D8EB8A]/70 transition-colors"
              title={translateKey(locale, "header.syncActive")}
            >
              <RefreshCw className="h-3 w-3" />
              <span>{translateKey(locale, "header.syncActive")}</span>
            </Link>
            {createdBanner && (
              <span className="hidden xl:inline-flex rounded-full bg-[#4C621A]/25 border border-[#A4C639]/45 px-2.5 py-0.5 text-[11px] font-bold text-[#D8EB8A]">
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
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[var(--bg-surface-elevated)]/80 border border-[#A4C639]/25 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#A4C639]/60 transition-all text-xs cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 text-[#A4C639] shrink-0" />
              <span className="truncate">
                {translateKey(locale, "header.searchPlaceholder")}
              </span>
            </span>
            <kbd
              dir="ltr"
              className="px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[#A4C639]/25 text-[10px] font-mono text-[var(--text-secondary)] tabular-nums shrink-0"
            >
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* End: + Quick 6-Field Order | Notifications Bell | Theme | Language (AR/FR/EN) | Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setQuickOrderOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#4C621A] to-[#A4C639] hover:from-[#A4C639] hover:to-[#D8EB8A] text-[#151C08] text-xs font-extrabold shadow-md shadow-[#4C621A]/25 transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {translateKey(locale, "header.newOrder")}
            </span>
          </button>

          {/* Notifications Bell Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label={translateKey(locale, "header.notificationsTitle")}
              className="relative h-8 w-8 rounded-xl bg-[var(--bg-surface-elevated)] border border-[#A4C639]/25 hover:border-[#A4C639]/60 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#A4C639] ring-2 ring-[var(--bg-surface)]" />
            </button>

            {notifOpen && (
              <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-[var(--bg-surface)] border border-[#A4C639]/30 shadow-2xl p-3 z-50 space-y-2 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#A4C639]/20">
                  <span className="font-bold text-[var(--text-primary)]">
                    {translateKey(locale, "header.notificationsTitle")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {translateKey(locale, "header.close")}
                  </button>
                </div>
                {LIVE_NOTIFICATIONS.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl bg-[var(--bg-surface-elevated)]/70 border border-[#A4C639]/20 p-2.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--text-primary)]">{n.title}</span>
                      <span className="text-[10px] text-[var(--text-secondary)]">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{n.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dark / Light Theme Toggle */}
          {onToggleTheme && (
            <Button
              variant="outline"
              size="icon"
              onClick={onToggleTheme}
              className="h-8 w-8 bg-[var(--bg-surface-elevated)] border-[#A4C639]/25 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#A4C639]/60"
              aria-label={
                theme === "dark"
                  ? translateKey(locale, "header.themeLight")
                  : translateKey(locale, "header.themeDark")
              }
              title={
                theme === "dark"
                  ? translateKey(locale, "header.themeLight")
                  : translateKey(locale, "header.themeDark")
              }
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-[#D8EB8A]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#4C621A]" />
              )}
            </Button>
          )}

          {/* Trilingual Language Switcher (AR / FR / EN) */}
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleLocale}
            className="h-8 px-2.5 bg-[var(--bg-surface-elevated)] border-[#A4C639]/25 text-xs text-[var(--text-primary)] hover:border-[#A4C639]/60"
            aria-label="Switch language (AR / FR / EN)"
          >
            <Languages className="h-3.5 w-3.5 text-[#A4C639] me-1" />
            <span className="font-mono font-bold">{LOCALE_BADGES[locale]}</span>
          </Button>

          {/* User profile */}
          {user?.email ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#A4C639]/25 bg-[var(--bg-surface-elevated)] px-2.5 py-1">
              <UserCheck className="h-4 w-4 text-[#A4C639] shrink-0" />
              <div className="hidden lg:flex flex-col text-start">
                <span className="text-xs font-bold text-[var(--text-primary)] leading-none">
                  {user.name ?? user.email}
                </span>
                <span className="text-[10px] font-mono text-[var(--text-secondary)] mt-0.5">
                  {user.role ?? "SUPER_ADMIN"}
                </span>
              </div>
            </div>
          ) : (
            <Link href="/login">
              <Button
                size="sm"
                className="h-8 bg-[#4C621A] hover:bg-[#A4C639] hover:text-[#151C08] text-[#F5F9DC] font-bold text-xs"
              >
                <LogIn className="h-3.5 w-3.5 me-1" />
                <span>{translateKey(locale, "header.login")}</span>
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
