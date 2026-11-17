"use client";

import React, { useMemo, useOptimistic, useState, useTransition } from "react";
import {
  ShieldAlert,
  QrCode,
  Truck,
  CreditCard,
  Calculator,
  MessageSquare,
  BrainCircuit,
  Ship,
  Users,
  Blocks,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Search,
  ArrowUpDown,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  simulateHoneypotAndVerifyRbacAction,
  bindQuantumHierarchyAction,
  scanBranchOrderBarcodeAction,
  createDualApprovedStockTransferAction,
  executePosCmiCheckoutAction,
  generateCgncAndDgiSimplInvoiceAction,
  createOmnichannelOrderAction,
  recordLogisticsColdChainAction,
  generateMoroccanPayrollSlipAction,
  executeSingularityCoCeoCycleAction,
} from "@/features/singularity/actions";
import type {
  A4QrStickerCoordinate,
  EnterpriseFeatureSpec,
  GenerativeUiWidgetSpec,
} from "@/features/singularity/schemas";

export interface SerializedSingularityState {
  company: {
    name: string;
    code: string;
    ice: string;
  };
  brands: {
    id: string;
    code: string;
    name: string;
    nameAr: string;
    segment: string;
    branchCount: number;
  }[];
  branches: {
    id: string;
    code: string;
    name: string;
    city: string;
    managerName: string;
    posCount: number;
  }[];
  posDevices: {
    id: string;
    deviceCode: string;
    name: string;
    branchCode: string;
    terminalSerial: string;
    printerModel: string;
    cashDrawerEnabled: boolean;
  }[];
  honeypotLogs: {
    id: string;
    trapRoute: string;
    attackerIp: string;
    threatSeverity: string;
    triggeredAtIso: string;
  }[];
  containers: {
    id: string;
    containerCode: string;
    vesselName: string;
    originPort: string;
    destinationPort: string;
    status: string;
    cartonCount: number;
  }[];
  traceableItems: {
    id: string;
    serialCode: string;
    qrCode: string;
    cartonCode: string;
    productSku: string;
    productName: string;
    originFactory: string;
    currentHolder: string;
    stage: string;
  }[];
  a4StickerPreview: A4QrStickerCoordinate[];
  stockTransfers: {
    id: string;
    transferCode: string;
    fromBranchCode: string;
    toBranchCode: string;
    productSku: string;
    quantity: number;
    status: string;
    makerEmail: string;
    checkerEmail: string | null;
  }[];
  receiptScans: {
    id: string;
    orderCode: string;
    branchCode: string;
    scannedBarcode: string;
    expectedSku: string;
    isMatched: boolean;
    rejectionReason: string | null;
  }[];
  posTransactions: {
    id: string;
    receiptNumber: string;
    branchCode: string;
    totalTtcMad: number;
    paymentMethod: string;
    cmiAuthCode: string | null;
    cashDrawerKickCommand: string;
  }[];
  dgiInvoices: {
    id: string;
    invoiceNumber: string;
    clientName: string;
    clientIce: string;
    htAmountMad: number;
    tvaRatePct: number;
    tvaAmountMad: number;
    ttcAmountMad: number;
    dgiSimplXml: string;
    status: string;
  }[];
  journalEntries: {
    id: string;
    entryNumber: string;
    journalCode: string;
    description: string;
    totalDebitMad: number;
    totalCreditMad: number;
    lineCount: number;
  }[];
  omnichannelOrders: {
    id: string;
    orderNumber: string;
    channel: string;
    customerName: string;
    customerPhone: string;
    totalTtcMad: number;
    pdfReceiptHash: string;
    ecomSyncStatus: string;
  }[];
  logisticsTrackers: {
    id: string;
    trackerCode: string;
    transportMode: string;
    vesselOrTruckLabel: string;
    routeOrigin: string;
    routeDestination: string;
    temperatureC: number;
    maxAllowedTempC: number;
    isColdChainBreached: boolean;
  }[];
  employees: {
    id: string;
    matricule: string;
    fullName: string;
    cin: string;
    cnssNumber: string;
    roleTitle: string;
    grossSalaryMad: number;
    cnssEmployeeMad: number;
    cnssEmployerMad: number;
    irTaxMad: number;
    netSalaryMad: number;
  }[];
  blockchainBlocks: {
    id: string;
    blockIndex: number;
    mutationType: string;
    entityName: string;
    actorEmail: string;
    blockHash: string;
    previousBlockHash: string;
  }[];
  briefings: {
    id: string;
    briefingCode: string;
    targetBranchName: string;
    salesDeltaPct: number;
    targetProductSku: string;
    suggestedDiscountPct: number;
    coCeoReportEn: string;
    coCeoReportAr: string;
    coCeoReportFr: string;
    widgets: GenerativeUiWidgetSpec[];
  }[];
  top100Features: EnterpriseFeatureSpec[];
  totalCatalogedFeatures: number;
}

interface OmegaSingularityClientProps {
  initialState: SerializedSingularityState;
  defaultPillarTab?: number;
}

const PILLAR_TABS = [
  { id: 1, titleAr: "1. النواة والأمن الصفري", titleFr: "Pillar 1: Zero-Trust & Multi-Tenant", icon: ShieldAlert },
  { id: 2, titleAr: "2. التتبع الكمي والملصقات", titleFr: "Pillar 2: Quantum & A4 QR", icon: QrCode },
  { id: 3, titleAr: "3. المخزون وسلسلة الإمداد", titleFr: "Pillar 3: Supply Chain & Scan", icon: Truck },
  { id: 4, titleAr: "4. نقطة البيع و CMI", titleFr: "Pillar 4: POS Hardware & CMI", icon: CreditCard },
  { id: 5, titleAr: "5. المحاسبة CGNC و DGI", titleFr: "Pillar 5: CGNC & DGI SIMPL XML", icon: Calculator },
  { id: 6, titleAr: "6. التجارة الموحدة وواتساب", titleFr: "Pillar 6: Omnichannel B2B/B2C", icon: MessageSquare },
  { id: 7, titleAr: "7. الذكاء التنبؤي وكشف الاحتيال", titleFr: "Pillar 7: Wicked AI & Pricing", icon: BrainCircuit },
  { id: 8, titleAr: "8. تتبع السفن وسلسلة التبريد", titleFr: "Pillar 8: MarineTraffic & Cold Chain", icon: Ship },
  { id: 9, titleAr: "9. الموارد البشرية (CNSS / IR)", titleFr: "Pillar 9: Moroccan HR & Payroll", icon: Users },
  { id: 10, titleAr: "10. البلوكشين ومفاتيح API", titleFr: "Pillar 10: Blockchain Audit", icon: Blocks },
  { id: 11, titleAr: "11. التفرد (الرئيس التنفيذي AI)", titleFr: "Pillar 11: AI Co-CEO & 3000 Features", icon: Sparkles },
] as const;

export function OmegaSingularityClient({
  initialState,
  defaultPillarTab = 11,
}: OmegaSingularityClientProps) {
  const [activePillar, setActivePillar] = useState<number>(defaultPillarTab);
  const [isPending, startTransition] = useTransition();
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // React 19 useOptimistic for instant UI feedback on Singularity Co-CEO briefings
  const [optimisticBriefings, addOptimisticBriefing] = useOptimistic(
    initialState.briefings,
    (state, newBriefing: SerializedSingularityState["briefings"][number]) => [
      newBriefing,
      ...state,
    ]
  );

  // TanStack-style Feature Table state (Search, Pillar Filter, Sort, Pagination)
  const [featureQuery, setFeatureQuery] = useState("");
  const [featurePillarFilter, setFeaturePillarFilter] = useState<number | "ALL">("ALL");
  const [sortAsc, setSortAsc] = useState(false);

  // Form inputs for interactive Pillar actions
  const [scanSkuInput, setScanSkuInput] = useState("MLH-ROYAL-SILK-01");
  const [dgiClientName, setDgiClientName] = useState("Société Impériale Atlas SARL");
  const [dgiClientIce, setDgiClientIce] = useState("001598742000054");
  const [dgiHtMad, setDgiHtMad] = useState(25000);
  const [dgiTvaRate, setDgiTvaRate] = useState<20 | 14 | 10 | 7 | 0>(20);
  const [grossSalaryInput, setGrossSalaryInput] = useState(16000);

  const filteredFeatures = useMemo(() => {
    const q = featureQuery.trim().toLowerCase();
    const list = initialState.top100Features.filter((f) => {
      if (featurePillarFilter !== "ALL" && f.pillarNumber !== featurePillarFilter) {
        return false;
      }
      if (!q) return true;
      return (
        f.code.toLowerCase().includes(q) ||
        f.pillarName.toLowerCase().includes(q) ||
        f.moduleName.toLowerCase().includes(q) ||
        f.titleAr.toLowerCase().includes(q) ||
        f.titleFr.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) =>
      sortAsc ? a.roiScore - b.roiScore : b.roiScore - a.roiScore
    );
  }, [initialState.top100Features, featureQuery, featurePillarFilter, sortAsc]);

  const latestBriefing = optimisticBriefings[0];

  function handleRunCoCeoCycle() {
    startTransition(async () => {
      addOptimisticBriefing({
        id: `temp-${Date.now()}`,
        briefingCode: "SINGULARITY-OPTIMISTIC-SYNC",
        targetBranchName: "Branch B (Marrakech Guéliz)",
        salesDeltaPct: -15,
        targetProductSku: "MLH-PROD-X",
        suggestedDiscountPct: 10,
        coCeoReportEn:
          "Sales are down 15% in Branch B (Marrakech Guéliz), I suggest a 10% discount on Product X (Mlahfna Soie Royale) (MLH-PROD-X).",
        coCeoReportAr:
          "انخفضت المبيعات بنسبة 15% في Branch B (Marrakech Guéliz)، أقترح تخفيضاً بنسبة 10% على Product X (MLH-PROD-X).",
        coCeoReportFr:
          "Les ventes ont baissé de 15% à Branch B (Marrakech Guéliz), je suggère une remise de 10% sur Product X (MLH-PROD-X).",
        widgets: latestBriefing?.widgets ?? [],
      });

      const res = await executeSingularityCoCeoCycleAction();
      if (res.success) {
        setStatusBanner({
          type: "success",
          text: `[CO-CEO AI + BLOCKCHAIN]: ${res.data.coCeoReportEn} (Block #${res.data.blockHash.slice(0, 12)})`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handleSimulateHoneypot() {
    startTransition(async () => {
      const res = await simulateHoneypotAndVerifyRbacAction({
        trapRoute: "POST /api/honeypot/admin-vault",
        attackerIp: "198.51.100.77",
        userAgent: "RedTeam-ZeroTrust-Verify/2.0",
        payloadDigest: "HEX-PROBE-9921",
      });
      if (res.success) {
        setStatusBanner({
          type: "success",
          text: `Pillar 1 Verified: ${res.data.isolationDeniedReason}`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handleBindQuantumItem() {
    startTransition(async () => {
      const serial = `ITM-2026-${Math.floor(10000 + Math.random() * 89999)}`;
      const res = await bindQuantumHierarchyAction({
        containerCode: "MSKU-908412-6",
        sealNumber: "SEAL-MA-884120",
        vesselName: "CMA CGM TANGER MED EXPRESS",
        originPort: "Ningbo-Zhoushan, China",
        destinationPort: "Tanger-Med Port, Morocco",
        cartonCode: "CTN-2026-0001",
        batchCode: "BATCH-2026-TADLA-001",
        serialCode: serial,
        productSku: "MLH-ROYAL-SILK-01",
        productName: "Mlahfna Soie Royale Impériale",
        originFactory: "Hangzhou Silk & Tadla Cotton Mill",
      });
      if (res.success) {
        setStatusBanner({
          type: "success",
          text: `Pillar 2 Bound: ${res.data.serialCode} -> ${res.data.cartonCode} (${res.data.qrCode})`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handleStrictBarcodeReceive() {
    startTransition(async () => {
      const res = await scanBranchOrderBarcodeAction({
        orderCode: "BO-2026-001",
        branchCode: "BR-CASA-MAARIF",
        expectedSku: "MLH-ROYAL-SILK-01",
        scannedBarcode: scanSkuInput,
        orderedQty: 10,
        alreadyReceivedQty: 4,
        scannedByEmail: "youssef.casa@mlahfna.ma",
      });
      if (res.success) {
        setStatusBanner({ type: "success", text: res.data.message });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handleCreateDualStockTransfer() {
    startTransition(async () => {
      const res = await createDualApprovedStockTransferAction({
        fromBranchCode: "BR-CASA-MAARIF",
        toBranchCode: "BR-MARRAKECH-GUELIZ",
        productSku: "MLH-ROYAL-SILK-01",
        productName: "Mlahfna Soie Royale Impériale",
        quantity: 12,
        makerEmail: "youssef.casa@mlahfna.ma",
      });
      if (res.success) {
        setStatusBanner({
          type: "success",
          text: `Pillar 3 Stock Transfer ${res.data.transferCode} Dual-Approved (${res.data.status}).`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handlePosCmiCheckout() {
    startTransition(async () => {
      const defaultPos = initialState.posDevices[0];
      if (!defaultPos) return;
      const res = await executePosCmiCheckoutAction({
        branchCode: "BR-CASA-MAARIF",
        posDeviceId: defaultPos.id,
        cashierEmail: "cashier.casa@mlahfna.ma",
        subtotalHtMad: 1500,
        tvaRatePct: 20,
        paymentMethod: "CMI_CARD",
        idempotencyKey: `IDEMP-${Date.now()}`,
      });
      if (res.success) {
        setStatusBanner({
          type: "success",
          text: `Pillar 4 POS Ticket ${res.data.receiptNumber} (${res.data.totalTtcMad} MAD) | CMI: ${res.data.cmiAuthCode} | Drawer Kick: ${res.data.cashDrawerKickHex}`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handleCreateCgncDgiInvoice() {
    startTransition(async () => {
      const invNum = `FAC-DGI-${Date.now().toString().slice(-5)}`;
      const res = await generateCgncAndDgiSimplInvoiceAction({
        invoiceNumber: invNum,
        clientName: dgiClientName,
        clientIce: dgiClientIce,
        htAmountMad: Number(dgiHtMad),
        tvaRatePct: dgiTvaRate,
      });
      if (res.success) {
        setStatusBanner({
          type: "success",
          text: `Pillar 5 DGI SIMPL XML & CGNC Entry ${res.data.entryNumber} Created (${res.data.ttcAmountMad} MAD TTC).`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handleOmnichannelWhatsAppOrder() {
    startTransition(async () => {
      const res = await createOmnichannelOrderAction({
        channel: "WHATSAPP",
        customerName: "Moulay Ismail Chraibi",
        customerPhone: "+212661998877",
        branchCode: "BR-CASA-MAARIF",
        itemsSummary: "3x Mlahfna Soie Royale + Livraison Express",
        totalTtcMad: 5400,
      });
      if (res.success) {
        setStatusBanner({
          type: "success",
          text: `Pillar 6 WhatsApp Order ${res.data.orderNumber} Synced | Receipt Hash: ${res.data.pdfReceiptHash}`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handleColdChainPing(tempC: number) {
    startTransition(async () => {
      const res = await recordLogisticsColdChainAction({
        trackerCode: "COLD-REEFER-TANGER-09",
        transportMode: "COLD_CHAIN_REEFER",
        vesselOrTruckLabel: "Conteneur Frigo Soie & Teinture Naturelle #09",
        routeOrigin: "Tadla-Azilal",
        routeDestination: "Tanger-Med & Casablanca",
        latitude: 33.5883,
        longitude: -7.6114,
        speedKnotsOrKmh: 76.5,
        temperatureC: tempC,
        maxAllowedTempC: 24.0,
      });
      if (res.success) {
        setStatusBanner({
          type: res.data.isColdChainBreached ? "error" : "success",
          text: `Pillar 8 Telemetry ${res.data.trackerCode}: ${tempC}°C (Breach: ${res.data.isColdChainBreached ? "YES - ALERT" : "NO - NOMINAL"})`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  function handleGeneratePayrollSlip() {
    startTransition(async () => {
      const res = await generateMoroccanPayrollSlipAction({
        matricule: `EMP-MA-${Date.now().toString().slice(-4)}`,
        fullName: "Karim El Mansouri",
        cin: `BK${Date.now().toString().slice(-6)}`,
        cnssNumber: `209${Date.now().toString().slice(-6)}`,
        roleTitle: "Ingénieur Qualité & Logistique",
        grossSalaryMad: Number(grossSalaryInput),
        familyDependents: 2,
      });
      if (res.success) {
        setStatusBanner({
          type: "success",
          text: `Pillar 9 Payroll ${res.data.slipCode} | CNSS Salarié: ${res.data.cnssEmployeeMad} MAD | IR: ${res.data.irTaxMad} MAD | Net: ${res.data.netSalaryMad} MAD`,
        });
      } else {
        setStatusBanner({ type: "error", text: res.error });
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Imperial Header */}
      <div className="rounded-xl border border-[#EF4444]/30 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 text-white shadow-xl">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-[#EF4444] text-slate-950 hover:bg-[#EF4444]/15">
                OMEGA-SINGULARITY GOD-MODE
              </Badge>
              <Badge variant="outline" className="border-emerald-400/50 text-emerald-300">
                11 PILLARS ACTIVE
              </Badge>
              <Badge variant="outline" className="border-[#EF4444]/50 text-[#EF4444]">
                {initialState.totalCatalogedFeatures.toLocaleString()} FEATURES ENGINE (TOP 100 LIVE)
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Mlahfna OS — الإمبراطورية الرقمية المتكاملة (11 ركائز)
            </h1>
            <p className="text-sm text-slate-300">
              {initialState.company.name} ({initialState.company.code}) • ICE:{" "}
              <span className="font-mono text-[#EF4444]">{initialState.company.ice}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleRunCoCeoCycle}
              disabled={isPending}
              className="bg-[#EF4444] font-semibold text-slate-950 hover:bg-[#EF4444]/15"
            >
              <Sparkles className="me-2 h-4 w-4" />
              تشغيل الرئيس التنفيذي الذكي (Co-CEO Daily Analysis)
            </Button>
          </div>
        </div>

        {statusBanner && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
              statusBanner.type === "success"
                ? "border-emerald-500/40 bg-emerald-950/60 text-emerald-200"
                : "border-rose-500/40 bg-rose-950/60 text-rose-200"
            }`}
          >
            {statusBanner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span className="font-mono text-xs sm:text-sm">{statusBanner.text}</span>
          </div>
        )}
      </div>

      {/* 11 Pillars Navigation Selector */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {PILLAR_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activePillar === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActivePillar(tab.id)}
              className={`flex flex-col items-start gap-1 rounded-lg border p-3 text-start transition-all ${
                isActive
                  ? "border-[#EF4444] bg-slate-900 text-white shadow-md"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Icon className={`h-4 w-4 ${isActive ? "text-[#EF4444]" : "text-slate-500"}`} />
                <span className="font-mono text-[10px] opacity-75">P{tab.id}</span>
              </div>
              <span className="line-clamp-1 text-xs font-bold">{tab.titleAr}</span>
              <span className="line-clamp-1 text-[10px] opacity-75">{tab.titleFr}</span>
            </button>
          );
        })}
      </div>

      {/* PILLAR 11: THE SINGULARITY (AI CO-CEO & GENERATIVE UI) */}
      {activePillar === 11 && latestBriefing && (
        <div className="space-y-6">
          <Card className="border-[#EF4444]/40">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="h-5 w-5 text-[#EF4444]" />
                    تقرير الرئيس التنفيذي المشارك (AI Co-CEO Daily WhatsApp Dispatch)
                  </CardTitle>
                  <CardDescription>
                    يحلل قاعدة البيانات يومياً ويرسل توصيات تنفيذية عبر واتساب للمالك مع واجهة توليدية ديناميكية
                  </CardDescription>
                </div>
                <Badge className="bg-emerald-600 text-white">WHATSAPP DISPATCHED</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-semibold text-slate-500">Executive WhatsApp (EN)</div>
                  <p className="mt-1 font-mono text-sm font-medium text-slate-900 dark:text-white">
                    &ldquo;{latestBriefing.coCeoReportEn}&rdquo;
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-semibold text-slate-500">تقرير واتساب للمالك (AR)</div>
                  <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                    &ldquo;{latestBriefing.coCeoReportAr}&rdquo;
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-semibold text-slate-500">Rapport Exécutif (FR)</div>
                  <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                    &ldquo;{latestBriefing.coCeoReportFr}&rdquo;
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
                  Generative UI — ودجات مولّدة تلقائياً حسب أولويات اليوم
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                  {latestBriefing.widgets.map((w) => (
                    <div
                      key={w.id}
                      className="flex flex-col justify-between rounded-xl border border-[#EF4444]/30 bg-gradient-to-br from-slate-900 to-slate-950 p-4 text-white"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="border-[#EF4444]/50 text-[#EF4444]">
                            {w.widgetType}
                          </Badge>
                          <span className="font-mono text-xs text-rose-400">{w.priority}</span>
                        </div>
                        <h4 className="font-bold">{w.titleAr}</h4>
                        <p className="text-xs text-slate-300">{w.titleFr}</p>
                        <div className="rounded bg-slate-800/80 px-2.5 py-1.5 font-mono text-xs text-emerald-300">
                          {w.metricLabel}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={handleRunCoCeoCycle}
                        disabled={isPending}
                        className="mt-4 w-full bg-[#EF4444] text-slate-950 hover:bg-[#EF4444]/15"
                      >
                        {w.ctaLabelAr}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* PILLAR 1: MULTI-TENANT CORE & ZERO-TRUST SECURITY */}
      {activePillar === 1 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>هرمية المؤسسة (Company → Brand → Branch → POS Device)</CardTitle>
              <CardDescription>
                عزل صارم للصلاحيات (RBAC): الكاشير في الفرع A لا يمكنه رؤية بيانات الفرع B
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {initialState.brands.map((b) => (
                <div key={b.id} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{b.nameAr} / {b.name}</span>
                    <Badge>{b.code}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">Segment: {b.segment}</p>
                </div>
              ))}
              <div className="space-y-2">
                {initialState.branches.map((br) => (
                  <div
                    key={br.id}
                    className="flex items-center justify-between rounded-lg border bg-slate-50 p-3 dark:bg-slate-900"
                  >
                    <div>
                      <div className="font-semibold">{br.name} ({br.city})</div>
                      <div className="text-xs text-slate-500">
                        Manager: {br.managerName} • Code: {br.code}
                      </div>
                    </div>
                    <Badge variant="outline">{br.posCount} POS Terminals</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>مصيدة القراصنة (Honeypot Routes) والمصادقة الثنائية (WebAuthn)</CardTitle>
              <CardDescription>
                مسار المصيدة النشط: <code>/api/honeypot/admin-vault</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={handleSimulateHoneypot} disabled={isPending} className="w-full">
                اختبار عزل الفروع ومصيدة الاختراق (Verify RBAC & Trigger Honeypot)
              </Button>
              <div className="space-y-2">
                {initialState.honeypotLogs.map((hp) => (
                  <div
                    key={hp.id}
                    className="rounded-lg border border-rose-500/30 bg-rose-950/10 p-3 text-xs"
                  >
                    <div className="flex justify-between font-mono font-bold text-rose-600 dark:text-rose-400">
                      <span>{hp.trapRoute}</span>
                      <span>IP: {hp.attackerIp}</span>
                    </div>
                    <div className="mt-1 text-slate-500">
                      {hp.threatSeverity} • {hp.triggeredAtIso}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* PILLAR 2: QUANTUM TRACEABILITY */}
      {activePillar === 2 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>التتبع الكمي: حاوية ← كرتون ← قطعة (Container → Carton → Item)</CardTitle>
              <CardDescription>
                تتبع كل قطعة من مصنع المواد الخام في الصين وتادلة إلى يد الزبون في المغرب
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={handleBindQuantumItem} disabled={isPending} className="w-full">
                مسح وربط قطعة جديدة بالكرتون والحاوية (Scan & Bind Item QR)
              </Button>
              <div className="space-y-2">
                {initialState.traceableItems.map((item) => (
                  <div key={item.id} className="rounded-lg border p-3 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span>{item.serialCode} — {item.productName}</span>
                      <Badge>{item.stage}</Badge>
                    </div>
                    <div className="mt-1 font-mono text-slate-500">
                      Carton: {item.cartonCode} • QR: {item.qrCode}
                    </div>
                    <div className="text-slate-500">
                      Origin: {item.originFactory} → Holder: {item.currentHolder}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>محرك طباعة ملصقات A4 QR (24 Stickers Grid — 210x297mm)</CardTitle>
              <CardDescription>
                إحداثيات دقيقة بالمليمتر للطباعة الداخلية واللصق المباشر
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {initialState.a4StickerPreview.slice(0, 9).map((st) => (
                  <div
                    key={st.serialCode}
                    className="rounded border border-dashed border-slate-400 p-2 text-center font-mono text-[10px]"
                  >
                    <div className="font-bold">{st.serialCode}</div>
                    <div className="truncate text-[9px] text-slate-500">{st.qrPayload}</div>
                    <div className="mt-1 text-[9px] text-[#EF4444]">
                      ({st.xMm}mm, {st.yMm}mm)
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* PILLAR 3: INVENTORY & SUPPLY CHAIN */}
      {activePillar === 3 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>الاستلام الصارم بالباركود (Strict Barcode Order Validation)</CardTitle>
              <CardDescription>
                لا يمكن للفرع استلام أي منتج غير مطابق لـ SKU المطلوب في أمر التزويد
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={scanSkuInput}
                  onChange={(e) => setScanSkuInput(e.target.value)}
                  className="flex-1 rounded-md border px-3 py-2 font-mono text-sm dark:bg-slate-900"
                  placeholder="Scan SKU (e.g. MLH-ROYAL-SILK-01)"
                />
                <Button onClick={handleStrictBarcodeReceive} disabled={isPending}>
                  مسح واستلام (Scan)
                </Button>
              </div>
              <div className="space-y-2">
                {initialState.receiptScans.map((sc) => (
                  <div key={sc.id} className="flex items-center justify-between rounded border p-2.5 text-xs">
                    <div>
                      <span className="font-mono font-bold">{sc.scannedBarcode}</span> (Order: {sc.orderCode})
                      {sc.rejectionReason && (
                        <div className="text-rose-500">{sc.rejectionReason}</div>
                      )}
                    </div>
                    <Badge className={sc.isMatched ? "bg-emerald-600" : "bg-rose-600"}>
                      {sc.isMatched ? "ACCEPTED" : "REJECTED"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>التحويلات المخزنية بموافقة مزدوجة (Dual-Approval Stock Transfers)</CardTitle>
              <CardDescription>
                نقل المخزون بين الفروع بمصادقة صانع القرار والمدقق (Maker-Checker)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={handleCreateDualStockTransfer} disabled={isPending} className="w-full">
                إنشاء واعتماد تحويل مخزني مزدوج (Casablanca → Marrakech)
              </Button>
              <div className="space-y-2">
                {initialState.stockTransfers.map((tr) => (
                  <div key={tr.id} className="rounded border p-3 text-xs">
                    <div className="flex justify-between font-bold">
                      <span>{tr.transferCode}: {tr.fromBranchCode} → {tr.toBranchCode}</span>
                      <Badge>{tr.status}</Badge>
                    </div>
                    <div className="mt-1 text-slate-500">
                      {tr.quantity}x {tr.productSku} • Maker: {tr.makerEmail} • Checker: {tr.checkerEmail}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* PILLAR 4: POS HARDWARE & CMI INTEGRATION */}
      {activePillar === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>أجهزة نقطة البيع (ESC/POS Thermal, Cash Drawer Kick, CMI & BullMQ Offline)</CardTitle>
            <CardDescription>
              أمر فتح درج النقود القياسي <code>1B 70 00 19 FA</code> مع تفويض بوابة CMI ومزامنة IndexedDB / BullMQ
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handlePosCmiCheckout} disabled={isPending}>
              تنفيذ عملية بيع CMI وفتح درج النقود (Execute CMI + ESC/POS Kick)
            </Button>
            <div className="grid gap-3 md:grid-cols-2">
              {initialState.posTransactions.map((tx) => (
                <div key={tx.id} className="rounded-lg border p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{tx.receiptNumber}</span>
                    <span className="text-emerald-600">{tx.totalTtcMad.toFixed(2)} MAD TTC</span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slate-500">
                    Method: {tx.paymentMethod} • CMI Auth: {tx.cmiAuthCode ?? "CASH"} • Drawer Kick:{" "}
                    {tx.cashDrawerKickCommand}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* PILLAR 5: MOROCCAN FINANCE & ACCOUNTING (CGNC & DGI SIMPL XML) */}
      {activePillar === 5 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>الفوترة الإلكترونية والضرائب (TVA 20/14/10/7/0 & DGI SIMPL XML)</CardTitle>
              <CardDescription>
                توليد قيود اليومية التلقائية وفق المخطط المحاسبي المغربي (CGNC Classes 1-8)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={dgiClientName}
                  onChange={(e) => setDgiClientName(e.target.value)}
                  className="rounded border px-3 py-2 text-xs dark:bg-slate-900"
                  placeholder="Client Name"
                />
                <input
                  type="text"
                  value={dgiClientIce}
                  onChange={(e) => setDgiClientIce(e.target.value)}
                  className="rounded border px-3 py-2 font-mono text-xs dark:bg-slate-900"
                  placeholder="15-digit ICE"
                />
                <input
                  type="number"
                  value={dgiHtMad}
                  onChange={(e) => setDgiHtMad(Number(e.target.value))}
                  className="rounded border px-3 py-2 font-mono text-xs dark:bg-slate-900"
                  placeholder="Montant HT (MAD)"
                />
                <select
                  value={dgiTvaRate}
                  onChange={(e) => setDgiTvaRate(Number(e.target.value) as 20 | 14 | 10 | 7 | 0)}
                  className="rounded border px-3 py-2 text-xs dark:bg-slate-900"
                >
                  <option value={20}>TVA 20% (Taux Normal)</option>
                  <option value={14}>TVA 14% (Transport / Énergie)</option>
                  <option value={10}>TVA 10% (Opérations Bancaires / Hôtellerie)</option>
                  <option value={7}>TVA 7% (Produits de Base)</option>
                  <option value={0}>TVA 0% (Exonéré Export)</option>
                </select>
              </div>
              <Button onClick={handleCreateCgncDgiInvoice} disabled={isPending} className="w-full">
                إصدار فاتورة DGI SIMPL XML وتوليد قيد اليومية CGNC
              </Button>
              {initialState.dgiInvoices.slice(0, 2).map((inv) => (
                <div key={inv.id} className="space-y-2 rounded border p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{inv.invoiceNumber} — {inv.clientName} (ICE: {inv.clientIce})</span>
                    <Badge>{inv.tvaRatePct}% TVA</Badge>
                  </div>
                  <div className="text-slate-500">
                    HT: {inv.htAmountMad} MAD • TVA: {inv.tvaAmountMad} MAD • TTC: {inv.ttcAmountMad} MAD
                  </div>
                  <pre className="max-h-32 overflow-x-auto rounded bg-slate-950 p-2 font-mono text-[10px] text-emerald-300">
                    {inv.dgiSimplXml}
                  </pre>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>دفتر اليومية والأستاذ العام (Grand Livre, Bilan & CPC)</CardTitle>
              <CardDescription>قيود محاسبية متوازنة 100% (المدين = الدائن)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {initialState.journalEntries.map((je) => (
                <div key={je.id} className="rounded border p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{je.entryNumber} [{je.journalCode}]</span>
                    <span className="font-mono text-emerald-600">
                      Débit: {je.totalDebitMad} = Crédit: {je.totalCreditMad} MAD
                    </span>
                  </div>
                  <div className="mt-1 text-slate-500">{je.description} ({je.lineCount} lignes CGNC)</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* PILLAR 6: OMNICHANNEL COMMERCE */}
      {activePillar === 6 && (
        <Card>
          <CardHeader>
            <CardTitle>التجارة الموحدة (WhatsApp Order Webhook, PDF Receipts & E-Commerce Sync)</CardTitle>
            <CardDescription>استقبال الطلبات عبر واتساب ومزامنة المخزون الفورية مع المتجر الإلكتروني</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleOmnichannelWhatsAppOrder} disabled={isPending}>
              محاكاة طلب واتساب جديد وإصدار إيصال PDF (Receive WhatsApp Order)
            </Button>
            <div className="grid gap-3 md:grid-cols-2">
              {initialState.omnichannelOrders.map((ord) => (
                <div key={ord.id} className="rounded border p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{ord.orderNumber} ({ord.channel})</span>
                    <span>{ord.totalTtcMad} MAD</span>
                  </div>
                  <div className="mt-1 text-slate-500">
                    Client: {ord.customerName} ({ord.customerPhone}) • PDF: {ord.pdfReceiptHash}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* PILLAR 7: AI & PREDICTIVE INTELLIGENCE */}
      {activePillar === 7 && (
        <Card>
          <CardHeader>
            <CardTitle>الذكاء التنبؤي وكشف الاحتيال والتسعير الديناميكي ثنائي الاتجاه</CardTitle>
            <CardDescription>
              تخفيض تلقائي 15% للمخزون الراكد، وزيادة 12% عند ارتفاع الطلب، مع التنبؤ بمواسم رمضان والعيد
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border p-4">
              <Badge className="bg-rose-600">Cashier Fraud Shield</Badge>
              <h4 className="mt-2 font-bold">رصد معدلات الإرجاع المشبوهة</h4>
              <p className="mt-1 text-xs text-slate-500">
                يتم تنبيه الإدارة تلقائياً عند تجاوز الكاشير نسبة 5% من الفواتير الملغاة أو المرتجعة.
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <Badge className="bg-[#EF4444] text-slate-950">Ramadan & Eid AI</Badge>
              <h4 className="mt-2 font-bold">التنبؤ الموسمي المغربي (1.85x - 2.2x)</h4>
              <p className="mt-1 text-xs text-slate-500">
                إنشاء أوامر تزويد تلقائية بالدارجة المغربية قبل نفاد المخزون في مواسم الذروة.
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <Badge className="bg-emerald-600">Bi-Directional Pricing</Badge>
              <h4 className="mt-2 font-bold">تسعير ديناميكي ذكي (-15% / +12%)</h4>
              <p className="mt-1 text-xs text-slate-500">
                تخفيض السلع البطيئة الحركة ورفع هامش الربح للسلع عالية الطلب منخفضة المخزون.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* PILLAR 8: IoT & LOGISTICS */}
      {activePillar === 8 && (
        <Card>
          <CardHeader>
            <CardTitle>تتبع السفن والشاحنات وسلسلة التبريد (MarineTraffic, Traccar & Cold Chain)</CardTitle>
            <CardDescription>مراقبة حية للحاويات البحرية والشاحنات المحلية وحساسات الحرارة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => handleColdChainPing(18.5)} disabled={isPending} variant="outline">
                نبضة تبريد طبيعية (18.5°C Nominal)
              </Button>
              <Button
                onClick={() => handleColdChainPing(28.4)}
                disabled={isPending}
                className="bg-rose-600 text-white hover:bg-rose-500"
              >
                محاكاة خرق سلسلة التبريد (28.4°C Thermal Breach)
              </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {initialState.logisticsTrackers.map((t) => (
                <div key={t.id} className="rounded border p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{t.vesselOrTruckLabel}</span>
                    <Badge className={t.isColdChainBreached ? "bg-rose-600" : "bg-emerald-600"}>
                      {t.temperatureC}°C / Max {t.maxAllowedTempC}°C
                    </Badge>
                  </div>
                  <div className="mt-1 text-slate-500">
                    {t.transportMode}: {t.routeOrigin} → {t.routeDestination}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* PILLAR 9: HR & PAYROLL (MOROCCAN LAW) */}
      {activePillar === 9 && (
        <Card>
          <CardHeader>
            <CardTitle>الموارد البشرية والرواتب المغربية (CNSS Salarié/Patronal, AMO & IR)</CardTitle>
            <CardDescription>
              احتساب آلي لاشتراكات الصندوق الوطني للضمان الاجتماعي (4.48% مسقفة / 21.09% مشغل) والضريبة على الدخل IR
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <input
                type="number"
                value={grossSalaryInput}
                onChange={(e) => setGrossSalaryInput(Number(e.target.value))}
                className="rounded border px-3 py-2 font-mono text-sm dark:bg-slate-900"
                placeholder="Salaire Brut (MAD)"
              />
              <Button onClick={handleGeneratePayrollSlip} disabled={isPending}>
                احتساب كشف الراتب المغربي (Calculate CNSS & IR)
              </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {initialState.employees.map((emp) => (
                <div key={emp.id} className="rounded border p-3 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{emp.fullName} ({emp.matricule})</span>
                    <span className="text-emerald-600">Net: {emp.netSalaryMad.toFixed(2)} MAD</span>
                  </div>
                  <div className="mt-1 text-slate-500">
                    Brut: {emp.grossSalaryMad} MAD • CNSS Salarié: {emp.cnssEmployeeMad} MAD • CNSS Patronal:{" "}
                    {emp.cnssEmployerMad} MAD • IR: {emp.irTaxMad} MAD
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* PILLAR 10: SYSTEM ADMIN & BLOCKCHAIN AUDITING */}
      {activePillar === 10 && (
        <Card>
          <CardHeader>
            <CardTitle>سجل البلوكشين غير القابل للتلاعب (SHA-256 Tamper-Proof Blockchain Ledger)</CardTitle>
            <CardDescription>تشفير جميع العمليات الحساسة بسلسلة كتل مترابطة ومفاتيح API خارجية</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {initialState.blockchainBlocks.map((blk) => (
              <div key={blk.id} className="rounded border bg-slate-950 p-3 font-mono text-xs text-slate-200">
                <div className="flex justify-between text-[#EF4444]">
                  <span>Block #{blk.blockIndex} — {blk.mutationType}</span>
                  <span>Actor: {blk.actorEmail}</span>
                </div>
                <div className="mt-1 truncate text-[10px] text-emerald-400">
                  Hash: {blk.blockHash}
                </div>
                <div className="truncate text-[10px] text-slate-500">
                  Prev: {blk.previousBlockHash}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* THE 3000 FEATURES MANDATE DATA TABLE (TOP 100 HIGH-VALUE IMPLEMENTED) */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <CardTitle>
                مصفوفة الـ 3000 ميزة وأفضل 100 ميزة ذات أعلى قيمة للأعمال (Top 100 ROI Matrix)
              </CardTitle>
              <CardDescription>
                تم توليد 3,000 ميزة عبر الركائز الـ 11 وتفعيل أفضل 100 ميزة ذات العائد الأعلى
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute start-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={featureQuery}
                  onChange={(e) => setFeatureQuery(e.target.value)}
                  placeholder="بحث في الميزات..."
                  className="rounded-md border py-1.5 pe-3 ps-8 text-xs dark:bg-slate-900"
                />
              </div>
              <select
                value={featurePillarFilter}
                onChange={(e) =>
                  setFeaturePillarFilter(e.target.value === "ALL" ? "ALL" : Number(e.target.value))
                }
                className="rounded-md border px-2.5 py-1.5 text-xs dark:bg-slate-900"
              >
                <option value="ALL">جميع الركائز (11 Pillars)</option>
                {PILLAR_TABS.map((p) => (
                  <option key={p.id} value={p.id}>
                    Pillar {p.id}
                  </option>
                ))}
              </select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortAsc((prev) => !prev)}
                className="text-xs"
              >
                <ArrowUpDown className="me-1 h-3.5 w-3.5" />
                ROI {sortAsc ? "↑" : "↓"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 overflow-y-auto rounded-lg border">
            <table className="w-full text-start text-xs">
              <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <tr>
                  <th className="p-2.5 text-start font-bold">الكود (Code)</th>
                  <th className="p-2.5 text-start font-bold">الركيزة (Pillar)</th>
                  <th className="p-2.5 text-start font-bold">الوحدة (Module)</th>
                  <th className="p-2.5 text-start font-bold">الوصف (Description AR / FR)</th>
                  <th className="p-2.5 text-start font-bold">ROI</th>
                  <th className="p-2.5 text-start font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredFeatures.slice(0, 35).map((feat) => (
                  <tr key={feat.code} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/50">
                    <td className="p-2.5 font-mono font-semibold text-[#EF4444] dark:text-[#EF4444]">
                      {feat.code}
                    </td>
                    <td className="p-2.5">
                      P{feat.pillarNumber} — {feat.pillarName}
                    </td>
                    <td className="p-2.5 font-medium">{feat.moduleName}</td>
                    <td className="p-2.5">
                      <div className="font-semibold">{feat.titleAr}</div>
                      <div className="text-[11px] text-slate-500">{feat.titleFr}</div>
                    </td>
                    <td className="p-2.5 font-mono font-bold text-emerald-600">
                      {feat.roiScore}%
                    </td>
                    <td className="p-2.5">
                      <Badge className="bg-emerald-600 text-white">ACTIVE TOP-100</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
