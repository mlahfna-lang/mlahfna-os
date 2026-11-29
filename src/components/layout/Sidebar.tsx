"use client";

/**
 * MLAHFNA OS — Executive Luxury Sidebar
 * Re-exports the upgraded Floating Flyout Drawer (Midnight Sapphire System)
 */

import {
  FloatingSidebar,
  type FloatingSidebarProps,
  type SidebarUser,
  NAVIGATION_PILLARS,
} from "@/components/layout/FloatingSidebar";

export type LocaleDir = "rtl" | "ltr";
export type SidebarProps = FloatingSidebarProps & {
  dir?: LocaleDir;
  onToggleDir?: () => void;
};
export type { SidebarUser };

export const SIDEBAR_NAVIGATION = NAVIGATION_PILLARS;

export function Sidebar(props: SidebarProps) {
  return <FloatingSidebar {...props} />;
}

export { FloatingSidebar };
export default Sidebar;
