# 🏛️ MLAHFNA OS — ENTERPRISE PROJECT MANIFEST
**Holding Entity**: MLAHFNA SARL AU  
**Headquarters**: Laayoune, Morocco  
**Production ERP Domain**: `dash.mlahfna.com`  
**System Architecture**: Next.js 15 (App Router) • TypeScript (Strict) • TailwindCSS v4 • Prisma 7 • PostgreSQL • Redis • BullMQ

---

## 1. STRATEGIC MISSION & CORE MANDATE
`mlahfna-os` is the centralized holding enterprise resource planning (ERP) system and operating platform of **MLAHFNA SARL AU**, unifying multi-brand retail/wholesale commerce, international supply chain (China container logistics), omnichannel customer support, automated Cash-on-Delivery (COD) carrier reconciliation, and Moroccan statutory compliance (CGNC & DGI).

---

## 2. MULTI-AGENT WORKSPACE GOVERNANCE MATRIX

The platform is engineered and maintained across 6 specialized agent worktrees in `/home/mlahfna/mlahfna-os`:

```
/home/mlahfna/mlahfna-os (Master Root)
├── .gemini/antigravity/worktrees/mlahfna-os/project_manager_support  [PMO & Master Governance]
├── .gemini/antigravity/worktrees/mlahfna-os/tech_lead_researcher     [Architecture & API Specs]
├── .gemini/antigravity/worktrees/mlahfna-os/support_greeting_handler [Frontend & Glassmorphism UI]
├── .gemini/antigravity/worktrees/mlahfna-os/general_greeting        [Databases, Migrations & ACID]
├── .gemini/antigravity/worktrees/mlahfna-os/cybersecurity_support   [Security, Webhooks & RBAC]
└── .gemini/antigravity/worktrees/mlahfna-os/qa_engineer_tester      [Testing, Vitest & E2E]
```

### Agent Domain Boundaries & Responsibilities

| Agent Node | Dedicated Worktree | Domain Ownership & Artifacts |
| :--- | :--- | :--- |
| **`project_manager_support`**<br>*(Principal PMO & Orchestrator)* | `.../project_manager_support` | Governance documents (`PROJECT_MANIFEST.md`, `ROADMAP.md`, `TASK_PLAN.md`), sprint gates, GitHub skill ingestion, dependency verification, and release sign-offs. |
| **`tech_lead_researcher`**<br>*(Architecture & Specs)* | `.../tech_lead_researcher` | Modular monolith architecture, REST `/api/v1` schema contracts, finite state machines, RFC specifications, and external dependency evaluation. |
| **`FRONTEND`**<br>*(support_greeting_handler)* | `.../support_greeting_handler` | UI/UX implementation on `dash.mlahfna.com`: Dark Crystal Glassmorphism, semantic accents, `tabular-nums` monospace data tables, QR landing pages, `.vcf` contact generators, thermal (80mm) & A4 print sheets, and dedicated brand studios. |
| **`DATABASES`**<br>*(general_greeting)* | `.../general_greeting` | PostgreSQL relational schema, Prisma 7 migrations, composite indexing, strict ACID invariants, container investor ledgers, COD order & reconciliation tables, and `EXPLAIN ANALYZE` query optimization. |
| **`CYBER SECURITY`**<br>*(cybersecurity_support)* | `.../cybersecurity_support` | Auth/RBAC multi-tenant isolation, JWT + secure refresh rotation, HMAC-SHA256 signature verification (`X-Hub-Signature-256`, Ozon Express, Cathedis, n8n), PII protection, secret hygiene (`gitleaks`), and penetration defense. |
| **`qa_engineer_tester`**<br>*(QA & Release Gatekeeper)* | `.../qa_engineer_tester` | Test suites (`vitest`), worktree symlink & `node_modules` consistency, integration & regression tests, and zero-defect deployment approvals. |

---

## 3. NON-NEGOTIABLE DOMAIN INVARIANTS

### 3.1 Holding Brands & Multi-Tenant Separation
The holding operates **7 distinctive commercial brands**, each possessing dedicated catalog views, brand studios, packaging specifications, and isolated ledgers, with unified consolidated P&L reporting in Moroccan Dirhams (**MAD**):
1. **`MLAHFNA`**: Authentic Sahrawi Mlhfa, premium traditional garments, cultural heritage textiles.
2. **`MUQAM`**: Modern modest wear, contemporary Abayas, everyday elegance.
3. **`DÔU`**: Premium luxury evening collections, exclusive hand-embroidered silks.
4. **`SABR`**: Minimalist daily apparel, organic linens, essential modest wardrobe.
5. **`LE REEM`**: Bridal couture, bespoke ceremonial apparel, high-end brocades.
6. **`ARZI`**: Casual streetwear, desert-inspired contemporary cuts, youth collections.
7. **`CERVID`**: Leather goods, artisanal accessories, footwear, handcrafted accents.

### 3.2 Textile Standards & Wholesale Pricing Tiers
- **Standard Fabric Cut Dimensions**: Fixed standard cut of **`4.50m × 1.50m`** for Sahrawi Mlhfa fabrics.
- **Wholesale Price Transition Invariant**:
  $$\text{Unit Price} = \begin{cases} P_{\text{retail}} & \text{if } Q < 10 \\ P_{\text{wholesale}} & \text{if } Q \ge 10 \end{cases}$$
- Stock balances must strictly enforce:
  $$\text{Available Stock} = \text{On-Hand Stock} - \text{Reserved Stock} \ge 0$$

### 3.3 China Container Imports & Investor Ledger Allocation
- Multi-currency tracking: Purchase costs in **CNY** or **USD** are converted to **MAD** at the exact customs entry date exchange rate with duties, transit freight, port demurrage, and clearance fees incorporated into the landed cost.
- **Investor Profit Split Invariant**:
  $$\sum_{i=1}^{n} \text{SharePercentage}_i = 100.00\%$$
- Net profits distributed only after deducting landed freight, customs tariffs, port clearing fees, and holding administrative overhead.

### 3.4 Cash-on-Delivery (COD) & Courier Operations
- Integrated shipping carriers: **Ozon Express** and **Cathedis**.
- Inbound carrier webhooks must validate authentic HMAC-SHA256 signatures before updating parcel delivery states.
- Reconciles expected courier COD payouts against bank deposits (`Bank vs. Carrier Ledger`).
- Post-purchase and abandoned order follow-up queues assigned to **Ouaida Belaaissoui (وداد بلعيسوي)** for customer verification, address confirmation, and return prevention.

### 3.5 Omnichannel Lead Capture & Automated Pipelines
- Official **Meta WhatsApp Cloud API** integration coupled with automated **n8n** webhook pipelines.
- Multi-platform lead capture across Instagram, TikTok, Facebook, Messenger, Snapchat, and X.
- Mandatory 6-field lead capture schema:
  1. `Full Name`
  2. `Active Phone Number` (validated Moroccan phone format: `+212 6/7 XX XX XX XX`)
  3. `City`
  4. `Exact Delivery Address / Neighborhood`
  5. `Preferred Delivery Date`
  6. `Preferred Time Slot`

---

## 4. DESIGN TOKENS & VISUAL IDENTITY (`dash.mlahfna.com`)

### 4.1 Dark Crystal Glassmorphism Surfaces
- Background Base: `#0B0B0C` (Void Deep Obsidian)
- Card Layer 1: `#121418` (Dark Slate Glass with 70% opacity, 16px backdrop-blur)
- Card Layer 2: `#1A1D24` (Elevated Crystal Sheet)
- Border / Stroke: `#1B1E2F` (Subtle Indigo-Midnight border, 1px solid)
- Interactive Accent Surface: `#242F49` (Hover & focus highlight)

### 4.2 Semantic Accent Palette
- Primary Brand Crimson: `#690C25` / `#B51A2B` / `#C8102E`
- Alert / Critical / Overdue: `#EF4444`
- Amber / Transit / Pending: `#FFA586` / `#F59E0B`
- Emerald / Delivered / Settled: `#10B981`

### 4.3 Typography & Data Layout
- Numbers, currencies, invoice totals, parcel tracking IDs, and dates must always use **`tabular-nums`** monospace alignment.
- Full RTL and bidirectional layout support for Arabic and French languages.
