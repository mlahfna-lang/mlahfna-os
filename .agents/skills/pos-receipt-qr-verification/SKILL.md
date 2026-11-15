---
name: pos-receipt-qr-verification
description: >-
  Signed Verification QR Code on Receipts (POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)). Use this skill when embedding tamper-evident receipt metadata in a printed QR code.
---

# Signed Verification QR Code on Receipts

- **Domain**: POS & Hardware Integration (Tauri, Offline-First, Thermal Printers)
- **Standard**: Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners

## 1. When to Use It
- Activate this skill whenever embedding tamper-evident receipt metadata in a printed QR code.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (pos-hardware)**:
   - Embedding tamper-evident receipt metadata in a printed QR code.
   - Follow Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
