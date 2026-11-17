/**
 * MLAHFNA OS (v4.0 Hyper-Enterprise)
 * Central Domain Registry & Mock Operational Intelligence Data for all 30 Core Pillars
 * Moroccan Holding ERP for Import, Manufacturing, E-Commerce, Logistics, and Multi-Brand
 */

export interface PillarMetric {
  label: string;
  labelAr: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  isPositive: boolean;
  accent?: "amber" | "emerald" | "blue" | "rose" | "purple";
}

export interface PillarAction {
  id: string;
  label: string;
  labelAr: string;
  icon?: string;
  variant?: "primary" | "secondary" | "outline" | "danger";
}

export interface PillarTabItem {
  id: string;
  label: string;
  labelAr: string;
  badge?: string | number;
}

export interface PillarPnLSummary {
  revenueMad: number;
  cogsMad: number;
  opexMad: number;
  netProfitMad: number;
  marginPct: number;
}

export interface CorePillarConfig {
  id: string;
  slug: string;
  pillarNumber: number;
  category: 
    | "EXECUTIVE_HOLDING"
    | "MANUFACTURING_SUPPLY"
    | "COMMERCE_RETAIL"
    | "FINANCE_COMPLIANCE"
    | "INTELLIGENCE_AUTOMATION"
    | "OPERATIONS_SECURITY"
    | "GLOBAL_EXPANSION";
  title: string;
  titleAr: string;
  badge: string;
  description: string;
  descriptionAr: string;
  icon: string;
  metrics: PillarMetric[];
  tabs: PillarTabItem[];
  actions: PillarAction[];
  tableHeaders: { key: string; label: string; labelAr: string }[];
  tableRows: Record<string, string | number | boolean>[];
  executiveBrief?: string;
  executiveBriefAr?: string;
}

// ============================================================================
// 1. EXECUTIVE COMMAND CENTER
// ============================================================================
export const EXECUTIVE_COMMAND_DATA: CorePillarConfig = {
  id: "executive-command-center",
  slug: "dashboard",
  pillarNumber: 1,
  category: "EXECUTIVE_HOLDING",
  title: "Executive Command Center",
  titleAr: "مركز القيادة التنفيذي القابض",
  badge: "P&L Consolidation",
  description: "Unified holding overview, AI-CEO daily briefing, real-time live order ticker, and emergency governance.",
  descriptionAr: "الرؤية الشاملة للمجموعة القابضة، التقرير اليومي الذكي للرئيس التنفيذي، ومصفوفة المعاملات المباشرة.",
  icon: "LayoutDashboard",
  metrics: [
    { label: "Holding Revenue (MTD)", labelAr: "إجمالي إيرادات المجموعة", value: "18,450,200 MAD", change: "+14.8%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Consolidated Net Profit", labelAr: "صافي الأرباح الموحدة", value: "4,820,500 MAD", change: "+8.7%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Active COD In Transit", labelAr: "أموال الدفع عند الاستلام الجارية", value: "6,190,000 MAD", change: "98.4% Rapproché", trend: "up", isPositive: true, accent: "amber" },
    { label: "Overall Return Rate", labelAr: "معدل المرتجعات الوطني", value: "4.8%", change: "-1.2%", trend: "down", isPositive: true, accent: "emerald" },
  ],
  tabs: [
    { id: "overview", label: "Executive Brief & P&L", labelAr: "التقرير التنفيذي والأرباح" },
    { id: "ticker", label: "Live Order Stream", labelAr: "بث المعاملات المباشر", badge: "Live" },
    { id: "entities", label: "Holding Subsidiaries", labelAr: "الشركات التابعة", badge: 7 },
    { id: "emergency", label: "Fail-Safe Protocol", labelAr: "بروتوكول الطوارئ" },
  ],
  actions: [
    { id: "export-pdf", label: "Generate Executive Report", labelAr: "تصدير التقرير التنفيذي", variant: "primary" },
    { id: "refresh-cache", label: "Sync Real-Time Nodes", labelAr: "تحديث العقد اللحظية", variant: "secondary" },
    { id: "emergency-toggle", label: "Emergency Hold Mode", labelAr: "تفعيل وضع الحماية", variant: "danger" },
  ],
  tableHeaders: [
    { key: "code", label: "Entity / Brand", labelAr: "الكيان / العلامة" },
    { key: "revenue", label: "Revenue (MAD)", labelAr: "الإيرادات (درهم)" },
    { key: "orders", label: "Orders Count", labelAr: "عدد الطلبات" },
    { key: "margin", label: "Net Margin", labelAr: "هامش الربح" },
    { key: "status", label: "Status", labelAr: "الحالة التشغيلية" },
  ],
  tableRows: [
    { id: "1", code: "MLAHFNA SARL AU", revenue: "11,840,000 MAD", orders: "8,920", margin: "28.4%", status: "OPTIMAL" },
    { id: "2", code: "Le Reem (Footwear)", revenue: "2,150,000 MAD", orders: "2,410", margin: "32.1%", status: "OPTIMAL" },
    { id: "3", code: "Sabr (Perfumes & Oud)", revenue: "1,620,000 MAD", orders: "1,890", margin: "44.0%", status: "OPTIMAL" },
    { id: "4", code: "Muqam (Gulf Sweaters & Selham)", revenue: "1,480,200 MAD", orders: "3,100", margin: "26.5%", status: "SURGE" },
    { id: "5", code: "Arzi (Woodworking)", revenue: "720,000 MAD", orders: "140", margin: "36.0%", status: "OPTIMAL" },
    { id: "6", code: "Dôu (Smart LED)", revenue: "430,000 MAD", orders: "580", margin: "24.2%", status: "OPTIMAL" },
    { id: "7", code: "Cervid (Executive Leather)", revenue: "210,000 MAD", orders: "190", margin: "38.5%", status: "OPTIMAL" },
  ],
  executiveBrief: "Holding operations are performing 14.8% above forecast. Maritime container clearance at Tanger-Med is 92% cleared. COD remittances from Chronopost and Amana Express are sitting at an optimal 2.1-day average. All 7 brand lines maintain positive operating cash flow.",
  executiveBriefAr: "عمليات المجموعة القابضة تفوق التوقعات بـ 14.8%. تخليص الحاويات بميناء طنجة المتوسط محقق بنسبة 92%. تسويات الدفع عند الاستلام تسير بمعدل 2.1 يوم، وجميع العلامات التجارية السبع تسجل تدفقات مالية إيجابية.",
};

// ============================================================================
// 2. MANUFACTURING & WORKSHOP FLOOR
// ============================================================================
export const MANUFACTURING_DATA: CorePillarConfig = {
  id: "manufacturing-workshop",
  slug: "manufacturing",
  pillarNumber: 2,
  category: "MANUFACTURING_SUPPLY",
  title: "Manufacturing & Workshop Floor",
  titleAr: "وحدة التصنيع وورشة الحياكة",
  badge: "Atelier Sapino",
  description: "Fabric weaving & tailoring tracking, raw material inventory, and master artisan workforce control.",
  descriptionAr: "تتبع إنتاج الأقمشة والخياطة الرفيعة، سجل المواد الخام وإدارة فرق الحرفيين والخياطين.",
  icon: "Scissors",
  metrics: [
    { label: "Active Fabric Loom Output", labelAr: "الإنتاج اليومي للأقمشة", value: "3,450 Mètres", change: "+8.2%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Ghaz Ghlid (Wholesale 50 MAD)", labelAr: "قماش قاز غليظ (جملة 50 درهم)", value: "1,200 Pièces", change: "4.50m x 1.50m", trend: "up", isPositive: true, accent: "amber" },
    { label: "Turkish 3D (Wholesale 60 MAD)", labelAr: "قماش تركي 3D (جملة 60 درهم)", value: "850 Pièces", change: "4.50m x 1.50m", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Al-Mehjer (Wholesale 70 MAD)", labelAr: "قماش المهجر (جملة 70 درهم)", value: "620 Pièces", change: "4.50m x 1.50m", trend: "up", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "production", label: "Active Production Lines", labelAr: "خطوط الإنتاج الجارية" },
    { id: "fabrics", label: "Standard Fabric SKUs", labelAr: "مواصفات الأقمشة المعتمدة" },
    { id: "raw-materials", label: "Raw Materials Ledger", labelAr: "مخزون المواد الخام" },
    { id: "tailors", label: "Artisan Workforce", labelAr: "فريق الخياطين المحترفين" },
  ],
  actions: [
    { id: "create-work-order", label: "New Weaving Work Order", labelAr: "إنشاء أمر تشغيل جديد", variant: "primary" },
    { id: "log-qa-defect", label: "Record Quality Audit", labelAr: "تسجيل فحص الجودة", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "sku", label: "Fabric Type", labelAr: "نوع القماش" },
    { key: "wholesalePrice", label: "Wholesale Price", labelAr: "سعر الجملة" },
    { key: "retailPrice", label: "Retail Standard", labelAr: "سعر التجزئة" },
    { key: "dimensions", label: "Dimensions", labelAr: "المقاسات" },
    { key: "stockRolls", label: "Finished Rolls", labelAr: "اللفافات الجاهزة" },
    { key: "leadTailor", label: "Head Tailor", labelAr: "المشرف الحرفي" },
  ],
  tableRows: [
    { id: "1", sku: "Ghaz Ghlid (Classic Thick)", wholesalePrice: "50 MAD", retailPrice: "75 MAD", dimensions: "4.50m x 1.50m", stockRolls: "420 Rouleaux", leadTailor: "Maître Brahim T." },
    { id: "2", sku: "Turkish 3D Embossed", wholesalePrice: "60 MAD", retailPrice: "85 MAD", dimensions: "4.50m x 1.50m", stockRolls: "310 Rouleaux", leadTailor: "Maître Amina Z." },
    { id: "3", sku: "Al-Mehjer Premium Silk", wholesalePrice: "70 MAD", retailPrice: "95 MAD", dimensions: "4.50m x 1.50m", stockRolls: "240 Rouleaux", leadTailor: "Maître Khadija B." },
    { id: "4", sku: "Sahara Royal Satin Voile", wholesalePrice: "85 MAD", retailPrice: "120 MAD", dimensions: "4.50m x 1.50m", stockRolls: "180 Rouleaux", leadTailor: "Maître Brahim T." },
    { id: "5", sku: "Muqam Jacquard Weave", wholesalePrice: "38 MAD", retailPrice: "55 MAD", dimensions: "Pack 5x Pulls", stockRolls: "650 Packs", leadTailor: "Unité Casablanca" },
  ],
};

// ============================================================================
// 3. GLOBAL SUPPLY CHAIN & CHINA IMPORTS
// ============================================================================
export const SUPPLY_CHAIN_DATA: CorePillarConfig = {
  id: "global-supply-chain",
  slug: "supply-chain",
  pillarNumber: 3,
  category: "MANUFACTURING_SUPPLY",
  title: "Global Supply Chain & China Imports",
  titleAr: "سلاسل الإمداد العالمية واستيراد الصين",
  badge: "Ningbo ➔ Tanger-Med",
  description: "End-to-end maritime container logistics from Ningbo Port, PortNet EDI customs clearance, and Ayoub Ait Fkir supplier ledger.",
  descriptionAr: "التتبع اللوجستي للشحن البحري من ميناء نينغبو الصيني، التخليص الجمركي PortNet، وحساب المورد أيوب أيت فقير.",
  icon: "Ship",
  metrics: [
    { label: "Cargo Value in Transit", labelAr: "قيمة البضائع المشحونة", value: "24,800,000 MAD", change: "14 Conteneurs 40ft", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Vessel Position & ETA", labelAr: "موقع الباخرة وموعد الوصول", value: "ETA 48 Heures", change: "CMA CGM Tanger", trend: "neutral", isPositive: true, accent: "amber" },
    { label: "PortNet Customs Status", labelAr: "حالة التخليص PortNet", value: "DUM #904812", change: "BAD Anticipé Émis", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Supplier Account (Ayoub Ait Fkir)", labelAr: "رصيد المورد أيوب أيت فقير", value: "1,420,000 USD", change: "Murabaha Validée", trend: "neutral", isPositive: true, accent: "blue" },
  ],
  tabs: [
    { id: "vessels", label: "Maritime Vessel Tracking", labelAr: "تتبع البواخر البحرية" },
    { id: "customs", label: "Port Tanger-Med DUM Docs", labelAr: "وثائق الجمارك DUM" },
    { id: "suppliers", label: "China Supplier Ledgers", labelAr: "دفاتر الموردين في الصين" },
    { id: "iot-sensors", label: "Container IoT Telemetry", labelAr: "حساسات حرارة الحاويات" },
  ],
  actions: [
    { id: "download-dum", label: "Export PortNet DUM Dossier", labelAr: "تحميل ملف الجمارك", variant: "primary" },
    { id: "request-bad", label: "Generate Anticipated BAD", labelAr: "إصدار إذن التسليم BAD", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "container", label: "Container #", labelAr: "رقم الحاوية" },
    { key: "contents", label: "Contents", labelAr: "المحتوى" },
    { key: "valueMad", label: "Declared Value", labelAr: "القيمة المصرحة" },
    { key: "temp", label: "IoT Temp / Hum", labelAr: "الحرارة والرطوبة" },
    { key: "stage", label: "Customs Clearance Stage", labelAr: "مرحلة التخليص الجمركي" },
  ],
  tableRows: [
    { id: "1", container: "TGHU-882031-4", contents: "Supima Cotton Rolls 120g", valueMad: "2,400,000 MAD", temp: "21.2°C / 46%", stage: "Inspection Scanner Vert" },
    { id: "2", container: "TGHU-882032-0", contents: "Turkish 3D Jacquard Fabric", valueMad: "2,100,000 MAD", temp: "21.0°C / 44%", stage: "Inspection Scanner Vert" },
    { id: "3", container: "TGHU-882033-5", contents: "Al-Mehjer Silk & Gold Thread", valueMad: "3,200,000 MAD", temp: "20.8°C / 42%", stage: "Bon à Enlever Émis" },
    { id: "4", container: "TGHU-882034-1", contents: "Muqam Knitted Sweaters (5-pk)", valueMad: "1,850,000 MAD", temp: "22.1°C / 48%", stage: "En Route Tanger-Casa" },
    { id: "5", container: "TGHU-882035-7", contents: "Perfume Glass Flacons (Sabr)", valueMad: "1,450,000 MAD", temp: "19.8°C / 40%", stage: "Entrepôt Dédouané" },
  ],
};

// ============================================================================
// 4. E-COMMERCE & COD OPERATIONS
// ============================================================================
export const ECOMMERCE_COD_DATA: CorePillarConfig = {
  id: "ecommerce-cod-ops",
  slug: "ecommerce",
  pillarNumber: 4,
  category: "COMMERCE_RETAIL",
  title: "E-Commerce & COD Operations",
  titleAr: "التجارة الإلكترونية وعمليات الدفع عند الاستلام",
  badge: "Ozon / Asmena / Amana",
  description: "Meta/TikTok ad orders ingestion, courier dispatch engine, return (Retour) logistics, and automated fake COD address blacklist.",
  descriptionAr: "استقبال طلبيات إعلانات ميتا وتيك توك، التوزيع الآلي على شركات التوصيل، إدارة المرتجعات، وقائمة حظر العناوين الوهمية.",
  icon: "ShoppingBag",
  metrics: [
    { label: "Confirmed Orders Today", labelAr: "الطلبات المؤكدة اليوم", value: "1,420 Colis", change: "+16.4%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Courier Delivery Rate", labelAr: "نسبة نجاح التوصيل", value: "93.8%", change: "+2.1%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Active COD Cash on Delivery", labelAr: "أموال COD لدى الناقلين", value: "1,840,500 MAD", change: "48h Remittance", trend: "neutral", isPositive: true, accent: "amber" },
    { label: "Blacklisted Ghost Addresses", labelAr: "العناوين المحظورة للاحتيال", value: "342 Entrées", change: "Économie 85k MAD", trend: "up", isPositive: true, accent: "rose" },
  ],
  tabs: [
    { id: "orders", label: "Live Order Queue", labelAr: "طابور الطلبات الحي" },
    { id: "couriers", label: "Courier SLA & Dispatch", labelAr: "أداء شركات التوصيل" },
    { id: "returns", label: "Retour & Inspection Flow", labelAr: "إدارة المرتجعات والتفتيش" },
    { id: "blacklist", label: "Anti-Fraud Address Blacklist", labelAr: "القائمة السوداء للعنوانين" },
  ],
  actions: [
    { id: "dispatch-all", label: "Auto-Dispatch to Carriers", labelAr: "توجيه تلقائي للناقلين", variant: "primary" },
    { id: "import-meta", label: "Sync Meta / TikTok Leads", labelAr: "مزامنة طلبيات الإعلانات", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "orderId", label: "Order #", labelAr: "رقم الطلبية" },
    { key: "customer", label: "Customer & City", labelAr: "العميل والمدينة" },
    { key: "carrier", label: "Assigned Carrier", labelAr: "شركة التوصيل" },
    { key: "amount", label: "Amount (MAD)", labelAr: "المبلغ (درهم)" },
    { key: "status", label: "Delivery Status", labelAr: "حالة التوصيل" },
  ],
  tableRows: [
    { id: "1", orderId: "ORD-94101", customer: "Kawtar B. (Casablanca Anfa)", carrier: "Ozon Express", amount: "890 MAD", status: "LIVRÉ" },
    { id: "2", orderId: "ORD-94102", customer: "Yassine M. (Marrakech Gueliz)", carrier: "Asmena Logistics", amount: "1,250 MAD", status: "EN_DISTRIBUTION" },
    { id: "3", orderId: "ORD-94103", customer: "Aicha S. (Laâyoune Al Wahda)", carrier: "Amana Express Barid", amount: "650 MAD", status: "LIVRÉ" },
    { id: "4", orderId: "ORD-94104", customer: "Omar K. (Agadir Talborjt)", carrier: "Ozon Express", amount: "1,990 MAD", status: "CONFIRMÉ_WHATSAPP" },
    { id: "5", orderId: "ORD-94105", customer: "Fake Lead (Ghost Phone)", carrier: "BLOCKED_BY_FIREWALL", amount: "2,400 MAD", status: "BLACKLISTED" },
  ],
};

// ============================================================================
// 5. MULTI-BRANCH & POS
// ============================================================================
export const MULTI_BRANCH_POS_DATA: CorePillarConfig = {
  id: "multi-branch-pos",
  slug: "pos",
  pillarNumber: 5,
  category: "COMMERCE_RETAIL",
  title: "Multi-Branch & POS Network",
  titleAr: "شبكة الفروع ونقاط البيع المباشرة",
  badge: "Maarif & Gueliz",
  description: "Synchronized boutique inventory across Casablanca Maarif (Youssef Fassi) and Marrakech Gueliz (Salma Bennani), barcode transfers, and ESC/POS integration.",
  descriptionAr: "المزامنة اللحظية لمخزون فروع المعاريف بالدار البيضاء وكليز بمراكش، التحويلات بمسح الباركود، وطباعة الفواتير الحرارية.",
  icon: "Store",
  metrics: [
    { label: "Boutique Sales Today", labelAr: "مبيعات الفروع اليوم", value: "148,200 MAD", change: "+9.4%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Casa Maarif (Youssef Fassi)", labelAr: "فرع المعاريف (يوسف الفاسي)", value: "86,400 MAD", change: "100% Caisse Reconciled", trend: "up", isPositive: true, accent: "amber" },
    { label: "Marrakech Gueliz (Salma Bennani)", labelAr: "فرع كليز (سلمى بناني)", value: "61,800 MAD", change: "Fond de Caisse OK", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Inter-Branch Stock In Transit", labelAr: "تحويلات المخزون بين الفروع", value: "320 Articles", change: "Dual Barcode Verified", trend: "neutral", isPositive: true, accent: "blue" },
  ],
  tabs: [
    { id: "cashiers", label: "Active POS Registers", labelAr: "صناديق البيع المباشر" },
    { id: "transfers", label: "Dual-Approval Stock Transfers", labelAr: "تحويلات المخزون الثنائية" },
    { id: "reconciliation", label: "Shift Closure & Z-Reports", labelAr: "إغلاق الصندوق وتقرير Z" },
    { id: "hardware", label: "ESC/POS & Drawer Diagnostics", labelAr: "فحص الطابعات الحرارية والصندوق" },
  ],
  actions: [
    { id: "new-transfer", label: "Initiate Stock Transfer", labelAr: "بدء تحويل مخزون", variant: "primary" },
    { id: "trigger-z-report", label: "Close Shift & Print Z-Report", labelAr: "إغلاق الوردية وطباعة Z", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "branch", label: "Branch Location", labelAr: "الفرع" },
    { key: "manager", label: "Store Director", labelAr: "مدير الفرع" },
    { key: "registerTotal", label: "Daily Drawer Total", labelAr: "إجمالي الصندوق اليومي" },
    { key: "variance", label: "Cash Variance", labelAr: "فارق الصندوق" },
    { key: "printerStatus", label: "Hardware Status", labelAr: "حالة الطابعة والصندوق" },
  ],
  tableRows: [
    { id: "1", branch: "Casablanca Maarif Flagship", manager: "Youssef Fassi", registerTotal: "86,400 MAD", variance: "0.00 MAD (Parfait)", printerStatus: "ESC/POS ONLINE • RJ11 OK" },
    { id: "2", branch: "Marrakech Gueliz Concept Store", manager: "Salma Bennani", registerTotal: "61,800 MAD", variance: "0.00 MAD (Parfait)", printerStatus: "ESC/POS ONLINE • RJ11 OK" },
    { id: "3", branch: "Laâyoune Central Distribution", manager: "Comptoir Sud", registerTotal: "42,100 MAD", variance: "0.00 MAD (Parfait)", printerStatus: "ESC/POS ONLINE • RJ11 OK" },
  ],
};

// ============================================================================
// 6. MOROCCAN ACCOUNTING & DGI
// ============================================================================
export const MOROCCAN_ACCOUNTING_DATA: CorePillarConfig = {
  id: "moroccan-accounting-dgi",
  slug: "accounting",
  pillarNumber: 6,
  category: "FINANCE_COMPLIANCE",
  title: "Moroccan Accounting & DGI Simpl-TVA",
  titleAr: "المحاسبة المغربية (CGNC) والتصريح الضريبي DGI",
  badge: "CGNC / TVA 20% 14% 10% 7%",
  description: "General ledger compliant with Code Général de Normalisation Comptable, automated TVA calculations with XML export for DGI, and COD reconciliation.",
  descriptionAr: "الدفتر المحاسبي العام المعتمد وفق المخطط المحاسبي المغربي، احتساب الضريبة على القيمة المضافة وتصدير XML لمديرية الضرائب.",
  icon: "Receipt",
  metrics: [
    { label: "TVA Collectée (20% & 14%)", labelAr: "الضريبة المحصلة TVA", value: "3,690,040 MAD", change: "Simpl-TVA Conforme", trend: "neutral", isPositive: true, accent: "emerald" },
    { label: "TVA Déductible sur Achats", labelAr: "الضريبة القابلة للاسترجاع", value: "2,112,000 MAD", change: "Factures ICE Validées", trend: "up", isPositive: true, accent: "amber" },
    { label: "Solde TVA Net à Verser", labelAr: "صافي الضريبة الواجب أداؤها", value: "1,578,040 MAD", change: "Échéance 20 Décembre", trend: "neutral", isPositive: true, accent: "rose" },
    { label: "Attijariwafa 5141 Balance", labelAr: "رصيد بنك التجاري وفا 5141", value: "5,840,200 MAD", change: "Rapprochement 100%", trend: "up", isPositive: true, accent: "emerald" },
  ],
  tabs: [
    { id: "general-ledger", label: "Grand Livre & Balance", labelAr: "دفتر الأستاذ وميزان المراجعة" },
    { id: "tva-declaration", label: "TVA Breakdown (20/14/10/7%)", labelAr: "تفصيل نسب الضريبة TVA" },
    { id: "xml-export", label: "DGI XML EDI Generator", labelAr: "توليد ملف XML لمديرية الضرائب" },
    { id: "opex-tracker", label: "OPEX Ledger (Classe 6)", labelAr: "سجل مصاريف التشغيل الصنف 6" },
  ],
  actions: [
    { id: "generate-dgi-xml", label: "Export DGI Simpl-TVA XML", labelAr: "تصدير XML لـ Simpl-TVA", variant: "primary" },
    { id: "bank-reconcile", label: "Auto-Reconcile Bank 5141", labelAr: "مطابقة بنكية آلية 5141", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "account", label: "Compte CGNC", labelAr: "الحساب المحاسبي" },
    { key: "label", label: "Intitulé du Compte", labelAr: "اسم الحساب" },
    { key: "debit", label: "Débit (MAD)", labelAr: "مدين (درهم)" },
    { key: "credit", label: "Crédit (MAD)", labelAr: "دائن (درهم)" },
    { key: "balance", label: "Solde", labelAr: "الرصيد" },
  ],
  tableRows: [
    { id: "1", account: "5141", label: "Banque Attijariwafa Bank (Courant)", debit: "18,450,200", credit: "12,610,000", balance: "+5,840,200 MAD" },
    { id: "2", account: "5161", label: "Caisse Centrale Sapino Nouaceur", debit: "3,120,000", credit: "2,480,000", balance: "+640,000 MAD" },
    { id: "3", account: "3421", label: "Clients & Encaissements COD", debit: "8,920,000", credit: "8,240,000", balance: "+680,000 MAD" },
    { id: "4", account: "4455", label: "État, TVA Facturée (20%)", debit: "0", credit: "3,690,040", balance: "-3,690,040 MAD" },
    { id: "5", account: "3455", label: "État, TVA Récupérable sur Charges", debit: "2,112,000", credit: "0", balance: "+2,112,000 MAD" },
    { id: "6", account: "7111", label: "Ventes de Marchandises au Maroc", debit: "0", credit: "18,450,200", balance: "-18,450,200 MAD" },
  ],
};

// ============================================================================
// 7. n8n AUTOMATION & WEBHOOKS
// ============================================================================
export const N8N_AUTOMATION_DATA: CorePillarConfig = {
  id: "n8n-automation-webhooks",
  slug: "automation",
  pillarNumber: 7,
  category: "INTELLIGENCE_AUTOMATION",
  title: "n8n Automation & Webhook Engine",
  titleAr: "محرك الأتمتة n8n وربط واجهات الويب هوك",
  badge: "WhatsApp API & WebP Pipeline",
  description: "Autonomous bot flows for WhatsApp Meta API customer confirmations, WebP sample image processing, and webhook monitoring.",
  descriptionAr: "سير العمليات الآلي عبر n8n لتأكيد الطلبات عبر واتساب، معالجة صور الأقمشة WebP وتتبع الويب هوك.",
  icon: "Cpu",
  metrics: [
    { label: "Executions (Last 24h)", labelAr: "العمليات المنفذة (24 ساعة)", value: "8,490 Jobs", change: "99.9% Succès", trend: "up", isPositive: true, accent: "emerald" },
    { label: "WhatsApp Bot Response Time", labelAr: "سرعة رد بوت الواتساب", value: "320 ms", change: "Instant Meta Cloud", trend: "up", isPositive: true, accent: "emerald" },
    { label: "WebP Processed SKUs", labelAr: "الصور المحولة لصيغة WebP", value: "1,240 Images", change: "Compression 78%", trend: "up", isPositive: true, accent: "amber" },
    { label: "Active Webhook Listeners", labelAr: "نقاط الاستقبال النشطة", value: "12 Endpoints", change: "Zero Latency Drop", trend: "neutral", isPositive: true, accent: "blue" },
  ],
  tabs: [
    { id: "workflows", label: "Active Automation Workflows", labelAr: "سير العمليات النشط" },
    { id: "whatsapp", label: "WhatsApp Cloud Bot Logs", labelAr: "سجلات بوت الواتساب" },
    { id: "webp-pipeline", label: "WebP Fabric Image Pipeline", labelAr: "خط معالجة صور الأقمشة" },
    { id: "webhooks", label: "Incoming Webhook Health", labelAr: "صحة استقبال الويب هوك" },
  ],
  actions: [
    { id: "test-webhook", label: "Simulate Webhook Event", labelAr: "تجربة حدث ويب هوك", variant: "primary" },
    { id: "restart-n8n", label: "Restart n8n Worker Pool", labelAr: "إعادة تشغيل عمال n8n", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "workflow", label: "Workflow Name", labelAr: "اسم سير العمل" },
    { key: "trigger", label: "Trigger Event", labelAr: "الحدث المحفز" },
    { key: "execCount", label: "24h Runs", labelAr: "التنفيذ في 24 ساعة" },
    { key: "avgLatency", label: "Avg Latency", labelAr: "متوسط وقت الاستجابة" },
    { key: "status", label: "Status", labelAr: "الحالة" },
  ],
  tableRows: [
    { id: "1", workflow: "WhatsApp Order Confirmation Bot", trigger: "New COD Order (PostgreSQL)", execCount: "1,420", avgLatency: "120 ms", status: "ONLINE" },
    { id: "2", workflow: "WebP Fabric Sample Compression", trigger: "S3 MinIO Upload", execCount: "890", avgLatency: "450 ms", status: "ONLINE" },
    { id: "3", workflow: "PortNet DUM Notification Ingestion", trigger: "HTTPS Webhook (PortNet)", execCount: "14", avgLatency: "45 ms", status: "ONLINE" },
    { id: "4", workflow: "Carrier Remittance EDI Auto-Match", trigger: "Chronopost / Ozon Webhook", execCount: "310", avgLatency: "80 ms", status: "ONLINE" },
  ],
};

// ============================================================================
// 8. B2B WHOLESALE & VIP CRM
// ============================================================================
export const B2B_WHOLESALE_DATA: CorePillarConfig = {
  id: "b2b-wholesale-crm",
  slug: "wholesale",
  pillarNumber: 8,
  category: "COMMERCE_RETAIL",
  title: "B2B Wholesale & VIP Merchant CRM",
  titleAr: "تجارة الجملة B2B وإدارة كبار العملاء",
  badge: "Min 10 pcs / 5 rolls • +25 DHS",
  description: "Wholesale merchants database, tier-pricing engine (+25 DHS margin over wholesale), credit notes (Avoirs), and loyalty rebates.",
  descriptionAr: "قاعدة بيانات تجار الجملة، محرك التسعير بفارق 25 درهم عن التجزئة، كمبيالات الائتمان ومكافآت الولاء.",
  icon: "Building2",
  metrics: [
    { label: "Active Wholesale Merchants", labelAr: "تجار الجملة المعتمدون", value: "184 Grossistes", change: "+16 Nouveaux", trend: "up", isPositive: true, accent: "emerald" },
    { label: "B2B Revenue (MTD)", labelAr: "مبيعات الجملة هذا الشهر", value: "11,820,000 MAD", change: "+16.2%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Minimum Wholesale Volume", labelAr: "الحد الأدنى للطلبيات", value: "10 Pcs / 5 Rolls", change: "Règle Stricte", trend: "neutral", isPositive: true, accent: "amber" },
    { label: "Outstanding B2B Credit (3421)", labelAr: "ائتمان التجار الجاري", value: "2,450,000 MAD", change: "94% Recouvert à 30j", trend: "up", isPositive: true, accent: "blue" },
  ],
  tabs: [
    { id: "merchants", label: "Approved Merchants Directory", labelAr: "دليل التجار المعتمدين" },
    { id: "pricing-tier", label: "Tier-Pricing Engine (+25 DHS)", labelAr: "محرك التسعير المدرج" },
    { id: "credit-limits", label: "Credit Notes & Aging (3421)", labelAr: "حدود الائتمان والكمبيالات" },
    { id: "loyalty", label: "Volume Loyalty Rebates", labelAr: "حوافز حجم المشتريات" },
  ],
  actions: [
    { id: "onboard-merchant", label: "Onboard Approved Wholesaler", labelAr: "تسجيل تاجر جملة معتمد", variant: "primary" },
    { id: "issue-credit-note", label: "Issue Credit Note (Avoir)", labelAr: "إصدار إشعار دائن (أفوار)", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "merchant", label: "Merchant Company", labelAr: "اسم التاجر / الشركة" },
    { key: "city", label: "City & Hub", labelAr: "المدينة" },
    { key: "volumeTier", label: "Pricing Tier", labelAr: "فئة السعر" },
    { key: "creditBalance", label: "Open Credit", labelAr: "الائتمان الممنوح" },
    { key: "paymentTerms", label: "Payment Terms", labelAr: "أجل السداد" },
  ],
  tableRows: [
    { id: "1", merchant: "Comptoir Sahraoui du Tissu SARL", city: "Laâyoune (Grand Marché)", volumeTier: "TIER-A (VIP Gros)", creditBalance: "480,000 MAD", paymentTerms: "30 Jours Fin de Mois" },
    { id: "2", merchant: "Tissus El Fassi & Frères", city: "Fès (Médina)", volumeTier: "TIER-B (Semi-Gros)", creditBalance: "220,000 MAD", paymentTerms: "15 Jours Comptant" },
    { id: "3", merchant: "Établissements Oued Ed-Dahab", city: "Dakhla", volumeTier: "TIER-A (VIP Gros)", creditBalance: "650,000 MAD", paymentTerms: "45 Jours Garanti" },
    { id: "4", merchant: "Makhzen Atlas Textile", city: "Marrakech (Bab Doukkala)", volumeTier: "TIER-B (Semi-Gros)", creditBalance: "180,000 MAD", paymentTerms: "30 Jours" },
  ],
};

// ============================================================================
// 9. HR & MOROCCAN PAYROLL
// ============================================================================
export const HR_PAYROLL_DATA: CorePillarConfig = {
  id: "hr-moroccan-payroll",
  slug: "hr",
  pillarNumber: 9,
  category: "OPERATIONS_SECURITY",
  title: "HR & Moroccan Payroll Compliance",
  titleAr: "الموارد البشرية وكشوف الأجور المغربية (CNSS/IR)",
  badge: "CNSS / AMO / IR / Commissions",
  description: "Employees directory, automated commissions calculator for tracking agents (Widad Belaaissoui), CNSS/AMO contributions, and salary slips.",
  descriptionAr: "سجل الموظفين، حاسبة عمولات فرق التتبع بناءً على الطلبات المسلمة، واقتطاعات الضمان الاجتماعي والضريبة على الدخل.",
  icon: "Users",
  metrics: [
    { label: "Active Holding Workforce", labelAr: "إجمالي موظفي المجموعة", value: "84 Employés", change: "100% Déclarés CNSS", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Monthly Gross Payroll", labelAr: "كتلة الأجور الشهرية الإجمالية", value: "1,620,000 MAD", change: "Classe 6171", trend: "neutral", isPositive: true, accent: "amber" },
    { label: "Tracking Commissions (Livré)", labelAr: "عمولات فريق التتبع (المسلمات)", value: "148,500 MAD", change: "Objectif 92% Dépassé", trend: "up", isPositive: true, accent: "emerald" },
    { label: "CNSS & AMO Contributions", labelAr: "اشتراكات الضمان الصحي CNSS", value: "341,820 MAD", change: "Bordereau Télé-déclaré", trend: "neutral", isPositive: true, accent: "blue" },
  ],
  tabs: [
    { id: "directory", label: "Employees Master Directory", labelAr: "دليل الموظفين الشامل" },
    { id: "commissions", label: "Agent Commissions (Widad B.)", labelAr: "عمولات وكلاء التتبع" },
    { id: "pay-slips", label: "Bulletins de Paie & IR", labelAr: "كشوف الرواتب والضريبة على الدخل" },
    { id: "cnss", label: "CNSS Tele-Declaration Damancom", labelAr: "تصريحات ضمانكم CNSS" },
  ],
  actions: [
    { id: "run-payroll", label: "Generate Monthly Payroll Batch", labelAr: "توليد كشوف أجور الشهر", variant: "primary" },
    { id: "export-damancom", label: "Export Damancom CNSS EDI", labelAr: "تصدير ملف ضمانكم", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "name", label: "Employee Name", labelAr: "اسم الموظف" },
    { key: "role", label: "Position", labelAr: "الوظيفة" },
    { key: "baseSalary", label: "Base Salary", labelAr: "الراتب الأساسي" },
    { key: "commission", label: "Commissions (Livré)", labelAr: "عمولة التوصيل الناجح" },
    { key: "netPay", label: "Net Payable", labelAr: "صافي الأجر" },
  ],
  tableRows: [
    { id: "1", name: "Widad Belaaissoui", role: "Superviseur Suivi & Confirmations", baseSalary: "8,500 MAD", commission: "+6,450 MAD (820 Livrés)", netPay: "13,820 MAD" },
    { id: "2", name: "Youssef Fassi", role: "Directeur Boutique Maarif", baseSalary: "12,000 MAD", commission: "+4,200 MAD (Bonus CA)", netPay: "14,890 MAD" },
    { id: "3", name: "Salma Bennani", role: "Directrice Boutique Gueliz", baseSalary: "11,500 MAD", commission: "+3,800 MAD (Bonus CA)", netPay: "13,950 MAD" },
    { id: "4", name: "Maître Brahim T.", role: "Chef d'Atelier Tissage Sapino", baseSalary: "14,000 MAD", commission: "+2,500 MAD (Zero Déchets)", netPay: "15,120 MAD" },
  ],
};

// ============================================================================
// 10. AI PREDICTIVE ENGINE
// ============================================================================
export const AI_PREDICTIVE_DATA: CorePillarConfig = {
  id: "ai-predictive-engine",
  slug: "predictive",
  pillarNumber: 10,
  category: "INTELLIGENCE_AUTOMATION",
  title: "AI Predictive Engine & What-If Simulator",
  titleAr: "محرك الذكاء الاصطناعي التنبؤي ومحاكي السيناريوهات",
  badge: "Ramadan Surge • ROAS Radar",
  description: "Dynamic ad budget simulator, seasonal demand forecasting for Ramadan & Eid surges, and automated ROAS drop anomaly detection.",
  descriptionAr: "محاكي الميزانية الإعلانية، التنبؤ بطلب مواسم الأعياد ورمضان، ورادار الكشف عن تراجع العائد الإعلاني.",
  icon: "Brain",
  metrics: [
    { label: "Overall Predicted ROAS", labelAr: "عائد الإنفاق الإعلاني المتوقع", value: "5.3x ROAS", change: "+0.4x vs Baseline", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Ramadan Stock Surge Buffer", labelAr: "احتياطي موسم رمضان القادم", value: "+45% Requis", change: "Lancement Ningbo J-60", trend: "up", isPositive: true, accent: "amber" },
    { label: "Detected Margin Anomalies", labelAr: "فروق الهوامش المرصودة", value: "0 Anomalies", change: "Surveillance Active", trend: "neutral", isPositive: true, accent: "emerald" },
    { label: "AI Projected Net Lift", labelAr: "الربح الإضافي المتوقع للمحاكي", value: "+740,000 MAD", change: "Avec +150k MAD Ad Spend", trend: "up", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "simulator", label: "What-If Ad Budget Simulator", labelAr: "محاكي الميزانية الإعلانية" },
    { id: "seasonal", label: "Ramadan & Eid Surge Curves", labelAr: "منحنى طلب رمضان والأعياد" },
    { id: "anomalies", label: "Anomaly Radar Warnings", labelAr: "رادار التنبيهات الذكية" },
    { id: "copilot", label: "AI Executive Copilot Brief", labelAr: "المساعد التنفيذي الذكي" },
  ],
  actions: [
    { id: "recalculate-sim", label: "Run Monte Carlo Forecast", labelAr: "تشغيل محاكاة مونت كارلو", variant: "primary" },
    { id: "trigger-reorder", label: "Approve AI Pre-Order Plan", labelAr: "اعتماد خطة التوريد الاستباقي", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "campaign", label: "Ad Channel & Brand", labelAr: "القناة الإعلانية والعلامة" },
    { key: "currentSpend", label: "Current Ad Spend", labelAr: "الإنفاق الحالي" },
    { key: "aiRecommended", label: "AI Optimized Spend", labelAr: "الإنفاق الموصى به" },
    { key: "projectedRoas", label: "Projected ROAS", labelAr: "عائد الإعلان المتوقع" },
    { key: "action", label: "Prescribed Action", labelAr: "الإجراء الموصى به" },
  ],
  tableRows: [
    { id: "1", campaign: "Meta Ads (MLAHFNA Voiles Soie)", currentSpend: "450,000 MAD", aiRecommended: "560,000 MAD", projectedRoas: "5.8x", action: "SCALE_BUDGET (+24%)" },
    { id: "2", campaign: "TikTok Ads (Muqam 5-Pack Pulls)", currentSpend: "220,000 MAD", aiRecommended: "290,000 MAD", projectedRoas: "6.2x", action: "SCALE_BUDGET (+31%)" },
    { id: "3", campaign: "Meta Ads (Sabr Luxury Perfumes)", currentSpend: "140,000 MAD", aiRecommended: "140,000 MAD", projectedRoas: "4.9x", action: "MAINTAIN_BUDGET" },
    { id: "4", campaign: "Google Search (B2B Wholesale)", currentSpend: "85,000 MAD", aiRecommended: "110,000 MAD", projectedRoas: "7.1x", action: "EXPAND_KEYWORDS" },
  ],
};

// ============================================================================
// 11. CYBERSECURITY & BLOCKCHAIN
// ============================================================================
export const CYBERSECURITY_BLOCKCHAIN_DATA: CorePillarConfig = {
  id: "cybersecurity-blockchain",
  slug: "security",
  pillarNumber: 11,
  category: "OPERATIONS_SECURITY",
  title: "Cybersecurity & Blockchain Audit Vault",
  titleAr: "الأمن السيبراني وسجل البلوك تشين المالي",
  badge: "SHA-256 Ledger • Honeypot Active",
  description: "Tamper-proof financial ledger, honeypot intrusion detection, RBAC zero-trust enforcement, and IP whitelisting for ERP administrators.",
  descriptionAr: "دفتر الحسابات المشفر غير القابل للتلاعب، رصد مصائد الاختراق، جدار الحماية الصفري وتأمين عناوين IP.",
  icon: "ShieldAlert",
  metrics: [
    { label: "Blockchain Verified Blocks", labelAr: "الكتل المالية الموثقة", value: "48,921 Blocs", change: "Zero Invalidation", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Honeypot Intrusions Blocked", labelAr: "محاولات التسلل المعترضة", value: "14 Tentatives", change: "IP Bannies Automatiquement", trend: "down", isPositive: true, accent: "rose" },
    { label: "Zero-Trust RBAC Score", labelAr: "مؤشر الأمان الصفري RBAC", value: "100 / 100", change: "Clearance OMEGA-1", trend: "neutral", isPositive: true, accent: "emerald" },
    { label: "Audit Log Hash Integrity", labelAr: "سلامة تشفير سجل التدقيق", value: "SHA-256 Valid", change: "Inviolabilité Prouvée", trend: "up", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "blockchain", label: "Immutable Financial Ledger", labelAr: "سجل البلوك تشين المالي" },
    { id: "honeypot", label: "Honeypot Route Alarms (/vault)", labelAr: "مصيدة الاختراق Honeypot" },
    { id: "access-logs", label: "Real-Time Operator Audit", labelAr: "سجلات دخول المشغلين" },
    { id: "ip-whitelist", label: "Whitelisted Executive IPs", labelAr: "عناوين IP المعتمدة للإدارة" },
  ],
  actions: [
    { id: "verify-blockchain", label: "Audit Ledger Hashes", labelAr: "فحص تجزئة البلوك تشين", variant: "primary" },
    { id: "flush-honeypot", label: "Ban All Suspicious CIDR Subnets", labelAr: "حظر نطاقات IP المشبوهة", variant: "danger" },
  ],
  tableHeaders: [
    { key: "block", label: "Block #", labelAr: "رقم الكتلة" },
    { key: "timestamp", label: "Timestamp", labelAr: "التوقيت" },
    { key: "entity", label: "Entity Involved", labelAr: "الكيان" },
    { key: "hash", label: "SHA-256 Hash", labelAr: "تشفير الهاش" },
    { key: "state", label: "Cryptographic State", labelAr: "الحالة التشفيرية" },
  ],
  tableRows: [
    { id: "1", block: "#48921", timestamp: "10:20:15", entity: "Zhejiang Silk Export Co.", hash: "0x8f2b19aa94c0382a...c914", state: "SMART_CONTRACT_VERIFIED" },
    { id: "2", block: "#48920", timestamp: "09:45:00", entity: "Attijariwafa Bank 5141", hash: "0x3a19e840d210984a...11ce", state: "SMART_CONTRACT_VERIFIED" },
    { id: "3", block: "#48919", timestamp: "08:12:30", entity: "Chronopost COD Remittance", hash: "0x77dea099184ba332...ff01", state: "SMART_CONTRACT_VERIFIED" },
  ],
};

// ============================================================================
// 12. MULTI-BRAND HOLDING MANAGEMENT
// ============================================================================
export const MULTI_BRAND_HOLDING_DATA: CorePillarConfig = {
  id: "multi-brand-holding",
  slug: "holding",
  pillarNumber: 12,
  category: "EXECUTIVE_HOLDING",
  title: "Multi-Brand Holding Governance",
  titleAr: "إدارة الحافظة الاستثمارية والعلامات التجارية",
  badge: "7 Strategic Brands",
  description: "Unified or isolated management for MLAHFNA, Le Reem, Sabr, Arzi, Muqam (Selham & sweaters 5-pack for 199 MAD), Dôu, and Cervid.",
  descriptionAr: "الإدارة الاستراتيجية الموحدة لجميع علامات المجموعة القابضة: ملاحفنا، لوريم، صبر، أرزي، مقام، ضوء، وسيرفيد.",
  icon: "Boxes",
  metrics: [
    { label: "Active Holding Brands", labelAr: "العلامات التجارية النشطة", value: "7 Marques", change: "100% Détenues à 100%", trend: "neutral", isPositive: true, accent: "emerald" },
    { label: "Consolidated Brand Margin", labelAr: "متوسط هامش العلامات", value: "32.8%", change: "+3.4%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Muqam Winter Surge Pack", labelAr: "عرض مقام شتاء (5 بـ 199 درهم)", value: "3,100 Packs", change: "Top Ventes Volume", trend: "up", isPositive: true, accent: "amber" },
    { label: "Shared Logistics Synergy", labelAr: "وفر الخدمات اللوجستية المشتركة", value: "480,000 MAD", change: "Mutualisation Camions", trend: "up", isPositive: true, accent: "blue" },
  ],
  tabs: [
    { id: "brands-portfolio", label: "Brands Portfolio & P&L", labelAr: "محفظة العلامات والأرباح" },
    { id: "synergies", label: "Shared Warehousing & Fleet", labelAr: "التخزين والشحن المشترك" },
    { id: "catalog-sync", label: "Multi-Catalog Master Index", labelAr: "فهرس المنتجات الموحد" },
    { id: "brand-equity", label: "Brand Equity & Valuation", labelAr: "تقييم الأصول المعنوية" },
  ],
  actions: [
    { id: "launch-brand", label: "Register New Sub-Brand", labelAr: "إطلاق علامة تجارية فرعية", variant: "primary" },
    { id: "transfer-assets", label: "Inter-Company Fund Transfer", labelAr: "تحويل مالي بين الشركات", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "brand", label: "Brand Name", labelAr: "اسم العلامة" },
    { key: "industry", label: "Core Category", labelAr: "القطاع والمنتجات" },
    { key: "topSku", label: "Flagship Hero SKU", labelAr: "المنتج الأكثر مبيعاً" },
    { key: "revenueMad", label: "Revenue (MTD)", labelAr: "المبيعات الشهرية" },
    { key: "margin", label: "Net Margin", labelAr: "الهامش الصافي" },
  ],
  tableRows: [
    { id: "1", brand: "MLAHFNA", industry: "Sahraoui Luxury Voiles & Fabrics", topSku: "Mlahfa Soie Sahara Rouge", revenueMad: "11,840,000 MAD", margin: "28.4%" },
    { id: "2", brand: "Muqam", industry: "Selham & Men's Knitwear", topSku: "Pack 5x Pulls Jacquard (199 MAD)", revenueMad: "1,480,200 MAD", margin: "26.5%" },
    { id: "3", brand: "Le Reem", industry: "Artisanal Desert Leather Footwear", topSku: "Babouche Cuir Sahraoui Gold", revenueMad: "2,150,000 MAD", margin: "32.1%" },
    { id: "4", brand: "Sabr", industry: "High-End Oriental Oud & Perfumes", topSku: "Extrait de Parfum Oud Royal 100ml", revenueMad: "1,620,000 MAD", margin: "44.0%" },
    { id: "5", brand: "Arzi", industry: "Cedar Wood Handcrafted Decor", topSku: "Coffrets Cèdre Gravés Calligraphie", revenueMad: "720,000 MAD", margin: "36.0%" },
    { id: "6", brand: "Dôu", industry: "Smart Lighting & Neon Accents", topSku: "Bandeau LED Ambiance Riad", revenueMad: "430,000 MAD", margin: "24.2%" },
    { id: "7", brand: "Cervid", industry: "Travel & Luggage Leathergoods", topSku: "Sac de Voyage Cuir Pleine Fleur", revenueMad: "210,000 MAD", margin: "38.5%" },
  ],
};

// ============================================================================
// 13. ADTECH & MEDIA BUYING
// ============================================================================
export const ADTECH_MEDIA_BUYING_DATA: CorePillarConfig = {
  id: "adtech-media-buying",
  slug: "adtech",
  pillarNumber: 13,
  category: "INTELLIGENCE_AUTOMATION",
  title: "AdTech & Media Buying Control",
  titleAr: "التكنولوجيا الإعلانية وإدارة الحملات الرقمية",
  badge: "Meta & TikTok API Sync",
  description: "Meta Marketing API synchronization, TikTok Pixel tracking, real-time blended ROAS tracking, and UTM campaign builder.",
  descriptionAr: "المزامنة المباشرة مع إعلانات ميتا وتيك توك، تتبع بيكسل، احتساب العائد الإعلاني ومولد روابط UTM.",
  icon: "Megaphone",
  metrics: [
    { label: "Consolidated Ad Spend", labelAr: "إجمالي الإنفاق الإعلاني", value: "919,700 MAD", change: "Budget Optimisé", trend: "neutral", isPositive: true, accent: "amber" },
    { label: "Blended Holding ROAS", labelAr: "متوسط العائد الإعلاني الإجمالي", value: "5.3x ROAS", change: "+0.4x vs M-1", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Cost Per Acquisition (CPA)", labelAr: "تكلفة اكتساب الطلب CPA", value: "42.50 MAD", change: "-8.4 MAD", trend: "down", isPositive: true, accent: "emerald" },
    { label: "Attributed E-Com Revenue", labelAr: "الإيرادات المحققة من الإعلانات", value: "4,874,410 MAD", change: "48h Conversion Window", trend: "up", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "campaigns", label: "Live Meta & TikTok Campaigns", labelAr: "الحملات الإعلانية الحية" },
    { id: "creatives", label: "Creative Fatigue & CTR Monitor", labelAr: "مراقبة الإعلانات ونسبة النقر" },
    { id: "utm-builder", label: "UTM Tag Generator", labelAr: "مولد روابط التتبع UTM" },
    { id: "pixel-health", label: "Conversions API (CAPI) Status", labelAr: "حالة واجهة التحويلات CAPI" },
  ],
  actions: [
    { id: "sync-apis", label: "Force Refresh Ad APIs", labelAr: "تحديث بيانات المنصات الإعلانية", variant: "primary" },
    { id: "pause-fatigued", label: "Auto-Pause Low ROAS Ads (<3x)", labelAr: "إيقاف الإعلانات الضعيفة", variant: "danger" },
  ],
  tableHeaders: [
    { key: "name", label: "Campaign Name", labelAr: "اسم الحملة" },
    { key: "platform", label: "Platform", labelAr: "المنصة" },
    { key: "spend", label: "Spend", labelAr: "المصروف" },
    { key: "revenue", label: "Revenue", labelAr: "الإيراد" },
    { key: "roas", label: "ROAS", labelAr: "العائد" },
  ],
  tableRows: [
    { id: "1", name: "[SCALE] Mlahfa Sahara Royale - Video CBO", platform: "Meta Ads (IG/FB)", spend: "380,000 MAD", revenue: "2,280,000 MAD", roas: "6.0x" },
    { id: "2", name: "[PROMO] Muqam Sweaters 5-Pack for 199", platform: "TikTok Spark Ads", spend: "220,000 MAD", revenue: "1,364,000 MAD", roas: "6.2x" },
    { id: "3", name: "[LUXE] Sabr Oud Royal - High Value Carousel", platform: "Meta Ads (IG)", spend: "140,000 MAD", revenue: "686,000 MAD", roas: "4.9x" },
    { id: "4", name: "[RETARGETING] Abandoned Cart Sahara 48h", platform: "Meta Ads (CAPI)", spend: "95,000 MAD", revenue: "541,500 MAD", roas: "5.7x" },
  ],
};

// ============================================================================
// 14. OMNICHANNEL HELPDESK
// ============================================================================
export const OMNICHANNEL_HELPDESK_DATA: CorePillarConfig = {
  id: "customer-service-pos",
  slug: "omnichannel",
  pillarNumber: 14,
  category: "COMMERCE_RETAIL",
  title: "Unified Omnichannel Customer Service & Sales Points",
  titleAr: "خدمة العملاء ونقاط البيع الموحدة (Omnichannel & POS)",
  badge: "WhatsApp, IG, FB & TikTok SLA < 2 min",
  description: "Unified WhatsApp, Instagram Direct, Facebook Messenger, TikTok Shop, and in-store POS inquiries, rapid dispute resolution, and automated Darija AI responses.",
  descriptionAr: "خدمة عملاء ونقاط بيع موحدة عبر واتساب، إنستغرام، فيسبوك ماسنجر، تيك توك شوب، ونقاط البيع الحضورية، مع الرد الآلي وتجميع بيانات الطلبيات بالدارجة المغربية.",
  icon: "Headphones",
  metrics: [
    { label: "Active WhatsApp Tickets", labelAr: "تذاكر واتساب المفتوحة", value: "24 Tickets", change: "SLA Résolution 8 min", trend: "down", isPositive: true, accent: "emerald" },
    { label: "Customer Satisfaction (CSAT)", labelAr: "مؤشر رضا العملاء", value: "98.2%", change: "+1.4%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "First Contact Resolution", labelAr: "الحل من التواصل الأول", value: "91.5%", change: "Standard Atteint", trend: "up", isPositive: true, accent: "blue" },
    { label: "Escalated Delivery Issues", labelAr: "تأخيرات التوصيل المعالجة", value: "6 Cas", change: "Reroutage Express Ozon", trend: "down", isPositive: true, accent: "amber" },
  ],
  tabs: [
    { id: "inbox", label: "Unified WhatsApp Inbox", labelAr: "صندوق الوارد الموحد" },
    { id: "complaints", label: "Delivery Disputes & Exchanges", labelAr: "الشكاوى وطلبات الاستبدال" },
    { id: "canned", label: "Darija Smart Quick Replies", labelAr: "الردود السريعة بالدارجة" },
    { id: "agents", label: "Support Agent Performance", labelAr: "أداء ممثلي الدعم" },
  ],
  actions: [
    { id: "assign-ticket", label: "Auto-Assign Urgent Tickets", labelAr: "توزيع آلي للتذاكر العاجلة", variant: "primary" },
    { id: "send-broadcast", label: "Broadcast WhatsApp Update", labelAr: "إرسال إشعار جماعي", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "ticket", label: "Ticket #", labelAr: "رقم التذكرة" },
    { key: "customer", label: "Customer & Channel", labelAr: "العميل والقناة" },
    { key: "topic", label: "Issue Category", labelAr: "موضوع الشكوى" },
    { key: "agent", label: "Assigned Specialist", labelAr: "المسؤول" },
    { key: "status", label: "Status", labelAr: "الحالة" },
  ],
  tableRows: [
    { id: "1", ticket: "TCK-4819", customer: "Fatima E. (WhatsApp +212 661-***)", topic: "Confirmation Changement d'Adresse", agent: "Kenza M.", status: "RESOLVED" },
    { id: "2", ticket: "TCK-4820", customer: "Hassan D. (Instagram @hassan_d)", topic: "Disponibilité Pack Muqam Sweaters", agent: "Samir B.", status: "IN_PROGRESS" },
    { id: "3", ticket: "TCK-4821", customer: "Laila R. (WhatsApp +212 672-***)", topic: "Suivi Colis Ozon Retardé (+24h)", agent: "Kenza M.", status: "ESCALATED" },
  ],
};

// ============================================================================
// 15. ASSET & INFRASTRUCTURE MANAGEMENT
// ============================================================================
export const ASSET_INFRASTRUCTURE_DATA: CorePillarConfig = {
  id: "asset-infrastructure",
  slug: "assets",
  pillarNumber: 15,
  category: "OPERATIONS_SECURITY",
  title: "Asset & Infrastructure Management",
  titleAr: "إدارة الأصول الرأسمالية والبنية التحتية",
  badge: "128GB VPS • Fleet • Looms",
  description: "Tracking industrial loom equipment, warehouse vehicle fleet, IT dedicated server licenses (128GB VPS at 7,000 DH/yr), and Docker health.",
  descriptionAr: "تتبع آلات النسيج الصناعية، أسطول السيارات والشاحنات، تراخيص الخوادم (128GB VPS بـ 7000 درهم سنوياً) وحاويات دوكر.",
  icon: "Server",
  metrics: [
    { label: "Fixed Capital Assets (Classe 2)", labelAr: "إجمالي الأصول الثابتة", value: "12,450,000 MAD", change: "Amortissement Linéaire", trend: "neutral", isPositive: true, accent: "emerald" },
    { label: "Dedicated Cloud Server (128GB)", labelAr: "سيرفر البنية السحابية 128GB", value: "7,000 DH / an", change: "99.99% Uptime", trend: "up", isPositive: true, accent: "blue" },
    { label: "Company Fleet Commercial Vehicles", labelAr: "شاحنات وسيارات الأسطول", value: "18 Véhicules", change: "Tous Géolocalisés", trend: "neutral", isPositive: true, accent: "amber" },
    { label: "Industrial Weaving Looms", labelAr: "أنوال النسيج الصناعية", value: "12 Métiers", change: "Maintenance Préventive OK", trend: "up", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "equipment", label: "Industrial Looms & Machinery", labelAr: "آلات النسيج والماكينات" },
    { id: "fleet-assets", label: "Fleet Vehicles & Insurance", labelAr: "المركبات والتأمينات" },
    { id: "it-infra", label: "Cloud VPS & Docker Infrastructure", labelAr: "الخوادم وحاويات دوكر" },
    { id: "depreciation", label: "Amortization Table (CGNC 28)", labelAr: "جدول الإهلاك المحاسبي" },
  ],
  actions: [
    { id: "schedule-maint", label: "Log Preventive Maintenance", labelAr: "جدولة صيانة دورية", variant: "primary" },
    { id: "renew-license", label: "Verify Cloud VPS License", labelAr: "تجديد ترخيص الخادم", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "asset", label: "Asset Description", labelAr: "وصف الأصل" },
    { key: "category", label: "CGNC Classification", labelAr: "التصنيف المحاسبي" },
    { key: "acquisitionCost", label: "Initial Value", labelAr: "قيمة الاقتناء" },
    { key: "netBookValue", label: "Net Book Value (VNA)", labelAr: "القيمة الصافية VNA" },
    { key: "condition", label: "Operational State", labelAr: "الحالة التشغيلية" },
  ],
  tableRows: [
    { id: "1", asset: "Métier à Tisser Jacquard Automatique #01", category: "2332 Matériel & Outillage", acquisitionCost: "850,000 MAD", netBookValue: "680,000 MAD", condition: "EXCELLENT" },
    { id: "2", asset: "Fourgonnette Renault Master (Tanger-Casa)", category: "2340 Matériel de Transport", acquisitionCost: "340,000 MAD", netBookValue: "238,000 MAD", condition: "EN SERVICE" },
    { id: "3", asset: "Cluster VPS Dédié 128GB RAM (Production)", category: "IT Infrastructure", acquisitionCost: "7,000 MAD/an", netBookValue: "OpEx Récurrent", condition: "UPTIME 99.99%" },
    { id: "4", asset: "Chariot Élévateur Électrique Entrepôt", category: "2332 Matériel Entrepôt", acquisitionCost: "190,000 MAD", netBookValue: "152,000 MAD", condition: "EXCELLENT" },
  ],
};

// ============================================================================
// 16. BUSINESS INTELLIGENCE (BI)
// ============================================================================
export const BUSINESS_INTELLIGENCE_DATA: CorePillarConfig = {
  id: "business-intelligence-bi",
  slug: "bi",
  pillarNumber: 16,
  category: "EXECUTIVE_HOLDING",
  title: "Business Intelligence & Cohort Analytics",
  titleAr: "ذكاء الأعمال وتحليلات أداء المجموعات",
  badge: "12-Month Cohorts & Profit Matrix",
  description: "Customer retention cohort analysis, Moroccan geographic delivery success heatmaps, and product profitability SKU matrix.",
  descriptionAr: "تحليل الاحتفاظ بالعملاء عبر 12 شهراً، خرائط نجاح التوصيل في مدن المغرب، ومصفوفة ربحية المنتجات.",
  icon: "LineChart",
  metrics: [
    { label: "12-Month Repeat Purchase Rate", labelAr: "نسبة تكرار الشراء السنوي", value: "68.4%", change: "+5.1%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Customer Lifetime Value (LTV)", labelAr: "القيمة الدائمة للعميل LTV", value: "2,840 MAD", change: "Cohort 2026", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Average Delivery Time National", labelAr: "متوسط وقت التوصيل الوطني", value: "24.6 Heures", change: "-4.2h vs 2025", trend: "down", isPositive: true, accent: "amber" },
    { label: "Top Margin SKU Contribution", labelAr: "مساهمة المنتجات الأكثر ربحية", value: "48.2%", change: "Atlas Velvet & Muqam", trend: "up", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "cohorts", label: "12-Month Retention Cohorts", labelAr: "مجموعات الاحتفاظ بالعملاء" },
    { id: "geo-heatmap", label: "Morocco Delivery Success Map", labelAr: "خريطة نجاح التوصيل الإقليمي" },
    { id: "profit-matrix", label: "SKU Margin & Velocity Matrix", labelAr: "مصفوفة هامش وسرعة المنتجات" },
    { id: "forecasting", label: "Predictive Seasonal Projections", labelAr: "التوقعات الموسمية المستقبلية" },
  ],
  actions: [
    { id: "export-bi", label: "Export Full BI Data Deck", labelAr: "تصدير حزمة التقارير التحليلية", variant: "primary" },
    { id: "recalculate-cohorts", label: "Rebuild Cohort Matrix", labelAr: "إعادة بناء مصفوفة المجموعات", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "region", label: "Moroccan Economic Region", labelAr: "الجهة الاقتصادية" },
    { key: "salesVolume", label: "Sales Volume", labelAr: "حجم المبيعات" },
    { key: "deliverySuccess", label: "Delivery Rate", labelAr: "نسبة التسليم الناجح" },
    { key: "avgTransitTime", label: "Transit Hours", labelAr: "مدة الشحن" },
    { key: "codRecovery", label: "COD Recovery Speed", labelAr: "سرعة تحصيل الأموال" },
  ],
  tableRows: [
    { id: "1", region: "Casablanca-Settat", salesVolume: "9,240,000 MAD", deliverySuccess: "96.9%", avgTransitTime: "14h", codRecovery: "1.2 Jours" },
    { id: "2", region: "Tanger-Tétouan-Al Hoceïma", salesVolume: "4,120,000 MAD", deliverySuccess: "95.2%", avgTransitTime: "18h", codRecovery: "1.8 Jours" },
    { id: "3", region: "Laâyoune-Sakia El Hamra", salesVolume: "1,850,000 MAD", deliverySuccess: "94.1%", avgTransitTime: "36h", codRecovery: "2.4 Jours" },
    { id: "4", region: "Marrakech-Safi", salesVolume: "1,640,000 MAD", deliverySuccess: "95.9%", avgTransitTime: "20h", codRecovery: "1.5 Jours" },
    { id: "5", region: "Souss-Massa (Agadir)", salesVolume: "1,120,000 MAD", deliverySuccess: "95.6%", avgTransitTime: "22h", codRecovery: "1.9 Jours" },
  ],
};

// ============================================================================
// 17. LEGAL & CONTRACTS VAULT
// ============================================================================
export const LEGAL_CONTRACTS_DATA: CorePillarConfig = {
  id: "legal-contracts-vault",
  slug: "legal",
  pillarNumber: 17,
  category: "FINANCE_COMPLIANCE",
  title: "Legal & Corporate Contracts Vault",
  titleAr: "خزينة العقود والوثائق القانونية للشركات",
  badge: "ICE: 003189240000084 • OMPIC",
  description: "Corporate registry docs (ICE, RC Casablanca, Sahara regional tax exemption certificates), international supplier contracts, and OMPIC trademark protection.",
  descriptionAr: "السجل التجاري، المعرف الموحد للمقاولات ICE، شهادات الإعفاء الضريبي للأقاليم الجنوبية، وحماية العلامات التجارية OMPIC.",
  icon: "FileCheck",
  metrics: [
    { label: "Company Legal ICE", labelAr: "المعرف الموحد للمقاولة ICE", value: "003189240000084", change: "MLAHFNA SARL AU", trend: "neutral", isPositive: true, accent: "emerald" },
    { label: "Registre du Commerce (RC)", labelAr: "السجل التجاري بالدار البيضاء", value: "RC Casa #584912", change: "Tribunal de Commerce", trend: "neutral", isPositive: true, accent: "blue" },
    { label: "Sahara Tax Exemption Status", labelAr: "شهادة الإعفاء للأقاليم الجنوبية", value: "100% Conforme", change: "Articles CGI Exonérés", trend: "up", isPositive: true, accent: "amber" },
    { label: "OMPIC Protected Trademarks", labelAr: "العلامات المحمية لدى OMPIC", value: "7 Marques", change: "Protection 10 Ans", trend: "neutral", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "registry", label: "Statuts & Corporate Registries", labelAr: "النظام الأساسي والسجلات" },
    { id: "sahara-tax", label: "Provinces du Sud Tax Exemption", labelAr: "إعفاءات أقاليم الصحراء الضريبية" },
    { id: "agreements", label: "China Supplier Master Agreements", labelAr: "عقود التوريد الدولية" },
    { id: "ompic", label: "OMPIC Trademark Filings", labelAr: "شهادات الملكية الفكرية OMPIC" },
  ],
  actions: [
    { id: "download-model-j", label: "Download Extrait Modèle J", labelAr: "تحميل النموذج J للسجل التجاري", variant: "primary" },
    { id: "verify-exemption", label: "Inspect DGI Tax Clearance", labelAr: "معاينة براءة الذمة الضريبية", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "docName", label: "Official Document", labelAr: "اسم الوثيقة الرسمية" },
    { key: "authority", label: "Issuing Authority", labelAr: "الجهة المصدرة" },
    { key: "number", label: "Registration #", labelAr: "رقم التسجيل" },
    { key: "validUntil", label: "Validity", labelAr: "الصلاحية" },
    { key: "status", label: "Compliance State", labelAr: "حالة المطابقة" },
  ],
  tableRows: [
    { id: "1", docName: "Extrait du Registre de Commerce (Modèle J)", authority: "Tribunal de Commerce Casablanca", number: "RC 584912", validUntil: "Permanent (À jour)", status: "ACTIF" },
    { id: "2", docName: "Certificat d'Identifiant Fiscal & ICE", authority: "Direction Générale des Impôts", number: "ICE 003189240000084", validUntil: "Permanent", status: "ACTIF" },
    { id: "3", docName: "Attestation Fiscale Régionale (Laâyoune)", authority: "DGI Direction Régionale Sud", number: "EXON-SUD-2026/89", validUntil: "Exercice 2026", status: "CONFORME" },
    { id: "4", docName: "Dépôt de Marque MLAHFNA & Muqam", authority: "OMPIC Casablanca", number: "Dépôt #248190", validUntil: "2034 (10 Ans)", status: "PROTÉGÉ" },
  ],
};

// ============================================================================
// 18. DEVOPS & SYSTEM MAINTENANCE
// ============================================================================
export const DEVOPS_MAINTENANCE_DATA: CorePillarConfig = {
  id: "devops-maintenance",
  slug: "devops",
  pillarNumber: 18,
  category: "OPERATIONS_SECURITY",
  title: "DevOps & Infrastructure Health",
  titleAr: "هندسة العمليات وصيانة الأنظمة الحية",
  badge: "Docker Containers • PITR Backups",
  description: "Real-time Docker container health, automated PostgreSQL hourly PITR backups, error tracking on localhost:3000, and Redis cache telemetry.",
  descriptionAr: "مراقبة حاويات دوكر، النسخ الاحتياطي التلقائي لقاعدة البيانات بوستغرس، وتتبع الأخطاء البرمجية والذاكرة المؤقتة.",
  icon: "Terminal",
  metrics: [
    { label: "Active Docker Containers", labelAr: "حاويات دوكر النشطة", value: "8 / 8 Online", change: "Postgres/Redis/Next/n8n", trend: "up", isPositive: true, accent: "emerald" },
    { label: "PostgreSQL DB Health", labelAr: "صحة قاعدة البيانات", value: "14ms Query Latency", change: "Connection Pool 18/50", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Point-In-Time Backup (PITR)", labelAr: "النسخ الاحتياطي التراكمي", value: "Il y a 12 min", change: "S3 MinIO Snapshot OK", trend: "neutral", isPositive: true, accent: "blue" },
    { label: "Redis Memory Cache Ratio", labelAr: "نسبة استجابة كاش ريديس", value: "98.8% Hit Rate", change: "1.2GB Alloué", trend: "up", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "containers", label: "Docker Microservices Health", labelAr: "صحة حاويات الخدمات المصغرة" },
    { id: "backups", label: "Automated DB Snapshot History", labelAr: "سجل النسخ الاحتياطية" },
    { id: "app-logs", label: "Live Error Stream (localhost:3000)", labelAr: "بث أخطاء التطبيق اللحظي" },
    { id: "performance", label: "Query Execution Time (p99)", labelAr: "سرعة تنفيذ الاستعلامات" },
  ],
  actions: [
    { id: "trigger-backup", label: "Run Instant DB Snapshot", labelAr: "أخذ نسخة احتياطية فورية", variant: "primary" },
    { id: "purge-cache", label: "Flush Next.js & Redis Cache", labelAr: "تفريغ الذاكرة المؤقتة", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "containerName", label: "Service Container", labelAr: "اسم الحاوية والخدمة" },
    { key: "image", label: "Docker Image", labelAr: "نسخة الصورة" },
    { key: "cpuUsage", label: "CPU Usage", labelAr: "استهلاك المعالج" },
    { key: "memoryUsage", label: "Memory Usage", labelAr: "استهلاك الرام" },
    { key: "uptime", label: "Uptime Status", labelAr: "مدة التشغيل" },
  ],
  tableRows: [
    { id: "1", containerName: "mlahfna-postgres-prod", image: "postgres:17-alpine", cpuUsage: "4.2%", memoryUsage: "840 MB / 4 GB", uptime: "UP 42 Jours" },
    { id: "2", containerName: "mlahfna-redis-cache", image: "redis:7.4-alpine", cpuUsage: "0.8%", memoryUsage: "320 MB / 2 GB", uptime: "UP 42 Jours" },
    { id: "3", containerName: "mlahfna-nextjs-app", image: "mlahfna/app:v4.0-turbopack", cpuUsage: "8.5%", memoryUsage: "1.4 GB / 8 GB", uptime: "UP 5 Jours" },
    { id: "4", containerName: "mlahfna-n8n-worker", image: "n8nio/n8n:latest", cpuUsage: "2.1%", memoryUsage: "610 MB / 2 GB", uptime: "UP 18 Jours" },
  ],
};

// ============================================================================
// 19. FLEET & GPS TRACKING
// ============================================================================
export const FLEET_GPS_DATA: CorePillarConfig = {
  id: "fleet-gps-tracking",
  slug: "fleet",
  pillarNumber: 19,
  category: "OPERATIONS_SECURITY",
  title: "Fleet & GPS Driver Telematics",
  titleAr: "تتبع الأسطول المباشر وتوجيه السائقين",
  badge: "Real-Time Telematics & Fuel",
  description: "Live interactive map tracking delivery drivers across Morocco, automatic route sequencing, and fuel mileage optimization.",
  descriptionAr: "الخريطة التفاعلية لتتبع شاحنات التوصيل في أرجاء المغرب، تحسين مسارات الشحن وخفض استهلاك الوقود.",
  icon: "Truck",
  metrics: [
    { label: "Active Fleet Vehicles on Road", labelAr: "المركبات النشطة على الطريق", value: "18 Véhicules", change: "100% En Mission", trend: "up", isPositive: true, accent: "emerald" },
    { label: "On-Time Delivery Rate", labelAr: "التسليم في الموعد المحدد", value: "98.6%", change: "+1.2%", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Average Fuel Consumption", labelAr: "متوسط استهلاك الوقود", value: "7.8 L / 100km", change: "-0.6L Économisé", trend: "down", isPositive: true, accent: "emerald" },
    { label: "Parcels Delivered Today", labelAr: "الطرود المسلمة اليوم عبر الأسطول", value: "840 Colis", change: "Direct Flagship", trend: "up", isPositive: true, accent: "blue" },
  ],
  tabs: [
    { id: "live-map", label: "Morocco Highway Live Map", labelAr: "خريطة الطرق السريعة الحية" },
    { id: "routes", label: "Route Sequencing & Dispatch", labelAr: "ترتيب المسارات وتوزيع السائقين" },
    { id: "fuel-mileage", label: "Fuel Consumption & Telematics", labelAr: "سجل الوقود ومسافة الكيلومترات" },
    { id: "drivers", label: "Driver Safety & Duty Logs", labelAr: "سجلات أمان وساعات السائقين" },
  ],
  actions: [
    { id: "optimize-routes", label: "Run AI Route Optimization", labelAr: "تحسين المسارات بالذكاء الاصطناعي", variant: "primary" },
    { id: "ping-all-drivers", label: "Broadcast Dispatch Alert", labelAr: "إرسال نداء فوري للسائقين", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "vehicle", label: "Vehicle & Plate", labelAr: "المركبة ورقم اللوحة" },
    { key: "driver", label: "Assigned Driver", labelAr: "السائق المكلف" },
    { key: "currentLeg", label: "Current Highway Leg", labelAr: "المسار الحالي" },
    { key: "speed", label: "Speed & Fuel", labelAr: "السرعة والوقود" },
    { key: "eta", label: "Destination ETA", labelAr: "وقت الوصول المقدر" },
  ],
  tableRows: [
    { id: "1", vehicle: "Fourgon Master #01 (26-A-94012)", driver: "Tariq Benali", currentLeg: "Autoroute A3 (Casa ➔ Marrakech)", speed: "88 km/h • 76%", eta: "12:15 Gueliz" },
    { id: "2", vehicle: "Fourgon Master #02 (1-B-81490)", driver: "Hassan Daoudi", currentLeg: "Rabat Agdal Intra-Muros", speed: "34 km/h • 91%", eta: "11:45 Agdal" },
    { id: "3", vehicle: "Camion Isuzu 7.5T (68-A-33120)", driver: "Omar Sahraoui", currentLeg: "Voie Express N1 (Agadir ➔ Laâyoune)", speed: "92 km/h • 64%", eta: "16:30 Laâyoune" },
    { id: "4", vehicle: "Camion Porteur 14T (40-D-19044)", driver: "Hamza Idrissi", currentLeg: "Tanger-Med ➔ Nouaceur Sapino", speed: "82 km/h • 88%", eta: "18:00 Dépôt" },
  ],
};

// ============================================================================
// 20. GAMIFICATION & INCENTIVES
// ============================================================================
export const GAMIFICATION_INCENTIVES_DATA: CorePillarConfig = {
  id: "gamification-incentives",
  slug: "gamification",
  pillarNumber: 20,
  category: "OPERATIONS_SECURITY",
  title: "Gamification & Performance Incentives",
  titleAr: "لوحة الشرف وحوافز التميز التنافسية",
  badge: "Real-Time Leaderboards & Bonuses",
  description: "Sales leaderboards, instant commission bonus payouts for top-performing tracking agents and retail sales reps.",
  descriptionAr: "لوحات صدارة المبيعات والتتبع، صرف الحوافز الفورية للوكلاء المتميزين والمندوبين الأكثر تسليماً للطلبات.",
  icon: "Award",
  metrics: [
    { label: "Bonus Pool Distributed (MTD)", labelAr: "إجمالي المكافآت الموزعة", value: "248,500 MAD", change: "Basé sur Livré Réel", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Top Tracking Agent of the Month", labelAr: "وكيل التتبع الأول لهذا الشهر", value: "Widad Belaaissoui", change: "96.4% Taux de Livraison", trend: "up", isPositive: true, accent: "amber" },
    { label: "Top Retail Boutique Rep", labelAr: "مسؤول المبيعات المباشرة الأول", value: "Youssef Fassi", change: "128% Objectif Ventes", trend: "up", isPositive: true, accent: "emerald" },
    { label: "Active Motivational Challenges", labelAr: "التحديات التنافسية الجارية", value: "4 Défis", change: "Rush Fin d'Année", trend: "neutral", isPositive: true, accent: "purple" },
  ],
  tabs: [
    { id: "leaderboard", label: "Agent & Sales Leaderboard", labelAr: "ترتيب الصدارة للوكلاء" },
    { id: "challenges", label: "Active Operational Challenges", labelAr: "التحديات التشغيلية النشطة" },
    { id: "payouts", label: "Instant Bonus Payout Logs", labelAr: "سجل صرف المكافآت الفورية" },
    { id: "badges", label: "Artisan & Service Badges", labelAr: "أوسمة الإتقان والتميز" },
  ],
  actions: [
    { id: "payout-bonus", label: "Disburse Weekly Milestone Bonuses", labelAr: "صرف مكافآت الإنجاز الأسبوعي", variant: "primary" },
    { id: "launch-challenge", label: "Launch New 48h Team Sprint", labelAr: "إطلاق تحدي 48 ساعة جديد", variant: "secondary" },
  ],
  tableHeaders: [
    { key: "rank", label: "Rank", labelAr: "الرتبة" },
    { key: "agent", label: "Team Member", labelAr: "عضو الفريق" },
    { key: "department", label: "Unit", labelAr: "القسم" },
    { key: "score", label: "Score & Deliveries", labelAr: "النقاط والتسليم" },
    { key: "bonusEarned", label: "Bonus Earned", labelAr: "المكافأة المستحقة" },
  ],
  tableRows: [
    { id: "1", rank: "🥇 1er", agent: "Widad Belaaissoui", department: "Confirmation & Suivi", score: "96.4% (820 Colis Livrés)", bonusEarned: "6,450 MAD" },
    { id: "2", rank: "🥈 2ème", agent: "Youssef Fassi", department: "Boutique Maarif Flagship", score: "128% Objectif CA", bonusEarned: "4,200 MAD" },
    { id: "3", rank: "🥉 3ème", agent: "Salma Bennani", department: "Boutique Gueliz Marrakech", score: "122% Objectif CA", bonusEarned: "3,800 MAD" },
    { id: "4", rank: "4ème", agent: "Tariq Benali", department: "Chauffeur Flotte Dédiée", score: "100% Ponctualité", bonusEarned: "2,500 MAD" },
  ],
};

// ============================================================================
// 21 to 30. ADVANCED EXPANSION MODULES
// ============================================================================

export const ADVANCED_EXPANSION_MODULES: CorePillarConfig[] = [
  // 21. Autonomous AI Agents
  {
    id: "autonomous-ai-agents",
    slug: "ai-agents",
    pillarNumber: 21,
    category: "INTELLIGENCE_AUTOMATION",
    title: "Autonomous AI Agents Fleet",
    titleAr: "أسطول وكلاء الذكاء الاصطناعي الذاتية",
    badge: "Autonomous Ops",
    description: "Multi-agent autonomous swarm monitoring inventory stockouts, supplier pricing negotiations, and automated restocking orders.",
    descriptionAr: "سرب وكلاء الذكاء الاصطناعي الذاتية لمراقبة المخزون، التفاوض مع الموردين وإصدار أوامر التوريد التلقائية.",
    icon: "Bot",
    metrics: [
      { label: "Active Autonomous Agents", labelAr: "الوكلاء الأذكياء النشطون", value: "6 Agents", change: "Surveillance 24/7", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Autonomous Actions Executed", labelAr: "القرارات المنفذة ذاتياً", value: "1,420 Décisions", change: "Sans Intervention Humaine", trend: "up", isPositive: true, accent: "purple" },
      { label: "Cost Savings Achieved", labelAr: "الوفورات المحققة عبر التفاوض", value: "185,000 MAD", change: "Optimisation Matières", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Agent Decision Accuracy", labelAr: "دقة قرارات الذكاء الاصطناعي", value: "99.4%", change: "Supervision OMEGA-1", trend: "neutral", isPositive: true, accent: "blue" },
    ],
    tabs: [
      { id: "agents-live", label: "Active Agent Swarm", labelAr: "سرب الوكلاء النشط" },
      { id: "decisions", label: "Autonomous Decision Log", labelAr: "سجل القرارات الذاتية" },
    ],
    actions: [
      { id: "deploy-agent", label: "Deploy New Procurement Agent", labelAr: "تشغيل وكيل توريد جديد", variant: "primary" },
    ],
    tableHeaders: [
      { key: "agentName", label: "Agent Identifier", labelAr: "اسم الوكيل" },
      { key: "role", label: "Autonomous Role", labelAr: "المهمة الموكلة" },
      { key: "status", label: "Status", labelAr: "الحالة" },
      { key: "lastAction", label: "Last Action", labelAr: "آخر إجراء" },
    ],
    tableRows: [
      { id: "1", agentName: "Agent-Ningbo-Procure", role: "Négociation Prix Conteneurs Coton", status: "ACTIVE", lastAction: "Tarif Supima fixé à 12.40 USD/kg (-4%)" },
      { id: "2", agentName: "Agent-COD-Audit", role: "Détection Fraude Colis et Téléphones", status: "ACTIVE", lastAction: "18 Adresses suspectes blacklistées" },
      { id: "3", agentName: "Agent-Stock-Balancing", role: "Rééquilibrage Maarif ↔ Gueliz", status: "ACTIVE", lastAction: "Ordre de transfert 120 rouleaux initié" },
    ],
  },

  // 22. Cross-Border Wholesale
  {
    id: "cross-border-wholesale",
    slug: "cross-border",
    pillarNumber: 22,
    category: "GLOBAL_EXPANSION",
    title: "Cross-Border Wholesale & Export Corridor",
    titleAr: "تجارة التصدير عبر الحدود والرواق الإفريقي",
    badge: "Mauritanie / Sénégal / Sahel",
    description: "Export logistics corridor from Laâyoune & Dakhla to Nouakchott, Dakar, and Bamako with CMR international transport documentation.",
    descriptionAr: "رواق التصدير الإفريقي من العيون والداخلة نحو نواكشوط ودكار وباماكو، وإدارة وثائق الشحن الدولي CMR.",
    icon: "Globe",
    metrics: [
      { label: "Cross-Border Export Revenue", labelAr: "عائدات التصدير الإفريقي", value: "3,480,000 MAD", change: "+28.4% vs 2025", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Guerguerat Border Velocity", labelAr: "سرعة عبور معبر الكركرات", value: "6.2 Heures", change: "Passage Express CMR", trend: "down", isPositive: true, accent: "emerald" },
      { label: "Active African Merchant Hubs", labelAr: "الموزعون المعتمدون بإفريقيا", value: "24 Comptoirs", change: "Nouakchott & Dakar", trend: "up", isPositive: true, accent: "amber" },
      { label: "Transit Insurance Coverage", labelAr: "تغطية تأمين الشحن الدولي", value: "100% Couvert", change: "Attijari Assurances", trend: "neutral", isPositive: true, accent: "blue" },
    ],
    tabs: [
      { id: "convoys", label: "Active Border Convoys (Guerguerat)", labelAr: "قوافل معبر الكركرات" },
      { id: "african-partners", label: "Sub-Saharan Merchant Ledgers", labelAr: "حسابات تجار غرب إفريقيا" },
    ],
    actions: [
      { id: "issue-cmr", label: "Generate International CMR Waybill", labelAr: "إصدار بوليصة شحن دولي CMR", variant: "primary" },
    ],
    tableHeaders: [
      { key: "convoy", label: "Convoy #", labelAr: "رقم القافلة" },
      { key: "destination", label: "Destination Hub", labelAr: "الوجهة" },
      { key: "cargo", label: "Fabric Cargo", labelAr: "البضاعة" },
      { key: "customsStatus", label: "Guerguerat Status", labelAr: "حالة معبر الكركرات" },
    ],
    tableRows: [
      { id: "1", convoy: "EXP-MAUR-041", destination: "Nouakchott (Marché Capitale)", cargo: "800 Mlahfas Ghaz Ghlid + Satin", customsStatus: "FRONTIÈRE DÉDOUANÉE" },
      { id: "2", convoy: "EXP-SENE-018", destination: "Dakar (Comptoir Sandaga)", cargo: "1,200 Voiles Soie Sahara Royale", customsStatus: "EN TRANSIT DAKHLA" },
    ],
  },

  // 23. Viral Marketing Hubs
  {
    id: "viral-marketing-hubs",
    slug: "viral-marketing",
    pillarNumber: 23,
    category: "COMMERCE_RETAIL",
    title: "Viral Marketing & Influencer Hub",
    titleAr: "مركز التسويق الفيروسي وصناع المحتوى",
    badge: "KOL Affiliation & Tracking",
    description: "Influencer tracking, promotional promo code attribution, live commission tracking, and TikTok Spark Ads synchronization.",
    descriptionAr: "تتبع المؤثرين وصناع المحتوى، رموز الخصم الترويجية، احتساب العمولات الفورية وإعلانات تيك توك.",
    icon: "Sparkles",
    metrics: [
      { label: "Influencer Driven Sales", labelAr: "المبيعات المحققة عبر المؤثرين", value: "2,190,000 MAD", change: "42 Créateurs Partenaires", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Viral Video Impressions", labelAr: "مشاهدات المقاطع الفيروسية", value: "18.4M Views", change: "TikTok & Reels", trend: "up", isPositive: true, accent: "purple" },
      { label: "Top Promo Code ROI", labelAr: "أعلى كود ترويجي عائداً", value: "KOL-SAHARA20", change: "4,120 Utilisations", trend: "up", isPositive: true, accent: "amber" },
      { label: "Affiliate Commission Pool", labelAr: "عمولات صناع المحتوى", value: "109,500 MAD", change: "5% sur Ventes Livrées", trend: "neutral", isPositive: true, accent: "blue" },
    ],
    tabs: [
      { id: "creators", label: "Partner Influencers Directory", labelAr: "دليل المؤثرين الشركاء" },
      { id: "promo-codes", label: "Active Promo Codes & ROAS", labelAr: "أكواد الخصم والعائد" },
    ],
    actions: [
      { id: "create-promo-code", label: "Generate Unique Influencer Code", labelAr: "إنشاء كود ترويجي جديد", variant: "primary" },
    ],
    tableHeaders: [
      { key: "creator", label: "Creator Name", labelAr: "صانع المحتوى" },
      { key: "code", label: "Promo Code", labelAr: "كود الخصم" },
      { key: "sales", label: "Sales Generated", labelAr: "المبيعات المحققة" },
      { key: "commission", label: "Commission (5%)", labelAr: "العمولة المستحقة" },
    ],
    tableRows: [
      { id: "1", creator: "Kenza Alami (@kenza_lifestyle)", code: "KENZA10", sales: "640,000 MAD", commission: "32,000 MAD" },
      { id: "2", creator: "Soukaina Ch. (@sahara_elegance)", code: "SAHARA20", sales: "820,000 MAD", commission: "41,000 MAD" },
    ],
  },

  // 24. Distributed WMS (FIFO for Fabrics)
  {
    id: "distributed-wms",
    slug: "wms",
    pillarNumber: 24,
    category: "MANUFACTURING_SUPPLY",
    title: "Distributed WMS & Fabric FIFO Control",
    titleAr: "نظام إدارة المستودعات WMS وتدوير الأقمشة FIFO",
    badge: "FIFO • Dye-Batch Lot Tracking",
    description: "Strict First-In-First-Out (FIFO) fabric roll tracking, dye-batch variation management, and warehouse bin location scanning.",
    descriptionAr: "التدوير الصارم للمخزون وفق قاعدة FIFO، تتبع دفعات الصباغة وتحديد مواقع الرفوف بالباركود.",
    icon: "Layers",
    metrics: [
      { label: "Warehouse Inventory Turnover", labelAr: "معدل دوران مستودع سابينو", value: "6.8x / an", change: "Cycle 53 Jours", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Tracked Fabric Rolls in Stock", labelAr: "لفافات الأقمشة المرمزة بالباركود", value: "14,820 Rouleaux", change: "100% RFID/QR Scannés", trend: "neutral", isPositive: true, accent: "blue" },
      { label: "FIFO Aging Compliance", labelAr: "نسبة الالتزام بقاعدة FIFO", value: "99.2%", change: "Zero Dépréciation", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Dormant Dead Stock (>90j)", labelAr: "المخزون الراكد غير المتحرك", value: "1.8%", change: "Sous Seuil Toléré", trend: "down", isPositive: true, accent: "rose" },
    ],
    tabs: [
      { id: "warehouse-bins", label: "Sapino Warehouse 3D Racks", labelAr: "رفوف مستودع النواصر 3D" },
      { id: "dye-batches", label: "Dye-Batch & Lot Certificates", labelAr: "شهادات دفعات الصباغة" },
    ],
    actions: [
      { id: "scan-bin", label: "Scan Inbound Fabric Pallet", labelAr: "مسح منصة أقمشة واردة", variant: "primary" },
    ],
    tableHeaders: [
      { key: "rack", label: "Bin Location", labelAr: "موقع الرف" },
      { key: "fabric", label: "Fabric SKU & Dye Lot", labelAr: "نوع القماش ودفعة الصباغة" },
      { key: "qty", label: "Rolls in Rack", labelAr: "عدد اللفافات" },
      { key: "entryDate", label: "Receipt Date (FIFO)", labelAr: "تاريخ الدخول" },
    ],
    tableRows: [
      { id: "1", rack: "Allée A - Rack 01-B", fabric: "Mlahfa Satin Noir Atlas (Lot #2026-N12)", qty: "420 Rouleaux", entryDate: "08 Nov 2026 (Priorité 1)" },
      { id: "2", rack: "Allée B - Rack 03-A", fabric: "Ghaz Ghlid Écru Supima (Lot #2026-G04)", qty: "310 Rouleaux", entryDate: "12 Nov 2026 (Priorité 2)" },
    ],
  },

  // 25. VIP Digital Wallets & B2B Credit
  {
    id: "vip-digital-wallets",
    slug: "wallets",
    pillarNumber: 25,
    category: "FINANCE_COMPLIANCE",
    title: "VIP Merchant Wallets & Pre-Funded Credit",
    titleAr: "المحافظ الرقمية لكبار التجار والائتمان المالي",
    badge: "Digital Wallets • B2B Credit",
    description: "Pre-funded digital merchant credit lines, instant wholesale order deductions, cash rebate cashback, and payment term guarantees.",
    descriptionAr: "المحافظ الرقمية مسبقة الدفع لتجار الجملة، الخصم الفوري للطلبات وحوافز الكاش باك النقدية.",
    icon: "Wallet",
    metrics: [
      { label: "Active Pre-Funded Wallets", labelAr: "المحافظ الرقمية النشطة", value: "84 Portefeuilles", change: "Comptoirs Agréés", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Total Wallet Balances Held", labelAr: "إجمالي الرصيد المودع بالمحافظ", value: "4,620,000 MAD", change: "Fonds Sécurisés 5141", trend: "up", isPositive: true, accent: "amber" },
      { label: "Instant B2B Checkout Rate", labelAr: "سرعة تسوية طلبيات الجملة", value: "< 2 Secondes", change: "Zéro Risque Impayé", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Volume Cash-Back Disbursed", labelAr: "عائد الكاش باك الممنوح للتجار", value: "92,400 MAD", change: "2% sur Dépôts > 100k", trend: "neutral", isPositive: true, accent: "blue" },
    ],
    tabs: [
      { id: "merchants-wallets", label: "Wholesalers Wallet Directory", labelAr: "دليل محافظ التجار" },
      { id: "transactions", label: "Instant Ledger Deductions", labelAr: "العمليات المالية اللحظية" },
    ],
    actions: [
      { id: "topup-wallet", label: "Credit Merchant Wallet", labelAr: "شحن محفظة تاجر معتمد", variant: "primary" },
    ],
    tableHeaders: [
      { key: "merchant", label: "Merchant Account", labelAr: "التاجر" },
      { key: "balance", label: "Wallet Balance", labelAr: "رصيد المحفظة" },
      { key: "tier", label: "Cashback Tier", labelAr: "فئة الكاش باك" },
      { key: "status", label: "State", labelAr: "الحالة" },
    ],
    tableRows: [
      { id: "1", merchant: "Comptoir Sahraoui du Tissu", balance: "420,000 MAD", tier: "Gold (2.5%)", status: "VERIFIED" },
      { id: "2", merchant: "Tissus El Fassi Fès", balance: "180,000 MAD", tier: "Silver (1.5%)", status: "VERIFIED" },
    ],
  },

  // 26. Crisis Management Failovers
  {
    id: "crisis-management-failover",
    slug: "crisis",
    pillarNumber: 26,
    category: "OPERATIONS_SECURITY",
    title: "Crisis Management & Logistics Failover",
    titleAr: "إدارة الأزمات والمسارات اللوجستية البديلة",
    badge: "Contingency Protocols",
    description: "Automated strike and weather failovers, carrier blackout rerouting, and cold disaster recovery site readiness.",
    descriptionAr: "البروتوكولات التلقائية للتعامل مع انقطاع سلاسل الإمداد، تحويل شركات الشحن في الطوارئ والتعافي من الكوارث.",
    icon: "Flame",
    metrics: [
      { label: "Holding Disaster Recovery RTO", labelAr: "زمن استعادة الأنظمة RTO", value: "< 15 Minutes", change: "Basculement Automatique", trend: "down", isPositive: true, accent: "emerald" },
      { label: "Carrier Blackout Redundancy", labelAr: "خيارات النقل البديلة", value: "3 Réseaux Actifs", change: "Ozon / Asmena / Amana", trend: "neutral", isPositive: true, accent: "blue" },
      { label: "Emergency Fuel Reserve", labelAr: "مخزون وقود الطوارئ للأسطول", value: "14,000 Litres", change: "Sapino Nouaceur", trend: "up", isPositive: true, accent: "amber" },
      { label: "Simulated Stress Failover", labelAr: "آخر اختبار محاكاة للأزمات", value: "100% Réussi", change: "Audit Octobre 2026", trend: "neutral", isPositive: true, accent: "emerald" },
    ],
    tabs: [
      { id: "contingency-matrix", label: "Active Contingency Scenarios", labelAr: "سيناريوهات الطوارئ النشطة" },
      { id: "carrier-reroute", label: "Emergency Courier Routing", labelAr: "تحويل مسار شركات الشحن" },
    ],
    actions: [
      { id: "test-failover", label: "Run DR Simulation Drill", labelAr: "إجراء محاكاة طوارئ تجريبية", variant: "primary" },
    ],
    tableHeaders: [
      { key: "scenario", label: "Risk Scenario", labelAr: "سيناريو الخطر" },
      { key: "trigger", label: "Automatic Trigger", labelAr: "المحفز التلقائي" },
      { key: "failoverPlan", label: "Failover Action", labelAr: "خطة الطوارئ البديلة" },
      { key: "readiness", label: "Readiness", labelAr: "الجاهزية" },
    ],
    tableRows: [
      { id: "1", scenario: "Grève Portuaire / Blocage Dédouanement", trigger: "Délai BAD PortNet > 72h", failoverPlan: "Routage vers Port Tanger Med Zone Franche", readiness: "READY" },
      { id: "2", scenario: "Panne Système Principal d'Expédition", trigger: "API Transporteur Down > 5 min", failoverPlan: "Basculement automatique sur Ozon Express Direct", readiness: "READY" },
    ],
  },

  // 27. Infrastructure Health & Telemetry
  {
    id: "infrastructure-health-telemetry",
    slug: "infrastructure",
    pillarNumber: 27,
    category: "OPERATIONS_SECURITY",
    title: "Deep Infrastructure Health & Telemetry",
    titleAr: "مراقبة البنية التحتية والقياسات الحيوية",
    badge: "OpenTelemetry • Prometheus",
    description: "Granular p99 latency monitoring, database connection pool statistics, memory consumption, and disk I/O metrics.",
    descriptionAr: "الرصد المتقدم لأداء الاستعلامات p99، استهلاك الذاكرة، عمليات التخزين والاتصالات الحية بقاعدة البيانات.",
    icon: "Activity",
    metrics: [
      { label: "API Gateway p99 Latency", labelAr: "سرعة استجابة البوابة p99", value: "48 ms", change: "Zéro Ralentissement", trend: "up", isPositive: true, accent: "emerald" },
      { label: "CPU Core Load (VPS 128GB)", labelAr: "حمولة المعالجات المركزية", value: "14.2%", change: "16 Cores Actifs", trend: "neutral", isPositive: true, accent: "blue" },
      { label: "RAM Utilization", labelAr: "استهلاك الذاكرة العشوائية", value: "28.4 GB / 128 GB", change: "Marge Confortable", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Database Connection Pool", labelAr: "قنوات الاتصال بقاعدة البيانات", value: "18 / 100 Connexions", change: "Prisma Adapter-PG", trend: "neutral", isPositive: true, accent: "purple" },
    ],
    tabs: [
      { id: "telemetry", label: "Real-Time Resource Gauges", labelAr: "مؤشرات الموارد الحية" },
      { id: "io-disk", label: "NVMe Storage & I/O Stats", labelAr: "سرعة أقراص التخزين NVMe" },
    ],
    actions: [
      { id: "export-metrics", label: "Export Prometheus Metrics", labelAr: "تصدير قياسات بروميثيوس", variant: "primary" },
    ],
    tableHeaders: [
      { key: "metric", label: "Metric Stream", labelAr: "المؤشر" },
      { key: "current", label: "Current Value", labelAr: "القيمة الحالية" },
      { key: "threshold", label: "Warning Threshold", labelAr: "حد الخطر" },
      { key: "status", label: "State", labelAr: "الحالة" },
    ],
    tableRows: [
      { id: "1", metric: "HTTP 5xx Error Rate", current: "0.001%", threshold: "1.00%", status: "HEALTHY" },
      { id: "2", metric: "PostgreSQL Disk Usage", current: "42 GB / 1 TB", threshold: "800 GB", status: "HEALTHY" },
    ],
  },

  // 28. Smart Legal Contracts & Murabaha
  {
    id: "smart-contracts-murabaha",
    slug: "smart-contracts",
    pillarNumber: 28,
    category: "FINANCE_COMPLIANCE",
    title: "Smart Contracts & Murabaha Financing",
    titleAr: "العقود الذكية وتمويل المرابحة التشاركي",
    badge: "Murabaha Trade Finance",
    description: "Islamic trade finance smart ledgers, Murabaha cost-plus fabric acquisition contracts, and automated profit disbursements.",
    descriptionAr: "العقود التشاركية لتمويل تجارة الأقمشة بالمرابحة، احتساب هوامش الربح المتفق عليها وجدولة المدفوعات.",
    icon: "ScrollText",
    metrics: [
      { label: "Murabaha Trade Finance Volume", labelAr: "تمويلات المرابحة النشطة", value: "14,200,000 MAD", change: "Comité de Conformité OK", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Contracted Cost-Plus Margin", labelAr: "هامش ربح المرابحة التعاقدي", value: "8.5% Annuel", change: "Zéro Usure (Riba)", trend: "neutral", isPositive: true, accent: "amber" },
      { label: "Executed Smart Ledgers", labelAr: "العقود الذكية المنفذة", value: "14 Contrats", change: "Ningbo Container Batches", trend: "up", isPositive: true, accent: "purple" },
      { label: "Repayment Punctuality", labelAr: "نسبة الالتزام بسداد الأقساط", value: "100% à l'Échéance", change: "Banques Participatives", trend: "neutral", isPositive: true, accent: "emerald" },
    ],
    tabs: [
      { id: "murabaha-contracts", label: "Active Murabaha Contracts", labelAr: "عقود المرابحة الجارية" },
      { id: "sharia-audit", label: "Sharia Board Compliance Certs", labelAr: "شهادات المطابقة الشرعية" },
    ],
    actions: [
      { id: "draft-contract", label: "Draft Murabaha Import Contract", labelAr: "صياغة عقد استيراد بالمرابحة", variant: "primary" },
    ],
    tableHeaders: [
      { key: "contractNumber", label: "Contract #", labelAr: "رقم العقد" },
      { key: "partner", label: "Participating Bank / Partner", labelAr: "الشريك المالي" },
      { key: "amount", label: "Financed Amount", labelAr: "مبلغ التمويل" },
      { key: "maturity", label: "Maturity Date", labelAr: "تاريخ الاستحقاق" },
    ],
    tableRows: [
      { id: "1", contractNumber: "MRB-2026-081", partner: "Bank Al Yousr / Ningbo Batch", amount: "6,500,000 MAD", maturity: "15 Juin 2027" },
      { id: "2", contractNumber: "MRB-2026-082", partner: "Umnia Bank / Soie & Satin", amount: "7,700,000 MAD", maturity: "30 Sept 2027" },
    ],
  },

  // 29. Macro-Economic Expansion Simulators
  {
    id: "macro-economic-simulator",
    slug: "macro-sim",
    pillarNumber: 29,
    category: "GLOBAL_EXPANSION",
    title: "Macro-Economic & Currency Simulators",
    titleAr: "محاكي التغيرات الاقتصادية وأسعار الصرف",
    badge: "MAD / USD / CNY Volatility",
    description: "Forecasting the impact of Moroccan Dirham exchange rates, Chinese Yuan fluctuations, and international maritime shipping freight inflation.",
    descriptionAr: "التنبؤ بآثار تقلبات أسعار صرف الدرهم والدولار واليوان الصيني، وتكلفة شحن الحاويات عالمياً.",
    icon: "TrendingUp",
    metrics: [
      { label: "USD / MAD Exchange Hedging", labelAr: "تأمين سعر صرف الدولار / الدرهم", value: "9.85 MAD / USD", change: "Contrat à Terme Attijari", trend: "neutral", isPositive: true, accent: "emerald" },
      { label: "CNY / MAD Fluctuation Impact", labelAr: "أثر تذبذب اليوان الصيني", value: "+1.2% Variabilité", change: "Sous Contrôle", trend: "neutral", isPositive: true, accent: "blue" },
      { label: "Global Maritime Freight Index", labelAr: "مؤشر الشحن البحري العالمي", value: "3,200 USD / FEU", change: "-15% vs Pic 2024", trend: "down", isPositive: true, accent: "emerald" },
      { label: "Raw Cotton Market Price", labelAr: "سعر خام القطن العالمي", value: "82.4 Cents / lb", change: "Stabilité Matière", trend: "neutral", isPositive: true, accent: "amber" },
    ],
    tabs: [
      { id: "fx-hedging", label: "Foreign Exchange Hedging Strategy", labelAr: "استراتيجية التحوط المالي" },
      { id: "freight-trends", label: "Maritime Shipping Cost Indexes", labelAr: "مؤشرات تكلفة النقل البحري" },
    ],
    actions: [
      { id: "run-macro-sim", label: "Simulate +10% Freight Surge Impact", labelAr: "محاكاة ارتفاع تكلفة الشحن 10%", variant: "primary" },
    ],
    tableHeaders: [
      { key: "currency", label: "Currency Pair / Commodity", labelAr: "العملة / المادة الخام" },
      { key: "rate", label: "Current Market Spot", labelAr: "السعر الفوري" },
      { key: "hedgedRate", label: "Hedged Rate", labelAr: "السعر المؤمن" },
      { key: "exposure", label: "Holding Exposure", labelAr: "حجم المخاطرة" },
    ],
    tableRows: [
      { id: "1", currency: "USD / MAD (Importations Chine)", rate: "9.88 MAD", hedgedRate: "9.85 MAD", exposure: "2,400,000 USD" },
      { id: "2", currency: "EUR / MAD (Exportations Europe)", rate: "10.82 MAD", hedgedRate: "10.80 MAD", exposure: "850,000 EUR" },
    ],
  },

  // 30. Factory Setup & Loom ROI Models
  {
    id: "factory-setup-roi",
    slug: "factory-roi",
    pillarNumber: 30,
    category: "MANUFACTURING_SUPPLY",
    title: "Factory Expansion & Industrial Loom ROI",
    titleAr: "دراسات الجدوى وعائد الاستثمار في المصانع",
    badge: "Nouaceur Extension • CAPEX ROI",
    description: "Financial modeling for the new 5,000m² Nouaceur weaving plant expansion, industrial loom amortizations, and break-even timelines.",
    descriptionAr: "النمذجة المالية لتوسعة مصنع النواصر بمساحة 5000 متر مربع، إهلاك أنوال النسيج وحساب نقطة التعادل المالي.",
    icon: "Factory",
    metrics: [
      { label: "Projected Expansion CAPEX", labelAr: "الاستثمار الرأسمالي للتوسعة", value: "18,500,000 MAD", change: "Subventionné à 30%", trend: "neutral", isPositive: true, accent: "amber" },
      { label: "Estimated Internal Rate of Return (IRR)", labelAr: "معدل العائد الداخلي المتوقع IRR", value: "24.6% TRI", change: "Rentabilité Élevée", trend: "up", isPositive: true, accent: "emerald" },
      { label: "Payback Break-Even Period", labelAr: "فترة استرداد رأس المال", value: "3.4 Ans", change: "Retour Rapide", trend: "down", isPositive: true, accent: "emerald" },
      { label: "Added Annual Fabric Capacity", labelAr: "الطاقة الإنتاجية السنوية المضافة", value: "+1,200,000 Mètres", change: "Triplement Production", trend: "up", isPositive: true, accent: "purple" },
    ],
    tabs: [
      { id: "capex-model", label: "CAPEX & Cash-Flow Schedule", labelAr: "جدول التدفقات والاستثمار" },
      { id: "loom-amortization", label: "Automated Loom Depreciation", labelAr: "إهلاك أنوال النسيج الآلية" },
    ],
    actions: [
      { id: "export-feasibility", label: "Export Bank Feasibility Dossier", labelAr: "تصدير الملف البنكي لدراسة الجدوى", variant: "primary" },
    ],
    tableHeaders: [
      { key: "phase", label: "Expansion Phase", labelAr: "المرحلة" },
      { key: "investment", label: "Investment Required", labelAr: "الاستثمار المطلوب" },
      { key: "timeline", label: "Execution Timeline", labelAr: "الجدول الزمني" },
      { key: "capacityImpact", label: "Production Impact", labelAr: "الأثر الإنتاجي" },
    ],
    tableRows: [
      { id: "1", phase: "Phase 1: Bâtiment & Salles Blanches Nouaceur", investment: "8,200,000 MAD", timeline: "Q1-Q2 2027", capacityImpact: "+40% Surface" },
      { id: "2", phase: "Phase 2: Acquisition 8x Métiers Jacquard Q-Tech", investment: "6,800,000 MAD", timeline: "Q3 2027", capacityImpact: "+800,000 Mètres/an" },
      { id: "3", phase: "Phase 3: Ligne Automatisée Découpe & Emballage", investment: "3,500,000 MAD", timeline: "Q4 2027", capacityImpact: "Zéro Goulot d'Étranglement" },
    ],
  },
];

// Combine all 30 pillars into a unified master list
export const ALL_30_CORE_PILLARS: CorePillarConfig[] = [
  EXECUTIVE_COMMAND_DATA,
  MANUFACTURING_DATA,
  SUPPLY_CHAIN_DATA,
  ECOMMERCE_COD_DATA,
  MULTI_BRANCH_POS_DATA,
  MOROCCAN_ACCOUNTING_DATA,
  N8N_AUTOMATION_DATA,
  B2B_WHOLESALE_DATA,
  HR_PAYROLL_DATA,
  AI_PREDICTIVE_DATA,
  CYBERSECURITY_BLOCKCHAIN_DATA,
  MULTI_BRAND_HOLDING_DATA,
  ADTECH_MEDIA_BUYING_DATA,
  OMNICHANNEL_HELPDESK_DATA,
  ASSET_INFRASTRUCTURE_DATA,
  BUSINESS_INTELLIGENCE_DATA,
  LEGAL_CONTRACTS_DATA,
  DEVOPS_MAINTENANCE_DATA,
  FLEET_GPS_DATA,
  GAMIFICATION_INCENTIVES_DATA,
  ...ADVANCED_EXPANSION_MODULES,
];

export function getPillarBySlug(slug: string): CorePillarConfig | undefined {
  return ALL_30_CORE_PILLARS.find((p) => p.slug === slug || p.id === slug);
}
