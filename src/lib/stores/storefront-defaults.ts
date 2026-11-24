import {
  type StorefrontPageData,
  type StorefrontBlock,
  type PixelConfigRecord,
  type PixelPlatform,
  type HeroBannerConfig,
  type ProductGridConfig,
  type FabricSpecConfig,
  type VideoReelConfig,
  type PhotoReviewsConfig,
  type BundleBuilderConfig,
  type FaqConfig,
} from "@/types/storefront-builder";
import { CORE_HOLDING_BRANDS } from "@/lib/brands/holding-brands-store";

export const BRAND_SLUG_TO_CODE: Record<string, string> = {
  mlahfna: "MLH",
  muqam: "MQM",
  dou: "DOU",
  "le-reem": "LRM",
  sabr: "SBR",
  arzi: "ARZ",
  cervid: "CRV",
};

export const BRAND_CODE_TO_SLUG: Record<string, string> = {
  MLH: "mlahfna",
  MQM: "muqam",
  DOU: "dou",
  LRM: "le-reem",
  SBR: "sabr",
  ARZ: "arzi",
  CRV: "cervid",
};

export function getDefaultBlocksForBrand(brandSlug: string): StorefrontBlock[] {
  const brand = CORE_HOLDING_BRANDS.find((b) => b.slug === brandSlug) ?? CORE_HOLDING_BRANDS[0];

  const heroConfig: HeroBannerConfig = {
    headlineAr: brand.taglineAr || `تشكيلة ${brand.nameAr} الملكية الفاخرة`,
    subheadlineAr: "أصالة التراث الصحراوي بأجود خامات القطن والحرير مع التوصيل السريع والدفع عند الاستلام",
    ctaTextAr: "اكتشفي المجموعة الحصرية",
    ctaTargetBlockId: "block-products",
    badgeTextAr: "توصيل مجاني للطلبات فوق 500 درهم 🚚",
    bgImageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1800&q=80",
    overlayOpacity: 70,
    textColor: "#FFFFFF",
    alignment: "center",
  };

  const fabricSpecConfig: FabricSpecConfig = {
    titleAr: "مواصفات الملحفة الملكية المعتمدة",
    subtitleAr: "معايير الجودة القياسية لعلامة ملاحفنا هولدينغ (4.50م × 1.50م)",
    dimensionsText: "4.50m × 1.50m",
    fabricCompositionAr: "100% قطن طبيعي فائق النعومة مع نيلة صحراوية ملكية أصلية",
    weavingDensityAr: "120 خيط/سم² - كثافة مزدوجة تقاوم الغسيل المتكرر",
    breathabilityRating: 5,
    washCareInstructionsAr: "غسيل يدوي أو آلي بماء بارد (30°C) للحفاظ على ثبات الألوان ونعومة القماش",
    originBadgeAr: "العيون الساقية الحمراء — المملكة المغربية",
    authenticitySealTextAr: "ختم الجودة والأصالة الصحراوية المعتمد • MLAHFNA CERTIFIED",
  };

  const productGridConfig: ProductGridConfig = {
    sectionTitleAr: "أحدث تصاميم الملاحف والأثواب",
    sectionSubtitleAr: "متوفر بالقطعة وبالجملة (ابتداءً من 10 قطع) بتوصيل مباشر للمنزل",
    columns: 3,
    showDimensionsBadge: true,
    showWholesaleTier: true,
    limitItems: 6,
  };

  const bundleBuilderConfig: BundleBuilderConfig = {
    sectionTitleAr: "وفري أكثر مع باقات التوفير العائلية",
    sectionSubtitleAr: "اختاري ملحفتين أو أكثر واحصلي على خصم فوري وتوصيل مجاني لجميع مدن المغرب",
    baseUnitPriceMad: brand.products[0]?.retailPriceMAD ?? 75,
    tiers: [
      {
        id: "tier-1",
        itemCount: 1,
        discountPercentage: 0,
        badgeAr: "سعر الحبة الفردية",
        freeShipping: false,
      },
      {
        id: "tier-2",
        itemCount: 2,
        discountPercentage: 10,
        badgeAr: "خصم 10% • الأكثر طلباً",
        freeShipping: false,
      },
      {
        id: "tier-3",
        itemCount: 3,
        discountPercentage: 15,
        badgeAr: "خصم 15% + شحن مجاني 🎁",
        freeShipping: true,
      },
    ],
  };

  const videoReelConfig: VideoReelConfig = {
    sectionTitleAr: "فيديوهات واقعية من عميلاتنا",
    sectionSubtitleAr: "شوفي نعومة الثوب وانسيابية اللفة على الواقع قبل ما تشري",
    reels: [
      {
        id: "reel-1",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-modeling-a-flowy-dress-41618-large.mp4",
        posterUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
        titleAr: "تجربة ملحفة المهجر بالكريستال اللامع",
        linkedSku: brand.products[0]?.sku,
        viewsCountText: "14.2K مشاهدة",
      },
      {
        id: "reel-2",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-fashion-model-showing-off-traditional-attire-41619-large.mp4",
        posterUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80",
        titleAr: "طريقة لف الملحفة الصحراوية للمناسبات",
        linkedSku: brand.products[1]?.sku,
        viewsCountText: "28.5K مشاهدة",
      },
      {
        id: "reel-3",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-woman-in-stylish-traditional-garment-41620-large.mp4",
        posterUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80",
        titleAr: "فحص جودة القطن وثبات الصباغة",
        linkedSku: brand.products[2]?.sku,
        viewsCountText: "9.8K مشاهدة",
      },
    ],
  };

  const photoReviewsConfig: PhotoReviewsConfig = {
    sectionTitleAr: "آراء وتقييمات زبوناتنا بالصور",
    sectionSubtitleAr: "أكثر من 4,500 عميلة سعيدة عبر ربوع المملكة",
    reviews: [
      {
        id: "rev-1",
        authorName: "فاطمة الزهراء الشريف",
        city: "العيون",
        rating: 5,
        commentAr: "تبارك الله القماش ناعم بزاف والكريستال ثابت مع الغسيل والمقاس 4.50م وافي ومضبوط، شكراً ملاحفنا على المصداقية.",
        photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
        productNameAr: brand.products[0]?.nameAr ?? "ملحفة تركي المهجر",
        verifiedBuyer: true,
        dateText: "منذ يومين",
      },
      {
        id: "rev-2",
        authorName: "مريم العلمي",
        city: "الدار البيضاء (المعاريف)",
        rating: 5,
        commentAr: "وصلتني الطلبية في 24 ساعة عبر أوزون إكسبريس، حليت الكولية وشفت الثوب قبل ما نخلص الليفرور. قمة في الاحترافية!",
        photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
        productNameAr: brand.products[1]?.nameAr ?? "ملحفة تركي صقلي",
        verifiedBuyer: true,
        dateText: "منذ 4 أيام",
      },
      {
        id: "rev-3",
        authorName: "خديجة الفيلالي",
        city: "الداخلة",
        rating: 5,
        commentAr: "خديت الباك ديال 3 حبات وجاني الشحن فابور، الألوان فوتوكوبي ديال التصاور والصباغة ممتازة.",
        photoUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
        productNameAr: "باك التوفير الثلاثي",
        verifiedBuyer: true,
        dateText: "منذ أسبوع",
      },
    ],
  };

  const faqConfig: FaqConfig = {
    sectionTitleAr: "الأسئلة الشائعة حول الطلب والتوصيل",
    sectionSubtitleAr: "كل ما تحتاجين معرفته قبل تأكيد طلبك",
    faqs: [
      {
        id: "faq-1",
        questionAr: "كيف يتم الدفع والتوصيل؟",
        answerAr: "الدفع عند الاستلام 100% نقداً لموزع شركة الشحن (Ozon Express أو Cathedis). التوصيل يتم خلال 24 إلى 48 ساعة لكافة المدن المغربية.",
      },
      {
        id: "faq-2",
        questionAr: "هل يحق لي معاينة المنتج وفتح الطرد قبل الدفع؟",
        answerAr: "نعم وبكل تأكيد! سياستنا تضمن لك حق فتح الطرد والتأكد من مطابقة الملحفة والمقاس (4.50م × 1.50م) وجودة القماش بحضور رجل التوصيل قبل تسليم المبلغ.",
      },
      {
        id: "faq-3",
        questionAr: "ما هو المقاس الحقيقي للملحفة الصحراوية؟",
        answerAr: "جميع ملاحفنا مفصلة بالمقاس الصحراوي الأصيل المعتمد وهو بطول 4.50 أمتار وعرض 1.50 متر، لتمنحك اللفة التامة المريحة والساترة.",
      },
      {
        id: "faq-4",
        questionAr: "هل تتوفر أسعار الجملة للتاجرات والمحلات؟",
        answerAr: "نعم، نوفر أسعار الجملة التنافسية المباشرة من مستودعاتنا بالعيون ابتداءً من طلب 10 قطع، مع توفير فواتير رسمية ودعم فني متواصل.",
      },
    ],
  };

  return [
    {
      id: "block-hero",
      type: "HERO_BANNER",
      order: 1,
      isEnabled: true,
      config: heroConfig as unknown as Record<string, unknown>,
    },
    {
      id: "block-fabric",
      type: "FABRIC_SPEC",
      order: 2,
      isEnabled: true,
      config: fabricSpecConfig as unknown as Record<string, unknown>,
    },
    {
      id: "block-products",
      type: "PRODUCT_GRID",
      order: 3,
      isEnabled: true,
      config: productGridConfig as unknown as Record<string, unknown>,
    },
    {
      id: "block-bundle",
      type: "BUNDLE_BUILDER",
      order: 4,
      isEnabled: true,
      config: bundleBuilderConfig as unknown as Record<string, unknown>,
    },
    {
      id: "block-video",
      type: "VIDEO_REEL",
      order: 5,
      isEnabled: true,
      config: videoReelConfig as unknown as Record<string, unknown>,
    },
    {
      id: "block-reviews",
      type: "PHOTO_REVIEWS",
      order: 6,
      isEnabled: true,
      config: photoReviewsConfig as unknown as Record<string, unknown>,
    },
    {
      id: "block-faq",
      type: "FAQ",
      order: 7,
      isEnabled: true,
      config: faqConfig as unknown as Record<string, unknown>,
    },
  ];
}

export function getDefaultPixelConfigs(brandCode: string): PixelConfigRecord[] {
  return [
    {
      id: `pix-meta-${brandCode}`,
      platform: "META_PIXEL",
      name: "Meta Pixel (Facebook & Instagram Ads)",
      pixelId: "987654321098765",
      scriptCode: `<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '987654321098765');
fbq('track', 'PageView');
</script>`,
      isEnabled: true,
      isValid: true,
      slot: "HEAD",
      updatedAt: new Date().toISOString(),
    },
    {
      id: `pix-tiktok-${brandCode}`,
      platform: "TIKTOK_PIXEL",
      name: "TikTok Events Pixel",
      pixelId: "C1234567890ABCDEFGH1",
      scriptCode: `<!-- TikTok Pixel Code -->
<script>
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
  ttq.load('C1234567890ABCDEFGH1');
  ttq.page();
}(window, document, 'ttq');
</script>`,
      isEnabled: true,
      isValid: true,
      slot: "HEAD",
      updatedAt: new Date().toISOString(),
    },
    {
      id: `pix-snap-${brandCode}`,
      platform: "SNAPCHAT_PIXEL",
      name: "Snap Pixel (Snapchat Ads)",
      pixelId: "12345678-abcd-ef01-2345-6789abcdef01",
      scriptCode: `<!-- Snap Pixel Code -->
<script type='text/javascript'>
(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function()
{a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
a.queue=[];var s='script';r=t.createElement(s);r.async=!0;
r.src=n;var u=t.getElementsByTagName(s)[0];
u.parentNode.insertBefore(r,u);})(window,document,
'https://sc-static.net/scevent.min.js');
snaptr('init', '12345678-abcd-ef01-2345-6789abcdef01', {
'user_email': '__INSERT_USER_EMAIL__'
});
snaptr('track', 'PAGE_VIEW');
</script>`,
      isEnabled: false,
      isValid: true,
      slot: "HEAD",
      updatedAt: new Date().toISOString(),
    },
    {
      id: `pix-css-${brandCode}`,
      platform: "CUSTOM_CSS",
      name: "Custom CSS Accent Polish",
      pixelId: "css-override",
      scriptCode: `/* Custom CSS scoped to storefront elements */
.storefront-accent-glow {
  box-shadow: 0 0 20px rgba(164, 198, 57, 0.35);
}`,
      isEnabled: true,
      isValid: true,
      slot: "HEAD",
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function validatePixelOrScript(
  platform: PixelPlatform,
  pixelId: string,
  scriptCode: string
): { isValid: boolean; error?: string } {
  // Security Checks: Prevent access to admin tokens, cookies, or eval sinks
  const dangerousPatterns = [
    /document\.cookie/i,
    /localStorage/i,
    /sessionStorage/i,
    /eval\s*\(/i,
    /Function\s*\(/i,
    /\/api\/admin/i,
    /window\.location\.href\s*=/i,
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(scriptCode) || pattern.test(pixelId)) {
      return {
        isValid: false,
        error: "تحذير أمني: تم رصد محاولة وصول لموارد محظورة (Cookie / Storage / Admin Shell / Eval).",
      };
    }
  }

  if (platform === "META_PIXEL") {
    if (pixelId.trim() && !/^\d{12,18}$/.test(pixelId.trim())) {
      return {
        isValid: false,
        error: "معرف Meta Pixel غير صالح (يجب أن يتكون من 12 إلى 18 رقماً).",
      };
    }
  } else if (platform === "TIKTOK_PIXEL") {
    if (pixelId.trim() && !/^[A-Z0-9]{15,25}$/i.test(pixelId.trim())) {
      return {
        isValid: false,
        error: "معرف TikTok Pixel غير صالح (أحرف وأرقام بطول 15-25 خانة).",
      };
    }
  } else if (platform === "SNAPCHAT_PIXEL") {
    if (
      pixelId.trim() &&
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(pixelId.trim())
    ) {
      return {
        isValid: false,
        error: "معرف Snap Pixel غير صالح (تنسيق UUID مطلوب: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx).",
      };
    }
  } else if (platform === "CUSTOM_CSS") {
    // Check balanced braces
    const openBraces = (scriptCode.match(/{/g) || []).length;
    const closeBraces = (scriptCode.match(/}/g) || []).length;
    if (openBraces !== closeBraces) {
      return {
        isValid: false,
        error: "خطأ في بناء كود CSS: الأقواس { } غير متطابقة.",
      };
    }
  }

  return { isValid: true };
}

export function getDefaultStorefrontData(brandSlug: string): StorefrontPageData {
  const brand = CORE_HOLDING_BRANDS.find((b) => b.slug === brandSlug) ?? CORE_HOLDING_BRANDS[0];
  const brandCode = BRAND_SLUG_TO_CODE[brandSlug] ?? "MLH";

  return {
    brandSlug: brand.slug,
    brandName: brand.name,
    brandNameAr: brand.nameAr,
    brandCode,
    theme: {
      accentColor: brand.dotColor || "#4C621A",
      darkAccent: "#151C08",
      lightAccent: "#D8EB8A",
      borderRadius: "rounded-2xl",
      headerTitleAr: brand.nameAr,
      currencySymbol: "MAD",
      freeShippingThresholdMad: 500,
    },
    blocks: getDefaultBlocksForBrand(brand.slug),
    pixels: getDefaultPixelConfigs(brandCode),
    globalKillSwitchActive: false,
    version: 1,
    publishedAt: new Date().toISOString(),
  };
}
