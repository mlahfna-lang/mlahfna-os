"use client";

import * as React from "react";
import {
  getNextLocale,
  isRtlLocale,
  translateKey,
  type AppLocale,
  type AppTheme,
  type DictionaryKey,
} from "@/lib/i18n/dictionary";

const LOCALE_STORAGE_KEY = "mlahfna_locale_v1";
const THEME_STORAGE_KEY = "mlahfna_theme_v1";
const THEME_MODE_STORAGE_KEY = "themeMode";
const PALETTE_LOCK_STORAGE_KEY = "mlahfna_locked_palette";

export const LOCKED_BLUE_PALETTE = {
  midnight: "#021024", // Deepest Midnight Blue
  navy: "#052659",     // Deep Navy Focus Blue
  slate: "#5483B3",    // Mid Interactive Slate Blue
  steel: "#7DA0CA",    // Soft Steel/Ice Blue
  frost: "#C1E8FF",    // Pale Frost Blue
} as const;

export type LockedBluePalette = typeof LOCKED_BLUE_PALETTE;

export interface AppPreferencesContextValue {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  cycleLocale: () => void;
  isRtl: boolean;
  dir: "rtl" | "ltr";
  theme: AppTheme;
  themeMode: AppTheme;
  setTheme: (theme: AppTheme) => void;
  setThemeMode: (theme: AppTheme) => void;
  toggleTheme: () => void;
  palette: LockedBluePalette;
  t: (key: DictionaryKey) => string;
}

const AppPreferencesContext =
  React.createContext<AppPreferencesContextValue | null>(null);

export function AppPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = React.useState<AppLocale>("ar");
  const [theme, setThemeState] = React.useState<AppTheme>("dark");

  React.useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "ar" || savedLocale === "fr" || savedLocale === "en") {
        setLocaleState(savedLocale);
      }
      const savedTheme =
        window.localStorage.getItem(THEME_MODE_STORAGE_KEY) ||
        window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme as AppTheme);
      }
      // Always enforce the locked 5-tone blue palette
      window.localStorage.setItem(PALETTE_LOCK_STORAGE_KEY, "locked-blue-5tone");
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, []);

  const isRtl = isRtlLocale(locale);
  const dir: "rtl" | "ltr" = isRtl ? "rtl" : "ltr";

  React.useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = locale;
  }, [dir, locale]);

  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.add("light");
      root.classList.remove("dark");
    }
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-theme-mode", theme);
    root.setAttribute("data-palette", "locked-blue-5tone");
  }, [theme]);

  const setLocale = React.useCallback((next: AppLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const cycleLocale = React.useCallback(() => {
    setLocaleState((prev) => {
      const next = getNextLocale(prev);
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const setTheme = React.useCallback((next: AppTheme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      window.localStorage.setItem(THEME_MODE_STORAGE_KEY, next);
      window.localStorage.setItem(PALETTE_LOCK_STORAGE_KEY, "locked-blue-5tone");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setThemeMode = setTheme;

  const toggleTheme = React.useCallback(() => {
    setThemeState((prev) => {
      const next: AppTheme = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
        window.localStorage.setItem(THEME_MODE_STORAGE_KEY, next);
        window.localStorage.setItem(PALETTE_LOCK_STORAGE_KEY, "locked-blue-5tone");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const t = React.useCallback(
    (key: DictionaryKey) => translateKey(locale, key),
    [locale]
  );

  const value = React.useMemo<AppPreferencesContextValue>(
    () => ({
      locale,
      setLocale,
      cycleLocale,
      isRtl,
      dir,
      theme,
      themeMode: theme,
      setTheme,
      setThemeMode,
      toggleTheme,
      palette: LOCKED_BLUE_PALETTE,
      t,
    }),
    [locale, setLocale, cycleLocale, isRtl, dir, theme, setTheme, setThemeMode, toggleTheme, t]
  );

  return (
    <AppPreferencesContext.Provider value={value}>
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences(): AppPreferencesContextValue {
  const ctx = React.useContext(AppPreferencesContext);
  if (!ctx) {
    return {
      locale: "ar",
      setLocale: () => undefined,
      cycleLocale: () => undefined,
      isRtl: true,
      dir: "rtl",
      theme: "dark",
      themeMode: "dark",
      setTheme: () => undefined,
      setThemeMode: () => undefined,
      toggleTheme: () => undefined,
      palette: LOCKED_BLUE_PALETTE,
      t: (key) => translateKey("ar", key),
    };
  }
  return ctx;
}
