export type AppLocale = "ar" | "fr" | "en";
export type AppTheme = "dark" | "light";

export function isRtlLocale(locale: AppLocale): boolean {
  return locale === "ar";
}

export function getNextLocale(locale: AppLocale): AppLocale {
  if (locale === "ar") return "fr";
  if (locale === "fr") return "en";
  return "ar";
}

export const LOCALE_BADGES: Record<AppLocale, string> = {
  ar: "عربي",
  fr: "FR",
  en: "EN",
};

export interface TrilingualText {
  ar: string;
  fr: string;
  en: string;
}

export const TRILINGUAL_DICTIONARY = {
  // Global Shell & Header
  "app.name": {
    ar: "ملحفنا القابضة OS",
    fr: "MLAHFNA HOLDING OS",
    en: "MLAHFNA HOLDING OS",
  },
  "header.syncActive": {
    ar: "مزامنة 5د • نشطة 24/7",
    fr: "Sync 5m • Active 24/7",
    en: "5m Sync • Active 24/7",
  },
  "header.searchPlaceholder": {
    ar: "بحث سريع: MLH-2026-XXXX، الهاتف، الحاوية، SKU...",
    fr: "Recherche : MLH-2026-XXXX, Tél, Conteneur, SKU...",
    en: "Quick search: MLH-2026-XXXX, Phone, Container, SKU...",
  },
  "header.newOrder": {
    ar: "طلبية جديدة",
    fr: "Nouvelle Commande",
    en: "New Order",
  },
  "header.notificationsTitle": {
    ar: "نبض التنبيهات الحية",
    fr: "Alertes en Direct",
    en: "Live Alerts Pulse",
  },
  "header.close": {
    ar: "إغلاق",
    fr: "Fermer",
    en: "Close",
  },
  "header.login": {
    ar: "تسجيل الدخول",
    fr: "Connexion",
    en: "Sign In",
  },
  "header.themeDark": {
    ar: "الوضع الداكن",
    fr: "Mode Sombre",
    en: "Dark Mode",
  },
  "header.themeLight": {
    ar: "الوضع الفاتح",
    fr: "Mode Clair",
    en: "Light Mode",
  },

  // 10 Real-World Sidebar Pillars
  "nav.pillar.dashboard": {
    ar: "لوحة القيادة",
    fr: "Tableau de Bord",
    en: "Executive Dashboard",
  },
  "nav.pillar.sourcing": {
    ar: "الاستيراد والحاويات",
    fr: "Import & Conteneurs",
    en: "Sourcing & Containers",
  },
  "nav.pillar.inventory": {
    ar: "المخزون والباركود",
    fr: "Stocks & Codes-Barres",
    en: "Inventory & Barcodes",
  },
  "nav.pillar.stores": {
    ar: "المتاجر الإلكترونية",
    fr: "Boutiques & Builder",
    en: "Brand Storefronts",
  },
  "nav.pillar.orders": {
    ar: "الطلبيات و COLIS",
    fr: "Commandes & COLIS",
    en: "Orders & Scan-to-Pack",
  },
  "nav.pillar.carriers": {
    ar: "التوصيل و COD",
    fr: "Livraison & COD",
    en: "COD Logistics & Carriers",
  },
  "nav.pillar.crm": {
    ar: "العملاء والذكاء الاصطناعي",
    fr: "CRM & Agents IA",
    en: "CRM & Omnichannel AI",
  },
  "nav.pillar.finance": {
    ar: "المالية والفيرمون",
    fr: "Finance & Virements",
    en: "Treasury & Bank Virement",
  },
  "nav.pillar.hr": {
    ar: "الموارد البشرية",
    fr: "RH & Précision",
    en: "HR & Operator Accuracy",
  },
  "nav.pillar.governance": {
    ar: "الحوكمة والأمان",
    fr: "Gouvernance & RBAC",
    en: "Governance, RBAC & Vault",
  },

  // Executive Dashboard
  "dashboard.badge": {
    ar: "ملحفنا القابضة • القيادة التنفيذية",
    fr: "MLAHFNA HOLDING • COMMANDEMENT",
    en: "MLAHFNA HOLDING • EXECUTIVE COMMAND",
  },
  "dashboard.subtitle": {
    ar: "نظام ERP الموحد لـ 7 علامات تجارية • المخزون المعزول، التوصيل COD، ومطابقة البنك",
    fr: "ERP Unifié 7 Marques • Stocks Isolés, COD & Rapprochement Bancaire",
    en: "Unified 7-Brand ERP • Isolated Stocks, COD Logistics & Bank Reconciliation",
  },
  "dashboard.kpi.companies": {
    ar: "الشركات النشطة",
    fr: "Sociétés Actives",
    en: "Active Companies",
  },
  "dashboard.kpi.accounts": {
    ar: "حسابات CGNC",
    fr: "Comptes CGNC",
    en: "CGNC Accounts",
  },
  "dashboard.kpi.users": {
    ar: "المستخدمون النشطون",
    fr: "Utilisateurs Actifs",
    en: "Active Users",
  },
  "dashboard.kpi.audits": {
    ar: "سجلات التدقيق",
    fr: "Journaux d'Audit",
    en: "Audit Logs",
  },
} as const satisfies Record<string, TrilingualText>;

export type DictionaryKey = keyof typeof TRILINGUAL_DICTIONARY;

export function translateKey(locale: AppLocale, key: DictionaryKey): string {
  return TRILINGUAL_DICTIONARY[key][locale];
}
