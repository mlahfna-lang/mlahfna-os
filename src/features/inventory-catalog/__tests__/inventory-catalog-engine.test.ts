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
});
