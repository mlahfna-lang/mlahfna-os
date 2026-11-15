---
name: pos-escpos-thermal-printer
description: >-
  ESC/POS 80mm & 58mm Thermal Receipt Printing (POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)). Use this skill when formatting bilingual Arabic/French receipts with logo, items, TVA breakdown, and barcode.
---

# ESC/POS 80mm & 58mm Thermal Receipt Printing

- **Domain**: POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)
- **Standard**: Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners

## 1. When to Use It
- Activate this skill whenever formatting bilingual Arabic/French receipts with logo, items, TVA breakdown, and barcode.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (pos-hardware)**:
   - Formatting bilingual Arabic/French receipts with logo, items, TVA breakdown, and barcode.
   - Follow Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
