import { z } from "zod";
import type { HoldingBrandName } from "@/features/carriers/types";

export type BrandShortCode = "MLH" | "MQM" | "DOU" | "SBR" | "LRM" | "ARZ" | "CRD";

export const BRAND_CODE_TO_NAME: Record<BrandShortCode, HoldingBrandName> = {
  MLH: "MLAHFNA",
  MQM: "MUQAM",
  DOU: "DÔU",
  SBR: "SABR",
  LRM: "LE REEM",
  ARZ: "ARZI",
  CRD: "CERVID",
};

export const BRAND_NAME_TO_CODE: Record<HoldingBrandName, BrandShortCode> = {
  MLAHFNA: "MLH",
  MUQAM: "MQM",
  "DÔU": "DOU",
  SABR: "SBR",
  "LE REEM": "LRM",
  ARZI: "ARZ",
  CERVID: "CRD",
};

// ============================================================================
// 1. POSTGRESQL RELATIONAL DDL BLUEPRINT (CONSTRAINTS, CHECKS & INDEXES)
// ============================================================================
export const MASTER_WMS_POSTGRES_DDL = `-- MLAHFNA HOLDING OS — UNIFIED INVENTORY, CATALOG, SMART CARTONS, SCAN-TO-PACK & HOURLY PDF SCHEMA

CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(8) NOT NULL UNIQUE, -- MLH, MQM, DOU, LRM, SBR, ARZ, CRD
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(64) NOT NULL UNIQUE,
  logo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  hourly_pdf_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  latest_pdf_key_or_url TEXT,
  latest_pdf_version VARCHAR(64),
  latest_pdf_generated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sub_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
  code VARCHAR(16) NOT NULL,
  name VARCHAR(120) NOT NULL,
  parent_id UUID REFERENCES sub_categories(id) ON DELETE SET NULL,
  UNIQUE (brand_id, code)
);

CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(24) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL,
  badge_color VARCHAR(16) NOT NULL DEFAULT '#FFA586'
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
  sub_category_id UUID NOT NULL REFERENCES sub_categories(id) ON DELETE RESTRICT,
  sku VARCHAR(64) NOT NULL UNIQUE, -- Auto-generated [BRAND]-[SUBCAT]-[TAG/MODEL]-[SEQ]
  name VARCHAR(200) NOT NULL,
  specs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  barcode_value VARCHAR(64) NOT NULL UNIQUE, -- Code 128
  qr_payload TEXT NOT NULL,
  base_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (base_cost >= 0),
  landed_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (landed_cost >= 0),
  sale_price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (sale_price >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE product_tags (
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, tag_id)
);

CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  original_url TEXT NOT NULL,
  optimized_webp_url TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stock_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  warehouse_id VARCHAR(32) NOT NULL DEFAULT 'WH-CASA-01',
  in_transit_qty INT NOT NULL DEFAULT 0 CHECK (in_transit_qty >= 0),
  available_qty INT NOT NULL DEFAULT 0 CHECK (available_qty >= 0),
  reserved_qty INT NOT NULL DEFAULT 0 CHECK (reserved_qty >= 0),
  quarantine_damaged_qty INT NOT NULL DEFAULT 0 CHECK (quarantine_damaged_qty >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, warehouse_id),
  CONSTRAINT chk_available_gte_reserved CHECK (available_qty >= reserved_qty)
);

CREATE TABLE stock_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  qty INT NOT NULL CHECK (qty > 0),
  source_type VARCHAR(24) NOT NULL CHECK (source_type IN ('ORDER', 'BOT_SESSION', 'CS_HOLD', 'PRE_ALLOCATION')),
  source_ref VARCHAR(64) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(16) NOT NULL CHECK (status IN ('ACTIVE', 'CONSUMED', 'RELEASED', 'EXPIRED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE containers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code VARCHAR(64) NOT NULL UNIQUE,
  transport_mode VARCHAR(24) NOT NULL CHECK (transport_mode IN ('SEA_CONTAINER', 'AIR_FREIGHT', 'DOMESTIC')),
  carrier_or_vessel_ref VARCHAR(120),
  status VARCHAR(24) NOT NULL CHECK (status IN ('PLANNING', 'IN_TRANSIT', 'CUSTOMS_CLEARANCE', 'PARTIALLY_RECEIVED', 'COMPLETED')),
  freight_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (freight_cost >= 0),
  customs_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (customs_cost >= 0),
  handling_other_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (handling_other_cost >= 0),
  cost_allocation_method VARCHAR(16) NOT NULL CHECK (cost_allocation_method IN ('BY_QTY', 'BY_VALUE', 'BY_WEIGHT')),
  eta_at TIMESTAMPTZ,
  arrived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE cartons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  container_id UUID NOT NULL REFERENCES containers(id) ON DELETE CASCADE,
  carton_code VARCHAR(32) NOT NULL UNIQUE, -- CTN-00001
  carton_type VARCHAR(12) NOT NULL CHECK (carton_type IN ('MONO', 'MIXED')),
  barcode_value VARCHAR(64) NOT NULL UNIQUE,
  qr_payload JSONB NOT NULL,
  label_printed_at TIMESTAMPTZ,
  status VARCHAR(16) NOT NULL CHECK (status IN ('PLANNED', 'IN_TRANSIT', 'RECEIVED', 'DISCREPANCY')),
  received_at TIMESTAMPTZ,
  received_by VARCHAR(64)
);

CREATE TABLE carton_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  carton_id UUID NOT NULL REFERENCES cartons(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  expected_qty INT NOT NULL CHECK (expected_qty > 0),
  received_qty INT NOT NULL DEFAULT 0 CHECK (received_qty >= 0),
  damaged_qty INT NOT NULL DEFAULT 0 CHECK (damaged_qty >= 0),
  allocated_order_id UUID,
  suggested_fifo_rack VARCHAR(32) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE fifo_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  batch_code VARCHAR(64) NOT NULL UNIQUE,
  container_id UUID REFERENCES containers(id) ON DELETE SET NULL,
  carton_id UUID REFERENCES cartons(id) ON DELETE SET NULL,
  fifo_rack_code VARCHAR(32) NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  initial_qty INT NOT NULL CHECK (initial_qty > 0),
  remaining_qty INT NOT NULL CHECK (remaining_qty >= 0),
  unit_landed_cost NUMERIC(12,2) NOT NULL CHECK (unit_landed_cost >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fifo_batches_oldest ON fifo_batches (product_id, received_at ASC) WHERE remaining_qty > 0;

CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  batch_id UUID REFERENCES fifo_batches(id) ON DELETE SET NULL,
  movement_type VARCHAR(24) NOT NULL CHECK (movement_type IN (
    'IN_TRANSIT_PLAN', 'CARTON_RECEIVE', 'ORDER_PACK_DEDUCT',
    'RETOUR_RESTOCK', 'RETOUR_DAMAGE', 'STOCKTAKE_ADJUST', 'RESERVE', 'RELEASE'
  )),
  qty_delta INT NOT NULL,
  in_transit_delta INT NOT NULL DEFAULT 0,
  available_delta INT NOT NULL DEFAULT 0,
  reserved_delta INT NOT NULL DEFAULT 0,
  quarantine_delta INT NOT NULL DEFAULT 0,
  unit_cost_snapshot NUMERIC(12,2) NOT NULL,
  reference_code VARCHAR(64) NOT NULL,
  actor_id VARCHAR(64) NOT NULL,
  idempotency_key VARCHAR(128) NOT NULL UNIQUE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE scan_verification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id VARCHAR(64) NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  scanned_code_raw VARCHAR(128) NOT NULL,
  resolved_sku VARCHAR(64),
  scan_result VARCHAR(16) NOT NULL CHECK (scan_result IN ('MATCH', 'MISMATCH', 'OVER_SCAN', 'NOT_FOUND')),
  scanned_by VARCHAR(64) NOT NULL,
  idempotency_key VARCHAR(128) NOT NULL UNIQUE,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE retours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id VARCHAR(64),
  tracking_or_waybill_ref VARCHAR(64) NOT NULL,
  courier_name VARCHAR(32) NOT NULL,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  sku_snapshot VARCHAR(64) NOT NULL,
  scanned_code_raw VARCHAR(128) NOT NULL,
  qty INT NOT NULL CHECK (qty > 0),
  disposition VARCHAR(24) NOT NULL CHECK (disposition IN ('RESTOCK_AVAILABLE', 'QUARANTINE_DAMAGED')),
  notes TEXT,
  processed_by VARCHAR(64) NOT NULL,
  idempotency_key VARCHAR(128) NOT NULL UNIQUE,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE brand_catalog_pdfs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id VARCHAR(16) NOT NULL,
  storage_key TEXT NOT NULL,
  public_url TEXT NOT NULL,
  version_tag VARCHAR(64) NOT NULL,
  item_count INT NOT NULL CHECK (item_count >= 0),
  status VARCHAR(24) NOT NULL CHECK (status IN ('ACTIVE', 'SUPERSEDED_DELETED', 'FAILED')),
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);
`;

// ============================================================================
// 2. TYPED DOMAIN INTERFACES & ZOD SCHEMAS
// ============================================================================

export interface BrandCatalogMetadata {
  id: string;
  code: BrandShortCode;
  name: HoldingBrandName;
  slug: string;
  isActive: boolean;
  hourlyPdfEnabled: boolean;
  latestPdfKeyOrUrl: string | null;
  latestPdfVersion: string | null;
  latestPdfGeneratedAt: string | null;
}

export interface BrandCatalogPdfRecord {
  id: string;
  brandCode: BrandShortCode;
  brandName: HoldingBrandName;
  storageKey: string;
  publicUrl: string;
  versionTag: string;
  itemCount: number;
  includedSkus: string[];
  status: "ACTIVE" | "SUPERSEDED_DELETED" | "FAILED";
  generatedAt: string;
  deletedAt?: string;
}

export interface FifoBatchRecord {
  id: string;
  productId: string;
  sku: string;
  batchCode: string;
  containerRef: string | null;
  cartonCode: string | null;
  fifoRackCode: string;
  receivedAt: string;
  initialQty: number;
  remainingQty: number;
  unitLandedCostMad: number;
}

export interface SmartCartonItemSpec {
  productId: string;
  sku: string;
  productName: string;
  brand: HoldingBrandName;
  dimensions: string;
  expectedQty: number;
  receivedQty: number;
  damagedQty: number;
  baseUnitCostMad: number;
  unitWeightKg: number;
  suggestedFifoRack: string;
  allocatedOrderNumber?: string;
  thumbnailBg: string;
  thumbnailAccent: string;
}

export interface SmartCartonRecord {
  id: string;
  containerRef: string;
  transportMode: "SEA_CONTAINER" | "AIR_FREIGHT" | "DOMESTIC";
  cartonCode: string; // e.g., CTN-00001
  cartonType: "MONO" | "MIXED";
  barcodeValue: string;
  qrPayload: string;
  status: "PLANNED" | "IN_TRANSIT" | "RECEIVED" | "DISCREPANCY";
  freightCostShareMad: number;
  customsCostShareMad: number;
  handlingCostShareMad: number;
  costAllocationMethod: "BY_QTY" | "BY_VALUE" | "BY_WEIGHT";
  items: SmartCartonItemSpec[];
  labelPrintedAt?: string;
  receivedAt?: string;
  receivedBy?: string;
}

export interface ScanToPackOrderItem {
  productId: string;
  sku: string;
  productName: string;
  brand: HoldingBrandName;
  dimensions: string;
  barcodeValue: string;
  orderedQty: number;
  scannedQty: number;
  isVerified: boolean;
  thumbnailBg: string;
  thumbnailAccent: string;
}

export interface ScanToPackOrderSession {
  orderNumber: string; // e.g., MLH-2026-4101
  brand: HoldingBrandName;
  customerName: string;
  city: string;
  courierName: string;
  waybillRef: string | null;
  fulfillmentStatus:
    | "PENDING"
    | "PACKING"
    | "PACKED_VERIFIED"
    | "DISPATCHED"
    | "RETOUR_RECEIVED"
    | "CANCELLED";
  items: ScanToPackOrderItem[];
  packedBy?: string;
  packedAt?: string;
}

export interface ScanVerificationOutcome {
  result: "MATCH" | "MISMATCH" | "OVER_SCAN" | "NOT_FOUND";
  tone: "#10B981" | "#EF4444";
  messageAr: string;
  scannedSku: string | null;
  expectedItem?: ScanToPackOrderItem;
  scannedProductPreview?: {
    sku: string;
    productName: string;
    brand: HoldingBrandName;
    dimensions: string;
    thumbnailBg: string;
    thumbnailAccent: string;
  };
  updatedSession: ScanToPackOrderSession;
  canGenerateWaybill: boolean;
}

export interface StockBalanceRecord {
  productId: string;
  sku: string;
  productName: string;
  brand: HoldingBrandName;
  brandCode: BrandShortCode;
  subCategoryCode: string;
  tagCode: string;
  dimensions: string;
  barcodeValue: string;
  qrPayload: string;
  warehouseId: string;
  inTransitQty: number;
  availableQty: number;
  reservedQty: number;
  quarantineDamagedQty: number;
  baseCostMad: number;
  landedCostMad: number;
  salePriceMad: number;
  wholesalePriceMad: number;
  primaryWebpUrl: string;
  thumbnailBg: string;
  thumbnailAccent: string;
  isActive: boolean;
}

export interface StockReservationRecord {
  id: string;
  productId: string;
  sku: string;
  qty: number;
  sourceType: "ORDER" | "BOT_SESSION" | "CS_HOLD" | "PRE_ALLOCATION";
  sourceRef: string;
  expiresAt: string;
  status: "ACTIVE" | "CONSUMED" | "RELEASED" | "EXPIRED";
  createdAt: string;
}

export const AutoSkuInputSchema = z.object({
  brandCode: z.enum(["MLH", "MQM", "DOU", "SBR", "LRM", "ARZ", "CRD"]),
  subCategoryCode: z.string().trim().min(2).max(12),
  tagOrModelCode: z.string().trim().min(2).max(12),
  productName: z.string().trim().min(2).max(160),
  dimensions: z.string().trim().min(2).max(64),
  baseCostMad: z.number().nonnegative(),
  landedCostMad: z.number().nonnegative(),
  salePriceMad: z.number().positive(),
});

// ============================================================================
// 3. CORE WORKFLOW 1: AUTO-SKU + CODE 128 BARCODE + QR + LABEL STUDIO
// ============================================================================

export function computeSellableQty(balance: Pick<StockBalanceRecord, "availableQty" | "reservedQty">): number {
  return Math.max(0, balance.availableQty - balance.reservedQty);
}

export function generateAutoSkuAndBarcodeQr(
  input: z.infer<typeof AutoSkuInputSchema>,
  existingSkus: string[]
): {
  sku: string;
  barcodeValue: string;
  qrPayload: string;
  productId: string;
  thermalLabelSpec: {
    format: "50x30mm_THERMAL" | "A4_GRID_24";
    brandCode: BrandShortCode;
    sku: string;
    barcodeStandard: "CODE_128";
    barcodeValue: string;
    qrPayload: string;
    title: string;
    dimensions: string;
    priceMad: number;
  };
} {
  const parsed = AutoSkuInputSchema.parse(input);
  const subCat = parsed.subCategoryCode.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  const tag = parsed.tagOrModelCode.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  const prefix = `${parsed.brandCode}-${subCat}-${tag}`;
  const existingSet = new Set(existingSkus.map((s) => s.toUpperCase()));

  let seq = existingSkus.filter((s) => s.toUpperCase().startsWith(prefix)).length + 1;
  let candidateSku = `${prefix}-${String(seq).padStart(3, "0")}`;
  while (existingSet.has(candidateSku)) {
    seq += 1;
    candidateSku = `${prefix}-${String(seq).padStart(3, "0")}`;
  }

  const productId = `prd-${parsed.brandCode.toLowerCase()}-${String(seq).padStart(4, "0")}`;
  const barcodeValue = `C128-${candidateSku.replace(/-/g, "")}`;
  const qrPayload = JSON.stringify({
    v: 1,
    sku: candidateSku,
    brand: parsed.brandCode,
    pid: productId,
    dims: parsed.dimensions,
  });

  return {
    sku: candidateSku,
    barcodeValue,
    qrPayload,
    productId,
    thermalLabelSpec: {
      format: "50x30mm_THERMAL",
      brandCode: parsed.brandCode,
      sku: candidateSku,
      barcodeStandard: "CODE_128",
      barcodeValue,
      qrPayload,
      title: parsed.productName,
      dimensions: parsed.dimensions,
      priceMad: parsed.salePriceMad,
    },
  };
}

// ============================================================================
// 4. CORE WORKFLOW 2: PRE-SHIP SMART CARTONS (MONO / MIXED), LANDED COST & FIFO
// ============================================================================

export function calculateAllocatedUnitLandedCosts(
  items: Array<{
    sku: string;
    receivedGoodQty: number;
    baseUnitCostMad: number;
    unitWeightKg: number;
  }>,
  extraCosts: {
    freightCostMad: number;
    customsCostMad: number;
    handlingCostMad: number;
  },
  method: "BY_QTY" | "BY_VALUE" | "BY_WEIGHT"
): Record<string, number> {
  const totalExtra =
    extraCosts.freightCostMad + extraCosts.customsCostMad + extraCosts.handlingCostMad;
  const totalQty = items.reduce((s, i) => s + Math.max(0, i.receivedGoodQty), 0);
  const totalValue = items.reduce(
    (s, i) => s + Math.max(0, i.receivedGoodQty) * i.baseUnitCostMad,
    0
  );
  const totalWeight = items.reduce(
    (s, i) => s + Math.max(0, i.receivedGoodQty) * i.unitWeightKg,
    0
  );

  const result: Record<string, number> = {};
  for (const item of items) {
    const qty = Math.max(1, item.receivedGoodQty);
    let shareRatio = 0;
    if (method === "BY_VALUE" && totalValue > 0) {
      shareRatio = (qty * item.baseUnitCostMad) / totalValue;
    } else if (method === "BY_WEIGHT" && totalWeight > 0) {
      shareRatio = (qty * item.unitWeightKg) / totalWeight;
    } else if (totalQty > 0) {
      shareRatio = qty / totalQty;
    }
    const extraPerUnit = (totalExtra * shareRatio) / qty;
    result[item.sku] = Math.round((item.baseUnitCostMad + extraPerUnit) * 100) / 100;
  }
  return result;
}

export function receiveSmartCartonScan(params: {
  carton: SmartCartonRecord;
  scannedCountsBySku?: Record<string, { receivedGoodQty: number; damagedQty: number }>;
  balances: StockBalanceRecord[];
  fifoBatches: FifoBatchRecord[];
  processedIdempotencyKeys: Set<string>;
  idempotencyKey: string;
  actorId: string;
  now?: Date;
}): {
  status: "SUCCESS" | "DISCREPANCY_LOGGED" | "DUPLICATE_SCAN_BLOCKED";
  messageAr: string;
  updatedCarton: SmartCartonRecord;
  updatedBalances: StockBalanceRecord[];
  newFifoBatches: FifoBatchRecord[];
} {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();

  // Edge Case #3: Prevent double scan via status check + idempotency_key
  if (
    params.processedIdempotencyKeys.has(params.idempotencyKey) ||
    params.carton.status === "RECEIVED" ||
    params.carton.status === "DISCREPANCY"
  ) {
    return {
      status: "DUPLICATE_SCAN_BLOCKED",
      messageAr: `قفل منع الازدواجية: الكرتونة ${params.carton.cartonCode} تم استلامها مسبقاً ولا يمكن إضافتها للمخزون مرتين.`,
      updatedCarton: params.carton,
      updatedBalances: params.balances,
      newFifoBatches: [],
    };
  }

  params.processedIdempotencyKeys.add(params.idempotencyKey);

  let hasDiscrepancy = false;
  const resolvedItems: SmartCartonItemSpec[] = params.carton.items.map((item) => {
    const override = params.scannedCountsBySku?.[item.sku];
    const receivedGoodQty = override ? override.receivedGoodQty : item.expectedQty;
    const damagedQty = override ? override.damagedQty : 0;
    if (receivedGoodQty + damagedQty !== item.expectedQty || damagedQty > 0) {
      hasDiscrepancy = true;
    }
    return {
      ...item,
      receivedQty: receivedGoodQty,
      damagedQty,
    };
  });

  // Edge Case #4: Snapshot unit_landed_cost per FIFO batch on receipt
  const landedCostsBySku = calculateAllocatedUnitLandedCosts(
    resolvedItems.map((i) => ({
      sku: i.sku,
      receivedGoodQty: i.receivedQty,
      baseUnitCostMad: i.baseUnitCostMad,
      unitWeightKg: i.unitWeightKg,
    })),
    {
      freightCostMad: params.carton.freightCostShareMad,
      customsCostMad: params.carton.customsCostShareMad,
      handlingCostMad: params.carton.handlingCostShareMad,
    },
    params.carton.costAllocationMethod
  );

  const newFifoBatches: FifoBatchRecord[] = [];
  const updatedBalances = params.balances.map((bal) => {
    const matchingItem = resolvedItems.find((i) => i.sku === bal.sku);
    if (!matchingItem) return bal;

    const unitLanded = landedCostsBySku[bal.sku] ?? bal.landedCostMad;
    if (matchingItem.receivedQty > 0) {
      newFifoBatches.push({
        id: `fifo-${params.carton.cartonCode}-${bal.sku}-${now.getTime()}`,
        productId: bal.productId,
        sku: bal.sku,
        batchCode: `FIFO-${params.carton.cartonCode}-${bal.sku}`,
        containerRef: params.carton.containerRef,
        cartonCode: params.carton.cartonCode,
        fifoRackCode: matchingItem.suggestedFifoRack,
        receivedAt: nowIso,
        initialQty: matchingItem.receivedQty,
        remainingQty: matchingItem.receivedQty,
        unitLandedCostMad: unitLanded,
      });
    }

    return {
      ...bal,
      inTransitQty: Math.max(0, bal.inTransitQty - matchingItem.expectedQty),
      availableQty: bal.availableQty + matchingItem.receivedQty,
      quarantineDamagedQty: bal.quarantineDamagedQty + matchingItem.damagedQty,
      landedCostMad: unitLanded,
    };
  });

  const updatedCarton: SmartCartonRecord = {
    ...params.carton,
    status: hasDiscrepancy ? "DISCREPANCY" : "RECEIVED",
    items: resolvedItems,
    receivedAt: nowIso,
    receivedBy: params.actorId,
  };

  return {
    status: hasDiscrepancy ? "DISCREPANCY_LOGGED" : "SUCCESS",
    messageAr: hasDiscrepancy
      ? `⚠️ تم استلام الكرتونة ${params.carton.cartonCode} مع تسجيل فرق/تالف في الحجر (DISCREPANCY) دون تضخيم المخزون المتاح.`
      : `✅ تم استلام الكرتونة ${params.carton.cartonCode} (${params.carton.cartonType}) وتحويل المخزون إلى الرفوف بنظام FIFO.`,
    updatedCarton,
    updatedBalances,
    newFifoBatches,
  };
}

// ============================================================================
// 5. CORE WORKFLOW 3: SOFT RESERVATIONS (LAST-UNIT RACE GUARD) & BOT/CS HANDOFF
// ============================================================================

export function createSoftStockReservation(params: {
  balances: StockBalanceRecord[];
  reservations: StockReservationRecord[];
  sku: string;
  qty: number;
  sourceType: StockReservationRecord["sourceType"];
  sourceRef: string;
  ttlMinutes?: number;
  now?: Date;
}): {
  success: boolean;
  errorAr?: string;
  reservation?: StockReservationRecord;
  updatedBalances: StockBalanceRecord[];
  updatedReservations: StockReservationRecord[];
} {
  const now = params.now ?? new Date();
  const ttlMs = (params.ttlMinutes ?? 15) * 60 * 1000;
  const target = params.balances.find((b) => b.sku === params.sku);

  if (!target) {
    return {
      success: false,
      errorAr: `المنتج (${params.sku}) غير موجود في قاعدة المخزون.`,
      updatedBalances: params.balances,
      updatedReservations: params.reservations,
    };
  }

  // Edge Case #1 & #2: Only sellable_qty = available_qty - reserved_qty can be reserved (never in_transit_qty!)
  const sellableQty = computeSellableQty(target);
  if (params.qty <= 0 || sellableQty < params.qty) {
    return {
      success: false,
      errorAr: `منع البيع الزائد (Last-Unit Guard): الكمية المطلوبة (${params.qty}) تتجاوز الرصيد المتاح للبيع (${sellableQty} قطعة؛ الرصيد بالطريق ${target.inTransitQty} لا يُحتسب متاحاً).`,
      updatedBalances: params.balances,
      updatedReservations: params.reservations,
    };
  }

  const reservation: StockReservationRecord = {
    id: `rsv-${params.sku}-${now.getTime()}`,
    productId: target.productId,
    sku: target.sku,
    qty: params.qty,
    sourceType: params.sourceType,
    sourceRef: params.sourceRef,
    expiresAt: new Date(now.getTime() + ttlMs).toISOString(),
    status: "ACTIVE",
    createdAt: now.toISOString(),
  };

  const updatedBalances = params.balances.map((b) =>
    b.sku === params.sku ? { ...b, reservedQty: b.reservedQty + params.qty } : b
  );

  return {
    success: true,
    reservation,
    updatedBalances,
    updatedReservations: [reservation, ...params.reservations],
  };
}

export function expireStaleReservations(params: {
  balances: StockBalanceRecord[];
  reservations: StockReservationRecord[];
  now?: Date;
}): {
  expiredCount: number;
  updatedBalances: StockBalanceRecord[];
  updatedReservations: StockReservationRecord[];
} {
  const nowMs = (params.now ?? new Date()).getTime();
  const releasedBySku: Record<string, number> = {};
  let expiredCount = 0;

  const updatedReservations = params.reservations.map((r) => {
    if (r.status === "ACTIVE" && new Date(r.expiresAt).getTime() <= nowMs) {
      expiredCount += 1;
      releasedBySku[r.sku] = (releasedBySku[r.sku] ?? 0) + r.qty;
      return { ...r, status: "EXPIRED" as const };
    }
    return r;
  });

  const updatedBalances = params.balances.map((b) => {
    const release = releasedBySku[b.sku] ?? 0;
    if (release === 0) return b;
    return {
      ...b,
      reservedQty: Math.max(0, b.reservedQty - release),
    };
  });

  return { expiredCount, updatedBalances, updatedReservations };
}

export function buildBotToCsHandoffPayload(params: {
  conversationId: string;
  brandCode: BrandShortCode;
  customerPhone: string;
  requestedSkus: Array<{ sku: string; requestedQty: number }>;
  balances: StockBalanceRecord[];
  brands: BrandCatalogMetadata[];
}) {
  const brandMeta = params.brands.find((b) => b.code === params.brandCode);
  const itemsContext = params.requestedSkus.map((req) => {
    const bal = params.balances.find((b) => b.sku === req.sku);
    const sellableQty = bal ? computeSellableQty(bal) : 0;
    return {
      sku: req.sku,
      productName: bal?.productName ?? "غير معروف",
      dimensions: bal?.dimensions ?? "-",
      primaryWebpUrl: bal?.primaryWebpUrl ?? "",
      salePriceMad: bal?.salePriceMad ?? 0,
      requestedQty: req.requestedQty,
      sellableQty,
      inTransitQty: bal?.inTransitQty ?? 0,
      canFulfillImmediately: sellableQty >= req.requestedQty,
    };
  });

  return {
    conversationId: params.conversationId,
    brandCode: params.brandCode,
    brandName: BRAND_CODE_TO_NAME[params.brandCode],
    customerPhone: params.customerPhone,
    latestBrandPdfUrl: brandMeta?.latestPdfKeyOrUrl ?? null,
    latestBrandPdfVersion: brandMeta?.latestPdfVersion ?? null,
    itemsContext,
    allItemsInStock: itemsContext.every((i) => i.canFulfillImmediately),
    handoffTimestampIso: new Date().toISOString(),
  };
}

// ============================================================================
// 6. CORE WORKFLOW 4: STRICT SCAN-TO-PACK GATE, FIFO DEDUCTION & RETOUR LOOP
// ============================================================================

export function verifyOrderPackScan(params: {
  session: ScanToPackOrderSession;
  scannedCodeRaw: string;
  catalogBalances: StockBalanceRecord[];
}): ScanVerificationOutcome {
  const raw = params.scannedCodeRaw.trim().toUpperCase();
  const matchedCatalog = params.catalogBalances.find(
    (b) =>
      b.sku.toUpperCase() === raw ||
      b.barcodeValue.toUpperCase() === raw ||
      raw.includes(b.sku.toUpperCase())
  );

  const resolvedSku = matchedCatalog?.sku ?? null;
  const orderItem = params.session.items.find(
    (i) =>
      i.sku.toUpperCase() === raw ||
      i.barcodeValue.toUpperCase() === raw ||
      (resolvedSku && i.sku.toUpperCase() === resolvedSku.toUpperCase())
  );

  // Case A: Scanned code does not belong to this order (MISMATCH or NOT_FOUND)
  if (!orderItem) {
    const expectedFirstUnverified =
      params.session.items.find((i) => !i.isVerified) ?? params.session.items[0];
    if (matchedCatalog) {
      return {
        result: "MISMATCH",
        tone: "#EF4444",
        messageAr: `🚨 خطأ مطابقة (MISMATCH): الباركود الممسوح يعود للمنتج (${matchedCatalog.sku} — ${matchedCatalog.productName}) بينما الطلبية تتطلب (${expectedFirstUnverified?.sku ?? ""}).`,
        scannedSku: matchedCatalog.sku,
        expectedItem: expectedFirstUnverified,
        scannedProductPreview: {
          sku: matchedCatalog.sku,
          productName: matchedCatalog.productName,
          brand: matchedCatalog.brand,
          dimensions: matchedCatalog.dimensions,
          thumbnailBg: matchedCatalog.thumbnailBg,
          thumbnailAccent: matchedCatalog.thumbnailAccent,
        },
        updatedSession: params.session,
        canGenerateWaybill: params.session.items.every((i) => i.isVerified),
      };
    }

    return {
      result: "NOT_FOUND",
      tone: "#EF4444",
      messageAr: `🚨 باركود غير معروف (${raw}): لا يطابق أي SKU في الكتالوج أو الطلبية.`,
      scannedSku: null,
      expectedItem: expectedFirstUnverified,
      updatedSession: params.session,
      canGenerateWaybill: params.session.items.every((i) => i.isVerified),
    };
  }

  // Case B: Item already reached orderedQty -> OVER_SCAN alert
  if (orderItem.scannedQty >= orderItem.orderedQty) {
    return {
      result: "OVER_SCAN",
      tone: "#EF4444",
      messageAr: `⚠️ مسح زائد (OVER_SCAN): المنتج ${orderItem.sku} مكتمل مسبقاً (${orderItem.scannedQty}/${orderItem.orderedQty}).`,
      scannedSku: orderItem.sku,
      expectedItem: orderItem,
      updatedSession: params.session,
      canGenerateWaybill: params.session.items.every((i) => i.isVerified),
    };
  }

  // Case C: Exact MATCH (#10B981)
  const updatedItems = params.session.items.map((item) => {
    if (item.sku !== orderItem.sku) return item;
    const nextScanned = item.scannedQty + 1;
    return {
      ...item,
      scannedQty: nextScanned,
      isVerified: nextScanned === item.orderedQty,
    };
  });

  const allVerified = updatedItems.every((i) => i.isVerified);
  const updatedSession: ScanToPackOrderSession = {
    ...params.session,
    fulfillmentStatus: allVerified ? "PACKED_VERIFIED" : "PACKING",
    waybillRef: allVerified
      ? params.session.waybillRef ?? `WB-${params.session.orderNumber}`
      : null,
    items: updatedItems,
    packedAt: allVerified ? new Date().toISOString() : undefined,
  };

  return {
    result: "MATCH",
    tone: "#10B981",
    messageAr: allVerified
      ? `✅ اكتمل فحص جميع عناصر الطلبية ${params.session.orderNumber} بنجاح — تم فتح بوليصة الشحن (${updatedSession.waybillRef}).`
      : `✅ تطابق صحيح (${orderItem.sku}): تم مسح ${orderItem.scannedQty + 1} من ${orderItem.orderedQty}.`,
    scannedSku: orderItem.sku,
    expectedItem: orderItem,
    updatedSession,
    canGenerateWaybill: allVerified,
  };
}

export function finalizePackedOrderFifoDeduction(params: {
  session: ScanToPackOrderSession;
  balances: StockBalanceRecord[];
  fifoBatches: FifoBatchRecord[];
}): {
  success: boolean;
  errorAr?: string;
  updatedBalances: StockBalanceRecord[];
  updatedFifoBatches: FifoBatchRecord[];
  deductedSlices: Array<{
    sku: string;
    batchCode: string;
    fifoRackCode: string;
    qtyDeducted: number;
    unitLandedCostMad: number;
  }>;
} {
  if (!params.session.items.every((i) => i.scannedQty === i.orderedQty && i.isVerified)) {
    return {
      success: false,
      errorAr: "لا يمكن خصم المخزون أو إصدار البوليصة قبل اكتمال مسح جميع القطع (scanned_qty === ordered_qty).",
      updatedBalances: params.balances,
      updatedFifoBatches: params.fifoBatches,
      deductedSlices: [],
    };
  }

  const batchesCopy = params.fifoBatches.map((b) => ({ ...b }));
  const deductedSlices: Array<{
    sku: string;
    batchCode: string;
    fifoRackCode: string;
    qtyDeducted: number;
    unitLandedCostMad: number;
  }> = [];

  for (const item of params.session.items) {
    let remainingToDeduct = item.orderedQty;
    const eligibleBatches = batchesCopy
      .filter((b) => b.sku === item.sku && b.remainingQty > 0)
      .sort((a, b) => new Date(a.receivedAt).getTime() - new Date(b.receivedAt).getTime());

    for (const batch of eligibleBatches) {
      if (remainingToDeduct <= 0) break;
      const take = Math.min(batch.remainingQty, remainingToDeduct);
      batch.remainingQty -= take;
      remainingToDeduct -= take;
      deductedSlices.push({
        sku: item.sku,
        batchCode: batch.batchCode,
        fifoRackCode: batch.fifoRackCode,
        qtyDeducted: take,
        unitLandedCostMad: batch.unitLandedCostMad,
      });
    }
  }

  const updatedBalances = params.balances.map((bal) => {
    const orderItem = params.session.items.find((i) => i.sku === bal.sku);
    if (!orderItem) return bal;
    const nextReserved = Math.max(0, bal.reservedQty - orderItem.orderedQty);
    const nextAvailable = Math.max(nextReserved, bal.availableQty - orderItem.orderedQty);
    return {
      ...bal,
      availableQty: nextAvailable,
      reservedQty: nextReserved,
    };
  });

  return {
    success: true,
    updatedBalances,
    updatedFifoBatches: batchesCopy,
    deductedSlices,
  };
}

export function processRetourScan(params: {
  orderNumber: string;
  waybillRef: string;
  courierName: string;
  sku: string;
  qty: number;
  disposition: "RESTOCK_AVAILABLE" | "QUARANTINE_DAMAGED";
  notes: string;
  actorId: string;
  idempotencyKey: string;
  processedIdempotencyKeys: Set<string>;
  balances: StockBalanceRecord[];
  fifoBatches: FifoBatchRecord[];
  now?: Date;
}): {
  status: "RESTOCKED" | "QUARANTINED" | "DUPLICATE_BLOCKED";
  messageAr: string;
  updatedBalances: StockBalanceRecord[];
  updatedFifoBatches: FifoBatchRecord[];
} {
  if (params.processedIdempotencyKeys.has(params.idempotencyKey)) {
    return {
      status: "DUPLICATE_BLOCKED",
      messageAr: `قفل منع التكرار: المرتجع (${params.waybillRef} / ${params.sku}) تمت معالجته مسبقاً.`,
      updatedBalances: params.balances,
      updatedFifoBatches: params.fifoBatches,
    };
  }
  params.processedIdempotencyKeys.add(params.idempotencyKey);

  const nowIso = (params.now ?? new Date()).toISOString();
  const updatedFifoBatches = [...params.fifoBatches];

  const updatedBalances = params.balances.map((bal) => {
    if (bal.sku !== params.sku) return bal;
    if (params.disposition === "RESTOCK_AVAILABLE") {
      updatedFifoBatches.unshift({
        id: `fifo-ret-${params.orderNumber}-${Date.now()}`,
        productId: bal.productId,
        sku: bal.sku,
        batchCode: `RET-${params.orderNumber}-${bal.sku}`,
        containerRef: null,
        cartonCode: null,
        fifoRackCode: "RACK-RETOUR-A1",
        receivedAt: nowIso,
        initialQty: params.qty,
        remainingQty: params.qty,
        unitLandedCostMad: bal.landedCostMad,
      });
      return {
        ...bal,
        availableQty: bal.availableQty + params.qty,
      };
    }
    return {
      ...bal,
      quarantineDamagedQty: bal.quarantineDamagedQty + params.qty,
    };
  });

  return {
    status:
      params.disposition === "RESTOCK_AVAILABLE" ? "RESTOCKED" : "QUARANTINED",
    messageAr:
      params.disposition === "RESTOCK_AVAILABLE"
        ? `✅ تم فحص المرتجع (${params.sku}) وإعادة ${params.qty} قطعة سليمة إلى الرصيد المتاح للبيع (available_qty).`
        : `⚠️ تم تحويل المرتجع التالف (${params.sku} × ${params.qty}) إلى رصيد الحجر والفحص (quarantine_damaged_qty).`,
    updatedBalances,
    updatedFifoBatches,
  };
}

// ============================================================================
// 7. CORE WORKFLOW 5: HOURLY BRAND PDF CATALOG ENGINE + SAFE OLD-FILE DELETION
// ============================================================================

export function runHourlyBrandPdfCatalogCycle(params: {
  brands: BrandCatalogMetadata[];
  balances: StockBalanceRecord[];
  pdfHistory: BrandCatalogPdfRecord[];
  targetBrandCode?: BrandShortCode;
  now?: Date;
}): {
  updatedBrands: BrandCatalogMetadata[];
  updatedPdfHistory: BrandCatalogPdfRecord[];
  generatedCount: number;
  supersededDeletedKeys: string[];
} {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();
  const compactTs = nowIso.replace(/[-:T]/g, "").slice(0, 12); // YYYYMMDDHHMM

  const supersededDeletedKeys: string[] = [];
  let generatedCount = 0;

  let nextHistory = [...params.pdfHistory];
  const updatedBrands = params.brands.map((brand) => {
    if (!brand.isActive || !brand.hourlyPdfEnabled) return brand;
    if (params.targetBrandCode && brand.code !== params.targetBrandCode) return brand;

    // 1. Query ONLY active products for that brand where sellable_qty > 0 (available_qty - reserved_qty > 0)
    // Edge Case #2: in_transit_qty is strictly excluded from sellable_qty
    const inStockProducts = params.balances.filter(
      (b) =>
        b.brandCode === brand.code &&
        b.isActive &&
        computeSellableQty(b) > 0
    );

    const versionTag = `v${compactTs}-${brand.code}`;
    const newStorageKey = `catalogs/${brand.slug}/${brand.code}-catalog-${versionTag}.pdf`;
    const newPublicUrl = `/api/catalogs/${brand.slug}/latest.pdf?v=${versionTag}`;

    // 2. Write new PDF record first
    const newPdfRecord: BrandCatalogPdfRecord = {
      id: `pdf-${brand.code}-${now.getTime()}`,
      brandCode: brand.code,
      brandName: brand.name,
      storageKey: newStorageKey,
      publicUrl: newPublicUrl,
      versionTag,
      itemCount: inStockProducts.length,
      includedSkus: inStockProducts.map((p) => p.sku),
      status: "ACTIVE",
      generatedAt: nowIso,
    };

    // 3. Edge Case #6: Delete previous PDF file and mark old record SUPERSEDED_DELETED
    // ONLY AFTER the new PDF is written and pointer is updated
    nextHistory = nextHistory.map((oldRec) => {
      if (oldRec.brandCode === brand.code && oldRec.status === "ACTIVE") {
        supersededDeletedKeys.push(oldRec.storageKey);
        return {
          ...oldRec,
          status: "SUPERSEDED_DELETED" as const,
          deletedAt: nowIso,
        };
      }
      return oldRec;
    });

    nextHistory.unshift(newPdfRecord);
    generatedCount += 1;

    return {
      ...brand,
      latestPdfKeyOrUrl: newPublicUrl,
      latestPdfVersion: versionTag,
      latestPdfGeneratedAt: nowIso,
    };
  });

  return {
    updatedBrands,
    updatedPdfHistory: nextHistory,
    generatedCount,
    supersededDeletedKeys,
  };
}

// ============================================================================
// 8. INITIAL PRODUCTION SEED STATE FOR ALL 7 HOLDING BRANDS
// ============================================================================

export const INITIAL_BRAND_CATALOG_METADATA: BrandCatalogMetadata[] = [
  {
    id: "brd-mlh",
    code: "MLH",
    name: "MLAHFNA",
    slug: "mlahfna",
    isActive: true,
    hourlyPdfEnabled: true,
    latestPdfKeyOrUrl: "/api/catalogs/mlahfna/latest.pdf?v=v202611232100-MLH",
    latestPdfVersion: "v202611232100-MLH",
    latestPdfGeneratedAt: "2026-11-23T21:00:00.000Z",
  },
  {
    id: "brd-mqm",
    code: "MQM",
    name: "MUQAM",
    slug: "muqam",
    isActive: true,
    hourlyPdfEnabled: true,
    latestPdfKeyOrUrl: "/api/catalogs/muqam/latest.pdf?v=v202611232100-MQM",
    latestPdfVersion: "v202611232100-MQM",
    latestPdfGeneratedAt: "2026-11-23T21:00:00.000Z",
  },
  {
    id: "brd-dou",
    code: "DOU",
    name: "DÔU",
    slug: "dou",
    isActive: true,
    hourlyPdfEnabled: true,
    latestPdfKeyOrUrl: "/api/catalogs/dou/latest.pdf?v=v202611232100-DOU",
    latestPdfVersion: "v202611232100-DOU",
    latestPdfGeneratedAt: "2026-11-23T21:00:00.000Z",
  },
  {
    id: "brd-sbr",
    code: "SBR",
    name: "SABR",
    slug: "sabr",
    isActive: true,
    hourlyPdfEnabled: true,
    latestPdfKeyOrUrl: "/api/catalogs/sabr/latest.pdf?v=v202611232100-SBR",
    latestPdfVersion: "v202611232100-SBR",
    latestPdfGeneratedAt: "2026-11-23T21:00:00.000Z",
  },
  {
    id: "brd-lrm",
    code: "LRM",
    name: "LE REEM",
    slug: "le-reem",
    isActive: true,
    hourlyPdfEnabled: true,
    latestPdfKeyOrUrl: "/api/catalogs/le-reem/latest.pdf?v=v202611232100-LRM",
    latestPdfVersion: "v202611232100-LRM",
    latestPdfGeneratedAt: "2026-11-23T21:00:00.000Z",
  },
  {
    id: "brd-arz",
    code: "ARZ",
    name: "ARZI",
    slug: "arzi",
    isActive: true,
    hourlyPdfEnabled: true,
    latestPdfKeyOrUrl: "/api/catalogs/arzi/latest.pdf?v=v202611232100-ARZ",
    latestPdfVersion: "v202611232100-ARZ",
    latestPdfGeneratedAt: "2026-11-23T21:00:00.000Z",
  },
  {
    id: "brd-crd",
    code: "CRD",
    name: "CERVID",
    slug: "cervid",
    isActive: true,
    hourlyPdfEnabled: true,
    latestPdfKeyOrUrl: "/api/catalogs/cervid/latest.pdf?v=v202611232100-CRD",
    latestPdfVersion: "v202611232100-CRD",
    latestPdfGeneratedAt: "2026-11-23T21:00:00.000Z",
  },
];

export const INITIAL_STOCK_BALANCES: StockBalanceRecord[] = [
  {
    productId: "prd-mlh-0001",
    sku: "MLH-MHJ-450",
    productName: "Mlahfa Al-Mahjar Royal",
    brand: "MLAHFNA",
    brandCode: "MLH",
    subCategoryCode: "MHJ",
    tagCode: "ROYAL",
    dimensions: "4.50m × 1.50m",
    barcodeValue: "C128-MLHMHJ450",
    qrPayload: JSON.stringify({ v: 1, sku: "MLH-MHJ-450", brand: "MLH", dims: "4.50m × 1.50m" }),
    warehouseId: "WH-CASA-01",
    inTransitQty: 60,
    availableQty: 148,
    reservedQty: 2,
    quarantineDamagedQty: 0,
    baseCostMad: 185,
    landedCostMad: 215,
    salePriceMad: 480,
    wholesalePriceMad: 360,
    primaryWebpUrl: "/images/catalog/mlh-mhj-450.webp",
    thumbnailBg: "#690C25",
    thumbnailAccent: "#FFA586",
    isActive: true,
  },
  {
    productId: "prd-mqm-0001",
    sku: "MUQ-SIG-450",
    productName: "Coffret MUQAM Signature",
    brand: "MUQAM",
    brandCode: "MQM",
    subCategoryCode: "SIG",
    tagCode: "COFFRET",
    dimensions: "S–XXL • 4.50m × 1.50m",
    barcodeValue: "C128-MUQSIG450",
    qrPayload: JSON.stringify({ v: 1, sku: "MUQ-SIG-450", brand: "MQM", dims: "4.50m × 1.50m" }),
    warehouseId: "WH-CASA-01",
    inTransitQty: 40,
    availableQty: 92,
    reservedQty: 12,
    quarantineDamagedQty: 1,
    baseCostMad: 195,
    landedCostMad: 225,
    salePriceMad: 520,
    wholesalePriceMad: 390,
    primaryWebpUrl: "/images/catalog/muq-sig-450.webp",
    thumbnailBg: "#242F49",
    thumbnailAccent: "#FFA586",
    isActive: true,
  },
  {
    productId: "prd-dou-0001",
    sku: "DOU-SLK-450",
    productName: "DÔU Voile Soie Edition",
    brand: "DÔU",
    brandCode: "DOU",
    subCategoryCode: "SLK",
    tagCode: "SOIE",
    dimensions: "4.50m × 1.50m",
    barcodeValue: "C128-DOUSLK450",
    qrPayload: JSON.stringify({ v: 1, sku: "DOU-SLK-450", brand: "DOU", dims: "4.50m × 1.50m" }),
    warehouseId: "WH-CASA-01",
    inTransitQty: 30,
    availableQty: 64,
    reservedQty: 1,
    quarantineDamagedQty: 0,
    baseCostMad: 260,
    landedCostMad: 295,
    salePriceMad: 620,
    wholesalePriceMad: 470,
    primaryWebpUrl: "/images/catalog/dou-slk-450.webp",
    thumbnailBg: "#3B1728",
    thumbnailAccent: "#F472B6",
    isActive: true,
  },
  {
    productId: "prd-sbr-0001",
    sku: "SAB-COT-450",
    productName: "SABR Coton Supima Heritage",
    brand: "SABR",
    brandCode: "SBR",
    subCategoryCode: "COT",
    tagCode: "SUPIMA",
    dimensions: "4.50m × 1.50m",
    barcodeValue: "C128-SABCOT450",
    qrPayload: JSON.stringify({ v: 1, sku: "SAB-COT-450", brand: "SBR", dims: "4.50m × 1.50m" }),
    warehouseId: "WH-CASA-01",
    inTransitQty: 50,
    availableQty: 115,
    reservedQty: 2,
    quarantineDamagedQty: 0,
    baseCostMad: 168,
    landedCostMad: 195,
    salePriceMad: 445,
    wholesalePriceMad: 335,
    primaryWebpUrl: "/images/catalog/sab-cot-450.webp",
    thumbnailBg: "#1F2937",
    thumbnailAccent: "#10B981",
    isActive: true,
  },
  {
    productId: "prd-lrm-0001",
    sku: "LRM-PRS-450",
    productName: "LE REEM Soie Satinée",
    brand: "LE REEM",
    brandCode: "LRM",
    subCategoryCode: "PRS",
    tagCode: "SATIN",
    dimensions: "4.50m × 1.50m",
    barcodeValue: "C128-LRMPRS450",
    qrPayload: JSON.stringify({ v: 1, sku: "LRM-PRS-450", brand: "LRM", dims: "4.50m × 1.50m" }),
    warehouseId: "WH-CASA-01",
    inTransitQty: 25,
    availableQty: 53,
    reservedQty: 2,
    quarantineDamagedQty: 0,
    baseCostMad: 245,
    landedCostMad: 280,
    salePriceMad: 590,
    wholesalePriceMad: 440,
    primaryWebpUrl: "/images/catalog/lrm-prs-450.webp",
    thumbnailBg: "#31102F",
    thumbnailAccent: "#C084FC",
    isActive: true,
  },
  {
    productId: "prd-arz-0001",
    sku: "ARZ-ATL-LXXL",
    productName: "ARZI Atlas Jacquard Ensemble",
    brand: "ARZI",
    brandCode: "ARZ",
    subCategoryCode: "ATL",
    tagCode: "JACQUARD",
    dimensions: "L–XXL",
    barcodeValue: "C128-ARZATLLXXL",
    qrPayload: JSON.stringify({ v: 1, sku: "ARZ-ATL-LXXL", brand: "ARZ", dims: "L–XXL" }),
    warehouseId: "WH-CASA-01",
    inTransitQty: 20,
    availableQty: 76,
    reservedQty: 0,
    quarantineDamagedQty: 0,
    baseCostMad: 230,
    landedCostMad: 265,
    salePriceMad: 575,
    wholesalePriceMad: 430,
    primaryWebpUrl: "/images/catalog/arz-atl-lxxl.webp",
    thumbnailBg: "#2A1E17",
    thumbnailAccent: "#F59E0B",
    isActive: true,
  },
  {
    productId: "prd-crd-0001",
    sku: "CRV-CAP-450",
    productName: "CERVID Capsule Saharienne",
    brand: "CERVID",
    brandCode: "CRD",
    subCategoryCode: "CAP",
    tagCode: "CAPSULE",
    dimensions: "4.50m × 1.50m",
    barcodeValue: "C128-CRVCAP450",
    qrPayload: JSON.stringify({ v: 1, sku: "CRV-CAP-450", brand: "CRD", dims: "4.50m × 1.50m" }),
    warehouseId: "WH-CASA-01",
    inTransitQty: 15,
    availableQty: 41,
    reservedQty: 1,
    quarantineDamagedQty: 0,
    baseCostMad: 310,
    landedCostMad: 355,
    salePriceMad: 780,
    wholesalePriceMad: 590,
    primaryWebpUrl: "/images/catalog/crv-cap-450.webp",
    thumbnailBg: "#1E293B",
    thumbnailAccent: "#38BDF8",
    isActive: true,
  },
];

export const INITIAL_FIFO_BATCHES: FifoBatchRecord[] = [
  {
    id: "fifo-init-1",
    productId: "prd-mlh-0001",
    sku: "MLH-MHJ-450",
    batchCode: "FIFO-CTN-00001-MLH-MHJ-450",
    containerRef: "MSCU-849201-4",
    cartonCode: "CTN-00001",
    fifoRackCode: "RACK-A1-01",
    receivedAt: "2026-11-10T09:00:00.000Z",
    initialQty: 80,
    remainingQty: 48,
    unitLandedCostMad: 212,
  },
  {
    id: "fifo-init-2",
    productId: "prd-mlh-0001",
    sku: "MLH-MHJ-450",
    batchCode: "FIFO-CTN-00004-MLH-MHJ-450",
    containerRef: "MSCU-849201-4",
    cartonCode: "CTN-00004",
    fifoRackCode: "RACK-A1-02",
    receivedAt: "2026-11-18T14:00:00.000Z",
    initialQty: 100,
    remainingQty: 100,
    unitLandedCostMad: 215,
  },
  {
    id: "fifo-init-3",
    productId: "prd-mqm-0001",
    sku: "MUQ-SIG-450",
    batchCode: "FIFO-CTN-00002-MUQ-SIG-450",
    containerRef: "CMAU-552109-8",
    cartonCode: "CTN-00002",
    fifoRackCode: "RACK-B2-01",
    receivedAt: "2026-11-14T11:30:00.000Z",
    initialQty: 100,
    remainingQty: 92,
    unitLandedCostMad: 225,
  },
];

export const INITIAL_SMART_CARTONS: SmartCartonRecord[] = [
  {
    id: "ctn-1",
    containerRef: "MSCU-849201-4",
    transportMode: "SEA_CONTAINER",
    cartonCode: "CTN-00008",
    cartonType: "MONO",
    barcodeValue: "C128-CTN00008",
    qrPayload: JSON.stringify({
      cartonCode: "CTN-00008",
      containerRef: "MSCU-849201-4",
      type: "MONO",
      rack: "RACK-A1-03",
      items: [{ sku: "MLH-MHJ-450", qty: 60 }],
    }),
    status: "IN_TRANSIT",
    freightCostShareMad: 950,
    customsCostShareMad: 620,
    handlingCostShareMad: 230,
    costAllocationMethod: "BY_QTY",
    labelPrintedAt: "2026-11-19T08:00:00.000Z",
    items: [
      {
        productId: "prd-mlh-0001",
        sku: "MLH-MHJ-450",
        productName: "Mlahfa Al-Mahjar Royal",
        brand: "MLAHFNA",
        dimensions: "4.50m × 1.50m",
        expectedQty: 60,
        receivedQty: 0,
        damagedQty: 0,
        baseUnitCostMad: 185,
        unitWeightKg: 0.55,
        suggestedFifoRack: "RACK-A1-03",
        thumbnailBg: "#690C25",
        thumbnailAccent: "#FFA586",
      },
    ],
  },
  {
    id: "ctn-2",
    containerRef: "AIR-CAN-CMN-902",
    transportMode: "AIR_FREIGHT",
    cartonCode: "CTN-00009",
    cartonType: "MIXED",
    barcodeValue: "C128-CTN00009",
    qrPayload: JSON.stringify({
      cartonCode: "CTN-00009",
      containerRef: "AIR-CAN-CMN-902",
      type: "MIXED",
      rack: "RACK-C1-04",
      items: [
        { sku: "DOU-SLK-450", qty: 30 },
        { sku: "CRV-CAP-450", qty: 15 },
      ],
    }),
    status: "IN_TRANSIT",
    freightCostShareMad: 1120,
    customsCostShareMad: 540,
    handlingCostShareMad: 185,
    costAllocationMethod: "BY_VALUE",
    labelPrintedAt: "2026-11-21T10:15:00.000Z",
    items: [
      {
        productId: "prd-dou-0001",
        sku: "DOU-SLK-450",
        productName: "DÔU Voile Soie Edition",
        brand: "DÔU",
        dimensions: "4.50m × 1.50m",
        expectedQty: 30,
        receivedQty: 0,
        damagedQty: 0,
        baseUnitCostMad: 260,
        unitWeightKg: 0.42,
        suggestedFifoRack: "RACK-C1-04",
        thumbnailBg: "#3B1728",
        thumbnailAccent: "#F472B6",
      },
      {
        productId: "prd-crd-0001",
        sku: "CRV-CAP-450",
        productName: "CERVID Capsule Saharienne",
        brand: "CERVID",
        dimensions: "4.50m × 1.50m",
        expectedQty: 15,
        receivedQty: 0,
        damagedQty: 0,
        baseUnitCostMad: 310,
        unitWeightKg: 0.48,
        suggestedFifoRack: "RACK-D2-01",
        thumbnailBg: "#1E293B",
        thumbnailAccent: "#38BDF8",
      },
    ],
  },
];

export const INITIAL_SCAN_TO_PACK_SESSIONS: ScanToPackOrderSession[] = [
  {
    orderNumber: "MLH-2026-4101",
    brand: "MLAHFNA",
    customerName: "Salma Benkirane",
    city: "Casablanca",
    courierName: "Ozon Express",
    waybillRef: null,
    fulfillmentStatus: "PACKING",
    items: [
      {
        productId: "prd-mlh-0001",
        sku: "MLH-MHJ-450",
        productName: "Mlahfa Al-Mahjar Royal",
        brand: "MLAHFNA",
        dimensions: "4.50m × 1.50m",
        barcodeValue: "C128-MLHMHJ450",
        orderedQty: 2,
        scannedQty: 1,
        isVerified: false,
        thumbnailBg: "#690C25",
        thumbnailAccent: "#FFA586",
      },
    ],
  },
  {
    orderNumber: "MLH-2026-4107",
    brand: "CERVID",
    customerName: "Yasmine Chraibi",
    city: "Rabat",
    courierName: "Cathedis",
    waybillRef: null,
    fulfillmentStatus: "PENDING",
    items: [
      {
        productId: "prd-crd-0001",
        sku: "CRV-CAP-450",
        productName: "CERVID Capsule Saharienne",
        brand: "CERVID",
        dimensions: "4.50m × 1.50m",
        barcodeValue: "C128-CRVCAP450",
        orderedQty: 1,
        scannedQty: 0,
        isVerified: false,
        thumbnailBg: "#1E293B",
        thumbnailAccent: "#38BDF8",
      },
    ],
  },
];

export const INITIAL_BRAND_PDF_HISTORY: BrandCatalogPdfRecord[] =
  INITIAL_BRAND_CATALOG_METADATA.map((b) => ({
    id: `pdf-init-${b.code}`,
    brandCode: b.code,
    brandName: b.name,
    storageKey: `catalogs/${b.slug}/${b.code}-catalog-${b.latestPdfVersion}.pdf`,
    publicUrl: b.latestPdfKeyOrUrl ?? "",
    versionTag: b.latestPdfVersion ?? "v1",
    itemCount: INITIAL_STOCK_BALANCES.filter(
      (s) => s.brandCode === b.code && computeSellableQty(s) > 0
    ).length,
    includedSkus: INITIAL_STOCK_BALANCES.filter(
      (s) => s.brandCode === b.code && computeSellableQty(s) > 0
    ).map((s) => s.sku),
    status: "ACTIVE",
    generatedAt: "2026-11-23T21:00:00.000Z",
  }));
