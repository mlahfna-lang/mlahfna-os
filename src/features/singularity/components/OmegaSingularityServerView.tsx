import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureOmegaSingularitySeedAction } from "@/features/singularity/actions";
import {
  buildA4QrSheetLayout,
  generateEnterprise3000FeatureCatalog,
  type GenerativeUiWidgetSpec,
} from "@/features/singularity/schemas";
import {
  OmegaSingularityClient,
  type SerializedSingularityState,
} from "@/features/singularity/components/OmegaSingularityClient";

export async function OmegaSingularityServerView({
  defaultPillarTab = 11,
}: {
  defaultPillarTab?: number;
}) {
  await connection();
  await ensureOmegaSingularitySeedAction();

  const [
    company,
    brands,
    branches,
    posDevices,
    honeypotLogs,
    containers,
    traceableItems,
    stockTransfers,
    receiptScans,
    posTransactions,
    dgiInvoices,
    journalEntries,
    omnichannelOrders,
    logisticsTrackers,
    employees,
    blockchainBlocks,
    briefings,
  ] = await Promise.all([
    prisma.company.findFirst({
      where: { code: "MLAHFNA-HQ" },
      select: { name: true, code: true, ice: true },
    }),
    prisma.brand.findMany({
      take: 10,
      include: { _count: { select: { branches: true } } },
    }),
    prisma.branch.findMany({
      take: 15,
      include: { _count: { select: { posDevices: true } } },
    }),
    prisma.posDevice.findMany({
      take: 15,
      include: { branch: { select: { code: true } } },
    }),
    prisma.honeypotTrapLog.findMany({
      take: 10,
      orderBy: { triggeredAt: "desc" },
    }),
    prisma.shippingContainer.findMany({
      take: 10,
      include: { _count: { select: { cartons: true } } },
    }),
    prisma.traceableItem.findMany({
      take: 24,
      orderBy: { createdAt: "desc" },
      include: { carton: { select: { cartonCode: true } } },
    }),
    prisma.stockTransfer.findMany({
      take: 12,
      orderBy: { createdAt: "desc" },
    }),
    prisma.branchReceiptScan.findMany({
      take: 12,
      orderBy: { scannedAt: "desc" },
    }),
    prisma.posTransaction.findMany({
      take: 12,
      orderBy: { createdAt: "desc" },
    }),
    prisma.taxInvoiceDgi.findMany({
      take: 10,
      orderBy: { issuedAt: "desc" },
    }),
    prisma.journalEntry.findMany({
      take: 10,
      orderBy: { entryDate: "desc" },
      include: { _count: { select: { lines: true } } },
    }),
    prisma.omnichannelOrder.findMany({
      take: 12,
      orderBy: { createdAt: "desc" },
    }),
    prisma.logisticsTelemetry.findMany({
      take: 12,
      orderBy: { recordedAt: "desc" },
    }),
    prisma.employee.findMany({
      take: 12,
      orderBy: { hiredAt: "desc" },
    }),
    prisma.blockchainAuditBlock.findMany({
      take: 12,
      orderBy: { blockIndex: "desc" },
    }),
    prisma.singularityBriefing.findMany({
      take: 6,
      orderBy: { generatedAt: "desc" },
    }),
  ]);

  const all3000 = generateEnterprise3000FeatureCatalog();
  const top100Features = all3000.filter((f) => f.isTop100Implemented);

  const serialCodesForSheet =
    traceableItems.length > 0
      ? traceableItems.map((i) => i.serialCode)
      : ["ITM-2026-00001", "ITM-2026-00002", "ITM-2026-00003"];

  const initialState: SerializedSingularityState = {
    company: {
      name: company?.name ?? "Mlahfna Holding Impérial S.A.",
      code: company?.code ?? "MLAHFNA-HQ",
      ice: company?.ice ?? "001234567000089",
    },
    brands: brands.map((b) => ({
      id: b.id,
      code: b.code,
      name: b.name,
      nameAr: b.nameAr,
      segment: b.segment,
      branchCount: b._count.branches,
    })),
    branches: branches.map((br) => ({
      id: br.id,
      code: br.code,
      name: br.name,
      city: br.city,
      managerName: br.managerName,
      posCount: br._count.posDevices,
    })),
    posDevices: posDevices.map((d) => ({
      id: d.id,
      deviceCode: d.deviceCode,
      name: d.name,
      branchCode: d.branch.code,
      terminalSerial: d.terminalSerial,
      printerModel: d.printerModel,
      cashDrawerEnabled: d.cashDrawerEnabled,
    })),
    honeypotLogs: honeypotLogs.map((h) => ({
      id: h.id,
      trapRoute: h.trapRoute,
      attackerIp: h.attackerIp,
      threatSeverity: h.threatSeverity,
      triggeredAtIso: h.triggeredAt.toISOString().slice(0, 19).replace("T", " "),
    })),
    containers: containers.map((c) => ({
      id: c.id,
      containerCode: c.containerCode,
      vesselName: c.vesselName,
      originPort: c.originPort,
      destinationPort: c.destinationPort,
      status: c.status,
      cartonCount: c._count.cartons,
    })),
    traceableItems: traceableItems.map((i) => ({
      id: i.id,
      serialCode: i.serialCode,
      qrCode: i.qrCode,
      cartonCode: i.carton.cartonCode,
      productSku: i.productSku,
      productName: i.productName,
      originFactory: i.originFactory,
      currentHolder: i.currentHolder,
      stage: i.stage,
    })),
    a4StickerPreview: buildA4QrSheetLayout(serialCodesForSheet),
    stockTransfers: stockTransfers.map((tr) => ({
      id: tr.id,
      transferCode: tr.transferCode,
      fromBranchCode: tr.fromBranchCode,
      toBranchCode: tr.toBranchCode,
      productSku: tr.productSku,
      quantity: tr.quantity,
      status: tr.status,
      makerEmail: tr.makerEmail,
      checkerEmail: tr.checkerEmail,
    })),
    receiptScans: receiptScans.map((sc) => ({
      id: sc.id,
      orderCode: sc.orderCode,
      branchCode: sc.branchCode,
      scannedBarcode: sc.scannedBarcode,
      expectedSku: sc.expectedSku,
      isMatched: sc.isMatched,
      rejectionReason: sc.rejectionReason,
    })),
    posTransactions: posTransactions.map((tx) => ({
      id: tx.id,
      receiptNumber: tx.receiptNumber,
      branchCode: tx.branchCode,
      totalTtcMad: tx.totalTtcMad,
      paymentMethod: tx.paymentMethod,
      cmiAuthCode: tx.cmiAuthCode,
      cashDrawerKickCommand: tx.cashDrawerKickCommand,
    })),
    dgiInvoices: dgiInvoices.map((inv) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      clientName: inv.clientName,
      clientIce: inv.clientIce,
      htAmountMad: inv.htAmountMad,
      tvaRatePct: inv.tvaRatePct,
      tvaAmountMad: inv.tvaAmountMad,
      ttcAmountMad: inv.ttcAmountMad,
      dgiSimplXml: inv.dgiSimplXml,
      status: inv.status,
    })),
    journalEntries: journalEntries.map((je) => ({
      id: je.id,
      entryNumber: je.entryNumber,
      journalCode: je.journalCode,
      description: je.description,
      totalDebitMad: je.totalDebitMad,
      totalCreditMad: je.totalCreditMad,
      lineCount: je._count.lines,
    })),
    omnichannelOrders: omnichannelOrders.map((ord) => ({
      id: ord.id,
      orderNumber: ord.orderNumber,
      channel: ord.channel,
      customerName: ord.customerName,
      customerPhone: ord.customerPhone,
      totalTtcMad: ord.totalTtcMad,
      pdfReceiptHash: ord.pdfReceiptHash,
      ecomSyncStatus: ord.ecomSyncStatus,
    })),
    logisticsTrackers: logisticsTrackers.map((t) => ({
      id: t.id,
      trackerCode: t.trackerCode,
      transportMode: t.transportMode,
      vesselOrTruckLabel: t.vesselOrTruckLabel,
      routeOrigin: t.routeOrigin,
      routeDestination: t.routeDestination,
      temperatureC: t.temperatureC,
      maxAllowedTempC: t.maxAllowedTempC,
      isColdChainBreached: t.isColdChainBreached,
    })),
    employees: employees.map((e) => ({
      id: e.id,
      matricule: e.matricule,
      fullName: e.fullName,
      cin: e.cin,
      cnssNumber: e.cnssNumber,
      roleTitle: e.roleTitle,
      grossSalaryMad: e.grossSalaryMad,
      cnssEmployeeMad: e.cnssEmployeeMad,
      cnssEmployerMad: e.cnssEmployerMad,
      irTaxMad: e.irTaxMad,
      netSalaryMad: e.netSalaryMad,
    })),
    blockchainBlocks: blockchainBlocks.map((b) => ({
      id: b.id,
      blockIndex: b.blockIndex,
      mutationType: b.mutationType,
      entityName: b.entityName,
      actorEmail: b.actorEmail,
      blockHash: b.blockHash,
      previousBlockHash: b.previousBlockHash,
    })),
    briefings: briefings.map((br) => {
      let parsedWidgets: GenerativeUiWidgetSpec[] = [];
      try {
        parsedWidgets = JSON.parse(br.generativeUiWidgetsPayload) as GenerativeUiWidgetSpec[];
      } catch {
        parsedWidgets = [];
      }
      return {
        id: br.id,
        briefingCode: br.briefingCode,
        targetBranchName: br.targetBranchName,
        salesDeltaPct: br.salesDeltaPct,
        targetProductSku: br.targetProductSku,
        suggestedDiscountPct: br.suggestedDiscountPct,
        coCeoReportEn: br.coCeoReportEn,
        coCeoReportAr: br.coCeoReportAr,
        coCeoReportFr: br.coCeoReportFr,
        widgets: parsedWidgets,
      };
    }),
    top100Features,
    totalCatalogedFeatures: all3000.length,
  };

  return (
    <OmegaSingularityClient
      initialState={initialState}
      defaultPillarTab={defaultPillarTab}
    />
  );
}
