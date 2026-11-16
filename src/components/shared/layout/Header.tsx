"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Languages, Shield, LogIn, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
}

export function Header({
  locale,
  onToggleLocale,
  onOpenMobileMenu,
  user,
}: HeaderProps) {
  const isRtl = locale === "ar";

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800/80 bg-slate-950/90 px-4 lg:px-6 backdrop-blur-md">
      {/* Start: Mobile menu button + Context title */}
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
          <span className="text-sm font-semibold text-slate-100">
            {isRtl
              ? "منظومة تسيير المقاولات — Mlahfna OS"
              : "Système de Gestion ERP — Mlahfna OS"}
          </span>
          <Badge variant="outline" className="hidden sm:inline-flex">
            {user?.companyName ?? "MAD (DH)"}
          </Badge>
        </div>
      </div>

      {/* End: Language/RTL switcher + User status */}
      <div className="flex items-center gap-2.5">
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleLocale}
          aria-label={
            isRtl
              ? "التبديل إلى اللغة الفرنسية (LTR)"
              : "Basculer vers l'Arabe (RTL)"
          }
        >
          <Languages className="h-4 w-4 text-emerald-400" />
          <span>{isRtl ? "Français (LTR)" : "العربية (RTL)"}</span>
        </Button>

        {user?.email ? (
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5">
            <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <div className="hidden md:flex flex-col text-start">
              <span className="text-xs font-medium text-white leading-none">
                {user.name ?? user.email}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5">
                {user.role ?? "USER"}
              </span>
            </div>
            <Badge variant="default" className="text-[10px]">
              <Shield className="h-3 w-3 me-1" />
              {user.role ?? "AUTH"}
            </Badge>
          </div>
        ) : (
          <Link href="/login">
            <Button variant="default" size="sm">
              <LogIn className="h-4 w-4" />
              <span>{isRtl ? "تسجيل الدخول" : "Connexion"}</span>
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
