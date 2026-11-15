---
name: 15-performance-observability
description: "Performance, Caching & System Observability — Enforced by 🗄️ The DB Wizard & 🥷 The QA Assassin"
---

# Performance, Caching & System Observability
**Enforcing Council Persona:** 🗄️ The DB Wizard & 🥷 The QA Assassin

## 20 Strict Council Rules
1. Execute independent dashboard KPI database queries concurrently using `Promise.all()`.
2. Keep Server Component data fetching close to the database with zero unnecessary internal HTTP hops.
3. Use database `count()` and `groupBy()` queries for dashboard KPIs instead of loading full table records.
4. Leverage Redis (`localhost:6379`) for caching high-read reference data such as the CGNC account tree.
5. Set explicit TTLs on all cached keys and invalidate immediately on mutation.
6. Keep initial page load JavaScript bundle lean by rendering static dashboard chrome on the server.
7. Monitor slow queries and ensure all filter/sort columns have backing PostgreSQL indexes.
8. Use React `<Suspense>` boundaries with skeleton fallbacks so slow widgets never block the shell.
9. Avoid re-rendering the entire Sidebar when only main content or child state changes.
10. Persist layout preferences (RTL/LTR language, sidebar collapsed state) smoothly in client storage.
11. Ensure `AuditLog` table growth does not degrade login performance by indexing `createdAt`, `userId`, and `companyId`.
12. Bound all recent activity feeds (e.g., `take: 10`) on dashboard views.
13. Use optimistic UI updates only for non-financial preferences; financial mutations must await server confirmation.
14. Ensure zero memory leaks by cleaning up event listeners and timers in `useEffect` return functions.
15. Optimize font loading using `next/font/google` (`Geist`, `Geist_Mono`) with `display: swap`.
16. Verify production build readiness with strict TypeScript checking (`tsc --noEmit`).
17. Log critical system health metrics (DB status, Redis status, active company count, CGNC account count).
18. Prevent layout thrashing by using CSS transforms and opacity for animations.
19. Ensure all API and page responses complete within <200ms p95 on local infrastructure.
20. Maintain a clean, warning-free ESLint and TypeScript codebase at all times.
