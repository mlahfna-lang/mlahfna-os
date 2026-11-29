import { describe, expect, it } from "vitest";
import {
  applyCarrierStatusTransition,
  applyLivreurPhoneUpdate,
  applyManualLivreResend,
  buildOrder360Timeline,
  computeDiscrepancyRadar,
  createCarrierProfileFromInput,
  DEFAULT_CARRIERS,
  evaluateCourierSlaEscalation,
  INITIAL_CARRIER_ORDERS,
} from "../carrier-sync-engine";
import { AddCarrierSchema } from "../types";

describe("Mlahfna Carriers, 5-Min Sync, Dual 🚨🚨 Alerts, Discrepancy Radar & 360° Timeline", () => {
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
      accentColor: "#052659",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const created = createCarrierProfileFromInput(parsed.data);
      expect(created.slug).toBe("digylog-express");
      expect(created.apiConfig.webhookEndpoint).toBe(
        "/api/webhooks/carriers/digylog-express"
      );
      expect(created.apiConfig.pollingIntervalMinutes).toBe(5);
      expect(created.apiConfig.autoDualLivreurAlertEnabled).toBe(true);
    }
  });

  it("fires dual 🚨🚨 courier + customer alerts when livreur_phone appears/changes and deduplicates identical phone", () => {
    const order = INITIAL_CARRIER_ORDERS.find((o) => o.id === "#SAB-2604");
    expect(order).toBeDefined();
    if (!order) return;

    // 1. First appearance of livreur_phone -> sends both 🚨🚨 courier alert and customer alert
    const first = applyLivreurPhoneUpdate(
      order,
      "0669123456",
      "Youssef Tazi",
      "AUTO_POLL_5MIN",
      4,
      new Date("2026-11-22T02:00:00.000Z")
    );
    expect(first.dualAlertSent).toBe(true);
    expect(first.dedupBlocked).toBe(false);
    expect(first.updatedOrder.notifiedLivreurPhone).toBe("0669123456");
    expect(first.alertEntry?.courierMessagePreview).toContain("🚨🚨");
    expect(first.alertEntry?.courierMessagePreview).toContain("مستعجلة");
    expect(first.alertEntry?.clientMessagePreview).toContain("0669123456");

    // 2. Repeated poll with SAME livreur_phone -> strictly deduplicated
    const dup = applyLivreurPhoneUpdate(
      first.updatedOrder,
      "0669123456",
      "Youssef Tazi",
      "AUTO_WEBHOOK"
    );
    expect(dup.dualAlertSent).toBe(false);
    expect(dup.dedupBlocked).toBe(true);

    // 3. Courier SLA escalation after >4h with no delivery -> escalates to Widad Belaaissoui
    const escalated = evaluateCourierSlaEscalation(
      first.updatedOrder,
      new Date("2026-11-22T07:00:00.000Z")
    );
    expect(escalated.exceptionFlag).toBe("COURIER_SLA_BREACH");
    expect(escalated.dualLivreurAlert?.slaEscalated).toBe(true);

    // 4. New different livreur_phone -> sends fresh dual alert for the new courier
    const changed = applyLivreurPhoneUpdate(
      first.updatedOrder,
      "0669998877",
      "Karim Backup",
      "AUTO_WEBHOOK"
    );
    expect(changed.dualAlertSent).toBe(true);
    expect(changed.updatedOrder.notifiedLivreurPhone).toBe("0669998877");
  });

  it("triggers automatic Darija Livré message ONCE with delivered_notification_sent_at lock and allows manual resend", () => {
    const inTransit = INITIAL_CARRIER_ORDERS.find((o) => o.id === "#MLH-2601");
    expect(inTransit).toBeDefined();
    if (!inTransit) return;

    const noOp = applyCarrierStatusTransition(inTransit, "En Cours", "AUTO_POLL_5MIN");
    expect(noOp.statusChanged).toBe(false);
    expect(noOp.autoLivreMessageSent).toBe(false);

    const delivered = applyCarrierStatusTransition(inTransit, "Livré", "AUTO_POLL_5MIN");
    expect(delivered.statusChanged).toBe(true);
    expect(delivered.autoLivreMessageSent).toBe(true);
    expect(delivered.updatedOrder.deliveredNotificationSentAt).toBeDefined();
    expect(delivered.updatedOrder.codSettlementStatus).toBe("READY_FOR_5141");

    const duplicatePoll = applyCarrierStatusTransition(
      delivered.updatedOrder,
      "Livré",
      "AUTO_WEBHOOK"
    );
    expect(duplicatePoll.statusChanged).toBe(false);
    expect(duplicatePoll.autoLivreMessageSent).toBe(false);
    expect(duplicatePoll.dedupBlocked).toBe(true);

    const resent = applyManualLivreResend(delivered.updatedOrder);
    expect(resent.livreLock?.triggerSource).toBe("MANUAL_RESEND");
    expect(resent.livreLock?.resendCount).toBe(1);
  });

  it("detects COD mismatches, un-settled Livré, Retours Bloqués, and Courier SLA breaches in Discrepancy Radar", () => {
    const alerts = computeDiscrepancyRadar(INITIAL_CARRIER_ORDERS);
    const types = new Set(alerts.map((a) => a.type));
    expect(types.has("COD_MISMATCH")).toBe(true);
    expect(types.has("UNSETTLED_LIVRE")).toBe(true);
    expect(types.has("UNRESTOCKED_RETURN")).toBe(true);
    expect(types.has("COURIER_SLA_BREACH")).toBe(true);
  });

  it("builds 360° order timeline newest-to-oldest with YYYY-MM-DD HH:mm:ss timestamps and source tags", () => {
    const order = INITIAL_CARRIER_ORDERS.find((o) => o.id === "#MLH-2601");
    expect(order).toBeDefined();
    if (!order) return;

    const newestFirst = buildOrder360Timeline(order, "NEWEST_FIRST");
    const oldestFirst = buildOrder360Timeline(order, "OLDEST_FIRST");

    expect(newestFirst.length).toBeGreaterThanOrEqual(6);
    expect(newestFirst[0].id).toBe(oldestFirst[oldestFirst.length - 1].id);
    expect(newestFirst[0].displayTime).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);

    const categories = new Set(newestFirst.map((ev) => ev.category));
    expect(categories.has("ACCOUNTING_COMMISSIONS")).toBe(true);
    expect(categories.has("CARRIER_SYNC")).toBe(true);
    expect(categories.has("MESSAGES_ALERTS")).toBe(true);
    expect(categories.has("INVENTORY_BL_LABEL")).toBe(true);
    expect(categories.has("SALES_ORIGIN")).toBe(true);
  });
});
