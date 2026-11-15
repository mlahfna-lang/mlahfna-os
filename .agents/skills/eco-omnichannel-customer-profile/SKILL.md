---
name: eco-omnichannel-customer-profile
description: >-
  Unified POS + E-Commerce Customer History (E-Commerce & WhatsApp Automation (Meta API, Delivery APIs)). Use this skill when consolidating in-store and online purchases under one customer profile.
---

# Unified POS + E-Commerce Customer History

- **Domain**: E-Commerce & WhatsApp Automation (Meta API, Delivery APIs)
- **Standard**: Meta WhatsApp Cloud API, Moroccan Delivery Carrier Webhooks, Real-Time Stock Sync, COD Management

## 1. When to Use It
- Activate this skill whenever consolidating in-store and online purchases under one customer profile.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (ecommerce-whatsapp)**:
   - Consolidating in-store and online purchases under one customer profile.
   - Follow Meta WhatsApp Cloud API, Moroccan Delivery Carrier Webhooks, Real-Time Stock Sync, COD Management.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
