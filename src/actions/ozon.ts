"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  addOzonParcel,
  addParcelInputSchema,
  trackOzonParcelsBulk,
  executeFourStepBlWorkflow,
  type AddParcelResult,
  type TrackingStatusItem,
  type DeliveryNotePdfLinks,
} from "@/lib/ozon/client";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Module A Server Action: Automated Parcel Dispatch + Stock Deduction
 */
export async function dispatchOzonParcelAction(
  input: unknown
): Promise<ActionResult<AddParcelResult>> {
  const parsed = addParcelInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues.map((i) => i.message).join(", "),
    };
  }

  try {
    const dispatchResult = await addOzonParcel(parsed.data);

    // Deduct FIFO stock batches in PostgreSQL if matching SKU exists
    try {
      await prisma.$transaction(async (tx) => {
        for (const item of parsed.data.items) {
          const batch = await tx.fifoBatch.findFirst({
            where: {
              remainingQty: { gte: item.qty },
              variant: { sku: item.sku },
            },
            orderBy: { receivedAt: "asc" },
            select: { id: true },
          });

          if (batch) {
            await tx.fifoBatch.update({
              where: { id: batch.id },
              data: { remainingQty: { decrement: item.qty } },
            });
          }
        }
      });
    } catch (stockErr) {
      console.error("[Ozon Dispatch Stock Sync]:", stockErr);
    }

    return { success: true, data: dispatchResult };
  } catch (err) {
    console.error("[dispatchOzonParcelAction]:", err);
    return {
      success: false,
      error: "Échec de l'expédition Ozon Express. Veuillez réessayer.",
    };
  }
}

const bulkTrackingSchema = z.object({
  trackingNumbers: z.array(z.string().min(3)).min(1).max(100),
});

/**
 * Module B Server Action: Bulk Tracking & Status Sync
 */
export async function syncOzonBulkTrackingAction(
  input: unknown
): Promise<ActionResult<TrackingStatusItem[]>> {
  const parsed = bulkTrackingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Liste de numéros de suivi invalide.",
    };
  }

  try {
    const statuses = await trackOzonParcelsBulk(parsed.data.trackingNumbers);

    // Sync matched orders in DB
    try {
      await prisma.$transaction(async (tx) => {
        for (const item of statuses) {
          const order = await tx.order.findFirst({
            where: {
              OR: [
                { carrierTrackingRef: item.trackingNumber },
                { trackingCode: item.trackingNumber },
              ],
            },
            select: { id: true },
          });

          if (order) {
            await tx.order.update({
              where: { id: order.id },
              data: {
                status: item.ozonStatus.internalStatus,
                ...(item.ozonStatus.paymentStatus
                  ? { paymentStatus: item.ozonStatus.paymentStatus }
                  : {}),
              },
            });
          }
        }
      });
    } catch (syncErr) {
      console.error("[Ozon Bulk Sync DB]:", syncErr);
    }

    return { success: true, data: statuses };
  } catch (err) {
    console.error("[syncOzonBulkTrackingAction]:", err);
    return {
      success: false,
      error: "Impossible de synchroniser le tracking Ozon Express.",
    };
  }
}

const blWorkflowSchema = z.object({
  codes: z.array(z.string().min(3)).min(1).max(100),
});

/**
 * Module C Server Action: 4-Step Bon de Livraison (BL) Automation Workflow
 */
export async function runFourStepBlWorkflowAction(
  input: unknown
): Promise<ActionResult<DeliveryNotePdfLinks>> {
  const parsed = blWorkflowSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Veuillez sélectionner au moins un code colis valide.",
    };
  }

  try {
    const blLinks = await executeFourStepBlWorkflow(parsed.data.codes);
    return { success: true, data: blLinks };
  } catch (err) {
    console.error("[runFourStepBlWorkflowAction]:", err);
    return {
      success: false,
      error: "Échec de la génération du Bon de Livraison (BL) Ozon Express.",
    };
  }
}
