"use client";

import { useCallback, useEffect, useState } from "react";
import type { MoroccanOrderStatus } from "@/types/orders";
import type {
  AddCarrierInput,
  BlOverrideAuditEntry,
  CarrierApiConfig,
  CarrierDispatchBL,
  CarrierOrderRecord,
  CarrierProfile,
  SyncPollLogEntry,
} from "./types";
import {
  applyCarrierStatusTransition,
  applyLivreurPhoneUpdate,
  applyManualLivreResend,
  createCarrierProfileFromInput,
  DEFAULT_CARRIERS,
  evaluateCourierSlaEscalation,
  FIVE_MINUTES_MS,
  formatExactTimestampUtc,
  INITIAL_CARRIER_ORDERS,
  INITIAL_DISPATCH_BLS,
  INITIAL_SYNC_LOGS,
} from "./carrier-sync-engine";
import { dispatchBlBatchAction, triggerCarrierPollSyncAction } from "./actions";

const STORAGE_KEY = "mlahfna_carriers_workspace_v2";
export const CARRIERS_UPDATED_EVENT = "mlahfna_carriers_updated";

export function loadCustomCarriers(): CarrierProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<PersistedCarrierState>;
    const list = parsed.carriers ?? [];
    return list.filter((c) => !c.isDefault);
  } catch {
    return [];
  }
}

export function appendCustomCarrierToStorage(input: AddCarrierInput): CarrierProfile {
  const current = readPersistedState();
  const created = createCarrierProfileFromInput(input);
  const exists = current.carriers.some((c) => c.slug === created.slug);
  const uniqueCarrier = exists
    ? { ...created, slug: `${created.slug}-${Date.now().toString().slice(-3)}` }
    : created;
  const next: PersistedCarrierState = {
    ...current,
    carriers: [...current.carriers, uniqueCarrier],
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(CARRIERS_UPDATED_EVENT));
    } catch {
      // Ignore quota errors
    }
  }
  return uniqueCarrier;
}

interface PersistedCarrierState {
  carriers: CarrierProfile[];
  orders: CarrierOrderRecord[];
  dispatchBls: CarrierDispatchBL[];
  syncLogs: SyncPollLogEntry[];
  globalPollingEnabled: boolean;
}

const DEFAULT_STATE: PersistedCarrierState = {
  carriers: DEFAULT_CARRIERS,
  orders: INITIAL_CARRIER_ORDERS,
  dispatchBls: INITIAL_DISPATCH_BLS,
  syncLogs: INITIAL_SYNC_LOGS,
  globalPollingEnabled: true,
};

function readPersistedState(): PersistedCarrierState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedCarrierState>;
    return {
      carriers:
        parsed.carriers && parsed.carriers.length > 0
          ? parsed.carriers
          : DEFAULT_CARRIERS,
      orders:
        parsed.orders && parsed.orders.length > 0
          ? parsed.orders
          : INITIAL_CARRIER_ORDERS,
      dispatchBls: parsed.dispatchBls ?? INITIAL_DISPATCH_BLS,
      syncLogs: parsed.syncLogs ?? INITIAL_SYNC_LOGS,
      globalPollingEnabled: parsed.globalPollingEnabled ?? true,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export type CreateBlResult =
  | { ok: true; bl: CarrierDispatchBL }
  | { ok: false; duplicateOrderIds?: string[]; error: string };

export function useCarrierStore() {
  const [state, setState] = useState<PersistedCarrierState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [secondsToNextPoll, setSecondsToNextPoll] = useState<number>(300);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setState(readPersistedState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new Event(CARRIERS_UPDATED_EVENT));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const addCarrier = useCallback((input: AddCarrierInput): CarrierProfile => {
    const created = createCarrierProfileFromInput(input);
    setState((prev) => {
      const exists = prev.carriers.some((c) => c.slug === created.slug);
      const uniqueCarrier = exists
        ? { ...created, slug: `${created.slug}-${Date.now().toString().slice(-3)}` }
        : created;
      return {
        ...prev,
        carriers: [...prev.carriers, uniqueCarrier],
      };
    });
    return created;
  }, []);

  const updateCarrierApiConfig = useCallback(
    (carrierSlug: string, patch: Partial<CarrierApiConfig>) => {
      setState((prev) => ({
        ...prev,
        carriers: prev.carriers.map((c) =>
          c.slug === carrierSlug
            ? { ...c, apiConfig: { ...c.apiConfig, ...patch } }
            : c
        ),
      }));
    },
    []
  );

  const toggleGlobalPolling = useCallback(() => {
    setState((prev) => ({
      ...prev,
      globalPollingEnabled: !prev.globalPollingEnabled,
    }));
  }, []);

  const assignLivreurPhoneWithDualAlert = useCallback(
    (
      orderId: string,
      livreurPhone: string,
      livreurName?: string,
      source: "AUTO_POLL_5MIN" | "AUTO_WEBHOOK" = "AUTO_POLL_5MIN"
    ) => {
      let summary = { dualAlertSent: false, dedupBlocked: false };

      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target) return prev;
        const carrier = prev.carriers.find((c) => c.slug === target.carrierSlug);
        const slaHours = carrier?.apiConfig.courierSlaThresholdHours ?? 4;
        const res = applyLivreurPhoneUpdate(
          target,
          livreurPhone,
          livreurName,
          source,
          slaHours
        );
        summary = {
          dualAlertSent: res.dualAlertSent,
          dedupBlocked: res.dedupBlocked,
        };

        const nowIso = new Date().toISOString();
        const logEntry: SyncPollLogEntry = {
          id: `dual-${Date.now()}`,
          carrierSlug: target.carrierSlug,
          carrierName: target.carrier,
          timestampIso: nowIso,
          displayTime: formatExactTimestampUtc(nowIso),
          source: source === "AUTO_WEBHOOK" ? "WEBHOOK" : "POLL_5MIN",
          checkedCount: 1,
          changedCount: res.dualAlertSent ? 1 : 0,
          autoLivreMessagesSent: 0,
          dualLivreurAlertsSent: res.dualAlertSent ? 1 : 0,
          dedupBlockedCount: res.dedupBlocked ? 1 : 0,
          summaryAr: res.dualAlertSent
            ? `تنبيه مزدوج 🚨🚨 للطلبية ${orderId}: إرسال رسالة مستعجلة للموزع (${livreurPhone}) + إرسال رقم الموزع للزبون (${target.phone}).`
            : `الرقم ${livreurPhone} مُخطَر مسبقاً للطلبية ${orderId} (قفل notified_livreur_phone منع التكرار).`,
        };

        return {
          ...prev,
          orders: prev.orders.map((o) => (o.id === orderId ? res.updatedOrder : o)),
          syncLogs: [logEntry, ...prev.syncLogs].slice(0, 40),
        };
      });

      return summary;
    },
    []
  );

  const transitionOrderStatus = useCallback(
    (
      orderId: string,
      nextStatus: MoroccanOrderStatus,
      source: "AUTO_POLL_5MIN" | "AUTO_WEBHOOK" = "AUTO_WEBHOOK"
    ) => {
      let resultSummary = {
        statusChanged: false,
        autoLivreMessageSent: false,
        dedupBlocked: false,
      };

      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target) return prev;
        const carrier = prev.carriers.find((c) => c.slug === target.carrierSlug);
        const template = carrier?.apiConfig.autoLivreTemplateAr;
        const tr = applyCarrierStatusTransition(target, nextStatus, source, template);
        resultSummary = {
          statusChanged: tr.statusChanged,
          autoLivreMessageSent: tr.autoLivreMessageSent,
          dedupBlocked: tr.dedupBlocked,
        };

        const nowIso = new Date().toISOString();
        const logEntry: SyncPollLogEntry = {
          id: `sync-${Date.now()}`,
          carrierSlug: target.carrierSlug,
          carrierName: target.carrier,
          timestampIso: nowIso,
          displayTime: formatExactTimestampUtc(nowIso),
          source: source === "AUTO_WEBHOOK" ? "WEBHOOK" : "POLL_5MIN",
          checkedCount: 1,
          changedCount: tr.statusChanged ? 1 : 0,
          autoLivreMessagesSent: tr.autoLivreMessageSent ? 1 : 0,
          dualLivreurAlertsSent: 0,
          dedupBlockedCount: tr.dedupBlocked ? 1 : 0,
          summaryAr: tr.autoLivreMessageSent
            ? `تحديث ${orderId} ➔ Livré: إرسال رسالة الدارجة التلقائية فوراً وتفعيل delivered_notification_sent_at + جاهزية COD 5141.`
            : tr.dedupBlocked
            ? `الطلبية ${orderId} مُرسلة مسبقاً (قفل delivered_notification_sent_at منع التكرار).`
            : tr.statusChanged
            ? `تغيير حالة ${orderId} إلى ${nextStatus} بدون إشعارات مكررة.`
            : `لا يوجد تغيير في حالة ${orderId}.`,
        };

        return {
          ...prev,
          orders: prev.orders.map((o) => (o.id === orderId ? tr.updatedOrder : o)),
          syncLogs: [logEntry, ...prev.syncLogs].slice(0, 40),
        };
      });

      return resultSummary;
    },
    []
  );

  const manualResendLivreMessage = useCallback((orderId: string) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const carrier = prev.carriers.find((c) => c.slug === target.carrierSlug);
      const updated = applyManualLivreResend(
        target,
        carrier?.apiConfig.autoLivreTemplateAr
      );
      const nowIso = new Date().toISOString();
      const logEntry: SyncPollLogEntry = {
        id: `resend-${Date.now()}`,
        carrierSlug: target.carrierSlug,
        carrierName: target.carrier,
        timestampIso: nowIso,
        displayTime: formatExactTimestampUtc(nowIso),
        source: "MANUAL_SYNC",
        checkedCount: 1,
        changedCount: 0,
        autoLivreMessagesSent: 1,
        dualLivreurAlertsSent: 0,
        dedupBlockedCount: 0,
        summaryAr: `إعادة إرسال يدوية لرسالة التسليم (Livré) للطلبية ${orderId} — تم التوثيق في السجل 360°.`,
      };
      return {
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? updated : o)),
        syncLogs: [logEntry, ...prev.syncLogs].slice(0, 40),
      };
    });
  }, []);

  const runCarrierPollCycle = useCallback(
    async (
      carrierSlug?: string,
      simulateLivreOrderId?: string,
      source: "POLL_5MIN" | "MANUAL_SYNC" = "MANUAL_SYNC"
    ) => {
      setIsSyncing(true);
      try {
        const scopedOrders = carrierSlug
          ? state.orders.filter((o) => o.carrierSlug === carrierSlug)
          : state.orders;

        const actionRes = await triggerCarrierPollSyncAction({
          carrierSlug: carrierSlug ?? "all-carriers",
          orderSnapshots: scopedOrders.map((o) => ({
            orderId: o.id,
            currentStatus: o.status,
            alreadyNotifiedLivre: Boolean(o.deliveredNotificationSentAt || o.livreLock),
            notifiedLivreurPhone: o.notifiedLivreurPhone,
          })),
          simulateTransitionToLivreOrderId: simulateLivreOrderId,
        });

        const now = new Date();
        const nowIso = now.toISOString();

        setState((prev) => {
          let changedCount = 0;
          let autoLivreSent = 0;
          let dedupBlocked = 0;
          let nextOrders = prev.orders.map((ord) =>
            evaluateCourierSlaEscalation(ord, now)
          );

          if (actionRes.success && actionRes.data.transitions.length > 0) {
            nextOrders = nextOrders.map((ord) => {
              const match = actionRes.data.transitions.find(
                (t) => t.orderId === ord.id
              );
              if (!match) return ord;
              const carrier = prev.carriers.find(
                (c) => c.slug === ord.carrierSlug
              );
              const tr = applyCarrierStatusTransition(
                ord,
                match.nextStatus,
                "AUTO_POLL_5MIN",
                carrier?.apiConfig.autoLivreTemplateAr,
                now
              );
              if (tr.statusChanged) changedCount += 1;
              if (tr.autoLivreMessageSent) autoLivreSent += 1;
              if (tr.dedupBlocked) dedupBlocked += 1;
              return tr.updatedOrder;
            });
          }

          const carrierObj = prev.carriers.find((c) => c.slug === carrierSlug);
          const logEntry: SyncPollLogEntry = {
            id: `poll-${now.getTime()}`,
            carrierSlug: carrierSlug ?? "all",
            carrierName: carrierObj?.name ?? "جميع شركات التوصيل",
            timestampIso: nowIso,
            displayTime: formatExactTimestampUtc(nowIso),
            source,
            checkedCount: scopedOrders.length,
            changedCount,
            autoLivreMessagesSent: autoLivreSent,
            dualLivreurAlertsSent: 0,
            dedupBlockedCount: dedupBlocked,
            summaryAr:
              changedCount > 0
                ? `فحص ${scopedOrders.length} شحنة: ${changedCount} تحديث حالة • ${autoLivreSent} رسالة Livré • ${dedupBlocked} مكرر محجوب.`
                : `فحص ${scopedOrders.length} شحنة نشطة: لا توجد تغييرات جديدة (0 إشعارات مكررة).`,
          };

          return {
            ...prev,
            orders: nextOrders,
            syncLogs: [logEntry, ...prev.syncLogs].slice(0, 40),
          };
        });
        setSecondsToNextPoll(300);
      } finally {
        setIsSyncing(false);
      }
    },
    [state.orders]
  );

  const createDispatchBl = useCallback(
    async (
      carrierSlug: string,
      orderIds: string[],
      options?: { allowDuplicateOverride?: boolean; overrideReason?: string }
    ): Promise<CreateBlResult> => {
      const carrier = state.carriers.find((c) => c.slug === carrierSlug);
      if (!carrier || orderIds.length === 0) {
        return { ok: false, error: "يرجى تحديد طلبية واحدة على الأقل." };
      }

      const selectedOrders = state.orders.filter(
        (o) => o.carrierSlug === carrierSlug && orderIds.includes(o.id)
      );
      if (selectedOrders.length === 0) {
        return { ok: false, error: "لم يتم العثور على طلبيات صالحة." };
      }

      // Duplicate-dispatch / Duplicate-BL Guard
      const duplicates = selectedOrders.filter((o) => Boolean(o.blRef));
      if (duplicates.length > 0 && !options?.allowDuplicateOverride) {
        return {
          ok: false,
          duplicateOrderIds: duplicates.map((d) => d.id),
          error: `قفل منع تكرار الـ BL: الطلبيات (${duplicates
            .map((d) => `${d.id} → ${d.blRef}`)
            .join(", ")}) لديها BL مسبقاً. فعّل خيار التجاوز الصريح مع ذكر السبب للتوثيق في سجل التدقيق.`,
        };
      }

      const totalCodMad = selectedOrders.reduce((acc, o) => acc + o.price, 0);
      const totalPieces = selectedOrders.reduce(
        (acc, o) => acc + (o.items?.reduce((s, it) => s + it.quantity, 0) ?? 1),
        0
      );

      const res = await dispatchBlBatchAction({
        carrierSlug,
        carrierCode: carrier.code,
        orderIds: selectedOrders.map((o) => o.id),
        totalCodMad,
        totalPieces,
        feePerOrderMad: carrier.defaultFeeMad,
        allowDuplicateOverride: options?.allowDuplicateOverride,
        overrideReason: options?.overrideReason,
      });

      if (!res.success) {
        return { ok: false, error: res.error };
      }

      const overrideEntries: BlOverrideAuditEntry[] =
        duplicates.length > 0 && options?.allowDuplicateOverride
          ? duplicates.map((d) => ({
              blRef: res.data.blRef,
              orderId: d.id,
              reason: options.overrideReason?.trim() || "إعادة إرسال وتحديث BL بطلب الإدارة",
              overriddenBy: "Widad Belaaissoui",
              timestampIso: res.data.createdAtIso,
            }))
          : [];

      const newBl: CarrierDispatchBL = {
        blRef: res.data.blRef,
        carrierSlug,
        carrierName: carrier.name,
        createdAtIso: res.data.createdAtIso,
        displayDate: formatExactTimestampUtc(res.data.createdAtIso),
        orderIds: selectedOrders.map((o) => o.id),
        totalPieces,
        totalCodMad: res.data.totalCodMad,
        totalCarrierFeesMad: res.data.totalCarrierFeesMad,
        netRemittanceMad: res.data.netRemittanceMad,
        status: "DISPATCHED",
        createdBy: "Widad Belaaissoui",
        overrideAudit: overrideEntries.length > 0 ? overrideEntries : undefined,
      };

      setState((prev) => ({
        ...prev,
        dispatchBls: [newBl, ...prev.dispatchBls],
        orders: prev.orders.map((o) => {
          if (!orderIds.includes(o.id)) return o;
          const matchingOverride = overrideEntries.find((ov) => ov.orderId === o.id);
          return {
            ...o,
            blRef: newBl.blRef,
            dispatchedToCarrier: true,
            blOverrideAudit: matchingOverride
              ? [...(o.blOverrideAudit ?? []), matchingOverride]
              : o.blOverrideAudit,
          };
        }),
      }));

      return { ok: true, bl: newBl };
    },
    [state.carriers, state.orders]
  );

  const markTicketsPrinted = useCallback((orderIds: string[]) => {
    const stamp = formatExactTimestampUtc(new Date().toISOString());
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        orderIds.includes(o.id) ? { ...o, ticketPrintedAt: stamp } : o
      ),
    }));
  }, []);

  // 5-minute automatic polling timer + 1s visual countdown
  useEffect(() => {
    if (!state.globalPollingEnabled) return;
    const countdown = window.setInterval(() => {
      setSecondsToNextPoll((prev) => (prev <= 1 ? 300 : prev - 1));
    }, 1000);
    const poller = window.setInterval(() => {
      void runCarrierPollCycle(undefined, undefined, "POLL_5MIN");
    }, FIVE_MINUTES_MS);

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(poller);
    };
  }, [state.globalPollingEnabled, runCarrierPollCycle]);

  return {
    carriers: state.carriers,
    orders: state.orders,
    dispatchBls: state.dispatchBls,
    syncLogs: state.syncLogs,
    globalPollingEnabled: state.globalPollingEnabled,
    secondsToNextPoll,
    isSyncing,
    addCarrier,
    updateCarrierApiConfig,
    toggleGlobalPolling,
    assignLivreurPhoneWithDualAlert,
    transitionOrderStatus,
    manualResendLivreMessage,
    runCarrierPollCycle,
    createDispatchBl,
    markTicketsPrinted,
  };
}
