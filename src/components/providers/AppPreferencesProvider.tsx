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

export interface AppPreferencesContextValue {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  cycleLocale: () => void;
  isRtl: boolean;
  dir: "rtl" | "ltr";
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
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
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme);
      }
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
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = React.useCallback(() => {
    setThemeState((prev) => {
      const next: AppTheme = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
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
      setTheme,
      toggleTheme,
      t,
    }),
    [locale, setLocale, cycleLocale, isRtl, dir, theme, setTheme, toggleTheme, t]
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
      setTheme: () => undefined,
      toggleTheme: () => undefined,
      t: (key) => translateKey("ar", key),
    };
  }
  return ctx;
}
