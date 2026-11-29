import { connection } from "next/server";

import type { Metadata } from "next";
import { Cairo, IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import "@/app/globals.css";
import { AppShell } from "@/components/shared/layout/AppShell";
import { AppPreferencesProvider } from "@/components/providers/AppPreferencesProvider";
import { auth } from "@/lib/auth";

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mlahfna Holding OS",
  description: "Enterprise ERP & AI Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="dark h-full antialiased" suppressHydrationWarning>
      <body
        className={`${ibmPlexSansArabic.variable} ${cairo.variable} ${inter.variable} ${jetBrainsMono.variable} font-sans leading-relaxed min-h-full bg-brand-canvas text-brand-ice selection:bg-brand-primary/30 selection:text-brand-canvas dark:selection:text-brand-ice`}
      >
        <AppPreferencesProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#021024]" />}>
            <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
          </Suspense>
        </AppPreferencesProvider>
      </body>
    </html>
  );
}

async function AuthenticatedAppShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await connection();
  const session = await auth();
  return (
    <AppShell
      user={
        session?.user
          ? {
              id: session.user.id,
              name: session.user.name,
              email: session.user.email,
              role: session.user.role,
              permissions: session.user.permissions,
              companyName: session.user.companyName,
              avatarUrl: session.user.avatarUrl,
            }
          : null
      }
    >
      {children}
    </AppShell>
  );
}
