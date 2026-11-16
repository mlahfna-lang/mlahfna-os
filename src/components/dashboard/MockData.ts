/**
 * Mlahfna Holding OS — Command Center Mock Data
 * Sci-Fi Glassmorphism Executive Intelligence Layer
 */

export interface SparklinePoint {
  period: string;
  value: number;
}

export interface KpiDrilldownMetric {
  label: string;
  labelAr: string;
  value: string;
  change: string;
}

export interface KpiStat {
  id: string;
  title: string;
  titleAr: string;
  category: "FINANCE" | "OPERATIONS" | "LOGISTICS" | "COMMERCE";
  value: string;
  numericValue: number;
  formattedRaw: string;
  currency: string;
  changePercent: number;
  isPositive: boolean;
  timeframe: string;
  goalPercent: number; // 0 to 100 for circular progress
  sparkline: SparklinePoint[];
  accentColor: "red" | "peach" | "emerald" | "cyan";
  isMonetary: boolean;
  description: string;
  drilldown: {
    summary: string;
    subMetrics: KpiDrilldownMetric[];
    breakdownChart: { name: string; amount: number }[];
  };
}

export interface MoroccanCityData {
  id: string;
  name: string;
  nameAr: string;
  coordinates: [number, number]; // [longitude, latitude] for map projection
  salesMad: number;
  ordersCount: number;
  returnRatePct: number;
  avgDeliveryHours: number;
  hubType: "CENTRAL_HUB" | "REGIONAL_HUB" | "LOGISTICS_PORT" | "BRANCH_STORE";
  status: "OPTIMAL" | "CONGESTED" | "SURGE";
}

export interface MaritimeRoutePoint {
  label: string;
  labelAr: string;
  coordinates: [number, number]; // [lng, lat]
  stage: string;
  eta: string;
  vessel: string;
  containersCount: number;
  cargoValueMad: number;
}

export interface MonthlyFinancialPoint {
  month: string;
  monthAr: string;
  grossRevenue: number;
  netProfit: number;
  adSpend: number;
  logisticsCost: number;
  cogsCost: number;
}

export interface CashflowWaterfallItem {
  stage: string;
  stageAr: string;
  amountMad: number;
  type: "INCOME" | "EXPENSE" | "SUBTOTAL" | "FINAL";
  description: string;
}

export interface CarrierSlaStat {
  carrier: string;
  deliveriesCount: number;
  successRatePct: number;
  avgCodRemittanceDays: number;
  slaGrade: "A+" | "A" | "B" | "C";
}

export interface AgingReceivableSlice {
  bucket: string;
  bucketAr: string;
  amountMad: number;
  percentage: number;
  color: string;
  count: number;
}

export interface AnomalyRadarMetric {
  dimension: string;
  dimensionAr: string;
  currentScore: number; // 0 to 100 (high = risk)
  baselineScore: number;
  threshold: number;
}

export interface CopilotMessage {
  id: string;
  sender: "USER" | "AI";
  timestamp: string;
  text: string;
  textAr?: string;
  metadata?: {
    actionSuggested?: string;
    anomalyId?: string;
    financialImpactMad?: number;
  };
}

export interface AiAlert {
  id: string;
  severity: "CRITICAL" | "WARNING" | "INFO";
  category: "INVENTORY" | "FINANCE" | "LOGISTICS" | "SECURITY";
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  occurredAt: string;
  status: "OPEN" | "ACKNOWLEDGED";
  impactMad?: number;
  actionLabel?: string;
  actionLabelAr?: string;
}

// ============================================================================
// 1. 10 COMMAND CENTER KPI METRICS
// ============================================================================

export const DASHBOARD_KPIS: KpiStat[] = [
  {
    id: "gross-revenue",
    title: "Chiffre d'Affaires Brut",
    titleAr: "إجمالي رقم المعاملات",
    category: "FINANCE",
    value: "18,450,200",
    numericValue: 18450200,
    formattedRaw: "18,450,200 MAD",
    currency: "MAD",
    changePercent: 14.8,
    isPositive: true,
    timeframe: "vs M-1 (Octobre)",
    goalPercent: 92.2, // Target: 20M MAD
    accentColor: "peach",
    isMonetary: true,
    description: "Ventes consolidées Groupe (B2B Gros + E-commerce + POS)",
    sparkline: [
      { period: "Juin", value: 14200000 },
      { period: "Juil", value: 15100000 },
      { period: "Août", value: 16800000 },
      { period: "Sept", value: 16100000 },
      { period: "Oct", value: 17200000 },
      { period: "Nov", value: 18450200 },
    ],
    drilldown: {
      summary: "Surperformance de 14.8% tirée par les commandes de gros textile à Casablanca et le rush de fin d'année.",
      subMetrics: [
        { label: "B2B Wholesale Textile", labelAr: "تجارة الجملة للنسيج", value: "11,820,000 MAD", change: "+16.2%" },
        { label: "E-Commerce Omnicanal", labelAr: "التجارة الإلكترونية", value: "4,930,200 MAD", change: "+12.4%" },
        { label: "Réseau Boutiques POS", labelAr: "نقاط البيع المباشرة", value: "1,700,000 MAD", change: "+8.9%" },
      ],
      breakdownChart: [
        { name: "Casablanca", amount: 9200000 },
        { name: "Tanger-Med", amount: 4100000 },
        { name: "Marrakech", amount: 2800000 },
        { name: "Laâyoune", amount: 1500000 },
        { name: "Agadir", amount: 850200 },
      ],
    },
  },
  {
    id: "net-profit",
    title: "Bénéfice Net d'Exploitation",
    titleAr: "صافي أرباح التشغيل",
    category: "FINANCE",
    value: "4,820,500",
    numericValue: 4820500,
    formattedRaw: "4,820,500 MAD",
    currency: "MAD",
    changePercent: 8.7,
    isPositive: true,
    timeframe: "Marge Nette 26.1%",
    goalPercent: 88.5,
    accentColor: "peach",
    isMonetary: true,
    description: "Résultat net après déduction COGS, Logistique et Marketing",
    sparkline: [
      { period: "Juin", value: 3400000 },
      { period: "Juil", value: 3650000 },
      { period: "Août", value: 4100000 },
      { period: "Sept", value: 3950000 },
      { period: "Oct", value: 4430000 },
      { period: "Nov", value: 4820500 },
    ],
    drilldown: {
      summary: "Marge brute stabilisée à 41.5% grâce à l'optimisation des conteneurs maritimes Ningbo - Tanger.",
      subMetrics: [
        { label: "Marge Brute Consolidée", labelAr: "الهامش الإجمالي", value: "7,656,800 MAD", change: "+9.1%" },
        { label: "EBITDA Opérationnel", labelAr: "الأرباح قبل الفوائد والضرائب", value: "5,310,000 MAD", change: "+10.3%" },
        { label: "Taux IS Provisionné (31%)", labelAr: "الضريبة على الشركات", value: "1,494,355 MAD", change: "CGNC 6701" },
      ],
      breakdownChart: [
        { name: "Semaine 1", amount: 1100000 },
        { name: "Semaine 2", amount: 1250000 },
        { name: "Semaine 3", amount: 1180000 },
        { name: "Semaine 4", amount: 1290500 },
      ],
    },
  },
  {
    id: "operating-expenses",
    title: "Charges d'Exploitation (OPEX)",
    titleAr: "تكاليف التشغيل الإجمالية",
    category: "FINANCE",
    value: "13,629,700",
    numericValue: 13629700,
    formattedRaw: "13,629,700 MAD",
    currency: "MAD",
    changePercent: -2.3, // reduction in expenses is positive
    isPositive: true,
    timeframe: "Budget maîtrisé à 94%",
    goalPercent: 78.4,
    accentColor: "red",
    isMonetary: true,
    description: "Total des charges Classe 6 (Achats, Logistique, Salaires, Pub)",
    sparkline: [
      { period: "Juin", value: 10800000 },
      { period: "Juil", value: 11450000 },
      { period: "Août", value: 12700000 },
      { period: "Sept", value: 12150000 },
      { period: "Oct", value: 12770000 },
      { period: "Nov", value: 13629700 },
    ],
    drilldown: {
      summary: "Contrôle strict des dépenses portuaires et mutualisation du fret routier national Tanger-Casablanca.",
      subMetrics: [
        { label: "Achats Marchandises (6111)", labelAr: "مشتريات البضائع", value: "8,940,000 MAD", change: "-1.8%" },
        { label: "Fret & Livraisons (6142)", labelAr: "مصاريف النقل والشحن", value: "2,150,000 MAD", change: "-4.2%" },
        { label: "Masse Salariale & CNSS (6171)", labelAr: "الأجور والضمان الاجتماعي", value: "1,620,000 MAD", change: "+0.5%" },
      ],
      breakdownChart: [
        { name: "Achats Matières", amount: 8940000 },
        { name: "Transport & Transit", amount: 2150000 },
        { name: "Masse Salariale", amount: 1620000 },
        { name: "Marketing & Ads", amount: 919700 },
      ],
    },
  },
  {
    id: "return-rate",
    title: "Taux de Retour & Avoirs",
    titleAr: "نسبة المرتجعات والإلغاء",
    category: "COMMERCE",
    value: "4.8",
    numericValue: 4.8,
    formattedRaw: "4.8 %",
    currency: "%",
    changePercent: -1.2,
    isPositive: true,
    timeframe: "Objectif: < 5.0%",
    goalPercent: 96.0,
    accentColor: "emerald",
    isMonetary: false,
    description: "Retours colis après confirmation WhatsApp & scoring IA",
    sparkline: [
      { period: "Juin", value: 7.2 },
      { period: "Juil", value: 6.8 },
      { period: "Août", value: 6.1 },
      { period: "Sept", value: 5.9 },
      { period: "Oct", value: 5.4 },
      { period: "Nov", value: 4.8 },
    ],
    drilldown: {
      summary: "Baisse historique sous la barre des 5% grâce à la validation automatisée des coordonnées sur WhatsApp Business API.",
      subMetrics: [
        { label: "Colis Refusés à la Livraison", labelAr: "الطرود المرفوضة عند التسليم", value: "2.9%", change: "-0.8%" },
        { label: "Défauts Qualité Tissage", labelAr: "عيوب الجودة الصناعية", value: "0.4%", change: "-0.2%" },
        { label: "Annulations Avant Expédition", labelAr: "إلغاءات قبل الإرسال", value: "1.5%", change: "-0.2%" },
      ],
      breakdownChart: [
        { name: "Axe Casa-Rabat", amount: 3.1 },
        { name: "Nord (Tanger/Tétouan)", amount: 3.8 },
        { name: "Fès / Meknès", amount: 4.9 },
        { name: "Sud (Agadir/Laâyoune)", amount: 6.2 },
      ],
    },
  },
  {
    id: "active-containers",
    title: "Conteneurs en Transit Maritime",
    titleAr: "حاويات الشحن البحري النشطة",
    category: "LOGISTICS",
    value: "14",
    numericValue: 14,
    formattedRaw: "14 Unités (40ft)",
    currency: "Conteneurs",
    changePercent: 27.2,
    isPositive: true,
    timeframe: "Guangzhou ➔ Tanger-Med",
    goalPercent: 93.3,
    accentColor: "cyan",
    isMonetary: false,
    description: "Valeur sous scellés: 24.8M MAD avec suivi IoT GPS & température",
    sparkline: [
      { period: "Juin", value: 8 },
      { period: "Juil", value: 10 },
      { period: "Août", value: 12 },
      { period: "Sept", value: 11 },
      { period: "Oct", value: 11 },
      { period: "Nov", value: 14 },
    ],
    drilldown: {
      summary: "Flotte maritime sous contrat d'investissement participatif (Smart Contracts Murabaha).",
      subMetrics: [
        { label: "En Mer Rouge / Bab-el-Mandeb", labelAr: "في البحر الأحمر", value: "6 Conteneurs", change: "En transit" },
        { label: "Approche Détroit Gibraltar", labelAr: "مضيق جبل طارق", value: "5 Conteneurs", change: "ETA 48h" },
        { label: "En Dédouanement Tanger-Med", labelAr: "بميناء طنجة المتوسط", value: "3 Conteneurs", change: "BAD Émis" },
      ],
      breakdownChart: [
        { name: "Coton Brut Supima", amount: 6 },
        { name: "Fils Synthétiques Q-Tech", amount: 4 },
        { name: "Tissus Satin Mlahfna", amount: 3 },
        { name: "Accessoires & Packaging", amount: 1 },
      ],
    },
  },
  {
    id: "cod-collected",
    title: "Encaissements COD (Cash on Delivery)",
    titleAr: "مقبوضات الدفع عند الاستلام",
    category: "FINANCE",
    value: "6,190,000",
    numericValue: 6190000,
    formattedRaw: "6,190,000 MAD",
    currency: "MAD",
    changePercent: 18.4,
    isPositive: true,
    timeframe: "Rapprochement bancaire 98.4%",
    goalPercent: 98.4,
    accentColor: "peach",
    isMonetary: true,
    description: "Fonds collectés par les transporteurs versés sur compte Attijariwafa 5141",
    sparkline: [
      { period: "Juin", value: 4300000 },
      { period: "Juil", value: 4800000 },
      { period: "Août", value: 5400000 },
      { period: "Sept", value: 5100000 },
      { period: "Oct", value: 5650000 },
      { period: "Nov", value: 6190000 },
    ],
    drilldown: {
      summary: "Délai moyen de rétrocession COD réduit de 7 à 2.8 jours ouvrés via intégration directe API transporteurs.",
      subMetrics: [
        { label: "Chronopost Maroc", labelAr: "كرونوبوست المغرب", value: "2,840,000 MAD", change: "99.1% réconcilié" },
        { label: "Amana Express Barid Al-Maghrib", labelAr: "أمانة بريد المغرب", value: "1,920,000 MAD", change: "97.8% réconcilié" },
        { label: "Flotte Interne Mlahfna Fleet", labelAr: "أسطول ملاحفنا الخاص", value: "1,430,000 MAD", change: "100% Caisse 5161" },
      ],
      breakdownChart: [
        { name: "Chronopost", amount: 2840000 },
        { name: "Amana Barid", amount: 1920000 },
        { name: "Flotte Interne", amount: 1430000 },
      ],
    },
  },
  {
    id: "avg-order-value",
    title: "Panier Moyen Consolidé (AOV)",
    titleAr: "متوسط قيمة الطلبية",
    category: "COMMERCE",
    value: "845",
    numericValue: 845,
    formattedRaw: "845 MAD",
    currency: "MAD",
    changePercent: 6.4,
    isPositive: true,
    timeframe: "Packs 3 pièces & Grossistes",
    goalPercent: 84.5,
    accentColor: "peach",
    isMonetary: true,
    description: "Augmentation tirée par les offres bundles de fin d'année",
    sparkline: [
      { period: "Juin", value: 720 },
      { period: "Juil", value: 745 },
      { period: "Août", value: 790 },
      { period: "Sept", value: 780 },
      { period: "Oct", value: 810 },
      { period: "Nov", value: 845 },
    ],
    drilldown: {
      summary: "Cross-sell optimisé entre les gammes de voiles sahraouis de luxe et les coffrets d'huiles artisanales.",
      subMetrics: [
        { label: "B2B Minimum Order Qty", labelAr: "الحد الأدنى لطلبيات الجملة", value: "4,500 MAD", change: "+12%" },
        { label: "E-Commerce Particuliers", labelAr: "تجارة التجزئة", value: "540 MAD", change: "+4.8%" },
        { label: "Articles par Commande (UPT)", labelAr: "عدد القطع في السلة", value: "2.8 Unités", change: "+0.3" },
      ],
      breakdownChart: [
        { name: "Packs Sahara Royal", amount: 480 },
        { name: "Gamme Soie Atlas", amount: 240 },
        { name: "Accessoires & Parfums", amount: 125 },
      ],
    },
  },
  {
    id: "inventory-turnover",
    title: "Rotation des Stocks (Turnover)",
    titleAr: "معدل دوران المخزون",
    category: "OPERATIONS",
    value: "6.8",
    numericValue: 6.8,
    formattedRaw: "6.8 x / an",
    currency: "x",
    changePercent: 11.5,
    isPositive: true,
    timeframe: "Benchmark secteur: 5.2x",
    goalPercent: 90.6,
    accentColor: "cyan",
    isMonetary: false,
    description: "Optimisation de l'entrepôt central Sapino Nouaceur",
    sparkline: [
      { period: "Juin", value: 5.2 },
      { period: "Juil", value: 5.5 },
      { period: "Août", value: 5.9 },
      { period: "Sept", value: 6.1 },
      { period: "Oct", value: 6.4 },
      { period: "Nov", value: 6.8 },
    ],
    drilldown: {
      summary: "Cycle d'écoulement moyen réduit à 53 jours avec algorithme de réapprovisionnement prédictif saisonnier.",
      subMetrics: [
        { label: "Jours de Couverture Stock", labelAr: "أيام تغطية المخزون", value: "53.6 Jours", change: "-7 Jours" },
        { label: "Valeur Stock en Entrepôt (3111)", labelAr: "قيمة المخزون الإجمالية", value: "9,420,000 MAD", change: "CGNC Conforme" },
        { label: "Stock Dormant (>90j)", labelAr: "المخزون الراكد", value: "1.8%", change: "-0.9%" },
      ],
      breakdownChart: [
        { name: "Tissus Finis", amount: 4.8 },
        { name: "Matières Premières Coton", amount: 3.2 },
        { name: "Produits Conditionnés", amount: 1.4 },
      ],
    },
  },
  {
    id: "customs-velocity",
    title: "Vélocité Dédouanement Port Tanger",
    titleAr: "سرعة التخليص الجمركي بميناء طنجة",
    category: "LOGISTICS",
    value: "1.8",
    numericValue: 1.8,
    formattedRaw: "1.8 Jours",
    currency: "Jours",
    changePercent: -25.0, // reduction in days is positive
    isPositive: true,
    timeframe: "Port Tanger-Med DUM Direct",
    goalPercent: 95.0,
    accentColor: "emerald",
    isMonetary: false,
    description: "Dédouanement par anticipation BAD électronique & EDI PortNet",
    sparkline: [
      { period: "Juin", value: 3.4 },
      { period: "Juil", value: 2.9 },
      { period: "Août", value: 2.5 },
      { period: "Sept", value: 2.2 },
      { period: "Oct", value: 2.1 },
      { period: "Nov", value: 1.8 },
    ],
    drilldown: {
      summary: "Interfaçage fluide avec PortNet et système BAD anticipé évitant les pénalités de surestaries maritimes.",
      subMetrics: [
        { label: "Surestaries Économisées", labelAr: "رسوم التأخير الموفرة", value: "245,000 MAD", change: "100% sauvé" },
        { label: "Inspection Scanner Vert", labelAr: "مسار التفتيش الأخضر", value: "92%", change: "+6%" },
        { label: "Délai Déclaration DUM", labelAr: "مدة استخراج تصريح DUM", value: "4.2 Heures", change: "-1.5h" },
      ],
      breakdownChart: [
        { name: "Enregistrement PortNet", amount: 0.3 },
        { name: "Paiement Droits & Taxes", amount: 0.5 },
        { name: "Contrôle Douanier & Bon à Enlever", amount: 1.0 },
      ],
    },
  },
  {
    id: "customer-ltv",
    title: "Valeur Vie Client Wholesale (LTV)",
    titleAr: "القيمة الدائمة للعملاء بالجملة",
    category: "COMMERCE",
    value: "42,900",
    numericValue: 42900,
    formattedRaw: "42,900 MAD",
    currency: "MAD",
    changePercent: 11.8,
    isPositive: true,
    timeframe: "Cohorte 12 mois revendeurs",
    goalPercent: 85.8,
    accentColor: "peach",
    isMonetary: true,
    description: "Chiffre d'affaires moyen récurrent par revendeur agréé",
    sparkline: [
      { period: "Juin", value: 36000 },
      { period: "Juil", value: 37500 },
      { period: "Août", value: 39000 },
      { period: "Sept", value: 38800 },
      { period: "Oct", value: 40500 },
      { period: "Nov", value: 42900 },
    ],
    drilldown: {
      summary: "Fidélisation exemplaire des grossistes des Provinces du Sud (Laâyoune, Dakhla, Guelmim) avec programme d'escompte 2/10 net 30.",
      subMetrics: [
        { label: "Taux de Réachat Grossistes", labelAr: "نسبة إعادة الشراء", value: "84.2%", change: "+3.5%" },
        { label: "Délai Règlement Moyen", labelAr: "متوسط أجل الاستخلاص", value: "28 Jours", change: "-4 Jours" },
        { label: "Comptes Actifs (>50k MAD)", labelAr: "الحسابات النشطة الكبرى", value: "184 Clients", change: "+16" },
      ],
      breakdownChart: [
        { name: "Provinces du Sud", amount: 21000 },
        { name: "Casablanca-Settat", amount: 12500 },
        { name: "Région Tanger-Tétouan", amount: 6400 },
        { name: "Export (Mauritanie/Sénégal)", amount: 3000 },
      ],
    },
  },
];

// ============================================================================
// 2. MOROCCO CITIES & LOGISTICS MAP DATA
// ============================================================================

export const MOROCCO_MAP_CITIES: MoroccanCityData[] = [
  {
    id: "casa-central",
    name: "Casablanca (Nouaceur)",
    nameAr: "الدار البيضاء (النواصر)",
    coordinates: [-7.5898, 33.5731],
    salesMad: 9240000,
    ordersCount: 11840,
    returnRatePct: 3.1,
    avgDeliveryHours: 14,
    hubType: "CENTRAL_HUB",
    status: "OPTIMAL",
  },
  {
    id: "tanger-med",
    name: "Tanger-Med Port & Hub",
    nameAr: "ميناء طنجة المتوسط",
    coordinates: [-5.834, 35.7595],
    salesMad: 4120000,
    ordersCount: 4620,
    returnRatePct: 3.8,
    avgDeliveryHours: 18,
    hubType: "LOGISTICS_PORT",
    status: "SURGE",
  },
  {
    id: "laayoune-south",
    name: "Laâyoune (Comptoir Sud)",
    nameAr: "العيون (القطب الجنوبي)",
    coordinates: [-13.2033, 27.1536],
    salesMad: 1850000,
    ordersCount: 2190,
    returnRatePct: 5.9,
    avgDeliveryHours: 36,
    hubType: "REGIONAL_HUB",
    status: "OPTIMAL",
  },
  {
    id: "agadir-souss",
    name: "Agadir (Pôle Souss)",
    nameAr: "أكادير (مركز سوس)",
    coordinates: [-9.5981, 30.4278],
    salesMad: 1120000,
    ordersCount: 1450,
    returnRatePct: 4.4,
    avgDeliveryHours: 22,
    hubType: "BRANCH_STORE",
    status: "OPTIMAL",
  },
  {
    id: "marrakech-center",
    name: "Marrakech (Al Haouz)",
    nameAr: "مراكش (الحوز)",
    coordinates: [-7.9811, 31.6295],
    salesMad: 1640000,
    ordersCount: 2240,
    returnRatePct: 4.1,
    avgDeliveryHours: 20,
    hubType: "BRANCH_STORE",
    status: "OPTIMAL",
  },
  {
    id: "dakhla-hub",
    name: "Dakhla (Oued Ed-Dahab)",
    nameAr: "الداخلة (وادي الذهب)",
    coordinates: [-15.9082, 23.6848],
    salesMad: 480200,
    ordersCount: 520,
    returnRatePct: 6.8,
    avgDeliveryHours: 48,
    hubType: "BRANCH_STORE",
    status: "OPTIMAL",
  },
];

// Maritime Import Route (China -> Morocco)
export const CHINA_IMPORT_ROUTE: MaritimeRoutePoint[] = [
  {
    label: "Port de Ningbo-Zhoushan",
    labelAr: "ميناء نينغبو تشوشان (الصين)",
    coordinates: [121.544, 29.8683],
    stage: "Chargement & Scellés IoT",
    eta: "Parti il y a 18j",
    vessel: "CMA CGM TANGER MED EXPRESS",
    containersCount: 14,
    cargoValueMad: 24800000,
  },
  {
    label: "Détroit de Malacca",
    labelAr: "مضيق ملقا",
    coordinates: [101.9758, 2.1896],
    stage: "Passage Maritime Contrôlé",
    eta: "Validé",
    vessel: "CMA CGM TANGER MED EXPRESS",
    containersCount: 14,
    cargoValueMad: 24800000,
  },
  {
    label: "Canal de Suez / Mer Rouge",
    labelAr: "قناة السويس",
    coordinates: [32.5599, 29.9668],
    stage: "Convoyage Sécurisé",
    eta: "Validé",
    vessel: "CMA CGM TANGER MED EXPRESS",
    containersCount: 14,
    cargoValueMad: 24800000,
  },
  {
    label: "Méditerranée Centrale",
    labelAr: "البحر الأبيض المتوسط",
    coordinates: [14.5146, 35.8989],
    stage: "En navigation rapide",
    eta: "Dans 2 jours",
    vessel: "CMA CGM TANGER MED EXPRESS",
    containersCount: 14,
    cargoValueMad: 24800000,
  },
  {
    label: "Hub Tanger-Med (Destination)",
    labelAr: "ميناء طنجة المتوسط (الوصول)",
    coordinates: [-5.5028, 35.8894],
    stage: "Dédouanement Électronique BAD",
    eta: "ETA 18 Novembre 2026",
    vessel: "CMA CGM TANGER MED EXPRESS",
    containersCount: 14,
    cargoValueMad: 24800000,
  },
];

// ============================================================================
// 3. CHART DATA: 6 MONTHS REVENUE & PROFIT
// ============================================================================

export const SIX_MONTHS_FINANCIALS: MonthlyFinancialPoint[] = [
  {
    month: "Juin 2026",
    monthAr: "يونيو",
    grossRevenue: 14200000,
    netProfit: 3400000,
    adSpend: 620000,
    logisticsCost: 1540000,
    cogsCost: 8640000,
  },
  {
    month: "Juillet 2026",
    monthAr: "يوليوز",
    grossRevenue: 15100000,
    netProfit: 3650000,
    adSpend: 690000,
    logisticsCost: 1680000,
    cogsCost: 9080000,
  },
  {
    month: "Août 2026",
    monthAr: "غشت",
    grossRevenue: 16800000,
    netProfit: 4100000,
    adSpend: 780000,
    logisticsCost: 1820000,
    cogsCost: 10100000,
  },
  {
    month: "Septembre 2026",
    monthAr: "شتنبر",
    grossRevenue: 16100000,
    netProfit: 3950000,
    adSpend: 740000,
    logisticsCost: 1750000,
    cogsCost: 9660000,
  },
  {
    month: "Octobre 2026",
    monthAr: "أكتوبر",
    grossRevenue: 17200000,
    netProfit: 4430000,
    adSpend: 810000,
    logisticsCost: 1940000,
    cogsCost: 10020000,
  },
  {
    month: "Novembre 2026 (Actuel)",
    monthAr: "نونبر",
    grossRevenue: 18450200,
    netProfit: 4820500,
    adSpend: 919700,
    logisticsCost: 2150000,
    cogsCost: 10560000,
  },
];

// ============================================================================
// 4. CASHFLOW WATERFALL (RECHARTS BAR CHART)
// ============================================================================

export const CASHFLOW_WATERFALL: CashflowWaterfallItem[] = [
  {
    stage: "Ventes Brutes",
    stageAr: "المبيعات الإجمالية",
    amountMad: 18450200,
    type: "INCOME",
    description: "Chiffre d'affaires facturé TTC",
  },
  {
    stage: "Coût Marchandises (COGS)",
    stageAr: "تكلفة شراء البضائع",
    amountMad: -10560000,
    type: "EXPENSE",
    description: "Importation matières & tissage (Classe 611)",
  },
  {
    stage: "Droits Douane & Taxes",
    stageAr: "الرسوم الجمركية والضرائب",
    amountMad: -940000,
    type: "EXPENSE",
    description: "Droits d'importation port Tanger-Med",
  },
  {
    stage: "Fret & Dernier Kilomètre",
    stageAr: "مصاريف النقل والتوزيع",
    amountMad: -1210000,
    type: "EXPENSE",
    description: "Transporteurs express & carburant flotte",
  },
  {
    stage: "Marketing & Publicité Ads",
    stageAr: "الإعلانات والتسويق الرقمي",
    amountMad: -919700,
    type: "EXPENSE",
    description: "Campagnes Meta Ads, TikTok & Google",
  },
  {
    stage: "Charges Salariales & Siège",
    stageAr: "الرواتب ومصاريف الإدارة",
    amountMad: -1620000,
    type: "EXPENSE",
    description: "Masse salariale nette, CNSS & loyers",
  },
  {
    stage: "Résultat Net d'Exploitation",
    stageAr: "صافي أرباح التشغيل",
    amountMad: 4820500,
    type: "FINAL",
    description: "Solde net de trésorerie généré",
  },
];

// ============================================================================
// 5. CARRIER SLA & COD RECONCILIATION
// ============================================================================

export const CARRIER_SLA_DATA: CarrierSlaStat[] = [
  {
    carrier: "Mlahfna Dedicated Fleet (Casa/Rabat/Nord)",
    deliveriesCount: 6840,
    successRatePct: 98.6,
    avgCodRemittanceDays: 0.5,
    slaGrade: "A+",
  },
  {
    carrier: "Chronopost Maroc",
    deliveriesCount: 4210,
    successRatePct: 96.2,
    avgCodRemittanceDays: 2.1,
    slaGrade: "A",
  },
  {
    carrier: "Amana Express (Barid Al-Maghrib)",
    deliveriesCount: 3180,
    successRatePct: 92.4,
    avgCodRemittanceDays: 3.4,
    slaGrade: "B",
  },
  {
    carrier: "Cathedis Logistics",
    deliveriesCount: 1890,
    successRatePct: 94.1,
    avgCodRemittanceDays: 2.8,
    slaGrade: "A",
  },
];

// ============================================================================
// 6. AGING RECEIVABLES (CREANCES CLIENTS - COMPTE CGNC 3421)
// ============================================================================

export const AGING_RECEIVABLES: AgingReceivableSlice[] = [
  {
    bucket: "0 - 30 Jours (Courant)",
    bucketAr: "أقل من 30 يوماً",
    amountMad: 5840000,
    percentage: 67.4,
    color: "#FFA586", // Peach
    count: 142,
  },
  {
    bucket: "31 - 60 Jours",
    bucketAr: "من 31 إلى 60 يوماً",
    amountMad: 1890000,
    percentage: 21.8,
    color: "#38BDF8", // Cyan
    count: 38,
  },
  {
    bucket: "61 - 90 Jours (Relance)",
    bucketAr: "من 61 إلى 90 يوماً",
    amountMad: 680000,
    percentage: 7.9,
    color: "#F59E0B", // Amber
    count: 14,
  },
  {
    bucket: "> 90 Jours (Risque Contentieux)",
    bucketAr: "أكثر من 90 يوماً (خطر)",
    amountMad: 250200,
    percentage: 2.9,
    color: "#B51A2B", // Deep Red
    count: 5,
  },
];

// ============================================================================
// 7. ANOMALY RADAR METRICS
// ============================================================================

export const ANOMALY_RADAR_DATA: AnomalyRadarMetric[] = [
  {
    dimension: "Spike Retours Colis",
    dimensionAr: "ارتفاع المرتجعات",
    currentScore: 24, // Low risk
    baselineScore: 28,
    threshold: 60,
  },
  {
    dimension: "Délai Dépotage Port",
    dimensionAr: "تأخر التفريغ بالميناء",
    currentScore: 18,
    baselineScore: 35,
    threshold: 65,
  },
  {
    dimension: "Écart Fond de Caisse POS",
    dimensionAr: "فوارق صناديق الفروع",
    currentScore: 8,
    baselineScore: 15,
    threshold: 50,
  },
  {
    dimension: "Tentatives Accès Honeypot",
    dimensionAr: "محاولات التسلل الأمني",
    currentScore: 12,
    baselineScore: 10,
    threshold: 70,
  },
  {
    dimension: "Rupture Stock Prévue",
    dimensionAr: "خطر نفاد المخزون",
    currentScore: 42, // Medium attention on specific velvet SKUs
    baselineScore: 30,
    threshold: 75,
  },
  {
    dimension: "Retard Remise COD",
    dimensionAr: "تأخر تحويل أموال COD",
    currentScore: 15,
    baselineScore: 22,
    threshold: 55,
  },
];

// ============================================================================
// 8. AI COPILOT CONVERSATION MOCK
// ============================================================================

export const COPILOT_MOCK_CONVERSATIONS: CopilotMessage[] = [
  {
    id: "msg-1",
    sender: "AI",
    timestamp: "10:14",
    text: "Bonjour Moulay Hicham. Le navire CMA CGM Tanger Express est entré en Méditerranée occidentale. Les 14 conteneurs de coton et satin seront à quai à Tanger-Med d'ici 36h. Le pré-dédouanement BAD a été automatiquement initié.",
    textAr: "مرحباً مولاي هشام. باخرة الشحن البحري عبرت البحر الأبيض المتوسط، ومن المرتقب وصول الحاويات الـ14 إلى ميناء طنجة المتوسط خلال 36 ساعة. تم بدء التخليص الجمركي الاستباقي تلقائياً.",
    metadata: {
      actionSuggested: "Consulter la déclaration en douane DUM #904812",
      financialImpactMad: 24800000,
    },
  },
  {
    id: "msg-2",
    sender: "USER",
    timestamp: "10:15",
    text: "Quel est l'impact de nos dépenses publicitaires actuelles sur la marge nette du mois ?",
    textAr: "ما هو أثر مصاريف الإعلانات الحالية على هامش الربح الصافي لهذا الشهر؟",
  },
  {
    id: "msg-3",
    sender: "AI",
    timestamp: "10:16",
    text: "Votre ROAS global se maintient à 5.3x. Pour 919,700 MAD d'ad spend investi ce mois, nous avons généré 4,874,000 MAD de ventes directes. Le simulateur 'What-If' indique qu'augmenter le budget de +150,000 MAD générerait +740,000 MAD de CA net sans saturer l'entrepôt.",
    textAr: "عائد الإنفاق الإعلاني (ROAS) مستقر عند 5.3 أضعاف. استثمار 919,700 درهم حقق مبيعات مباشرة بقيمة 4.87 مليون درهم. يشير محاكي What-If إلى أن ضخ 150,000 درهم إضافية سيرفع المبيعات الصافية بـ 740,000 درهم.",
    metadata: {
      actionSuggested: "Ajuster le slider dans le Simulateur What-If",
      financialImpactMad: 740000,
    },
  },
  {
    id: "msg-4",
    sender: "USER",
    timestamp: "10:18",
    text: "Y a-t-il des anomalies critiques détectées par le Red Team ce matin ?",
    textAr: "هل توجد أي ثغرات أو تنبيهات أمنية غير عادية رصدها فريق المراقبة اليوم؟",
  },
  {
    id: "msg-5",
    sender: "AI",
    timestamp: "10:19",
    text: "Toutes les alertes sont sous contrôle. Le taux de retour national est descendu à 4.8% (-1.2%). 1 tentative de scan sur le Honeypot /api/honeypot/admin-vault a été bloquée à la milliseconde par le pare-feu Zero-Trust.",
    textAr: "جميع المؤشرات مستقرة وآمنة. انخفضت نسبة المرتجعات إلى 4.8%. كما تم اعتراض وتجميد محاولة فحص مشبوهة عبر جدار الحماية الصفري فورياً.",
    metadata: {
      anomalyId: "ANOMALY-ALERT-0021",
    },
  },
];

export const AI_ALERTS: AiAlert[] = [
  {
    id: "alert-inventory-042",
    severity: "WARNING",
    category: "INVENTORY",
    title: "Risque de rupture — Velours Atlas",
    titleAr: "خطر نفاد المخزون — مخمل الأطلس",
    description:
      "Le stock projeté couvre 4 jours, sous le seuil de réapprovisionnement de 7 jours.",
    descriptionAr:
      "المخزون المتوقع يكفي لأربعة أيام، وهو أقل من حد إعادة التوريد البالغ سبعة أيام.",
    occurredAt: "09:42",
    status: "OPEN",
    impactMad: 186000,
    actionLabel: "Créer un réapprovisionnement",
    actionLabelAr: "إنشاء طلب توريد",
  },
  {
    id: "alert-cod-reconciliation",
    severity: "WARNING",
    category: "FINANCE",
    title: "Rapprochement COD à vérifier",
    titleAr: "مراجعة تسوية الدفع عند الاستلام",
    description:
      "Trois remises transporteur restent non rapprochées depuis plus de 48 heures.",
    descriptionAr:
      "ثلاث تحويلات من شركات النقل لم تتم تسويتها منذ أكثر من 48 ساعة.",
    occurredAt: "09:18",
    status: "OPEN",
    impactMad: 48200,
    actionLabel: "Ouvrir le rapprochement",
    actionLabelAr: "فتح التسوية",
  },
  {
    id: "alert-tanger-arrival",
    severity: "INFO",
    category: "LOGISTICS",
    title: "Arrivée des conteneurs en approche",
    titleAr: "اقتراب وصول الحاويات",
    description:
      "Le navire CMA CGM Tanger Med Express est attendu au port dans 36 heures.",
    descriptionAr:
      "من المتوقع وصول سفينة CMA CGM Tanger Med Express إلى الميناء خلال 36 ساعة.",
    occurredAt: "08:56",
    status: "ACKNOWLEDGED",
    impactMad: 24800000,
  },
  {
    id: "alert-honeypot-scan",
    severity: "CRITICAL",
    category: "SECURITY",
    title: "Tentative d'accès bloquée",
    titleAr: "تم حظر محاولة وصول",
    description:
      "Une requête non autorisée vers le honeypot a été bloquée et journalisée.",
    descriptionAr:
      "تم حظر وتسجيل طلب غير مصرح به إلى مسار honeypot.",
    occurredAt: "08:31",
    status: "ACKNOWLEDGED",
    actionLabel: "Consulter le journal d'audit",
    actionLabelAr: "عرض سجل التدقيق",
  },
];
