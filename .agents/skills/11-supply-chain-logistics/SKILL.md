---
name: 11-supply-chain-logistics
description: "Supply Chain, Inventory & Container Logistics — Enforced by 🥷 The QA Assassin & 🗄️ The DB Wizard"
---

# Supply Chain, Inventory & Container Logistics
**Enforcing Council Persona:** 🥷 The QA Assassin & 🗄️ The DB Wizard

## 20 Strict Council Rules
1. Track inventory valuations using Moroccan CGNC compliant methods (`CMUP` — Coût Moyen Unitaire Pondéré or `FIFO`).
2. Link stock movements directly to CGNC Classe 3 accounts (`3111` Marchandises, `3121` Matières premières, `3151` Produits finis).
3. Record stock variation entries (`6114` / `713`) accurately during period inventory reconciliations.
4. Reject negative stock quantities unless explicitly authorized with an audit override.
5. Validate container numbers against ISO 6346 format (4 letters + 7 digits).
6. Handle missing or stale GPS telemetry gracefully by displaying last known coordinates and timestamp.
7. Compute landed cost (`Coût de revient d'importation`) including FOB price, freight, insurance, customs duty (`Douane`), and port fees.
8. Link import customs declarations (`DUM` — Déclaration Unique des Marchandises) to supplier and transit records.
9. Track multi-warehouse inventory balances per `companyId`.
10. Enforce atomic stock transfers between warehouses (source decrement + destination increment in one transaction).
11. Record damaged or lost inventory with formal write-off audit logs.
12. Support batch/lot tracking and expiration dates where applicable.
13. Alert procurement teams when stock falls below minimum safety thresholds.
14. Reconcile Purchase Order (`Bon de Commande`), Delivery Note (`Bon de Réception`), and Supplier Invoice (`Facture`) before payment (3-way match).
15. Track supplier advances under CGNC account `3411` (`Fournisseurs - avances et acomptes`).
16. Track customer advances under CGNC account `4421` (`Clients - avances et acomptes reçus`).
17. Support multi-unit conversions (kg, ton, palette, conteneur) with deterministic conversion factors.
18. Prevent deletion of stock items that have historical movement lines.
19. Audit every manual stock adjustment with reason code and approver ID.
20. Provide real-time container status badges (En mer, Port Tanger Med / Casablanca, Dédouanement, Livré).
