"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, type Transition } from "framer-motion";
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
  BarChart3,
  AlertTriangle,
  Container,
  Scissors,
  TrendingUp,
  Boxes,
  Barcode,
  Warehouse,
  QrCode,
  Camera,
  Palette,
  Store,
  ScanLine,
  CreditCard,
  Send,
  MapPin,
  Coins,
  BookOpen,
  FileText,
  Wallet,
  FileCheck,
  Target,
  Megaphone,
  Trophy,
  GitBranch,
  Sliders,
  Server,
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
  description?: Record<Locale, string>;
  icon?: LucideIcon;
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
  subtitle?: Record<Locale, string>;
  aliases?: string[];
  allowedRoles?: string[];
  children?: NavLeaf[];
}

/**
 * Snappy Luxury Spring Transition for Flyout Drawer
 */
const FLYOUT_SPRING: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
};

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
    subtitle: {
      ar: "مؤشرات الأداء والرؤية الاستراتيجية",
      fr: "Indicateurs Clés & Vision Stratégique",
      en: "Key Metrics & Strategic Vision",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER", "FOLLOW_UP_AGENT", "ACCOUNTANT", "WAREHOUSE_MANAGER"],
    children: [
      {
        id: "exec-home",
        href: "/dashboard",
        label: { ar: "المؤشرات الرئيسية", fr: "Vue Exécutive", en: "Dashboard" },
        description: { ar: "لوحة المؤشرات وتحليلات P&L", fr: "Tableau de Bord & P&L", en: "KPI Dashboard & P&L" },
        icon: LayoutDashboard,
        dotColor: "#5483B3",
      },
      {
        id: "exec-bi",
        href: "/bi",
        label: { ar: "التقارير والتحليلات", fr: "Rapports BI", en: "BI Reports" },
        description: { ar: "تقارير ذكاء الأعمال المتقدمة", fr: "Rapports BI Avancés", en: "Advanced BI Reports" },
        icon: BarChart3,
      },
      {
        id: "exec-crisis",
        href: "/crisis",
        label: { ar: "إدارة الطوارئ", fr: "Gestion Crise", en: "Crisis Desk" },
        description: { ar: "إدارة الطوارئ ومخاطر السيولة", fr: "Gestion de Crise & Risques", en: "Crisis Desk & Risk Center" },
        icon: AlertTriangle,
      },
    ],
  },
  {
    id: "supply-chain",
    href: "/sourcing/containers",
    aliases: ["/containers", "/supply-chain"],
    icon: Ship,
    shortLabel: { ar: "التوريد", fr: "Import", en: "Sourcing" },
    label: {
      ar: "الاستيراد والحاويات",
      fr: "Import & Conteneurs",
      en: "Sourcing & Containers",
    },
    subtitle: {
      ar: "تتبع الحاويات والاستيراد والجمارك",
      fr: "Suivi Conteneurs & Douanes",
      en: "Container Sourcing & Customs",
    },
    allowedRoles: ["SUPER_ADMIN", "WAREHOUSE_MANAGER", "WAREHOUSE_WMS"],
    children: [
      {
        id: "sc-containers",
        href: "/sourcing/containers",
        label: { ar: "خزانة الحاويات (5 أدراج)", fr: "Conteneurs (5 Tiroirs)", en: "5-Drawer Containers" },
        description: { ar: "تتبع الحاويات والجمارك 5 أدراج", fr: "Suivi 5 Tiroirs & Douanes", en: "5-Drawer Container Sourcing" },
        icon: Container,
        dotColor: "#5483B3",
      },
      {
        id: "sc-supply-chain",
        href: "/supply-chain",
        label: { ar: "سلاسل الإمداد والشحن", fr: "Chaîne d'Approvisionnement", en: "Supply Chain Logistics" },
        description: { ar: "الموردون والشحن البحري والجوي", fr: "Fournisseurs & Fret Maritime/Aérien", en: "Suppliers & Freight Tracking" },
        icon: Ship,
      },
    ],
  },
  {
    id: "usine-factory",
    href: "/usine",
    aliases: ["/usine/tablet", "/usine/roi", "/manufacturing", "/factory-roi"],
    icon: Scissors,
    shortLabel: { ar: "المصنع", fr: "Usine", en: "Usine" },
    label: {
      ar: "المصنع (Usine)",
      fr: "Usine & Production",
      en: "Factory (Usine)",
    },
    subtitle: {
      ar: "أوامر التصنيع و BOM ومسح Lot QR",
      fr: "Ordres de Fab, BOM & Scan QR",
      en: "Ordres de Fab, BOM & Lot QR Scan",
    },
    allowedRoles: ["SUPER_ADMIN", "WAREHOUSE_MANAGER", "WAREHOUSE_WMS"],
    children: [
      {
        id: "usine-hub",
        href: "/usine",
        label: { ar: "المصنع (Usine)", fr: "Usine & Production", en: "Usine Dashboard" },
        description: { ar: "النماذج و BOM ومسح Lot QR", fr: "Modèles, BOM & Scan Lot QR", en: "Models, BOM & Lot QR Scan" },
        icon: Scissors,
        dotColor: "#C1E8FF",
      },
      {
        id: "usine-tablet",
        href: "/usine/tablet",
        label: { ar: "وضع التابلت للمشغلين", fr: "Mode Tablette Atelier", en: "Operator Tablet Mode" },
        description: { ar: "شاشة لمس سريعة للمسح الضوئي", fr: "Interface tactile de scan", en: "Shop-Floor Touch Scanner" },
        icon: QrCode,
      },
      {
        id: "usine-workshop",
        href: "/manufacturing",
        label: { ar: "ورشة النسيج والمصنع", fr: "Atelier & Fabrication", en: "Factory Workshop" },
        description: { ar: "أوامر التشغيل وتصنيع النسيج", fr: "Ordres de Fabrication Textile", en: "Textile Production Orders" },
        icon: Layers,
      },
      {
        id: "usine-roi",
        href: "/usine/roi",
        label: { ar: "عائد المصانع ROI", fr: "ROI Usine", en: "Factory ROI" },
        description: { ar: "دراسة الجدوى ومردودية المصانع", fr: "Rentabilité & Coût Usine", en: "Factory Cost & ROI Yield" },
        icon: TrendingUp,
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
    subtitle: {
      ar: "إدارة الرفوف والباركود FIFO",
      fr: "Gestion des Rayons & Codes FIFO",
      en: "Rack Management & FIFO Barcodes",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "WAREHOUSE_MANAGER", "WAREHOUSE_WMS", "BRAND_MANAGER", "FOLLOW_UP_AGENT"],
    children: [
      {
        id: "products-all",
        href: "/products",
        label: { ar: "الكتالوج والمنتجات", fr: "Catalogue Produits", en: "Catalog & Products" },
        description: { ar: "كتالوج المنتجات والأقمشة 4.5m", fr: "Catalogue Produits 4.5m", en: "Product Catalog & 4.5m Fabrics" },
        icon: Boxes,
        dotColor: "#5483B3",
      },
      {
        id: "products-inventory",
        href: "/inventory",
        label: { ar: "الستوك والجرد EAN-13", fr: "Stock & EAN-13", en: "Stock & EAN-13" },
        description: { ar: "جرد الستوك ورموز EAN-13", fr: "Inventaire Stock & EAN-13", en: "Stock Audit & EAN-13 Codes" },
        icon: Barcode,
      },
      {
        id: "wms-overview",
        href: "/wms",
        label: { ar: "المستودع ورفوف FIFO", fr: "Dépôt & FIFO", en: "Warehouse & FIFO" },
        description: { ar: "إدارة المستودع ورفوف FIFO", fr: "Gestion Entrepôt & FIFO", en: "Warehouse Layout & FIFO" },
        icon: Warehouse,
      },
      {
        id: "products-traceability",
        href: "/traceability",
        label: { ar: "تتبع الباركود و Lot QR", fr: "Traçabilité Lot QR", en: "Lot QR Traceability" },
        description: { ar: "تتبع الدفعات ورموز Lot QR", fr: "Traçabilité Lots & QR Codes", en: "Batch Tracking & QR Code" },
        icon: QrCode,
      },
      {
        id: "wms-cameras",
        href: "/cameras",
        label: { ar: "غرف المراقبة CCTV", fr: "Caméras CCTV", en: "CCTV & Vision AI" },
        description: { ar: "مراقبة المخازن بالذكاء والرؤية", fr: "Vidéosurveillance & IA Vision", en: "CCTV & Computer Vision" },
        icon: Camera,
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
    subtitle: {
      ar: "متاجر الهولدينغ وواجهات البيع",
      fr: "Boutiques Holding & Vitrines",
      en: "Holding Stores & Fronts",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER", "SALES", "CUSTOMER_SUPPORT"],
    children: [
      {
        id: "stores-studio",
        href: "/stores",
        label: { ar: "استوديو المتاجر (7 علامات)", fr: "Studio Boutiques (7)", en: "Storefront Builder (7)" },
        description: { ar: "استوديو بناء وتخصيص المتاجر", fr: "Studio & Constructeur Web", en: "Live Storefront Studio" },
        icon: Palette,
        dotColor: "#5483B3",
      },
      ...CORE_HOLDING_BRANDS.map((b) => ({
        id: `brand-${b.slug}`,
        href: `/brands/${b.slug}`,
        label: { ar: `${b.nameAr} (${b.name})`, fr: b.name, en: b.name },
        description: { ar: `متجر أزياء ${b.nameAr} الحصري`, fr: `Boutique officielle ${b.name}`, en: `Official ${b.name} Storefront` },
        icon: Store,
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
    subtitle: {
      ar: "محطة معالجة الطرود والعملاء",
      fr: "Traitement Colis & CRM Clients",
      en: "Package Processing & Customer CRM",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER", "FOLLOW_UP_AGENT", "WAREHOUSE_MANAGER", "CUSTOMER_SUPPORT"],
    children: [
      {
        id: "colis-heartbeat",
        href: "/colis",
        label: { ar: "Orders (Table & Kanban)", fr: "Orders (Table & Kanban)", en: "Orders (Table & Kanban)" },
        description: { ar: "جدول وكانبان معالجة الطلبيات", fr: "Table & Kanban des Commandes", en: "Orders Table & Kanban" },
        icon: ShoppingBag,
        dotColor: "#5483B3",
      },
      {
        id: "orders-hub",
        href: "/orders",
        label: { ar: "محطة مسح QR ⚡", fr: "Station Scan QR ⚡", en: "Live QR Station ⚡" },
        description: { ar: "مسح باركود الشحن والتغليف السريع", fr: "Scan Express & Emballage", en: "Live Scan-to-Pack Station" },
        icon: ScanLine,
      },
      {
        id: "customers-dir",
        href: "/customers",
        label: { ar: "العملاء CRM 360", fr: "Clients CRM 360", en: "CRM 360 Customers" },
        description: { ar: "ملفات العملاء وتاريخ المشتريات", fr: "Profils Clients & Historique", en: "Customer 360 & CRM History" },
        icon: Users,
      },
      {
        id: "multi-branch-pos",
        href: "/pos",
        label: { ar: "نقاط البيع POS", fr: "Boutiques POS", en: "Retail POS" },
        description: { ar: "كاشير ونقاط البيع السريعة", fr: "Caisse & Vente au Comptoir", en: "Fast Retail POS Cashier" },
        icon: CreditCard,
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
    subtitle: {
      ar: "تتبع الشحنات ومطابقة COD",
      fr: "Suivi Expéditions & Match COD",
      en: "Shipment Tracking & COD Matching",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "FOLLOW_UP_AGENT", "WAREHOUSE_MANAGER", "ACCOUNTANT"],
    children: [
      {
        id: "carriers-hub",
        href: "/carriers",
        label: { ar: "شركات التوصيل (مزامنة 5د)", fr: "Transporteurs (Sync 5m)", en: "Carriers (5m Sync)" },
        description: { ar: "مزامنة لحظية لشركات الشحن", fr: "Synchronisation Transporteurs", en: "Live Carrier Integrations" },
        icon: Truck,
        dotColor: "#5483B3",
      },
      {
        id: "carrier-ozon",
        href: "/carriers/ozon-express",
        label: { ar: "Ozon Express", fr: "Ozon Express", en: "Ozon Express" },
        description: { ar: "شحنات أوزون إكسبريس السريعة", fr: "Colis Ozon Express Maroc", en: "Ozon Express Shipments" },
        icon: Send,
        dotColor: "#5483B3",
      },
      {
        id: "carrier-cathedis",
        href: "/carriers/cathedis",
        label: { ar: "Cathedis", fr: "Cathedis", en: "Cathedis" },
        description: { ar: "شحنات كاثيديس والتوزيع الجهوي", fr: "Expéditions Cathedis Maroc", en: "Cathedis Logistics Portal" },
        icon: MapPin,
        dotColor: "#7DA0CA",
      },
      {
        id: "carrier-aramex",
        href: "/carriers/aramex",
        label: { ar: "Aramex", fr: "Aramex", en: "Aramex" },
        description: { ar: "شحنات أرامكس والتوزيع الدولي", fr: "Expéditions Aramex & Export", en: "Aramex Shipping Desk" },
        icon: Globe,
        dotColor: "#F59E0B",
      },
      {
        id: "logistics-rec",
        href: "/logistics/reconciliation",
        label: { ar: "مطابقة أموال COD (5141)", fr: "Rapprochement COD", en: "COD Reconciliation" },
        description: { ar: "مطابقة أموال الدفع عند الاستلام", fr: "Rapprochement des Fonds COD", en: "Cash-on-Delivery Ledger" },
        icon: Coins,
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
    subtitle: {
      ar: "الدفتر العام والامتثال الضريبي",
      fr: "Grand Livre & Conformité Fiscale",
      en: "General Ledger & Tax Compliance",
    },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
    children: [
      {
        id: "accounting-ledger",
        href: "/accounting",
        label: { ar: "المحاسبة CGNC", fr: "Comptabilité CGNC", en: "CGNC Accounting" },
        description: { ar: "الدفتر الكبير وميزان المراجعة", fr: "Grand Livre & Balance CGNC", en: "General Ledger & Balance" },
        icon: BookOpen,
        dotColor: "#5483B3",
      },
      {
        id: "accounting-invoicing",
        href: "/invoicing",
        label: { ar: "الفواتير ومطابقة الفيرمون PDF", fr: "Factures & Virements PDF", en: "Invoices & Virement PDF" },
        description: { ar: "تتبع الفواتير والتحويلات البنكية", fr: "Facturation & Virements PDF", en: "Invoices & Wire Transfers" },
        icon: FileText,
      },
      {
        id: "vip-wallets",
        href: "/wallets",
        label: { ar: "الخزينة والمحافظ", fr: "Trésorerie & Wallets", en: "Treasury & Wallets" },
        description: { ar: "أرصدة الشركاء والسيولة النقدية", fr: "Soldes Partenaires & Cash", en: "Partner Ballets & Treasury" },
        icon: Wallet,
      },
      {
        id: "legal-contracts",
        href: "/legal",
        label: { ar: "الخزينة القانونية ICE/RC", fr: "Coffre Légal ICE/RC", en: "Legal Vault ICE/RC" },
        description: { ar: "العقود والوثائق القانونية ICE", fr: "Documents Légaux & ICE/RC", en: "Legal Contracts & ICE Vault" },
        icon: FileCheck,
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
    subtitle: {
      ar: "حملات ROAS والتسويق الرقمي",
      fr: "Campagnes ROAS & Marketing Digital",
      en: "ROAS Campaigns & Digital Ads",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER"],
    children: [
      {
        id: "adtech-media",
        href: "/adtech",
        label: { ar: "الإعلانات و ROAS", fr: "Publicités & ROAS", en: "AdTech & ROAS" },
        description: { ar: "متابعة الإنفاق والعائد الإعلاني", fr: "Dépenses Ads & Performance", en: "Ad Spend & ROAS Tracking" },
        icon: Target,
        dotColor: "#5483B3",
      },
      {
        id: "kol-viral",
        href: "/viral-marketing",
        label: { ar: "المؤثرون والتسويق الفيروسي", fr: "Influenceurs KOL", en: "KOL & Viral" },
        description: { ar: "إدارة المؤثرين وشراكات المشاهير", fr: "Campagnes KOL & Créateurs", en: "Influencer Campaigns & KOL" },
        icon: Megaphone,
      },
      {
        id: "loyalty-honor",
        href: "/gamification",
        label: { ar: "الولاء ولوحة الشرف", fr: "Fidélité & Honneur", en: "Loyalty & Leaderboard" },
        description: { ar: "نقاط الولاء ولوحة شرف الفرق", fr: "Programme Fidélité & Rangs", en: "Loyalty Points & Rankings" },
        icon: Trophy,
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
    subtitle: {
      ar: "الأتمتة الذكية وحماية البيانات",
      fr: "Automatisation IA & Coffre Données",
      en: "AI Automation & Data Vault",
    },
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "BRAND_MANAGER", "FOLLOW_UP_AGENT"],
    children: [
      {
        id: "autonomous-ai-agents",
        href: "/ai-agents",
        label: { ar: "وكلاء الذكاء الاصطناعي", fr: "Agents IA Autonomes", en: "AI Agents" },
        description: { ar: "وكلاء الذكاء لخدمة العملاء والتحليل", fr: "Agents IA Support & Vente", en: "AI Support & Sales Agents" },
        icon: Bot,
        dotColor: "#5483B3",
      },
      {
        id: "channel-whatsapp",
        href: "/omnichannel/whatsapp",
        label: { ar: "واتساب (WhatsApp)", fr: "WhatsApp", en: "WhatsApp" },
        description: { ar: "محادثات واتساب ورسائل التأكيد", fr: "Messagerie & Alertes WhatsApp", en: "WhatsApp API & Confirmations" },
        brandIconKey: "WHATSAPP",
        dotColor: "#25D366",
      },
      {
        id: "channel-instagram",
        href: "/omnichannel/instagram",
        label: { ar: "إنستغرام (Instagram)", fr: "Instagram", en: "Instagram" },
        description: { ar: "رسائل إنستغرام والرد التلقائي", fr: "Messages Directs Instagram", en: "Instagram DMs & Auto-Reply" },
        brandIconKey: "INSTAGRAM",
        dotColor: "#E1306C",
      },
      {
        id: "n8n-automation",
        href: "/automation",
        label: { ar: "الأتمتة n8n", fr: "Automatisation n8n", en: "n8n Automation" },
        description: { ar: "سير العمل وتكاملات Webhooks", fr: "Workflows & Webhooks n8n", en: "Automated n8n Workflows" },
        icon: GitBranch,
      },
      {
        id: "sec-vault",
        href: "/security",
        label: { ar: "الأمان و SHA-256 Vault", fr: "Sécurité & Vault", en: "Security & Vault" },
        description: { ar: "سجل التدقيق وتشفير SHA-256", fr: "Journaux d'Audit & Sécurité", en: "Audit Logs & Security Vault" },
        icon: ShieldCheck,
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
    subtitle: {
      ar: "حوكمة الكوادر والصلاحيات RBAC",
      fr: "Gouvernance RH & Rôles RBAC",
      en: "HR Governance & RBAC Roles",
    },
    allowedRoles: ["SUPER_ADMIN", "ACCOUNTANT"],
    children: [
      {
        id: "hr-main",
        href: "/hr",
        label: { ar: "الموظفون والرواتب CNSS", fr: "Employés & Paie CNSS", en: "HR & CNSS Payroll" },
        description: { ar: "سجلات الموظفين والتصريح بالضمان", fr: "Fiches Employés & CNSS", en: "Staff Records & CNSS Payroll" },
        icon: Users,
        dotColor: "#5483B3",
      },
      {
        id: "sys-settings",
        href: "/settings",
        label: { ar: "إعدادات النظام RBAC", fr: "Paramètres RBAC", en: "RBAC & Settings" },
        description: { ar: "إدارة الصلاحيات وضبط النظام", fr: "Rôles, Permissions & Config", en: "System Roles & Permissions" },
        icon: Sliders,
      },
      {
        id: "devops-infra",
        href: "/infrastructure",
        label: { ar: "البنية السحابية", fr: "Infrastructure", en: "Infrastructure" },
        description: { ar: "حالة السيرفرات وقواعد البيانات", fr: "Statut Serveurs & Bases", en: "Cloud Servers & Health" },
        icon: Server,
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

  const isFlyoutForced = React.useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('flyout');
  }, []);

  const [flyoutOpen, setFlyoutOpen] = React.useState<boolean>(false);


  const [pinned, setPinned] = React.useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).has('pinned');
    }
    return false;
  });
  const [showQuickActions, setShowQuickActions] = React.useState<boolean>(false);
  const [addBrandOpen, setAddBrandOpen] = React.useState<boolean>(false);
  const [addCarrierOpen, setAddCarrierOpen] = React.useState<boolean>(false);

  // Custom user-created brands and carriers
  const [customBrands, setCustomBrands] = React.useState<HoldingBrandRecord[]>([]);
  const [customCarriers, setCustomCarriers] = React.useState<CarrierProfile[]>([]);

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
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.has('flyout') || sp.has('preview')) {
        setFlyoutOpen(true);
        const f = sp.get('flyout');
        if (f && f !== 'open' && NAVIGATION_PILLARS.some((p) => p.id === f)) {
          setSelectedPillarId(f);
        }
      }
    }
  }, []);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const f = sp.get('flyout');
      if (f && f !== 'open' && NAVIGATION_PILLARS.some((p) => p.id === f)) {
        setSelectedPillarId(f);
        return;
      }
    }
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
          description: {
            ar: `متجر أزياء ${b.nameAr} الحصري`,
            fr: `Boutique officielle ${b.name}`,
            en: `Official ${b.name} Storefront`,
          },
          dotColor: b.dotColor,
          logoDataUrl: b.logoDataUrl,
          icon: Store,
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
          description: {
            ar: `شحنات ${c.nameAr} ومطابقة COD`,
            fr: `Colis ${c.name} & Match COD`,
            en: `${c.name} Shipments & COD`,
          },
          dotColor: c.accentColor,
          icon: Truck,
        })),
        ...activePillar.children.slice(4),
      ];
    }
    return activePillar.children;
  }, [activePillar, customBrands, customCarriers]);

  const sidebarRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!flyoutOpen || pinned || isFlyoutForced) return;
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
        if (!pinned && !isFlyoutForced) setFlyoutOpen(false);
      }}
      className="relative shrink-0"
    >
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md lg:hidden"
        />
      )}

      {/* Dual-Rail Animated Sidebar: 76px Primary Rail in-flow, 290px Floating/Pinned Flyout */}
      <motion.aside
        initial={false}
        animate={{ width: pinned && !collapsed ? 366 : 76 }}
        transition={FLYOUT_SPRING}
        className={`fixed lg:sticky top-3 bottom-3 z-40 shrink-0 flex m-3 rounded-2xl bg-[#021024]/95 backdrop-blur-2xl border border-[#5483B3]/25 shadow-2xl overflow-hidden text-[#C1E8FF] transition-transform ${
          mobileOpen
            ? "translate-x-0"
            : isRtl
            ? "translate-x-[120%] lg:translate-x-0"
            : "-translate-x-[120%] lg:translate-x-0"
        }`}
        style={{ height: "calc(100vh - 24px)" }}
      >
        {/* RAIL 1: Primary 10-Pillar Icon Rail (76px in bg-brand-surface) */}
        <div className="sidebar-primary-rail w-[76px] shrink-0 flex flex-col items-center py-3 border-e border-brand-muted/20 bg-brand-surface text-brand-ice">
          {/* Brand Logo Emblem (MLAHFNA OS) */}
          <Link
            href="/dashboard"
            className="h-10 w-10 mb-3 rounded-xl bg-brand-canvas border border-brand-muted/40 flex items-center justify-center font-semibold text-brand-primary text-base shadow-lg shadow-brand-canvas/50"
            title="MLAHFNA HOLDING OS"
          >
            M
          </Link>

          {/* 10 Real-World Pillar Icons (24px + 1-word label underneath) */}
          <div className="flex-1 w-full overflow-y-auto px-1.5 space-y-1.5 flex flex-col items-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                    className={`relative flex flex-col w-full py-2 px-1 items-center justify-center rounded-xl transition-all ${
                      isSelected || isRouteActive
                        ? "text-brand-ice bg-brand-primary/20 border-l-2 border-brand-primary font-black shadow-sm"
                        : "text-brand-muted/85 hover:text-brand-ice hover:bg-brand-primary/10"
                    }`}
                    aria-label={pillar.label[locale]}
                  >
                    {(isSelected || isRouteActive) && (
                      <motion.div
                        layoutId="activePillarPill"
                        className="absolute inset-0 rounded-xl bg-brand-primary/20 border-l-2 border-brand-primary pointer-events-none"
                        transition={SPRING_TAB_PILL}
                      />
                    )}
                    <Icon
                      className={`h-5 w-5 relative z-10 transition-transform ${
                        isSelected || isRouteActive ? "text-brand-ice scale-105" : "text-current"
                      }`}
                    />
                    <span
                      className={`text-[9.5px] font-bold mt-1 tracking-tight relative z-10 truncate max-w-[64px] text-center ${
                        isSelected || isRouteActive ? "text-brand-ice font-black" : "text-current"
                      }`}
                    >
                      {pillar.shortLabel[locale]}
                    </span>
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Quick Collapse Button */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="mt-2 h-8 w-8 flex items-center justify-center rounded-lg text-[#7DA0CA] hover:text-[#C1E8FF] hover:bg-[#052659]/35 transition-colors cursor-pointer"
            aria-label="Toggle rail collapse"
          >
            {isRtl ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Pinned Inline Secondary Rail (290px Luxury Panel ONLY when pinned) */}
        {pinned && !collapsed && activePillar && (
          <div className="w-[290px] shrink-0 flex flex-col overflow-hidden bg-brand-surface/95 border-e border-brand-muted/30 text-brand-ice backdrop-blur-2xl">
            {/* Active Pillar Header */}
            <div className="flex items-center justify-between px-3.5 py-3.5 border-b border-brand-muted/20 bg-brand-canvas/40">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-brand-primary/20 border border-brand-primary text-brand-ice flex items-center justify-center shrink-0 shadow-md">
                  {React.createElement(activePillar.icon, { className: "h-5 w-5" })}
                </div>
                <div className="min-w-0">
                  <div className="text-[18px] font-black text-brand-ice tracking-tight truncate leading-tight font-sans">
                    {activePillar.label[locale]}
                  </div>
                  <div className="text-[12.5px] font-semibold text-brand-muted truncate leading-normal mt-0.5">
                    {activePillar.subtitle?.[locale] ?? activePillar.shortLabel[locale]}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPinned(false);
                  setFlyoutOpen(false);
                }}
                className="h-8 w-8 flex items-center justify-center rounded-lg text-[#7DA0CA] hover:text-[#C1E8FF] hover:bg-[#5483B3]/25 transition-colors cursor-pointer shrink-0"
                title={locale === "ar" ? "إلغاء التثبيت" : "Unpin menu"}
              >
                <PinOff className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Search */}
            {onOpenCommandPalette && (
              <div className="px-3.5 pt-3 pb-1.5">
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="w-full h-10 px-3.5 rounded-full bg-[#021024]/65 hover:bg-[#021024]/90 border border-[#5483B3] hover:border-[#C1E8FF] text-[13.5px] font-bold text-[#7DA0CA] hover:text-[#C1E8FF] flex items-center justify-between transition-all cursor-pointer shadow-sm group"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Command className="h-4 w-4 text-[#5483B3] group-hover:text-[#C1E8FF] transition-colors shrink-0" />
                    <span className="truncate">
                      {locale === "ar"
                        ? "بحث سريع في النظام..."
                        : locale === "fr"
                        ? "Recherche rapide..."
                        : "Quick system search..."}
                    </span>
                  </span>
                  <kbd className="px-2 py-0.5 rounded-md bg-[#052659] text-[10.5px] font-mono font-bold text-[#C1E8FF] border border-[#5483B3]/40">
                    ⌘K
                  </kbd>
                </button>
              </div>
            )}

            {/* Sub-Navigation Cards */}
            <div className="flex-1 overflow-y-auto px-3.5 py-2.5 space-y-2">
              {activeChildren.map((child, index) => {
                const childActive =
                  pathname === child.href || pathname.startsWith(`${child.href}/`);
                const SubIcon = child.icon ?? activePillar.icon;

                return (
                  <motion.div
                    key={child.id}
                    initial={{ opacity: 0, x: isRtl ? 10 : -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.18, delay: index * 0.02 }}
                  >
                    <Link
                      href={child.href}
                      onClick={onCloseMobile}
                      className={`group flex items-center p-[12px_14px] gap-[10px] rounded-xl transition-all duration-200 cursor-pointer ${
                        childActive
                          ? "bg-brand-primary/20 border-l-2 border-brand-primary text-brand-ice shadow-lg shadow-brand-canvas/40"
                          : `bg-brand-canvas/40 border border-brand-muted/20 text-brand-ice hover:bg-brand-primary/10 hover:border-brand-primary/40 hover:shadow-md ${
                              isRtl ? "hover:-translate-x-[3px]" : "hover:translate-x-[3px]"
                            }`
                      }`}
                    >
                      <div
                        className={`h-9 w-9 min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          childActive
                            ? "bg-brand-primary text-brand-canvas"
                            : "bg-brand-primary/20 text-brand-ice group-hover:bg-brand-primary/30"
                        }`}
                      >
                        {child.brandIconKey ? (
                          <BrandSocialIcon
                            name={child.brandIconKey}
                            className="h-4.5 w-4.5 shrink-0"
                          />
                        ) : child.logoDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={child.logoDataUrl}
                            alt={child.label[locale]}
                            className="h-5 w-5 rounded object-cover shrink-0"
                          />
                        ) : (
                          <SubIcon className="h-4.5 w-4.5 shrink-0" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 text-start">
                        <div
                          className={`text-[15px] truncate leading-tight ${
                            childActive
                              ? "font-black text-[#021024]"
                              : "font-extrabold text-[#C1E8FF] group-hover:text-white"
                          }`}
                        >
                          {child.label[locale]}
                        </div>
                        <div
                          className={`text-[12px] truncate leading-normal mt-0.5 ${
                            childActive
                              ? "font-bold text-[#052659]"
                              : "font-semibold text-[#7DA0CA] group-hover:text-[#C1E8FF]/85"
                          }`}
                        >
                          {child.description?.[locale] ?? (
                            locale === "ar"
                              ? "إدارة العمليات والبيانات"
                              : locale === "fr"
                              ? "Gestion & Opérations"
                              : "Operations & Data"
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </motion.aside>

      {/* RAIL 2: Elevated Floating Sub-Menu Flyout Overlay (290px, Elevation 4, Auto-Closes) */}
      <AnimatePresence>
        {!pinned && flyoutOpen && activePillar && (
          <motion.div
            key="floating-flyout-rail"
            initial={{ opacity: 0, x: isRtl ? 16 : -16, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: isRtl ? 16 : -16, scale: 0.98 }}
            transition={FLYOUT_SPRING}
            style={{
              top: "12px",
              bottom: "12px",
              ...(isRtl ? { right: "96px" } : { left: "96px" }),
              backdropFilter: "blur(24px)",
            }}
            className="fixed z-50 w-[290px] flex flex-col rounded-2xl bg-brand-surface border border-brand-muted/30 shadow-[0_20px_50px_rgba(2,16,36,0.85)] overflow-hidden text-brand-ice"
          >
            {/* Active Pillar Header (Top of Flyout) */}
            <div className="flex items-center justify-between px-3.5 py-3.5 border-b border-brand-muted/20 bg-brand-canvas/40">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-brand-primary/20 border border-brand-primary text-brand-ice flex items-center justify-center shrink-0 shadow-md">
                  {React.createElement(activePillar.icon, { className: "h-5 w-5" })}
                </div>
                <div className="min-w-0">
                  <div className="text-[18px] font-black text-brand-ice tracking-tight truncate leading-tight font-sans">
                    {activePillar.label[locale]}
                  </div>
                  <div className="text-[12.5px] font-semibold text-brand-muted truncate leading-normal mt-0.5">
                    {activePillar.subtitle?.[locale] ?? activePillar.shortLabel[locale]}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setPinned(true);
                    setFlyoutOpen(false);
                  }}
                  className="h-8 w-8 flex items-center justify-center rounded-lg text-[#7DA0CA] hover:text-[#C1E8FF] hover:bg-[#5483B3]/25 transition-colors cursor-pointer"
                  title={locale === "ar" ? "تثبيت القائمة" : "Pin menu"}
                >
                  <Pin className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFlyoutOpen(false)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg text-[#7DA0CA] hover:text-[#C1E8FF] hover:bg-[#5483B3]/25 transition-colors cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Sleek Quick Search Bar (⌘K) */}
            {onOpenCommandPalette && (
              <div className="px-3.5 pt-3 pb-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFlyoutOpen(false);
                    onOpenCommandPalette();
                  }}
                  className="w-full h-10 px-3.5 rounded-full bg-[#021024]/65 hover:bg-[#021024]/90 border border-[#5483B3] hover:border-[#C1E8FF] text-[13.5px] font-bold text-[#7DA0CA] hover:text-[#C1E8FF] flex items-center justify-between transition-all cursor-pointer shadow-sm group"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Command className="h-4 w-4 text-[#5483B3] group-hover:text-[#C1E8FF] transition-colors shrink-0" />
                    <span className="truncate">
                      {locale === "ar"
                        ? "بحث سريع في النظام..."
                        : locale === "fr"
                        ? "Recherche rapide..."
                        : "Quick system search..."}
                    </span>
                  </span>
                  <kbd className="px-2 py-0.5 rounded-md bg-[#052659] text-[10.5px] font-mono font-bold text-[#C1E8FF] border border-[#5483B3]/40">
                    ⌘K
                  </kbd>
                </button>
              </div>
            )}

            {/* Active Pillar Sub-Navigation Cards (Auto-closes on click) */}
            <div className="flex-1 overflow-y-auto px-3.5 py-2.5 space-y-2 [scrollbar-width:thin] [scrollbar-color:#5483B3_transparent]">
              {activeChildren.map((child, index) => {
                const childActive =
                  pathname === child.href ||
                  pathname.startsWith(`${child.href}/`);
                const SubIcon = child.icon ?? activePillar.icon;

                return (
                  <motion.div
                    key={child.id}
                    initial={{ opacity: 0, x: isRtl ? 10 : -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.18, delay: index * 0.02 }}
                  >
                    <Link
                      href={child.href}
                      onClick={() => {
                        setFlyoutOpen(false);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`group flex items-center p-[12px_14px] gap-[10px] rounded-xl transition-all duration-200 cursor-pointer ${
                        childActive
                          ? "bg-brand-primary/20 border-l-2 border-brand-primary text-brand-ice shadow-lg shadow-brand-canvas/40"
                          : `bg-brand-canvas/40 border border-brand-muted/20 text-brand-ice hover:bg-brand-primary/10 hover:border-brand-primary/40 hover:shadow-md ${
                              isRtl ? "hover:-translate-x-[3px]" : "hover:translate-x-[3px]"
                            }`
                      }`}
                    >
                      {/* Left/Right Icon Box (36px x 36px) */}
                      <div
                        className={`h-9 w-9 min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          childActive
                            ? "bg-brand-primary text-brand-canvas"
                            : "bg-brand-primary/20 text-brand-ice group-hover:bg-brand-primary/30"
                        }`}
                      >
                        {child.brandIconKey ? (
                          <BrandSocialIcon
                            name={child.brandIconKey}
                            className="h-4.5 w-4.5 shrink-0"
                          />
                        ) : child.logoDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={child.logoDataUrl}
                            alt={child.label[locale]}
                            className="h-5 w-5 rounded object-cover shrink-0"
                          />
                        ) : (
                          <SubIcon className="h-4.5 w-4.5 shrink-0" />
                        )}
                      </div>

                      {/* Primary Title + Micro-Description */}
                      <div className="min-w-0 flex-1 text-start">
                        <div
                          className={`text-[15px] truncate leading-tight ${
                            childActive
                              ? "font-black text-[#021024]"
                              : "font-extrabold text-[#C1E8FF] group-hover:text-white"
                          }`}
                        >
                          {child.label[locale]}
                        </div>
                        <div
                          className={`text-[12px] truncate leading-normal mt-0.5 ${
                            childActive
                              ? "font-bold text-[#052659]"
                              : "font-semibold text-[#7DA0CA] group-hover:text-[#C1E8FF]/85"
                          }`}
                        >
                          {child.description?.[locale] ?? (
                            locale === "ar"
                              ? "إدارة العمليات والبيانات"
                              : locale === "fr"
                              ? "Gestion & Opérations"
                              : "Operations & Data"
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}

              {activePillar.id === "brand-storefronts-studio" && (
                <button
                  type="button"
                  onClick={() => {
                    setFlyoutOpen(false);
                    setAddBrandOpen(true);
                  }}
                  className="flex items-center gap-2.5 w-full p-[12px_14px] rounded-xl text-xs font-bold text-[#C1E8FF] hover:bg-[#5483B3]/25 border border-dashed border-[#5483B3]/40 transition-all cursor-pointer mt-2"
                >
                  <Plus className="h-4 w-4 shrink-0 text-[#5483B3]" />
                  <span>
                    {locale === "ar"
                      ? "+ إضافة علامة تجارية جديدة"
                      : locale === "fr"
                      ? "+ Ajouter Nouvelle Marque"
                      : "+ Add New Brand"}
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
                  className="flex items-center gap-2.5 w-full p-[12px_14px] rounded-xl text-xs font-bold text-[#C1E8FF] hover:bg-[#5483B3]/25 border border-dashed border-[#5483B3]/40 transition-all cursor-pointer mt-2"
                >
                  <Plus className="h-4 w-4 shrink-0 text-[#5483B3]" />
                  <span>
                    {locale === "ar"
                      ? "+ إضافة شركة توصيل جديدة"
                      : locale === "fr"
                      ? "+ Ajouter Nouveau Transporteur"
                      : "+ Add New Carrier"}
                  </span>
                </button>
              )}
            </div>

            {/* Bottom Admin Identity Footer */}
            <div className="p-3 border-t border-[#5483B3]/25 bg-[#021024]/60">
              <div className="flex items-center justify-between relative">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[#052659] to-[#5483B3] border border-[#C1E8FF]/30 flex items-center justify-center font-black text-xs text-[#C1E8FF] shrink-0 shadow-sm">
                    SA
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-[#C1E8FF] truncate flex items-center gap-1.5">
                      <span>Mlahfna Admin</span>
                      <ShieldCheck className="h-3.5 w-3.5 text-[#5483B3]" />
                    </div>
                    <div className="text-[11px] font-medium text-[#7DA0CA] truncate">
                      {user?.role || "SUPER_ADMIN"} • Laâyoune
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickActions((p) => !p)}
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-[#7DA0CA] hover:text-[#C1E8FF] hover:bg-[#5483B3]/25 transition-colors cursor-pointer"
                  title="Quick Actions"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>

                {showQuickActions && (
                  <div className="absolute bottom-11 end-0 w-48 rounded-xl bg-[#052659] border border-[#5483B3]/40 shadow-2xl p-1.5 space-y-1 z-50 text-xs">
                    <Link
                      href="/colis"
                      onClick={() => {
                        setShowQuickActions(false);
                        setFlyoutOpen(false);
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#5483B3]/25 text-[#C1E8FF] font-bold"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-[#5483B3]" />
                      <span>COLIS & Orders</span>
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => {
                        setShowQuickActions(false);
                        setFlyoutOpen(false);
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#5483B3]/25 text-[#C1E8FF] font-bold"
                    >
                      <Settings className="h-3.5 w-3.5 text-[#7DA0CA]" />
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
