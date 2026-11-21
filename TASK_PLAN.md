# 📋 MLAHFNA OS — LIVE SHARED STATE BUS (`TASK_PLAN.md`)
**Workspace**: `/home/mlahfna/mlahfna-os` (`dash.mlahfna.com` — **MLAHFNA SARL AU**, Laayoune, Morocco)  
**Central Autonomous Orchestrator**: `project_manager_support`  
**Sprint Status**: `[DONE]` — **All 3 Waves Verified • 32/32 Next.js Production Routes Built • 109/109 Vitest Passing**  
**Global Compliance**: [AGENTS.md](file:///home/mlahfna/mlahfna-os/AGENTS.md) • [.agents/rules/autonomous-orchestrator.md](file:///home/mlahfna/mlahfna-os/.agents/rules/autonomous-orchestrator.md)

---

## LIVE EXECUTION QUEUE

| Wave | Ticket ID | Specialist Role | Status | Exact File Locks (Exclusive) | Verification Gate |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **1** | **`W1-DB`** | `databases_specialist` (`@DATABASES`) | `[VERIFIED]` | `prisma/schema.prisma`, `prisma/seed.ts` | `npx prisma validate && npx prisma generate && npx tsc --noEmit` |
| **1** | **`W1-FE`** | `frontend_specialist` (`@FRONTEND`) | `[VERIFIED]` | `src/app/{accounting,hr,products,inventory,invoicing,logistics,omnichannel,pos,settings,traceability,audit,security,singularity}/**`, `src/components/shared/layout/Sidebar.tsx`, delete `src/app/(dashboard)/dashboard/page.tsx` | `npx tsc --noEmit && npm run lint` |
| **2** | **`W2-BE`** | `backend_specialist` (`@backend_engineer_agent`) | `[VERIFIED]` | `src/features/brands/actions.ts`, `src/app/api/vcard/[slug]/route.ts`, `src/features/{accounting,catalog,inventory,finance,logistics,pos,hr,omnichannel}/actions.ts` | `npx tsc --noEmit && npx vitest run` |
| **2** | **`W2-SEC`** | `cybersecurity_specialist` (`@CYBER SECURITY`) | `[VERIFIED]` | `src/lib/security/brand-scope-guard.ts`, `src/lib/security/pii-masker.ts`, `src/app/api/webhooks/{whatsapp,ozon,cathedis,n8n}/route.ts`, `src/app/api/cron/anomaly-detection/route.ts`, `src/app/api/honeypot/admin-vault/route.ts` | `npx vitest run src/features/security/ src/features/omnichannel/ && npx tsc --noEmit` |
| **2** | **`W2-FE`** | `frontend_specialist` (`@FRONTEND`) | `[VERIFIED]` | `src/app/brands/[slug]/page.tsx`, `src/app/qr/[slug]/page.tsx`, `src/app/print/invoice/[id]/page.tsx`, `src/app/print/receipt/[id]/page.tsx` | `npx tsc --noEmit && npm run lint` |
| **3** | **`W3-QA`** | `qa_specialist` (`@qa_engineer_tester`) | `[VERIFIED]` | `src/features/navigation/__tests__/route-integrity.test.ts` | `npx vitest run && npx tsc --noEmit && npm run build` |

---

## WAVE 1 — FOUNDATION & ROUTE UNIFICATION (ACTIVE)

### Ticket `W1-DB` — `[IN_PROGRESS]` (`databases_specialist`)
- **File Lock**: `prisma/schema.prisma`, `prisma/seed.ts`
- **Deliverables**:
  1. Add `HoldingBrandCode` enum (`MLAHFNA`, `MUQAM`, `DOU`, `SABR`, `LE_REEM`, `ARZI`, `CERVID`) and `Brand` model (`slug`, `displayName` e.g. `DÔU` / `LE REEM`, `accentColor`, `vcardPhone`, `vcardEmail`, `socialLinks`, `companyId`).
  2. Add `Product` (`dimensions` default `"4.50m x 1.50m"`, `metersPerRoll` default `27.0`, `retailPriceMad`, `wholesalePriceMad`, `factoryRollPriceMad`), `Warehouse`, `StockLevel` (`onHandQty`, `reservedQty`, invariant `onHandQty - reservedQty >= 0`), `StockTransfer`.
  3. Add `ContainerShipment`, `Investor`, `InvestorShare` (`sharePercentage` Decimal, sum `== 100%`), `ContainerProfitDisbursement`.
  4. Add `CarrierAccount` (`OZON_EXPRESS`, `CATHEDIS`), `Order`, `OrderItem`, `CodRemittanceRecord`, `FollowUpQueue` (assigned to Widad Belaaissoui / وداد بلعيسوي).
  5. Add `PosShift`, `PosSale`, `JournalEntry`, `JournalLine` (`debitMad`, `creditMad` Decimal), `Employee`, `PayrollRun`, `WebhookEvent` (idempotency key).
  6. Seed MLAHFNA SARL AU holding company + all 7 brands in `prisma/seed.ts` (idempotent upserts).
- **Handoff**: Pending

### Ticket `W1-FE` — `[IN_PROGRESS]` (`frontend_specialist`)
- **File Lock**: `src/app/{accounting,hr,products,inventory,invoicing,logistics,omnichannel,pos,settings,traceability,audit,security,singularity}/**`, `src/components/shared/layout/Sidebar.tsx`
- **Deliverables**:
  1. Promote all 15 existing ERP pages from `support_greeting_handler` worktree into `/home/mlahfna/mlahfna-os/src/app/`: `accounting`, `accounting/reports`, `hr`, `products`, `inventory`, `invoicing`, `logistics`, `omnichannel`, `pos`, `settings/labels`, `traceability`, `audit`, `audit/anomalies`, `security`, `singularity`.
  2. Ensure zero `/dashboard` duplicate conflict (only `src/app/dashboard/page.tsx` exists; no `src/app/(dashboard)/dashboard/page.tsx`).
  3. Create `src/app/settings/page.tsx` (Settings index page).
  4. Fix every `href` in `src/components/shared/layout/Sidebar.tsx` so zero links 404 (`/accounting`, `/accounting/reports`, `/inventory`, `/singularity`, `/security`, `/audit`, `/settings`, `/settings/labels`, plus 7 `/brands/[slug]` entries).
- **Handoff**: Pending

---

## WAVE 2 — DOMAIN ACTIONS, SECURITY GUARDS & NEW PAGES (`[TODO]`)
- **`W2-BE`**: Server Actions (`ActionResult<T>` + Zod + cursor pagination) + `/api/vcard/[slug]` RFC 6350 `.vcf` endpoint.
- **`W2-SEC`**: `brand-scope-guard.ts`, `pii-masker.ts`, `/api/webhooks/{whatsapp,ozon,cathedis,n8n}/route.ts`, `/api/cron/anomaly-detection/route.ts`, `/api/honeypot/admin-vault/route.ts`.
- **`W2-FE`**: `/brands/[slug]` (7 Brand Studios), `/qr/[slug]` (public QR landing + `.vcf` CTA), `/print/invoice/[id]` (A4 DGI), `/print/receipt/[id]` (80mm thermal).

---

## WAVE 3 — VERIFICATION & RELEASE SIGN-OFF (`[TODO]`)
- **`W3-QA`**: `route-integrity.test.ts` (zero broken Sidebar links, zero 404s, all 7 brand slugs), full `vitest` suite, `npx tsc --noEmit`, and `npm run build`.
