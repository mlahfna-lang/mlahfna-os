"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  BookOpen,
  FileText,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Building2,
  Languages,
  QrCode,
  X,
  Sparkles,
  Printer,
  MessageSquare,
  Truck,
  Users,
  ShieldAlert,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ERP_NAVIGATION,
  SECTION_LABELS,
  type NavItem,
} from "@/components/layout/navigation-config";

export type LocaleDir = "rtl" | "ltr";

export interface SidebarUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  permissions?: string[];
  companyId?: string | null;
  companyName?: string | null;
}

export interface SidebarProps {
  locale?: "ar" | "fr";
  dir?: LocaleDir;
  onToggleDir?: () => void;
  user?: SidebarUser | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  companyName?: string | null;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  singularity: Sparkles,
  security: Lock,
  products: Package,
  inventory: Boxes,
  traceability: QrCode,
  labels: Printer,
  pos: ShoppingCart,
  omnichannel: MessageSquare,
  logistics: Truck,
  accounting: BookOpen,
  invoicing: FileText,
  hr: Users,
  audit: ShieldCheck,
  anomalies: ShieldAlert,
};

export function Sidebar({
  locale,
  dir,
  onToggleDir,
  user,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  companyName,
}: SidebarProps) {
  const pathname = usePathname();
  const effectiveLocale: "ar" | "fr" =
    locale ?? (dir === "ltr" ? "fr" : "ar");
  const isRtl = effectiveLocale === "ar";
  const resolvedCompanyName = companyName ?? user?.companyName;

  const sections: NavItem["section"][] = [
    "core",
    "operations",
    "finance",
    "governance",
  ];

  const CollapseIcon = isRtl
    ? collapsed
      ? ChevronLeft
      : ChevronRight
    : collapsed
      ? ChevronRight
      : ChevronLeft;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-100 border-e border-slate-800/80 select-none">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800/80">
        <Link
          href="/"
          className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-400">
            <Building2 className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white">
                Mlahfna OS
              </span>
              <span className="text-[11px] text-slate-400 truncate max-w-[150px]">
                {resolvedCompanyName ??
                  (isRtl ? "مجموعة ملحفنة القابضة" : "Mlahfna Holding ERP")}
              </span>
            </div>
          )}
        </Link>

        {/* Desktop collapse button */}
        {onToggleCollapse && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex h-8 w-8 text-slate-400 hover:text-white"
            aria-label={
              isRtl ? "طي أو توسيع القائمة الجانبية" : "Réduire le menu latéral"
            }
          >
            <CollapseIcon className="h-4 w-4" />
          </Button>
        )}

        {/* Standalone direction toggle when used inside DashboardShell */}
        {onToggleDir && !onToggleCollapse && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleDir}
            className="h-8 w-8 text-slate-400 hover:text-white"
            aria-label={isRtl ? "Basculer vers LTR" : "التبديل إلى RTL"}
          >
            <Languages className="h-4 w-4 text-emerald-400" />
          </Button>
        )}

        {/* Mobile close button */}
        {onCloseMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseMobile}
            className="lg:hidden h-8 w-8 text-slate-400 hover:text-white"
            aria-label={isRtl ? "إغلاق القائمة" : "Fermer le menu"}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav
        aria-label={isRtl ? "التنقل الرئيسي" : "Navigation principale"}
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {sections.map((sectionKey) => {
          const items = ERP_NAVIGATION.filter(
            (item) => item.section === sectionKey
          );
          const sectionTitle = isRtl
            ? SECTION_LABELS[sectionKey].ar
            : SECTION_LABELS[sectionKey].fr;

          return (
            <div key={sectionKey} className="space-y-1">
              {!collapsed && (
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {sectionTitle}
                </p>
              )}
              {items.map((item) => {
                const Icon = ICON_MAP[item.id] ?? LayoutDashboard;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const label = isRtl ? item.labelAr : item.labelFr;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={onCloseMobile}
                    title={collapsed ? label : undefined}
                    className={cn(
                      "group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-emerald-600/15 text-emerald-400 border border-emerald-500/30"
                        : "text-slate-400 hover:bg-slate-900 hover:text-slate-100 border border-transparent"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          isActive
                            ? "text-emerald-400"
                            : "text-slate-400 group-hover:text-slate-200"
                        )}
                      />
                      {!collapsed && (
                        <span className="truncate">{label}</span>
                      )}
                    </div>

                    {!collapsed && item.badge && (
                      <Badge
                        variant={isActive ? "default" : "secondary"}
                        className="ms-2 text-[10px] px-1.5 py-0"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <Separator />

      {/* Compliance Footer */}
      <div className="p-3">
        <div
          className={cn(
            "rounded-lg bg-slate-900/90 border border-slate-800 p-3",
            collapsed && "flex items-center justify-center p-2"
          )}
        >
          {collapsed ? (
            <ShieldCheck
              className="h-4 w-4 text-emerald-400"
              aria-label="CGNC & OWASP Verified"
            />
          ) : (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  {isRtl ? "النظام المحاسبي المغربي" : "Conformité Maroc"}
                </span>
                <Badge variant="success" className="text-[10px]">
                  CGNC / DGI
                </Badge>
              </div>
              <p className="text-[11px] text-slate-400">
                {isRtl
                  ? "محمي بمعايير OWASP & RBAC"
                  : "Sécurisé OWASP Top 10 & RBAC"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-200",
          collapsed ? "w-20" : "w-68"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
