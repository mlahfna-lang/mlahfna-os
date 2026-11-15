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
    id: "security",
    href: "/security",
    labelAr: "الهيكلة المتعددة والأمن الصفري",
    labelFr: "Multi-Tenant & Zero-Trust",
    badge: "Pillar 1",
    section: "core",
    requiredPermission: "companies:read",
  },
  {
    id: "products",
    href: "/products",
    labelAr: "المنتجات والتسعير الديناميكي",
    labelFr: "Produits & Prix Dynamiques",
    badge: "Pillar 7",
    section: "operations",
    requiredPermission: "companies:read",
  },
  {
    id: "inventory",
    href: "/inventory",
    labelAr: "المخزون والتحويلات المزدوجة",
    labelFr: "Stock & Transferts Dual-Auth",
    badge: "Pillar 3",
    section: "operations",
    requiredPermission: "companies:read",
  },
  {
    id: "traceability",
    href: "/traceability",
    labelAr: "التتبع الكمي وسلسلة التوريد",
    labelFr: "Traceabilité Quantum & IoT",
    badge: "Pillar 2",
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
    labelAr: "نقطة البيع وأجهزة الكاشير (CMI)",
    labelFr: "Caisse POS, CMI & ESC/POS",
    badge: "Pillar 4",
    section: "operations",
    requiredPermission: "accounting:write",
  },
  {
    id: "omnichannel",
    href: "/omnichannel",
    labelAr: "التجارة الموحدة وبوت واتساب",
    labelFr: "Omnicanal & WhatsApp Store",
    badge: "Pillar 6",
    section: "operations",
    requiredPermission: "companies:read",
  },
  {
    id: "logistics",
    href: "/logistics",
    labelAr: "اللوجستيك، السفن وسلسلة التبريد",
    labelFr: "IoT, MarineTraffic & Traccar",
    badge: "Pillar 8",
    section: "operations",
    requiredPermission: "companies:read",
  },
  {
    id: "accounting",
    href: "/accounting",
    labelAr: "المحاسبة العامة المغربية (CGNC)",
    labelFr: "Comptabilité CGNC (Classes 1-8)",
    badge: "Pillar 5",
    section: "finance",
    requiredPermission: "accounting:read",
  },
  {
    id: "invoicing",
    href: "/invoicing",
    labelAr: "الفوترة والضرائب (DGI SIMPL-TVA)",
    labelFr: "Facturation & DGI SIMPL XML",
    badge: "TVA",
    section: "finance",
    requiredPermission: "accounting:read",
  },
  {
    id: "hr",
    href: "/hr",
    labelAr: "الموارد البشرية والرواتب (CNSS/IR)",
    labelFr: "RH, Paie Maroc, CNSS & IR",
    badge: "Pillar 9",
    section: "finance",
    requiredPermission: "accounting:read",
  },
  {
    id: "audit",
    href: "/audit",
    labelAr: "بلوكشين التدقيق ومفاتيح API",
    labelFr: "Audit Blockchain & Clés API",
    badge: "Pillar 10",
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
  core: { ar: "الرئيسية والتفرد", fr: "Principal & Singularité" },
  operations: { ar: "العمليات وسلسلة الإمداد", fr: "Opérations & Supply Chain" },
  finance: { ar: "المالية، الضرائب والموارد البشرية", fr: "Finance, DGI & RH" },
  governance: { ar: "الحوكمة والأمن السيبراني", fr: "Gouvernance & Red Team" },
};
