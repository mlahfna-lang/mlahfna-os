---
name: pos-local-catalog-cache
description: >-
  Instant Local Product Catalog IndexedDB Cache (POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)). Use this skill when keeping thousands of SKUs cached locally for zero-latency barcode lookup.
---

# Instant Local Product Catalog IndexedDB Cache

- **Domain**: POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)
- **Standard**: Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners

## 1. When to Use It
- Activate this skill whenever keeping thousands of SKUs cached locally for zero-latency barcode lookup.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (pos-hardware)**:
   - Keeping thousands of SKUs cached locally for zero-latency barcode lookup.
   - Follow Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
