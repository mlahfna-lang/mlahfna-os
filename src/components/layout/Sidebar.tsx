"use client";

/**
 * MLAHFNA OS (v4.0 Hyper-Enterprise)
 * Executive Dark Mode Sidebar (#0b0f19 background, #111827 cards, amber-500 & emerald-500 accents)
 * Full 30-Pillar Routing Architecture with Zero 404s
 */

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  type Transition,
} from "framer-motion";
import {
  LayoutDashboard,
  LineChart,
  Scissors,
  Ship,
  Layers,
  Factory,
  Package,
  ShoppingBag,
  Store,
  Building2,
  Headphones,
  Sparkles,
  Receipt,
  Wallet,
  ScrollText,
  FileCheck,
  Brain,
  Cpu,
  Bot,
  Megaphone,
  Users,
  ShieldAlert,
  Truck,
  Server,
  Terminal,
  Award,
  Globe,
  Flame,
  Activity,
  TrendingUp,
  Settings,
  ShieldCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Command,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandSocialIcon, type BrandSocialIconKey } from "@/components/ui/BrandSocialIcons";
import { AddBrandModal } from "@/components/brands/AddBrandModal";
import {
  BRANDS_UPDATED_EVENT,
  CORE_HOLDING_BRANDS,
  loadCustomBrands,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";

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
  onToggleDir?: () => void;
  user?: SidebarUser | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  companyName?: string | null;
  onOpenCommandPalette?: () => void;
}

interface NavLeaf {
  id: string;
  href: string;
  label: Record<Locale, string>;
  brandIconKey?: BrandSocialIconKey;
  dotColor?: string;
  logoDataUrl?: string;
}

interface NavGroup {
  id: string;
  href: string;
  icon: LucideIcon;
  label: Record<Locale, string>;
  category?: string;
  categoryAr?: string;
  aliases?: string[];
  children?: NavLeaf[];
}

export const SIDEBAR_NAVIGATION: readonly NavGroup[] = [
  // 1. Executive & Holding
  {
    id: "executive-command",
    href: "/dashboard",
    aliases: ["/"],
    icon: LayoutDashboard,
    category: "Holding & Governance",
    categoryAr: "القيادة والحوكمة",
    label: { ar: "مركز القيادة التنفيذي", fr: "Executive Command" },
  },
  {
    id: "brands-master",
    href: "/holding",
    aliases: ["/brands"],
    icon: Layers,
    label: { ar: "العلامات التجارية (Brands)", fr: "Brands" },
    children: CORE_HOLDING_BRANDS.map((b) => ({
      id: `brand-${b.slug}`,
      href: `/brands/${b.slug}`,
      label: { ar: `${b.nameAr} (${b.name})`, fr: b.name },
      dotColor: b.dotColor,
    })),
  },
  {
    id: "business-intelligence",
    href: "/bi",
    icon: LineChart,
    label: { ar: "ذكاء الأعمال والتحليلات", fr: "Business Intelligence" },
  },

  // 2. Manufacturing & Supply
  {
    id: "manufacturing",
    href: "/manufacturing",
    icon: Scissors,
    category: "Production & Supply",
    categoryAr: "التصنيع وسلاسل الإمداد",
    label: { ar: "ورشة النسيج والتصنيع", fr: "Atelier & Fabrication" },
  },
  {
    id: "supply-chain",
    href: "/supply-chain",
    icon: Ship,
    label: { ar: "استيراد الصين والحاويات", fr: "Imports Chine & Maritime" },
  },
  {
    id: "distributed-wms",
    href: "/wms",
    icon: Layers,
    label: { ar: "إدارة المستودعات FIFO", fr: "WMS & Stocks FIFO" },
    children: [
      { id: "wms-overview", href: "/wms", label: { ar: "مستودعات ورفوف FIFO", fr: "Dépôts & Rayonnages" } },
      { id: "wms-cameras", href: "/cameras", label: { ar: "غرفة المراقبة والكاميرات", fr: "Caméras & Contrôle CCTV" } },
    ],
  },
  {
    id: "factory-roi",
    href: "/factory-roi",
    icon: Factory,
    label: { ar: "توسعة المصانع وعائد ROI", fr: "Extension Usine & ROI" },
  },
  {
    id: "products-catalog",
    href: "/products",
    icon: Package,
    label: { ar: "كتالوج المنتجات والمخزون", fr: "Catalogue & Articles" },
    children: [
      { id: "products-all", href: "/products", label: { ar: "جميع المنتجات", fr: "Tous les Produits" } },
      { id: "products-inventory", href: "/inventory", label: { ar: "جرد المستودعات", fr: "Inventaire Dépôts" } },
      { id: "products-traceability", href: "/traceability", label: { ar: "تتبع الباركود والمصدر", fr: "Traçabilité Barcodes" } },
    ],
  },

  // 3. Commerce & Retail
  {
    id: "ecommerce-cod",
    href: "/ecommerce",
    icon: ShoppingBag,
    category: "Commerce & Omnichannel",
    categoryAr: "التجارة وقنوات البيع",
    label: { ar: "التجارة الإلكترونية COD", fr: "E-Commerce & COD" },
    children: [
      { id: "orders-hub", href: "/orders", label: { ar: "إدارة الطلبيات الموحدة", fr: "Hub des Commandes" } },
      { id: "ecommerce-hub", href: "/ecommerce", label: { ar: "عمليات التوصيل COD", fr: "Opérations COD" } },
      { id: "logistics-reconciliation", href: "/logistics/reconciliation", label: { ar: "مطابقة أموال الشحن 5141", fr: "Rapprochement COD (5141)" } },
    ],
  },
  {
    id: "customer-service",
    href: "/omnichannel",
    aliases: ["/ai-agents"],
    icon: Headphones,
    label: { ar: "خدمة العملاء", fr: "Service Client" },
    children: [
      { id: "channel-whatsapp", href: "/omnichannel/whatsapp", label: { ar: "واتساب (WhatsApp)", fr: "WhatsApp" }, brandIconKey: "WHATSAPP", dotColor: "#25D366" },
      { id: "channel-instagram", href: "/omnichannel/instagram", label: { ar: "إنستغرام (Instagram)", fr: "Instagram" }, brandIconKey: "INSTAGRAM", dotColor: "#E1306C" },
      { id: "channel-tiktok", href: "/omnichannel/tiktok", label: { ar: "تيك توك (TikTok)", fr: "TikTok" }, brandIconKey: "TIKTOK", dotColor: "#00F2FE" },
      { id: "channel-facebook", href: "/omnichannel/facebook", label: { ar: "فيسبوك (Facebook)", fr: "Facebook" }, brandIconKey: "FACEBOOK", dotColor: "#1877F2" },
      { id: "channel-messenger", href: "/omnichannel/messenger", label: { ar: "ميسنجر (Messenger)", fr: "Messenger" }, brandIconKey: "MESSENGER", dotColor: "#00B2FF" },
      { id: "channel-snapchat", href: "/omnichannel/snapchat", label: { ar: "سناب شات (Snapchat)", fr: "Snapchat" }, brandIconKey: "SNAPCHAT", dotColor: "#FFFC00" },
      { id: "channel-x", href: "/omnichannel/x", label: { ar: "X", fr: "X" }, brandIconKey: "X", dotColor: "#FFFFFF" },
    ],
  },
  {
    id: "multi-branch-pos",
    href: "/pos",
    icon: Store,
    label: { ar: "شبكة الفروع ونقاط البيع", fr: "Réseau Boutiques POS" },
  },
  {
    id: "b2b-wholesale",
    href: "/wholesale",
    icon: Building2,
    label: { ar: "تجارة الجملة B2B", fr: "Grossistes & B2B CRM" },
    children: [
      { id: "wholesale-crm", href: "/wholesale", label: { ar: "شبكة الشركاء B2B", fr: "Grossistes & CRM" } },
      { id: "b2b-portal", href: "/portal", label: { ar: "بوابة الطلبيات بالجملة", fr: "Portail Client Gros" } },
    ],
  },
  {
    id: "viral-marketing",
    href: "/viral-marketing",
    icon: Sparkles,
    label: { ar: "التسويق الفيروسي والمؤثرين", fr: "Marketing Viral & KOL" },
  },

  // 4. Finance & Compliance
  {
    id: "moroccan-accounting",
    href: "/accounting",
    aliases: ["/finance"],
    icon: Receipt,
    category: "Finance & Compliance",
    categoryAr: "المالية والمحاسبة والضرائب",
    label: { ar: "المحاسبة المغربية DGI", fr: "Comptabilité CGNC & DGI" },
    children: [
      { id: "accounting-ledger", href: "/accounting", label: { ar: "دفتر الحسابات العام", fr: "Grand Livre CGNC" } },
      { id: "accounting-invoicing", href: "/invoicing", label: { ar: "الفواتير والإشعارات", fr: "Facturation & Avoirs" } },
      { id: "accounting-reports", href: "/accounting/reports", label: { ar: "التقارير والميزان", fr: "Bilan & Déclarations" } },
      { id: "accounting-installments", href: "/finance/installments", label: { ar: "تتبع أقساط BNPL (3421)", fr: "Échéanciers BNPL (3421)" } },
    ],
  },
  {
    id: "vip-wallets",
    href: "/wallets",
    icon: Wallet,
    label: { ar: "المحافظ الرقمية والائتمان", fr: "Wallets & Crédit B2B" },
  },
  {
    id: "smart-contracts",
    href: "/smart-contracts",
    icon: ScrollText,
    label: { ar: "عقود تمويل المرابحة", fr: "Contrats & Murabaha" },
  },
  {
    id: "legal-contracts",
    href: "/legal",
    icon: FileCheck,
    label: { ar: "الخزينة القانونية ICE/RC", fr: "Coffre Légal & ICE" },
  },

  // 5. AI, Tech & Automation
  {
    id: "ai-predictive",
    href: "/predictive",
    icon: Brain,
    category: "Intelligence & Tech",
    categoryAr: "الذكاء الاصطناعي والتكنولوجيا",
    label: { ar: "محرك الذكاء التنبؤي", fr: "Moteur IA Prédictif" },
  },
  {
    id: "n8n-automation",
    href: "/automation",
    icon: Cpu,
    label: { ar: "محرك الأتمتة n8n", fr: "Automatisation n8n" },
  },
  {
    id: "autonomous-ai-agents",
    href: "/ai-agents",
    icon: Bot,
    label: { ar: "وكلاء الذكاء الاصطناعي", fr: "Agents IA Autonomes" },
  },
  {
    id: "adtech-media",
    href: "/adtech",
    icon: Megaphone,
    label: { ar: "التكنولوجيا الإعلانية ROAS", fr: "AdTech & Media Buying" },
  },

  // 6. Operations, HR & Security
  {
    id: "hr-payroll",
    href: "/hr",
    icon: Users,
    category: "Operations & Infrastructure",
    categoryAr: "العمليات والموارد البشرية والأمان",
    label: { ar: "الموارد البشرية وكشوف الأجور", fr: "RH & Paie CNSS/IR" },
  },
  {
    id: "cybersecurity-blockchain",
    href: "/security",
    aliases: ["/audit"],
    icon: ShieldAlert,
    label: { ar: "الأمن السيبراني وبلوك تشين", fr: "Cybersécurité & Vault" },
  },
  {
    id: "fleet-gps",
    href: "/fleet",
    aliases: ["/logistics"],
    icon: Truck,
    label: { ar: "تتبع الأسطول والشحن", fr: "Flotte GPS & Chauffeurs" },
  },
  {
    id: "asset-infrastructure",
    href: "/assets",
    icon: Server,
    label: { ar: "الأصول الثابتة والخوادم", fr: "Immobilisations & VPS" },
  },
  {
    id: "devops-maintenance",
    href: "/devops",
    icon: Terminal,
    label: { ar: "مراقبة دوكر والأنظمة", fr: "DevOps & Docker Health" },
  },
  {
    id: "gamification-incentives",
    href: "/gamification",
    icon: Award,
    label: { ar: "لوحة الشرف والمكافآت", fr: "Incentives & Gamification" },
  },

  // 7. Global Expansion & Resilience
  {
    id: "cross-border",
    href: "/cross-border",
    icon: Globe,
    category: "Global Expansion",
    categoryAr: "التوسع الدولي وإدارة المخاطر",
    label: { ar: "رواق التصدير الإفريقي", fr: "Export & Transit Sahel" },
  },
  {
    id: "crisis-failover",
    href: "/crisis",
    icon: Flame,
    label: { ar: "إدارة أزمات الإمداد", fr: "Failover & Gestion Crise" },
  },
  {
    id: "infrastructure-telemetry",
    href: "/infrastructure",
    icon: Activity,
    label: { ar: "قياسات الأداء الحيوية", fr: "Télémétrie & Latence" },
  },
  {
    id: "macro-economic-sim",
    href: "/macro-sim",
    icon: TrendingUp,
    label: { ar: "محاكي العملات والأسواق", fr: "Simulateur Devises MAD" },
  },
  {
    id: "system-settings",
    href: "/settings",
    icon: Settings,
    label: { ar: "إعدادات المنظومة", fr: "Configuration Système" },
  },
  {
    id: "master-admin",
    href: "/admin",
    icon: ShieldCheck,
    label: { ar: "لوحة الإدارة العليا", fr: "Administration OMEGA-1" },
  },
];

const SPRING: Transition = { type: "spring", stiffness: 300, damping: 30 };
const WIDTH_SPRING: Transition = { type: "spring", stiffness: 260, damping: 32 };
const FADE: Transition = { duration: 0.18, ease: [0.4, 0, 0.2, 1] };

const EXPANDED_W = 260;
const COLLAPSED_W = 72;

function matches(pathname: string, href: string) {
  if (href === "/" || href === "/dashboard") {
    return pathname === "/" || pathname === "/dashboard";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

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
      if (pathname === alias || pathname.startsWith(`${alias}/`)) {
        best = { id: group.id, len: Number.MAX_SAFE_INTEGER };
      }
    });
  }
  return (best as { id: string; len: number } | null)?.id ?? null;
}

function initials(name?: string | null) {
  if (!name) return "ML";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function ActiveIndicator() {
  return (
    <motion.span
      layoutId="active-indicator"
      transition={SPRING}
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-[#EF4444]/15 via-[#EF4444]/5 to-transparent rtl:bg-gradient-to-l"
    >
      <span className="absolute inset-y-1.5 start-0 w-[3px] rounded-full bg-[#EF4444] shadow-[0_0_10px_rgba(245,158,11,0.65)]" />
    </motion.span>
  );
}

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


export function Sidebar({
  locale = "ar",
  user,
  collapsed: controlledCollapsed,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  companyName = "MLAHFNA SARL AU",
  onOpenCommandPalette,
}: SidebarProps) {
  const pathname = usePathname() ?? "/";
  const [internalCollapsed, setInternalCollapsed] = React.useState(false);
  const collapsed = controlledCollapsed ?? internalCollapsed;
  const setCollapsed = onToggleCollapse ?? (() => setInternalCollapsed((p) => !p));
  const [customBrands, setCustomBrands] = React.useState<HoldingBrandRecord[]>([]);
  const [addBrandOpen, setAddBrandOpen] = React.useState(false);

  React.useEffect(() => {
    const sync = () => setCustomBrands(loadCustomBrands());
    sync();
    window.addEventListener(BRANDS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(BRANDS_UPDATED_EVENT, sync);
  }, []);

  const isRtl = locale === "ar";
  const effectiveLocale: Locale = locale;

  const activeId = React.useMemo(() => resolveActiveId(pathname), [pathname]);

  const activeGroupId = React.useMemo(() => {
    if (!activeId) return null;
    const direct = SIDEBAR_NAVIGATION.find((g) => g.id === activeId);
    if (direct) return direct.id;
    const parent = SIDEBAR_NAVIGATION.find((g) =>
      g.children?.some((c) => c.id === activeId)
    );
    return parent?.id ?? null;
  }, [activeId]);

  const [openGroups, setOpenGroups] = React.useState<Set<string>>(() => {
    const s = new Set<string>();
    if (activeGroupId) s.add(activeGroupId);
    return s;
  });

  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const CollapseChevron = isRtl ? ChevronRight : ChevronLeft;

  const renderNav = (isCollapsed: boolean, variant: "desktop" | "mobile") => (
    <LayoutGroup id={`sidebar-${variant}`}>
      <nav
        aria-label={isRtl ? "التنقل الرئيسي" : "Navigation principale"}
        className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Quick Command Palette Trigger in Sidebar */}
        {!isCollapsed && onOpenCommandPalette && (
          <button
            onClick={onOpenCommandPalette}
            className="w-full flex items-center justify-between px-3 py-2 mb-3 rounded-xl bg-slate-900 border border-slate-700/80 hover:border-[#EF4444]/50 text-slate-400 hover:text-white transition-all text-xs font-mono"
          >
            <span className="flex items-center gap-2">
              <Command className="h-3.5 w-3.5 text-[#EF4444]" />
              <span>{isRtl ? "البحث السريع..." : "Recherche rapide..."}</span>
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-[#EF4444]">
              Ctrl+K
            </kbd>
          </button>
        )}

        {SIDEBAR_NAVIGATION.filter(
          (group) =>
            group.id !== "master-admin" ||
            user?.permissions?.includes("system:admin") === true
        ).map((group, gIdx) => {
          const Icon = group.icon;
          const hasChildren = !!group.children?.length;
          const isOpen = hasChildren && openGroups.has(group.id) && !isCollapsed;
          const groupContainsActive = activeGroupId === group.id;
          const showIndicatorOnParent =
            activeId === group.id || (groupContainsActive && hasChildren && !isOpen);

          const isNewCategory =
            group.category &&
            (gIdx === 0 || SIDEBAR_NAVIGATION[gIdx - 1]?.category !== group.category);

          return (
            <React.Fragment key={group.id}>
              {/* Category Divider */}
              {!isCollapsed && isNewCategory && (
                <div className="pt-3 pb-1 px-3">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    {isRtl ? group.categoryAr : group.category}
                  </p>
                </div>
              )}

              <div className="relative">
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className={cn(
                      "group relative flex h-10 w-full items-center rounded-xl text-xs font-bold outline-none transition-colors duration-200 cursor-pointer",
                      groupContainsActive ? "text-[#EF4444] bg-slate-900/80" : "text-slate-400 hover:text-white hover:bg-slate-900/40"
                    )}
                  >
                    {showIndicatorOnParent && <ActiveIndicator />}
                    <span className="relative z-10 flex h-10 w-11 shrink-0 items-center justify-center">
                      <Icon
                        size={17}
                        strokeWidth={2}
                        className={cn(
                          "shrink-0 transition-colors duration-200",
                          groupContainsActive ? "text-[#EF4444]" : "text-slate-400 group-hover:text-[#EF4444]"
                        )}
                      />
                    </span>
                    <RevealText show={!isCollapsed} className="relative z-10 flex-1 text-start">
                      {group.label[effectiveLocale]}
                    </RevealText>
                    <RevealText show={!isCollapsed} className="relative z-10 pe-3">
                      <ChevronDown
                        size={14}
                        className={cn(
                          "text-slate-400 transition-transform duration-200",
                          isOpen && "rotate-180"
                        )}
                      />
                    </RevealText>
                  </button>
                ) : (
                  <Link
                    href={group.href}
                    onClick={() => onCloseMobile?.()}
                    className={cn(
                      "group relative flex h-10 w-full items-center rounded-xl text-xs font-bold outline-none transition-colors duration-200",
                      groupContainsActive ? "text-[#EF4444] bg-slate-900/80" : "text-slate-400 hover:text-white hover:bg-slate-900/40"
                    )}
                  >
                    {showIndicatorOnParent && <ActiveIndicator />}
                    <span className="relative z-10 flex h-10 w-11 shrink-0 items-center justify-center">
                      <Icon
                        size={17}
                        strokeWidth={2}
                        className={cn(
                          "shrink-0 transition-colors duration-200",
                          groupContainsActive ? "text-[#EF4444]" : "text-slate-400 group-hover:text-[#EF4444]"
                        )}
                      />
                    </span>
                    <RevealText show={!isCollapsed} className="relative z-10 flex-1 text-start">
                      {group.label[effectiveLocale]}
                    </RevealText>
                  </Link>
                )}

                {/* Submenu Children */}
                {hasChildren && !isCollapsed && isOpen && (
                  <div className="ms-6 space-y-0.5 border-s border-[#242F49] ps-2 py-1">
                    {(group.id === "brands-master"
                      ? [
                          ...(group.children ?? []),
                          ...customBrands.map((b) => ({
                            id: `brand-${b.slug}`,
                            href: `/brands/${b.slug}`,
                            label: { ar: `${b.nameAr} (${b.name})`, fr: b.name },
                            dotColor: b.dotColor,
                            logoDataUrl: b.logoDataUrl,
                            brandIconKey: undefined,
                          })),
                        ]
                      : group.children!
                    ).map((child) => {
                      const isChildActive = activeId === child.id;
                      return (
                        <Link
                          key={child.id}
                          href={child.href}
                          onClick={() => onCloseMobile?.()}
                          className={cn(
                            "relative flex h-8 items-center rounded-lg px-2 text-[11px] font-medium transition-colors",
                            isChildActive
                              ? "text-[#EF4444] font-bold bg-[#EF4444]/15 border border-[#EF4444]/30"
                              : "text-slate-300 hover:text-white hover:bg-[#1B1E2F]/60"
                          )}
                        >
                          {child.brandIconKey ? (
                            <BrandSocialIcon
                              name={child.brandIconKey}
                              className="me-2 h-4 w-4 shrink-0 shadow-sm"
                            />
                          ) : child.logoDataUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={child.logoDataUrl}
                              alt={child.label[effectiveLocale]}
                              className="me-2 h-4 w-4 rounded object-cover shrink-0 border border-white/15"
                            />
                          ) : child.dotColor ? (
                            <span
                              className="me-2 h-2 w-2 rounded-full shrink-0 shadow-sm"
                              style={{ backgroundColor: child.dotColor }}
                            />
                          ) : null}
                          <span className="truncate">{child.label[effectiveLocale]}</span>
                        </Link>
                      );
                    })}
                    {group.id === "brands-master" && (
                      <button
                        type="button"
                        onClick={() => setAddBrandOpen(true)}
                        className="flex items-center gap-1.5 w-full h-8 px-2 rounded-lg text-[11px] font-bold text-[#EF4444] hover:bg-[#EF4444]/15 border border-dashed border-[#EF4444]/40 transition-colors cursor-pointer mt-1"
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0" />
                        <span>{effectiveLocale === "ar" ? "+ إضافة براند (+ Add Brand)" : "+ Add Brand"}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </nav>
    </LayoutGroup>
  );

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? COLLAPSED_W : EXPANDED_W }}
        transition={WIDTH_SPRING}
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-e border-slate-700/80 bg-[#0b0f19] text-slate-100 lg:flex z-30"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-700/80 px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EF4444] to-[#EF4444] text-slate-950 font-black text-xs shadow-md shadow-[#EF4444]/20">
              MO
            </div>
            <RevealText show={!collapsed} className="flex flex-col">
              <span className="text-xs font-black tracking-tight text-white uppercase">
                {companyName}
              </span>
              <span className="text-[10px] font-mono text-emerald-400">
                v4.0 Hyper-Enterprise
              </span>
            </RevealText>
          </div>

          <button
            type="button"
            onClick={setCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <CollapseChevron size={14} />
          </button>
        </div>

        {/* Navigation */}
        {renderNav(collapsed, "desktop")}

        {/* User Footer Profile */}
        <div className="border-t border-slate-700/80 p-3">
          <div className="flex items-center gap-3 overflow-hidden rounded-xl bg-slate-900/60 border border-slate-700/60 p-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EF4444]/20 text-[#EF4444] font-bold text-xs border border-[#EF4444]/30">
              {initials(user?.name)}
            </div>
            <RevealText show={!collapsed} className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-200">
                {user?.name ?? "Moulay Hicham"}
              </p>
              <p className="truncate text-[10px] font-mono text-[#EF4444]">
                OMEGA-1 Executive
              </p>
            </RevealText>
          </div>
        </div>
      </motion.aside>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              initial={{ x: isRtl ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "100%" : "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative z-10 flex h-full w-72 flex-col bg-[#0b0f19] border-e border-slate-700/80 shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-slate-700/80 px-4">
                <span className="text-sm font-black text-white">{companyName}</span>
                <button
                  onClick={onCloseMobile}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
              {renderNav(false, "mobile")}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AddBrandModal open={addBrandOpen} onClose={() => setAddBrandOpen(false)} />
    </>
  );
}
