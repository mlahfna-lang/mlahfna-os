"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header, type HeaderUser } from "@/components/layout/Header";

export interface AppShellProps {
  children: React.ReactNode;
  user?: HeaderUser | null;
}

const STANDALONE_ROUTES = ["/login", "/register"];

export function AppShell({ children, user }: AppShellProps) {
  const pathname = usePathname();
  const [locale, setLocale] = React.useState<"ar" | "fr">("ar");
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isRtl = locale === "ar";
  const isStandalone = STANDALONE_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  React.useEffect(() => {
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
    document.documentElement.lang = isRtl ? "ar" : "fr";
  }, [isRtl]);

  if (isStandalone) {
    return (
      <div
        dir={isRtl ? "rtl" : "ltr"}
        className="min-h-screen bg-slate-950 text-slate-100"
      >
        {children}
      </div>
    );
  }

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="flex min-h-screen w-full bg-slate-950 text-slate-100"
    >
      <Sidebar
        locale={locale}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        companyName={user?.companyName}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <Header
          locale={locale}
          onToggleLocale={() =>
            setLocale((prev) => (prev === "ar" ? "fr" : "ar"))
          }
          onOpenMobileMenu={() => setMobileOpen(true)}
          user={user}
        />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
