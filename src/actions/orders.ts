"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import type {
  BrandEnum,
  OrderStatus,
} from "@/generated/prisma/enums";

// ============================================================================
// PHONE NORMALIZATION HELPER (Moroccan standard +212)
// ============================================================================
function normalizeMoroccanPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("212")) {
    return `+${digits}`;
  }
  if (digits.startsWith("0")) {
    return `+212${digits.slice(1)}`;
  }
  if (digits.length === 9) {
    return `+212${digits}`;
  }
  return `+${digits}`;
}

// ============================================================================
// ZOD INPUT SCHEMAS
// ============================================================================

export const CreateOrderInputSchema = z.object({
  brand: z.enum([
    "MLAHFNA",
    "MUQAM",
    "LE_REEM",
    "SABR",
    "ARZI",
    "DOU",
    "CERVID",
  ] as const),
  stockLocationId: z.string().min(1, "Emplacement de stock requis"),
  customer: z.object({
    fullName: z.string().min(2, "Nom du client requis"),
    phone: z.string().min(8, "Numéro de téléphone valide requis"),
    secondaryPhone: z.string().optional().nullable(),
    city: z.string().min(2, "Ville requise"),
    address: z.string().min(3, "Adresse complète requise"),
    gpsLat: z.number().optional().nullable(),
    gpsLng: z.number().optional().nullable(),
    locationNotes: z.string().optional().nullable(),
    customerType: z.enum(["RETAIL", "WHOLESALE_MERCHANT", "FACTORY"]).default("RETAIL"),
    iceNumber: z.string().optional().nullable(),
  }),
  items: z.array(
    z.object({
      variantId: z.string().optional().nullable(),
      sku: z.string().min(1, "SKU requis"),
      productName: z.string().min(1, "Désignation requise"),
      qty: z.number().int().positive("La quantité doit être positive"),
      unitPriceMAD: z.number().nonnegative(),
      unitCogsMAD: z.number().nonnegative(),
    })
  ).min(1, "Au moins un article est requis"),
  carrier: z.enum([
    "OZON_EXPRESS",
    "AMANA",
    "SPEEDAF",
    "ONCF_EXPRESS",
    "MLAHFNA_FLEET",
  ] as const).default("MLAHFNA_FLEET"),
  shippingFeeMAD: z.number().nonnegative().default(0),
  closerCommissionMAD: z.number().nonnegative().default(20),
  managerOverride: z.boolean().default(false),
});

export type CreateOrderInput = z.input<typeof CreateOrderInputSchema>;

export const ScanQrOrderInputSchema = z.object({
  qrTokenOrTracking: z.string().min(1, "Code QR ou Réf de suivi requis"),
  targetStage: z.enum([
    "PACK_VERIFY",
    "DRIVER_HANDOVER",
    "DELIVERY_CONFIRM",
    "RETURN_INTAKE",
  ] as const),
  packingClipId: z.string().optional().nullable(),
  driverName: z.string().optional().nullable(),
  driverPhone: z.string().optional().nullable(),
  carrier: z.enum([
    "OZON_EXPRESS",
    "AMANA",
    "SPEEDAF",
    "ONCF_EXPRESS",
    "MLAHFNA_FLEET",
  ] as const).optional().nullable(),
  deviceInfo: z.string().optional().nullable(),
});

export type ScanQrOrderInput = z.infer<typeof ScanQrOrderInputSchema>;

// ============================================================================
// 1. RECALCULATE CUSTOMER RISK SCORE
// ============================================================================
export async function recalculateCustomerRisk(customerId: string) {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: {
      id: true,
      totalOrders: true,
      deliveredCount: true,
      returnedCount: true,
      unpaidLcnBalanceMAD: true,
    },
  });

  if (!customer) return;

  const total = Math.max(customer.totalOrders, 1);
  const rawRatio = (customer.returnedCount / total) * 100;
  const lcnPenalty = Number(customer.unpaidLcnBalanceMAD) > 0 ? 25 : 0;
  const finalScore = Math.min(100, Math.round(rawRatio + lcnPenalty));

  let tier: "VIP" | "LOW" | "MEDIUM" | "HIGH" | "BLACKLISTED" = "LOW";
  if (finalScore > 50) {
    tier = "BLACKLISTED";
  } else if (finalScore > 25) {
    tier = "HIGH";
  } else if (finalScore > 10) {
    tier = "MEDIUM";
  } else if (customer.deliveredCount >= 3) {
    tier = "VIP";
  } else {
    tier = "LOW";
  }

  await prisma.customer.update({
    where: { id: customerId },
    data: {
      riskScore: finalScore,
      riskTier: tier,
    },
  });
}

// ============================================================================
// 2. CREATE ORDER ACTION (Atomic Transaction)
// ============================================================================
export async function createOrderAction(rawInput: CreateOrderInput) {
  try {
    const parsed = CreateOrderInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Données invalides",
      };
    }

    const input = parsed.data;
    const normalizedPhone = normalizeMoroccanPhone(input.customer.phone);

    // Verify stock location
    const stockLoc = await prisma.stockLocation.findUnique({
      where: { id: input.stockLocationId },
    });
    if (!stockLoc) {
      return {
        success: false,
        error: "Emplacement de stock introuvable",
      };
    }

    // Step A: Check or upsert Customer
    let customer = await prisma.customer.findFirst({
      where: {
        OR: [
          { phone: normalizedPhone },
          { phone: input.customer.phone },
        ],
      },
    });

    if (customer) {
      // Risk & Blacklist check
      if (customer.riskTier === "BLACKLISTED" && !input.managerOverride) {
        return {
          success: false,
          error: `Client sur liste noire (Taux de retour: ${customer.riskScore}%). Dérogation manager requise.`,
          code: "CUSTOMER_BLACKLISTED",
        };
      }

      if (Number(customer.unpaidLcnBalanceMAD) > 0 && !input.managerOverride) {
        return {
          success: false,
          error: `Client avec impayé LCN de ${Number(customer.unpaidLcnBalanceMAD).toLocaleString()} MAD. Dérogation requise.`,
          code: "CUSTOMER_UNPAID_LCN",
        };
      }

      // Update customer info & increment total orders
      customer = await prisma.customer.update({
        where: { id: customer.id },
        data: {
          fullName: input.customer.fullName,
          city: input.customer.city,
          address: input.customer.address,
          secondaryPhone: input.customer.secondaryPhone || customer.secondaryPhone,
          gpsLat: input.customer.gpsLat ?? customer.gpsLat,
          gpsLng: input.customer.gpsLng ?? customer.gpsLng,
          iceNumber: input.customer.iceNumber || customer.iceNumber,
          totalOrders: { increment: 1 },
        },
      });
    } else {
      // Create new customer
      customer = await prisma.customer.create({
        data: {
          fullName: input.customer.fullName,
          phone: normalizedPhone,
          secondaryPhone: input.customer.secondaryPhone,
          city: input.customer.city,
          address: input.customer.address,
          gpsLat: input.customer.gpsLat,
          gpsLng: input.customer.gpsLng,
          locationNotes: input.customer.locationNotes,
          customerType: input.customer.customerType,
          iceNumber: input.customer.iceNumber,
          totalOrders: 1,
          riskTier: "LOW",
          riskScore: 0,
        },
      });
    }

    // Step B: Calculate financial totals & Tiered Pricing
    const totalQty = input.items.reduce((s, it) => s + it.qty, 0);
    let tierDiscountPercent = 0;
    if (input.customer.customerType === "FACTORY" || totalQty >= 25) {
      tierDiscountPercent = 0.25; // 25% Factory/Roll tier
    } else if (input.customer.customerType === "WHOLESALE_MERCHANT" || totalQty >= 10) {
      tierDiscountPercent = 0.15; // 15% Wholesale tier
    } else if (totalQty >= 2) {
      tierDiscountPercent = 0.05; // 5% Retail tier (>=2 pcs)
    }

    const subtotalMAD = input.items.reduce(
      (sum, it) => sum + it.qty * it.unitPriceMAD,
      0
    );
    const discountMAD = Number((subtotalMAD * tierDiscountPercent).toFixed(2));
    const itemsTotal = subtotalMAD - discountMAD;
    const cogsTotal = input.items.reduce(
      (sum, it) => sum + it.qty * it.unitCogsMAD,
      0
    );
    const codAmount = itemsTotal + input.shippingFeeMAD;
    const packagingCost = 15; // 15 MAD Packaging BOM (Carton, thermal label, security tape)
    const carrierCommission = input.carrier === "MLAHFNA_FLEET" ? 20 : 35;
    const netProfit = codAmount - cogsTotal - input.shippingFeeMAD - packagingCost - carrierCommission - input.closerCommissionMAD;

    // Generate unique codes
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderNumber = `CMD-${dateStr}-${randomHex}`;
    const trackingCode = `MLH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Step C: Atomic Transaction
    const newOrder = await prisma.$transaction(async (tx) => {
      // Allocate FIFO Batches for items
      const itemsToCreate = [];
      for (const it of input.items) {
        const oldestBatch = await tx.fifoBatch.findFirst({
          where: {
            stockLocationId: stockLoc.id,
            sku: it.sku,
            remainingQty: { gt: 0 },
            qcAbarVerified: true,
          },
          orderBy: { receivedAt: "asc" },
        });

        const effectiveCogs = oldestBatch ? Number(oldestBatch.unitCogsMAD) : it.unitCogsMAD;
        if (oldestBatch) {
          await tx.fifoBatch.update({
            where: { id: oldestBatch.id },
            data: { remainingQty: { decrement: Math.min(oldestBatch.remainingQty, it.qty) } },
          });
        }

        itemsToCreate.push({
          variantId: it.variantId,
          sku: it.sku,
          productName: it.productName,
          qty: it.qty,
          unitPriceMAD: Number((it.unitPriceMAD * (1 - tierDiscountPercent)).toFixed(2)),
          unitCogsMAD: effectiveCogs,
          fifoBatchId: oldestBatch?.id ?? null,
          reservationState: "RESERVED" as const,
        });
      }

      // Create Order
      const order = await tx.order.create({
        data: {
          orderNumber,
          trackingCode,
          brand: input.brand,
          channel: "COD_ECOM",
          customerId: customer.id,
          stockLocationId: stockLoc.id,
          status: "A_CONFIRMER",
          paymentStatus: "NON_PAYE",
          subtotalMAD,
          discountMAD,
          codAmountMAD: codAmount,
          shippingFeeMAD: input.shippingFeeMAD,
          carrierCommissionMAD: carrierCommission,
          packagingCostMAD: packagingCost,
          closerCommissionMAD: input.closerCommissionMAD,
          netProfitMAD: netProfit,
          carrier: input.carrier,
          items: {
            create: itemsToCreate,
          },
          cashBarrierLogs: {
            create: {
              stage: "STAGE_1_CLIENT_PAID",
              amountMAD: codAmount,
              referenceRef: "CMD_CREATION_PENDING",
            },
          },
        },
        include: {
          items: true,
          customer: true,
        },
      });

      // Create Stock Movement: RESERVE
      for (const item of input.items) {
        await tx.stockMovement.create({
          data: {
            stockLocationId: stockLoc.id,
            orderId: order.id,
            sku: item.sku,
            variantId: item.variantId,
            type: "RESERVE",
            qtyDelta: item.qty,
            note: `Réservation commande ${order.orderNumber}`,
          },
        });
      }

      return order;
    });

    revalidatePath("/orders");
    revalidatePath("/customers");

    return {
      success: true,
      data: {
        orderId: newOrder.id,
        orderNumber: newOrder.orderNumber,
        trackingCode: newOrder.trackingCode,
        qrToken: newOrder.qrToken,
      },
    };
  } catch (error) {
    console.error("createOrderAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur interne lors de la création de commande",
    };
  }
}

// ============================================================================
// 3. SCAN QR ORDER ACTION (Warehouse Scan-to-Pack, Handover, Return Intake)
// ============================================================================
export async function scanQrOrderAction(rawInput: ScanQrOrderInput) {
  try {
    const parsed = ScanQrOrderInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Paramètres de scan invalides",
      };
    }

    const { qrTokenOrTracking, targetStage, packingClipId, driverName, driverPhone, carrier, deviceInfo } = parsed.data;

    const order = await prisma.order.findFirst({
      where: {
        OR: [
          { qrToken: qrTokenOrTracking },
          { trackingCode: qrTokenOrTracking },
          { orderNumber: qrTokenOrTracking },
        ],
      },
      include: {
        items: true,
        customer: true,
        stockLocation: true,
      },
    });

    if (!order) {
      return {
        success: false,
        error: "Commande introuvable avec ce code QR ou Réf de suivi",
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. PACK_VERIFY (CONFIRME / A_CONFIRMER -> EMBALLE)
      if (targetStage === "PACK_VERIFY") {
        if (order.status === "EMBALLE" || order.status === "EN_COURS" || order.status === "LIVRE") {
          return {
            alreadyPacked: true,
            order,
            message: `Cette commande est déjà emballée (Statut: ${order.status})`,
          };
        }

        // Update items to DEDUCTED
        await tx.orderItem.updateMany({
          where: { orderId: order.id },
          data: { reservationState: "DEDUCTED" },
        });

        // Stock movement: DEDUCT_SALE for items
        for (const item of order.items) {
          await tx.stockMovement.create({
            data: {
              stockLocationId: order.stockLocationId,
              orderId: order.id,
              sku: item.sku,
              variantId: item.variantId,
              type: "DEDUCT_SALE",
              qtyDelta: -item.qty,
              note: `Déduction Scan-to-Pack commande ${order.orderNumber}`,
            },
          });
        }

        // Deduct Packaging BOM (Carton, Thermal Label, Tape)
        await tx.stockMovement.create({
          data: {
            stockLocationId: order.stockLocationId,
            orderId: order.id,
            sku: "BOM-PACK-STANDARD",
            type: "DEDUCT_PACKAGING",
            qtyDelta: -1,
            note: `Déduction kit emballage carton & étiquette thermique 100x150mm`,
          },
        });

        // Update Order
        const updated = await tx.order.update({
          where: { id: order.id },
          data: {
            status: "EMBALLE",
            packedAt: new Date(),
            packingClipId: packingClipId || order.packingClipId,
          },
        });

        // Log QR Scan Event
        await tx.qrScanEvent.create({
          data: {
            orderId: order.id,
            scanStage: "PACK_VERIFY",
            deviceInfo: deviceInfo || "USB/Webcam Scanner",
          },
        });

        return { success: true, order: updated, stage: "EMBALLE" };
      }

      // 2. DRIVER_HANDOVER (EMBALLE -> EN_COURS)
      if (targetStage === "DRIVER_HANDOVER") {
        const updated = await tx.order.update({
          where: { id: order.id },
          data: {
            status: "EN_COURS",
            shippedAt: new Date(),
            carrier: carrier || order.carrier,
            driverName: driverName || order.driverName,
            driverPhone: driverPhone || order.driverPhone,
          },
        });

        await tx.qrScanEvent.create({
          data: {
            orderId: order.id,
            scanStage: "DRIVER_HANDOVER",
            deviceInfo: deviceInfo || "Handover Gate Terminal",
          },
        });

        await tx.codCashBarrierLog.create({
          data: {
            orderId: order.id,
            stage: "STAGE_2_LIVREUR_HELD",
            amountMAD: order.codAmountMAD,
            referenceRef: driverName ? `Livreur: ${driverName}` : "Remise transporteur",
          },
        });

        return { success: true, order: updated, stage: "EN_COURS" };
      }

      // 3. RETURN_INTAKE (-> RETOURNE)
      if (targetStage === "RETURN_INTAKE") {
        const updated = await tx.order.update({
          where: { id: order.id },
          data: {
            status: "RETOURNE",
          },
        });

        // Move items to Quarantine
        for (const item of order.items) {
          await tx.orderItem.update({
            where: { id: item.id },
            data: { reservationState: "QUARANTINED" },
          });

          await tx.quarantineAudit.create({
            data: {
              orderId: order.id,
              orderItemId: item.id,
              sku: item.sku,
              variantId: item.variantId,
              qty: item.qty,
              condition: "PENDING",
              notes: "Retour réceptionné au quai WMS - En attente d'audit conformité",
            },
          });

          await tx.stockMovement.create({
            data: {
              stockLocationId: order.stockLocationId,
              orderId: order.id,
              sku: item.sku,
              type: "QUARANTINE_IN",
              qtyDelta: item.qty,
              note: `Mise en quarantaine suite retour commande ${order.orderNumber}`,
            },
          });
        }

        // Increment customer returnedCount
        await tx.customer.update({
          where: { id: order.customerId },
          data: { returnedCount: { increment: 1 } },
        });

        await tx.qrScanEvent.create({
          data: {
            orderId: order.id,
            scanStage: "RETURN_INTAKE",
            deviceInfo: deviceInfo || "Returns Intake Desk",
          },
        });

        return { success: true, order: updated, stage: "RETOURNE" };
      }

      return { success: false, error: "Étape de scan non supportée" };
    });

    // Run risk recalculation asynchronously if return intake
    if (targetStage === "RETURN_INTAKE") {
      await recalculateCustomerRisk(order.customerId);
    }

    revalidatePath("/orders");
    revalidatePath("/wms");
    revalidatePath(`/track/${order.qrToken}`);

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("scanQrOrderAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur lors du scan QR",
    };
  }
}

// ============================================================================
// 4. RESOLVE QUARANTINE ACTION (Return Audit)
// ============================================================================
export async function resolveQuarantineAction(input: {
  auditId: string;
  condition: "INTACT" | "DAMAGED" | "CARRIER_LOST";
  notes?: string;
}) {
  try {
    const audit = await prisma.quarantineAudit.findUnique({
      where: { id: input.auditId },
      include: {
        order: true,
        orderItem: true,
      },
    });

    if (!audit) {
      return { success: false, error: "Dossier de quarantaine introuvable" };
    }

    await prisma.$transaction(async (tx) => {
      await tx.quarantineAudit.update({
        where: { id: audit.id },
        data: {
          condition: input.condition,
          notes: input.notes || audit.notes,
          resolvedAt: new Date(),
        },
      });

      if (input.condition === "INTACT") {
        // Restock into warehouse
        await tx.stockMovement.create({
          data: {
            stockLocationId: audit.order.stockLocationId,
            orderId: audit.orderId,
            sku: audit.sku,
            type: "RESTOCK_INTACT",
            qtyDelta: audit.qty,
            note: `Réintégration stock intact après audit quarantaine`,
          },
        });

        if (audit.orderItemId) {
          await tx.orderItem.update({
            where: { id: audit.orderItemId },
            data: { reservationState: "RESTOCKED" },
          });
        }
      } else {
        // DAMAGED or CARRIER_LOST -> Write-off
        await tx.stockMovement.create({
          data: {
            stockLocationId: audit.order.stockLocationId,
            orderId: audit.orderId,
            sku: audit.sku,
            type: "WRITE_OFF_DAMAGED",
            qtyDelta: -audit.qty,
            note: `Dépréciation perte stock ${input.condition} (${input.notes || "Non conforme"})`,
          },
        });
      }
    });

    revalidatePath("/orders");
    revalidatePath("/wms");

    return { success: true };
  } catch (error) {
    console.error("resolveQuarantineAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur résolution quarantaine",
    };
  }
}

// ============================================================================
// 5. RECONCILE ORDER DELIVERED & PAID (5-Stage Cash Barrier Settlement)
// ============================================================================
export async function reconcileOrderDeliveredPaidAction(input: {
  orderId: string;
  bankRef?: string;
}) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: input.orderId },
      include: { customer: true },
    });

    if (!order) {
      return { success: false, error: "Commande introuvable" };
    }

    await prisma.$transaction(async (tx) => {
      // Update order to LIVRE & ENCAISSE
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "LIVRE",
          paymentStatus: "ENCAISSE",
          deliveredAt: new Date(),
        },
      });

      // Insert stage 5 cash barrier log
      await tx.codCashBarrierLog.create({
        data: {
          orderId: order.id,
          stage: "STAGE_5_TREASURY_SETTLED",
          amountMAD: order.codAmountMAD,
          referenceRef: input.bankRef || "Virement CIH / Rapprochement Trésorerie",
        },
      });

      // Update customer stats
      await tx.customer.update({
        where: { id: order.customerId },
        data: {
          deliveredCount: { increment: 1 },
          totalSpentMAD: { increment: order.codAmountMAD },
        },
      });

      // Post CGNC BrandJournalEntry (7111 Vente de marchandises, 3421 Clients)
      await tx.brandJournalEntry.create({
        data: {
          orderId: order.id,
          brand: order.brand,
          cgncAccount: "7111",
          description: `Vente ${order.brand} - Commande ${order.orderNumber}`,
          creditMAD: order.codAmountMAD,
          debitMAD: 0,
        },
      });

      await tx.brandJournalEntry.create({
        data: {
          orderId: order.id,
          brand: order.brand,
          cgncAccount: "3421",
          description: `Règlement Client - Commande ${order.orderNumber}`,
          creditMAD: 0,
          debitMAD: order.codAmountMAD,
        },
      });

      // Credit HR CommissionLedger (Zero-Debt rule: ONLY on LIVRE + ENCAISSE)
      await tx.commissionLedger.create({
        data: {
          orderId: order.id,
          role: "CLOSER",
          amountMAD: order.closerCommissionMAD,
          status: "ELIGIBLE_PAID",
          settledAt: new Date(),
          note: `Commission validée livraison & encaissement ${order.orderNumber}`,
        },
      });
    });

    await recalculateCustomerRisk(order.customerId);

    revalidatePath("/orders");
    revalidatePath("/finance");
    revalidatePath("/customers");

    return { success: true };
  } catch (error) {
    console.error("reconcileOrderDeliveredPaidAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur encaissement commande",
    };
  }
}

// ============================================================================
// 6. QUERY HELPERS (Orders list, Order 360 Detail, Customer CRM list, KPIs)
// ============================================================================

export async function getOrdersListAction(filters?: {
  brand?: BrandEnum | "ALL";
  status?: OrderStatus | "ALL";
  search?: string;
  limit?: number;
}) {
  try {
    const where: Record<string, unknown> = {};

    if (filters?.brand && filters.brand !== "ALL") {
      where.brand = filters.brand;
    }

    if (filters?.status && filters.status !== "ALL") {
      where.status = filters.status;
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim();
      where.OR = [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { trackingCode: { contains: q, mode: "insensitive" } },
        { driverName: { contains: q, mode: "insensitive" } },
        { customer: { fullName: { contains: q, mode: "insensitive" } } },
        { customer: { phone: { contains: q, mode: "insensitive" } } },
        { customer: { city: { contains: q, mode: "insensitive" } } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: filters?.limit || 50,
      include: {
        customer: true,
        items: true,
        stockLocation: true,
        scanEvents: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    return {
      success: true,
      data: orders.map((o) => ({
        ...o,
        codAmountMAD: Number(o.codAmountMAD),
        shippingFeeMAD: Number(o.shippingFeeMAD),
        packagingCostMAD: Number(o.packagingCostMAD),
        carrierCommissionMAD: Number(o.carrierCommissionMAD),
        closerCommissionMAD: Number(o.closerCommissionMAD),
        netProfitMAD: Number(o.netProfitMAD),
        customer: {
          ...o.customer,
          totalSpentMAD: Number(o.customer.totalSpentMAD),
          unpaidLcnBalanceMAD: Number(o.customer.unpaidLcnBalanceMAD),
        },
        items: o.items.map((it) => ({
          ...it,
          unitPriceMAD: Number(it.unitPriceMAD),
          unitCogsMAD: Number(it.unitCogsMAD),
        })),
      })),
    };
  } catch (error) {
    console.error("getOrdersListAction error:", error);
    return {
      success: false,
      error: "Impossible de charger la liste des commandes",
      data: [],
    };
  }
}

export async function getOrder360DetailAction(orderId: string) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: {
          include: {
            orders: {
              where: { id: { not: orderId } },
              orderBy: { createdAt: "desc" },
              take: 5,
              select: {
                id: true,
                orderNumber: true,
                brand: true,
                status: true,
                codAmountMAD: true,
                createdAt: true,
              },
            },
          },
        },
        items: true,
        stockLocation: true,
        scanEvents: { orderBy: { createdAt: "asc" } },
        cashBarrierLogs: { orderBy: { createdAt: "asc" } },
        quarantineAudits: true,
        stockMovements: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!order) {
      return { success: false, error: "Commande introuvable" };
    }

    return {
      success: true,
      data: {
        ...order,
        codAmountMAD: Number(order.codAmountMAD),
        shippingFeeMAD: Number(order.shippingFeeMAD),
        packagingCostMAD: Number(order.packagingCostMAD),
        carrierCommissionMAD: Number(order.carrierCommissionMAD),
        closerCommissionMAD: Number(order.closerCommissionMAD),
        netProfitMAD: Number(order.netProfitMAD),
        customer: {
          ...order.customer,
          totalSpentMAD: Number(order.customer.totalSpentMAD),
          unpaidLcnBalanceMAD: Number(order.customer.unpaidLcnBalanceMAD),
          orders: order.customer.orders.map((prev) => ({
            ...prev,
            codAmountMAD: Number(prev.codAmountMAD),
          })),
        },
        items: order.items.map((it) => ({
          ...it,
          unitPriceMAD: Number(it.unitPriceMAD),
          unitCogsMAD: Number(it.unitCogsMAD),
        })),
        cashBarrierLogs: order.cashBarrierLogs.map((log) => ({
          ...log,
          amountMAD: Number(log.amountMAD),
        })),
      },
    };
  } catch (error) {
    console.error("getOrder360DetailAction error:", error);
    return { success: false, error: "Erreur chargement détail commande" };
  }
}

export async function getOrdersKpiSummaryAction() {
  try {
    const [
      totalCount,
      confirmedCount,
      deliveredCount,
      returnedCount,
      transitCodSum,
      deliveredProfitSum,
      pendingQuarantineCount,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: "CONFIRME" } }),
      prisma.order.count({ where: { status: "LIVRE" } }),
      prisma.order.count({ where: { status: "RETOURNE" } }),
      prisma.order.aggregate({
        where: {
          status: { in: ["CONFIRME", "EMBALLE", "EN_COURS", "REPORTE"] },
        },
        _sum: { codAmountMAD: true },
      }),
      prisma.order.aggregate({
        where: { status: "LIVRE" },
        _sum: { netProfitMAD: true },
      }),
      prisma.quarantineAudit.count({ where: { condition: "PENDING" } }),
    ]);

    const confirmationRate = totalCount > 0 ? Math.round((confirmedCount / totalCount) * 100) : 0;
    const deliveryRate = totalCount > 0 ? Math.round((deliveredCount / totalCount) * 100) : 0;
    const returnRate = totalCount > 0 ? Math.round((returnedCount / totalCount) * 100) : 0;

    return {
      success: true,
      data: {
        totalCount,
        confirmationRate,
        deliveryRate,
        returnRate,
        codInTransitMAD: Number(transitCodSum._sum.codAmountMAD || 0),
        netProfitDeliveredMAD: Number(deliveredProfitSum._sum.netProfitMAD || 0),
        pendingQuarantineCount,
      },
    };
  } catch (error) {
    console.error("getOrdersKpiSummaryAction error:", error);
    return {
      success: false,
      data: {
        totalCount: 0,
        confirmationRate: 0,
        deliveryRate: 0,
        returnRate: 0,
        codInTransitMAD: 0,
        netProfitDeliveredMAD: 0,
        pendingQuarantineCount: 0,
      },
    };
  }
}

export async function getCustomersCrmListAction(filters?: {
  search?: string;
  riskTier?: "ALL" | "VIP" | "LOW" | "MEDIUM" | "HIGH" | "BLACKLISTED";
  limit?: number;
}) {
  try {
    const where: Record<string, unknown> = {};

    if (filters?.riskTier && filters.riskTier !== "ALL") {
      where.riskTier = filters.riskTier;
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim();
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { iceNumber: { contains: q, mode: "insensitive" } },
      ];
    }

    const customers = await prisma.customer.findMany({
      where,
      orderBy: [{ totalSpentMAD: "desc" }, { totalOrders: "desc" }],
      take: filters?.limit || 50,
      include: {
        _count: { select: { orders: true } },
      },
    });

    return {
      success: true,
      data: customers.map((c) => ({
        ...c,
        totalSpentMAD: Number(c.totalSpentMAD),
        unpaidLcnBalanceMAD: Number(c.unpaidLcnBalanceMAD),
      })),
    };
  } catch (error) {
    console.error("getCustomersCrmListAction error:", error);
    return { success: false, data: [] };
  }
}

export async function toggleCustomerBlacklistAction(customerId: string) {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      select: { riskTier: true },
    });

    if (!customer) return { success: false, error: "Client introuvable" };

    const newTier = customer.riskTier === "BLACKLISTED" ? "LOW" : "BLACKLISTED";
    await prisma.customer.update({
      where: { id: customerId },
      data: { riskTier: newTier },
    });

    revalidatePath("/customers");
    revalidatePath("/orders");

    return { success: true, newTier };
  } catch {
    return { success: false, error: "Impossible de modifier le statut" };
  }
}
