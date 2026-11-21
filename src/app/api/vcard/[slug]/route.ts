import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const CanonicalBrandSlugSchema = z.enum([
  "mlahfna",
  "muqam",
  "dou",
  "sabr",
  "le-reem",
  "arzi",
  "cervid",
]);

type CanonicalBrandSlug = z.infer<typeof CanonicalBrandSlugSchema>;

const SLUG_TO_BRAND_CODE: Record<CanonicalBrandSlug, string> = {
  mlahfna: "MLAHFNA",
  muqam: "MUQAM",
  dou: "DOU",
  sabr: "SABR",
  "le-reem": "LE_REEM",
  arzi: "ARZI",
  cervid: "CERVID",
};

interface PublicBrandVcardContact {
  slug: CanonicalBrandSlug;
  displayName: string;
  name: string;
  nameAr: string;
  segment: string;
  phone: string;
  email: string;
  website: string;
  instagram?: string;
}

const CANONICAL_VCARD_CONTACTS: Record<
  CanonicalBrandSlug,
  PublicBrandVcardContact
> = {
  mlahfna: {
    slug: "mlahfna",
    displayName: "MLAHFNA",
    name: "Mlahfna Heritage",
    nameAr: "ملحفنا للتراث الصحراوي",
    segment: "HAUTE_COUTURE_SAHARIENNE",
    phone: "+212661000001",
    email: "contact@mlahfna.ma",
    website: "https://mlahfna.ma/brands/mlahfna",
    instagram: "https://instagram.com/mlahfna.official",
  },
  muqam: {
    slug: "muqam",
    displayName: "MUQAM",
    name: "Muqam Haute Modestie",
    nameAr: "مقام للموضة المحتشمة",
    segment: "MODEST_CONTEMPORARY",
    phone: "+212661000002",
    email: "muqam@mlahfna.ma",
    website: "https://mlahfna.ma/brands/muqam",
    instagram: "https://instagram.com/muqam.official",
  },
  dou: {
    slug: "dou",
    displayName: "DÔU",
    name: "Dôu Soie & Cérémonie",
    nameAr: "ضوء للحرير والمناسبات",
    segment: "LUXURY_SILK_CEREMONY",
    phone: "+212661000003",
    email: "dou@mlahfna.ma",
    website: "https://mlahfna.ma/brands/dou",
    instagram: "https://instagram.com/dou.official",
  },
  sabr: {
    slug: "sabr",
    displayName: "SABR",
    name: "Sabr Lignes Pures",
    nameAr: "صبر للأقمشة العضوية",
    segment: "ORGANIC_MINIMALIST",
    phone: "+212661000004",
    email: "sabr@mlahfna.ma",
    website: "https://mlahfna.ma/brands/sabr",
    instagram: "https://instagram.com/sabr.official",
  },
  "le-reem": {
    slug: "le-reem",
    displayName: "LE REEM",
    name: "Le Reem Mariage & Broderie",
    nameAr: "الريم لفساتين الأعراس",
    segment: "BRIDAL_COUTURE",
    phone: "+212661000005",
    email: "lereem@mlahfna.ma",
    website: "https://mlahfna.ma/brands/le-reem",
    instagram: "https://instagram.com/lereem.official",
  },
  arzi: {
    slug: "arzi",
    displayName: "ARZI",
    name: "Arzi Desert Casual",
    nameAr: "أرضي لملابس الشارع الصحراوي",
    segment: "DESERT_STREETWEAR",
    phone: "+212661000006",
    email: "arzi@mlahfna.ma",
    website: "https://mlahfna.ma/brands/arzi",
    instagram: "https://instagram.com/arzi.official",
  },
  cervid: {
    slug: "cervid",
    displayName: "CERVID",
    name: "Cervid Maroquinerie",
    nameAr: "سرفيد للمصنوعات الجلدية",
    segment: "ARTISANAL_LEATHER",
    phone: "+212661000007",
    email: "cervid@mlahfna.ma",
    website: "https://mlahfna.ma/brands/cervid",
    instagram: "https://instagram.com/cervid.official",
  },
};

function escapeVcardText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function buildRfc6350Vcard(contact: PublicBrandVcardContact): string {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:4.0",
    `FN:${escapeVcardText(contact.displayName)}`,
    `N:${escapeVcardText(contact.displayName)};;;;`,
    `ORG:${escapeVcardText("MLAHFNA SARL AU")};${escapeVcardText(contact.displayName)}`,
    `TITLE:${escapeVcardText(`${contact.name} | ${contact.nameAr}`)}`,
    `TEL;TYPE=work,voice;VALUE=uri:tel:${contact.phone.replace(/\s+/g, "")}`,
    `EMAIL;TYPE=work:${escapeVcardText(contact.email)}`,
    "ADR;TYPE=work:;;Laayoune;;Laayoune-Sakia El Hamra;;Morocco",
    `URL:${contact.website}`,
  ];

  if (contact.instagram) {
    lines.push(`URL;TYPE=social:${contact.instagram}`);
  }

  lines.push(
    `NOTE:${escapeVcardText(`${contact.name} — MLAHFNA SARL AU Holding (Laayoune, Morocco)`)}`,
    "END:VCARD"
  );

  return `${lines.join("\r\n")}\r\n`;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
): Promise<Response> {
  const { slug: rawSlug } = await context.params;
  const normalizedSlug = rawSlug.trim().toLowerCase();
  const parsedSlug = CanonicalBrandSlugSchema.safeParse(normalizedSlug);

  if (!parsedSlug.success) {
    return NextResponse.json(
      {
        error: "Brand vCard not found for the requested slug.",
        code: "BRAND_NOT_FOUND",
      },
      { status: 404 }
    );
  }

  const slug = parsedSlug.data;
  const fallbackContact = CANONICAL_VCARD_CONTACTS[slug];
  let publicContact: PublicBrandVcardContact = fallbackContact;

  try {
    const dbBrand = await prisma.brand.findUnique({
      where: { code: SLUG_TO_BRAND_CODE[slug] },
      select: {
        name: true,
        nameAr: true,
        segment: true,
        isActive: true,
      },
    });

    if (dbBrand && dbBrand.isActive) {
      publicContact = {
        ...fallbackContact,
        name: dbBrand.name.trim() || fallbackContact.name,
        nameAr: dbBrand.nameAr.trim() || fallbackContact.nameAr,
        segment: dbBrand.segment.trim() || fallbackContact.segment,
      };
    }
  } catch {
    // Graceful fallback to canonical public brand registry when DB is unavailable or unseeded
    publicContact = fallbackContact;
  }

  const vcardBody = buildRfc6350Vcard(publicContact);

  return new Response(vcardBody, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}.vcf"`,
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
