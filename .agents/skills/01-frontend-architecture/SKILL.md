---
name: 01-frontend-architecture
description: "Frontend Architecture & Next.js App Router — Enforced by 🧠 The Chief Architect & 🎨 The UI/UX Genius"
---

# Frontend Architecture & Next.js App Router
**Enforcing Council Persona:** 🧠 The Chief Architect & 🎨 The UI/UX Genius

## 20 Strict Council Rules
1. Default all routes and layouts to React Server Components (RSC); isolate `"use client"` to interactive leaf components.
2. Organize code by domain feature (`src/components/layout`, `src/components/dashboard`, `src/lib/rbac`) with clear barrel exports.
3. Use logical Tailwind CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`, `border-s`, `border-e`) instead of physical `left`/`right` for native RTL/LTR compatibility.
4. Never import Prisma or server-only modules inside Client Components.
5. Prevent layout shift (CLS) by providing deterministic skeleton loaders matching card and table dimensions.
6. Keep URL state synchronized for filters, pagination, and language/direction preferences.
7. Use semantic HTML5 landmarks (`<aside>`, `<nav>`, `<header>`, `<main>`, `<section>`) for screen reader accessibility.
8. Ensure all interactive buttons have explicit `type="button"` unless submitting a form.
9. Debounce search and filter inputs (300ms) to avoid redundant server requests.
10. Isolate third-party icons via `lucide-react` with explicit `aria-hidden="true"` when decorative.
11. Support keyboard navigation (`Tab`, `Shift+Tab`, `Escape`, arrow keys) across sidebar and dropdown menus.
12. Memoize expensive client-side derived calculations and avoid unnecessary `useEffect` state syncing.
13. Provide responsive breakpoints for mobile (`sm`), tablet (`md`), desktop (`lg`), and ultrawide ERP monitors (`xl`/`2xl`).
14. Co-locate loading (`loading.tsx`) and error (`error.tsx`) boundaries on critical dashboard segments.
15. Enforce strict prop typing with TypeScript interfaces—never use `React.FC<any>`.
16. Ensure high-contrast dark mode palette (`slate-950`/`slate-900` surfaces, `emerald-500` primary accents) meeting WCAG AA 4.5:1 contrast.
17. Format numbers, dates, and `MAD` currency consistently using `Intl.NumberFormat("fr-MA")` / `ar-MA`.
18. Guard against hydration mismatches by avoiding raw `new Date()` or `Math.random()` during initial client render.
19. Disable submit buttons immediately during pending network transitions to prevent duplicate mutations.
20. Keep client bundle size minimal by avoiding heavy utility libraries when native Web APIs suffice.
