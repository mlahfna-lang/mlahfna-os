import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  Download,
  MessageCircle,
  Camera,
  Globe,
  Phone,
  Mail,
  Sparkles,
  ExternalLink,
  MapPin,
} from "lucide-react";
import { getBrandStudioProfile } from "@/features/brands/actions";

type QrLandingPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: QrLandingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getBrandStudioProfile(slug);
  if (!result.success) {
    return { title: "Brand Card Not Found" };
  }
  return {
    title: `${result.data.displayName} — ${result.data.nameAr}`,
    description: `${result.data.name} • MLAHFNA SARL AU, Laâyoune, Maroc`,
  };
}

async function QrLandingContent({
  params,
}: QrLandingPageProps) {
  const { slug } = await params;
  const result = await getBrandStudioProfile(slug);

  if (!result.success) {
    notFound();
  }

  // Project strictly public brand fields only
  const publicBrand = {
    slug: result.data.slug,
    displayName: result.data.displayName,
    name: result.data.name,
    nameAr: result.data.nameAr,
    accentColor: result.data.accentColor,
    vcardPhone: result.data.vcardPhone,
    vcardEmail: result.data.vcardEmail,
    vcardDownloadUrl: `/api/vcard/${result.data.slug}`,
    socialLinks: result.data.socialLinks,
  };

  const whatsappUrl =
    publicBrand.socialLinks.whatsapp ??
    `https://wa.me/${publicBrand.vcardPhone.replace(/[^\d]/g, "")}`;

  return (
    <div className="min-h-screen w-full bg-[#0B0B0C] text-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle Brand Accent Ambient Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full opacity-25 blur-[110px]"
        style={{ backgroundColor: publicBrand.accentColor }}
      />

      <article className="relative w-full max-w-md rounded-3xl border border-[#1B1E2F] bg-[#121418]/90 backdrop-blur-2xl shadow-2xl overflow-hidden">
        {/* Top Accent Specular Bar */}
        <div
          aria-hidden
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, #0B0B0C, ${publicBrand.accentColor}, #0B0B0C)`,
          }}
        />

        <div className="p-6 sm:p-8 space-y-6 text-center">
          {/* Brand Monogram & Identity */}
          <div className="flex flex-col items-center space-y-3">
            <div
              className="flex h-20 w-20 items-center justify-center rounded-3xl border text-2xl font-black tracking-tight text-white shadow-xl"
              style={{
                borderColor: `${publicBrand.accentColor}80`,
                background: `linear-gradient(145deg, ${publicBrand.accentColor}38, #1A1D24)`,
              }}
            >
              {publicBrand.displayName.slice(0, 2)}
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#242F49] bg-[#1A1D24]/80 px-3 py-1 text-[11px] font-semibold text-[#FFA586]">
                <Sparkles
                  className="h-3.5 w-3.5"
                  style={{ color: publicBrand.accentColor }}
                />
                <span>MLAHFNA HOLDING</span>
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white">
                {publicBrand.displayName}
              </h1>
              <p className="text-base font-bold text-slate-200">
                {publicBrand.nameAr}
              </p>
              <p className="text-xs text-slate-400">{publicBrand.name}</p>
            </div>
          </div>

          {/* Primary 1-Click vCard Download CTA */}
          <div className="space-y-2.5">
            <a
              href={publicBrand.vcardDownloadUrl}
              download={`${publicBrand.slug}.vcf`}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-black text-white shadow-xl transition-transform active:scale-[0.98] hover:opacity-95"
              style={{ backgroundColor: publicBrand.accentColor }}
            >
              <Download className="h-5 w-5" />
              <span>حفظ جهة الاتصال (.vcf) • Save Contact</span>
            </a>

            {/* Primary WhatsApp CTA */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl border border-emerald-500/40 bg-emerald-950/60 px-5 py-3 text-sm font-bold text-emerald-200 transition-colors hover:bg-emerald-900/70"
            >
              <MessageCircle className="h-5 w-5 text-[#10B981]" />
              <span>تواصل عبر واتساب • WhatsApp Direct</span>
            </a>
          </div>

          {/* Social & Direct Links */}
          <div className="space-y-2.5 text-start">
            {publicBrand.socialLinks.instagram && (
              <a
                href={publicBrand.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#1A1D24]/80 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#242F49] hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <Camera className="h-4 w-4 text-[#FFA586]" />
                  <span>Instagram Official</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            )}

            {publicBrand.socialLinks.tiktok && (
              <a
                href={publicBrand.socialLinks.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#1A1D24]/80 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#242F49] hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-slate-300" />
                  <span>TikTok Official</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            )}

            {publicBrand.socialLinks.facebook && (
              <a
                href={publicBrand.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#1A1D24]/80 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#242F49] hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-blue-400" />
                  <span>Facebook Page</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            )}

            {publicBrand.socialLinks.messenger && (
              <a
                href={publicBrand.socialLinks.messenger}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#1A1D24]/80 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#242F49] hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 text-sky-400" />
                  <span>Messenger Direct</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            )}

            {publicBrand.socialLinks.snapchat && (
              <a
                href={publicBrand.socialLinks.snapchat}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#1A1D24]/80 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#242F49] hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <Camera className="h-4 w-4 text-amber-300" />
                  <span>Snapchat Official</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            )}

            {publicBrand.socialLinks.x && (
              <a
                href={publicBrand.socialLinks.x}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#1A1D24]/80 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#242F49] hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-slate-200" />
                  <span>X (Twitter)</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            )}

            {publicBrand.socialLinks.website && (
              <a
                href={publicBrand.socialLinks.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#1A1D24]/80 px-4 py-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#242F49] hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-slate-300" />
                  <span>Site Web Officiel</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
              </a>
            )}

            <a
              href={`tel:${publicBrand.vcardPhone}`}
              className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#0B0B0C]/70 px-4 py-3 text-xs text-slate-300 transition-colors hover:border-[#242F49] hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#10B981]" />
                <span>اتصال مباشر</span>
              </span>
              <span className="font-mono-numbers font-bold" dir="ltr">
                {publicBrand.vcardPhone}
              </span>
            </a>

            <a
              href={`mailto:${publicBrand.vcardEmail}`}
              className="flex items-center justify-between rounded-2xl border border-[#1B1E2F] bg-[#0B0B0C]/70 px-4 py-3 text-xs text-slate-300 transition-colors hover:border-[#242F49] hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>البريد الإلكتروني</span>
              </span>
              <span className="font-mono-numbers font-semibold" dir="ltr">
                {publicBrand.vcardEmail}
              </span>
            </a>
          </div>

          {/* Public Location Footer */}
          <footer className="border-t border-[#1B1E2F] pt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-[#C8102E]" />
            <span>Laâyoune, Maroc • MLAHFNA SARL AU</span>
          </footer>
        </div>
      </article>
    </div>
  );
}

export default function PublicQrLandingPage({
  params,
}: QrLandingPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0B0C]" />}>
      <QrLandingContent params={params} />
    </Suspense>
  );
}
