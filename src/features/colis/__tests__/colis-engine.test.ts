import { describe, expect, it } from "vitest";
import { evaluateOutboundDispatch } from "@/features/carriers/smart-sending-window";
import {
  buildColis360Lifecycle,
  computeCustomerTrustProfile,
  createColisParcelFromInput,
  createShipmentVersionCode,
  createVersionedShipmentParcel,
  getCustodyAgingBucket,
  INITIAL_COLIS_PARCELS,
  isParcelInFiAlGhayeb,
  processColisQrScan,
} from "../colis-engine";
import {
  buildVirementReconciliationPreview,
  createSampleOzonVirementBatch,
  normalizeWrappedOrderCode,
} from "../virement-reconciler";
import { CreateColisOrderSchema } from "../types";

describe("COLIS Module & 6 Mandatory Architectural Guardrails", () => {
  it("Guardrail 1: enforces strict mutual exclusivity between 'في الغايب' and 'المُسلّمة والفوترة'", () => {
    // Delivered (awaiting virement) -> MUST BE OUT of في الغايب (lives in المُسلّمة والفوترة)
    const deliveredAwaiting = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4104"
    )!;
    expect(deliveredAwaiting.status).toBe("LIVRE_ATTENTE_VIREMENT");
    expect(isParcelInFiAlGhayeb(deliveredAwaiting)).toBe(false);

    // Facturé & Viré -> OUT of في الغايب
    const bankConfirmed = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4105"
    )!;
    expect(isParcelInFiAlGhayeb(bankConfirmed)).toBe(false);

    // In Transit / Reporté / Retour en Route -> IN في الغايب
    const inTransit = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4102"
    )!;
    const retourEnRoute = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4106"
    )!;
    expect(isParcelInFiAlGhayeb(inTransit)).toBe(true);
    expect(isParcelInFiAlGhayeb(retourEnRoute)).toBe(true);
    expect(getCustodyAgingBucket(retourEnRoute.custodyDays)).toBe("4_7_DAYS");

    // Once physically scanned & photo-verified -> EXITS في الغايب
    const restocked = {
      ...retourEnRoute,
      status: "STOCK_REINTEGRE" as const,
      returnInspection: { status: "STOCK_REINTEGRE" as const, photoMatched: true },
    };
    expect(isParcelInFiAlGhayeb(restocked)).toBe(false);
  });

  it("Guardrail 2: blocks double QR scans in the same stage without sending duplicate customer messages", () => {
    const dayTime = new Date("2026-11-22T13:00:00.000Z"); // 14:00 Morocco
    const first = processColisQrScan(
      "MLH-2026-4101",
      "RAMASSAGE",
      INITIAL_COLIS_PARCELS,
      dayTime
    );
    expect(first.kind).toBe("RAMASSAGE_SUCCESS");
    if (first.kind !== "RAMASSAGE_SUCCESS") return;
    expect(first.updatedParcel.sameChannelLogs).toHaveLength(1);

    // Duplicate scan in same stage -> DUPLICATE_WARNING + exact Arabic notice + 0 duplicate sends
    const second = processColisQrScan(
      "MLH-2026-4101",
      "RAMASSAGE",
      [first.updatedParcel],
      dayTime
    );
    expect(second.kind).toBe("DUPLICATE_WARNING");
    expect(second.messageAr).toContain("تم مسح هذا الطرد مسبقاً في هذه المرحلة");
  });

  it("Guardrail 3: enforces Smart Sending Window (08:30–21:00 Morocco) while keeping Livré instant", () => {
    const nightUtc = new Date("2026-11-22T01:15:00.000Z"); // 02:15 Morocco
    const dayUtc = new Date("2026-11-22T13:00:00.000Z"); // 14:00 Morocco

    expect(evaluateOutboundDispatch("DUAL_COURIER_ALERT", nightUtc).decision).toBe(
      "QUEUED_FOR_NEXT_0830"
    );
    expect(evaluateOutboundDispatch("QR_RAMASSAGE", nightUtc).decision).toBe(
      "QUEUED_FOR_NEXT_0830"
    );
    expect(evaluateOutboundDispatch("AUTO_LIVRE", nightUtc).decision).toBe(
      "SEND_NOW"
    );
    expect(evaluateOutboundDispatch("DUAL_COURIER_ALERT", dayUtc).decision).toBe(
      "SEND_NOW"
    );
  });

  it("Guardrail 4: generates -EX1 / -R1 versioned shipment codes linked to parent master root", () => {
    const ex1 = createShipmentVersionCode("MLH-2026-8841", "EXCHANGE", []);
    expect(ex1.rootCode).toBe("MLH-2026-8841");
    expect(ex1.versionedCode).toBe("MLH-2026-8841-EX1");

    const r1 = createShipmentVersionCode("MLH-2026-8841-EX1", "RESHIP", [
      "MLH-2026-8841-EX1",
    ]);
    expect(r1.rootCode).toBe("MLH-2026-8841");
    expect(r1.versionedCode).toBe("MLH-2026-8841-R1");

    const parent = INITIAL_COLIS_PARCELS[0];
    const cloned = createVersionedShipmentParcel(
      parent,
      "EXCHANGE",
      INITIAL_COLIS_PARCELS.map((p) => p.unifiedCode)
    );
    expect(cloned.unifiedCode).toBe(`${parent.unifiedCode}-EX1`);
    expect(cloned.parentUnifiedCode).toBe(parent.unifiedCode);
  });

  it("Guardrail 5: normalizes wrapped PDF order codes and previews Green/Amber/Red Virement rows", () => {
    expect(normalizeWrappedOrderCode("MLH-2026-\n 4104")).toBe("MLH-2026-4104");
    const preview = buildVirementReconciliationPreview(
      createSampleOzonVirementBatch(),
      INITIAL_COLIS_PARCELS,
      45
    );
    expect(preview.exactMatchCount).toBe(1);
    expect(preview.discrepancyCount).toBe(1);
    expect(preview.unrecognizedCount).toBe(1);
    expect(preview.rows[0].status).toBe("EXACT_MATCH");
    expect(preview.rows[1].status).toBe("DISCREPANCY");
    expect(preview.rows[2].status).toBe("UNRECOGNIZED");
  });

  it("validates 6-field order creation, cross-brand trust/duplicate radar, and 360° Container-to-Bank lifecycle", () => {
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
    }

    const dupCheck = computeCustomerTrustProfile(
      "0661445566",
      INITIAL_COLIS_PARCELS,
      "MLH-2026-4107"
    );
    expect(dupCheck.hasDuplicate24_48h).toBe(true);

    const parcel = INITIAL_COLIS_PARCELS.find(
      (p) => p.unifiedCode === "MLH-2026-4105"
    )!;
    const newest = buildColis360Lifecycle(parcel, "NEWEST_FIRST");
    const oldest = buildColis360Lifecycle(parcel, "OLDEST_FIRST");
    expect(newest[0].id).toBe(oldest[oldest.length - 1].id);
    expect(newest[0].displayTime).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });
});
