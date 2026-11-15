import type { PermissionCode } from "@/lib/rbac";

export interface NavItem {
  id: string;
  href: string;
  labelAr: string;
  labelFr: string;
  badge?: string;
  section: "core" | "operations" | "finance" | "governance";
  requiredPermission?: PermissionCode;
}

export const ERP_NAVIGATION: readonly NavItem[] = [
  {
    id: "dashboard",
    href: "/",
    labelAr: "لوحة القيادة",
    labelFr: "Tableau de bord",
    section: "core",
  },
  {
    id: "singularity",
    href: "/singularity",
    labelAr: "التفرد الذكي (11 ركائز و 3000 ميزة)",
    labelFr: "OMEGA-SINGULARITY (11 Pillars & Co-CEO)",
    badge: "3000 AI",
    section: "core",
  },
  {
    id: "products",
    href: "/products",
    labelAr: "المنتجات والكتالوج",
    labelFr: "Produits & Catalogue",
    badge: "CRUD",
    section: "operations",
    requiredPermission: "companies:read",
  },
  {
    id: "inventory",
    href: "/inventory",
    labelAr: "المخزون والمستودعات",
    labelFr: "Stock & Entrepôts",
    section: "operations",
    requiredPermission: "companies:read",
  },
  {
    id: "traceability",
    href: "/traceability",
    labelAr: "التتبع الكمي وسلسلة التوريد",
    labelFr: "Traceabilité Quantum & IoT",
    badge: "300 AI",
    section: "operations",
    requiredPermission: "companies:read",
  },
  {
    id: "labels",
    href: "/settings/labels",
    labelAr: "محرك الملصقات والطباعة (QR/ZPL)",
    labelFr: "Étiquettes QR/Barcode & ZPL",
    badge: "PDF/ZPL",
    section: "operations",
    requiredPermission: "companies:read",
  },
  {
    id: "pos",
    href: "/pos",
    labelAr: "نقطة البيع (POS)",
    labelFr: "Caisse & POS",
    section: "operations",
    requiredPermission: "accounting:write",
  },
  {
    id: "accounting",
    href: "/accounting",
    labelAr: "المحاسبة العامة (CGNC)",
    labelFr: "Comptabilité CGNC",
    badge: "CGNC",
    section: "finance",
    requiredPermission: "accounting:read",
  },
  {
    id: "invoicing",
    href: "/invoicing",
    labelAr: "الفوترة والضرائب (TVA)",
    labelFr: "Facturation & TVA",
    section: "finance",
    requiredPermission: "accounting:read",
  },
  {
    id: "audit",
    href: "/audit",
    labelAr: "سجل المراجعة والأمان",
    labelFr: "Journal d'Audit & Sécurité",
    section: "governance",
    requiredPermission: "audit:read",
  },
  {
    id: "anomalies",
    href: "/audit/anomalies",
    labelAr: "مكافحة الاحتيال والذكاء الخارق",
    labelFr: "Wicked Logic & Red Team AI",
    badge: "WICKED",
    section: "governance",
    requiredPermission: "audit:read",
  },
] as const;

export const SECTION_LABELS: Record<
  NavItem["section"],
  { ar: string; fr: string }
> = {
  core: { ar: "الرئيسية", fr: "Principal" },
  operations: { ar: "العمليات التجارية", fr: "Opérations" },
  finance: { ar: "المالية والمحاسبة المغربية", fr: "Finance & Fiscalité" },
  governance: { ar: "الحوكمة والأمان", fr: "Gouvernance & Sécurité" },
};
