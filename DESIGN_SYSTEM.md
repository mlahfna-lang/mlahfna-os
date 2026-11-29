# 🌌 Mlahfna OS — Enterprise Design System Specification
**Codename:** *Obsidian Glassmorphism & High-Density Bento Architecture*  
**Version:** `1.0.0-PROD`  
**Target:** Next.js 15 (App Router), React 19 RSC, Tailwind CSS v4, Radix UI Primitives, TanStack Table, Recharts 3, Framer Motion  
**Standard:** WCAG 2.1 AA Compliant | Bilingual RTL/LTR (Arabic & French) Native | Monospaced Tabular Financials (MAD / Moroccan Dirham)

---

## 📑 Table of Contents
1. [Design Philosophy & Core Tenets](#1-design-philosophy--core-tenets)
2. [Color Palette & Glass Matrix](#2-color-palette--glass-matrix)
3. [Typography & Multilingual Bidirectionality (AR/FR)](#3-typography--multilingual-bidirectionality-arfr)
4. [Spacing, Elevation & Layout Grid](#4-spacing-elevation--layout-grid)
5. [Figma Component Architecture & Wireframes](#5-figma-component-architecture--wireframes)
   - [5.1 Component: Enterprise Data Grid (TanStack Table)](#51-component-enterprise-data-grid-tanstack-table)
   - [5.2 Component: Executive Bento KPI Metric Cards](#52-component-executive-bento-kpi-metric-cards)
   - [5.3 Component: Financial & Telemetry Visualizations (Recharts)](#53-component-financial--telemetry-visualizations-recharts)
   - [5.4 Component: Global Command Palette (`Ctrl+K`)](#54-component-global-command-palette-ctrlk)
   - [5.5 Component: Glassmorphic Form Controls & Inputs](#55-component-glassmorphic-form-controls--inputs)
6. [Accessibility (a11y) & Usability Engineering](#6-accessibility-a11y--usability-engineering)
7. [Motion Design & Micro-Interactions](#7-motion-design--micro-interactions)
8. [Developer Hand-off & Tailwind CSS v4 Tokens](#8-developer-hand-off--tailwind-css-v4-tokens)

---

## 1. Design Philosophy & Core Tenets

Mlahfna OS is a mission-critical Enterprise Resource Planning (ERP) platform designed for large-scale operations across manufacturing, retail distribution, supply chain logistics, and Moroccan fiscal accounting. The UI/UX architecture reconciles high visual sophistication with industrial-grade efficiency:

1. **Density Without Cognitive Clutter**: ERP operators process thousands of SKUs, ledger entries, and shipments. Screens prioritize information density using compact layouts, tabular figures, and hierarchical contrast rather than empty whitespace.
2. **The "Obsidian Glassmorphism" Surface**: A deep, pitch-black canvas (`#06080F` to `#0B0F19`) layered with translucent micro-frosted cards, 1px specular highlight rims (`rgba(255,255,255,0.08)`), and subtle ambient neon glows to segment complex workflows into digestible visual clusters without hard dividers.
3. **Zero-Latency Perception**: Layout-stable streaming skeletons, instant optimistic mutation feedback, and micro-interactions give users immediate confirmation for every input.
4. **Bilingual Dual-Engine (RTL-First)**: Complete parity between Moroccan Darija / Modern Standard Arabic (`dir="rtl"`) and French (`dir="ltr"`). Every layout, navigation tree, data table, and chart flips deterministically using logical CSS properties (`start-*`, `end-*`, `ps-*`, `pe-*`).

---

## 2. Color Palette & Glass Matrix (Locked 5-Tone Blue System)

The color architecture is strictly locked to the 5-tone blue palette:
- **`#021024`** — Deepest Midnight Blue (Canvas, deepest backdrop floor, dark icon rail)
- **`#052659`** — Deep Navy Focus Blue (Elevated cards, modals, table headers, primary controls)
- **`#5483B3`** — Mid Interactive Slate Blue (Interactive accents, borders, primary active indicators)
- **`#7DA0CA`** — Soft Steel/Ice Blue (Secondary labels, muted icons, badges, borders in light mode)
- **`#C1E8FF`** — Pale Frost Blue (Light mode soft icy surfaces, high-contrast dark mode text)

### 2.1 Canvas & Surface Layers (Dark Theme)

| Token Name | Hex / RGBA | Role / Usage |
|---|---|---|
| `bg-canvas-void` | `#021024` | Deepest midnight canvas floor |
| `bg-surface-elevated` | `rgba(5, 38, 89, 0.88)` | Bento panels, table containers, cards (`backdrop-blur-md`) |
| `bg-surface-overlay` | `rgba(5, 38, 89, 0.95)` | Flyout menus, popovers, select dropdowns, command palettes |
| `bg-surface-interactive` | `rgba(84, 131, 179, 0.15)` | Table row hover, button ghost state, pill chips |

### 2.2 Specular Border Rims & Glass Filters

| Token Name | RGBA Value | CSS Equivalent | Application |
|---|---|---|---|
| `border-glass-subtle` | `rgba(84, 131, 179, 0.16)` | `border border-[#5483B3]/16` | Default card and bento box separator |
| `border-glass-base` | `rgba(84, 131, 179, 0.25)` | `border border-[#5483B3]/25` | Inputs, interactive card borders on hover |
| `border-glass-highlight` | `rgba(125, 160, 202, 0.40)` | `border border-[#7DA0CA]/40` | Active focused input rim, active tab line |
| `glass-blur-sm` | `blur(8px)` | `backdrop-blur-sm` | Sub-menus, badges, floating chips |
| `glass-blur-md` | `blur(16px)` | `backdrop-blur-md` | Bento grid cards, KPI metrics |
| `glass-blur-xl` | `blur(28px)` | `backdrop-blur-xl` | Command palette (`Ctrl+K`), dialog modals |

### 2.3 Semantic Brand & Functional Accents (5-Tone Blue System)

All accents are tuned to maintain minimum **4.5:1** contrast on `#021024` for normal text and **3:1** for UI components / icons.

```
[Deepest Midnight Blue]  #021024  (Base Canvas, Deep Sidebar, High-contrast text in Light mode)
[Deep Navy Focus Blue]   #052659  (Elevated Cards, Modal Surfaces, Primary Buttons in Light mode)
[Mid Slate Blue]         #5483B3  (Primary Brand, Interactive Actions, Active Tabs, Progress Fills)
[Soft Steel/Ice Blue]    #7DA0CA  (Secondary Labels, Trend Indicators, Table Headers, Icon Tints)
[Pale Frost Blue]        #C1E8FF  (Primary Text in Dark mode, Soft Icy-Frost Surfaces in Light mode)
```

### 2.4 Ambient Glow Gradients (Bento Lighting)
- **Primary Blue Ambient Glow**: `radial-gradient(circle at 18% 35%, rgba(84, 131, 179, 0.22) 0%, rgba(5, 38, 89, 0.45) 35%, rgba(2, 16, 36, 0.96) 75%)`
- **Focus Navy Rim**: `radial-gradient(circle at 50% 0%, rgba(5, 38, 89, 0.35) 0%, transparent 70%)`
- **Pale Frost Spotlight**: `radial-gradient(circle at 100% 100%, rgba(193, 232, 255, 0.08) 0%, transparent 60%)`

---

## 3. Typography & Multilingual Bidirectionality (AR/FR)

### 3.1 Primary Font Families
- **Arabic Script**: `Cairo` (Google Fonts) — Optimized for Arabic legibility at small sizes, crisp glyph ascenders, modern tech geometry.
- **Latin Script (French/English)**: `Geist Sans` / `Inter` fallback — High x-height, neutral tech-forward appearance.
- **Monospaced Data & Financials**: `JetBrains Mono` / `Geist Mono` with OpenType tabular figures `tnum` active.

### 3.2 Typography Scale & Text Tokens

```
========================================================================================
Token Name         Size / Line Height   Weight        Font Feature Settings   Usage
========================================================================================
text-display       36px / 44px (2.25rem) Bold (700)    kern, ss01              Executive Totals
text-h1            28px / 36px (1.75rem) SemiBold (600)kern, ss01              Page Titles
text-h2            22px / 28px (1.375rem)SemiBold (600)kern, ss01              Section / Module Titles
text-h3            18px / 24px (1.125rem)Medium (500)  kern                    Card Headers, Modal Titles
text-body-lg       15px / 22px (0.938rem)Regular (400) -                       Form Labels, Prominent Copy
text-body          13.5px / 20px         Regular (400) -                       Default Table & Grid Data
text-caption       11.5px / 16px         Medium (500)  tnum, tracking-wide     Timestamps, Table Headers
text-tabular       13.5px / 20px         SemiBold (600)tnum, ss01              Moroccan MAD Currency Values
========================================================================================
```

### 3.3 Moroccan Currency (MAD) Standardization Rules
- **French Format**: `124 500,00 MAD` or `124 500,00 DH` (Space as thousands separator, comma as decimal).
- **Arabic Format**: `١٢٤٬٥٠٠٫٠٠ د.م.` or `124 500,00 د.م.` with `font-variant-numeric: tabular-nums`.
- **Alignment**:
  - In LTR: Text left-aligned (`text-start`), numbers right-aligned (`text-end`).
  - In RTL: Text right-aligned (`text-start`), numbers left-aligned (`text-end`).

---

## 4. Spacing, Elevation & Layout Grid

### 4.1 Base 4px Spacing Scale
- `space-1`: `4px` (Inner badge padding, micro gaps)
- `space-2`: `8px` (Icon to label gap, button padding Y)
- `space-3`: `12px` (Card inner gutter, button padding X)
- `space-4`: `16px` (Standard grid gap, input height padding)
- `space-6`: `24px` (Bento module margin, dashboard card gap)
- `space-8`: `32px` (Section divider padding)
- `space-12`: `48px` (Page header to body margin)

### 4.2 12-Column High-Density Bento Grid System
The main canvas uses a responsive 12-column grid system tuned for 1440px and 1920px ultrawide displays.

```
+-----------------------------------------------------------------------------------------------+
| SIDEBAR (72px collapsed / 260px expanded)                                                     |
| [Logo]   | HEADER: Global Search (Ctrl+K) | Quick Actions | Tenant Switcher | User (64px H)    |
| [Icons]  +------------------------------------------------------------------------------------+
|          | SUB-STRIP: Breadcrumb Trail / Live Operational Ticker (MAD Cashflow & Alerts)      |
|          +------------------------------------------------------------------------------------+
|          | BENTO CELL 1 (Col 1-3)  | BENTO CELL 2 (Col 4-6)  | BENTO CELL 3 (Col 7-9)  | CELL 4|
|          | Revenue KPI + Sparkline | Cash Runway & DGI TVA   | Stock Alerts (Shrinkage)| Fleet |
|          +-------------------------+-------------------------+-------------------------+-------+
|          | BENTO CELL 5 (Col 1-8, RowSpan 2)                 | BENTO CELL 6 (Col 9-12)         |
|          | Complex Interactive TanStack Data Grid            | Live IoT Fleet Map / Dispatch   |
|          | - Search, Filter, Sticky Columns, Batch Actions    | - Vehicle GPS Markers           |
|          +---------------------------------------------------+---------------------------------+
|          | BENTO CELL 7 (Col 1-12)                                                             |
|          | Full-Span Dual-Axis Recharts Financial Flow (Treasury vs Disbursed vs Tax)         |
+-----------------------------------------------------------------------------------------------+
```

---

## 5. Figma Component Architecture & Wireframes

All wireframe definitions below use **strict Figma component properties**:
- **Frames**: Explicit resizing rules (`Fill Container [W]`, `Hug Contents [H]`, or `Fixed`).
- **Auto Layout**: Layout direction (`Vertical` / `Horizontal`), item gap, and unified padding `[Top, Right, Bottom, Left]`.
- **Properties & Variants**: Component sets with boolean flags, variant enums, and string slots.

---

### 5.1 Component: Enterprise Data Grid (TanStack Table)

**Figma Component Set:** `🧩 DataTable / Root`  
**Variants:**
- `Density`: `Compact (36px)` | `Comfortable (48px)` | `Spacious (56px)`
- `State`: `Ready` | `Loading Skeleton` | `Empty State` | `Error State`
- `Theme`: `Obsidian Dark (Glass)`
- `Direction`: `LTR` | `RTL`

#### Detailed Figma Frame Hierarchy
```
Frame: "DataTable_Container" [Fill, Fill]
  Auto Layout: Vertical, Gap: 0px, Padding: [0, 0, 0, 0]
  Styles: Fill: #111827 (70% opacity), BackdropBlur: 16px, Stroke: 1px Inside #FFFFFF (10% opacity), CornerRadius: 16px
  │
  ├── Frame: "Table_Top_Toolbar" [Fill, 56px]
  │     Auto Layout: Horizontal, Align: Center, Gap: 12px, Padding: [12, 16, 12, 16]
  │     │
  │     ├── Frame: "Search_Input_Group" [Hug (320px), 36px]
  │     │     Auto Layout: Horizontal, Align: Center, Gap: 8px, Padding: [0, 12, 0, 12]
  │     │     Styles: Fill: #0B0F19 (60%), Stroke: 1px #FFFFFF (12%), CornerRadius: 8px
  │     │     ├── Icon: "Search" (16x16, Fill: #94A3B8)
  │     │     ├── Text: "بحث في الفواتير أو الموردين..." (13px, Fill: #64748B)
  │     │     └── Keycap: "⌘K" (CornerRadius: 4px, Fill: #FFFFFF (8%), Text: 11px)
  │     │
  │     ├── Frame: "Filter_Chips_Scroll" [Fill, 36px]
  │     │     Auto Layout: Horizontal, Gap: 8px, Align: Center
  │     │     ├── Component: "Chip_Status" (Variant: "Paid", Label: "Payée (142)", Count: "142")
  │     │     ├── Component: "Chip_Status" (Variant: "Pending", Label: "En attente (28)")
  │     │     └── Button: "+ Add Filter" (Ghost, 12px, Icon: "Plus")
  │     │
  │     └── Frame: "Toolbar_Actions" [Hug, 36px]
  │           Auto Layout: Horizontal, Gap: 8px
  │           ├── Button: "Export CSV / PDF" (Variant: Outline, Icon: "Download")
  │           ├── Button: "Column Visibility" (Variant: Ghost, Icon: "SlidersHorizontal")
  │           └── Button: "New Entry" (Variant: Primary Emerald, Icon: "Plus", Text: "Créer Facture")
  │
  ├── Frame: "Table_Header_Row" [Fill, 44px]
  │     Auto Layout: Horizontal, Align: Center, Gap: 0px, Padding: [0, 16, 0, 16]
  │     Styles: Fill: #06080A (80%), BorderBottom: 1px #FFFFFF (8%)
  │     │
  │     ├── Col: "Selection" [Fixed: 48px, Hug] -> Checkbox (Unchecked / Indeterminate)
  │     ├── Col: "Invoice_ID" [Fixed: 140px, Hug] -> Text: "RÉF / المرجع" (SortIcon: Active ASC)
  │     ├── Col: "Third_Party" [Fill, Hug] -> Text: "TIERS / المورد أو الزبون" (SortIcon: None)
  │     ├── Col: "Date" [Fixed: 120px, Hug] -> Text: "DATE ÉMISSION"
  │     ├── Col: "Total_HT" [Fixed: 130px, Hug, Align: End] -> Text: "MONTANT HT" (tnum)
  │     ├── Col: "TVA_Rate" [Fixed: 90px, Hug, Align: Center] -> Text: "TVA %"
  │     ├── Col: "Total_TTC" [Fixed: 150px, Hug, Align: End] -> Text: "TOTAL TTC (MAD)"
  │     ├── Col: "Fiscal_ICE" [Fixed: 140px, Hug] -> Text: "ICE (15 Digits)"
  │     ├── Col: "Status" [Fixed: 120px, Hug, Align: Center] -> Text: "ÉTAT"
  │     └── Col: "Actions" [Fixed: 64px, Hug, Align: Center] -> Text: ""
  │
  ├── Frame: "Table_Body_Scroll" [Fill, Hug]
  │     Auto Layout: Vertical, Gap: 0px
  │     │
  │     ├── Component: "Table_Row" (Variant: "Default", Selected: False)
  │     │     Styles: BorderBottom: 1px #FFFFFF (4%), HoverFill: #FFFFFF (3%)
  │     │     [Checkbox] | ["FA-2026-0891"] | ["Ste Moroccan Textiles SARL"] | ["21/11/2026"] |
  │     │     ["45 000,00"] | ["20%"] | ["54 000,00 DH"] | ["001892837000045"] | [Badge: "Payée"] | [MoreHorizontal]
  │     │
  │     ├── Component: "Table_Row" (Variant: "Selected", Selected: True)
  │     │     Styles: Fill: #6366F1 (8%), BorderBottom: 1px #6366F1 (20%)
  │     │
  │     └── Component: "Table_Row" (Variant: "Warning_Audit", Flag: "ICE Mismatch")
  │           Styles: BorderLeft: 3px #F59E0B (solid), Fill: #F59E0B (4%)
  │
  └── Frame: "Table_Pagination_Footer" [Fill, 52px]
        Auto Layout: Horizontal, Align: Center, SpaceBetween, Padding: [0, 16, 0, 16]
        Styles: Fill: #06080A (60%), BorderTop: 1px #FFFFFF (8%)
        │
        ├── Frame: "Selected_Counter" [Hug, Hug]
        │     Text: "3 sur 240 sélectionnés • Total TTC: 162 000,00 MAD" (12.5px, Fill: #94A3B8)
        │
        └── Frame: "Pagination_Controls" [Hug, Hug]
              Auto Layout: Horizontal, Align: Center, Gap: 12px
              ├── Dropdown: "Rows per page: 25" (Hug, 32px, Text: 12px)
              ├── Text: "Page 1 sur 10" (12px, Fill: #94A3B8)
              └── Frame: "Buttons_Group" [Hug, 32px]
                    ├── Button: "Prev" (Icon: ChevronLeft, Disabled: True)
                    └── Button: "Next" (Icon: ChevronRight, Active: True)
```

---

### 5.2 Component: Executive Bento KPI Metric Cards

**Figma Component Set:** `🧩 Bento / MetricCard`  
**Variants:**
- `AccentColor`: `Emerald` (Cashflow) | `Indigo` (Revenue) | `Cyan` (Logistics) | `Amber` (TVA Risk)
- `TrendDirection`: `Up (+18.4%)` | `Down (-4.2%)` | `Neutral (0.0%)`
- `LivePulse`: `Active` (Realtime IoT/POS Socket) | `Static`

#### Detailed Figma Frame Hierarchy
```
Frame: "Bento_MetricCard" [Fixed: 320px, Hug: 172px]
  Auto Layout: Vertical, Gap: 16px, Padding: [20, 20, 20, 20]
  Styles:
    Fill: Linear-Gradient(145deg, rgba(23, 32, 54, 0.6) 0%, rgba(11, 15, 25, 0.8) 100%)
    Stroke: 1px Inside rgba(255, 255, 255, 0.08)
    CornerRadius: 20px
    BackdropBlur: 16px
    BoxShadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5)
  │
  ├── Frame: "Card_Header_Meta" [Fill, 24px]
  │     Auto Layout: Horizontal, Align: Center, SpaceBetween
  │     │
  │     ├── Frame: "Title_With_Icon" [Hug, Hug]
  │     │     Auto Layout: Horizontal, Gap: 8px, Align: Center
  │     │     ├── Frame: "Icon_Pill" [28px, 28px, CornerRadius: 8px]
  │     │     │     Styles: Fill: rgba(16, 185, 129, 0.15), Stroke: 1px rgba(16, 185, 129, 0.3)
  │     │     │     └── Icon: "TrendingUp" (15x15, Tint: #10B981)
  │     │     └── Text: "CHIFFRE D'AFFAIRES TTC" (12.5px, Weight: 600, Fill: #94A3B8, Tracking: 0.5px)
  │     │
  │     └── Frame: "Live_Status_Beacon" [Hug, Hug]
  │           Auto Layout: Horizontal, Gap: 6px, Align: Center
  │           ├── Ellipse: "Beacon_Dot" [8px, 8px, Fill: #10B981] (Animation: Pulse glow)
  │           └── Text: "EN DIRECT" (10.5px, Weight: 700, Fill: #10B981)
  │
  ├── Frame: "Metric_Hero_Row" [Fill, 44px]
  │     Auto Layout: Horizontal, Align: Baseline, Gap: 8px
  │     │
  │     ├── Text: "3 845 200,00" [Hug, Hug, Weight: 700, Size: 28px, Font: Cairo, tnum, Fill: #F8FAFC]
  │     └── Text: "MAD" [Hug, Hug, Weight: 600, Size: 14px, Fill: #64748B]
  │
  └── Frame: "Footer_Sparkline_Trend" [Fill, 36px]
        Auto Layout: Horizontal, Align: Center, SpaceBetween
        │
        ├── Frame: "Delta_Pill" [Hug, 24px]
        │     Auto Layout: Horizontal, Align: Center, Gap: 4px, Padding: [2, 8, 2, 8]
        │     Styles: Fill: rgba(16, 185, 129, 0.12), CornerRadius: 999px
        │     ├── Icon: "ArrowUpRight" (12x12, Tint: #10B981)
        │     └── Text: "+14.8% vs M-1" (11.5px, Weight: 600, Fill: #10B981, tnum)
        │
        └── Frame: "Micro_Sparkline_Vector" [Fixed: 110px, 28px]
              Vector: Path: Curved Spline (Stroke: 2px #10B981, Fill: LinearGradient #10B981 to Transparent)
```

---

### 5.3 Component: Financial & Telemetry Visualizations (Recharts)

**Figma Component Set:** `🧩 Charts / FlowChartMaster`  
**Properties:**
- `ChartType`: `Dual-Axis Area + Line` | `Bento Bar Stream` | `Radial Speedometer`
- `Dataset`: `Cashflow vs TVA Declarations (DGI Encaissement)`

#### Visual Wireframe Specification
1. **Canvas Surface**:
   - Background: `rgba(11, 15, 25, 0.65)` with specular rim `1px solid rgba(255,255,255,0.08)`.
   - Gridlines: Horizontal dash lines (`stroke="#FFFFFF" strokeOpacity={0.04} strokeDasharray="3 3"`).
   - Zero vertical clutter lines.
2. **Gradient Area Fills**:
   - **Encaissé (Collected)**: Cyan-to-transparent `linearGradient id="cyanGradient" (x1=0, y1=0, x2=0, y2=1)`
     * Stop 0%: `rgba(6, 182, 212, 0.35)`
     * Stop 100%: `rgba(6, 182, 212, 0.00)`
   - **Décaissement (Disbursed)**: Purple-to-transparent `linearGradient id="purpleGradient"`
     * Stop 0%: `rgba(168, 85, 247, 0.25)`
     * Stop 100%: `rgba(168, 85, 247, 0.00)`
3. **Glassmorphic Floating Tooltip (`<CustomTooltip />`)**:
   - `Frame: Tooltip_Container` [Hug, Hug]
   - Padding: `[12, 14, 12, 14]`, CornerRadius: `12px`
   - Background: `rgba(6, 8, 15, 0.90)`, `backdrop-blur-md`
   - Border: `1px solid rgba(255, 255, 255, 0.15)`
   - Shadow: `0 12px 24px rgba(0, 0, 0, 0.6)`
   - Rows: Indicator color dot (6px) + Label (12px, `#94A3B8`) + Value (`184 200,00 MAD`, Bold 13px `#FFFFFF`, `tnum`).

---

### 5.4 Component: Global Command Palette (`Ctrl+K`)

**Figma Component Set:** `🧩 Navigation / CommandPalette`  
**State:** `Modal Overlay Open`

#### Figma Auto Layout Architecture
```
Frame: "CommandPalette_Backdrop" [Fill Screen: 100vw, 100vh]
  Styles: Fill: rgba(4, 6, 10, 0.75), BackdropBlur: 20px
  Alignment: Center, Center
  │
  └── Frame: "CommandDialog_Card" [Fixed: 640px, Hug (Max 520px)]
        Auto Layout: Vertical, Gap: 0px, CornerRadius: 20px
        Styles:
          Fill: rgba(17, 24, 39, 0.92)
          Stroke: 1px rgba(99, 102, 241, 0.35)
          BoxShadow: 0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(99, 102, 241, 0.15)
        │
        ├── Frame: "Search_Input_Section" [Fill, 60px]
        │     Auto Layout: Horizontal, Align: Center, Gap: 12px, Padding: [0, 20, 0, 20]
        │     Styles: BorderBottom: 1px rgba(255, 255, 255, 0.10)
        │     ├── Icon: "Search" (20x20, Tint: #6366F1)
        │     ├── Input: "Rechercher une facture, un camion GPS, un compte CGNC... (أو اكتب هنا)" (15px, Fill: #FFFFFF)
        │     └── Keycap: "ESC" (CornerRadius: 6px, Fill: rgba(255, 255, 255, 0.08), 11px)
        │
        ├── Frame: "Results_Section_Scrollable" [Fill, Hug]
        │     Auto Layout: Vertical, Gap: 4px, Padding: [12, 12, 12, 12]
        │     │
        │     ├── GroupLabel: "ACTIONS RAPIDES / إجراءات سريعة" (11px, Bold, Tracking: 1px, Fill: #64748B)
        │     ├── Item: "Créer un Bon de Livraison (BL)" [Fill, 44px, Selected: True]
        │     │     Styles: Fill: rgba(99, 102, 241, 0.18), Stroke: 1px rgba(99, 102, 241, 0.3), CornerRadius: 10px
        │     │     LeftIcon: "FilePlus" | Text: "Créer un Bon de Livraison" | ShortcutBadge: "⌘ + N"
        │     │
        │     ├── Item: "Lancer Déclaration TVA Mensuelle (Encaissement)" [Fill, 44px]
        │     │     LeftIcon: "Calculator" | Text: "Déclaration TVA (Formulaire DGI)" | ShortcutBadge: "⌘ + T"
        │     │
        │     ├── GroupLabel: "ENTITÉS RÉCENTES" (11px, Fill: #64748B)
        │     ├── Item: "Ste Atlas Packaging SARL (ICE: 001593829000031)" [Fill, 44px]
        │     └── Item: "Camion Volvo FH16 - Matr 48-A-29381 (Route Marrakech)" [Fill, 44px]
        │
        └── Frame: "Command_Footer_Hints" [Fill, 38px]
              Auto Layout: Horizontal, Align: Center, SpaceBetween, Padding: [0, 16, 0, 16]
              Styles: Fill: rgba(11, 15, 25, 0.8), BorderTop: 1px rgba(255, 255, 255, 0.06)
              ├── Text: "↑↓ pour naviguer • ↵ pour valider • ESC pour quitter" (11.5px, Fill: #64748B)
              └── Text: "Mlahfna AI Copilot Actif 🟢" (11px, Fill: #10B981)
```

---

### 5.5 Component: Glassmorphic Form Controls & Inputs

**Figma Component Set:** `🧩 Forms / InputField`  
**States:** `Default` | `Hover` | `Focus-Visible` | `Error (Zod Validation)` | `Disabled`

```
+-------------------------------------------------------------------------------+
| Label: "Numéro ICE Entreprise / رقم التعريف الموحد"   *Requis                |
+-------------------------------------------------------------------------------+
| [Building2 Icon] | 001928374000082                     | [Verified Checkmark] |
+-------------------------------------------------------------------------------+
| (Default) Border: 1px solid rgba(255,255,255,0.12)  Background: rgba(11,15,25,0.6)
| (Focus)   Border: 1px solid #6366F1, Ring: 3px rgba(99,102,241,0.25)
| (Error)   Border: 1px solid #EF4444, Helper: "L'ICE doit comporter exactement 15 chiffres"
+-------------------------------------------------------------------------------+
```

---

## 6. Accessibility (a11y) & Usability Engineering

Mlahfna OS strictly adheres to **WCAG 2.1 AA** standards across all interactions:

### 6.1 Contrast Verification Matrix
- Body Text (`#F3F4F6` on `#0B0F19`): **14.2:1** (Far exceeds 4.5:1 requirement).
- Muted Data Labels (`#94A3B8` on `#111827`): **6.8:1** (Exceeds 4.5:1).
- Accent Status Badges:
  * Emerald (`#10B981` on `rgba(16,185,129,0.12)`): **5.1:1** contrast with dark background.
  * Solar Amber (`#F59E0B` on `rgba(245,158,11,0.12)`): **6.2:1** contrast.
  * Crimson (`#EF4444` on `rgba(239,68,68,0.12)`): **5.4:1** contrast.

### 6.2 Keyboard Traps & Navigation Flows
1. **Focus Rings**: Never suppress outline without a custom focus indicator. Always enforce:
   `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/80 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950`.
2. **Table Arrow Navigation**: Keyboard users can traverse cells using `ArrowUp`, `ArrowDown`, `ArrowLeft`, and `ArrowRight` with `aria-selected` announcements.
3. **Modal Focus Trap**: Opening the Command Palette (`Ctrl+K`) or an Intercepting Modal restricts Tab cycling strictly within the dialog using Radix UI `FocusScope.trapFocus`.

### 6.3 Screen Reader (SR) & Live Updates
- All real-time telemetry (IoT positions, POS sync notifications, stock level alerts) route through an invisible `<div aria-live="polite" aria-atomic="true" className="sr-only" />` region.
- Moroccan Dirham currencies are equipped with descriptive `aria-label` tags:
  ```html
  <span aria-label="54 000 Dirhams Marocains">54 000,00 MAD</span>
  ```

---

## 7. Motion Design & Micro-Interactions

Every animation in Mlahfna OS is subtle, purposeful, and hardware-accelerated via `framer-motion` and Tailwind transitions:

### 7.1 Motion Parameters
- **Hover Lift (Cards & Bento Cells)**:
  `transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 200ms ease`
  Hover effect: `translateY(-2px)`, shadow increases by 40%, border highlight shifts from `0.08` to `0.18` alpha.
- **Button Press (Tactile Feedback)**:
  `active:scale-[0.98]`
- **Modal Entrance**:
  `initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.18, ease: "easeOut" }}`
- **Drawer / Flyout Sidebar Expansion**:
  Spring physics: `damping: 28, stiffness: 350`.

### 7.2 Accessibility: Reduced Motion Override
Every Framer Motion component and CSS transition respects system preferences:
```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 8. Developer Hand-off & Tailwind CSS v4 Tokens

### 8.1 Tailwind v4 `@theme` Block (`src/app/globals.css`)
Developers can copy the following tokens directly into their styles:

```css
@import "tailwindcss";

@theme {
  /* Surface Floor & Canvas */
  --color-canvas-void: #04060A;
  --color-canvas-base: #0B0F19;
  --color-surface-elevated: rgba(17, 24, 39, 0.70);
  --color-surface-overlay: rgba(23, 32, 54, 0.85);
  --color-surface-interactive: rgba(255, 255, 255, 0.04);

```javascript
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          canvas: '#021024',     // Main Background
          surface: '#052659',    // Cards, Panels, Sidebar
          primary: '#5483B3',    // Primary Buttons, Active States
          muted: '#7DA0CA',      // Secondary Borders, Icons
          ice: '#C1E8FF',        // High-contrast Text, Headers
        },
        semantic: {
          success: '#10B981',    // Strictly for Profit/ROI/Completed
          warning: '#F59E0B',    // Strictly for Pending/Warnings
          danger: '#EF4444',     // Strictly for Defects/RTO/Loss
        }
      }
    }
  }
}
```

```css
/* Tailwind CSS v4 Theme Block in globals.css */
@theme {
  --color-brand-canvas: #021024;     /* Main Background */
  --color-brand-surface: #052659;    /* Cards, Panels, Sidebar */
  --color-brand-primary: #5483B3;    /* Primary Buttons, Active States */
  --color-brand-muted: #7DA0CA;      /* Secondary Borders, Icons */
  --color-brand-ice: #C1E8FF;        /* High-contrast Text, Headers */

  --color-semantic-success: #10B981; /* Strictly for Profit/ROI/Completed */
  --color-semantic-warning: #F59E0B; /* Strictly for Pending/Warnings */
  --color-semantic-danger: #EF4444;  /* Strictly for Defects/RTO/Loss */

  /* Specular Borders */
  --color-glass-border: rgba(84, 131, 179, 0.25);
  --color-glass-border-hover: rgba(125, 160, 202, 0.45);
  --color-glass-border-active: rgba(84, 131, 179, 0.70);

  /* Font Families */
  --font-arabic: 'Cairo', system-ui, sans-serif;
  --font-latin: 'Geist Sans', 'Inter', system-ui, sans-serif;
  --font-mono-tabular: 'JetBrains Mono', monospace;
}

/* Glassmorphic Structural Utilities */
@layer utilities {
  .glass-panel {
    background: var(--color-surface-elevated);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid var(--color-glass-border);
  }

  .glass-popover {
    background: var(--color-surface-overlay);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid var(--color-glass-border-hover);
  }

  .glass-interactive {
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .glass-interactive:hover {
    background: rgba(255, 255, 255, 0.06);
    border-color: var(--color-glass-border-hover);
    transform: translateY(-1px);
  }

  .tabular-financial {
    font-variant-numeric: tabular-nums;
    font-feature-settings: 'tnum' 1, 'ss01' 1;
  }
}
```

---
*Authored by:* **Principal UI/UX Architect & Frontend Engineering Council**  
*Mlahfna OS Core Architecture Repository*
