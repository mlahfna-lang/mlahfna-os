---
name: pos-return-exchange-scan
description: >-
  Receipt Barcode Scan for Fast Returns (POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)). Use this skill when scanning a printed receipt barcode to load original items for return/avoir.
---

# Receipt Barcode Scan for Fast Returns

- **Domain**: POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)
- **Standard**: Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners

## 1. When to Use It
- Activate this skill whenever scanning a printed receipt barcode to load original items for return/avoir.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (pos-hardware)**:
   - Scanning a printed receipt barcode to load original items for return/avoir.
   - Follow Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
