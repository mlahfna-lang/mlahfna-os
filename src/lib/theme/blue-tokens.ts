/**
 * MLAHFNA HOLDING OS — LOCKED 5-TONE BLUE COLOR SYSTEM (Single Source of Truth)
 * Exclusive palette across all 7 brands (MLAHFNA, MUQAM, DÔU, SABR, LE REEM, ARZI, CERVID)
 * and all routes in both Dark and Light modes.
 */

export const BLUE_PALETTE_ID = "blue-5tone-locked" as const;

export const BLUE_PALETTE = {
  midnight: "#021024", // Deepest Midnight Blue
  navy: "#052659",     // Deep Navy Focus Blue
  slate: "#5483B3",    // Mid Interactive Slate Blue
  steel: "#7DA0CA",    // Soft Steel / Ice Blue
  frost: "#C1E8FF",    // Pale Frost Blue
  white: "#FFFFFF",    // Crisp White primary dark-mode ink
} as const;

export type BluePaletteHex = (typeof BLUE_PALETTE)[keyof typeof BLUE_PALETTE];

export const BLUE_THEME_TOKENS = {
  dark: {
    canvas: BLUE_PALETTE.midnight,
    sidebarRail: BLUE_PALETTE.midnight,
    surface: "rgba(5, 38, 89, 0.84)",
    surfaceElevated: "rgba(5, 38, 89, 0.94)",
    border: "rgba(125, 160, 202, 0.22)",
    borderStrong: "rgba(84, 131, 179, 0.45)",
    textPrimary: BLUE_PALETTE.white,
    textHighlight: BLUE_PALETTE.frost,
    textSecondary: BLUE_PALETTE.steel,
    textMuted: BLUE_PALETTE.slate,
    accentPrimary: BLUE_PALETTE.slate,
    accentHover: BLUE_PALETTE.frost,
  },
  light: {
    canvas: "#E6F5FF", // Soft icy-frost tint derived from #C1E8FF
    sidebarRail: BLUE_PALETTE.midnight,
    surface: "rgba(193, 232, 255, 0.42)",
    surfaceElevated: "rgba(193, 232, 255, 0.68)",
    border: "rgba(84, 131, 179, 0.34)",
    borderStrong: "rgba(5, 38, 89, 0.32)",
    textPrimary: BLUE_PALETTE.midnight,
    textHighlight: BLUE_PALETTE.navy,
    textSecondary: BLUE_PALETTE.navy,
    textMuted: BLUE_PALETTE.slate,
    accentPrimary: BLUE_PALETTE.navy,
    accentHover: BLUE_PALETTE.midnight,
  },
} as const;

/** Exclusive 5-tone blue chart series sequence (Recharts / BI / KPI sparklines) */
export const BLUE_CHART_SERIES = [
  BLUE_PALETTE.frost,
  BLUE_PALETTE.steel,
  BLUE_PALETTE.slate,
  BLUE_PALETTE.navy,
  BLUE_PALETTE.midnight,
] as const;

/** Locked brand dot colors across all 7 Holding Brands */
export const BRAND_BLUE_DOT_COLORS: Record<string, string> = {
  mlahfna: BLUE_PALETTE.frost,
  muqam: BLUE_PALETTE.steel,
  dou: BLUE_PALETTE.slate,
  sabr: BLUE_PALETTE.frost,
  "le-reem": BLUE_PALETTE.steel,
  arzi: BLUE_PALETTE.slate,
  cervid: BLUE_PALETTE.frost,
};

export const THEME_PREFERENCE_KEYS = {
  locale: "mlahfna_locale_v1",
  themeMode: "mlahfna_theme_v1",
  paletteLock: "mlahfna_palette_lock_v1",
} as const;
