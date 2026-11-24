export type BlockType =
  | "HERO_BANNER"
  | "PRODUCT_GRID"
  | "FABRIC_SPEC"
  | "VIDEO_REEL"
  | "PHOTO_REVIEWS"
  | "BUNDLE_BUILDER"
  | "FAQ";

export interface HeroBannerConfig {
  headlineAr: string;
  subheadlineAr: string;
  ctaTextAr: string;
  ctaTargetBlockId?: string;
  badgeTextAr: string;
  bgImageUrl: string;
  overlayOpacity: number; // 0 to 100
  textColor: string;
  alignment: "center" | "start" | "end";
}

export interface ProductGridConfig {
  sectionTitleAr: string;
  sectionSubtitleAr: string;
  columns: 2 | 3 | 4;
  showDimensionsBadge: boolean;
  showWholesaleTier: boolean;
  limitItems: number;
}

export interface FabricSpecConfig {
  titleAr: string;
  subtitleAr: string;
  dimensionsText: string; // e.g. "4.50m × 1.50m"
  fabricCompositionAr: string;
  weavingDensityAr: string;
  breathabilityRating: number; // 1 to 5
  washCareInstructionsAr: string;
  originBadgeAr: string;
  authenticitySealTextAr: string;
}

export interface VideoReelItem {
  id: string;
  videoUrl: string;
  posterUrl: string;
  titleAr: string;
  linkedSku?: string;
  viewsCountText: string;
}

export interface VideoReelConfig {
  sectionTitleAr: string;
  sectionSubtitleAr: string;
  reels: VideoReelItem[];
}

export interface PhotoReviewItem {
  id: string;
  authorName: string;
  city: string;
  rating: number; // 1 to 5
  commentAr: string;
  photoUrl: string;
  productNameAr: string;
  verifiedBuyer: boolean;
  dateText: string;
}

export interface PhotoReviewsConfig {
  sectionTitleAr: string;
  sectionSubtitleAr: string;
  reviews: PhotoReviewItem[];
}

export interface BundleTierItem {
  id: string;
  itemCount: number;
  discountPercentage: number;
  badgeAr: string;
  freeShipping: boolean;
}

export interface BundleBuilderConfig {
  sectionTitleAr: string;
  sectionSubtitleAr: string;
  baseUnitPriceMad: number;
  tiers: BundleTierItem[];
}

export interface FaqItem {
  id: string;
  questionAr: string;
  answerAr: string;
}

export interface FaqConfig {
  sectionTitleAr: string;
  sectionSubtitleAr: string;
  faqs: FaqItem[];
}

export type BlockConfig =
  | { type: "HERO_BANNER"; config: HeroBannerConfig }
  | { type: "PRODUCT_GRID"; config: ProductGridConfig }
  | { type: "FABRIC_SPEC"; config: FabricSpecConfig }
  | { type: "VIDEO_REEL"; config: VideoReelConfig }
  | { type: "PHOTO_REVIEWS"; config: PhotoReviewsConfig }
  | { type: "BUNDLE_BUILDER"; config: BundleBuilderConfig }
  | { type: "FAQ"; config: FaqConfig };

export interface StorefrontBlock {
  id: string;
  type: BlockType;
  order: number;
  isEnabled: boolean;
  config: Record<string, unknown>;
}

export type PixelPlatform =
  | "META_PIXEL"
  | "TIKTOK_PIXEL"
  | "SNAPCHAT_PIXEL"
  | "CUSTOM_CSS"
  | "CUSTOM_JS";

export interface PixelConfigRecord {
  id: string;
  platform: PixelPlatform;
  name: string;
  pixelId: string;
  scriptCode: string;
  isEnabled: boolean;
  isValid: boolean;
  validationError?: string;
  slot: "HEAD" | "BODY_START" | "BODY_END";
  updatedAt: string;
}

export interface StorefrontThemeSettings {
  accentColor: string;
  darkAccent: string;
  lightAccent: string;
  borderRadius: "rounded-lg" | "rounded-xl" | "rounded-2xl" | "rounded-3xl";
  headerTitleAr: string;
  currencySymbol: string;
  freeShippingThresholdMad: number;
}

export interface StorefrontPageData {
  brandSlug: string;
  brandName: string;
  brandNameAr: string;
  brandCode: string;
  theme: StorefrontThemeSettings;
  blocks: StorefrontBlock[];
  pixels: PixelConfigRecord[];
  globalKillSwitchActive: boolean;
  version: number;
  publishedAt?: string;
}

export interface CartItem {
  sku: string;
  nameAr: string;
  dimensions: string;
  priceMad: number;
  quantity: number;
  imageUrl?: string;
  brandCode: string;
}

export interface ExpressCodSubmission {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  deliveryDate: string;
  timeSlot: string;
  notes?: string;
  carrier: "OZON_EXPRESS" | "CATHEDIS";
  items: CartItem[];
  totalMad: number;
  brandCode: string;
}
