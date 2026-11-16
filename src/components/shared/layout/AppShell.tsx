"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/shared/layout/Sidebar";
import { Header, type HeaderUser } from "@/components/shared/layout/Header";

export interface AppShellProps {
  children: React.ReactNode;
  user?: HeaderUser | null;
}

const STANDALONE_ROUTES = ["/login", "/register"];

/**
 * The shell is mounted once in the root layout. Pages/components that still
 * wrap themselves in <AppShell> (legacy) render as a pass-through so the
 * sidebar is never duplicated; they can still hand their `user` up.
 */
const ShellContext = React.createContext<{
  setUser: (user: HeaderUser | null | undefined) => void;
} | null>(null);

export function AppShell({ children, user }: AppShellProps) {
  const parent = React.useContext(ShellContext);
  if (parent) return <NestedShell user={user}>{children}</NestedShell>;
  return <RootShell user={user}>{children}</RootShell>;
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

  if (isStandalone) {
    return (
      <ShellContext.Provider value={ctx}>
        <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-[#08080a] text-slate-100">
          {children}
        </div>
      </ShellContext.Provider>
    );
  }

  return (
    <ShellContext.Provider value={ctx}>
      <div
        dir={isRtl ? "rtl" : "ltr"}
        className="flex min-h-screen w-full bg-[#08080a] text-slate-100"
      >
        <Sidebar
          locale={locale}
          user={user}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          companyName={user?.companyName}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            locale={locale}
            onToggleLocale={() => setLocale((prev) => (prev === "ar" ? "fr" : "ar"))}
            onOpenMobileMenu={() => setMobileOpen(true)}
            user={user}
          />
          <main className="flex-1 p-4 lg:p-6">{children}</main>
        </div>
      </div>
    </ShellContext.Provider>
  );
}
