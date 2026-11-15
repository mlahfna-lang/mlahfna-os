---
name: ai-ocr-invoice-extraction
description: >-
  Optical Character Recognition (OCR) for Supplier Invoices (AI & Computer Vision (Python, YOLOv8, FastAPI, RTSP)). Use this skill when extracting ICE, IF, line items, and totals from scanned Moroccan invoices.
---

# Optical Character Recognition (OCR) for Supplier Invoices

- **Domain**: AI & Computer Vision (Python, YOLOv8, FastAPI, RTSP)
- **Standard**: Ultralytics YOLOv8, OpenCV, FastAPI Async Microservice, RTSP Stream Ingestion, Edge/GPU Inference

## 1. When to Use It
- Activate this skill whenever extracting ICE, IF, line items, and totals from scanned Moroccan invoices.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (ai-vision)**:
   - Extracting ICE, IF, line items, and totals from scanned Moroccan invoices.
   - Follow Ultralytics YOLOv8, OpenCV, FastAPI Async Microservice, RTSP Stream Ingestion, Edge/GPU Inference.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
