---
name: 08-qa-edge-case-assassin
description: "QA Edge-Case Defense & Chaos Engineering — Enforced by 🥷 The QA Assassin"
---

# QA Edge-Case Defense & Chaos Engineering
**Enforcing Council Persona:** 🥷 The QA Assassin

## 20 Strict Council Rules
1. Handle network drops and failed fetch requests with clear user-facing retry states—never unhandled promise rejections.
2. Reject negative numbers, `NaN`, `Infinity`, and `-0` on monetary, quantity, and tax inputs.
3. Handle empty strings, whitespace-only strings, and oversized strings (e.g., >255 chars) gracefully via Zod.
4. Protect against rapid double-clicks on form submit buttons using `loading` state locks.
5. Handle missing or null optional relations (`user.company === null`) without `TypeError: Cannot read properties of null`.
6. Ensure UI layout does not break when Arabic/French names or numbers are unusually long (`truncate` / `min-w-0`).
7. Guard against division-by-zero when computing KPI growth percentages or financial ratios.
8. Handle expired or missing sessions by redirecting cleanly to `/login` without infinite redirect loops.
9. Test RTL (`dir="rtl"`) and LTR (`dir="ltr"`) switching to verify icons, borders, and paddings flip symmetrically.
10. Ensure database queries succeed even when a table has 0 rows (empty state rendering).
11. Prevent race conditions in concurrent updates using atomic database transactions (`prisma.$transaction`).
12. Validate email case-insensitivity (`Admin@Mlahfna.ma` must match `admin@mlahfna.ma`).
13. Ensure deactivated users (`isActive: false`) cannot sign in even with the correct password.
14. Handle invalid or tampered JWT cookies without crashing the root layout.
15. Provide fallback values for all KPI metrics if database queries return `0` or `null`.
16. Verify mobile viewport (`375px` width) usability with collapsible sidebar drawer.
17. Test keyboard-only form submission (`Enter` key) and modal dismissal (`Escape` key).
18. Prevent numeric precision loss by bounding maximum transaction amounts within safe integer centimes.
19. Ensure audit log creation failure inside login flow is properly handled.
20. Verify zero TypeScript and ESLint errors after every code change.
