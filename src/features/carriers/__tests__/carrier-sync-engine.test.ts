import { describe, expect, it } from "vitest";
import {
  applyCarrierStatusTransition,
  applyManualLivreResend,
  buildOrder360Timeline,
  createCarrierProfileFromInput,
  DEFAULT_CARRIERS,
  INITIAL_CARRIER_ORDERS,
} from "../carrier-sync-engine";
import { AddCarrierSchema } from "../types";

describe("Mlahfna Carriers, 5-Min Sync, Auto Livré Lock & 360° Timeline", () => {
  it("seeds Ozon Express, Cathedis, and Aramex and validates dynamic carrier creation", () => {
    expect(DEFAULT_CARRIERS.map((c) => c.slug)).toEqual([
      "ozon-express",
      "cathedis",
      "aramex",
    ]);

    const parsed = AddCarrierSchema.safeParse({
      name: "Digylog Express",
      nameAr: "ديجيلوغ إكسبريس",
      code: "DGL",
      baseUrl: "https://api.digylog.com/v1",
      customerId: "MLH-DGL-901",
      apiKey: "dgl_live_secret_key_1234",
      webhookSecret: "whsec_digylog_998877",
      defaultFeeMad: 42,
      slaHours: 24,
      accentColor: "#B51A2B",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const created = createCarrierProfileFromInput(parsed.data);
      expect(created.slug).toBe("digylog-express");
      expect(created.apiConfig.webhookEndpoint).toBe(
        "/api/webhooks/carriers/digylog-express"
      );
      expect(created.apiConfig.pollingIntervalMinutes).toBe(5);
      expect(created.apiConfig.autoLivreMessageEnabled).toBe(true);
    }
  });

  it("triggers automatic Livré customer message ONCE on transition and blocks duplicate sends", () => {
    const inTransit = INITIAL_CARRIER_ORDERS.find((o) => o.id === "#MLH-2601");
    expect(inTransit).toBeDefined();
    if (!inTransit) return;

    // 1. Same status -> no change, no notification
    const noOp = applyCarrierStatusTransition(inTransit, "En Cours", "AUTO_POLL_5MIN");
    expect(noOp.statusChanged).toBe(false);
    expect(noOp.autoLivreMessageSent).toBe(false);

    // 2. First transition to Livré -> sends auto message + sets lock + marks READY_FOR_5141
    const delivered = applyCarrierStatusTransition(inTransit, "Livré", "AUTO_POLL_5MIN");
    expect(delivered.statusChanged).toBe(true);
    expect(delivered.autoLivreMessageSent).toBe(true);
    expect(delivered.dedupBlocked).toBe(false);
    expect(delivered.updatedOrder.livreLock).toBeDefined();
    expect(delivered.updatedOrder.codSettlementStatus).toBe("READY_FOR_5141");

    // 3. Repeated poll / webhook for Livré -> strictly deduplicated (never sent twice)
    const duplicatePoll = applyCarrierStatusTransition(
      delivered.updatedOrder,
      "Livré",
      "AUTO_WEBHOOK"
    );
    expect(duplicatePoll.statusChanged).toBe(false);
    expect(duplicatePoll.autoLivreMessageSent).toBe(false);
    expect(duplicatePoll.dedupBlocked).toBe(true);

    // 4. Explicit manual resend -> increments resendCount while keeping audit lock
    const resent = applyManualLivreResend(delivered.updatedOrder);
    expect(resent.livreLock?.triggerSource).toBe("MANUAL_RESEND");
    expect(resent.livreLock?.resendCount).toBe(1);
  });

  it("flags Retourné orders as RETURNED_BLOCKED and RETOURS_BLOQUES for follow-up", () => {
    const active = INITIAL_CARRIER_ORDERS.find((o) => o.id === "#SAB-2604");
    expect(active).toBeDefined();
    if (!active) return;

    const returned = applyCarrierStatusTransition(active, "Retourné", "AUTO_WEBHOOK");
    expect(returned.statusChanged).toBe(true);
    expect(returned.autoLivreMessageSent).toBe(false);
    expect(returned.updatedOrder.exceptionFlag).toBe("RETURNED_BLOCKED");
    expect(returned.updatedOrder.stockStatus).toBe("RETOURS_BLOQUES");
    expect(returned.updatedOrder.codSettlementStatus).toBe("RETURNED_ZERO");
  });

  it("builds 360° order timeline newest-to-oldest by default with all 5 domains and reversible sort", () => {
    const deliveredOrder = INITIAL_CARRIER_ORDERS.find((o) => o.id === "#MUQ-2602");
    expect(deliveredOrder).toBeDefined();
    if (!deliveredOrder) return;

    const newestFirst = buildOrder360Timeline(deliveredOrder, "NEWEST_FIRST");
    const oldestFirst = buildOrder360Timeline(deliveredOrder, "OLDEST_FIRST");

    expect(newestFirst.length).toBeGreaterThanOrEqual(6);
    expect(newestFirst[0].id).toBe(oldestFirst[oldestFirst.length - 1].id);
    expect(
      new Date(newestFirst[0].timestampIso).getTime()
    ).toBeGreaterThanOrEqual(
      new Date(newestFirst[newestFirst.length - 1].timestampIso).getTime()
    );

    const categories = new Set(newestFirst.map((ev) => ev.category));
    expect(categories.has("ACCOUNTING")).toBe(true);
    expect(categories.has("CARRIER_SYNC")).toBe(true);
    expect(categories.has("NOTIFICATIONS")).toBe(true);
    expect(categories.has("INVENTORY_QR")).toBe(true);
    expect(categories.has("SALES_ORIGIN")).toBe(true);
  });
});
