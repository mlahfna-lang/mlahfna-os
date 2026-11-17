import * as React from "react";

export function WhatsAppBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#25D366" />
      <path
        d="M17.5 14.3c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.95 1.16-.17.2-.35.23-.65.08-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.58c-.2 0-.52.08-.8.38-.27.3-1.05 1.03-1.05 2.5 0 1.48 1.08 2.9 1.23 3.1.15.2 2.12 3.24 5.14 4.54.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.08-.13-.27-.2-.57-.35z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function InstagramBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  const gradientId = "ig-brand-gradient";
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={gradientId} cx="20%" cy="100%" r="120%">
          <stop offset="0%" stopColor="#FFDC80" />
          <stop offset="20%" stopColor="#F77737" />
          <stop offset="40%" stopColor="#F56040" />
          <stop offset="60%" stopColor="#FD1D1D" />
          <stop offset="80%" stopColor="#E1306C" />
          <stop offset="100%" stopColor="#833AB4" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill={`url(#${gradientId})`} />
      <rect x="6.5" y="6.5" width="11" height="11" rx="3.2" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.8" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="15.5" cy="8.5" r="0.8" fill="#FFFFFF" />
    </svg>
  );
}

export function TikTokBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#010101" />
      <path
        d="M16.5 8.2a4.3 4.3 0 0 1-2.9-1.8V13.8a3.7 3.7 0 1 1-3.7-3.7c.3 0 .7.05 1 .13v2.1a1.7 1.7 0 1 0 1.2 1.6V4.5h2.2a4.3 4.3 0 0 0 2.2 2.8v.9z"
        fill="#FFFFFF"
      />
      <path
        d="M15.5 7.8a4.3 4.3 0 0 1-2.5-1.5v7.2a3.7 3.7 0 0 1-3.7 3.7 3.7 3.7 0 0 1-3.2-1.9 3.7 3.7 0 0 0 3.7 1.4 3.7 3.7 0 0 0 3.7-3.7V6.2a4.3 4.3 0 0 0 2-1.2v2.8z"
        fill="#00F2FE"
        opacity="0.85"
      />
      <path
        d="M13.6 6.3a4.3 4.3 0 0 0 2.9 1.9v-.8a4.3 4.3 0 0 1-2.2-2.8h-.7v1.7z"
        fill="#FF004F"
      />
    </svg>
  );
}

export function FacebookBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1877F2" />
      <path
        d="M13.5 19v-6.2h2.1l.3-2.4h-2.4V8.9c0-.7.2-1.2 1.2-1.2h1.3V5.6c-.2 0-1-.1-2-.1-2 0-3.3 1.2-3.3 3.5v1.4H8.6v2.4h2.1V19h2.8z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function MessengerBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  const gradientId = "msg-brand-gradient";
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00B2FF" />
          <stop offset="50%" stopColor="#006AFF" />
          <stop offset="100%" stopColor="#A033FF" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C6.5 2 2 6.1 2 11.2c0 2.9 1.4 5.5 3.7 7.2v3.6l3.4-1.9c.9.3 1.9.4 2.9.4 5.5 0 10-4.1 10-9.2S17.5 2 12 2z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M7 13.5l3.2-3.4 1.8 1.8 3.8-3.4-3.2 3.4-1.8-1.8L7 13.5z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function SnapchatBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#FFFC00" />
      <path
        d="M12 5.5c-2.3 0-3.6 1.7-3.6 3.4 0 .6.1 1.5.4 2.1-.6.2-1.3.6-1.3 1.2 0 .5.4.9 1 .9.2 0 .4 0 .6-.1-.1.4-.4 1.3-1.4 1.5-.3.1-.5.3-.5.6 0 .4.4.6.8.6.6 0 1.2-.2 1.7-.5.5.9 1.4 1.3 2.3 1.3.9 0 1.8-.4 2.3-1.3.5.3 1.1.5 1.7.5.4 0 .8-.2.8-.6 0-.3-.2-.5-.5-.6-1-.2-1.3-1.1-1.4-1.5.2.1.4.1.6.1.6 0 1-.4 1-.9 0-.6-.7-1-1.3-1.2.3-.6.4-1.5.4-2.1 0-1.7-1.3-3.4-3.6-3.4z"
        fill="#000000"
      />
    </svg>
  );
}

export function XBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#000000" stroke="#242F49" strokeWidth="0.8" />
      <path
        d="M14.8 6.5h1.9l-4.1 4.7 4.9 6.3h-3.8l-3-3.9-3.4 3.9H5.4l4.4-5.1L5.1 6.5h3.9l2.7 3.6 3.1-3.6zm-.7 9.8h1l-6.8-8.9h-1.1l6.9 8.9z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export const BRAND_SOCIAL_ICONS = {
  WHATSAPP: WhatsAppBrandIcon,
  INSTAGRAM: InstagramBrandIcon,
  TIKTOK: TikTokBrandIcon,
  FACEBOOK: FacebookBrandIcon,
  MESSENGER: MessengerBrandIcon,
  SNAPCHAT: SnapchatBrandIcon,
  X: XBrandIcon,
} as const;

export type BrandSocialIconKey = keyof typeof BRAND_SOCIAL_ICONS;

export function BrandSocialIcon({
  name,
  className = "h-4 w-4",
}: {
  name: BrandSocialIconKey;
  className?: string;
}) {
  const IconComponent = BRAND_SOCIAL_ICONS[name];
  if (!IconComponent) return null;
  return <IconComponent className={className} />;
}
