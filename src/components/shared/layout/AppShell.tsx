"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { FloatingSidebar } from "@/components/layout/FloatingSidebar";
import { Header, type HeaderUser } from "@/components/shared/layout/Header";
import { CommandPalette } from "@/components/shared/CommandPalette";
import { GlobalCrystalConductor } from "@/components/shared/motion/GlobalCrystalConductor";
import { useAppPreferences } from "@/components/providers/AppPreferencesProvider";

export interface AppShellProps {
  children: React.ReactNode;
  user?: HeaderUser | null;
}

const STANDALONE_ROUTES = [
  "/login",
  "/register",
  "/b/",
  "/links/",
  "/print",
  "/qr",
  "/stores/preview",
  "/s/",
];

const ShellContext = React.createContext<{
  setUser: (user: HeaderUser | null | undefined) => void;
} | null>(null);

export function AppShell({ children, user }: AppShellProps) {
  const parent = React.useContext(ShellContext);
  if (parent) return <NestedShell user={user}>{children}</NestedShell>;
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#021024]" />}>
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
  const { locale, cycleLocale, isRtl, dir, theme, toggleTheme } = useAppPreferences();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false);
  const [user, setUser] = React.useState<HeaderUser | null | undefined>(initialUser);

  const ctx = React.useMemo(() => ({ setUser }), []);
  const isStandalone = STANDALONE_ROUTES.some((route) => pathname.startsWith(route));

  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (mobileOpen) {
      setMobileOpen(false);
    }
  }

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
        <div
          dir={dir}
          className="mlahfna-root-canvas min-h-screen bg-transparent text-[var(--text-primary)]"
        >
          {children}
        </div>
      </ShellContext.Provider>
    );
  }

  return (
    <ShellContext.Provider value={ctx}>
      <div
        dir={dir}
        className="mlahfna-root-canvas flex min-h-screen w-full bg-transparent text-[var(--text-primary)] print:block print:bg-white print:text-[#021024]"
      >
        <div className="print:hidden">
          <FloatingSidebar
            locale={locale}
            user={user}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
            companyName={user?.companyName ?? "MLAHFNA HOLDING"}
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col print:block print:w-full">
          <div className="print:hidden">
            <Header
              locale={locale}
              onToggleLocale={cycleLocale}
              theme={theme}
              onToggleTheme={toggleTheme}
              onOpenMobileMenu={() => setMobileOpen(true)}
              user={user}
              onOpenCommandPalette={() => setCommandPaletteOpen(true)}
            />
          </div>
          <main
            key={pathname}
            className="route-crystal-enter flex-1 p-5 lg:p-7 bg-transparent print:p-0 print:w-full"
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
