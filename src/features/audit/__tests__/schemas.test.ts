import { describe, it, expect } from "vitest";
import {
  buildDarijaStockoutAlert,
  calculatePredictiveReplenishment,
  parseWhatsAppCLevelCommand,
  evaluateDynamicPricingForProduct,
  detectRedTeamAnomalies,
  validateMakerCheckerSeparation,
} from "@/features/audit/schemas";

describe("Phase 8: Wicked Logic & Enterprise AI Automations", () => {
  describe("1. Red Team Anomaly Detection (Anti-Fraud)", () => {
    it("flags Cashier A with 30% return rate (normal is <5%)", () => {
      const anomalies = detectRedTeamAnomalies({
        posSessions: [
          {
            sessionCode: "POS-SES-A01",
            branchName: "فرع الدار البيضاء أنفا",
            cashierCode: "CSH-A",
            cashierName: "Cashier A (Youssef)",
            totalTransactions: 100,
            returnCount: 30, // 30% return rate
            expectedCashMad: 25000,
            actualCashMad: 25000,
          },
          {
            sessionCode: "POS-SES-NORMAL",
            branchName: "فرع الرباط أكدال",
            cashierCode: "CSH-N",
            cashierName: "Cashier Normal (Salma)",
            totalTransactions: 100,
            returnCount: 2, // 2% return rate (< 5% normal)
            expectedCashMad: 18000,
            actualCashMad: 18000,
          },
        ],
        stockAdjustments: [],
      });

      expect(anomalies).toHaveLength(1);
      expect(anomalies[0]?.type).toBe("CASHIER_RETURN_SPIKE");
      expect(anomalies[0]?.observedValue).toBe(30);
      expect(anomalies[0]?.severity).toBe("CRITICAL");
      expect(anomalies[0]?.subjectLabel).toContain("Cashier A");
    });

    it("flags POS Session B with a massive cash difference", () => {
      const anomalies = detectRedTeamAnomalies({
        posSessions: [
          {
            sessionCode: "POS-SES-B99",
            branchName: "فرع مراكش جليز",
            cashierCode: "CSH-B",
            cashierName: "Cashier B (Karim)",
            totalTransactions: 80,
            returnCount: 1, // 1.25% normal
            expectedCashMad: 42000,
            actualCashMad: 34500, // -7,500 MAD massive cash deficit
          },
        ],
        stockAdjustments: [],
      });

      expect(anomalies).toHaveLength(1);
      expect(anomalies[0]?.type).toBe("MASSIVE_CASH_DIFFERENCE");
      expect(anomalies[0]?.observedValue).toBe(7500);
      expect(anomalies[0]?.severity).toBe("CRITICAL");
      expect(anomalies[0]?.subjectLabel).toContain("POS-SES-B99");
    });

    it("flags stock adjustments without a valid reason", () => {
      const anomalies = detectRedTeamAnomalies({
        posSessions: [],
        stockAdjustments: [
          {
            adjustmentCode: "ADJ-2026-0091",
            branchName: "المستودع المركزي طنجة",
            productName: "ملحفة ملكية حرير تادلة",
            quantityDelta: -45,
            reason: "", // Empty / invalid reason
            performedBy: "operator_07@mlahfna.ma",
          },
          {
            adjustmentCode: "ADJ-2026-0092",
            branchName: "فرع فاس",
            productName: "ملحفة صحراوية فاخرة",
            quantityDelta: -12,
            reason: "N/A", // Placeholder invalid reason
            performedBy: "operator_09@mlahfna.ma",
          },
          {
            adjustmentCode: "ADJ-2026-0093",
            branchName: "فرع الرباط",
            productName: "ملحفة أطلسية",
            quantityDelta: -2,
            reason: "تلف موثق بمحضر مراقبة الجودة رقم QC-402", // Valid reason
            performedBy: "manager_rabat@mlahfna.ma",
          },
        ],
      });

      expect(anomalies).toHaveLength(2);
      expect(anomalies[0]?.type).toBe("UNJUSTIFIED_STOCK_ADJUSTMENT");
      expect(anomalies[1]?.type).toBe("UNJUSTIFIED_STOCK_ADJUSTMENT");
    });
  });

  describe("2. Predictive Replenishment AI (Moroccan Context)", () => {
    it("generates exact Moroccan Darija stockout alert and accounts for Ramadan velocity", () => {
      const alertText = buildDarijaStockoutAlert("X", 5);
      expect(alertText).toBe(
        "بناءً على المبيعات، الستوك ديال المنتج X غادي يسالي فـ 5 أيام. واش نصيفطو طلبية للمخزن المركزي؟"
      );

      const prediction = calculatePredictiveReplenishment({
        branchId: "br-casa",
        branchName: "فرع الدار البيضاء أنفا",
        productId: "prd-x",
        productName: "X",
        currentStock: 50,
        baseDailyVelocity: 5.4, // 5.4 * 1.85 (RAMADAN) = 9.99/day -> floor(50 / 9.99) = 5 days
        season: "RAMADAN",
        warningThresholdDays: 7,
      });

      expect(prediction.daysUntilStockout).toBe(5);
      expect(prediction.shouldOrder).toBe(true);
      expect(prediction.darijaAlertMessage).toBe(
        "بناءً على المبيعات، الستوك ديال المنتج X غادي يسالي فـ 5 أيام. واش نصيفطو طلبية للمخزن المركزي؟"
      );
    });
  });

  describe("3. WhatsApp C-Level Bot Command Parser", () => {
    it("parses 'مبيعات اليوم' and 'وافق على PO-123' accurately", () => {
      const salesCmd = parseWhatsAppCLevelCommand("مبيعات اليوم");
      expect(salesCmd).toEqual({ intent: "TODAY_SALES" });

      const approveCmd = parseWhatsAppCLevelCommand("وافق على PO-123");
      expect(approveCmd).toEqual({
        intent: "APPROVE_PO",
        poNumber: "PO-123",
      });
    });
  });

  describe("4. Dynamic Pricing Engine", () => {
    it("applies 15% discount when stock is high and unsold for >= 60 days, and removes discount when stock is low", () => {
      const referenceNow = new Date("2026-11-15T00:00:00.000Z");
      const seventyFiveDaysAgo = new Date("2026-08-30T00:00:00.000Z");

      const discounted = evaluateDynamicPricingForProduct({
        productId: "p1",
        sku: "SKU-MLH-001",
        productName: "ملحفة النخبة",
        basePosPriceMad: 1000,
        currentPosPriceMad: 1000,
        discountPct: 0,
        isDynamicDiscountActive: false,
        totalStock: 180,
        highStockThreshold: 100,
        lowStockThreshold: 25,
        lastSoldAt: seventyFiveDaysAgo,
        referenceNow,
      });

      expect(discounted.action).toBe("APPLY_15_PCT_DISCOUNT");
      expect(discounted.newDiscountPct).toBe(15);
      expect(discounted.newPosPriceMad).toBe(850);
      expect(discounted.isDynamicDiscountActive).toBe(true);

      const restored = evaluateDynamicPricingForProduct({
        productId: "p1",
        sku: "SKU-MLH-001",
        productName: "ملحفة النخبة",
        basePosPriceMad: 1000,
        currentPosPriceMad: 850,
        discountPct: 15,
        isDynamicDiscountActive: true,
        totalStock: 12,
        highStockThreshold: 100,
        lowStockThreshold: 25,
        lastSoldAt: new Date("2026-11-14T00:00:00.000Z"),
        referenceNow,
      });

      expect(restored.action).toBe("REMOVE_DISCOUNT");
      expect(restored.newDiscountPct).toBe(0);
      expect(restored.newPosPriceMad).toBe(1000);
      expect(restored.isDynamicDiscountActive).toBe(false);
    });
  });

  describe("5. Dual-Authorization (Maker-Checker)", () => {
    it("rejects self-approval and enforces two distinct Manager users", () => {
      const selfAttempt = validateMakerCheckerSeparation({
        makerEmail: "manager.a@mlahfna.ma",
        makerRole: "MANAGER",
        checkerEmail: "manager.a@mlahfna.ma",
        checkerRole: "MANAGER",
      });
      expect(selfAttempt.valid).toBe(false);

      const twoManagers = validateMakerCheckerSeparation({
        makerEmail: "manager.a@mlahfna.ma",
        makerRole: "MANAGER",
        checkerEmail: "manager.b@mlahfna.ma",
        checkerRole: "MANAGER",
      });
      expect(twoManagers.valid).toBe(true);
    });
  });
});
