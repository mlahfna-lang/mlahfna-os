import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "@/app/globals.css";
import { AppShell } from "@/components/shared/layout/AppShell";
import { auth } from "@/lib/auth";

const inter = Inter({ subsets: ["latin"], display: "swap" });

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
    <html lang="ar" dir="rtl" className="dark h-full antialiased">
      <body className={`${inter.className} min-h-full bg-[#08080a] text-white`}>
        <Suspense fallback={<div className="min-h-screen bg-[#08080a]" />}>
          <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
        </Suspense>
      </body>
    </html>
  );
}

async function AuthenticatedAppShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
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
