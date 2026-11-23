import { describe, expect, it } from "vitest";
import { INITIAL_COLIS_PARCELS } from "@/features/colis/colis-engine";
import {
  computeInventoryAssetValuation,
  computeSkuMarginAnalysis,
  getDaysToStockout,
  INITIAL_CONTAINER_SKUS,
  processDepotageReception,
  reconcileFourBucketStockWithColis,
} from "../inventory-catalog-engine";
import {
  buildBotToCsHandoffPayload,
  createSoftStockReservation,
  expireStaleReservations,
  finalizePackedOrderFifoDeduction,
  generateAutoSkuAndBarcodeQr,
  INITIAL_BRAND_CATALOG_METADATA,
  INITIAL_BRAND_PDF_HISTORY,
  INITIAL_FIFO_BATCHES,
  INITIAL_SCAN_TO_PACK_SESSIONS,
  INITIAL_SMART_CARTONS,
  INITIAL_STOCK_BALANCES,
  processRetourScan,
  receiveSmartCartonScan,
  runHourlyBrandPdfCatalogCycle,
  verifyOrderPackScan,
  computeOperatorScanAccuracy,
  evaluateProductStorefrontReadiness,
  evaluateStockThresholdWebhooks,
  expandBundleOrStandardOrderItems,
  getBrandStorefrontFeed,
  ingestBrandStorefrontOrder,
  INITIAL_BRAND_STOREFRONTS,
  INITIAL_STOREFRONT_CODE_SNIPPETS,
  INITIAL_STOREFRONT_STUDIO_STATES,
  publishOrRollbackBrandStorefrontTheme,
  replayOfflineScanQueue,
  resolveScopedStorefrontSnippetsForRoute,
  sanitizeProductCostForRole,
  buildStorefrontWhatsAppSocialHandoff,
} from "../master-wms-catalog-engine";

describe("Inventory & Catalog Modules + Accounting Bridge", () => {
  it("reconciles 4-bucket live stock directly with COLIS parcels", () => {
    const reconciled = reconcileFourBucketStockWithColis(
      INITIAL_CONTAINER_SKUS,
      INITIAL_COLIS_PARCELS
    );
    const mlh = reconciled.find((s) => s.sku === "MLH-MHJ-450")!;
    const muq = reconciled.find((s) => s.sku === "MUQ-SIG-450")!;
    const lrm = reconciled.find((s) => s.sku === "LRM-PRS-450")!;

    // MLH-2026-4101 is EN_ATTENTE (qty 2) -> stockReserve = 2
    expect(mlh.buckets.stockReserve).toBe(2);
    // MLH-2026-4102 is EN_TRANSIT (qty 12) -> stockFiAlGhayeb = 12
    expect(muq.buckets.stockFiAlGhayeb).toBe(12);
    // MLH-2026-4106 is RETOUR_EN_ROUTE (qty 2, PENDING_SCAN) -> stockRetoursBloques = 2
    expect(lrm.buckets.stockRetoursBloques).toBe(2);
  });

  it("processes Stage 5 Dépotage QR reception, generates QR stickers, and logs Écart Dépotage for Accounting", () => {
    const sku = INITIAL_CONTAINER_SKUS[0];
    const res = processDepotageReception(sku, 50, 47, 2);

    expect(res.verifiedUnitsAdded).toBe(47);
    expect(res.damagedUnits).toBe(2);
    expect(res.ecartShortageUnits).toBe(1);
    expect(res.ecartFinancialImpactMad).toBe(3 * sku.unitLandedCostMad);
    expect(res.updatedSku.buckets.stockDisponible).toBe(
      sku.buckets.stockDisponible + 47
    );
    expect(res.updatedSku.buckets.stockDeclasse).toBe(
      sku.buckets.stockDeclasse + 2
    );
    expect(res.qrStickerBatchCode).toContain(`QR-DEP-${sku.originContainerId}-${sku.sku}`);
    expect(res.auditEntries.some((e) => e.type === "DEPOTAGE_ECART")).toBe(true);
    expect(res.auditEntries.some((e) => e.type === "DEPOTAGE_IN")).toBe(true);
  });

  it("computes Retail/Wholesale dual pricing margins and triggers MARGIN_RISK alert on excessive discount", () => {
    const healthy = computeSkuMarginAnalysis(INITIAL_CONTAINER_SKUS[0]);
    expect(healthy.retailGrossMarginMad).toBe(480 - 215);
    expect(healthy.retailNetMarginMad).toBe(480 - 215 - 45 - 15 - 55);
    expect(healthy.hasMarginRisk).toBe(false);

    const discounted = computeSkuMarginAnalysis({
      ...INITIAL_CONTAINER_SKUS[0],
      retailPriceMad: 340, // Steep discount threatening net margin
    });
    expect(discounted.hasMarginRisk).toBe(true);
    expect(discounted.riskReasonAr).toBeDefined();
  });

  it("computes Inventory Valuation Asset Ledger by Brand & Container and days-to-stockout", () => {
    const valuation = computeInventoryAssetValuation(INITIAL_CONTAINER_SKUS);
    expect(valuation.totalAssetValueMad).toBe(
      valuation.totalDisponibleValueMad +
        valuation.totalReserveValueMad +
        valuation.totalFiAlGhayebValueMad
    );
    expect(valuation.byBrand).toHaveLength(7);
    expect(valuation.byContainer.length).toBeGreaterThanOrEqual(3);

    const crv = INITIAL_CONTAINER_SKUS.find((s) => s.sku === "CRV-CAP-450")!;
    expect(getDaysToStockout(crv)).toBeLessThan(14);
  });

  it("generates unique Auto-SKU ([BRAND]-[SUBCAT]-[TAG]-[SEQ]) with Code 128 barcode and QR payload without collision", () => {
    const first = generateAutoSkuAndBarcodeQr(
      {
        brandCode: "MLH",
        subCategoryCode: "MHJ",
        tagOrModelCode: "RYL",
        productName: "Mlahfa Royal Gold",
        dimensions: "4.50m × 1.50m",
        baseCostMad: 180,
        landedCostMad: 210,
        salePriceMad: 490,
      },
      ["MLH-MHJ-RYL-001"]
    );
    expect(first.sku).toBe("MLH-MHJ-RYL-002");
    expect(first.barcodeValue).toBe("C128-MLHMHJRYL002");
    expect(JSON.parse(first.qrPayload).sku).toBe("MLH-MHJ-RYL-002");
  });

  it("enforces Smart Carton idempotency lock, FIFO batch landed cost snapshot, and discrepancy isolation", () => {
    const idempotencyKeys = new Set<string>();
    const carton = INITIAL_SMART_CARTONS[0]; // CTN-00008 (60 expected MLH-MHJ-450)

    const intake = receiveSmartCartonScan({
      carton,
      scannedCountsBySku: {
        "MLH-MHJ-450": { receivedGoodQty: 58, damagedQty: 2 },
      },
      balances: INITIAL_STOCK_BALANCES,
      fifoBatches: INITIAL_FIFO_BATCHES,
      processedIdempotencyKeys: idempotencyKeys,
      idempotencyKey: "scan-ctn-00008-1",
      actorId: "WH-OP-01",
    });

    expect(intake.status).toBe("DISCREPANCY_LOGGED");
    expect(intake.updatedCarton.status).toBe("DISCREPANCY");
    expect(intake.newFifoBatches).toHaveLength(1);
    expect(intake.newFifoBatches[0].initialQty).toBe(58);
    expect(intake.newFifoBatches[0].unitLandedCostMad).toBeGreaterThan(185);

    const mlhAfter = intake.updatedBalances.find((b) => b.sku === "MLH-MHJ-450")!;
    expect(mlhAfter.availableQty).toBe(148 + 58);
    expect(mlhAfter.quarantineDamagedQty).toBe(2);
    expect(mlhAfter.inTransitQty).toBe(0);

    // Duplicate scan attempt must be blocked
    const dup = receiveSmartCartonScan({
      carton: intake.updatedCarton,
      balances: intake.updatedBalances,
      fifoBatches: INITIAL_FIFO_BATCHES,
      processedIdempotencyKeys: idempotencyKeys,
      idempotencyKey: "scan-ctn-00008-1",
      actorId: "WH-OP-01",
    });
    expect(dup.status).toBe("DUPLICATE_SCAN_BLOCKED");
  });

  it("guards against Last-Unit race conditions, excludes in_transit_qty from sellable stock, and builds Bot-to-CS handoff context", () => {
    // CRV-CAP-450 has availableQty=41, reservedQty=1 -> sellableQty=40 (inTransitQty=15 excluded)
    const overReserve = createSoftStockReservation({
      balances: INITIAL_STOCK_BALANCES,
      reservations: [],
      sku: "CRV-CAP-450",
      qty: 45, // Exceeds sellable 40 even though available(41) + inTransit(15) = 56
      sourceType: "BOT_SESSION",
      sourceRef: "bot-conv-1",
    });
    expect(overReserve.success).toBe(false);

    const validReserve = createSoftStockReservation({
      balances: INITIAL_STOCK_BALANCES,
      reservations: [],
      sku: "CRV-CAP-450",
      qty: 40,
      sourceType: "BOT_SESSION",
      sourceRef: "bot-conv-1",
      ttlMinutes: 10,
      now: new Date("2026-11-23T20:00:00.000Z"),
    });
    expect(validReserve.success).toBe(true);

    // Second concurrent attempt for 1 unit must fail (0 sellable remaining)
    const raceAttempt = createSoftStockReservation({
      balances: validReserve.updatedBalances,
      reservations: validReserve.updatedReservations,
      sku: "CRV-CAP-450",
      qty: 1,
      sourceType: "CS_HOLD",
      sourceRef: "cs-agent-2",
    });
    expect(raceAttempt.success).toBe(false);

    // Expire reservation after TTL and verify stock is released
    const expired = expireStaleReservations({
      balances: validReserve.updatedBalances,
      reservations: validReserve.updatedReservations,
      now: new Date("2026-11-23T20:15:00.000Z"),
    });
    expect(expired.expiredCount).toBe(1);
    const crvRestored = expired.updatedBalances.find((b) => b.sku === "CRV-CAP-450")!;
    expect(crvRestored.reservedQty).toBe(1);

    const handoff = buildBotToCsHandoffPayload({
      conversationId: "conv-99",
      brandCode: "CRD",
      customerPhone: "0661223344",
      requestedSkus: [{ sku: "CRV-CAP-450", requestedQty: 2 }],
      balances: expired.updatedBalances,
      brands: INITIAL_BRAND_CATALOG_METADATA,
    });
    expect(handoff.allItemsInStock).toBe(true);
    expect(handoff.latestBrandPdfVersion).toContain("CRD");
  });

  it("enforces Scan-to-Pack verification gate (MISMATCH #EF4444 vs MATCH #10B981), FIFO oldest-batch deduction, and Retour disposition", () => {
    const session = INITIAL_SCAN_TO_PACK_SESSIONS[0]; // MLH-2026-4101 needs 1 more MLH-MHJ-450

    // Scan wrong SKU -> MISMATCH (#EF4444) with side-by-side preview
    const mismatch = verifyOrderPackScan({
      session,
      scannedCodeRaw: "C128-DOUSLK450",
      catalogBalances: INITIAL_STOCK_BALANCES,
    });
    expect(mismatch.result).toBe("MISMATCH");
    expect(mismatch.tone).toBe("#EF4444");
    expect(mismatch.canGenerateWaybill).toBe(false);
    expect(mismatch.scannedProductPreview?.sku).toBe("DOU-SLK-450");

    // Scan correct SKU -> MATCH (#10B981) & unlocks waybill
    const match = verifyOrderPackScan({
      session,
      scannedCodeRaw: "C128-MLHMHJ450",
      catalogBalances: INITIAL_STOCK_BALANCES,
    });
    expect(match.result).toBe("MATCH");
    expect(match.tone).toBe("#10B981");
    expect(match.canGenerateWaybill).toBe(true);
    expect(match.updatedSession.fulfillmentStatus).toBe("PACKED_VERIFIED");

    // Deduct FIFO (oldest batch FIFO-CTN-00001-MLH-MHJ-450 first)
    const fifo = finalizePackedOrderFifoDeduction({
      session: match.updatedSession,
      balances: INITIAL_STOCK_BALANCES,
      fifoBatches: INITIAL_FIFO_BATCHES,
    });
    expect(fifo.success).toBe(true);
    expect(fifo.deductedSlices[0].batchCode).toBe("FIFO-CTN-00001-MLH-MHJ-450");
    expect(fifo.deductedSlices[0].qtyDeducted).toBe(2);

    // Retour scan routing to QUARANTINE_DAMAGED
    const retourKeys = new Set<string>();
    const retour = processRetourScan({
      orderNumber: "MLH-2026-4101",
      waybillRef: "WB-MLH-2026-4101",
      courierName: "Ozon Express",
      sku: "MLH-MHJ-450",
      qty: 1,
      disposition: "QUARANTINE_DAMAGED",
      notes: "تغليف ممزق أثناء النقل",
      actorId: "WH-OP-01",
      idempotencyKey: "ret-4101-1",
      processedIdempotencyKeys: retourKeys,
      balances: fifo.updatedBalances,
      fifoBatches: fifo.updatedFifoBatches,
    });
    expect(retour.status).toBe("QUARANTINED");
    const mlhFinal = retour.updatedBalances.find((b) => b.sku === "MLH-MHJ-450")!;
    expect(mlhFinal.quarantineDamagedQty).toBe(1);
  });

  it("regenerates Hourly Brand PDF Catalogs for sellable_qty > 0 only and deletes previous PDF only after new version is active", () => {
    const cycle = runHourlyBrandPdfCatalogCycle({
      brands: INITIAL_BRAND_CATALOG_METADATA,
      balances: INITIAL_STOCK_BALANCES,
      pdfHistory: INITIAL_BRAND_PDF_HISTORY,
      now: new Date("2026-11-23T22:00:00.000Z"),
    });

    expect(cycle.generatedCount).toBe(7);
    expect(cycle.supersededDeletedKeys).toHaveLength(7);

    const activePdfs = cycle.updatedPdfHistory.filter((p) => p.status === "ACTIVE");
    const supersededPdfs = cycle.updatedPdfHistory.filter(
      (p) => p.status === "SUPERSEDED_DELETED"
    );
    expect(activePdfs).toHaveLength(7);
    expect(supersededPdfs).toHaveLength(7);
    expect(activePdfs[0].versionTag).toContain("v202611232200");
  });

  it("expands BUNDLE products into component SKUs, marks EMPTY_NO_STOCK PDFs, enforces RBAC cost privacy, and replays offline scan queues idempotently", () => {
    // 1. Bundle expansion: 2x MLH-BND-SAHARA-001 -> 4x MLH-MHJ-450 + 2x DOU-SLK-450
    const expanded = expandBundleOrStandardOrderItems({
      orderedSku: "MLH-BND-SAHARA-001",
      orderedQty: 2,
    });
    expect(expanded).toHaveLength(2);
    expect(expanded[0]).toMatchObject({ sku: "MLH-MHJ-450", orderedQty: 4 });
    expect(expanded[1]).toMatchObject({ sku: "DOU-SLK-450", orderedQty: 2 });

    // 2. EMPTY_NO_STOCK when a brand's sellable stock drops to 0
    const zeroedCrdBalances = INITIAL_STOCK_BALANCES.map((b) =>
      b.brandCode === "CRD" ? { ...b, availableQty: 1, reservedQty: 1 } : b
    );
    const emptyCycle = runHourlyBrandPdfCatalogCycle({
      brands: INITIAL_BRAND_CATALOG_METADATA,
      balances: zeroedCrdBalances,
      pdfHistory: INITIAL_BRAND_PDF_HISTORY,
      targetBrandCode: "CRD",
      now: new Date("2026-11-23T23:00:00.000Z"),
    });
    const crdBrandAfter = emptyCycle.updatedBrands.find((b) => b.code === "CRD")!;
    expect(crdBrandAfter.latestPdfKeyOrUrl).toBeNull();
    expect(
      emptyCycle.updatedPdfHistory.some(
        (p) => p.brandCode === "CRD" && p.status === "EMPTY_NO_STOCK"
      )
    ).toBe(true);

    // 3. RBAC Cost Privacy: strips baseCostMad and landedCostMad for non-SUPER_ADMIN
    const sample = INITIAL_STOCK_BALANCES[0];
    expect(sanitizeProductCostForRole(sample, "SUPER_ADMIN").landedCostMad).toBe(215);
    expect(sanitizeProductCostForRole(sample, "CUSTOMER_SUPPORT").landedCostMad).toBeNull();
    expect(sanitizeProductCostForRole(sample, "WAREHOUSE_WMS").baseCostMad).toBeNull();

    // 4. Operator Scan Accuracy & Offline Scan Queue Replay
    const acc = computeOperatorScanAccuracy([
      { scannedBy: "OP-1", scanResult: "MATCH" },
      { scannedBy: "OP-1", scanResult: "MATCH" },
      { scannedBy: "OP-1", scanResult: "MATCH" },
      { scannedBy: "OP-1", scanResult: "MISMATCH" },
    ]);
    expect(acc[0].accuracyPct).toBe(75);

    const replayKeys = new Set<string>();
    const replay = replayOfflineScanQueue({
      session: INITIAL_SCAN_TO_PACK_SESSIONS[1], // MLH-2026-4107 needs 1 CRV-CAP-450
      queuedScans: [
        { idempotencyKey: "off-1", scannedCodeRaw: "C128-CRVCAP450" },
        { idempotencyKey: "off-1", scannedCodeRaw: "C128-CRVCAP450" }, // duplicate
      ],
      processedIdempotencyKeys: replayKeys,
      catalogBalances: INITIAL_STOCK_BALANCES,
    });
    expect(replay.appliedCount).toBe(1);
    expect(replay.skippedDuplicateCount).toBe(1);
    expect(replay.updatedSession.fulfillmentStatus).toBe("PACKED_VERIFIED");

    // 5. Stock threshold webhook outbox events (SKU_OUT_OF_STOCK)
    const webhooks = evaluateStockThresholdWebhooks(zeroedCrdBalances, 10);
    expect(
      webhooks.some(
        (w) => w.eventType === "SKU_OUT_OF_STOCK" && w.payloadJson.sku === "CRV-CAP-450"
      )
    ).toBe(true);
  });

  it("enforces Brand-to-Warehouse Storefront Isolation, Publish Readiness Gate (safety buffer), and 6-field Storefront Order Ingestion with COD Risk Guard", () => {
    const mlhStore = INITIAL_BRAND_STOREFRONTS.find((s) => s.brandCode === "MLH")!;
    const mlhBal = INITIAL_STOCK_BALANCES.find((b) => b.sku === "MLH-MHJ-450")!;
    const douBal = INITIAL_STOCK_BALANCES.find((b) => b.sku === "DOU-SLK-450")!;

    // 1. Cross-brand storefront isolation: DOU product cannot be published on MLH storefront
    const crossBrand = evaluateProductStorefrontReadiness({
      balance: douBal,
      storefront: mlhStore,
    });
    expect(crossBrand.isReadyToPublish).toBe(false);

    // 2. Safety buffer gate: MLH has sellable=146 (148-2), safetyBuffer=2 -> storefrontSellableQty=144
    const ready = evaluateProductStorefrontReadiness({
      balance: mlhBal,
      storefront: mlhStore,
    });
    expect(ready.isReadyToPublish).toBe(true);
    expect(ready.storefrontSellableQty).toBe(144);

    const feed = getBrandStorefrontFeed({ brandCode: "MLH" });
    expect(feed.publishedCount).toBe(1);
    expect(feed.products[0].storefrontSellableQty).toBe(144);

    // 3. In-app Storefront 6-field Order Ingestion + COD Duplicate Warning + BRAND_STORE_STOCK_SYNC webhook
    const orderRes = ingestBrandStorefrontOrder({
      brandCode: "MLH",
      sku: "MLH-MHJ-450",
      qty: 2,
      orderTier: "RETAIL",
      customerName: "Salma Benkirane",
      customerPhone: "0661445566",
      city: "Casablanca",
      exactAddress: "Quartier Maarif, Rue Jura 14",
      preferredDeliveryDate: "2026-11-24",
      preferredTimeSlot: "14:00 - 17:00",
      existingActiveOrders: [{ customerPhone: "0661445566", sku: "MLH-MHJ-450" }],
      balances: INITIAL_STOCK_BALANCES,
      reservations: [],
    });
    expect(orderRes.success).toBe(true);
    expect(orderRes.warehouseId).toBe("WH-CASA-01");
    expect(orderRes.codRiskFlag).toBe("DUPLICATE_WARNING");
    expect(orderRes.totalCodMad).toBe(480 * 2);
    expect(orderRes.webhookEvent?.eventType).toBe("BRAND_STORE_STOCK_SYNC");

    // 4. Theme Publish + One-Click Rollback & Admin Shell Script Isolation
    const mlhStudio = INITIAL_STOREFRONT_STUDIO_STATES[0];
    const pub = publishOrRollbackBrandStorefrontTheme({
      studioState: mlhStudio,
      action: "PUBLISH",
      draftPatch: { heroTitleAr: "إصدار رمضان الملكي" },
      revisions: [],
      actorId: "SUPER_ADMIN",
    });
    expect(pub.updatedState.themeVersion).toBe(2);
    expect(pub.updatedState.publishedTheme.heroTitleAr).toBe("إصدار رمضان الملكي");
    expect(pub.updatedRevisions).toHaveLength(1);

    const rolled = publishOrRollbackBrandStorefrontTheme({
      studioState: pub.updatedState,
      action: "ROLLBACK",
      revisions: pub.updatedRevisions,
      actorId: "SUPER_ADMIN",
    });
    expect(rolled.updatedState.themeVersion).toBe(1);
    expect(rolled.updatedState.publishedTheme.heroTitleAr).toBe(
      mlhStudio.publishedTheme.heroTitleAr
    );

    // Admin route (/inventory) must NEVER inject custom storefront scripts
    const adminIsolation = resolveScopedStorefrontSnippetsForRoute({
      pathname: "/inventory",
      brandCode: "MLH",
      snippets: INITIAL_STOREFRONT_CODE_SNIPPETS,
    });
    expect(adminIsolation.isIsolatedAdminRoute).toBe(true);
    expect(adminIsolation.injectedSnippets).toHaveLength(0);

    // Storefront route (/b/mlahfna) injects enabled published snippets
    const storeInjection = resolveScopedStorefrontSnippetsForRoute({
      pathname: "/b/mlahfna",
      brandCode: "MLH",
      snippets: INITIAL_STOREFRONT_CODE_SNIPPETS,
    });
    expect(storeInjection.isIsolatedAdminRoute).toBe(false);
    expect(storeInjection.injectedSnippets.length).toBeGreaterThan(0);

    const waHandoff = buildStorefrontWhatsAppSocialHandoff({
      brandCode: "MLH",
      sku: "MLH-MHJ-450",
      productName: "Mlahfa Al-Mahjar Royal",
      dimensions: "4.50m × 1.50m",
      retailPriceMad: 480,
      storefrontSellableQty: 144,
      latestPdfVersion: "v202611232100-MLH",
    });
    expect(waHandoff.whatsappDeepLink).toContain("wa.me");
    expect(JSON.parse(waHandoff.qrHandoffPayload).sku).toBe("MLH-MHJ-450");
  });
});

