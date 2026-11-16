import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureWickedLogicSeedDataAction } from "@/features/audit/actions";
import {
  WickedLogicAnomaliesClient,
  type SerializedAnomaly,
  type SerializedBranchOrder,
  type SerializedProductPricing,
  type SerializedPurchaseOrder,
  type SerializedWhatsAppLog,
  type SerializedDualAuthRequest,
} from "@/features/audit/components/WickedLogicAnomaliesClient";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";

async function AnomaliesWarRoomLoader() {
  await connection();
  await ensureWickedLogicSeedDataAction();

  const [
    anomalies,
    branchOrders,
    products,
    purchaseOrders,
    whatsappLogs,
    dualAuthRequests,
    branchSales,
  ] = await Promise.all([
    prisma.fraudAnomaly.findMany({
      orderBy: { detectedAt: "desc" },
      take: 25,
    }),
    prisma.branchOrder.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        branch: { select: { name: true } },
        product: { select: { name: true, nameAr: true } },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { sku: "asc" },
      include: {
        stockLevels: {
          select: { quantity: true },
        },
      },
    }),
    prisma.purchaseOrder.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.whatsAppWebhookLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.dualAuthRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.branchSale.findMany({
      take: 30,
      orderBy: { soldAt: "desc" },
      select: { totalAmountMad: true },
    }),
  ]);

  const nowMs = new Date().getTime();

  const serializedAnomalies: SerializedAnomaly[] = anomalies.map((a) => ({
    id: a.id,
    anomalyCode: a.anomalyCode,
    type: a.type,
    severity: a.severity,
    subjectLabel: a.subjectLabel,
    branchName: a.branchName,
    titleAr: a.titleAr,
    titleFr: a.titleFr,
    descriptionAr: a.descriptionAr,
    descriptionFr: a.descriptionFr,
    observedValue: a.observedValue,
    normalBaseline: a.normalBaseline,
    unit: a.unit,
    isAcknowledged: a.isAcknowledged,
    detectedAtIso: a.detectedAt.toISOString().slice(0, 19).replace("T", " "),
  }));

  const serializedBranchOrders: SerializedBranchOrder[] = branchOrders.map(
    (bo) => ({
      id: bo.id,
      orderCode: bo.orderCode,
      branchName: bo.branch.name,
      productName: bo.product.name,
      requestedQty: bo.requestedQty,
      daysUntilStockout: bo.daysUntilStockout,
      seasonContext: bo.seasonContext,
      seasonMultiplier: bo.seasonMultiplier,
      status: bo.status,
      darijaAlertMessage: bo.darijaAlertMessage,
    })
  );

  const serializedProducts: SerializedProductPricing[] = products.map((p) => {
    const totalStock = p.stockLevels.reduce((sum, s) => sum + s.quantity, 0);
    const daysSinceLastSale = p.lastSoldAt
      ? Math.max(
          0,
          Math.floor((nowMs - p.lastSoldAt.getTime()) / (1000 * 60 * 60 * 24))
        )
      : 90;

    return {
      id: p.id,
      sku: p.sku,
      name: p.name,
      nameAr: p.nameAr,
      basePosPriceMad: p.basePosPriceMad,
      currentPosPriceMad: p.currentPosPriceMad,
      discountPct: p.discountPct,
      isDynamicDiscountActive: p.isDynamicDiscountActive,
      totalStock,
      highStockThreshold: p.highStockThreshold,
      lowStockThreshold: p.lowStockThreshold,
      daysSinceLastSale,
    };
  });

  const serializedPOs: SerializedPurchaseOrder[] = purchaseOrders.map((po) => ({
    id: po.id,
    poNumber: po.poNumber,
    supplierName: po.supplierName,
    description: po.description,
    totalAmountMad: po.totalAmountMad,
    status: po.status,
    approvedBy: po.approvedBy,
    approvedVia: po.approvedVia,
    approvedAtIso: po.approvedAt
      ? po.approvedAt.toISOString().slice(0, 19).replace("T", " ")
      : null,
  }));

  const serializedWaLogs: SerializedWhatsAppLog[] = whatsappLogs.map((w) => ({
    id: w.id,
    senderPhone: w.senderPhone,
    incomingMessage: w.incomingMessage,
    replyMessage: w.replyMessage,
    commandType: w.commandType,
    createdAtIso: w.createdAt.toISOString().slice(0, 19).replace("T", " "),
  }));

  const serializedDualAuth: SerializedDualAuthRequest[] = dualAuthRequests.map(
    (d) => ({
      id: d.id,
      requestCode: d.requestCode,
      actionType: d.actionType,
      targetCode: d.targetCode,
      targetTitle: d.targetTitle,
      reason: d.reason,
      impactAmountMad: d.impactAmountMad,
      impactQty: d.impactQty,
      status: d.status,
      makerEmail: d.makerEmail,
      makerName: d.makerName,
      checkerEmail: d.checkerEmail,
      checkerName: d.checkerName,
      executedAtIso: d.executedAt
        ? d.executedAt.toISOString().slice(0, 19).replace("T", " ")
        : null,
    })
  );

  const todaySalesTotalMad = branchSales.reduce(
    (sum, s) => sum + s.totalAmountMad,
    0
  );

  return (
    <WickedLogicAnomaliesClient
      anomalies={serializedAnomalies}
      branchOrders={serializedBranchOrders}
      products={serializedProducts}
      purchaseOrders={serializedPOs}
      whatsappLogs={serializedWaLogs}
      dualAuthRequests={serializedDualAuth}
      todaySalesTotalMad={todaySalesTotalMad}
    />
  );
}

export default function AuditAnomaliesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 p-6 lg:p-8">
          <DashboardSkeleton />
        </div>
      }
    >
      <AnomaliesWarRoomLoader />
    </Suspense>
  );
}
