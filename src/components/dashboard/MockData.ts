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
    id: "daily-revenue",
    title: "Revenu du Jour",
    titleAr: "إيرادات اليوم الموحدة",
    category: "COMMERCE",
    value: "148,250",
    numericValue: 148250,
    formattedRaw: "148,250 MAD",
    currency: "MAD",
    changePercent: 18.4,
    isPositive: true,
    timeframe: "7 marques consolidées",
    goalPercent: 92.5,
    accentColor: "peach",
    isMonetary: true,
    description: "Chiffre d'affaires consolidé du jour sur les 7 marques",
    sparkline: [
      { period: "Lun", value: 112000 },
      { period: "Mar", value: 119400 },
      { period: "Mer", value: 125800 },
      { period: "Jeu", value: 131200 },
      { period: "Ven", value: 139600 },
      { period: "Auj", value: 148250 },
    ],
    drilldown: {
      summary: "Croissance journalière de +18.4% portée par Mlahfna, Muqam et Dôu.",
      subMetrics: [
        { label: "Mlahfna", labelAr: "ملاحفنا", value: "68,400 MAD", change: "+21.0%" },
        { label: "Muqam & Dôu", labelAr: "مقام وضوء", value: "51,850 MAD", change: "+16.4%" },
        { label: "Autres Marques", labelAr: "باقي العلامات", value: "28,000 MAD", change: "+14.2%" },
      ],
      breakdownChart: [
        { name: "Mlahfna", amount: 68400 },
        { name: "Muqam", amount: 31200 },
        { name: "Dôu", amount: 20650 },
        { name: "Le Reem", amount: 15400 },
        { name: "Autres", amount: 12600 },
      ],
    },
  },
  {
    id: "confirmation-rate",
    title: "Taux de Confirmation",
    titleAr: "نسبة تأكيد الطلبيات",
    category: "OPERATIONS",
    value: "78.4",
    numericValue: 78.4,
    formattedRaw: "78.4%",
    currency: "%",
    changePercent: 3.2,
    isPositive: true,
    timeframe: "Centre d'appel & WhatsApp AI",
    goalPercent: 78.4,
    accentColor: "emerald",
    isMonetary: false,
    description: "Part des commandes confirmées par le centre d'appel et WhatsApp AI",
    sparkline: [
      { period: "Lun", value: 73.1 },
      { period: "Mar", value: 74.5 },
      { period: "Mer", value: 75.8 },
      { period: "Jeu", value: 76.2 },
      { period: "Ven", value: 77.6 },
      { period: "Auj", value: 78.4 },
    ],
    drilldown: {
      summary: "Amélioration de +3.2 pts grâce à la qualification automatique WhatsApp AI.",
      subMetrics: [
        { label: "WhatsApp AI", labelAr: "تأكيد واتساب AI", value: "82.1%", change: "+4.1%" },
        { label: "Centre d'appel", labelAr: "مركز الاتصال", value: "74.9%", change: "+2.3%" },
        { label: "Délai moyen", labelAr: "متوسط الاستجابة", value: "4m 12s", change: "-18%" },
      ],
      breakdownChart: [
        { name: "Casablanca", amount: 81 },
        { name: "Rabat", amount: 79 },
        { name: "Marrakech", amount: 78 },
        { name: "Tanger", amount: 76 },
        { name: "Agadir", amount: 77 },
      ],
    },
  },
  {
    id: "delivery-success",
    title: "Taux de Livraison",
    titleAr: "نسبة التسليم الناجح",
    category: "LOGISTICS",
    value: "84.9",
    numericValue: 84.9,
    formattedRaw: "84.9%",
    currency: "%",
    changePercent: 1.9,
    isPositive: true,
    timeframe: "Colis livrés & encaissés",
    goalPercent: 84.9,
    accentColor: "emerald",
    isMonetary: false,
    description: "Taux de colis livrés et encaissés via Ozon Express et flotte dédiée",
    sparkline: [
      { period: "Lun", value: 81.2 },
      { period: "Mar", value: 82.0 },
      { period: "Mer", value: 82.8 },
      { period: "Jeu", value: 83.4 },
      { period: "Ven", value: 84.1 },
      { period: "Auj", value: 84.9 },
    ],
    drilldown: {
      summary: "Progression continue vers l'objectif Holding de ≥ 88.0%.",
      subMetrics: [
        { label: "Ozon Express", labelAr: "أوزون إكسبرس", value: "84.2%", change: "+1.7%" },
        { label: "Flotte Dédiée", labelAr: "الأسطول الخاص", value: "88.9%", change: "+2.4%" },
        { label: "Suivi Widad", labelAr: "متابعة وداد بلعيسوي", value: "91.4%", change: "+3.0%" },
      ],
      breakdownChart: [
        { name: "Casablanca", amount: 89 },
        { name: "Marrakech", amount: 86 },
        { name: "Agadir", amount: 84 },
        { name: "Fès", amount: 81 },
        { name: "Tanger", amount: 85 },
      ],
    },
  },
  {
    id: "shipping-costs",
    title: "Coûts de Livraison",
    titleAr: "تكاليف الشحن واللوجستيك",
    category: "LOGISTICS",
    value: "12,450",
    numericValue: 12450,
    formattedRaw: "12,450 MAD",
    currency: "MAD",
    changePercent: -4.1,
    isPositive: true,
    timeframe: "Frais transporteurs & retours",
    goalPercent: 86.0,
    accentColor: "peach",
    isMonetary: true,
    description: "Frais transporteurs Ozon Express et coûts de gestion des retours",
    sparkline: [
      { period: "Lun", value: 14200 },
      { period: "Mar", value: 13800 },
      { period: "Mer", value: 13500 },
      { period: "Jeu", value: 13100 },
      { period: "Ven", value: 12780 },
      { period: "Auj", value: 12450 },
    ],
    drilldown: {
      summary: "Baisse de 4.1% des coûts logistiques grâce à la réduction des retours.",
      subMetrics: [
        { label: "Expéditions Ozon", labelAr: "شحنات Ozon", value: "9,800 MAD", change: "-3.5%" },
        { label: "Retours évités", labelAr: "توفير المرتجعات", value: "2,650 MAD", change: "-6.2%" },
        { label: "Coût / Colis", labelAr: "التكلفة للطلب", value: "48.2 MAD", change: "-2.1%" },
      ],
      breakdownChart: [
        { name: "Casablanca", amount: 4200 },
        { name: "Marrakech", amount: 2650 },
        { name: "Fès", amount: 2100 },
        { name: "Agadir", amount: 1850 },
        { name: "Tanger", amount: 1650 },
      ],
    },
  },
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
    color: "#EF4444", // Peach
    count: 142,
  },
  {
    bucket: "31 - 60 Jours",
    bucketAr: "من 31 إلى 60 يوماً",
    amountMad: 1890000,
    percentage: 21.8,
    color: "#EF4444", // Cyan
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
    color: "#DC2626", // Deep Red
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

// ============================================================================
// 9. PREDICTIVE ANALYTICS (FORECASTING NEXT 3 MONTHS)
// ============================================================================

export interface PredictiveForecastPoint {
  month: string;
  monthAr: string;
  actualRevenue?: number;
  projectedRevenue: number;
  lowerConfidenceBound: number;
  upperConfidenceBound: number;
  actualProfit?: number;
  projectedProfit: number;
  isProjected: boolean;
}

export const PREDICTIVE_FORECAST_DATA: PredictiveForecastPoint[] = [
  {
    month: "Juil 2026",
    monthAr: "يوليوز",
    actualRevenue: 15100000,
    projectedRevenue: 15100000,
    lowerConfidenceBound: 14700000,
    upperConfidenceBound: 15500000,
    actualProfit: 3650000,
    projectedProfit: 3650000,
    isProjected: false,
  },
  {
    month: "Août 2026",
    monthAr: "غشت",
    actualRevenue: 16800000,
    projectedRevenue: 16800000,
    lowerConfidenceBound: 16300000,
    upperConfidenceBound: 17200000,
    actualProfit: 4100000,
    projectedProfit: 4100000,
    isProjected: false,
  },
  {
    month: "Sept 2026",
    monthAr: "شتنبر",
    actualRevenue: 16100000,
    projectedRevenue: 16100000,
    lowerConfidenceBound: 15600000,
    upperConfidenceBound: 16500000,
    actualProfit: 3950000,
    projectedProfit: 3950000,
    isProjected: false,
  },
  {
    month: "Oct 2026",
    monthAr: "أكتوبر",
    actualRevenue: 17200000,
    projectedRevenue: 17200000,
    lowerConfidenceBound: 16800000,
    upperConfidenceBound: 17600000,
    actualProfit: 4430000,
    projectedProfit: 4430000,
    isProjected: false,
  },
  {
    month: "Nov 2026 (Actuel)",
    monthAr: "نونبر",
    actualRevenue: 18450200,
    projectedRevenue: 18450200,
    lowerConfidenceBound: 18100000,
    upperConfidenceBound: 18900000,
    actualProfit: 4820500,
    projectedProfit: 4820500,
    isProjected: false,
  },
  {
    month: "Déc 2026 (IA Proj.)",
    monthAr: "دجنبر (توقع)",
    projectedRevenue: 21300000,
    lowerConfidenceBound: 20100000,
    upperConfidenceBound: 22600000,
    projectedProfit: 5680000,
    isProjected: true,
  },
  {
    month: "Jan 2027 (IA Proj.)",
    monthAr: "يناير (توقع)",
    projectedRevenue: 19800000,
    lowerConfidenceBound: 18400000,
    upperConfidenceBound: 21200000,
    projectedProfit: 5120000,
    isProjected: true,
  },
  {
    month: "Fév 2027 (IA Proj.)",
    monthAr: "فبراير (توقع)",
    projectedRevenue: 22400000,
    lowerConfidenceBound: 20900000,
    upperConfidenceBound: 23900000,
    projectedProfit: 5940000,
    isProjected: true,
  },
];

// ============================================================================
// 10. LIVE ACTIVITY MATRIX TICKER (REAL-TIME STREAM)
// ============================================================================

export interface MatrixTickerItem {
  id: string;
  timestamp: string;
  channel: "B2B_GROS" | "ECOMMERCE" | "POS_STORE" | "LOGISTICS";
  clientName: string;
  city: string;
  amountMad: number;
  itemSnippet: string;
  status: "CONFIRMED" | "DISPATCHED" | "PAID_COD" | "CLEARANCE";
}

export const MATRIX_TICKER_STREAM: MatrixTickerItem[] = [
  {
    id: "CMD-9801",
    timestamp: "10:24:12",
    channel: "B2B_GROS",
    clientName: "Comptoir Textile Sahara SARL",
    city: "Laâyoune",
    amountMad: 185000,
    itemSnippet: "600x Mlahfa Royale Soie Dorée",
    status: "CONFIRMED",
  },
  {
    id: "CMD-9802",
    timestamp: "10:23:45",
    channel: "ECOMMERCE",
    clientName: "Kawtar B.",
    city: "Casablanca (Anfa)",
    amountMad: 1450,
    itemSnippet: "Pack 2x Voiles Traditionnels Satin",
    status: "DISPATCHED",
  },
  {
    id: "CMD-9803",
    timestamp: "10:23:01",
    channel: "LOGISTICS",
    clientName: "Port Tanger-Med",
    city: "Tanger",
    amountMad: 24800000,
    itemSnippet: "Conteneur #TGHU-88203 Douane BAD Validé",
    status: "CLEARANCE",
  },
  {
    id: "CMD-9804",
    timestamp: "10:22:18",
    channel: "POS_STORE",
    clientName: "Boutique Flagship Gueliz",
    city: "Marrakech",
    amountMad: 4890,
    itemSnippet: "3x Tissus Brodés Main Or 24k",
    status: "PAID_COD",
  },
  {
    id: "CMD-9805",
    timestamp: "10:21:40",
    channel: "ECOMMERCE",
    clientName: "Yassine M.",
    city: "Agadir",
    amountMad: 890,
    itemSnippet: "Coffret Cadeau Sahara Chic",
    status: "DISPATCHED",
  },
  {
    id: "CMD-9806",
    timestamp: "10:20:55",
    channel: "B2B_GROS",
    clientName: "Établissements Oued Ed-Dahab",
    city: "Dakhla",
    amountMad: 340000,
    itemSnippet: "1,200x Rouleaux Satin Supima",
    status: "CONFIRMED",
  },
];

// ============================================================================
// 11. SMART WAREHOUSE HEATMAP (STOCK AGING & TURNOVER)
// ============================================================================

export interface WarehouseHeatmapCell {
  rackId: string;
  aisle: "A" | "B" | "C" | "D";
  level: number;
  skuCode: string;
  skuName: string;
  category: "FAST_MOVING" | "OPTIMAL" | "SLOW_MOVING" | "DEAD_STOCK";
  quantityUnits: number;
  daysInStorage: number;
  turnoverRatio: number;
  storageTempCelsius: number;
}

export const WAREHOUSE_HEATMAP_DATA: WarehouseHeatmapCell[] = [
  { rackId: "A1-01", aisle: "A", level: 1, skuCode: "MLH-SAT-01", skuName: "Mlahfa Satin Noir Atlas", category: "FAST_MOVING", quantityUnits: 1420, daysInStorage: 8, turnoverRatio: 8.4, storageTempCelsius: 21.2 },
  { rackId: "A1-02", aisle: "A", level: 2, skuCode: "MLH-SAT-02", skuName: "Mlahfa Soie Sahara Rouge", category: "FAST_MOVING", quantityUnits: 980, daysInStorage: 12, turnoverRatio: 7.9, storageTempCelsius: 21.4 },
  { rackId: "A2-01", aisle: "A", level: 1, skuCode: "MLH-COT-05", skuName: "Coton Supima Écru 120g", category: "OPTIMAL", quantityUnits: 2400, daysInStorage: 22, turnoverRatio: 6.2, storageTempCelsius: 21.0 },
  { rackId: "B1-01", aisle: "B", level: 1, skuCode: "MLH-VEL-09", skuName: "Velours Royal Brodé Or", category: "SLOW_MOVING", quantityUnits: 450, daysInStorage: 64, turnoverRatio: 3.1, storageTempCelsius: 20.8 },
  { rackId: "B2-03", aisle: "B", level: 3, skuCode: "MLH-LIN-04", skuName: "Lin Naturel Teint Indigo", category: "OPTIMAL", quantityUnits: 820, daysInStorage: 28, turnoverRatio: 5.8, storageTempCelsius: 21.1 },
  { rackId: "C1-02", aisle: "C", level: 2, skuCode: "ACC-BOX-12", skuName: "Boîtes Cadeaux Rigides Luxe", category: "FAST_MOVING", quantityUnits: 3100, daysInStorage: 14, turnoverRatio: 9.1, storageTempCelsius: 22.0 },
  { rackId: "C3-04", aisle: "C", level: 4, skuCode: "MLH-LEG-99", skuName: "Ancienne Collection Hiver 2025", category: "DEAD_STOCK", quantityUnits: 210, daysInStorage: 142, turnoverRatio: 0.8, storageTempCelsius: 20.5 },
  { rackId: "D1-01", aisle: "D", level: 1, skuCode: "RAW-YRN-88", skuName: "Bobines Fils Tissage Q-Tech", category: "OPTIMAL", quantityUnits: 1650, daysInStorage: 19, turnoverRatio: 6.9, storageTempCelsius: 21.3 },
  { rackId: "D2-02", aisle: "D", level: 2, skuCode: "MLH-FLK-07", skuName: "Voile Mousseline Dégradé Ciel", category: "SLOW_MOVING", quantityUnits: 380, daysInStorage: 78, turnoverRatio: 2.4, storageTempCelsius: 21.5 },
];

// ============================================================================
// 12. LIVE DRIVER TRACKING MOCK (FLEET TELEMETRY)
// ============================================================================

export interface FleetVehicleMock {
  vehicleId: string;
  driverName: string;
  plateNumber: string;
  currentCity: string;
  destinationCity: string;
  latitude: number;
  longitude: number;
  speedKmh: number;
  batteryOrFuelPct: number;
  parcelsLoaded: number;
  parcelsDelivered: number;
  status: "EN_ROUTE" | "DELIVERING" | "CHARGING" | "REST_STOP";
  eta: string;
}

export const FLEET_VEHICLES_MOCK: FleetVehicleMock[] = [
  {
    vehicleId: "FLT-TRK-01",
    driverName: "Tariq Benali",
    plateNumber: "26-A-94012",
    currentCity: "Casablanca ➔ Marrakech (Autoroute A3)",
    destinationCity: "Marrakech",
    latitude: 32.4150,
    longitude: -7.8210,
    speedKmh: 88,
    batteryOrFuelPct: 76,
    parcelsLoaded: 180,
    parcelsDelivered: 42,
    status: "EN_ROUTE",
    eta: "12:15",
  },
  {
    vehicleId: "FLT-TRK-02",
    driverName: "Hassan Daoudi",
    plateNumber: "1-B-81490",
    currentCity: "Rabat (Agdal Centre)",
    destinationCity: "Rabat / Salé",
    latitude: 33.9980,
    longitude: -6.8450,
    speedKmh: 34,
    batteryOrFuelPct: 91,
    parcelsLoaded: 95,
    parcelsDelivered: 68,
    status: "DELIVERING",
    eta: "11:45",
  },
  {
    vehicleId: "FLT-TRK-03",
    driverName: "Omar Sahraoui",
    plateNumber: "68-A-33120",
    currentCity: "Agadir ➔ Laâyoune (Voie Express N1)",
    destinationCity: "Laâyoune",
    latitude: 28.4350,
    longitude: -11.1020,
    speedKmh: 92,
    batteryOrFuelPct: 64,
    parcelsLoaded: 310,
    parcelsDelivered: 110,
    status: "EN_ROUTE",
    eta: "16:30",
  },
  {
    vehicleId: "FLT-TRK-04",
    driverName: "Hamza Idrissi",
    plateNumber: "40-D-19044",
    currentCity: "Tanger Med Port Logistique",
    destinationCity: "Casablanca Sapino",
    latitude: 35.8850,
    longitude: -5.5100,
    speedKmh: 0,
    batteryOrFuelPct: 98,
    parcelsLoaded: 540,
    parcelsDelivered: 0,
    status: "REST_STOP",
    eta: "18:00",
  },
];

// ============================================================================
// 13. AI SENTIMENT FEED (WHATSAPP CUSTOMER PULSE)
// ============================================================================

export interface AiSentimentLog {
  id: string;
  customerName: string;
  phoneMasked: string;
  sentiment: "POSITIVE" | "NEUTRAL" | "NEGATIVE";
  sentimentScore: number; // 0 to 100
  language: "Darija" | "Français" | "Arabe";
  textSnippet: string;
  timestamp: string;
  topic: "LIVRAISON" | "QUALITE_TISSUS" | "PAIEMENT_COD" | "SERVICE_CLIENT";
}

export const AI_SENTIMENT_FEED: AiSentimentLog[] = [
  {
    id: "SENT-101",
    customerName: "Laila E.",
    phoneMasked: "+212 661-***421",
    sentiment: "POSITIVE",
    sentimentScore: 96,
    language: "Darija",
    textSnippet: "Tbarkellah 3likom lmelhfa wslatni f wa9tha w t-tissu ghzal bzaf machallah!",
    timestamp: "Il y a 3 min",
    topic: "QUALITE_TISSUS",
  },
  {
    id: "SENT-102",
    customerName: "Mohammed K.",
    phoneMasked: "+212 672-***890",
    sentiment: "NEUTRAL",
    sentimentScore: 68,
    language: "Français",
    textSnippet: "Bonjour, est-ce que le livreur peut passer après 17h sur Casablanca Bourgogne ?",
    timestamp: "Il y a 7 min",
    topic: "LIVRAISON",
  },
  {
    id: "SENT-103",
    customerName: "Fatima Zahra T.",
    phoneMasked: "+212 660-***119",
    sentiment: "POSITIVE",
    sentimentScore: 92,
    language: "Arabe",
    textSnippet: "شكراً جزيلاً، جودة القماش ممتازة والتغليف راقي جداً. سأطلب كمية أخرى لمتجري.",
    timestamp: "Il y a 12 min",
    topic: "QUALITE_TISSUS",
  },
  {
    id: "SENT-104",
    customerName: "Rachid B.",
    phoneMasked: "+212 654-***672",
    sentiment: "NEGATIVE",
    sentimentScore: 24,
    language: "Darija",
    textSnippet: "Livreur ma 3ayet lia 9bel ma yji w kant kharej, 3afakom 3awdo siftoha ghedda.",
    timestamp: "Il y a 18 min",
    topic: "LIVRAISON",
  },
];

// ============================================================================
// 14. AUTOMATED WORKFLOWS (n8n BOT PIPELINE NODES)
// ============================================================================

export interface WorkflowNodeMock {
  id: string;
  name: string;
  nameAr: string;
  type: "WEBHOOK" | "AI_PARSER" | "PRISMA_MUTATION" | "WHATSAPP_DISPATCH" | "BANK_RECON";
  status: "ACTIVE" | "IDLE" | "PROCESSING" | "ERROR";
  executions24h: number;
  successRatePct: number;
  avgLatencyMs: number;
  lastExecution: string;
}

export const WORKFLOW_NODES_DATA: WorkflowNodeMock[] = [
  {
    id: "node-1",
    name: "PortNet DUM Webhook Ingestion",
    nameAr: "استقبال بيانات الجمارك PortNet",
    type: "WEBHOOK",
    status: "ACTIVE",
    executions24h: 1420,
    successRatePct: 99.8,
    avgLatencyMs: 42,
    lastExecution: "Il y a 12s",
  },
  {
    id: "node-2",
    name: "Gemini AI Invoice OCR & Tax Check",
    nameAr: "معالجة الفواتير بالذكاء الاصطناعي",
    type: "AI_PARSER",
    status: "PROCESSING",
    executions24h: 890,
    successRatePct: 99.1,
    avgLatencyMs: 380,
    lastExecution: "En cours",
  },
  {
    id: "node-3",
    name: "Prisma Ledger Transaction (CGNC)",
    nameAr: "التقييد المحاسبي التلقائي بالدفتر",
    type: "PRISMA_MUTATION",
    status: "ACTIVE",
    executions24h: 3120,
    successRatePct: 100.0,
    avgLatencyMs: 18,
    lastExecution: "Il y a 4s",
  },
  {
    id: "node-4",
    name: "WhatsApp Meta Cloud Confirmation Bot",
    nameAr: "روبوت تأكيد الطلبات عبر واتساب",
    type: "WHATSAPP_DISPATCH",
    status: "ACTIVE",
    executions24h: 2450,
    successRatePct: 98.4,
    avgLatencyMs: 95,
    lastExecution: "Il y a 22s",
  },
  {
    id: "node-5",
    name: "Attijariwafa / BCP EDI Bank Reconciliation",
    nameAr: "المطابقة البنكية الإلكترونية المباشرة",
    type: "BANK_RECON",
    status: "ACTIVE",
    executions24h: 620,
    successRatePct: 99.5,
    avgLatencyMs: 120,
    lastExecution: "Il y a 1m",
  },
];

// ============================================================================
// 15. BIOMETRIC AUTHENTICATION & SECURITY STATUS MOCK
// ============================================================================

export interface BiometricAuthProfile {
  operatorId: string;
  name: string;
  role: string;
  clearanceLevel: "OMEGA-1" | "LEVEL-4" | "LEVEL-3";
  biometricMatchRatePct: number;
  fingerprintStatus: "VERIFIED" | "SCANNING" | "STANDBY";
  faceIdConfidencePct: number;
  tamperHoneypotStatus: "SHIELD_ACTIVE" | "ALERT";
  lastVerifiedAt: string;
}

export const BIOMETRIC_AUTH_MOCK: BiometricAuthProfile = {
  operatorId: "USR-MICH-001",
  name: "Moulay Hicham Lahfna",
  role: "Directeur Général & Fondateur",
  clearanceLevel: "OMEGA-1",
  biometricMatchRatePct: 99.98,
  fingerprintStatus: "VERIFIED",
  faceIdConfidencePct: 99.4,
  tamperHoneypotStatus: "SHIELD_ACTIVE",
  lastVerifiedAt: "2026-11-16 10:00:00 GMT+1",
};

// ============================================================================
// 16. AI DYNAMIC PRICING ENGINE RECOMMENDATIONS
// ============================================================================

export interface DynamicPricingRec {
  skuCode: string;
  productName: string;
  currentPriceMad: number;
  recommendedPriceMad: number;
  expectedMarginDeltaPct: number;
  priceElasticityScore: number;
  reasoning: string;
  reasoningAr: string;
  suggestedAction: "APPLY_DISCOUNT" | "INCREASE_PRICE" | "BUNDLE_OFFER";
}

export const DYNAMIC_PRICING_RECOMMENDATIONS: DynamicPricingRec[] = [
  {
    skuCode: "MLH-SAT-02",
    productName: "Mlahfa Soie Sahara Rouge",
    currentPriceMad: 690,
    recommendedPriceMad: 740,
    expectedMarginDeltaPct: +7.2,
    priceElasticityScore: 0.35, // Inelastic demand = can increase price
    reasoning: "Forte tension de la demande à Casablanca et Laâyoune; stock restant faible.",
    reasoningAr: "إقبال كثيف في العيون والدار البيضاء مع قرب نفاد الكمية.",
    suggestedAction: "INCREASE_PRICE",
  },
  {
    skuCode: "MLH-VEL-09",
    productName: "Velours Royal Brodé Or",
    currentPriceMad: 1250,
    recommendedPriceMad: 1090,
    expectedMarginDeltaPct: +14.5, // Faster inventory turnover drives total margin
    priceElasticityScore: 1.85, // Elastic = lower price unlocks high sales volume
    reasoning: "Stock dormant depuis 64 jours. Une remise de 12.8% débloquera 450 unités.",
    reasoningAr: "المخزون راكد منذ 64 يوماً. التخفيض بنسبة 12.8% سيسرع البيع.",
    suggestedAction: "APPLY_DISCOUNT",
  },
  {
    skuCode: "MLH-COT-05",
    productName: "Coton Supima Écru 120g",
    currentPriceMad: 340,
    recommendedPriceMad: 320,
    expectedMarginDeltaPct: +9.0,
    priceElasticityScore: 1.10,
    reasoning: "Opportunité de vente groupée (Bundle 3 pièces à 899 MAD).",
    reasoningAr: "فرصة إنشاء حزمة ثلاثية مميزة بسعر 899 درهم.",
    suggestedAction: "BUNDLE_OFFER",
  },
];

// ============================================================================
// 17. BLOCKCHAIN B2B TRUST SCORE & LEDGER
// ============================================================================

export interface BlockchainBlock {
  blockNumber: number;
  timestamp: string;
  supplierName: string;
  supplierIce: string;
  trustScore: number; // 0 to 100
  transactionValueMad: number;
  hash: string;
  previousHash: string;
  contractStatus: "SMART_CONTRACT_VERIFIED" | "PENDING_AUDIT";
}

export const BLOCKCHAIN_TRUST_LEDGER: BlockchainBlock[] = [
  {
    blockNumber: 48921,
    timestamp: "10:20:15",
    supplierName: "Zhejiang Silk & Textile Exports Ltd",
    supplierIce: "ICE-INT-891024",
    trustScore: 98.5,
    transactionValueMad: 14200000,
    hash: "0x8f2b...c914",
    previousHash: "0x3a19...e840",
    contractStatus: "SMART_CONTRACT_VERIFIED",
  },
  {
    blockNumber: 48920,
    timestamp: "09:45:00",
    supplierName: "Société Marocaine de Filature & Tissage",
    supplierIce: "001894210000088",
    trustScore: 96.2,
    transactionValueMad: 3840000,
    hash: "0x3a19...e840",
    previousHash: "0x11ce...4b01",
    contractStatus: "SMART_CONTRACT_VERIFIED",
  },
  {
    blockNumber: 48919,
    timestamp: "08:12:30",
    supplierName: "Atlas Trans Logistique Express SARL",
    supplierIce: "002491033000042",
    trustScore: 94.8,
    transactionValueMad: 1250000,
    hash: "0x11ce...4b01",
    previousHash: "0x77de...a099",
    contractStatus: "SMART_CONTRACT_VERIFIED",
  },
];

// ============================================================================
// 18. AR WAREHOUSE SIMULATED TELEMETRY
// ============================================================================

export interface ArWarehouseTelemetry {
  cameraAngle: string;
  fovDegrees: number;
  racksInViewCount: number;
  optimalStorageCapacityPct: number;
  ambientHumidityPct: number;
  ambientTempCelsius: number;
  qrCodesScannedCount: number;
}

export const AR_WAREHOUSE_TELEMETRY: ArWarehouseTelemetry = {
  cameraAngle: "Caméra Dôme 3D — Zone Nord Allée A-B",
  fovDegrees: 110,
  racksInViewCount: 24,
  optimalStorageCapacityPct: 86.4,
  ambientHumidityPct: 48.2,
  ambientTempCelsius: 21.4,
  qrCodesScannedCount: 342,
};

// ============================================================================
// 19. BENTO WIDGETS CONFIGURATION (DRAG & DROP READY)
// ============================================================================

export interface BentoWidgetConfig {
  id: string;
  title: string;
  titleAr: string;
  defaultColSpan: number; // 1 to 3
  isPinned: boolean;
  category: "PRIMARY" | "SECONDARY" | "ANALYTICS";
}

export const BENTO_WIDGET_CONFIG: BentoWidgetConfig[] = [
  { id: "widget-kpi-grid", title: "Indicateurs Clés (KPI)", titleAr: "المؤشرات الرئيسية", defaultColSpan: 3, isPinned: true, category: "PRIMARY" },
  { id: "widget-maps", title: "Cartographie Maroc & Import Chine", titleAr: "الخرائط واللوجستيك", defaultColSpan: 2, isPinned: false, category: "PRIMARY" },
  { id: "widget-ticker", title: "Flux d'Activité en Direct", titleAr: "مصفوفة المعاملات المباشرة", defaultColSpan: 1, isPinned: false, category: "PRIMARY" },
  { id: "widget-charts", title: "Analyses Financières & Simulateur", titleAr: "الرسوم البيانية والمحاكي", defaultColSpan: 3, isPinned: false, category: "ANALYTICS" },
  { id: "widget-ai-nodes", title: "Bots d'Automatisation n8n", titleAr: "سير العمليات الذكية", defaultColSpan: 2, isPinned: false, category: "SECONDARY" },
  { id: "widget-sentiment", title: "Pouls Clients WhatsApp", titleAr: "نبض العملاء واتساب", defaultColSpan: 1, isPinned: false, category: "SECONDARY" },
];

// ============================================================================
// 20. PDF REPORT GENERATOR TEMPLATES
// ============================================================================

export interface ReportTemplateMock {
  id: string;
  title: string;
  titleAr: string;
  period: string;
  format: "PDF_EXECUTIVE" | "EXCEL_FULL" | "DGI_SIMPL";
  estimatedPages: number;
  generationDurationSec: number;
}

export const REPORT_TEMPLATES_MOCK: ReportTemplateMock[] = [
  { id: "rep-exec-summary", title: "Rapport Exécutif de Direction", titleAr: "التقرير الإداري التنفيذي", period: "Novembre 2026", format: "PDF_EXECUTIVE", estimatedPages: 12, generationDurationSec: 2 },
  { id: "rep-cgnc-balance", title: "Grand Livre & Bilan CGNC", titleAr: "ميزان المراجعة المحاسبي", period: "Exercice Fiscal 2026", format: "EXCEL_FULL", estimatedPages: 48, generationDurationSec: 4 },
  { id: "rep-dgi-tva", title: "Déclaration TVA Simpl-TVA DGI", titleAr: "إقرار الضريبة على القيمة المضافة", period: "Oct-Nov 2026", format: "DGI_SIMPL", estimatedPages: 6, generationDurationSec: 1 },
];
