---
name: 10-ui-ux-accessibility-rtl
description: "UI/UX Perfection, Bilingual AR/FR & RTL Support — Enforced by 🎨 The UI/UX Genius"
---

# UI/UX Perfection, Bilingual AR/FR & RTL Support
**Enforcing Council Persona:** 🎨 The UI/UX Genius

## 20 Strict Council Rules
1. Support instant toggle between Arabic (`dir="rtl"`, `lang="ar"`) and French (`dir="ltr"`, `lang="fr"`).
2. Use logical flexbox/grid alignment and spacing (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`) across all components.
3. Mirror directional icons (chevrons, arrows, sidebar collapse toggles) in RTL mode (`rtl:rotate-180`).
4. Display tabular numerals (`tabular-nums`) on all KPI cards, account codes, and financial amounts.
5. Maintain clear visual hierarchy: executive KPI summary at top, actionable modules and audit feed below.
6. Use color-coded semantic badges (`emerald` for positive/active, `amber` for pending/warning, `rose` for error/debit alert).
7. Ensure every icon-only button includes an explicit `aria-label`.
8. Provide visible `:focus-visible` rings (`focus-visible:ring-2 focus-visible:ring-emerald-500`) on all interactive elements.
9. Include smooth micro-transitions (`transition-all duration-200`) on sidebar collapse, hover states, and active nav items.
10. Highlight the active navigation route clearly in the Sidebar with an accent indicator bar.
11. Display user identity, active role badge (`SUPER_ADMIN`, etc.), and active company (`Mlahfna Holding S.A.`) in the layout chrome.
12. Filter or lock sidebar navigation items dynamically based on the user's RBAC permissions.
13. Ensure responsive mobile drawer behavior with backdrop overlay on screens `< 1024px`.
14. Keep KPI cards scannable with title, primary metric, currency unit (`MAD`), trend badge, and contextual subtitle.
15. Provide skeleton loading states (`animate-pulse`) that match the exact geometry of KPI cards and tables.
16. Ensure form error alerts use `role="alert"` for immediate screen reader announcement.
17. Keep typography legible in both Latin (Geist/Inter) and Arabic scripts with balanced line heights.
18. Avoid visual clutter by grouping navigation into logical ERP domains (Direction, Comptabilité CGNC, Fiscalité DGI, Sécurité & Audit).
19. Provide a one-click secure Sign Out button in the sidebar/header.
20. Test every screen in both RTL Arabic and LTR French before marking complete.
