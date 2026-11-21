# 🗺️ MLAHFNA OS — STRATEGIC PRODUCT ROADMAP
**Holding Entity**: MLAHFNA SARL AU (Laayoune, Morocco)  
**System**: `mlahfna-os` (`dash.mlahfna.com`)  
**Architecture Framework**: Next.js 15 (App Router) • TypeScript (Strict) • Prisma 7 • PostgreSQL

---

## EXECUTIVE PHASE OVERVIEW

```mermaid
flowchart TD
    P1["Phase 1: Multi-Brand Foundation\n& RBAC Auth (7 Brands)"] --> P2["Phase 2: China Container Imports\n& Investor Profit Ledgers"]
    P2 --> P3["Phase 3: Textile Inventory\n& Wholesale Engine (4.50x1.50m)"]
    P3 --> P4["Phase 4: COD Logistics & Reconciliation\n(Ozon / Cathedis / Widad Follow-up)"]
    P4 --> P5["Phase 5: Omnichannel CRM & WhatsApp\n(6-Field Lead Capture & n8n)"]
    P5 --> P6["Phase 6: Multi-Shop POS & Hardware\n(Thermal Print & Shift Z-Report)"]
    P6 --> P7["Phase 7: Moroccan Fiscal Accounting\n(CGNC Bilan, CPC, Grand Livre, TVA)"]
    P7 --> P8["Phase 8: Security Vault & Release Sign-off\n(HMAC, gitleaks, Vitest 100%)"]
```

---

## PHASE BREAKDOWN & DELIVERABLES

### 🔹 Phase 1: Multi-Brand Holding Core & Tenant Isolation
- **Domain Owner**: `DATABASES` (`general_greeting`) & `CYBER SECURITY` (`cybersecurity_support`)
- **Objectives**:
  - Implement brand registry for all 7 brands (`MLAHFNA`, `MUQAM`, `DÔU`, `SABR`, `LE REEM`, `ARZI`, `CERVID`).
  - Company & brand scoped RBAC (Admin, Manager, Cashier, Inventory Officer, Follow-Up Agent, Investor).
  - Dark Crystal Glassmorphism shell with dynamic brand theme switcher (`#0B0B0C`, `#121418`, crimson/amber/emerald accents).
- **Verification Gate**:
  - Cross-brand data leak tests (`qa-multi-tenant-leak-test`).
  - Zero-Trust session validation with JWT + HTTP-only refresh tokens.

---

### 🔹 Phase 2: China Container Logistics & Multi-Investor Ledgers
- **Domain Owner**: `tech_lead_researcher` & `DATABASES` (`general_greeting`)
- **Objectives**:
  - Container shipment tracking (Port of Ningbo/Shanghai ➔ Tanger Med / Casablanca ➔ Laayoune Hub).
  - Multi-currency landed-cost calculation: conversion of CNY/USD purchase orders to MAD at customs clearance.
  - Incorporation of maritime freight, customs duties, port demurrage, and clearance transit fees.
  - Multi-investor capital equity ledger with strict rule: $\sum \text{SharePercentage} = 100\%$.
  - Automated net profit generation and distribution disbursements.
- **Verification Gate**:
  - Exact financial arithmetic with `Decimal` (zero floating-point drift).
  - Investor audit report export (PDF & Excel with UTF-8 BOM).

---

### 🔹 Phase 3: Textile Inventory & Wholesale Pricing Engine
- **Domain Owner**: `DATABASES` (`general_greeting`) & `FRONTEND` (`support_greeting_handler`)
- **Objectives**:
  - Catalog schema optimized for Sahrawi Mlhfa standard cuts: **`4.50m × 1.50m`**.
  - Dynamic pricing engine: automatic transition to wholesale rates when cart line item quantity is $\ge 10\text{ pcs}$.
  - Multi-warehouse & branch stock tracking (Central Warehouse Laayoune, Retail Boutique, Reserves).
  - Serialized QR code / 1D barcode generation and label studio (A4 & thermal roll sizes).
- **Verification Gate**:
  - ACID check: `available_qty = on_hand_qty - reserved_qty >= 0`.
  - Label scanning validation test with high-density symbologies (Code128, QR Code).

---

### 🔹 Phase 4: Cash-on-Delivery (COD) & Carrier Reconciliation
- **Domain Owner**: `CYBER SECURITY` (`cybersecurity_support`) & `FRONTEND` (`support_greeting_handler`)
- **Objectives**:
  - Automated dispatch integration with **Ozon Express** and **Cathedis** APIs.
  - Secure inbound webhook ingestion with HMAC-SHA256 signature verification.
  - Courier settlement reconciliation: matching carrier COD remittance slips against bank credit statements.
  - Dedicated post-purchase confirmation and delivery follow-up queue managed by **Ouaida Belaaissoui (وداد بلعيسوي)** to maximize delivery rates and minimize return-to-origin (RTO).
- **Verification Gate**:
  - Webhook replay attack protection with timestamp tolerance $< 300\text{s}$.
  - Discrepancy detector flagging unpaid parcels $> 7\text{ days}$ post-delivery.

---

### 🔹 Phase 5: Omnichannel Customer CRM & WhatsApp Automation
- **Domain Owner**: `FRONTEND` (`support_greeting_handler`) & `tech_lead_researcher`
- **Objectives**:
  - Meta WhatsApp Business Cloud API integration for templated order confirmations and shipping alerts.
  - Unified social inbox aggregating messages from Instagram, TikTok, Facebook, Messenger, Snapchat, and X.
  - 6-Field mandatory lead capture validation:
    1. Full Name
    2. Moroccan Phone (`+212 6/7 XX XX XX XX`)
    3. Destination City
    4. Exact Delivery Address / Quartier
    5. Preferred Delivery Date
    6. Preferred Delivery Time Slot
  - Idempotent `n8n` workflow connectors for automated campaign follow-ups and abandoned cart recovery.
- **Verification Gate**:
  - End-to-end webhook contract testing (`qa-api-webhook-contract`).
  - Rate-limit queue pacing to protect Meta messaging tiers.

---

### 🔹 Phase 6: Multi-Shop POS & Cashier Station
- **Domain Owner**: `FRONTEND` (`support_greeting_handler`) & `qa_engineer_tester`
- **Objectives**:
  - High-speed checkout interface with keyboard shortcuts, touchscreen ergonomics, and barcode scanner HID support.
  - ESC/POS thermal receipt printing (80mm) with tamper-evident verification QR code and store branding.
  - RJ11 cash drawer kick pulse triggers on cash transactions.
  - Cashier shift opening, "Fond de Caisse", mid-shift drops, and end-of-day Z-Report generation.
  - Offline-first cart buffering with automated background sync.
- **Verification Gate**:
  - Shift reconciliation mathematical check (expected cash vs. actual counted cash).
  - Receipt QR verification parser and test suite.

---

### 🔹 Phase 7: Moroccan Statutory Accounting & Fiscal Engine (CGNC & DGI)
- **Domain Owner**: `DATABASES` (`general_greeting`) & `tech_lead_researcher`
- **Objectives**:
  - Moroccan Plan Comptable Général des Entreprises (CGNC) Chart of Accounts (Classes 1 to 8).
  - Double-entry bookkeeping engine with strict ledger balance invariant: $\sum \text{Debit} = \sum \text{Credit}$.
  - Real-time generation of statutory financial statements:
    - **Bilan** (Actif / Passif)
    - **Compte de Produits et Charges (CPC)**
    - **Grand Livre** and **Balance Générale**
  - DGI fiscal compliance: 15-digit ICE validation, TVA declarations (Encaissement vs. Débit), and EDI XML exports for Simpl-IS / Simpl-TVA.
- **Verification Gate**:
  - Invariant assertion tests: Zero unposted or unbalanced accounting entries.
  - Official ICE checksum validation test suite.

---

### 🔹 Phase 8: Hardened Security, Continuous Auditing & Release Sign-Off
- **Domain Owner**: `CYBER SECURITY` (`cybersecurity_support`) & `qa_engineer_tester`
- **Objectives**:
  - Complete vulnerability auditing (OWASP Top 10, XSS, CSRF, IDOR tenant checks).
  - Automated secret scanning with `gitleaks` in pre-commit and CI hooks.
  - PII masking and redaction in application logs (Moroccan Law 09-08 compliance).
  - Full `vitest` unit, integration, and E2E regression coverage.
  - Production release readiness sign-off protocol.
- **Verification Gate**:
  - Zero high/critical security vulnerabilities.
  - 100% green test suite execution.
