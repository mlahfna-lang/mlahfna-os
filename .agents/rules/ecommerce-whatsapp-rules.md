# E-Commerce & WhatsApp Automation (Meta API, Delivery APIs) — Domain Rules

**Standard**: Meta WhatsApp Cloud API, Moroccan Delivery Carrier Webhooks, Real-Time Stock Sync, COD Management

## Mandatory Domain Directives
- **Meta WhatsApp Business Cloud API Integration** (`eco-whatsapp-cloud-api`): Sending templated order confirmations, invoices, and delivery updates.
- **WhatsApp Webhook Hub Verification & HMAC Check** (`eco-whatsapp-webhook-verify`): Verifying x-hub-signature-256 on incoming Meta webhook events.
- **Cash-on-Delivery (COD) WhatsApp Confirmation Flow** (`eco-cod-order-confirmation`): Automating interactive Yes/Confirm buttons to reduce COD return rates.
- **Moroccan Delivery Carrier API Integration (Amana, OzOn, Cathedis)** (`eco-moroccan-carrier-api`): Creating shipping labels, tracking waybills, and receiving delivery status webhooks.
- **Cart & Order Stock Reservation (Available vs Reserved)** (`eco-realtime-inventory-reservation`): Preventing overselling across POS and online channels.
- **Automated PDF Invoice & Receipt Delivery via WhatsApp** (`eco-whatsapp-pdf-invoice`): Sending signed PDF invoices directly to customer WhatsApp numbers.
- **Moroccan Phone Number Normalization (+212)** (`eco-moroccan-phone-normalization`): Normalizing 06/07/05 numbers into canonical E.164 +212 format.
- **Automated Follow-Up & Delivery Rescheduling** (`eco-abandoned-order-followup`): Handling 'No Answer' or 'Postponed' delivery statuses via WhatsApp.
- **Product Catalog Sync to Meta Commerce Manager** (`eco-catalog-sync-meta`): Keeping prices, stock availability, and product images synced.
- **Carrier COD Cash Remittance Reconciliation** (`eco-cod-remittance-reconciliation`): Matching carrier payout statements against delivered orders and shipping fees.
- **Moroccan City & Zone Shipping Tariff Engine** (`eco-city-shipping-tariff`): Calculating delivery fees and estimated transit days by destination city.
- **Return-to-Origin (RTO) Stock Restocking Flow** (`eco-return-rto-workflow`): Inspecting and restocking returned parcels back into warehouse inventory.
- **WhatsApp Tier & Rate-Limit Queue Management** (`eco-message-rate-throttling`): Pacing outbound notifications to respect Meta messaging limits.
- **Arabic, Darija & French Message Template Engine** (`eco-bilingual-template-engine`): Rendering localized customer notifications based on preferred language.
- **Public Tokenized Order Tracking Page** (`eco-order-tracking-portal`): Allowing customers to check order status without exposing internal IDs.
- **B2B Wholesale Customer Ordering & Credit Limits** (`eco-b2b-wholesale-portal`): Enforcing customer credit limits (plafond de crédit) before order approval.
- **Pack & Promotional Bundle Stock Deduction** (`eco-promotional-bundle-pricing`): Deducting component SKUs accurately when a bundle is sold.
- **Idempotent Carrier & Meta Webhook Deduplication** (`eco-webhook-idempotency-store`): Ignoring duplicate webhook deliveries using message/event IDs.
- **WhatsApp Opt-In & Unsubscribe Compliance** (`eco-customer-optin-compliance`): Respecting customer communication preferences and opt-out keywords.
- **Unified POS + E-Commerce Customer History** (`eco-omnichannel-customer-profile`): Consolidating in-store and online purchases under one customer profile.
