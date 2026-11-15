---
name: 09-ai-automation-intelligence
description: "AI Financial Intelligence & Anomaly Detection — Enforced by 🧠 The Chief Architect & 🗄️ The DB Wizard"
---

# AI Financial Intelligence & Anomaly Detection
**Enforcing Council Persona:** 🧠 The Chief Architect & 🗄️ The DB Wizard

## 20 Strict Council Rules
1. Require human-in-the-loop review before any AI-suggested journal entry is posted to the general ledger.
2. Validate AI-extracted invoice fields (ICE, IF, HT, TVA, TTC) against deterministic mathematical and regex rules.
3. Verify `HT + TVA === TTC` within 0.01 MAD tolerance on every OCR/AI-parsed invoice.
4. Map AI-classified expenses to valid leaf accounts (`isSummary: false`) in the Moroccan CGNC.
5. Log all AI recommendations and user overrides in `AuditLog` for full explainability.
6. Flag duplicate invoices by checking `(supplierIce, invoiceNumber, companyId)` uniqueness.
7. Detect unusual transaction anomalies (e.g., weekend postings, round-sum cash withdrawals, spike in class 6 charges).
8. Never send raw passwords, secrets, or session tokens to external LLM APIs.
9. Enforce strict JSON schema output validation (Zod) on all LLM responses.
10. Provide confidence scores alongside AI account classification suggestions.
11. Cache repeated CGNC account embeddings/lookups in Redis to minimize latency.
12. Enforce per-tenant rate limits and token budgets on AI features.
13. Fallback gracefully to manual entry if AI services time out or are unavailable.
14. Support bilingual (Arabic & French) Moroccan invoice OCR extraction.
15. Highlight mismatched TVA rates against Moroccan DGI legal brackets (20%, 14%, 10%, 7%, 0%).
16. Keep AI prompts versioned and auditable in source control.
17. Restrict AI financial assistant context strictly to the authenticated user's `companyId`.
18. Provide transparent citations (account code + invoice line) for every AI insight.
19. Sanitize prompt inputs to prevent prompt injection attacks from untrusted invoice text.
20. Benchmark AI classification accuracy against standard Moroccan accounting test suites.
