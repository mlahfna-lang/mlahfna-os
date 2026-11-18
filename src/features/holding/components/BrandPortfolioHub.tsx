"use client";

import * as React from "react";
import {
  Sparkles,
  Search,
  CheckCircle2,
  Tag,
  ArrowUpRight,
} from "lucide-react";
import type { BrandIdentityConfig, HoldingBrandId } from "../types/brands";
import { BrandLegalDocumentsPanel } from "./BrandLegalDocumentsPanel";
import {
  StaggeredContainer,
  StaggeredItem,
} from "@/components/ui/StaggeredAnimationEngine";

const HOLDING_BRANDS: BrandIdentityConfig[] = [
  {
    id: "mlahfna",
    name: "MLAHFNA",
    nameAr: "ملاحفنا",
    tagline: "Haute Couture Sahraouie & Tissus d'Exception",
    taglineAr: "الأزياء الصحراوية الراقية والأقمشة الفاخرة",
    industry: "Luxury Traditional Textiles & Voiles",
    brandAccentColor: "#F59E0B",
    logoInitials: "ML",
    revenueMtdMad: 11840000,
    marginPct: 28.4,
    activeOrdersCount: 8920,
    description: "Exclusive traditional Sahrawi garments, royal wedding Mlahfas, and high-density cotton/silk fabrics woven to authentic heritage dimensions.",
    descriptionAr: "العلامة الرائدة في تصميم وخياطة الملاحف الصحراوية الأصيلة وأقمشة الحرير والقطن الفاخرة بمقاساتها التاريخية.",
    heroProducts: [
      {
        id: "mlh-ghz",
        sku: "MLH-GHZ-50",
        name: "Mlahfa Ghaz Ghlid (Classic Thick Voile)",
        nameAr: "ملحفة قاز غليظ التقليدية",
        category: "Traditional Sahrawi Voiles",
        wholesalePriceMad: 50,
        retailPriceMad: 70,
        minWholesaleQty: 10,
        specifications: { Dimensions: "4.50m x 1.50m", Composition: "100% Coton Supima Écru", Poids: "120g/m²", MinimumGros: "10 pièces / 5 rouleaux" },
        stockAvailableUnits: 1200,
        status: "ACTIVE",
      },
      {
        id: "mlh-trk",
        sku: "MLH-TRK-60",
        name: "Mlahfa Turkish 3D Embossed Jacquard",
        nameAr: "ملحفة تركي 3D بارز الملمس",
        category: "Embossed Silk Blends",
        wholesalePriceMad: 60,
        retailPriceMad: 80,
        minWholesaleQty: 10,
        specifications: { Dimensions: "4.50m x 1.50m", Composition: "Soie & Fils Micro-Relief", Poids: "135g/m²", MinimumGros: "10 pièces / 5 rouleaux" },
        stockAvailableUnits: 850,
        status: "ACTIVE",
      },
      {
        id: "mlh-mhj",
        sku: "MLH-MHJ-70",
        name: "Mlahfa Al-Mehjer Imperial Silk",
        nameAr: "ملحفة المهجر الحريرية الملكية",
        category: "Imperial Wedding Voiles",
        wholesalePriceMad: 70,
        retailPriceMad: 90,
        minWholesaleQty: 10,
        specifications: { Dimensions: "4.50m x 1.50m", Composition: "Soie Pure 100% Fil Doré", Poids: "145g/m²", MinimumGros: "10 pièces / 5 rouleaux" },
        stockAvailableUnits: 620,
        status: "LOW_STOCK",
      },
    ],
  },
  {
    id: "muqam",
    name: "MUQAM",
    nameAr: "مقام",
    tagline: "Vestiaire Homme & Selhams Nobles du Golfe",
    taglineAr: "أزياء الرجال وسهام الخليج الراقية",
    industry: "Apparel & Menswear",
    brandAccentColor: "#10B981",
    logoInitials: "MQ",
    revenueMtdMad: 1480200,
    marginPct: 26.5,
    activeOrdersCount: 3100,
    description: "Modern Moroccan and Gulf menswear, specializing in hoodless Selhams and viral promotional knitwear packs with free nationwide delivery.",
    descriptionAr: "علامة الأزياء الرجالية الأنيقة المتخصصة في السلهام الخليجي بدون غطاء رأس وباقات البلوفرات الشتوية.",
    heroProducts: [
      {
        id: "mqm-sel",
        sku: "MQM-SEL-550",
        name: "Gulf Selham Without Hood (Luxury Wool Blend)",
        nameAr: "سلهام خليجي فاخر بدون قب",
        category: "Ceremonial Capes & Selham",
        wholesalePriceMad: 380,
        retailPriceMad: 550,
        minWholesaleQty: 5,
        featuredOffer: "550 MAD (Livraison Gratuite Incluse)",
        specifications: { Coupe: "Coupe Golfe sans capuche", Matière: "Laine d'Australie & Soie", Finition: "Sfifa artisanale or", Livraison: "Gratuite partout au Maroc" },
        stockAvailableUnits: 340,
        status: "ACTIVE",
      },
      {
        id: "mqm-swtr",
        sku: "MQM-SWTR-5PK",
        name: "Pack 5x Jacquard Knit Sweaters (Assorted Colors)",
        nameAr: "عرض 5 بلوفرات تريكو جاكار ألوان متنوعة",
        category: "Winter Promotional Packs",
        wholesalePriceMad: 125,
        retailPriceMad: 199,
        minWholesaleQty: 10,
        featuredOffer: "199 MAD les 5 pièces (Livraison Gratuite)",
        specifications: { Contenu: "5 Pulls Jacquard col V & Rond", Tailles: "M / L / XL / XXL", Promo: "199 MAD Livraison Offerte", Expédition: "24h chrono via Ozon Express" },
        stockAvailableUnits: 2800,
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "le-reem",
    name: "LE REEM",
    nameAr: "لو ريم",
    tagline: "Chaussures du Désert & Maroquinerie Saharienne",
    taglineAr: "أحذية الصحراء والمصنوعات الجلدية الراقية",
    industry: "Artisanal Footwear & Desert Leathergoods",
    brandAccentColor: "#EAB308",
    logoInitials: "LR",
    revenueMtdMad: 2150000,
    marginPct: 32.1,
    activeOrdersCount: 2410,
    description: "Desert-themed footwear handcrafted from natural Moroccan leathers, desert chukka boots, and ergonomic sahraoui babouches.",
    descriptionAr: "أحذية وصنادل مستوحاة من سحر الصحراء، مصنوعة يدوياً من أجود الجلود الطبيعية المغربية.",
    heroProducts: [
      {
        id: "lrm-bab",
        sku: "LRM-BAB-GOLD",
        name: "Babouche Sahraouie Royale Cuir Pleine Fleur",
        nameAr: "بلغة صحراوية ملكية جلد طبيعي",
        category: "Artisanal Desert Babouches",
        wholesalePriceMad: 140,
        retailPriceMad: 240,
        minWholesaleQty: 10,
        specifications: { Semelle: "Cuir tanné végétal", Confort: "Mousse ergonomique", Teinte: "Ocre & Doré naturel" },
        stockAvailableUnits: 450,
        status: "ACTIVE",
      },
      {
        id: "lrm-snd",
        sku: "LRM-SND-DES",
        name: "Sandale Caravanière Cuir Tressé",
        nameAr: "صندل قوافل الصحراء جلد مضفور",
        category: "Desert Summer Sandals",
        wholesalePriceMad: 110,
        retailPriceMad: 190,
        minWholesaleQty: 10,
        specifications: { Tressage: "Artisanal à la main", Résistance: "Semelle crantée tout-terrain" },
        stockAvailableUnits: 380,
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "sabr",
    name: "SABR",
    nameAr: "صبر",
    tagline: "Haute Parfumerie Orientale & Extraits d'Oud Pur",
    taglineAr: "العطور الشرقية الفاخرة وخلاصات العود النقي",
    industry: "Luxury Perfumes & Fragrances",
    brandAccentColor: "#A855F7",
    logoInitials: "SB",
    revenueMtdMad: 1620000,
    marginPct: 44.0,
    activeOrdersCount: 1890,
    description: "High-concentration Extrait de Parfum (30% essence), precious Cambodian Oud, Taif Rose, and royal amber accords.",
    descriptionAr: "دار العطور الشرقية المتخصصة في خلاصات العود الكمبودي النقي والورد الطائفي والعنبر الملكي بتركيز 30%.",
    heroProducts: [
      {
        id: "sbr-oud",
        sku: "SBR-OUD-100ML",
        name: "Extrait de Parfum Oud Royal 100ml",
        nameAr: "عطر عود ملكي مركز 100 مل",
        category: "Extrait de Parfum (30%)",
        wholesalePriceMad: 280,
        retailPriceMad: 590,
        minWholesaleQty: 6,
        specifications: { Contenance: "100ml Flacon Verre Lourd", Notes: "Oud Cambodgien, Ambre Gris, Safran", Sillage: "Longue tenue 48h garantie" },
        stockAvailableUnits: 510,
        status: "ACTIVE",
      },
      {
        id: "sbr-musk",
        sku: "SBR-MSK-50ML",
        name: "Musk Blanc Tahara Velours 50ml",
        nameAr: "مسك الطهارة الأبيض المخملي 50 مل",
        category: "Pure Concentrated Oil",
        wholesalePriceMad: 85,
        retailPriceMad: 180,
        minWholesaleQty: 12,
        specifications: { Texture: "Huile soyeuse sans alcool", Usage: "Unisexe corps & textile" },
        stockAvailableUnits: 890,
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "arzi",
    name: "ARZI",
    nameAr: "أرزي",
    tagline: "Ébénisterie d'Art & Cèdre de l'Atlas Sculpté",
    taglineAr: "النجارة الفنية وخشب الأرز الأطلسي المنحوت",
    industry: "Artisan Woodworking & Furniture",
    brandAccentColor: "#D97706",
    logoInitials: "AZ",
    revenueMtdMad: 720000,
    marginPct: 36.0,
    activeOrdersCount: 140,
    description: "Bespoke handcrafted architectural cedarwood furniture, calligraphy-carved doors, and luxury jewelry chests.",
    descriptionAr: "صناعة التحف الخشبية والأثاث الفاخر من خشب الأرز المغربي العطر المنقوش بالخط العربي الأصيل.",
    heroProducts: [
      {
        id: "arz-box",
        sku: "ARZ-BOX-ROYAL",
        name: "Coffret Bijoux Cèdre de l'Atlas Gravure Calligraphie",
        nameAr: "صندوق مجوهرات من خشب الأرز منقوش",
        category: "Handcrafted Decorative Boxes",
        wholesalePriceMad: 320,
        retailPriceMad: 550,
        minWholesaleQty: 5,
        specifications: { Bois: "Cèdre massif de l'Atlas naturel", Incrustation: "Nacre et maillechort", Intérieur: "Velours noir protecteur" },
        stockAvailableUnits: 95,
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "dou",
    name: "DÔU",
    nameAr: "ضوء",
    tagline: "Éclairage Intelligent & Éléments Néon Riad",
    taglineAr: "الإضاءة الذكية والنيون المعماري",
    industry: "Smart LED Lighting & Electricals",
    brandAccentColor: "#EF4444",
    logoInitials: "DÔ",
    revenueMtdMad: 430000,
    marginPct: 24.2,
    activeOrdersCount: 580,
    description: "Architectural linear LED strip lighting, custom silicone neon signage for riads, and high-efficiency wiring fixtures.",
    descriptionAr: "حلول الإضاءة الخطية الذكية والنيون المعماري المخصص للرياضات والفلل والفنادق الفاخرة.",
    heroProducts: [
      {
        id: "dou-neon",
        sku: "DOU-NEON-FLEX",
        name: "Bandeau Silicone Neon Flex 24V Warm Amber 5m",
        nameAr: "شريط نيون سيليكون مرن 24 فولت 5 أمتار",
        category: "Architectural Linear LED",
        wholesalePriceMad: 95,
        retailPriceMad: 185,
        minWholesaleQty: 10,
        specifications: { Tension: "24V DC Haute Densité", Protection: "IP67 Étanche Extérieur", Température: "2700K Blanc Chaud Ambré" },
        stockAvailableUnits: 620,
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "cervid",
    name: "CERVID",
    nameAr: "سيرفيد",
    tagline: "Bagagerie Exécutive & Accessoires de Voyage",
    taglineAr: "حقائب السفر التنفيذية والملحقات الجلدية",
    industry: "Executive Travelgoods & Holding Assets",
    brandAccentColor: "#EC4899",
    logoInitials: "CV",
    revenueMtdMad: 210000,
    marginPct: 38.5,
    activeOrdersCount: 190,
    description: "Premium executive leather travel bags, laptop folios, and specialized holding corporate logistics merchandise.",
    descriptionAr: "حقائب السفر التنفيذية المصنوعة من الجلد الفاخر للرحلات والعمليات الإدارية الرفيعة.",
    heroProducts: [
      {
        id: "crv-bag",
        sku: "CRV-WEEK-LEATH",
        name: "Weekender Bag Cuir Fauve Pleine Fleur",
        nameAr: "حقيبة سفر نهاية الأسبوع جلد طبيعي",
        category: "Executive Luggage",
        wholesalePriceMad: 650,
        retailPriceMad: 1190,
        minWholesaleQty: 4,
        specifications: { Dimensions: "55cm x 30cm x 28cm (Cabine)", Cuir: "Veau pleine fleur ciré main", Quincaillerie: "Laiton brossé vieilli" },
        stockAvailableUnits: 80,
        status: "ACTIVE",
      },
    ],
  },
];

export function BrandPortfolioHub() {
  const [selectedBrandId, setSelectedBrandId] = React.useState<HoldingBrandId>("mlahfna");
  const [searchFilter, setSearchFilter] = React.useState("");
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const currentBrand = HOLDING_BRANDS.find((b) => b.id === selectedBrandId) || HOLDING_BRANDS[0];

  const totalHoldingRevenue = HOLDING_BRANDS.reduce((acc, b) => acc + b.revenueMtdMad, 0);
  const totalHoldingOrders = HOLDING_BRANDS.reduce((acc, b) => acc + b.activeOrdersCount, 0);

  const filteredProducts = currentBrand.heroProducts.filter((p) =>
    p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.nameAr.includes(searchFilter) ||
    p.sku.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const handleApplyPricingAdjustment = (sku: string) => {
    setToastMessage(`Tier-pricing margins recalculated for SKU: ${sku}. Synced across catalog.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] text-xs font-mono font-medium animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HOLDING HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30">
              PILLAR #12
            </span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
              7 Strategic Brand Lines
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              PORTFOLIO CONSOLIDATED
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Multi-Brand Holding Ecosystem
            </h1>
            <span className="text-sm sm:text-base font-bold text-[#EF4444]" dir="rtl">
              محفظة العلامات التجارية للمجموعة القابضة
            </span>
          </div>

          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            Isolated catalog specifications, dedicated wholesale margins, and unified holding P&amp;L across MLAHFNA, Le Reem, Sabr, Arzi, Muqam, Dôu, and Cervid.
          </p>
        </div>

        <div className="flex items-center gap-4 p-3 rounded-xl bg-[#0b0f19] border border-slate-700/80 font-mono text-xs">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Holding Revenue MTD</span>
            <span className="text-base font-black text-emerald-400">
              {totalHoldingRevenue.toLocaleString()} MAD
            </span>
          </div>
          <div className="border-s border-slate-700 ps-4">
            <span className="text-[10px] text-slate-400 block uppercase">Monthly Orders</span>
            <span className="text-base font-black text-white">
              {totalHoldingOrders.toLocaleString()} Orders
            </span>
          </div>
        </div>
      </div>

      {/* BRAND SELECTOR CAROUSEL TABS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {HOLDING_BRANDS.map((brand) => {
          const isSelected = brand.id === selectedBrandId;
          return (
            <button
              key={brand.id}
              onClick={() => setSelectedBrandId(brand.id)}
              className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "bg-[#111827] border-[#EF4444] shadow-lg shadow-[#EF4444]/10"
                  : "bg-[#0b0f19] border-slate-700/80 hover:border-slate-600 hover:bg-slate-900/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex items-center justify-center h-8 w-8 rounded-xl font-black text-xs shadow-inner"
                  style={{
                    backgroundColor: `${brand.brandAccentColor}20`,
                    color: brand.brandAccentColor,
                    borderColor: `${brand.brandAccentColor}50`,
                  }}
                >
                  {brand.logoInitials}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {brand.marginPct}% Marge
                </span>
              </div>

              <div className="mt-2">
                <h4 className="text-xs font-black text-white">{brand.name}</h4>
                <p className="text-[10px] font-bold text-slate-400" dir="rtl">{brand.nameAr}</p>
                <span className="text-[10px] font-mono text-emerald-400 block mt-1">
                  {(brand.revenueMtdMad / 1000000).toFixed(2)}M MAD
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* SELECTED BRAND DEEP-DIVE VIEW */}
      <div className="rounded-2xl bg-[#111827] border border-slate-700/80 shadow-xl overflow-hidden space-y-6 p-6">
        {/* Brand Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div
              className="flex items-center justify-center h-14 w-14 rounded-2xl text-xl font-black shadow-lg"
              style={{
                backgroundColor: `${currentBrand.brandAccentColor}25`,
                color: currentBrand.brandAccentColor,
                border: `1px solid ${currentBrand.brandAccentColor}60`,
              }}
            >
              {currentBrand.logoInitials}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white">{currentBrand.name}</h2>
                <span className="text-sm font-bold text-[#EF4444]" dir="rtl">{currentBrand.nameAr}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                  {currentBrand.industry}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 font-medium">
                {currentBrand.tagline} • <span dir="rtl">{currentBrand.taglineAr}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="p-3 rounded-xl bg-[#0b0f19] border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">Net Operating Margin</span>
              <span className="text-sm font-bold text-emerald-400">+{currentBrand.marginPct}%</span>
            </div>
            <div className="p-3 rounded-xl bg-[#0b0f19] border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase">Active Orders</span>
              <span className="text-sm font-bold text-white">{currentBrand.activeOrdersCount} Livraisons</span>
            </div>
          </div>
        </div>

        {/* LEGAL & OMPIC PDF DOCUMENTS MANAGEMENT MODULE */}
        <BrandLegalDocumentsPanel
          brandId={currentBrand.id}
          brandName={currentBrand.name}
          brandNameAr={currentBrand.nameAr}
        />

        {/* Hero Product Catalog Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Tag className="h-4 w-4 text-[#EF4444]" />
                <span>Flagship Hero SKUs &amp; Product Specifications</span>
              </h3>
              <p className="text-xs text-slate-400">
                Managed wholesale thresholds, dimensions, and bundled promotional pricing rules.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search brand products..."
                className="w-full ps-9 pe-3 py-1.5 rounded-xl bg-[#121418] border border-[#242F49] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#EF4444] font-mono"
              />
            </div>
          </div>

          {/* Product Cards (Staggered 80ms - Strictly Name, Dimensions & Wholesale/Retail Pricing) */}
          <StaggeredContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((product) => (
              <StaggeredItem
                key={product.id}
                className="p-5 rounded-2xl bg-[#1B1E2F] border border-[#242F49] shadow-md hover:border-[#EF4444]/60 transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 tabular-nums">
                      {product.sku}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
                      CATALOG VERIFIED
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white line-clamp-1">{product.name}</h4>
                    <p className="text-xs font-bold text-[#EF4444]" dir="rtl">{product.nameAr}</p>
                    <span className="text-[11px] text-slate-400 font-mono">{product.category}</span>
                  </div>

                  {product.featuredOffer && (
                    <div className="p-2 rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/30 text-[11px] font-mono font-bold text-[#22C55E] flex items-center gap-1.5 tabular-nums">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>{product.featuredOffer}</span>
                    </div>
                  )}

                  {/* Pricing Matrix (Strict Monospace Numerals) */}
                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[#121418] border border-[#242F49] text-xs font-mono tabular-nums">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase">Wholesale (Gros)</span>
                      <span className="text-sm font-bold text-[#22C55E]">{product.wholesalePriceMad} MAD</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase">Retail (Détail)</span>
                      <span className="text-sm font-bold text-white">{product.retailPriceMad} MAD</span>
                    </div>
                  </div>

                  {/* Standardized Dimensions & Specifications */}
                  <div className="space-y-1 pt-1 font-mono text-[11px] tabular-nums">
                    <span className="text-[10px] uppercase text-slate-400 font-bold block">Dimensions &amp; Specs:</span>
                    {Object.entries(product.specifications).map(([key, val]) => (
                      <div key={key} className="flex justify-between text-slate-300 py-0.5 border-b border-[#242F49]/60">
                        <span className="text-slate-400">{key}:</span>
                        <span className="font-semibold text-white">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#242F49] flex items-center justify-end text-xs font-mono">
                  <button
                    onClick={() => handleApplyPricingAdjustment(product.sku)}
                    className="flex items-center gap-1 text-[11px] text-[#EF4444] hover:text-white font-bold cursor-pointer transition-colors"
                  >
                    <span>Recalculate</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </StaggeredItem>
            ))}
          </StaggeredContainer>
        </div>
      </div>
    </div>
  );
}
