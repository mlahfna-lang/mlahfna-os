import { describe, expect, it } from "vitest";
import {
  buildColis360Lifecycle,
  computeCustomerTrustProfile,
  createColisParcelFromInput,
  getCustodyAgingBucket,
  INITIAL_COLIS_PARCELS,
  isParcelInFiAlGhayeb,
  processColisQrScan,
} from "../colis-engine";
import { CreateColisOrderSchema } from "../types";

describe("COLIS Module (القلب النابض للمنظومة) — Core Invariants", () => {
  it("validates 6-field order creation and generates canonical MLH-2026-XXXX code", () => {
    const parsed = CreateColisOrderSchema.safeParse({
      customerName: "Zineb Alami",
      activePhone: "0668123456",
      city: "Casablanca",
      exactAddress: "Anfa, Rue des Lilas N° 12",
      preferredDeliveryDate: "2026-11-25",
      preferredTimeSlot: "14:00 - 17:00",
      brand: "MLAHFNA",
      sku: "MLH-MHJ-450",
      quantity: 3,
      orderType: "WHOLESALE",
      codAmountMad: 1080,
      carrierSlug: "ozon-express",
      priorityBadges: ["URGENT"],
      channel: "WhatsApp",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const created = createColisParcelFromInput(
        parsed.data,
        INITIAL_COLIS_PARCELS.map((p) => p.unifiedCode),
        "Ozon Express"
      );
      expect(created.unifiedCode).toMatch(/^MLH-2026-\d{4}$/);
      expect(created.status).toBe("EN_ATTENTE");
      expect(created.priorityBadges).toContain("GROS");
      expect(created.priorityBadges).toContain("URGENT");
    }
  });

  it("enforces strict 'في الغايب' custody rule until Bank Virement PDF OR Visual Return Inspection", () => {
    // Delivered but awaiting Bank Virement PDF -> MUST STAY in في الغايب!
    const awaitingVirement = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4104"
    );
    expect(awaitingVirement).toBeDefined();
    expect(isParcelInFiAlGhayeb(awaitingVirement!)).toBe(true);
    expect(getCustodyAgingBucket(awaitingVirement!.custodyDays)).toBe("OVER_7_DAYS");

    // Matched Facturé & Viré (CIH BANK PDF) -> EXITS في الغايب!
    const bankConfirmed = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4105"
    );
    expect(isParcelInFiAlGhayeb(bankConfirmed!)).toBe(false);

    // Retour en Route (not yet physically scanned & photo-verified) -> STAYS in في الغايب!
    const returnEnRoute = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4106"
    );
    expect(isParcelInFiAlGhayeb(returnEnRoute!)).toBe(true);
    expect(getCustodyAgingBucket(returnEnRoute!.custodyDays)).toBe("4_7_DAYS");

    // Physically scanned + photo matched -> EXITS في الغايب!
    const restocked = {
      ...returnEnRoute!,
      status: "STOCK_REINTEGRE" as const,
      returnInspection: {
        status: "STOCK_REINTEGRE" as const,
        photoMatched: true,
        scannedAtIso: new Date().toISOString(),
      },
    };
    expect(isParcelInFiAlGhayeb(restocked)).toBe(false);
  });

  it("processes QR Ramassage with same-channel notification, rejects duplicates, and opens visual return inspection", () => {
    // 1. Valid Ramassage scan of EN_ATTENTE order
    const ram = processColisQrScan(
      "MLH-2026-4101",
      "RAMASSAGE",
      INITIAL_COLIS_PARCELS
    );
    expect(ram.kind).toBe("RAMASSAGE_SUCCESS");
    if (ram.kind === "RAMASSAGE_SUCCESS") {
      expect(ram.updatedParcel.status).toBe("EN_TRANSIT");
      expect(isParcelInFiAlGhayeb(ram.updatedParcel)).toBe(true);
      expect(ram.updatedParcel.sameChannelLogs[0]?.channel).toBe("WhatsApp");

      // 2. Duplicate Ramassage scan -> rejected with ERROR_ALERT
      const dup = processColisQrScan("MLH-2026-4101", "RAMASSAGE", [
        ram.updatedParcel,
      ]);
      expect(dup.kind).toBe("ERROR_ALERT");
    }

    // 3. Return QR scan -> opens Visual Return Inspection modal
    const ret = processColisQrScan(
      "MLH-2026-4106",
      "RETURN_INSPECTION",
      INITIAL_COLIS_PARCELS
    );
    expect(ret.kind).toBe("OPEN_RETURN_INSPECTION");
  });

  it("detects cross-brand trust score and 24-48h duplicate orders by active phone", () => {
    const dupCheck = computeCustomerTrustProfile(
      "0661445566",
      INITIAL_COLIS_PARCELS,
      "MLH-2026-4107"
    );
    expect(dupCheck.hasDuplicate24_48h).toBe(true);
    expect(dupCheck.duplicateCodes).toContain("MLH-2026-4101");

    const vipCheck = computeCustomerTrustProfile(
      "0662345678",
      INITIAL_COLIS_PARCELS,
      "MLH-2026-4105"
    );
    expect(vipCheck.tier).toBe("VIP_TRUSTED");
  });

  it("builds 360° Container-to-Bank lifecycle newest-to-oldest with all domains and YYYY-MM-DD HH:mm:ss timestamps", () => {
    const parcel = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4105"
    )!;
    const newest = buildColis360Lifecycle(parcel, "NEWEST_FIRST");
    const oldest = buildColis360Lifecycle(parcel, "OLDEST_FIRST");

    expect(newest.length).toBeGreaterThanOrEqual(6);
    expect(newest[0].id).toBe(oldest[oldest.length - 1].id);
    expect(newest[0].displayTime).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    const domains = new Set(newest.map((e) => e.domain));
    expect(domains.has("CONTAINER_MFG")).toBe(true);
    expect(domains.has("INVENTORY_QR_PHOTO")).toBe(true);
    expect(domains.has("OMNICHANNEL_6FIELDS")).toBe(true);
    expect(domains.has("HANDOVER_BL_TICKET")).toBe(true);
    expect(domains.has("SYNC_ALERTS_SUIVI")).toBe(true);
    expect(domains.has("ACCOUNTING_VIREMENT")).toBe(true);
  });
});
