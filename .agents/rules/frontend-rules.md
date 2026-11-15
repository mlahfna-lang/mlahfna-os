# Frontend Engineering (Next.js, React, Tailwind, RTL, A11y) — Domain Rules

**Standard**: Next.js App Router, React 19 RSC, Tailwind CSS v4, WAI-ARIA 1.2, Arabic/French Bidirectional RTL-first Architecture

## Mandatory Domain Directives
- **React Server Components Architecture** (`fe-rsc-architecture`): Designing default Server Component trees and minimizing client bundles.
- **Client Leaf Component Isolation** (`fe-client-leaf-isolation`): Pushing 'use client' boundaries down to interactive leaf nodes.
- **Nested App Router Layouts & Templates** (`fe-app-router-layouts`): Building persistent shells, route groups, and parallel layout slots.
- **RTL & Bidirectional UI (Arabic/French)** (`fe-rtl-bidirectional-ui`): Supporting dir='rtl' and dir='ltr' seamlessly using logical CSS properties (ms-*, me-*, ps-*, pe-*, start-*, end-*).
- **shadcn/ui Component System & Tokens** (`fe-shadcn-theming`): Building accessible, composable UI primitives with semantic design tokens.
- **Tailwind CSS v4 Theme & Utility System** (`fe-tailwind-v4-tokens`): Structuring @theme inline CSS variables, dark mode tokens, and responsive grids.
- **TanStack Table Enterprise Data Grids** (`fe-tanstack-table-grid`): Implementing server-sorted, filtered, cursor-paginated data tables.
- **Progressive Server Action Forms** (`fe-server-action-forms`): Binding forms to Server Actions with useActionState, useTransition, and Zod.
- **Optimistic UI Updates with useOptimistic** (`fe-optimistic-mutations`): Providing instant visual feedback during asynchronous Server Actions.
- **Streaming SSR & Suspense Boundaries** (`fe-streaming-suspense`): Granular loading skeletons and Suspense boundaries for slow queries.
- **Next.js Route Error Boundaries** (`fe-error-boundaries`): Handling unexpected rendering exceptions via error.tsx and global-error.tsx.
- **WCAG 2.1 AA Accessibility & Keyboard Nav** (`fe-wcag-accessibility`): Ensuring full keyboard navigation, focus traps, ARIA roles, and contrast ratios.
- **Arabic & Latin Multi-Script Typography** (`fe-arabic-typography`): Configuring high-legibility font stacks for Arabic, French, and tabular numbers.
- **Executive KPI Cards & Sparklines** (`fe-kpi-dashboard-cards`): Rendering real-time financial and operational metrics with clear trend indicators.
- **Collapsible RTL/LTR Sidebar Navigation** (`fe-responsive-sidebar-nav`): Building mobile drawer + desktop collapsible navigation with active route state.
- **Global Command Palette (Ctrl+K)** (`fe-command-palette`): Implementing keyboard-driven quick navigation and ERP entity search.
- **URL SearchParams State Synchronization** (`fe-url-search-state`): Storing table filters, sort order, and cursors in URL query parameters.
- **Intercepting & Parallel Route Modals** (`fe-modal-parallel-routes`): Creating shareable URL-backed modals for quick entity inspection and creation.
- **Accessible Micro-Interactions** (`fe-framer-motion-micro`): Adding subtle layout transitions while respecting prefers-reduced-motion.
- **Moroccan Dirham (MAD) & Number Formatting** (`fe-currency-mad-formatting`): Formatting currency (DH / MAD), percentages, and dates consistently across locales.
- **Layout-Stable Skeleton Placeholders** (`fe-skeleton-loading-states`): Preventing Cumulative Layout Shift (CLS) during data streaming.
- **Accessible Toast & Alert Feedback** (`fe-toast-notification-system`): Announcing mutation results and errors via aria-live regions.
- **Validated Multi-Step Form Wizards** (`fe-multi-step-wizards`): Splitting complex ERP workflows (onboarding, invoicing) into validated steps.
- **Secure File Upload Dropzone** (`fe-file-upload-dropzone`): Validating MIME types, file sizes, and previews before upload.
- **Print-Optimized Invoice & Receipt Views** (`fe-print-stylesheet-layout`): Styling @media print layouts for A4 invoices and 80mm thermal receipts.
- **Enterprise Dark & Light Theme Engine** (`fe-dark-light-mode`): Persisting theme preference without hydration flash.
- **Dynamic Hierarchical Breadcrumbs** (`fe-breadcrumb-hierarchy`): Generating contextual breadcrumb trails across deep ERP modules.
- **Windowed Virtualization for Large Lists** (`fe-virtualized-lists`): Rendering thousands of rows smoothly with DOM virtualization.
- **Zero-Any Component Prop Contracts** (`fe-strict-prop-typing`): Enforcing discriminated unions and strict TypeScript props on all components.
- **Next/Image & Next/Font Optimization** (`fe-image-font-optimization`): Eliminating layout shifts and optimizing asset delivery.
