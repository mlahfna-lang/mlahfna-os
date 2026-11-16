import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { AppShell } from "@/components/shared/layout/AppShell";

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
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
