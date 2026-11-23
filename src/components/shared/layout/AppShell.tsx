"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { FloatingSidebar } from "@/components/layout/FloatingSidebar";
import { Header, type HeaderUser } from "@/components/shared/layout/Header";
import { CommandPalette } from "@/components/shared/CommandPalette";
import { GlobalCrystalConductor } from "@/components/shared/motion/GlobalCrystalConductor";

export interface AppShellProps {
  children: React.ReactNode;
  user?: HeaderUser | null;
}

const STANDALONE_ROUTES = ["/login", "/register", "/b/", "/links/", "/print", "/qr"];

const ShellContext = React.createContext<{
  setUser: (user: HeaderUser | null | undefined) => void;
} | null>(null);

export function AppShell({ children, user }: AppShellProps) {
  const parent = React.useContext(ShellContext);
  if (parent) return <NestedShell user={user}>{children}</NestedShell>;
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#08080a]" />}>
      <RootShell user={user}>{children}</RootShell>
    </React.Suspense>
  );
}

function NestedShell({ children, user }: AppShellProps) {
  const parent = React.useContext(ShellContext);
  React.useEffect(() => {
    if (user) parent?.setUser(user);
  }, [parent, user]);
  return <>{children}</>;
}

function RootShell({ children, user: initialUser }: AppShellProps) {
  const pathname = usePathname() ?? "/";
  const [locale, setLocale] = React.useState<"ar" | "fr">("ar");
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false);
  const [user, setUser] = React.useState<HeaderUser | null | undefined>(initialUser);

  const ctx = React.useMemo(() => ({ setUser }), []);
  const isRtl = locale === "ar";
  const isStandalone = STANDALONE_ROUTES.some((route) => pathname.startsWith(route));

  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (mobileOpen) {
      setMobileOpen(false);
    }
  }

  React.useEffect(() => {
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
    document.documentElement.lang = isRtl ? "ar" : "fr";
  }, [isRtl]);

  // Global Ctrl+K / Cmd+K listener
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (isStandalone) {
    return (
      <ShellContext.Provider value={ctx}>
        <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-[#121418] text-slate-100">
          {children}
        </div>
      </ShellContext.Provider>
    );
  }

  return (
    <ShellContext.Provider value={ctx}>
      <div
        dir={isRtl ? "rtl" : "ltr"}
        className="flex min-h-screen w-full bg-[#121418] text-slate-100 print:block print:bg-white print:text-[#0B0B0C]"
      >
        <div className="print:hidden">
          <FloatingSidebar
            locale={locale}
            user={user}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
            companyName={user?.companyName ?? "MLAHFNA SARL AU"}
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col print:block print:w-full">
          <div className="print:hidden">
            <Header
              locale={locale}
              onToggleLocale={() => setLocale((prev) => (prev === "ar" ? "fr" : "ar"))}
              onOpenMobileMenu={() => setMobileOpen(true)}
              user={user}
              onOpenCommandPalette={() => setCommandPaletteOpen(true)}
            />
          </div>
          <main
            key={pathname}
            className="route-crystal-enter flex-1 p-4 lg:p-6 bg-transparent print:p-0 print:w-full"
          >
            {children}
          </main>
        </div>

        {/* Global Crystal Spotlight Conductor (All 94 Routes) */}
        <GlobalCrystalConductor />

        {/* Global Command Palette */}
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
        />
      </div>
    </ShellContext.Provider>
  );
}
