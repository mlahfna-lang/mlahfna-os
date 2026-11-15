---
name: eco-return-rto-workflow
description: >-
  Return-to-Origin (RTO) Stock Restocking Flow (E-Commerce & WhatsApp Automation (Meta API, Delivery APIs)). Use this skill when inspecting and restocking returned parcels back into warehouse inventory.
---

# Return-to-Origin (RTO) Stock Restocking Flow

- **Domain**: E-Commerce & WhatsApp Automation (Meta API, Delivery APIs)
- **Standard**: Meta WhatsApp Cloud API, Moroccan Delivery Carrier Webhooks, Real-Time Stock Sync, COD Management

## 1. When to Use It
- Activate this skill whenever inspecting and restocking returned parcels back into warehouse inventory.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (ecommerce-whatsapp)**:
   - Inspecting and restocking returned parcels back into warehouse inventory.
   - Follow Meta WhatsApp Cloud API, Moroccan Delivery Carrier Webhooks, Real-Time Stock Sync, COD Management.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
