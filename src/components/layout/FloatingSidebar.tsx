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
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  X,
  Command,
  ShieldCheck,
  Plus,
  Settings,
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
  label: Record<Locale, string>;
  aliases?: string[];
  allowedRoles?: string[];
  children?: NavLeaf[];
}

/**
 * 10 Real-World Holding Pillars (Supreme Constitution v5.0)
 * Zero dead links — every operational route maps cleanly into its pillar.
 */
export const NAVIGATION_PILLARS: readonly NavGroup[] = [
  {
    id: "executive-command",
    href: "/dashboard",
    aliases: ["/", "/bi"],
    icon: LayoutDashboard,
    label: {
      ar: "لوحة القيادة",
      fr: "Tableau de Bord",
      en: "Executive Dashboard",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
    children: [
      {
        id: "exec-home",
        href: "/dashboard",
        label: {
          ar: "القيادة التنفيذية",
          fr: "Vue Exécutive",
          en: "Executive Overview",
        },
        dotColor: "#A4C639",
      },
      {
        id: "exec-bi",
        href: "/bi",
        label: {
          ar: "ذكاء الأعمال والتحليلات",
          fr: "Business Intelligence",
          en: "Business Intelligence",
        },
      },
    ],
  },
  {
    id: "supply-chain",
    href: "/containers",
    aliases: ["/supply-chain", "/manufacturing", "/factory-roi"],
    icon: Ship,
    label: {
      ar: "الاستيراد والحاويات",
      fr: "Import & Conteneurs",
      en: "Sourcing & Containers",
    },
    allowedRoles: ["SUPER_ADMIN", "WAREHOUSE_WMS"],
    children: [
      {
        id: "sc-containers",
        href: "/containers",
        label: {
          ar: "خزنة الحاويات (5 أدراج)",
          fr: "Cabine Conteneurs (5 Tiroirs)",
          en: "5-Drawer Container Vault",
        },
        dotColor: "#A4C639",
      },
      {
        id: "sc-manufacturing",
        href: "/manufacturing",
        label: {
          ar: "ورشة النسيج والتصنيع",
          fr: "Atelier & Fabrication",
          en: "Textile Workshop",
        },
      },
      {
        id: "sc-roi",
        href: "/factory-roi",
        label: {
          ar: "توسعة المصانع وعائد ROI",
          fr: "Extension Usine & ROI",
          en: "Factory ROI",
        },
      },
    ],
  },
  {
    id: "distributed-wms",
    href: "/wms",
    aliases: ["/inventory", "/products", "/traceability", "/cameras"],
    icon: Layers,
    label: {
      ar: "المخزون والباركود",
      fr: "Stocks & Codes-Barres",
      en: "Inventory & Barcodes",
    },
    allowedRoles: [
      "SUPER_ADMIN",
      "ADMIN",
      "WAREHOUSE_WMS",
      "CUSTOMER_SUPPORT",
      "SALES",
    ],
    children: [
      {
        id: "wms-overview",
        href: "/wms",
        label: {
          ar: "مستودعات ورفوف FIFO",
          fr: "Dépôts & Rayonnages FIFO",
          en: "FIFO Warehouses & Racks",
        },
        dotColor: "#A4C639",
      },
      {
        id: "products-all",
        href: "/products",
        label: {
          ar: "جميع المنتجات (7 علامات)",
          fr: "Produits & Catalogues PDF",
          en: "All Products (7 Brands)",
        },
      },
      {
        id: "products-inventory",
        href: "/inventory",
        label: {
          ar: "جرد المستودعات والباركود",
          fr: "Inventaire & EAN-13",
          en: "Stock Count & EAN-13",
        },
      },
      {
        id: "products-traceability",
        href: "/traceability",
        label: {
          ar: "تتبع الباركود و Lot QR",
          fr: "Traçabilité Lot QR",
          en: "Barcode & Lot QR Trace",
        },
      },
      {
        id: "wms-cameras",
        href: "/cameras",
        label: {
          ar: "غرف المراقبة والكاميرات",
          fr: "Caméras & Contrôle CCTV",
          en: "CCTV & Vision AI",
        },
      },
    ],
  },
  {
    id: "brand-storefronts-studio",
    href: "/stores",
    aliases: ["/holding", "/brands"],
    icon: Globe,
    label: {
      ar: "المتاجر الإلكترونية",
      fr: "Boutiques & Builder",
      en: "Brand Storefronts",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES", "CUSTOMER_SUPPORT"],
    children: [
      {
        id: "stores-studio",
        href: "/stores",
        label: {
          ar: "استوديو المتاجر (7 علامات)",
          fr: "Studio Boutiques (7 Marques)",
          en: "Storefront Builder (7 Brands)",
        },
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
    aliases: ["/orders", "/pos", "/wholesale", "/portal"],
    icon: ShoppingBag,
    label: {
      ar: "الطلبيات و COLIS",
      fr: "Commandes & COLIS",
      en: "Orders & Scan-to-Pack",
    },
    children: [
      {
        id: "colis-heartbeat",
        href: "/colis",
        label: {
          ar: "الطلبيات الموحدة (Table & Kanban)",
          fr: "Commandes Unifiées (Kanban)",
          en: "Unified Orders (Table & Kanban)",
        },
        dotColor: "#A4C639",
      },
      {
        id: "orders-hub",
        href: "/orders",
        label: {
          ar: "محطة المسح الضوئي QR",
          fr: "Station Scan-to-Pack QR",
          en: "Live QR Scan Station",
        },
      },
      {
        id: "multi-branch-pos",
        href: "/pos",
        label: {
          ar: "نقاط البيع POS",
          fr: "Boutiques POS",
          en: "Retail POS",
        },
      },
      {
        id: "wholesale-crm",
        href: "/wholesale",
        label: {
          ar: "تجارة الجملة B2B",
          fr: "Grossistes B2B",
          en: "B2B Wholesale",
        },
      },
    ],
  },
  {
    id: "delivery-carriers",
    href: "/carriers",
    aliases: ["/ecommerce", "/logistics", "/logistics/reconciliation", "/fleet"],
    icon: Truck,
    label: {
      ar: "التوصيل و COD",
      fr: "Livraison & COD",
      en: "COD Logistics & Carriers",
    },
    children: [
      {
        id: "carriers-hub",
        href: "/carriers",
        label: {
          ar: "جميع شركات التوصيل (مزامنة 5د)",
          fr: "Tous Transporteurs (Sync 5m)",
          en: "All Carriers (5m Sync)",
        },
        dotColor: "#A4C639",
      },
      {
        id: "carrier-ozon",
        href: "/carriers/ozon-express",
        label: {
          ar: "أوزون إكسبريس (Ozon Express)",
          fr: "Ozon Express",
          en: "Ozon Express",
        },
        dotColor: "#A4C639",
      },
      {
        id: "carrier-cathedis",
        href: "/carriers/cathedis",
        label: {
          ar: "كاثيديس (Cathedis)",
          fr: "Cathedis",
          en: "Cathedis",
        },
        dotColor: "#D8EB8A",
      },
      {
        id: "carrier-aramex",
        href: "/carriers/aramex",
        label: {
          ar: "أرامكس (Aramex)",
          fr: "Aramex",
          en: "Aramex",
        },
        dotColor: "#F59E0B",
      },
      {
        id: "logistics-rec",
        href: "/logistics/reconciliation",
        label: {
          ar: "مطابقة أموال COD (5141)",
          fr: "Rapprochement COD (5141)",
          en: "COD Reconciliation (5141)",
        },
      },
    ],
  },
  {
    id: "customer-service",
    href: "/omnichannel",
    aliases: ["/customers", "/ai-agents", "/viral-marketing", "/adtech"],
    icon: Headphones,
    label: {
      ar: "العملاء والذكاء الاصطناعي",
      fr: "CRM & Agents IA",
      en: "CRM & Omnichannel AI",
    },
    children: [
      {
        id: "customers-dir",
        href: "/customers",
        label: {
          ar: "دليل العملاء CRM 360",
          fr: "Annuaire Clients CRM",
          en: "CRM 360 Directory",
        },
        dotColor: "#A4C639",
      },
      {
        id: "autonomous-ai-agents",
        href: "/ai-agents",
        label: {
          ar: "وكلاء الذكاء الاصطناعي",
          fr: "Agents IA Autonomes",
          en: "Autonomous AI Agents",
        },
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
        id: "channel-tiktok",
        href: "/omnichannel/tiktok",
        label: { ar: "تيك توك (TikTok)", fr: "TikTok", en: "TikTok" },
        brandIconKey: "TIKTOK",
        dotColor: "#00F2FE",
      },
    ],
  },
  {
    id: "moroccan-accounting",
    href: "/accounting",
    aliases: [
      "/finance",
      "/invoicing",
      "/wallets",
      "/smart-contracts",
      "/legal",
    ],
    icon: Receipt,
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
        label: {
          ar: "دفتر الحسابات CGNC ومطابقة PDF",
          fr: "Grand Livre CGNC & Virements",
          en: "CGNC Ledger & Virement PDF",
        },
        dotColor: "#A4C639",
      },
      {
        id: "accounting-invoicing",
        href: "/invoicing",
        label: {
          ar: "الفواتير والإشعارات",
          fr: "Facturation & Avoirs",
          en: "Invoicing & Credit Notes",
        },
      },
      {
        id: "accounting-reports",
        href: "/accounting/reports",
        label: {
          ar: "التقارير والميزان",
          fr: "Bilan & Déclarations DGI",
          en: "Financial Reports & DGI",
        },
      },
      {
        id: "legal-contracts",
        href: "/legal",
        label: {
          ar: "الخزينة القانونية ICE/RC",
          fr: "Coffre Légal & ICE",
          en: "Legal Vault ICE/RC",
        },
      },
    ],
  },
  {
    id: "hr-payroll",
    href: "/hr",
    aliases: ["/gamification"],
    icon: Users,
    label: {
      ar: "الموارد البشرية",
      fr: "RH & Précision",
      en: "HR & Operator Accuracy",
    },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
    children: [
      {
        id: "hr-main",
        href: "/hr",
        label: {
          ar: "الموظفون والرواتب CNSS/IR",
          fr: "RH & Paie CNSS/IR",
          en: "Staff & CNSS/IR Payroll",
        },
        dotColor: "#A4C639",
      },
      {
        id: "gamification-honor",
        href: "/gamification",
        label: {
          ar: "دقة الماسح ولوحة الشرف",
          fr: "Précision Scan & Honneur",
          en: "Scan Accuracy & Leaderboard",
        },
      },
    ],
  },
  {
    id: "cybersecurity-governance",
    href: "/security",
    aliases: [
      "/audit",
      "/settings",
      "/infrastructure",
      "/automation",
      "/predictive",
      "/cross-border",
      "/crisis",
    ],
    icon: ShieldAlert,
    label: {
      ar: "الحوكمة والأمان",
      fr: "Gouvernance & RBAC",
      en: "Governance, RBAC & Vault",
    },
    allowedRoles: ["SUPER_ADMIN"],
    children: [
      {
        id: "sec-vault",
        href: "/security",
        label: {
          ar: "الأمان و RBAC والخزنة",
          fr: "Cybersécurité, RBAC & Vault",
          en: "Security, RBAC & SHA-256 Vault",
        },
        dotColor: "#A4C639",
      },
      {
        id: "sys-settings",
        href: "/settings",
        label: {
          ar: "إعدادات النظام",
          fr: "Paramètres Système",
          en: "System Settings",
        },
      },
      {
        id: "devops-infra",
        href: "/infrastructure",
        label: {
          ar: "البنية السحابية وDocker",
          fr: "DevOps & Infrastructure",
          en: "DevOps & Infrastructure",
        },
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
  const [hoveredTooltip, setHoveredTooltip] = React.useState<{
    text: string;
    top: number;
  } | null>(null);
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

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md lg:hidden"
        />
      )}

      {/* Dual-Rail Animated Sidebar (Primary Icon Rail 72px + Animated Sub-Rail 232px) */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 304 }}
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
        {/* RAIL 1: Primary 10-Pillar Icon Rail (72px) */}
        <div className="w-[72px] shrink-0 flex flex-col items-center py-3 border-e border-[#A4C639]/15 bg-[#151C08]/60 dark:bg-[#0E1306]/75">
          {/* Organic Emerald & Lime Brand Emblem */}
          <Link
            href="/dashboard"
            className="h-10 w-10 mb-3 rounded-xl bg-gradient-to-br from-[#A4C639] to-[#4C621A] flex items-center justify-center font-black text-[#151C08] text-base shadow-lg shadow-[#4C621A]/35"
            title="MLAHFNA HOLDING OS"
          >
            M
          </Link>

          {/* 10 Real-World Pillar Icons */}
          <div className="flex-1 w-full overflow-y-auto px-2 space-y-1.5 flex flex-col items-center">
            {filteredNavigation.map((pillar) => {
              const Icon = pillar.icon;
              const isSelected = activePillar?.id === pillar.id;
              const isRouteActive = isItemActive(pillar);

              return (
                <div
                  key={pillar.id}
                  className="relative w-full flex justify-center"
                  onMouseEnter={(e) => {
                    if (collapsed) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHoveredTooltip({
                        text: pillar.label[locale],
                        top: rect.top + rect.height / 2,
                      });
                    }
                  }}
                  onMouseLeave={() => setHoveredTooltip(null)}
                >
                  <Link
                    href={pillar.href}
                    onClick={() => {
                      setSelectedPillarId(pillar.id);
                      if (collapsed && onToggleCollapse) onToggleCollapse();
                    }}
                    className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                      isSelected || isRouteActive
                        ? "text-[#151C08] font-bold"
                        : "text-[var(--text-secondary)] hover:text-[#F5F9DC] hover:bg-[#4C621A]/25"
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
                    <Icon className="relative z-10 h-5 w-5" strokeWidth={1.9} />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Collapse / Expand Rail Button */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="mt-2 hidden lg:flex h-9 w-9 items-center justify-center rounded-xl border border-[#A4C639]/25 text-[var(--text-secondary)] hover:text-[#D8EB8A] hover:bg-[#4C621A]/25 transition-colors cursor-pointer"
          >
            {collapsed ? (
              isRtl ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )
            ) : isRtl ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* RAIL 2: Animated Secondary Sub-Navigation Panel (232px) */}
        <AnimatePresence initial={false}>
          {!collapsed && activePillar && (
            <motion.div
              key="secondary-rail"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 232 }}
              exit={{ opacity: 0, width: 0 }}
              transition={SPRING_TRANSITION}
              className="flex-1 min-w-0 flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-3.5 py-3 border-b border-[#A4C639]/15">
                <div className="min-w-0">
                  <div className="font-black text-xs tracking-wide text-[var(--text-primary)] flex items-center gap-1.5">
                    <span>MLAHFNA</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#A4C639]/20 text-[#A4C639] border border-[#A4C639]/35">
                      HOLDING
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] truncate">
                    {companyName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="lg:hidden h-7 w-7 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* 7-Brand Quick Filter */}
              <div className="px-3 pt-2.5 pb-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 px-0.5">
                  {locale === "ar"
                    ? "العلامات المعزولة (7)"
                    : locale === "fr"
                    ? "Marques Isolées (7)"
                    : "Isolated Brands (7)"}
                </div>
                <div className="grid grid-cols-4 gap-1 bg-[#4C621A]/10 p-1 rounded-xl border border-[#A4C639]/20">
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
                        ? "REEM"
                        : brandKey === "ALL"
                        ? "ALL"
                        : brandKey;
                    return (
                      <button
                        key={brandKey}
                        type="button"
                        onClick={() => setSelectedBrand(brandKey)}
                        className={`px-1 py-1 rounded-lg text-[9.5px] font-bold tracking-wide transition-all truncate cursor-pointer ${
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
                <div className="px-3 pt-2 pb-1">
                  <button
                    type="button"
                    onClick={onOpenCommandPalette}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#4C621A]/10 hover:bg-[#4C621A]/20 border border-[#A4C639]/20 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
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
                    <kbd className="px-1.5 py-0.5 rounded bg-[#151C08]/40 text-[10px] font-mono text-[#D8EB8A]">
                      ⌘K
                    </kbd>
                  </button>
                </div>
              )}

              {/* Active Pillar Sub-Navigation */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-extrabold text-[#A4C639] uppercase tracking-wider truncate">
                    {activePillar.label[locale]}
                  </span>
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
                        onClick={onCloseMobile}
                        className={`flex items-center h-9 px-2.5 rounded-xl text-xs transition-all ${
                          childActive
                            ? "bg-[#A4C639]/20 text-[#A4C639] font-bold border border-[#A4C639]/40"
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
                      onClick={() => setAddBrandOpen(true)}
                      className="flex items-center gap-2 w-full h-8 px-2.5 rounded-xl text-xs font-bold text-[#A4C639] hover:bg-[#A4C639]/15 border border-dashed border-[#A4C639]/40 transition-all cursor-pointer mt-2"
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
                      onClick={() => setAddCarrierOpen(true)}
                      className="flex items-center gap-2 w-full h-8 px-2.5 rounded-xl text-xs font-bold text-[#D8EB8A] hover:bg-[#4C621A]/25 border border-dashed border-[#A4C639]/45 transition-all cursor-pointer mt-2"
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
              <div className="p-2.5 border-t border-[#A4C639]/15 bg-[#151C08]/40">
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
                        onClick={() => setShowQuickActions(false)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#4C621A]/20 text-[var(--text-primary)]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5 text-[#A4C639]" />
                        <span>COLIS & Orders</span>
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setShowQuickActions(false)}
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

        {/* Collapsed Tooltip */}
        {collapsed && hoveredTooltip && (
          <div
            className="fixed start-[92px] z-50 pointer-events-none transform -translate-y-1/2 whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#151C08] border border-[#A4C639]/40 text-[#F5F9DC] text-xs font-semibold shadow-2xl"
            style={{ top: hoveredTooltip.top }}
          >
            {hoveredTooltip.text}
          </div>
        )}
      </motion.aside>

      <AddBrandModal open={addBrandOpen} onClose={() => setAddBrandOpen(false)} />
      <AddCarrierModal
        isOpen={addCarrierOpen}
        onClose={() => setAddCarrierOpen(false)}
        onCreateCarrier={(input) => {
          appendCustomCarrierToStorage(input);
        }}
      />
    </>
  );
}
