---
name: fe-modal-parallel-routes
description: >-
  Intercepting & Parallel Route Modals (Frontend Engineering (Next.js, React, Tailwind, RTL, A11y)). Use this skill when creating shareable URL-backed modals for quick entity inspection and creation.
---

# Intercepting & Parallel Route Modals

- **Domain**: Frontend Engineering (Next.js, React, Tailwind, RTL, A11y)
- **Standard**: Next.js App Router, React 19 RSC, Tailwind CSS v4, WAI-ARIA 1.2, Arabic/French Bidirectional RTL-first Architecture

## 1. When to Use It
- Activate this skill whenever creating shareable URL-backed modals for quick entity inspection and creation.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (frontend)**:
   - Creating shareable URL-backed modals for quick entity inspection and creation.
   - Follow Next.js App Router, React 19 RSC, Tailwind CSS v4, WAI-ARIA 1.2, Arabic/French Bidirectional RTL-first Architecture.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
