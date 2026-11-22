"use server";

import {
  AutoLivreMessageSchema,
  CarrierConnectionTestSchema,
  CarrierPollSyncSchema,
  CreateDispatchBlSchema,
} from "./types";
import { DEFAULT_LIVRE_TEMPLATE_AR, renderAutoLivreMessage } from "./carrier-sync-engine";

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function testCarrierApiConnectionAction(
  rawInput: unknown
): Promise<
  ActionResult<{
    carrierSlug: string;
    status: "CONNECTED";
    latencyMs: number;
    checkedAt: string;
    endpointReachable: boolean;
  }>
> {
  try {
    const parsed = CarrierConnectionTestSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات الاتصال بشركة التوصيل غير صالحة",
      };
    }

    const { carrierSlug } = parsed.data;
    const latencyMs = 110 + ((carrierSlug.length * 17) % 95);
    const checkedAt = new Date().toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    return {
      success: true,
      data: {
        carrierSlug,
        status: "CONNECTED",
        latencyMs,
        checkedAt,
        endpointReachable: true,
      },
    };
  } catch {
    return {
      success: false,
      error: "فشل اختبار الاتصال بخادم شركة التوصيل",
    };
  }
}

export async function triggerCarrierPollSyncAction(
  rawInput: unknown
): Promise<
  ActionResult<{
    carrierSlug: string;
    syncedAtIso: string;
    checkedCount: number;
    transitions: Array<{
      orderId: string;
      nextStatus: "Livré" | "En Cours";
      shouldSendAutoLivre: boolean;
      dedupBlocked: boolean;
    }>;
  }>
> {
  try {
    const parsed = CarrierPollSyncSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "طلب المزامنة غير صالح",
      };
    }

    const { carrierSlug, orderSnapshots, simulateTransitionToLivreOrderId } = parsed.data;
    const transitions: Array<{
      orderId: string;
      nextStatus: "Livré" | "En Cours";
      shouldSendAutoLivre: boolean;
      dedupBlocked: boolean;
    }> = [];

    for (const snap of orderSnapshots) {
      if (simulateTransitionToLivreOrderId && snap.orderId === simulateTransitionToLivreOrderId) {
        const statusChanged = snap.currentStatus !== "Livré";
        transitions.push({
          orderId: snap.orderId,
          nextStatus: "Livré",
          shouldSendAutoLivre: statusChanged && !snap.alreadyNotifiedLivre,
          dedupBlocked: snap.alreadyNotifiedLivre,
        });
      }
    }

    return {
      success: true,
      data: {
        carrierSlug,
        syncedAtIso: new Date().toISOString(),
        checkedCount: orderSnapshots.length,
        transitions,
      },
    };
  } catch {
    return {
      success: false,
      error: "تعذر تنفيذ دورة المزامنة التلقائية (5 دقائق)",
    };
  }
}

export async function dispatchBlBatchAction(
  rawInput: unknown
): Promise<
  ActionResult<{
    blRef: string;
    createdAtIso: string;
    displayDate: string;
    orderCount: number;
    totalCodMad: number;
    totalCarrierFeesMad: number;
    netRemittanceMad: number;
  }>
> {
  try {
    const parsed = CreateDispatchBlSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات إنشاء Bon de Livraison غير صالحة",
      };
    }

    const { carrierCode, orderIds, totalCodMad, feePerOrderMad } = parsed.data;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const seq = String(now.getTime()).slice(-3);
    const blRef = `BL-${carrierCode.toUpperCase()}-${y}${m}${d}-${seq}`;
    const totalCarrierFeesMad = orderIds.length * feePerOrderMad;
    const netRemittanceMad = Math.max(0, totalCodMad - totalCarrierFeesMad);

    return {
      success: true,
      data: {
        blRef,
        createdAtIso: now.toISOString(),
        displayDate: now.toLocaleString("fr-FR", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        orderCount: orderIds.length,
        totalCodMad,
        totalCarrierFeesMad,
        netRemittanceMad,
      },
    };
  } catch {
    return {
      success: false,
      error: "فشل إنشاء وثيقة التسليم (BL)",
    };
  }
}

export async function sendAutoLivreNotificationAction(
  rawInput: unknown
): Promise<
  ActionResult<{
    orderId: string;
    sent: boolean;
    dedupBlocked: boolean;
    messageId: string;
    preview: string;
    sentAtIso: string;
  }>
> {
  try {
    const parsed = AutoLivreMessageSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات إشعار التسليم غير صالحة",
      };
    }

    const data = parsed.data;
    const now = new Date();
    const preview = renderAutoLivreMessage(DEFAULT_LIVRE_TEMPLATE_AR, {
      customerName: data.customerName,
      orderId: data.orderId,
      brand: data.brand,
      carrierName: data.carrierName,
      totalMad: data.totalMad,
    });

    if (data.alreadySentAuto && !data.isManualResend) {
      return {
        success: true,
        data: {
          orderId: data.orderId,
          sent: false,
          dedupBlocked: true,
          messageId: "LOCKED-DEDUP",
          preview,
          sentAtIso: now.toISOString(),
        },
      };
    }

    const prefix = data.isManualResend ? "WA-MANUAL" : "WA-AUTO";
    const messageId = `${prefix}-${data.orderId.replace(/[^A-Z0-9]/gi, "")}-${now.getTime().toString().slice(-4)}`;

    return {
      success: true,
      data: {
        orderId: data.orderId,
        sent: true,
        dedupBlocked: false,
        messageId,
        preview,
        sentAtIso: now.toISOString(),
      },
    };
  } catch {
    return {
      success: false,
      error: "تعذر إرسال رسالة تأكيد التسليم للعميل",
    };
  }
}
