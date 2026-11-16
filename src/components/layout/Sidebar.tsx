"use client";

/**
 * Mlahfna OS — Obsidian Glassmorphism Sidebar
 * ------------------------------------------------------------------
 * - RTL / LTR aware (Tailwind logical properties only: ps/pe/ms/me/start/end)
 * - Controlled or uncontrolled collapse (260px ↔ 72px)
 * - Shared-layout active indicator (`layoutId="active-indicator"`)
 * - Spring accordions, portal glass tooltips when collapsed
 * - Mobile drawer
 */

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  type Transition,
} from "framer-motion";
import {
  Bot,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  Truck,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type LocaleDir = "rtl" | "ltr";
type Locale = "ar" | "fr";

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
  locale?: Locale;
  dir?: LocaleDir;
  /** Kept for backward compatibility with older shells. */
  onToggleDir?: () => void;
  user?: SidebarUser | null;
  /** Controlled collapse state. Omit to let the sidebar manage itself. */
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  companyName?: string | null;
}

interface NavLeaf {
  id: string;
  href: string;
  label: Record<Locale, string>;
}

interface NavGroup {
  id: string;
  href: string;
  icon: LucideIcon;
  label: Record<Locale, string>;
  /** Extra paths that should mark this item active (exact match). */
  aliases?: string[];
  children?: NavLeaf[];
}

/* ------------------------------------------------------------------ */
/* Navigation data — The Pillars                                       */
/* ------------------------------------------------------------------ */

export const SIDEBAR_NAVIGATION: readonly NavGroup[] = [
  {
    id: "dashboard",
    href: "/dashboard",
    aliases: ["/"],
    icon: LayoutDashboard,
    label: { ar: "لوحة القيادة", fr: "Tableau de bord" },
  },
  {
    id: "products",
    href: "/products",
    icon: Package,
    label: { ar: "المخزون والمنتجات", fr: "Stocks & Produits" },
    children: [
      { id: "products-list", href: "/products", label: { ar: "المنتجات", fr: "Produits" } },
      { id: "products-warehouses", href: "/products/warehouses", label: { ar: "المخازن", fr: "Entrepôts" } },
      { id: "products-transfers", href: "/products/transfers", label: { ar: "التحويلات", fr: "Transferts" } },
    ],
  },
  {
    id: "finance",
    href: "/finance",
    icon: Wallet,
    label: { ar: "المالية والمحاسبة", fr: "Finance & Comptabilité" },
    children: [
      { id: "finance-accounts", href: "/finance/accounts", label: { ar: "دليل الحسابات", fr: "Plan comptable" } },
      { id: "finance-journal", href: "/finance/journal", label: { ar: "القيود اليومية", fr: "Écritures journal" } },
      { id: "finance-reports", href: "/finance/reports", label: { ar: "التقارير", fr: "Rapports" } },
    ],
  },
  {
    id: "ai",
    href: "/singularity/ai",
    icon: Bot,
    label: { ar: "الذكاء الاصطناعي", fr: "Intelligence artificielle" },
  },
  {
    id: "security",
    href: "/audit/security",
    icon: ShieldCheck,
    label: { ar: "الأمن السيبراني", fr: "Cybersécurité" },
  },
  {
    id: "hr",
    href: "/hr",
    icon: Users,
    label: { ar: "الموارد البشرية", fr: "Ressources humaines" },
  },
  {
    id: "logistics",
    href: "/logistics",
    icon: Truck,
    label: { ar: "اللوجستيك", fr: "Logistique" },
  },
  {
    id: "settings",
    href: "/settings",
    icon: Settings,
    label: { ar: "الإعدادات", fr: "Paramètres" },
  },
  {
    id: "admin",
    href: "/admin",
    icon: ShieldCheck,
    label: { ar: "لوحة الإدارة", fr: "Administration" },
  },
];

/* ------------------------------------------------------------------ */
/* Motion presets                                                      */
/* ------------------------------------------------------------------ */

const SPRING: Transition = { type: "spring", stiffness: 300, damping: 30 };
const WIDTH_SPRING: Transition = { type: "spring", stiffness: 260, damping: 32 };
const FADE: Transition = { duration: 0.18, ease: [0.4, 0, 0.2, 1] };

const EXPANDED_W = 260;
const COLLAPSED_W = 72;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function matches(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Resolve the single most specific active href for the current route. */
function resolveActiveId(pathname: string): string | null {
  let best: { id: string; len: number } | null = null;
  const consider = (id: string, href: string) => {
    if (matches(pathname, href) && (!best || href.length > best.len)) {
      best = { id, len: href.length };
    }
  };
  for (const group of SIDEBAR_NAVIGATION) {
    if (group.children?.length) {
      group.children.forEach((leaf) => consider(leaf.id, leaf.href));
    } else {
      consider(group.id, group.href);
    }
    group.aliases?.forEach((alias) => {
      if (pathname === alias) best = { id: group.id, len: Number.MAX_SAFE_INTEGER };
    });
  }
  return (best as { id: string; len: number } | null)?.id ?? null;
}

function initials(name?: string | null) {
  if (!name) return "M";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/* ------------------------------------------------------------------ */
/* Active indicator (shared layout)                                    */
/* ------------------------------------------------------------------ */

function ActiveIndicator() {
  return (
    <motion.span
      layoutId="active-indicator"
      transition={SPRING}
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-r from-red-500/10 to-transparent rtl:bg-gradient-to-l"
    >
      <span className="absolute inset-y-1.5 start-0 w-[3px] rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.55)]" />
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* Collapsible label                                                   */
/* ------------------------------------------------------------------ */

function RevealText({
  show,
  className,
  children,
}: {
  show: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.span
          key="label"
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: "auto" }}
          exit={{ opacity: 0, width: 0 }}
          transition={FADE}
          className={cn("overflow-hidden whitespace-nowrap", className)}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Glass tooltip (portal so it escapes the scroll container)           */
/* ------------------------------------------------------------------ */

interface TooltipState {
  groupId: string;
  top: number;
  inline: number; // distance from the sidebar's edge (left in LTR, right in RTL)
}

const emptySubscribe = () => () => {};

function GlassTooltip({
  state,
  group,
  locale,
  isRtl,
  activeId,
  onEnter,
  onLeave,
  onNavigate,
}: {
  state: TooltipState | null;
  group: NavGroup | undefined;
  locale: Locale;
  isRtl: boolean;
  activeId: string | null;
  onEnter: () => void;
  onLeave: () => void;
  onNavigate: () => void;
}) {
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {state && group && (
        <motion.div
          key={state.groupId}
          dir={isRtl ? "rtl" : "ltr"}
          role="tooltip"
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          initial={{ opacity: 0, scale: 0.94, x: isRtl ? 6 : -6, y: "-50%" }}
          animate={{ opacity: 1, scale: 1, x: 0, y: "-50%" }}
          exit={{ opacity: 0, scale: 0.96, x: isRtl ? 4 : -4, y: "-50%" }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          style={{
            top: state.top,
            ...(isRtl ? { right: state.inline } : { left: state.inline }),
            transformOrigin: isRtl ? "right center" : "left center",
          }}
          className="fixed z-[70] ps-2"
        >
          <div className="min-w-[168px] overflow-hidden rounded-xl border border-white/10 bg-[#242F49]/95 p-1.5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
            {group.children?.length ? (
              <>
                <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  {group.label[locale]}
                </p>
                <div className="space-y-0.5">
                  {group.children.map((leaf) => (
                    <Link
                      key={leaf.id}
                      href={leaf.href}
                      onClick={onNavigate}
                      className={cn(
                        "flex h-8 items-center rounded-md px-2.5 text-[13px] transition-colors",
                        activeId === leaf.id
                          ? "bg-white/[0.06] text-white"
                          : "text-gray-400 hover:bg-white/[0.04] hover:text-white"
                      )}
                    >
                      {leaf.label[locale]}
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <span className="block whitespace-nowrap px-2.5 py-1 text-[13px] font-medium text-gray-200">
                {group.label[locale]}
              </span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */

export function Sidebar({
  locale,
  dir,
  user,
  collapsed: collapsedProp,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  companyName,
}: SidebarProps) {
  const pathname = usePathname() ?? "/";
  const effectiveLocale: Locale = locale ?? (dir === "ltr" ? "fr" : "ar");
  const isRtl = effectiveLocale === "ar";
  const resolvedCompany =
    companyName ?? user?.companyName ?? (isRtl ? "مجموعة ملحفنة القابضة" : "Mlahfna Holding");

  /* Collapse: controlled or uncontrolled */
  const [innerCollapsed, setInnerCollapsed] = React.useState(false);
  const isControlled = collapsedProp !== undefined;
  const collapsed = isControlled ? collapsedProp : innerCollapsed;
  const toggleCollapse = React.useCallback(() => {
    if (onToggleCollapse) onToggleCollapse();
    if (!isControlled) setInnerCollapsed((v) => !v);
  }, [isControlled, onToggleCollapse]);

  /* Active route */
  const activeId = React.useMemo(() => resolveActiveId(pathname), [pathname]);
  const activeGroupId = React.useMemo(
    () =>
      SIDEBAR_NAVIGATION.find(
        (g) => g.id === activeId || g.children?.some((c) => c.id === activeId)
      )?.id ?? null,
    [activeId]
  );

  /* Accordion */
  const [openGroups, setOpenGroups] = React.useState<Set<string>>(
    () => new Set(activeGroupId ? [activeGroupId] : [])
  );
  const [prevActiveGroupId, setPrevActiveGroupId] = React.useState(activeGroupId);
  if (prevActiveGroupId !== activeGroupId) {
    setPrevActiveGroupId(activeGroupId);
    if (activeGroupId && !openGroups.has(activeGroupId)) {
      setOpenGroups((prev) =>
        prev.has(activeGroupId) ? prev : new Set(prev).add(activeGroupId)
      );
    }
  }
  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /* Tooltip (collapsed desktop only) */
  const [tooltip, setTooltip] = React.useState<TooltipState | null>(null);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setTooltip(null), 120);
  };
  const openTooltip = (groupId: string, el: HTMLElement) => {
    cancelClose();
    const rect = el.getBoundingClientRect();
    const aside = el.closest("aside")?.getBoundingClientRect() ?? rect;
    setTooltip({
      groupId,
      top: rect.top + rect.height / 2,
      inline: isRtl ? window.innerWidth - aside.left + 4 : aside.right + 4,
    });
  };
  const [prevCollapsed, setPrevCollapsed] = React.useState(collapsed);
  if (prevCollapsed !== collapsed) {
    setPrevCollapsed(collapsed);
    if (!collapsed && tooltip !== null) {
      setTooltip(null);
    }
  }
  React.useEffect(() => () => cancelClose(), []);

  const CollapseChevron = isRtl ? ChevronRight : ChevronLeft;
  const tooltipGroup = SIDEBAR_NAVIGATION.find((g) => g.id === tooltip?.groupId);

  /* ---------------------------------------------------------------- */
  /* Render helpers                                                    */
  /* ---------------------------------------------------------------- */

  const renderNav = (isCollapsed: boolean, variant: "desktop" | "mobile") => (
    <LayoutGroup id={`sidebar-${variant}`}>
      <nav
        aria-label={isRtl ? "التنقل الرئيسي" : "Navigation principale"}
        onScroll={() => setTooltip(null)}
        className="sidebar-scroll flex-1 space-y-0.5 overflow-y-auto overflow-x-hidden px-3 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {!isCollapsed && (
          <p className="px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-gray-600">
            {isRtl ? "الركائز" : "Modules"}
          </p>
        )}

        {SIDEBAR_NAVIGATION.filter(
          (group) =>
            group.id !== "admin" ||
            user?.permissions?.includes("system:admin") === true
        ).map((group) => {
          const Icon = group.icon;
          const hasChildren = !!group.children?.length;
          const isOpen = hasChildren && openGroups.has(group.id) && !isCollapsed;
          const groupContainsActive = activeGroupId === group.id;
          // Show indicator on the parent when its active child is hidden.
          const showIndicatorOnParent =
            activeId === group.id || (groupContainsActive && hasChildren && !isOpen);

          const rowClass = cn(
            "group relative flex h-10 w-full items-center rounded-lg text-sm font-semibold outline-none transition-colors duration-200",
            "focus-visible:ring-1 focus-visible:ring-white/20",
            groupContainsActive ? "text-white" : "text-gray-400 hover:text-white",
            !showIndicatorOnParent && "hover:bg-white/[0.03]"
          );

          const content = (
            <>
              {showIndicatorOnParent && <ActiveIndicator />}
              <span className="relative z-10 flex h-10 w-12 shrink-0 items-center justify-center">
                <Icon
                  size={18}
                  strokeWidth={1.75}
                  className={cn(
                    "shrink-0 transition-colors duration-200",
                    groupContainsActive ? "text-white" : "text-gray-500 group-hover:text-gray-200"
                  )}
                />
              </span>
              <RevealText show={!isCollapsed} className="relative z-10 flex-1 text-start">
                {group.label[effectiveLocale]}
              </RevealText>
              {hasChildren && (
                <RevealText show={!isCollapsed} className="relative z-10 pe-3">
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={SPRING}
                    className="flex"
                  >
                    <ChevronDown size={14} className="shrink-0 text-gray-500 group-hover:text-gray-300" />
                  </motion.span>
                </RevealText>
              )}
            </>
          );

          const hoverHandlers =
            isCollapsed && variant === "desktop"
              ? {
                  onMouseEnter: (e: React.MouseEvent<HTMLElement>) =>
                    openTooltip(group.id, e.currentTarget),
                  onMouseLeave: scheduleClose,
                  onFocus: (e: React.FocusEvent<HTMLElement>) =>
                    openTooltip(group.id, e.currentTarget),
                  onBlur: scheduleClose,
                }
              : {};

          return (
            <div key={group.id}>
              {hasChildren ? (
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={isCollapsed ? group.label[effectiveLocale] : undefined}
                  onClick={(e) => {
                    if (isCollapsed) {
                      openTooltip(group.id, e.currentTarget);
                      return;
                    }
                    toggleGroup(group.id);
                  }}
                  className={rowClass}
                  {...hoverHandlers}
                >
                  {content}
                </button>
              ) : (
                <Link
                  href={group.href}
                  onClick={onCloseMobile}
                  aria-current={activeId === group.id ? "page" : undefined}
                  aria-label={isCollapsed ? group.label[effectiveLocale] : undefined}
                  className={rowClass}
                  {...hoverHandlers}
                >
                  {content}
                </Link>
              )}

              {/* Accordion */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="sub"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={SPRING}
                    className="overflow-hidden"
                  >
                    <div className="relative ms-6 space-y-0.5 border-s border-white/[0.06] py-1 ps-3">
                      {group.children!.map((leaf) => {
                        const isActive = activeId === leaf.id;
                        return (
                          <Link
                            key={leaf.id}
                            href={leaf.href}
                            onClick={onCloseMobile}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                              "relative flex h-9 items-center rounded-lg ps-3 text-[13px] outline-none transition-colors duration-200",
                              "focus-visible:ring-1 focus-visible:ring-white/20",
                              isActive
                                ? "font-medium text-white"
                                : "text-gray-400 hover:bg-white/[0.03] hover:text-white"
                            )}
                          >
                            {isActive && <ActiveIndicator />}
                            <span className="relative z-10 truncate">
                              {leaf.label[effectiveLocale]}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>
    </LayoutGroup>
  );

  const renderShell = (isCollapsed: boolean, variant: "desktop" | "mobile") => (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* Subtle top sheen — no neon */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/[0.025] to-transparent"
      />

      <div
        aria-hidden="true"
        className={cn(
          "relative flex h-7 shrink-0 items-center gap-1.5 px-4",
          isCollapsed && "justify-center"
        )}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] shadow-sm" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] shadow-sm" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] shadow-sm" />
      </div>

      {/* Brand */}
      <div className="relative flex h-16 shrink-0 items-center px-3">
        <Link
          href="/dashboard"
          onClick={onCloseMobile}
          className="flex min-w-0 flex-1 items-center rounded-lg outline-none focus-visible:ring-1 focus-visible:ring-white/20"
        >
          <span className="flex h-10 w-12 shrink-0 items-center justify-center">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] text-[13px] font-semibold tracking-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              M
            </span>
          </span>
          <RevealText show={!isCollapsed} className="flex flex-col leading-tight">
            <span className="text-[14px] font-semibold tracking-tight text-white">
              Mlahfna OS
            </span>
            <span className="max-w-[160px] truncate text-[11px] text-gray-500">
              {resolvedCompany}
            </span>
          </RevealText>
        </Link>

        {variant === "mobile" && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={isRtl ? "إغلاق القائمة" : "Fermer le menu"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X size={16} className="shrink-0" />
          </button>
        )}
      </div>

      <div className="mx-4 h-px shrink-0 bg-white/[0.05]" />

      {renderNav(isCollapsed, variant)}

      <div className="mx-4 h-px shrink-0 bg-white/[0.05]" />

      {/* Footer — user */}
      <div className="shrink-0 p-3">
        <div
          className={cn(
            "flex items-center rounded-lg py-1.5 transition-colors hover:bg-white/[0.03]",
            isCollapsed && "justify-center"
          )}
        >
          <span className="flex w-12 shrink-0 items-center justify-center">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[11px] font-semibold text-gray-200">
              {initials(user?.name ?? user?.email)}
              <span className="absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0a0a0c] bg-emerald-500" />
            </span>
          </span>
          <RevealText show={!isCollapsed} className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[13px] font-medium text-gray-200">
              {user?.name ?? user?.email ?? (isRtl ? "المدير العام" : "Administrateur")}
            </span>
            <span className="truncate text-[11px] text-gray-500">
              {user?.role ?? (isRtl ? "جميع الأنظمة تعمل" : "Systèmes opérationnels")}
            </span>
          </RevealText>
        </div>
      </div>
    </div>
  );

  /* ---------------------------------------------------------------- */
  /* Output                                                            */
  /* ---------------------------------------------------------------- */

  return (
    <>
      {/* Desktop */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? COLLAPSED_W : EXPANDED_W }}
        transition={WIDTH_SPRING}
        className="sticky top-0 z-40 hidden h-screen shrink-0 border-e border-white/10 bg-[#1B1E2F]/95 font-sans text-gray-300 antialiased backdrop-blur-2xl select-none lg:block"
      >
        {renderShell(collapsed, "desktop")}

        {/* Collapse toggle — sits half-way over the border */}
        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={
            collapsed
              ? isRtl ? "توسيع القائمة الجانبية" : "Développer le menu"
              : isRtl ? "طي القائمة الجانبية" : "Réduire le menu"
          }
          aria-expanded={!collapsed}
          className="absolute -end-3 top-[80px] z-50 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-[#242F49] text-gray-300 shadow-[0_2px_8px_rgba(0,0,0,0.5)] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <motion.span
            animate={{ rotate: collapsed ? 180 : 0 }}
            transition={SPRING}
            className="flex"
          >
            <CollapseChevron size={14} className="shrink-0" />
          </motion.span>
        </button>
      </motion.aside>

      <GlassTooltip
        state={collapsed ? tooltip : null}
        group={tooltipGroup}
        locale={effectiveLocale}
        isRtl={isRtl}
        activeId={activeId}
        onEnter={cancelClose}
        onLeave={scheduleClose}
        onNavigate={() => setTooltip(null)}
      />

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-drawer"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 1, transition: { duration: 0.35 } }}
            className="fixed inset-0 z-50 lg:hidden"
            dir={isRtl ? "rtl" : "ltr"}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={FADE}
              onClick={onCloseMobile}
              aria-hidden
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: isRtl ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "100%" : "-100%" }}
              transition={SPRING}
              className="absolute inset-y-0 start-0 w-[260px] max-w-[85vw] border-e border-white/10 bg-[#1B1E2F]/95 font-sans text-gray-300 antialiased backdrop-blur-2xl"
            >
              {renderShell(false, "mobile")}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Sidebar;
