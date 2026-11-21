"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/features/holding/contracts";

const CanonicalBrandSlugSchema = z.enum([
  "mlahfna",
  "muqam",
  "dou",
  "sabr",
  "le-reem",
  "arzi",
  "cervid",
]);

export type CanonicalBrandSlug = z.infer<typeof CanonicalBrandSlugSchema>;

const BrandSocialLinksSchema = z
  .object({
    instagram: z.string().url().optional(),
    whatsapp: z.string().url().optional(),
    tiktok: z.string().url().optional(),
    facebook: z.string().url().optional(),
    messenger: z.string().url().optional(),
    snapchat: z.string().url().optional(),
    x: z.string().url().optional(),
    website: z.string().url().optional(),
  })
  .catch({});

export type BrandSocialLinks = z.infer<typeof BrandSocialLinksSchema>;

export interface BrandStudioProfile {
  slug: CanonicalBrandSlug;
  code: string;
  brandCode:
    | "MLAHFNA"
    | "MUQAM"
    | "DOU"
    | "SABR"
    | "LE_REEM"
    | "ARZI"
    | "CERVID";
  displayName: string;
  name: string;
  nameAr: string;
  segment: string;
  accentColor: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardDownloadUrl: string;
  socialLinks: BrandSocialLinks;
  isActive: boolean;
  source: "DATABASE" | "CANONICAL_FALLBACK";
}

const CANONICAL_BRAND_PROFILES: readonly BrandStudioProfile[] = [
  {
    slug: "mlahfna",
    code: "MLAHFNA",
    brandCode: "MLAHFNA",
    displayName: "MLAHFNA",
    name: "Mlahfna Heritage",
    nameAr: "ملحفنا للتراث الصحراوي",
    segment: "HAUTE_COUTURE_SAHARIENNE",
    accentColor: "#690C25",
    vcardPhone: "+212661000001",
    vcardEmail: "contact@mlahfna.ma",
    vcardDownloadUrl: "/api/vcard/mlahfna",
    socialLinks: {
      whatsapp: "https://wa.me/212661000001",
      instagram: "https://instagram.com/mlahfna.official",
      tiktok: "https://tiktok.com/@mlahfna.official",
      facebook: "https://facebook.com/mlahfna.official",
      messenger: "https://m.me/mlahfna.official",
      snapchat: "https://snapchat.com/add/mlahfna.official",
      x: "https://x.com/mlahfna_ma",
    },
    isActive: true,
    source: "CANONICAL_FALLBACK",
  },
  {
    slug: "muqam",
    code: "MUQAM",
    brandCode: "MUQAM",
    displayName: "MUQAM",
    name: "Muqam Haute Modestie",
    nameAr: "مقام للموضة المحتشمة",
    segment: "MODEST_CONTEMPORARY",
    accentColor: "#B51A2B",
    vcardPhone: "+212661000002",
    vcardEmail: "muqam@mlahfna.ma",
    vcardDownloadUrl: "/api/vcard/muqam",
    socialLinks: {
      whatsapp: "https://wa.me/212661000002",
      instagram: "https://instagram.com/muqam.official",
      tiktok: "https://tiktok.com/@muqam.official",
      facebook: "https://facebook.com/muqam.official",
      messenger: "https://m.me/muqam.official",
      snapchat: "https://snapchat.com/add/muqam.official",
      x: "https://x.com/muqam_ma",
    },
    isActive: true,
    source: "CANONICAL_FALLBACK",
  },
  {
    slug: "dou",
    code: "DOU",
    brandCode: "DOU",
    displayName: "DÔU",
    name: "Dôu Soie & Cérémonie",
    nameAr: "ضوء للحرير والمناسبات",
    segment: "LUXURY_SILK_CEREMONY",
    accentColor: "#FFA586",
    vcardPhone: "+212661000003",
    vcardEmail: "dou@mlahfna.ma",
    vcardDownloadUrl: "/api/vcard/dou",
    socialLinks: {
      whatsapp: "https://wa.me/212661000003",
      instagram: "https://instagram.com/dou.official",
      tiktok: "https://tiktok.com/@dou.official",
      facebook: "https://facebook.com/dou.official",
      messenger: "https://m.me/dou.official",
      snapchat: "https://snapchat.com/add/dou.official",
      x: "https://x.com/dou_mlahfna",
    },
    isActive: true,
    source: "CANONICAL_FALLBACK",
  },
  {
    slug: "sabr",
    code: "SABR",
    brandCode: "SABR",
    displayName: "SABR",
    name: "Sabr Lignes Pures",
    nameAr: "صبر للأقمشة العضوية",
    segment: "ORGANIC_MINIMALIST",
    accentColor: "#10B981",
    vcardPhone: "+212661000004",
    vcardEmail: "sabr@mlahfna.ma",
    vcardDownloadUrl: "/api/vcard/sabr",
    socialLinks: {
      whatsapp: "https://wa.me/212661000004",
      instagram: "https://instagram.com/sabr.official",
      tiktok: "https://tiktok.com/@sabr.official",
      facebook: "https://facebook.com/sabr.official",
      messenger: "https://m.me/sabr.official",
      snapchat: "https://snapchat.com/add/sabr.official",
      x: "https://x.com/sabr_mlahfna",
    },
    isActive: true,
    source: "CANONICAL_FALLBACK",
  },
  {
    slug: "le-reem",
    code: "LE_REEM",
    brandCode: "LE_REEM",
    displayName: "LE REEM",
    name: "Le Reem Mariage & Broderie",
    nameAr: "الريم لفساتين الأعراس",
    segment: "BRIDAL_COUTURE",
    accentColor: "#C8102E",
    vcardPhone: "+212661000005",
    vcardEmail: "lereem@mlahfna.ma",
    vcardDownloadUrl: "/api/vcard/le-reem",
    socialLinks: {
      whatsapp: "https://wa.me/212661000005",
      instagram: "https://instagram.com/lereem.official",
      tiktok: "https://tiktok.com/@lereem.official",
      facebook: "https://facebook.com/lereem.official",
      messenger: "https://m.me/lereem.official",
      snapchat: "https://snapchat.com/add/lereem.official",
      x: "https://x.com/lereem_ma",
    },
    isActive: true,
    source: "CANONICAL_FALLBACK",
  },
  {
    slug: "arzi",
    code: "ARZI",
    brandCode: "ARZI",
    displayName: "ARZI",
    name: "Arzi Desert Casual",
    nameAr: "أرضي لملابس الشارع الصحراوي",
    segment: "DESERT_STREETWEAR",
    accentColor: "#F59E0B",
    vcardPhone: "+212661000006",
    vcardEmail: "arzi@mlahfna.ma",
    vcardDownloadUrl: "/api/vcard/arzi",
    socialLinks: {
      whatsapp: "https://wa.me/212661000006",
      instagram: "https://instagram.com/arzi.official",
      tiktok: "https://tiktok.com/@arzi.official",
      facebook: "https://facebook.com/arzi.official",
      messenger: "https://m.me/arzi.official",
      snapchat: "https://snapchat.com/add/arzi.official",
      x: "https://x.com/arzi_mlahfna",
    },
    isActive: true,
    source: "CANONICAL_FALLBACK",
  },
  {
    slug: "cervid",
    code: "CERVID",
    brandCode: "CERVID",
    displayName: "CERVID",
    name: "Cervid Maroquinerie",
    nameAr: "سرفيد للمصنوعات الجلدية",
    segment: "ARTISANAL_LEATHER",
    accentColor: "#242F49",
    vcardPhone: "+212661000007",
    vcardEmail: "cervid@mlahfna.ma",
    vcardDownloadUrl: "/api/vcard/cervid",
    socialLinks: {
      whatsapp: "https://wa.me/212661000007",
      instagram: "https://instagram.com/cervid.official",
      tiktok: "https://tiktok.com/@cervid.official",
      facebook: "https://facebook.com/cervid.official",
      messenger: "https://m.me/cervid.official",
      snapchat: "https://snapchat.com/add/cervid.official",
      x: "https://x.com/cervid_ma",
    },
    isActive: true,
    source: "CANONICAL_FALLBACK",
  },
];

const CANONICAL_BY_SLUG: Record<CanonicalBrandSlug, BrandStudioProfile> = {
  mlahfna: CANONICAL_BRAND_PROFILES[0],
  muqam: CANONICAL_BRAND_PROFILES[1],
  dou: CANONICAL_BRAND_PROFILES[2],
  sabr: CANONICAL_BRAND_PROFILES[3],
  "le-reem": CANONICAL_BRAND_PROFILES[4],
  arzi: CANONICAL_BRAND_PROFILES[5],
  cervid: CANONICAL_BRAND_PROFILES[6],
};

const CODE_TO_CANONICAL_SLUG: Readonly<Record<string, CanonicalBrandSlug>> = {
  MLAHFNA: "mlahfna",
  MUQAM: "muqam",
  DOU: "dou",
  "DÔU": "dou",
  SABR: "sabr",
  LE_REEM: "le-reem",
  "LE REEM": "le-reem",
  "LE-REEM": "le-reem",
  ARZI: "arzi",
  CERVID: "cervid",
};

const GetBrandStudioProfileInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Brand slug is required")
    .transform((v) => v.toLowerCase())
    .pipe(CanonicalBrandSlugSchema),
});

export async function getBrandStudioProfile(
  slug: string
): Promise<ActionResult<BrandStudioProfile>> {
  try {
    const parsed = GetBrandStudioProfileInputSchema.safeParse({ slug });
    if (!parsed.success) {
      return {
        success: false,
        error: "Marque introuvable. Slug canonique invalide.",
        code: "INVALID_BRAND_SLUG",
      };
    }

    const canonicalSlug = parsed.data.slug;
    const fallback = CANONICAL_BY_SLUG[canonicalSlug];

    try {
      const dbBrand = await prisma.brand.findUnique({
        where: { code: fallback.code },
        select: {
          code: true,
          name: true,
          nameAr: true,
          segment: true,
          isActive: true,
        },
      });

      if (!dbBrand) {
        return { success: true, data: fallback };
      }

      return {
        success: true,
        data: {
          ...fallback,
          code: dbBrand.code,
          name: dbBrand.name,
          nameAr: dbBrand.nameAr,
          segment: dbBrand.segment,
          isActive: dbBrand.isActive,
          source: "DATABASE",
        },
      };
    } catch {
      return { success: true, data: fallback };
    }
  } catch {
    return {
      success: false,
      error: "Impossible de charger le profil de la marque.",
      code: "BRAND_PROFILE_ERROR",
    };
  }
}

export async function listHoldingBrands(): Promise<
  ActionResult<BrandStudioProfile[]>
> {
  try {
    try {
      const rows = await prisma.brand.findMany({
        where: { isActive: true },
        select: {
          code: true,
          name: true,
          nameAr: true,
          segment: true,
          isActive: true,
        },
        orderBy: { createdAt: "asc" },
      });

      if (rows.length === 0) {
        return { success: true, data: [...CANONICAL_BRAND_PROFILES] };
      }

      const bySlug = new Map<CanonicalBrandSlug, BrandStudioProfile>();
      for (const row of rows) {
        const canonicalSlug = CODE_TO_CANONICAL_SLUG[row.code.trim().toUpperCase()];
        if (!canonicalSlug) {
          continue;
        }
        const fallback = CANONICAL_BY_SLUG[canonicalSlug];
        bySlug.set(canonicalSlug, {
          ...fallback,
          code: row.code,
          name: row.name,
          nameAr: row.nameAr,
          segment: row.segment,
          isActive: row.isActive,
          source: "DATABASE",
        });
      }

      // Preserve canonical holding order and backfill any unseeded canonical brand
      const merged = CANONICAL_BRAND_PROFILES.map(
        (canonical) => bySlug.get(canonical.slug) ?? canonical
      );

      return { success: true, data: merged };
    } catch {
      return { success: true, data: [...CANONICAL_BRAND_PROFILES] };
    }
  } catch {
    return {
      success: false,
      error: "Impossible de lister les marques du groupe.",
      code: "BRAND_LIST_ERROR",
    };
  }
}
