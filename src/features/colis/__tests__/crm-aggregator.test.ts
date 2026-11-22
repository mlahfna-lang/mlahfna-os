import { describe, expect, it } from "vitest";
import { INITIAL_COLIS_PARCELS } from "../colis-engine";
import { aggregateCustomersFromColis } from "../crm-aggregator";

describe("CRM 360 Auto-Population from Unified COLIS Orders", () => {
  it("dynamically aggregates non-empty customer profiles by Active Phone across all 7 brands", () => {
    const profiles = aggregateCustomersFromColis(INITIAL_COLIS_PARCELS);
    expect(profiles.length).toBeGreaterThanOrEqual(5);

    // Salma Benkirane (0661445566) has 2 orders across MLAHFNA & CERVID
    const salma = profiles.find((c) => c.activePhone === "0661445566");
    expect(salma).toBeDefined();
    expect(salma!.orders).toHaveLength(2);
    expect(salma!.brandsPurchased).toEqual(
      expect.arrayContaining(["MLAHFNA", "CERVID"])
    );
    expect(salma!.totalSpendMad).toBe(960 + 780);

    // VIP phone (0662345678) has > 3 deliveries and 0 returns -> VIP
    const vip = profiles.find((c) => c.activePhone === "0662345678");
    expect(vip).toBeDefined();
    expect(vip!.riskTier).toBe("VIP");
    expect(vip!.returnRatePct).toBe(0);

    // Repeat return phone (0665678901) -> LISTE_NOIRE / RISQUE_ELEVE
    const highRisk = profiles.find((c) => c.activePhone === "0665678901");
    expect(highRisk).toBeDefined();
    expect(["RISQUE_ELEVE", "LISTE_NOIRE"]).toContain(highRisk!.riskTier);
    expect(highRisk!.returnedCount).toBeGreaterThanOrEqual(2);
  });
});
