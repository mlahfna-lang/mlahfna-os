"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Ship,
  Layers,
  Globe,
  ShoppingBag,
  Truck,
  Headphones,
  Receipt,
  Users,
  ShieldAlert,
  Sparkles,
  Bot,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  X,
  Command,
  ShieldCheck,
  Plus,
  Settings,
  Pin,
  PinOff,
  type LucideIcon,
} from "lucide-react";
import {
  BrandSocialIcon,
  type BrandSocialIconKey,
} from "@/components/ui/BrandSocialIcons";
import {
  SPRING_TRANSITION,
  SPRING_TAB_PILL,
} from "@/components/ui/MotionPrimitives";
import { AddBrandModal } from "@/components/brands/AddBrandModal";
import { AddCarrierModal } from "@/components/carriers/AddCarrierModal";
import {
  appendCustomCarrierToStorage,
  CARRIERS_UPDATED_EVENT,
  loadCustomCarriers,
} from "@/features/carriers/useCarrierStore";
import type { CarrierProfile } from "@/features/carriers/types";
import {
  BRANDS_UPDATED_EVENT,
  CORE_HOLDING_BRANDS,
  loadCustomBrands,
  type HoldingBrandRecord,
} from "@/lib/brands/holding-brands-store";
import type { AppLocale } from "@/lib/i18n/dictionary";

export type Locale = AppLocale;

export interface SidebarUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  permissions?: string[];
  companyId?: string | null;
  companyName?: string | null;
}

export interface FloatingSidebarProps {
  locale?: Locale;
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
  shortLabel: Record<Locale, string>;
  label: Record<Locale, string>;
  aliases?: string[];
  allowedRoles?: string[];
  children?: NavLeaf[];
}

/**
 * 10 Real-World Holding Pillars (Supreme Constitution Chapter 3.2)
 * Zero dead links — every operational route maps cleanly into its pillar.
 */
export const NAVIGATION_PILLARS: readonly NavGroup[] = [
  {
    id: "executive-command",
    href: "/dashboard",
    aliases: ["/", "/bi", "/crisis"],
    icon: LayoutDashboard,
    shortLabel: { ar: "الرئيسية", fr: "Accueil", en: "Home" },
    label: {
      ar: "لوحة القيادة",
      fr: "Tableau de Bord",
      en: "Executive Dashboard",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER", "FOLLOW_UP_AGENT", "ACCOUNTANT", "WAREHOUSE_MANAGER"],
    children: [
      {
        id: "exec-home",
        href: "/dashboard",
        label: { ar: "المؤشرات الرئيسية", fr: "Vue Exécutive", en: "Dashboard" },
        dotColor: "#A4C639",
      },
      {
        id: "exec-bi",
        href: "/bi",
        label: { ar: "التقارير والتحليلات", fr: "Rapports BI", en: "BI Reports" },
      },
      {
        id: "exec-crisis",
        href: "/crisis",
        label: { ar: "إدارة الطوارئ", fr: "Gestion Crise", en: "Crisis Desk" },
      },
    ],
  },
  {
    id: "supply-chain",
    href: "/containers",
    aliases: ["/supply-chain", "/manufacturing", "/factory-roi"],
    icon: Ship,
    shortLabel: { ar: "التوريد", fr: "Import", en: "Sourcing" },
    label: {
      ar: "الاستيراد والحاويات",
      fr: "Import & Conteneurs",
      en: "Sourcing & Containers",
    },
    allowedRoles: ["SUPER_ADMIN", "WAREHOUSE_MANAGER", "WAREHOUSE_WMS"],
    children: [
      {
        id: "sc-containers",
        href: "/containers",
        label: { ar: "خزانة الحاويات (5 أدراج)", fr: "Conteneurs (5 Tiroirs)", en: "5-Drawer Containers" },
        dotColor: "#A4C639",
      },
      {
        id: "sc-manufacturing",
        href: "/manufacturing",
        label: { ar: "ورشة النسيج والمصنع", fr: "Atelier & Usine", en: "Factory Workshop" },
      },
      {
        id: "sc-roi",
        href: "/factory-roi",
        label: { ar: "عائد المصانع ROI", fr: "ROI Usine", en: "Factory ROI" },
      },
    ],
  },
  {
    id: "distributed-wms",
    href: "/wms",
    aliases: ["/inventory", "/products", "/traceability", "/cameras"],
    icon: Layers,
    shortLabel: { ar: "المخزون", fr: "Stocks", en: "Inventory" },
    label: {
      ar: "المخزون والباركود",
      fr: "Stocks & Codes-Barres",
      en: "Inventory & Barcodes",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "WAREHOUSE_MANAGER", "WAREHOUSE_WMS", "BRAND_MANAGER", "FOLLOW_UP_AGENT"],
    children: [
      {
        id: "products-all",
        href: "/products",
        label: { ar: "الكتالوج والمنتجات", fr: "Catalogue Produits", en: "Catalog & Products" },
        dotColor: "#A4C639",
      },
      {
        id: "products-inventory",
        href: "/inventory",
        label: { ar: "الستوك والجرد EAN-13", fr: "Stock & EAN-13", en: "Stock & EAN-13" },
      },
      {
        id: "wms-overview",
        href: "/wms",
        label: { ar: "المستودع ورفوف FIFO", fr: "Dépôt & FIFO", en: "Warehouse & FIFO" },
      },
      {
        id: "products-traceability",
        href: "/traceability",
        label: { ar: "تتبع الباركود و Lot QR", fr: "Traçabilité Lot QR", en: "Lot QR Traceability" },
      },
      {
        id: "wms-cameras",
        href: "/cameras",
        label: { ar: "غرف المراقبة CCTV", fr: "Caméras CCTV", en: "CCTV & Vision AI" },
      },
    ],
  },
  {
    id: "brand-storefronts-studio",
    href: "/stores",
    aliases: ["/holding", "/brands"],
    icon: Globe,
    shortLabel: { ar: "البراندات", fr: "Marques", en: "Brands" },
    label: {
      ar: "المتاجر الإلكترونية",
      fr: "Boutiques & Builder",
      en: "Brand Storefronts",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER", "SALES", "CUSTOMER_SUPPORT"],
    children: [
      {
        id: "stores-studio",
        href: "/stores",
        label: { ar: "استوديو المتاجر (7 علامات)", fr: "Studio Boutiques (7)", en: "Storefront Builder (7)" },
        dotColor: "#A4C639",
      },
      ...CORE_HOLDING_BRANDS.map((b) => ({
        id: `brand-${b.slug}`,
        href: `/brands/${b.slug}`,
        label: { ar: `${b.nameAr} (${b.name})`, fr: b.name, en: b.name },
        dotColor: b.dotColor,
      })),
    ],
  },
  {
    id: "orders-colis",
    href: "/colis",
    aliases: ["/orders", "/customers", "/pos", "/wholesale", "/portal"],
    icon: ShoppingBag,
    shortLabel: { ar: "الطلبيات", fr: "Colis", en: "Orders" },
    label: {
      ar: "الطلبيات و COLIS",
      fr: "Commandes & COLIS",
      en: "Orders & Scan-to-Pack",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER", "FOLLOW_UP_AGENT", "WAREHOUSE_MANAGER", "CUSTOMER_SUPPORT"],
    children: [
      {
        id: "colis-heartbeat",
        href: "/colis",
        label: { ar: "Orders (Table & Kanban)", fr: "Orders (Table & Kanban)", en: "Orders (Table & Kanban)" },
        dotColor: "#A4C639",
      },
      {
        id: "orders-hub",
        href: "/orders",
        label: { ar: "محطة مسح QR ⚡", fr: "Station Scan QR ⚡", en: "Live QR Station ⚡" },
      },
      {
        id: "customers-dir",
        href: "/customers",
        label: { ar: "العملاء CRM 360", fr: "Clients CRM 360", en: "CRM 360 Customers" },
      },
      {
        id: "multi-branch-pos",
        href: "/pos",
        label: { ar: "نقاط البيع POS", fr: "Boutiques POS", en: "Retail POS" },
      },
    ],
  },
  {
    id: "delivery-carriers",
    href: "/carriers",
    aliases: ["/ecommerce", "/logistics", "/logistics/reconciliation", "/fleet"],
    icon: Truck,
    shortLabel: { ar: "التوصيل", fr: "Livraison", en: "Delivery" },
    label: {
      ar: "التوصيل و COD",
      fr: "Livraison & COD",
      en: "COD Logistics & Carriers",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "FOLLOW_UP_AGENT", "WAREHOUSE_MANAGER", "ACCOUNTANT"],
    children: [
      {
        id: "carriers-hub",
        href: "/carriers",
        label: { ar: "شركات التوصيل (مزامنة 5د)", fr: "Transporteurs (Sync 5m)", en: "Carriers (5m Sync)" },
        dotColor: "#A4C639",
      },
      {
        id: "carrier-ozon",
        href: "/carriers/ozon-express",
        label: { ar: "Ozon Express", fr: "Ozon Express", en: "Ozon Express" },
        dotColor: "#A4C639",
      },
      {
        id: "carrier-cathedis",
        href: "/carriers/cathedis",
        label: { ar: "Cathedis", fr: "Cathedis", en: "Cathedis" },
        dotColor: "#D8EB8A",
      },
      {
        id: "carrier-aramex",
        href: "/carriers/aramex",
        label: { ar: "Aramex", fr: "Aramex", en: "Aramex" },
        dotColor: "#F59E0B",
      },
      {
        id: "logistics-rec",
        href: "/logistics/reconciliation",
        label: { ar: "مطابقة أموال COD (5141)", fr: "Rapprochement COD", en: "COD Reconciliation" },
      },
    ],
  },
  {
    id: "moroccan-accounting",
    href: "/accounting",
    aliases: ["/finance", "/invoicing", "/wallets", "/smart-contracts", "/legal"],
    icon: Receipt,
    shortLabel: { ar: "المالية", fr: "Finance", en: "Finance" },
    label: {
      ar: "المالية والفيرمون",
      fr: "Finance & Virements",
      en: "Treasury & Bank Virement",
    },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
    children: [
      {
        id: "accounting-ledger",
        href: "/accounting",
        label: { ar: "المحاسبة CGNC", fr: "Comptabilité CGNC", en: "CGNC Accounting" },
        dotColor: "#A4C639",
      },
      {
        id: "accounting-invoicing",
        href: "/invoicing",
        label: { ar: "الفواتير ومطابقة الفيرمون PDF", fr: "Factures & Virements PDF", en: "Invoices & Virement PDF" },
      },
      {
        id: "vip-wallets",
        href: "/wallets",
        label: { ar: "الخزينة والمحافظ", fr: "Trésorerie & Wallets", en: "Treasury & Wallets" },
      },
      {
        id: "legal-contracts",
        href: "/legal",
        label: { ar: "الخزينة القانونية ICE/RC", fr: "Coffre Légal ICE/RC", en: "Legal Vault ICE/RC" },
      },
    ],
  },
  {
    id: "viral-marketing",
    href: "/adtech",
    aliases: ["/viral-marketing", "/gamification"],
    icon: Sparkles,
    shortLabel: { ar: "التسويق", fr: "Marketing", en: "Marketing" },
    label: {
      ar: "التسويق والمؤثرون",
      fr: "Marketing & KOL",
      en: "Marketing & Loyalty",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER"],
    children: [
      {
        id: "adtech-media",
        href: "/adtech",
        label: { ar: "الإعلانات و ROAS", fr: "Publicités & ROAS", en: "AdTech & ROAS" },
        dotColor: "#A4C639",
      },
      {
        id: "kol-viral",
        href: "/viral-marketing",
        label: { ar: "المؤثرون والتسويق الفيروسي", fr: "Influenceurs KOL", en: "KOL & Viral" },
      },
      {
        id: "loyalty-honor",
        href: "/gamification",
        label: { ar: "الولاء ولوحة الشرف", fr: "Fidélité & Honneur", en: "Loyalty & Leaderboard" },
      },
    ],
  },
  {
    id: "ai-tech-security",
    href: "/ai-agents",
    aliases: ["/omnichannel", "/automation", "/predictive", "/security", "/audit"],
    icon: Bot,
    shortLabel: { ar: "الذكاء", fr: "IA & Tech", en: "AI & Sec" },
    label: {
      ar: "الذكاء الاصطناعي والأمان",
      fr: "IA, Omnicanal & Sécurité",
      en: "AI Agents & Security",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER", "FOLLOW_UP_AGENT"],
    children: [
      {
        id: "autonomous-ai-agents",
        href: "/ai-agents",
        label: { ar: "وكلاء الذكاء الاصطناعي", fr: "Agents IA Autonomes", en: "AI Agents" },
        dotColor: "#A4C639",
      },
      {
        id: "channel-whatsapp",
        href: "/omnichannel/whatsapp",
        label: { ar: "واتساب (WhatsApp)", fr: "WhatsApp", en: "WhatsApp" },
        brandIconKey: "WHATSAPP",
        dotColor: "#25D366",
      },
      {
        id: "channel-instagram",
        href: "/omnichannel/instagram",
        label: { ar: "إنستغرام (Instagram)", fr: "Instagram", en: "Instagram" },
        brandIconKey: "INSTAGRAM",
        dotColor: "#E1306C",
      },
      {
        id: "n8n-automation",
        href: "/automation",
        label: { ar: "الأتمتة n8n", fr: "Automatisation n8n", en: "n8n Automation" },
      },
      {
        id: "sec-vault",
        href: "/security",
        label: { ar: "الأمان و SHA-256 Vault", fr: "Sécurité & Vault", en: "Security & Vault" },
      },
    ],
  },
  {
    id: "admin-governance",
    href: "/hr",
    aliases: ["/settings", "/infrastructure"],
    icon: Users,
    shortLabel: { ar: "الإدارة", fr: "Admin", en: "Admin" },
    label: {
      ar: "الإدارة والموارد البشرية",
      fr: "Administration & RH",
      en: "Admin, HR & Settings",
    },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
    children: [
      {
        id: "hr-main",
        href: "/hr",
        label: { ar: "الموظفون والرواتب CNSS", fr: "Employés & Paie CNSS", en: "HR & CNSS Payroll" },
        dotColor: "#A4C639",
      },
      {
        id: "sys-settings",
        href: "/settings",
        label: { ar: "إعدادات النظام RBAC", fr: "Paramètres RBAC", en: "RBAC & Settings" },
      },
      {
        id: "devops-infra",
        href: "/infrastructure",
        label: { ar: "البنية السحابية", fr: "Infrastructure", en: "Infrastructure" },
      },
    ],
  },
];

export function FloatingSidebar({
  locale = "ar",
  user,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  companyName = "MLAHFNA HOLDING",
  onOpenCommandPalette,
}: FloatingSidebarProps) {
  const pathname = usePathname() ?? "/dashboard";
  const isRtl = locale === "ar";
  const [flyoutOpen, setFlyoutOpen] = React.useState(false);
  const [pinned, setPinned] = React.useState(false);
  const [showQuickActions, setShowQuickActions] = React.useState(false);
  const [selectedBrand, setSelectedBrand] = React.useState<string>("MLAHFNA");
  const [customBrands, setCustomBrands] = React.useState<HoldingBrandRecord[]>([]);
  const [addBrandOpen, setAddBrandOpen] = React.useState(false);
  const [customCarriers, setCustomCarriers] = React.useState<CarrierProfile[]>([]);
  const [addCarrierOpen, setAddCarrierOpen] = React.useState(false);

  React.useEffect(() => {
    const syncBrands = () => setCustomBrands(loadCustomBrands());
    const syncCarriers = () => setCustomCarriers(loadCustomCarriers());
    syncBrands();
    syncCarriers();
    window.addEventListener(BRANDS_UPDATED_EVENT, syncBrands);
    window.addEventListener(CARRIERS_UPDATED_EVENT, syncCarriers);
    return () => {
      window.removeEventListener(BRANDS_UPDATED_EVENT, syncBrands);
      window.removeEventListener(CARRIERS_UPDATED_EVENT, syncCarriers);
    };
  }, []);

  const isItemActive = React.useCallback(
    (item: NavGroup | NavLeaf) => {
      if (pathname === item.href) return true;
      if ("aliases" in item && item.aliases?.some((a) => pathname === a || (a !== "/" && pathname.startsWith(a)))) {
        return true;
      }
      if ("children" in item && item.children) {
        return item.children.some(
          (child) => pathname === child.href || pathname.startsWith(`${child.href}/`)
        );
      }
      return false;
    },
    [pathname]
  );

  // RBAC Filtering
  const filteredNavigation = React.useMemo(() => {
    const role = user?.role || "SUPER_ADMIN";
    return NAVIGATION_PILLARS.filter((item) => {
      if (!item.allowedRoles || item.allowedRoles.length === 0) return true;
      if (role === "SUPER_ADMIN") return true;
      return item.allowedRoles.includes(role);
    });
  }, [user?.role]);

  const routeActivePillar = React.useMemo(
    () => filteredNavigation.find((item) => isItemActive(item)) ?? filteredNavigation[0],
    [filteredNavigation, isItemActive]
  );

  const [selectedPillarId, setSelectedPillarId] = React.useState<string>(
    routeActivePillar?.id ?? "executive-command"
  );

  React.useEffect(() => {
    if (routeActivePillar?.id) {
      setSelectedPillarId(routeActivePillar.id);
    }
  }, [routeActivePillar?.id]);

  const activePillar =
    filteredNavigation.find((item) => item.id === selectedPillarId) ?? routeActivePillar;

  const activeChildren = React.useMemo<NavLeaf[]>(() => {
    if (!activePillar?.children) return [];
    if (activePillar.id === "brand-storefronts-studio") {
      return [
        ...activePillar.children,
        ...customBrands.map((b) => ({
          id: `brand-${b.slug}`,
          href: `/brands/${b.slug}`,
          label: { ar: `${b.nameAr} (${b.name})`, fr: b.name, en: b.name },
          dotColor: b.dotColor,
          logoDataUrl: b.logoDataUrl,
        })),
      ];
    }
    if (activePillar.id === "delivery-carriers") {
      return [
        ...activePillar.children.slice(0, 4),
        ...customCarriers.map((c) => ({
          id: `carrier-${c.slug}`,
          href: `/carriers/${c.slug}`,
          label: { ar: `${c.nameAr} (${c.name})`, fr: c.name, en: c.name },
          dotColor: c.accentColor,
        })),
        ...activePillar.children.slice(4),
      ];
    }
    return activePillar.children;
  }, [activePillar, customBrands, customCarriers]);

  const sidebarRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!flyoutOpen || pinned) return;
    const handleOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setFlyoutOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [flyoutOpen, pinned]);

  return (
    <div
      ref={sidebarRef}
      onMouseLeave={() => {
        if (!pinned) setFlyoutOpen(false);
      }}
      className="relative shrink-0"
    >
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md lg:hidden"
        />
      )}

      {/* Dual-Rail Animated Sidebar: 76px Primary Rail in-flow (94%+ workspace width), 220px Floating Flyout Overlay */}
      <motion.aside
        initial={false}
        animate={{ width: pinned && !collapsed ? 296 : 76 }}
        transition={SPRING_TRANSITION}
        className={`fixed lg:sticky top-3 bottom-3 z-40 shrink-0 flex m-3 rounded-2xl bg-[var(--bg-surface)]/95 backdrop-blur-2xl border border-[#A4C639]/25 shadow-2xl overflow-hidden text-[var(--text-primary)] transition-transform ${
          mobileOpen
            ? "translate-x-0"
            : isRtl
            ? "translate-x-[120%] lg:translate-x-0"
            : "-translate-x-[120%] lg:translate-x-0"
        }`}
        style={{ height: "calc(100vh - 24px)" }}
      >
        {/* RAIL 1: Primary 10-Pillar Icon Rail (76px in #151C08) */}
        <div className="sidebar-primary-rail w-[76px] shrink-0 flex flex-col items-center py-3 border-e border-[#A4C639]/15 bg-[#151C08] text-[#F5F9DC]">
          {/* Brand Logo Emblem (MLAHFNA OS): #151C08 rounded square with #A4C639 monogram & #F5F9DC border */}
          <Link
            href="/dashboard"
            className="h-10 w-10 mb-3 rounded-xl bg-[#151C08] border border-[#F5F9DC]/85 flex items-center justify-center font-semibold text-[#A4C639] text-base shadow-lg shadow-[#151C08]/50"
            title="MLAHFNA HOLDING OS"
          >
            M
          </Link>

          {/* 10 Real-World Pillar Icons (24px + 1-word label underneath) */}
          <div className="flex-1 w-full overflow-y-auto px-1.5 space-y-1.5 flex flex-col items-center">
            {filteredNavigation.map((pillar) => {
              const Icon = pillar.icon;
              const isSelected = activePillar?.id === pillar.id;
              const isRouteActive = isItemActive(pillar);

              return (
                <div
                  key={pillar.id}
                  className="relative w-full flex justify-center"
                  onMouseEnter={() => {
                    setSelectedPillarId(pillar.id);
                    if (!pinned) setFlyoutOpen(true);
                  }}
                >
                  <Link
                    href={pillar.href}
                    data-active={isSelected || isRouteActive ? "true" : "false"}
                    onClick={() => {
                      setSelectedPillarId(pillar.id);
                      if (!pinned) setFlyoutOpen(true);
                      if (collapsed && onToggleCollapse) onToggleCollapse();
                    }}
                    className={`relative flex flex-col w-full py-1.5 px-1 items-center justify-center rounded-xl transition-colors ${
                      isSelected || isRouteActive
                        ? "text-[#151C08] font-bold"
                        : "text-[#D8EB8A]/85 hover:text-[#F5F9DC] hover:bg-[#4C621A]/35"
                    }`}
                    aria-label={pillar.label[locale]}
                  >
                    {(isSelected || isRouteActive) && (
                      <motion.div
                        layoutId="sidebar-rail-pill"
                        transition={SPRING_TAB_PILL}
                        className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#D8EB8A] to-[#A4C639] shadow-md shadow-[#A4C639]/30"
                      />
                    )}
                    <Icon className="relative z-10 h-6 w-6" strokeWidth={1.9} />
                    <span className="relative z-10 mt-0.5 text-[9px] leading-tight truncate max-w-full">
                      {pillar.shortLabel[locale]}
                    </span>
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Toggle Flyout / Collapse Button */}
          <button
            type="button"
            onClick={() => {
              if (pinned) {
                setPinned(false);
                setFlyoutOpen(false);
              } else {
                setFlyoutOpen((prev) => !prev);
              }
            }}
            aria-label={flyoutOpen ? "Collapse flyout" : "Expand flyout"}
            className="mt-2 hidden lg:flex h-9 w-9 items-center justify-center rounded-xl border border-[#A4C639]/25 text-[#D8EB8A] hover:bg-[#4C621A]/35 transition-colors cursor-pointer"
          >
            {flyoutOpen || pinned ? (
              isRtl ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )
            ) : isRtl ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Pinned Inline Secondary Rail (ONLY when user explicitly clicks Pin) */}
        {pinned && !collapsed && activePillar && (
          <div className="w-[220px] shrink-0 flex flex-col overflow-hidden bg-[var(--bg-surface)]">
            <div className="flex items-center justify-between px-3 py-3 border-b border-[#A4C639]/15">
              <span className="text-xs font-extrabold text-[#A4C639] truncate">
                {activePillar.label[locale]}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPinned(false);
                  setFlyoutOpen(false);
                }}
                className="h-7 w-7 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[#A4C639] cursor-pointer"
                title="Unpin"
              >
                <PinOff className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-1">
              {activeChildren.map((child) => {
                const childActive =
                  pathname === child.href || pathname.startsWith(`${child.href}/`);
                return (
                  <Link
                    key={child.id}
                    href={child.href}
                    onClick={onCloseMobile}
                    className={`flex items-center h-9 px-2.5 rounded-xl text-xs transition-all ${
                      childActive
                        ? "bg-[#A4C639]/20 text-[#4C621A] dark:text-[#A4C639] font-bold border border-[#A4C639]/40"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#4C621A]/15"
                    }`}
                  >
                    {child.dotColor && (
                      <span
                        className="me-2 h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: child.dotColor }}
                      />
                    )}
                    <span className="truncate">{child.label[locale]}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </motion.aside>

      {/* RAIL 2: Elevated Floating Sub-Menu Flyout Overlay (220px, Elevation 4, Auto-Closes) */}
      <AnimatePresence>
        {!pinned && flyoutOpen && activePillar && (
          <motion.div
            key="floating-flyout-rail"
            initial={{ opacity: 0, x: isRtl ? 14 : -14, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: isRtl ? 14 : -14, scale: 0.98 }}
            transition={SPRING_TRANSITION}
            style={{
              top: "12px",
              bottom: "12px",
              ...(isRtl ? { right: "96px" } : { left: "96px" }),
            }}
            className="fixed z-50 w-[248px] flex flex-col rounded-2xl bg-[var(--bg-surface)]/98 backdrop-blur-2xl border border-[#A4C639]/30 shadow-[0_20px_50px_rgba(21,28,8,0.45)] overflow-hidden text-[var(--text-primary)]"
          >
            {/* Header + Pin Toggle */}
            <div className="flex items-center justify-between px-3 py-3 border-b border-[#A4C639]/15">
              <div className="min-w-0">
                <div className="font-black text-xs tracking-wide text-[var(--text-primary)] flex items-center gap-1.5">
                  <span>MLAHFNA</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#A4C639]/20 text-[#4C621A] dark:text-[#A4C639] border border-[#A4C639]/35">
                    HOLDING
                  </span>
                </div>
                <div className="text-[10px] text-[var(--text-secondary)] truncate">
                  {companyName}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setPinned(true);
                    setFlyoutOpen(false);
                  }}
                  className="h-7 w-7 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[#A4C639] hover:bg-[#4C621A]/15 cursor-pointer"
                  title={locale === "ar" ? "تثبيت القائمة" : "Pin menu"}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFlyoutOpen(false)}
                  className="h-7 w-7 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 7-Brand Quick Filter */}
            <div className="px-2.5 pt-2.5 pb-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1 px-0.5">
                {locale === "ar"
                  ? "العلامات المعزولة (7)"
                  : locale === "fr"
                  ? "Marques Isolées (7)"
                  : "Isolated Brands (7)"}
              </div>
              <div className="flex flex-wrap gap-1 bg-[#4C621A]/10 p-1.5 rounded-xl border border-[#A4C639]/20">
                {[
                  "MLAHFNA",
                  "MUQAM",
                  "DÔU",
                  "SABR",
                  "LE_REEM",
                  "ARZI",
                  "CERVID",
                  "ALL",
                ].map((brandKey) => {
                  const isSelected = selectedBrand === brandKey;
                  const label =
                    brandKey === "LE_REEM"
                      ? "LE REEM"
                      : brandKey === "ALL"
                      ? "ALL"
                      : brandKey;
                  return (
                    <button
                      key={brandKey}
                      type="button"
                      onClick={() => setSelectedBrand(brandKey)}
                      className={`px-2 py-1 rounded-lg text-[9.5px] font-bold tracking-wide transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#A4C639] text-[#151C08] shadow-sm"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#4C621A]/20"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Command Palette Trigger */}
            {onOpenCommandPalette && (
              <div className="px-2.5 pt-1.5 pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setFlyoutOpen(false);
                    onOpenCommandPalette();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[#4C621A]/10 hover:bg-[#4C621A]/20 border border-[#A4C639]/20 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <Command className="h-3.5 w-3.5 text-[#A4C639] shrink-0" />
                    <span className="truncate text-[11px]">
                      {locale === "ar"
                        ? "بحث سريع..."
                        : locale === "fr"
                        ? "Recherche..."
                        : "Quick Jump..."}
                    </span>
                  </span>
                  <kbd className="px-1.5 py-0.5 rounded bg-[#151C08] text-[10px] font-mono text-[#D8EB8A]">
                    ⌘K
                  </kbd>
                </button>
              </div>
            )}

            {/* Active Pillar Sub-Navigation (Auto-closes on click) */}
            <div className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-1.5">
              <div className="px-1 text-[11px] font-extrabold text-[#4C621A] dark:text-[#A4C639] uppercase tracking-wider truncate">
                {activePillar.label[locale]}
              </div>

              <div className="space-y-1">
                {activeChildren.map((child) => {
                  const childActive =
                    pathname === child.href ||
                    pathname.startsWith(`${child.href}/`);
                  return (
                    <Link
                      key={child.id}
                      href={child.href}
                      onClick={() => {
                        setFlyoutOpen(false);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`flex items-center h-9 px-2.5 rounded-xl text-xs transition-all ${
                        childActive
                          ? "bg-[#A4C639]/20 text-[#4C621A] dark:text-[#A4C639] font-bold border border-[#A4C639]/40"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#4C621A]/15"
                      }`}
                    >
                      {child.brandIconKey ? (
                        <BrandSocialIcon
                          name={child.brandIconKey}
                          className="me-2 h-4 w-4 shrink-0"
                        />
                      ) : child.logoDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={child.logoDataUrl}
                          alt={child.label[locale]}
                          className="me-2 h-4 w-4 rounded object-cover shrink-0 border border-[#A4C639]/25"
                        />
                      ) : child.dotColor ? (
                        <span
                          className="me-2 h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: child.dotColor }}
                        />
                      ) : null}
                      <span className="truncate">{child.label[locale]}</span>
                    </Link>
                  );
                })}

                {activePillar.id === "brand-storefronts-studio" && (
                  <button
                    type="button"
                    onClick={() => {
                      setFlyoutOpen(false);
                      setAddBrandOpen(true);
                    }}
                    className="flex items-center gap-2 w-full h-8 px-2.5 rounded-xl text-xs font-bold text-[#4C621A] dark:text-[#A4C639] hover:bg-[#A4C639]/15 border border-dashed border-[#A4C639]/40 transition-all cursor-pointer mt-2"
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {locale === "ar"
                        ? "+ إضافة براند"
                        : locale === "fr"
                        ? "+ Ajouter Marque"
                        : "+ Add Brand"}
                    </span>
                  </button>
                )}

                {activePillar.id === "delivery-carriers" && (
                  <button
                    type="button"
                    onClick={() => {
                      setFlyoutOpen(false);
                      setAddCarrierOpen(true);
                    }}
                    className="flex items-center gap-2 w-full h-8 px-2.5 rounded-xl text-xs font-bold text-[#4C621A] dark:text-[#D8EB8A] hover:bg-[#4C621A]/20 border border-dashed border-[#A4C639]/45 transition-all cursor-pointer mt-2"
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {locale === "ar"
                        ? "+ إضافة شركة توصيل"
                        : locale === "fr"
                        ? "+ Ajouter Transporteur"
                        : "+ Add Carrier"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Admin Identity Footer */}
            <div className="p-2.5 border-t border-[#A4C639]/15 bg-[#4C621A]/10">
              <div className="flex items-center justify-between relative">
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-[#4C621A] to-[#A4C639] flex items-center justify-center font-bold text-xs text-[#151C08] shrink-0">
                    SA
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate flex items-center gap-1">
                      <span>Mlahfna Admin</span>
                      <ShieldCheck className="h-3 w-3 text-[#A4C639]" />
                    </div>
                    <div className="text-[10px] text-[var(--text-secondary)] truncate">
                      {user?.role || "SUPER_ADMIN"} • Laâyoune
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickActions((p) => !p)}
                  className="h-7 w-7 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#4C621A]/20 transition-colors cursor-pointer"
                  title="Quick Actions"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>

                {showQuickActions && (
                  <div className="absolute bottom-10 end-0 w-44 rounded-xl bg-[var(--bg-surface)] border border-[#A4C639]/30 shadow-2xl p-1.5 space-y-1 z-50 text-xs">
                    <Link
                      href="/colis"
                      onClick={() => {
                        setShowQuickActions(false);
                        setFlyoutOpen(false);
                      }}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#4C621A]/20 text-[var(--text-primary)]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-[#A4C639]" />
                      <span>COLIS & Orders</span>
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => {
                        setShowQuickActions(false);
                        setFlyoutOpen(false);
                      }}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#4C621A]/20 text-[var(--text-primary)]"
                    >
                      <Settings className="h-3.5 w-3.5 text-[#D8EB8A]" />
                      <span>Settings</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AddBrandModal open={addBrandOpen} onClose={() => setAddBrandOpen(false)} />
      <AddCarrierModal
        isOpen={addCarrierOpen}
        onClose={() => setAddCarrierOpen(false)}
        onCreateCarrier={(input) => {
          appendCustomCarrierToStorage(input);
        }}
      />
    </div>
  );
}
