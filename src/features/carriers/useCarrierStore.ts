"use client";

import { useCallback, useEffect, useState } from "react";
import type { MoroccanOrderStatus } from "@/types/orders";
import type {
  AddCarrierInput,
  CarrierApiConfig,
  CarrierDispatchBL,
  CarrierOrderRecord,
  CarrierProfile,
  SyncPollLogEntry,
} from "./types";
import {
  applyCarrierStatusTransition,
  applyManualLivreResend,
  createCarrierProfileFromInput,
  DEFAULT_CARRIERS,
  FIVE_MINUTES_MS,
  INITIAL_CARRIER_ORDERS,
  INITIAL_DISPATCH_BLS,
  INITIAL_SYNC_LOGS,
} from "./carrier-sync-engine";
import { dispatchBlBatchAction, triggerCarrierPollSyncAction } from "./actions";

const STORAGE_KEY = "mlahfna_carriers_workspace_v1";

interface PersistedCarrierState {
  carriers: CarrierProfile[];
  orders: CarrierOrderRecord[];
  dispatchBls: CarrierDispatchBL[];
  syncLogs: SyncPollLogEntry[];
  globalPollingEnabled: boolean;
}

function readPersistedState(): PersistedCarrierState {
  if (typeof window === "undefined") {
    return {
      carriers: DEFAULT_CARRIERS,
      orders: INITIAL_CARRIER_ORDERS,
      dispatchBls: INITIAL_DISPATCH_BLS,
      syncLogs: INITIAL_SYNC_LOGS,
      globalPollingEnabled: true,
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        carriers: DEFAULT_CARRIERS,
        orders: INITIAL_CARRIER_ORDERS,
        dispatchBls: INITIAL_DISPATCH_BLS,
        syncLogs: INITIAL_SYNC_LOGS,
        globalPollingEnabled: true,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedCarrierState>;
    return {
      carriers: parsed.carriers && parsed.carriers.length > 0 ? parsed.carriers : DEFAULT_CARRIERS,
      orders: parsed.orders && parsed.orders.length > 0 ? parsed.orders : INITIAL_CARRIER_ORDERS,
      dispatchBls: parsed.dispatchBls ?? INITIAL_DISPATCH_BLS,
      syncLogs: parsed.syncLogs ?? INITIAL_SYNC_LOGS,
      globalPollingEnabled: parsed.globalPollingEnabled ?? true,
    };
  } catch {
    return {
      carriers: DEFAULT_CARRIERS,
      orders: INITIAL_CARRIER_ORDERS,
      dispatchBls: INITIAL_DISPATCH_BLS,
      syncLogs: INITIAL_SYNC_LOGS,
      globalPollingEnabled: true,
    };
  }
}

export function useCarrierStore() {
  const [state, setState] = useState<PersistedCarrierState>(readPersistedState);
  const [secondsToNextPoll, setSecondsToNextPoll] = useState<number>(300);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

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

  const transitionOrderStatus = useCallback(
    (
      orderId: string,
      nextStatus: MoroccanOrderStatus,
      source: "AUTO_POLL_5MIN" | "AUTO_WEBHOOK" = "AUTO_WEBHOOK"
    ) => {
      let resultSummary: {
        statusChanged: boolean;
        autoLivreMessageSent: boolean;
        dedupBlocked: boolean;
      } = { statusChanged: false, autoLivreMessageSent: false, dedupBlocked: false };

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

        const now = new Date();
        const logEntry: SyncPollLogEntry = {
          id: `sync-${now.getTime()}`,
          carrierSlug: target.carrierSlug,
          carrierName: target.carrier,
          timestampIso: now.toISOString(),
          displayTime: now.toLocaleString("fr-FR", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }),
          source: source === "AUTO_WEBHOOK" ? "WEBHOOK" : "POLL_5MIN",
          checkedCount: 1,
          changedCount: tr.statusChanged ? 1 : 0,
          autoLivreMessagesSent: tr.autoLivreMessageSent ? 1 : 0,
          dedupBlockedCount: tr.dedupBlocked ? 1 : 0,
          summaryAr: tr.autoLivreMessageSent
            ? `تحديث ${orderId} ➔ Livré: تم إرسال رسالة العميل التلقائية فوراً وتفعيل قفل منع التكرار + تجهيز تسوية COD 5141.`
            : tr.dedupBlocked
            ? `الطلبية ${orderId} مرسلة مسبقاً (قفل منع التكرار منع إرسال رسالة مزدوجة).`
            : tr.statusChanged
            ? `تغيير حالة ${orderId} إلى ${nextStatus} بدون إرسال إشعارات مكررة.`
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
      const updated = applyManualLivreResend(target, carrier?.apiConfig.autoLivreTemplateAr);
      const now = new Date();
      const logEntry: SyncPollLogEntry = {
        id: `resend-${now.getTime()}`,
        carrierSlug: target.carrierSlug,
        carrierName: target.carrier,
        timestampIso: now.toISOString(),
        displayTime: now.toLocaleString("fr-FR", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
        source: "MANUAL_SYNC",
        checkedCount: 1,
        changedCount: 0,
        autoLivreMessagesSent: 1,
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
            alreadyNotifiedLivre: Boolean(o.livreLock),
          })),
          simulateTransitionToLivreOrderId: simulateLivreOrderId,
        });

        const now = new Date();
        const displayTime = now.toLocaleString("fr-FR", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        });

        setState((prev) => {
          let changedCount = 0;
          let autoLivreSent = 0;
          let dedupBlocked = 0;
          let nextOrders = prev.orders;

          if (actionRes.success && actionRes.data.transitions.length > 0) {
            nextOrders = prev.orders.map((ord) => {
              const match = actionRes.data.transitions.find((t) => t.orderId === ord.id);
              if (!match) return ord;
              const carrier = prev.carriers.find((c) => c.slug === ord.carrierSlug);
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
            timestampIso: now.toISOString(),
            displayTime,
            source,
            checkedCount: scopedOrders.length,
            changedCount,
            autoLivreMessagesSent: autoLivreSent,
            dedupBlockedCount: dedupBlocked,
            summaryAr:
              changedCount > 0
                ? `فحص ${scopedOrders.length} شحنة: ${changedCount} تحديث حالة • ${autoLivreSent} رسالة Livré تلقائية • ${dedupBlocked} مكرر محجوب.`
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
    async (carrierSlug: string, orderIds: string[]) => {
      const carrier = state.carriers.find((c) => c.slug === carrierSlug);
      if (!carrier || orderIds.length === 0) return null;

      const selectedOrders = state.orders.filter(
        (o) => o.carrierSlug === carrierSlug && orderIds.includes(o.id)
      );
      if (selectedOrders.length === 0) return null;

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
      });

      if (!res.success) return null;

      const newBl: CarrierDispatchBL = {
        blRef: res.data.blRef,
        carrierSlug,
        carrierName: carrier.name,
        createdAtIso: res.data.createdAtIso,
        displayDate: res.data.displayDate,
        orderIds: selectedOrders.map((o) => o.id),
        totalPieces,
        totalCodMad: res.data.totalCodMad,
        totalCarrierFeesMad: res.data.totalCarrierFeesMad,
        netRemittanceMad: res.data.netRemittanceMad,
        status: "DISPATCHED",
        createdBy: "Widad Belaaissoui",
      };

      setState((prev) => ({
        ...prev,
        dispatchBls: [newBl, ...prev.dispatchBls],
        orders: prev.orders.map((o) =>
          orderIds.includes(o.id)
            ? { ...o, blRef: newBl.blRef, dispatchedToCarrier: true }
            : o
        ),
      }));

      return newBl;
    },
    [state.carriers, state.orders]
  );

  const markTicketsPrinted = useCallback((orderIds: string[]) => {
    const stamp = new Date().toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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
    transitionOrderStatus,
    manualResendLivreMessage,
    runCarrierPollCycle,
    createDispatchBl,
    markTicketsPrinted,
  };
}
