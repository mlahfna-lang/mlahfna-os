# Enterprise Reporting & BI (PDF Generation, Excel, Audit Logs) — Domain Rules

**Standard**: Bilingual PDF Generation, Streaming Excel (.xlsx) Exports, Immutable Audit Logs, Executive KPI Dashboards

## Mandatory Domain Directives
- **DGI-Compliant Bilingual PDF Invoice Generator** (`rep-pdf-invoice-generator`): Generating crisp A4 PDFs with company header, ICE/IF/RC, TVA table, and total in words.
- **Amount in Words Converter (Arrêté la présente facture à...)** (`rep-amount-in-words-french-ar`): Converting numeric MAD totals into official French and Arabic text on invoices.
- **Streaming Excel (.xlsx) Export with Styled Headers** (`rep-excel-streaming-export`): Exporting large product, inventory, and accounting tables without memory spikes.
- **Real-Time Executive KPI Dashboard Aggregations** (`rep-executive-kpi-aggregation`): Computing Revenue, Gross Margin, Inventory Value, and Cash Position.
- **Inventory Valuation & Stock Movement Reports** (`rep-inventory-valuation-report`): Reporting opening stock, receipts, issues, and closing valuation per warehouse.
- **Balance Âgée (Aged Receivables & Payables)** (`rep-aging-receivables-payables`): Bucketing unpaid customer and supplier invoices into 0-30, 31-60, 61-90, 90+ days.
- **Searchable Compliance Audit Log Explorer** (`rep-audit-log-explorer`): Filtering AuditLog records by user, action, entity, and date range.
- **Product & Category Profitability Analysis** (`rep-sales-margin-analytics`): Analyzing revenue, cost of goods sold (COGS), and margin per SKU.
- **Daily Treasury & Cash Flow Report (Situation de Trésorerie)** (`rep-daily-treasury-summary`): Summarizing bank and cash balances with daily inflows and outflows.
- **Bon de Livraison (BL) & Bon de Commande Generation** (`rep-delivery-Note-bon-livraison`): Generating delivery notes and converting multiple BLs into a single invoice.
- **Low-Stock & Reorder Point Alert Report** (`rep-low-stock-reorder-report`): Listing all SKUs below minimum stock thresholds with suggested order quantities.
- **Monthly & Quarterly TVA Summary Report** (`rep-tva-summary-statement`): Detailing taxable base and TVA amounts by rate with supplier ICE details.
- **Automated Daily/Weekly Management Digest Reports** (`rep-scheduled-email-digests`): Compiling key operational KPIs for scheduled executive review.
- **Role-Scoped Report Access & Watermarking** (`rep-report-access-authorization`): Restricting sensitive financial exports to authorized roles and logging every export.
- **Period-over-Period Comparison (MoM / YoY)** (`rep-date-range-comparison`): Calculating growth percentages across selected fiscal periods.
- **Physical Inventory Count vs System Variance Report** (`rep-warehouse-shrinkage-report`): Highlighting stock discrepancies discovered during physical inventory counts.
- **Supplier Spend & Lead-Time Performance Report** (`rep-supplier-purchase-history`): Tracking purchase volumes, price changes, and delivery reliability per supplier.
- **POS Cashier & Terminal Sales Breakdown** (`rep-cashier-performance-summary`): Reporting ticket counts, average basket size, and payment method breakdown.
- **UTF-8 with BOM CSV Export for Arabic Compatibility** (`rep-csv-utf8-bom-export`): Prepending UTF-8 BOM so Microsoft Excel opens Arabic text without mojibake.
- **Saved Report Filter Presets** (`rep-custom-filter-presets`): Allowing users to bookmark common report filter combinations.
