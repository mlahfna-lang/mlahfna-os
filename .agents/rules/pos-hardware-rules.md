# POS & Hardware Integration (Tauri, Offline-First, Thermal Printers) — Domain Rules

**Standard**: Tauri Desktop Shell, IndexedDB/SQLite Offline-First Sync, ESC/POS 80mm Thermal Printing, Barcode Scanners

## Mandatory Domain Directives
- **Sub-Second Touch & Keyboard POS Checkout UI** (`pos-fast-checkout-grid`): Designing high-speed cashier interfaces with F-key shortcuts and numpad entry.
- **ESC/POS 80mm & 58mm Thermal Receipt Printing** (`pos-escpos-thermal-printer`): Formatting bilingual Arabic/French receipts with logo, items, TVA breakdown, and barcode.
- **USB/Bluetooth HID Barcode Scanner Listener** (`pos-barcode-hid-scanner`): Capturing rapid keystroke bursts from hardware scanners without focus loss.
- **Offline-First Transaction Queue & Sync Engine** (`pos-offline-first-queue`): Persisting sales locally during internet outages and syncing idempotently on reconnect.
- **Cash Drawer RJ11 Kick & Shift Reconciliation** (`pos-cash-drawer-kick`): Triggering drawer open pulse on cash sales and tracking Fond de Caisse.
- **Tauri Rust Native Hardware Bridge** (`pos-tauri-native-bridge`): Communicating directly with serial/USB printers and scales from the desktop app.
- **Electronic Weighing Scale Serial Integration** (`pos-weighing-scale-serial`): Reading live weight from retail scales for bulk/weight-based products.
- **Split Payment Handling (Cash, Card, Check, Credit)** (`pos-split-tender-payments`): Allowing customers to combine multiple payment methods on a single ticket.
- **Cashier Shift Closure & Z-Report Generation** (`pos-shift-z-report`): Reconciling expected vs counted cash and generating end-of-shift Z-reports.
- **Customer-Facing Secondary Display / Pole Display** (`pos-customer-pole-display`): Showing live item prices and total MAD due on a secondary screen.
- **Park & Recall Pending Customer Carts** (`pos-hold-recall-cart`): Suspending an active cart to serve another customer in line.
- **Receipt Barcode Scan for Fast Returns** (`pos-return-exchange-scan`): Scanning a printed receipt barcode to load original items for return/avoir.
- **Retail, Semi-Wholesale & Wholesale Price Tiers** (`pos-price-tier-wholesale`): Applying automatic unit price tiers based on quantity or customer segment.
- **Supervisor PIN Approval for Discounts & Voids** (`pos-manager-pin-override`): Requiring authorized manager confirmation for sensitive POS overrides.
- **Instant Local Product Catalog IndexedDB Cache** (`pos-local-catalog-cache`): Keeping thousands of SKUs cached locally for zero-latency barcode lookup.
- **Signed Verification QR Code on Receipts** (`pos-receipt-qr-verification`): Embedding tamper-evident receipt metadata in a printed QR code.
- **High-Contrast Large Touch Targets for POS** (`pos-touchscreen-ergonomics`): Sizing interactive buttons >= 48px for rapid touchscreen operation.
- **Container & Packaging Tare Weight Deduction** (`pos-tare-packaging-deduction`): Subtracting tare weight automatically on weighed goods.
- **Offline Stock Sync Conflict Resolution** (`pos-conflict-resolution-sync`): Reconciling offline sales safely when multiple terminals sync concurrently.
- **Printer, Scanner & Network Status Indicator** (`pos-hardware-diagnostics`): Displaying real-time hardware connection health in the POS header.
