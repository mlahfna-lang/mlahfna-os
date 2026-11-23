"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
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
  Award,
  Globe,
  Flame,
  Settings,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  X,
  Command,
  ShieldCheck,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { BrandSocialIcon, type BrandSocialIconKey } from "@/components/ui/BrandSocialIcons";
import { SPRING_TRANSITION, SPRING_TAB_PILL } from "@/components/ui/MotionPrimitives";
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

export type Locale = "ar" | "fr";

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
  category?: string;
  categoryAr?: string;
  aliases?: string[];
  allowedRoles?: string[];
  children?: NavLeaf[];
}

export const NAVIGATION_PILLARS: readonly NavGroup[] = [
  // 1. Executive & Governance
  {
    id: "executive-command",
    href: "/dashboard",
    aliases: ["/"],
    icon: LayoutDashboard,
    category: "Holding & Governance",
    categoryAr: "القيادة والحوكمة",
    label: { ar: "الرئيسية", fr: "Executive Command" },
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    id: "brands-master",
    href: "/holding",
    aliases: ["/brands"],
    icon: Layers,
    label: { ar: "البراندات", fr: "Brands" },
    allowedRoles: ["SUPER_ADMIN"],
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
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },

  // 2. Production & Supply
  {
    id: "manufacturing",
    href: "/manufacturing",
    icon: Scissors,
    category: "Production & Supply",
    categoryAr: "التصنيع وسلاسل الإمداد",
    label: { ar: "ورشة النسيج والتصنيع", fr: "Atelier & Fabrication" },
    allowedRoles: ["SUPER_ADMIN", "WAREHOUSE_WMS"],
  },
  {
    id: "supply-chain",
    href: "/supply-chain",
    aliases: ["/containers"],
    icon: Ship,
    label: { ar: "الحاويات", fr: "Imports Chine & Maritime" },
    allowedRoles: ["SUPER_ADMIN", "WAREHOUSE_WMS"],
  },
  {
    id: "distributed-wms",
    href: "/wms",
    aliases: ["/inventory", "/products", "/traceability", "/cameras"],
    icon: Layers,
    label: { ar: "المخزون", fr: "WMS, Stocks FIFO & Catalogue" },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "WAREHOUSE_WMS", "CUSTOMER_SUPPORT", "SALES"],
    children: [
      { id: "wms-overview", href: "/wms", label: { ar: "مستودعات ورفوف FIFO", fr: "Dépôts & Rayonnages FIFO" } },
      { id: "wms-cameras", href: "/cameras", label: { ar: "غرف المراقبة والكاميرات", fr: "Caméras & Contrôle CCTV" } },
      { id: "products-all", href: "/products", label: { ar: "جميع المنتجات", fr: "Tous les Produits & PDF" } },
      { id: "products-inventory", href: "/inventory", label: { ar: "جرد المستودعات", fr: "Inventaire & Scan-to-Pack" } },
      { id: "products-traceability", href: "/traceability", label: { ar: "تتبع الباركود والعنصر", fr: "Traçabilité Barcodes & Audit" } },
    ],
  },
  {
    id: "brand-storefronts-studio",
    href: "/stores",
    icon: Globe,
    label: { ar: "المتاجر", fr: "Boutiques Marques & Studio" },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES", "CUSTOMER_SUPPORT"],
  },
  {
    id: "factory-roi",
    href: "/factory-roi",
    icon: Factory,
    label: { ar: "توسعة المصانع وعائد ROI", fr: "Extension Usine & ROI" },
    allowedRoles: ["SUPER_ADMIN"],
  },

  // 3. Commerce & Omnichannel
  {
    id: "orders-colis",
    href: "/colis",
    aliases: ["/orders", "/customers"],
    icon: ShoppingBag,
    category: "Commerce & Omnichannel",
    categoryAr: "التجارة وقنوات البيع",
    label: { ar: "الطلبيات", fr: "Commandes & COLIS" },
    children: [
      { id: "colis-heartbeat", href: "/colis", label: { ar: "COLIS (القلب النابض)", fr: "COLIS & Parcels Hub" }, dotColor: "#EF4444" },
      { id: "orders-hub", href: "/orders", label: { ar: "إدارة الطلبيات الموحدة", fr: "Hub des Commandes" } },
      { id: "customers-dir", href: "/customers", label: { ar: "دليل العملاء CRM 360", fr: "Annuaire Clients CRM" } },
    ],
  },
  {
    id: "delivery-carriers",
    href: "/carriers",
    aliases: ["/ecommerce", "/logistics/reconciliation"],
    icon: Truck,
    category: "Commerce & Omnichannel",
    categoryAr: "التجارة وقنوات البيع",
    label: { ar: "شركة التوصيل", fr: "Sociétés de Livraison" },
    children: [
      { id: "carriers-hub", href: "/carriers", label: { ar: "شركة التوصيل (الكل)", fr: "Toutes les Sociétés" }, dotColor: "#B51A2B" },
      { id: "carrier-ozon", href: "/carriers/ozon-express", label: { ar: "أوزون إكسبريس (Ozon Express)", fr: "Ozon Express" }, dotColor: "#10B981" },
      { id: "carrier-cathedis", href: "/carriers/cathedis", label: { ar: "كاثيديس (Cathedis)", fr: "Cathedis" }, dotColor: "#FFA586" },
      { id: "carrier-aramex", href: "/carriers/aramex", label: { ar: "أرامكس (Aramex)", fr: "Aramex" }, dotColor: "#EF4444" },
      { id: "ecommerce-ops", href: "/ecommerce", label: { ar: "عمليات التوصيل COD", fr: "Opérations COD" } },
      { id: "logistics-rec", href: "/logistics/reconciliation", label: { ar: "مطابقة أموال الشحن 5141", fr: "Rapprochement COD (5141)" } },
    ],
  },
  {
    id: "customer-service",
    href: "/omnichannel",
    aliases: ["/ai-agents"],
    icon: Headphones,
    label: { ar: "التواصل", fr: "Service Client" },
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
    label: { ar: "الكاشير", fr: "Réseau Boutiques POS" },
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
    label: { ar: "المحاسبة", fr: "Comptabilité CGNC & DGI" },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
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
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
  },
  {
    id: "smart-contracts",
    href: "/smart-contracts",
    icon: ScrollText,
    label: { ar: "عقود تمويل المرابحة", fr: "Contrats & Murabaha" },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
  },
  {
    id: "legal-contracts",
    href: "/legal",
    icon: FileCheck,
    label: { ar: "الخزينة القانونية ICE/RC", fr: "Coffre Légal & ICE" },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
  },

  // 5. Intelligence & Tech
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

  // 6. Operations & Infrastructure
  {
    id: "hr-payroll",
    href: "/hr",
    icon: Users,
    category: "Operations & Infrastructure",
    categoryAr: "العمليات والموارد البشرية والأمان",
    label: { ar: "الموظفون", fr: "RH & Paie CNSS/IR" },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
  },
  {
    id: "cybersecurity-blockchain",
    href: "/security",
    aliases: ["/audit"],
    icon: ShieldAlert,
    label: { ar: "الأمان", fr: "Cybersécurité & Vault" },
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    id: "fleet-gps",
    href: "/fleet",
    aliases: ["/logistics"],
    icon: Truck,
    label: { ar: "تتبع الأسطول والشحن", fr: "Flotte GPS & Livraisons" },
  },
  {
    id: "devops-infra",
    href: "/infrastructure",
    aliases: ["/devops"],
    icon: Server,
    label: { ar: "البنية السحابية وDocker", fr: "DevOps & Infrastructure" },
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    id: "gamification-honor",
    href: "/gamification",
    icon: Award,
    label: { ar: "لوحة الشرف والمكافآت", fr: "Gamification & Succès" },
  },
  {
    id: "cross-border-africa",
    href: "/cross-border",
    icon: Globe,
    label: { ar: "توسع غرب إفريقيا CEDEAO", fr: "Expansion Afrique de l'Ouest" },
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    id: "crisis-management",
    href: "/crisis",
    icon: Flame,
    label: { ar: "إدارة الأزمات والتحوط", fr: "Gestion de Crise" },
    allowedRoles: ["SUPER_ADMIN"],
  },
  {
    id: "system-settings",
    href: "/settings",
    icon: Settings,
    label: { ar: "الإعدادات", fr: "Paramètres Système" },
  },
];

export function FloatingSidebar({
  locale = "ar",
  user,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  companyName = "MLAHFNA SARL AU",
  onOpenCommandPalette,
}: FloatingSidebarProps) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>({});
  const [hoveredTooltip, setHoveredTooltip] = React.useState<{ text: string; top: number } | null>(null);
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

  // Active check helper
  const isItemActive = React.useCallback(
    (item: NavGroup | NavLeaf) => {
      if (pathname === item.href) return true;
      if ("aliases" in item && item.aliases?.includes(pathname)) return true;
      if ("children" in item && item.children) {
        return item.children.some((child) => pathname === child.href);
      }
      return false;
    },
    [pathname]
  );

  // Toggle group expansion
  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // RBAC Filtering
  const filteredNavigation = React.useMemo(() => {
    const role = user?.role || "SUPER_ADMIN";
    return NAVIGATION_PILLARS.filter((item) => {
      if (!item.allowedRoles || item.allowedRoles.length === 0) return true;
      if (role === "SUPER_ADMIN") return true;
      return item.allowedRoles.includes(role);
    });
  }, [user?.role]);

  // Group by category
  const categories = React.useMemo(() => {
    const map = new Map<string, NavGroup[]>();
    filteredNavigation.forEach((item) => {
      const cat = locale === "ar" ? item.categoryAr || "عام" : item.category || "General";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(item);
    });
    return Array.from(map.entries());
  }, [filteredNavigation, locale]);

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md lg:hidden"
        />
      )}

      {/* Floating Sidebar Card */}
      <motion.aside
        initial={false}
        animate={{
          width: collapsed ? 76 : 276,
        }}
        transition={SPRING_TRANSITION}
        className={`fixed lg:sticky top-3 bottom-3 z-40 shrink-0 flex flex-col m-3 rounded-2xl bg-[#121418]/95 backdrop-blur-2xl border border-white/15 shadow-2xl overflow-hidden text-white transition-all ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ height: "calc(100vh - 24px)" }}
      >
        {/* Top Header & Brand */}
        <div className="flex items-center justify-between p-3.5 border-b border-white/[0.06]">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#EF4444] to-[#DC2626] flex items-center justify-center font-black text-white text-base shadow-lg shadow-[#EF4444]/25">
              M
            </div>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="truncate"
              >
                <div className="font-black text-sm tracking-wide text-white flex items-center gap-1.5">
                  <span>MLAHFNA</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30">
                    HOLDING
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate">{companyName}</div>
              </motion.div>
            )}
          </Link>

          {/* Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            {collapsed ? (
              locale === "ar" ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
            ) : (
              locale === "ar" ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Multi-Brand Switcher */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
              {locale === "ar" ? "العلامة التجارية النشطة" : "Marque Active"}
            </div>
            <div className="grid grid-cols-4 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10">
              {["MLAHFNA", "MUQAM", "SABR", "LE_REEM", "ARZI", "DOU", "CERVID", "ALL"].map((brandKey) => {
                const isSelected = selectedBrand === brandKey;
                const label = brandKey === "LE_REEM" ? "REEM" : brandKey === "ALL" ? "TOUS" : brandKey;
                return (
                  <button
                    key={brandKey}
                    type="button"
                    onClick={() => setSelectedBrand(brandKey)}
                    className={`px-1.5 py-1 rounded-lg text-[10px] font-bold tracking-wide transition-all truncate ${
                      isSelected
                        ? "bg-[#EF4444] text-white shadow-sm shadow-[#EF4444]/40"
                        : "text-slate-400 hover:text-white hover:bg-white/[0.06]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Search Trigger */}
        {!collapsed && onOpenCommandPalette && (
          <div className="p-3 pb-1">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-xs text-slate-400 hover:text-slate-200 transition-all group"
            >
              <div className="flex items-center gap-2">
                <Command className="h-3.5 w-3.5 text-[#EF4444]" />
                <span>{locale === "ar" ? "البحث السريع والتنقل..." : "Recherche rapide..."}</span>
              </div>
              <kbd className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[10px] font-mono text-slate-300">
                ⌘K
              </kbd>
            </button>
          </div>
        )}

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
          {categories.map(([categoryName, items]) => (
            <div key={categoryName} className="space-y-1">
              {!collapsed && (
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">
                  {categoryName}
                </div>
              )}

              {items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);
                const hasChildren = item.children && item.children.length > 0;
                const isExpanded = openGroups[item.id] ?? active;

                return (
                  <div key={item.id} className="relative">
                    {/* Main Row */}
                    <div
                      onMouseEnter={(e) => {
                        if (collapsed) {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredTooltip({
                            text: item.label[locale],
                            top: rect.top + rect.height / 2,
                          });
                        }
                      }}
                      onMouseLeave={() => setHoveredTooltip(null)}
                    >
                      <Link
                        href={hasChildren ? "#" : item.href}
                        onClick={(e) => {
                          if (hasChildren) {
                            e.preventDefault();
                            toggleGroup(item.id);
                          } else if (onCloseMobile) {
                            onCloseMobile();
                          }
                        }}
                        className={`group relative flex items-center h-11 px-3 rounded-xl text-sm font-medium transition-all ${
                          active
                            ? "text-white font-bold"
                            : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                        } ${collapsed ? "justify-center px-0" : "gap-3"}`}
                      >
                        {/* Active layoutId Background */}
                        {active && (
                          <motion.div
                            layoutId="sidebar-active-pill"
                            transition={SPRING_TAB_PILL}
                            className="absolute inset-0 rounded-xl bg-[#EF4444] shadow-lg shadow-[#EF4444]/30"
                          />
                        )}

                        {/* High-Visibility Icon (w-[22px] h-[22px]) */}
                        <motion.div
                          whileHover={{ scale: 1.08 }}
                          className="relative z-10 shrink-0 flex items-center justify-center"
                        >
                          <Icon className="w-[22px] h-[22px]" strokeWidth={1.85} />
                        </motion.div>

                        {/* Label & Sub-Menu Chevron */}
                        {!collapsed && (
                          <div className="relative z-10 flex-1 flex items-center justify-between min-w-0">
                            <span className="truncate text-xs font-semibold">{item.label[locale]}</span>
                            {hasChildren && (
                              <ChevronDown
                                className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                            )}
                          </div>
                        )}
                      </Link>
                    </div>

                    {/* Grouped Sub-Menu (Recessed Glass Block) */}
                    {!collapsed && hasChildren && (
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={SPRING_TRANSITION}
                            className="overflow-hidden mt-1 mx-1.5 p-1.5 rounded-xl bg-[#1B1E2F]/80 border border-[#242F49] space-y-0.5"
                          >
                            {(item.id === "brands-master"
                              ? [
                                  ...(item.children ?? []),
                                  ...customBrands.map((b) => ({
                                    id: `brand-${b.slug}`,
                                    href: `/brands/${b.slug}`,
                                    label: { ar: `${b.nameAr} (${b.name})`, fr: b.name },
                                    dotColor: b.dotColor,
                                    logoDataUrl: b.logoDataUrl,
                                    brandIconKey: undefined,
                                  })),
                                ]
                              : item.id === "delivery-carriers"
                              ? [
                                  ...(item.children ?? []).slice(0, 4),
                                  ...customCarriers.map((c) => ({
                                    id: `carrier-${c.slug}`,
                                    href: `/carriers/${c.slug}`,
                                    label: { ar: `${c.nameAr} (${c.name})`, fr: c.name },
                                    dotColor: c.accentColor,
                                    logoDataUrl: undefined,
                                    brandIconKey: undefined,
                                  })),
                                  ...(item.children ?? []).slice(4),
                                ]
                              : item.children!
                            ).map((child) => {
                              const childActive = pathname === child.href;
                              return (
                                <Link
                                  key={child.id}
                                  href={child.href}
                                  onClick={onCloseMobile}
                                  className={`flex items-center h-8 px-2.5 rounded-lg text-xs transition-all ${
                                    childActive
                                      ? "bg-[#EF4444]/20 text-[#EF4444] font-bold border border-[#EF4444]/40"
                                      : "text-slate-300 hover:text-white hover:bg-white/[0.04]"
                                  }`}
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
                                      alt={child.label[locale]}
                                      className="me-2 h-4 w-4 rounded object-cover shrink-0 border border-white/15"
                                    />
                                  ) : child.dotColor ? (
                                    <span
                                      className="me-2 h-2 w-2 rounded-full shrink-0 shadow-sm"
                                      style={{ backgroundColor: child.dotColor }}
                                    />
                                  ) : null}
                                  <span className="truncate">{child.label[locale]}</span>
                                </Link>
                              );
                            })}
                            {item.id === "brands-master" && (
                              <button
                                type="button"
                                onClick={() => setAddBrandOpen(true)}
                                className="flex items-center gap-2 w-full h-8 px-2.5 rounded-lg text-xs font-bold text-[#EF4444] hover:bg-[#EF4444]/15 border border-dashed border-[#EF4444]/40 transition-all cursor-pointer mt-1"
                              >
                                <Plus className="h-3.5 w-3.5 shrink-0" />
                                <span>{locale === "ar" ? "+ إضافة براند (+ Add Brand)" : "+ Add Brand"}</span>
                              </button>
                            )}
                            {item.id === "delivery-carriers" && (
                              <button
                                type="button"
                                onClick={() => setAddCarrierOpen(true)}
                                className="flex items-center gap-2 w-full h-8 px-2.5 rounded-lg text-xs font-bold text-[#FFA586] hover:bg-[#B51A2B]/20 border border-dashed border-[#B51A2B]/50 transition-all cursor-pointer mt-1"
                              >
                                <Plus className="h-3.5 w-3.5 shrink-0" />
                                <span>
                                  {locale === "ar"
                                    ? "+ إضافة شركة توصيل جديدة"
                                    : "+ Ajouter Transporteur"}
                                </span>
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Floating Tooltip in Collapsed Rail Mode */}
        {collapsed && hoveredTooltip && (
          <div
            className="fixed left-[88px] z-50 pointer-events-none transform -translate-y-1/2 whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#1C2029] border border-white/10 text-white text-xs font-medium shadow-2xl"
            style={{ top: hoveredTooltip.top }}
          >
            {hoveredTooltip.text}
          </div>
        )}

        {/* Bottom Profile & Super Admin Badge */}
        <div className="p-2.5 border-t border-white/[0.06] bg-black/20">
          <div className="flex items-center justify-between relative">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-[#EF4444] to-orange-400 flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-md">
                SA
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate flex items-center gap-1">
                    <span>Super Admin Mlahfna</span>
                    <ShieldCheck className="h-3 w-3 text-emerald-400" />
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {user?.role || "SUPER_ADMIN"} • Laâyoune
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions Popover Button */}
            {!collapsed && (
              <button
                type="button"
                onClick={() => setShowQuickActions((p) => !p)}
                className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                title="Actions rapides"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            )}

            {/* Quick Actions Popover Menu */}
            {showQuickActions && (
              <div className="absolute bottom-10 right-0 w-48 rounded-xl bg-[#1C2029] border border-white/10 shadow-2xl p-1.5 space-y-1 z-50 text-xs">
                <Link
                  href="/orders"
                  onClick={() => setShowQuickActions(false)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06] text-slate-200"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>Nouvelle Commande</span>
                </Link>
                <Link
                  href="/cameras"
                  onClick={() => setShowQuickActions(false)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06] text-slate-200"
                >
                  <Layers className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>Caméras CCTV</span>
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setShowQuickActions(false)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06] text-slate-200"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-400" />
                  <span>Paramètres Système</span>
                </Link>
              </div>
            )}
          </div>
        </div>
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
