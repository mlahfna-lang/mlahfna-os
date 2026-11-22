import { describe, expect, it } from "vitest";
import { INITIAL_COLIS_PARCELS } from "@/features/colis/colis-engine";
import {
  computeContainerRoiScorecards,
  computeFounderCommandPulse,
  computeSmartReorderRadar,
  computeTrueBankProfitLedger,
} from "../bank-profit-engine";

describe("Phase 3: True Bank Net Profit Engine, Container ROI & Founder Command Pulse", () => {
  it("computes Realized Bank Net Profit separately from Projected Livré Profit across all 7 brands", () => {
    const ledger = computeTrueBankProfitLedger(INITIAL_COLIS_PARCELS);

    // MLH-2026-4105 is FACTURE_VIRE (CIH BANK: Crbt 1335, Frais 45, Net 1290)
    // Cost stack: COGS 630 + Ads(SABR) 48 + Frais 45 + Commission 45 + Packaging 15 = 783
    // Realized Bank Net Profit = 1335 - 783 = 552 MAD
    expect(ledger.realizedBankCashReceivedMad).toBe(1290);
    expect(ledger.realizedBankNetProfitMad).toBe(552);

    // MLH-2026-4104 is LIVRE_ATTENTE_VIREMENT (COD 1150)
    // Cost stack: COGS 560 + Ads(ARZI) 58 + Frais 45 + Commission 30 + Packaging 15 = 708
    // Projected Profit = 1150 - 708 = 442 MAD
    expect(ledger.projectedLivreCodMad).toBe(1150);
    expect(ledger.projectedNetProfitMad).toBe(442);
    expect(ledger.perBrand).toHaveLength(7);
  });

  it("computes Container & Manufacturing Batch ROI Scorecards linking SKUs and parcels", () => {
    const cards = computeContainerRoiScorecards(INITIAL_COLIS_PARCELS);
    expect(cards.length).toBeGreaterThanOrEqual(3);
    const hlxu = cards.find((c) => c.containerId === "HLXU-309412-2");
    expect(hlxu).toBeDefined();
    expect(hlxu!.netBankCashGeneratedMad).toBeGreaterThan(hlxu!.totalBatchCostMad);
    expect(hlxu!.paybackStatus).toBe("PROFITABLE");
  });

  it("computes Smart Reorder Radar sorted by earliest stockout with velocity & alert levels", () => {
    const radar = computeSmartReorderRadar(INITIAL_COLIS_PARCELS);
    expect(radar).toHaveLength(7);
    expect(radar[0].estimatedDaysToStockout).toBeLessThanOrEqual(
      radar[radar.length - 1].estimatedDaysToStockout
    );
    expect(radar.some((r) => r.alertLevel === "CRITICAL_REORDER")).toBe(true);
  });

  it("computes Founder Command Pulse with Verified Bank Cash, Carrier Pending Float, Fi Al Ghayeb Custody & Automation Pulse", () => {
    const pulse = computeFounderCommandPulse(INITIAL_COLIS_PARCELS);
    expect(pulse.verifiedBankCashMad).toBe(1290);
    expect(pulse.pendingCodFloatMad).toBe(1150);
    expect(pulse.pendingFloatByCarrier.map((c) => c.carrierName)).toEqual([
      "Ozon Express",
      "Cathedis",
      "Aramex",
    ]);
    // Custody in "في الغايب" strictly excludes Livré orders (Guardrail 1):
    // MLH-2026-4102 (4680) + MLH-2026-4103 (620) + MLH-2026-4106 (1180) = 6480 MAD
    expect(pulse.custodyValueFiAlGhayebMad).toBe(6480);
    expect(pulse.custodyOrdersCount).toBe(3);
    expect(pulse.automationPulse.totalSentToday).toBeGreaterThanOrEqual(5);
  });
});
