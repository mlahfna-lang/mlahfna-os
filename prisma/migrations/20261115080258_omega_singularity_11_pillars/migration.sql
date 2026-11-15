-- CreateEnum
CREATE TYPE "StockTransferStatus" AS ENUM ('PENDING_MAKER', 'APPROVED_CHECKER', 'IN_TRANSIT', 'RECEIVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "PosPaymentMethod" AS ENUM ('CASH', 'CMI_CARD', 'OFFLINE_QUEUE');

-- CreateEnum
CREATE TYPE "OfflineQueueStatus" AS ENUM ('QUEUED', 'PROCESSING', 'SYNCED', 'FAILED');

-- CreateEnum
CREATE TYPE "CgncJournalCode" AS ENUM ('ACH', 'VTE', 'BNQ', 'CAI', 'OD');

-- CreateEnum
CREATE TYPE "DgiInvoiceStatus" AS ENUM ('DRAFT', 'VALIDATED', 'DECLARED_DGI', 'CLOSED');

-- CreateEnum
CREATE TYPE "OmnichannelSource" AS ENUM ('WHATSAPP', 'SHOPIFY_ECOM', 'B2B_PORTAL');

-- CreateEnum
CREATE TYPE "LogisticsTransportMode" AS ENUM ('MARINE_TRAFFIC_VESSEL', 'TRACCAR_TRUCK', 'COLD_CHAIN_REEFER');

-- AlterTable
ALTER TABLE "Branch" ADD COLUMN     "brandId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "branchId" TEXT;

-- CreateTable
CREATE TABLE "Brand" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "segment" TEXT NOT NULL DEFAULT 'HAUTE_COUTURE_SAHARIENNE',
    "companyId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PosDevice" (
    "id" TEXT NOT NULL,
    "deviceCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "terminalSerial" TEXT NOT NULL,
    "ipAddress" TEXT NOT NULL DEFAULT '192.168.1.50',
    "printerModel" TEXT NOT NULL DEFAULT 'EPSON_TM_T20III_ESCPOS',
    "cashDrawerEnabled" BOOLEAN NOT NULL DEFAULT true,
    "usbScannerPort" TEXT NOT NULL DEFAULT '/dev/hidraw0',
    "isOnline" BOOLEAN NOT NULL DEFAULT true,
    "lastSyncAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PosDevice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebAuthnCredential" (
    "id" TEXT NOT NULL,
    "credentialId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "publicKey" TEXT NOT NULL,
    "counter" INTEGER NOT NULL DEFAULT 0,
    "deviceLabel" TEXT NOT NULL DEFAULT 'TouchID / FaceID Passkey',
    "transports" TEXT NOT NULL DEFAULT 'internal,hybrid',
    "lastVerifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebAuthnCredential_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HoneypotTrapLog" (
    "id" TEXT NOT NULL,
    "trapRoute" TEXT NOT NULL,
    "attackerIp" TEXT NOT NULL,
    "userAgent" TEXT NOT NULL,
    "payloadDigest" TEXT NOT NULL,
    "threatSeverity" TEXT NOT NULL DEFAULT 'CRITICAL_ZERO_TRUST_BREACH',
    "autoBlocked" BOOLEAN NOT NULL DEFAULT true,
    "triggeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HoneypotTrapLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShippingContainer" (
    "id" TEXT NOT NULL,
    "containerCode" TEXT NOT NULL,
    "sealNumber" TEXT NOT NULL,
    "vesselName" TEXT NOT NULL DEFAULT 'CMA CGM TANGER MED EXPRESS',
    "imoNumber" TEXT NOT NULL DEFAULT 'IMO-9839179',
    "originPort" TEXT NOT NULL DEFAULT 'Ningbo-Zhoushan, China',
    "destinationPort" TEXT NOT NULL DEFAULT 'Tanger-Med Port, Morocco',
    "status" TEXT NOT NULL DEFAULT 'IN_TRANSIT_MEDITERRANEAN',
    "latitude" DOUBLE PRECISION NOT NULL DEFAULT 35.8894,
    "longitude" DOUBLE PRECISION NOT NULL DEFAULT -5.5028,
    "temperatureC" DOUBLE PRECISION NOT NULL DEFAULT 19.5,
    "humidityPct" DOUBLE PRECISION NOT NULL DEFAULT 44.0,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShippingContainer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartonBox" (
    "id" TEXT NOT NULL,
    "cartonCode" TEXT NOT NULL,
    "qrCode" TEXT NOT NULL,
    "containerId" TEXT NOT NULL,
    "batchCode" TEXT NOT NULL,
    "branchCode" TEXT,
    "weightKg" DOUBLE PRECISION NOT NULL DEFAULT 18.5,
    "itemCapacity" INTEGER NOT NULL DEFAULT 25,
    "status" TEXT NOT NULL DEFAULT 'SEALED_IN_CONTAINER',
    "scannedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CartonBox_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TraceableItem" (
    "id" TEXT NOT NULL,
    "serialCode" TEXT NOT NULL,
    "qrCode" TEXT NOT NULL,
    "cartonId" TEXT NOT NULL,
    "productSku" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "originFactory" TEXT NOT NULL DEFAULT 'Hangzhou Silk & Tadla Cotton Mill',
    "currentHolder" TEXT NOT NULL DEFAULT 'Entrepôt Central Casablanca',
    "stage" TEXT NOT NULL DEFAULT 'BOUND_TO_CARTON',
    "customerPhone" TEXT,
    "soldAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TraceableItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockTransfer" (
    "id" TEXT NOT NULL,
    "transferCode" TEXT NOT NULL,
    "fromBranchCode" TEXT NOT NULL,
    "toBranchCode" TEXT NOT NULL,
    "productSku" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "status" "StockTransferStatus" NOT NULL DEFAULT 'PENDING_MAKER',
    "makerEmail" TEXT NOT NULL,
    "checkerEmail" TEXT,
    "receivedByEmail" TEXT,
    "scannedBarcodes" TEXT NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StockTransfer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BranchReceiptScan" (
    "id" TEXT NOT NULL,
    "orderCode" TEXT NOT NULL,
    "branchCode" TEXT NOT NULL,
    "scannedBarcode" TEXT NOT NULL,
    "expectedSku" TEXT NOT NULL,
    "isMatched" BOOLEAN NOT NULL,
    "rejectionReason" TEXT,
    "scannedByEmail" TEXT NOT NULL,
    "scannedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BranchReceiptScan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PosTransaction" (
    "id" TEXT NOT NULL,
    "receiptNumber" TEXT NOT NULL,
    "branchCode" TEXT NOT NULL,
    "posDeviceId" TEXT NOT NULL,
    "cashierEmail" TEXT NOT NULL,
    "subtotalHtMad" DOUBLE PRECISION NOT NULL,
    "tvaRatePct" DOUBLE PRECISION NOT NULL DEFAULT 20,
    "tvaAmountMad" DOUBLE PRECISION NOT NULL,
    "totalTtcMad" DOUBLE PRECISION NOT NULL,
    "paymentMethod" "PosPaymentMethod" NOT NULL DEFAULT 'CMI_CARD',
    "cmiAuthCode" TEXT,
    "cmiStan" TEXT,
    "escPosHexCommand" TEXT NOT NULL,
    "cashDrawerKickCommand" TEXT NOT NULL DEFAULT '1B700019FA',
    "isOfflineSynced" BOOLEAN NOT NULL DEFAULT true,
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PosTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OfflineSyncJob" (
    "id" TEXT NOT NULL,
    "jobKey" TEXT NOT NULL,
    "posDeviceId" TEXT NOT NULL,
    "branchCode" TEXT NOT NULL,
    "bullMqQueue" TEXT NOT NULL DEFAULT 'pos-offline-sync-queue',
    "payloadJson" TEXT NOT NULL,
    "status" "OfflineQueueStatus" NOT NULL DEFAULT 'SYNCED',
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OfflineSyncJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JournalEntry" (
    "id" TEXT NOT NULL,
    "entryNumber" TEXT NOT NULL,
    "journalCode" "CgncJournalCode" NOT NULL DEFAULT 'VTE',
    "entryDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,
    "referenceDoc" TEXT NOT NULL,
    "totalDebitMad" DOUBLE PRECISION NOT NULL,
    "totalCreditMad" DOUBLE PRECISION NOT NULL,
    "isBalanced" BOOLEAN NOT NULL DEFAULT true,
    "blockchainHash" TEXT NOT NULL,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JournalEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JournalLine" (
    "id" TEXT NOT NULL,
    "journalEntryId" TEXT NOT NULL,
    "accountCode" TEXT NOT NULL,
    "accountName" TEXT NOT NULL,
    "classNumber" INTEGER NOT NULL,
    "debitMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "creditMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tvaRatePct" DOUBLE PRECISION,

    CONSTRAINT "JournalLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxInvoiceDgi" (
    "id" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientIce" TEXT NOT NULL,
    "htAmountMad" DOUBLE PRECISION NOT NULL,
    "tvaRatePct" DOUBLE PRECISION NOT NULL DEFAULT 20,
    "tvaAmountMad" DOUBLE PRECISION NOT NULL,
    "ttcAmountMad" DOUBLE PRECISION NOT NULL,
    "dgiSimplXml" TEXT NOT NULL,
    "status" "DgiInvoiceStatus" NOT NULL DEFAULT 'DECLARED_DGI',
    "companyId" TEXT,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaxInvoiceDgi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OmnichannelOrder" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "channel" "OmnichannelSource" NOT NULL DEFAULT 'WHATSAPP',
    "customerName" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "branchCode" TEXT NOT NULL,
    "itemsSummary" TEXT NOT NULL,
    "totalTtcMad" DOUBLE PRECISION NOT NULL,
    "pdfReceiptHash" TEXT NOT NULL,
    "ecomSyncStatus" TEXT NOT NULL DEFAULT 'SYNCED_REALTIME',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OmnichannelOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogisticsTelemetry" (
    "id" TEXT NOT NULL,
    "trackerCode" TEXT NOT NULL,
    "transportMode" "LogisticsTransportMode" NOT NULL DEFAULT 'MARINE_TRAFFIC_VESSEL',
    "vesselOrTruckLabel" TEXT NOT NULL,
    "routeOrigin" TEXT NOT NULL,
    "routeDestination" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "speedKnotsOrKmh" DOUBLE PRECISION NOT NULL DEFAULT 18.4,
    "temperatureC" DOUBLE PRECISION NOT NULL DEFAULT 18.0,
    "maxAllowedTempC" DOUBLE PRECISION NOT NULL DEFAULT 24.0,
    "isColdChainBreached" BOOLEAN NOT NULL DEFAULT false,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LogisticsTelemetry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Employee" (
    "id" TEXT NOT NULL,
    "matricule" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "cin" TEXT NOT NULL,
    "cnssNumber" TEXT NOT NULL,
    "roleTitle" TEXT NOT NULL,
    "branchId" TEXT,
    "grossSalaryMad" DOUBLE PRECISION NOT NULL,
    "familyDependents" INTEGER NOT NULL DEFAULT 0,
    "cnssEmployeeMad" DOUBLE PRECISION NOT NULL,
    "cnssEmployerMad" DOUBLE PRECISION NOT NULL,
    "amoEmployeeMad" DOUBLE PRECISION NOT NULL,
    "irTaxMad" DOUBLE PRECISION NOT NULL,
    "netSalaryMad" DOUBLE PRECISION NOT NULL,
    "attendanceRatePct" DOUBLE PRECISION NOT NULL DEFAULT 99.2,
    "leaveBalanceDays" DOUBLE PRECISION NOT NULL DEFAULT 18.0,
    "performanceScore" DOUBLE PRECISION NOT NULL DEFAULT 95.0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "hiredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollSlip" (
    "id" TEXT NOT NULL,
    "slipCode" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "periodMonth" TEXT NOT NULL,
    "grossMad" DOUBLE PRECISION NOT NULL,
    "cnssEmployeeMad" DOUBLE PRECISION NOT NULL,
    "cnssEmployerMad" DOUBLE PRECISION NOT NULL,
    "amoEmployeeMad" DOUBLE PRECISION NOT NULL,
    "taxableNetMad" DOUBLE PRECISION NOT NULL,
    "irTaxMad" DOUBLE PRECISION NOT NULL,
    "netPayableMad" DOUBLE PRECISION NOT NULL,
    "cgncJournalRef" TEXT NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollSlip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlockchainAuditBlock" (
    "id" TEXT NOT NULL,
    "blockIndex" INTEGER NOT NULL,
    "mutationType" TEXT NOT NULL,
    "entityName" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "actorEmail" TEXT NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "previousBlockHash" TEXT NOT NULL,
    "blockHash" TEXT NOT NULL,
    "minedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BlockchainAuditBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExternalApiKey" (
    "id" TEXT NOT NULL,
    "keyName" TEXT NOT NULL,
    "keyPrefix" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "scopes" TEXT NOT NULL DEFAULT 'pos:sync,ecom:webhook,dgi:simpl,traccar:iot',
    "webhookUrl" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExternalApiKey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SingularityBriefing" (
    "id" TEXT NOT NULL,
    "briefingCode" TEXT NOT NULL,
    "targetBranchCode" TEXT NOT NULL,
    "targetBranchName" TEXT NOT NULL,
    "salesDeltaPct" DOUBLE PRECISION NOT NULL,
    "targetProductSku" TEXT NOT NULL,
    "suggestedDiscountPct" DOUBLE PRECISION NOT NULL,
    "coCeoReportEn" TEXT NOT NULL,
    "coCeoReportAr" TEXT NOT NULL,
    "coCeoReportFr" TEXT NOT NULL,
    "whatsappSentToOwner" BOOLEAN NOT NULL DEFAULT true,
    "generativeUiWidgetsPayload" TEXT NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SingularityBriefing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Brand_code_key" ON "Brand"("code");

-- CreateIndex
CREATE INDEX "Brand_code_idx" ON "Brand"("code");

-- CreateIndex
CREATE INDEX "Brand_companyId_idx" ON "Brand"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "PosDevice_deviceCode_key" ON "PosDevice"("deviceCode");

-- CreateIndex
CREATE UNIQUE INDEX "PosDevice_terminalSerial_key" ON "PosDevice"("terminalSerial");

-- CreateIndex
CREATE INDEX "PosDevice_deviceCode_idx" ON "PosDevice"("deviceCode");

-- CreateIndex
CREATE INDEX "PosDevice_branchId_idx" ON "PosDevice"("branchId");

-- CreateIndex
CREATE UNIQUE INDEX "WebAuthnCredential_credentialId_key" ON "WebAuthnCredential"("credentialId");

-- CreateIndex
CREATE INDEX "WebAuthnCredential_userId_idx" ON "WebAuthnCredential"("userId");

-- CreateIndex
CREATE INDEX "HoneypotTrapLog_trapRoute_idx" ON "HoneypotTrapLog"("trapRoute");

-- CreateIndex
CREATE INDEX "HoneypotTrapLog_triggeredAt_idx" ON "HoneypotTrapLog"("triggeredAt");

-- CreateIndex
CREATE UNIQUE INDEX "ShippingContainer_containerCode_key" ON "ShippingContainer"("containerCode");

-- CreateIndex
CREATE INDEX "ShippingContainer_containerCode_idx" ON "ShippingContainer"("containerCode");

-- CreateIndex
CREATE INDEX "ShippingContainer_status_idx" ON "ShippingContainer"("status");

-- CreateIndex
CREATE UNIQUE INDEX "CartonBox_cartonCode_key" ON "CartonBox"("cartonCode");

-- CreateIndex
CREATE UNIQUE INDEX "CartonBox_qrCode_key" ON "CartonBox"("qrCode");

-- CreateIndex
CREATE INDEX "CartonBox_cartonCode_idx" ON "CartonBox"("cartonCode");

-- CreateIndex
CREATE INDEX "CartonBox_containerId_idx" ON "CartonBox"("containerId");

-- CreateIndex
CREATE UNIQUE INDEX "TraceableItem_serialCode_key" ON "TraceableItem"("serialCode");

-- CreateIndex
CREATE UNIQUE INDEX "TraceableItem_qrCode_key" ON "TraceableItem"("qrCode");

-- CreateIndex
CREATE INDEX "TraceableItem_serialCode_idx" ON "TraceableItem"("serialCode");

-- CreateIndex
CREATE INDEX "TraceableItem_cartonId_idx" ON "TraceableItem"("cartonId");

-- CreateIndex
CREATE INDEX "TraceableItem_productSku_idx" ON "TraceableItem"("productSku");

-- CreateIndex
CREATE UNIQUE INDEX "StockTransfer_transferCode_key" ON "StockTransfer"("transferCode");

-- CreateIndex
CREATE INDEX "StockTransfer_transferCode_idx" ON "StockTransfer"("transferCode");

-- CreateIndex
CREATE INDEX "StockTransfer_status_idx" ON "StockTransfer"("status");

-- CreateIndex
CREATE INDEX "StockTransfer_fromBranchCode_toBranchCode_idx" ON "StockTransfer"("fromBranchCode", "toBranchCode");

-- CreateIndex
CREATE INDEX "BranchReceiptScan_orderCode_idx" ON "BranchReceiptScan"("orderCode");

-- CreateIndex
CREATE INDEX "BranchReceiptScan_branchCode_idx" ON "BranchReceiptScan"("branchCode");

-- CreateIndex
CREATE UNIQUE INDEX "PosTransaction_receiptNumber_key" ON "PosTransaction"("receiptNumber");

-- CreateIndex
CREATE UNIQUE INDEX "PosTransaction_idempotencyKey_key" ON "PosTransaction"("idempotencyKey");

-- CreateIndex
CREATE INDEX "PosTransaction_branchCode_createdAt_idx" ON "PosTransaction"("branchCode", "createdAt");

-- CreateIndex
CREATE INDEX "PosTransaction_posDeviceId_idx" ON "PosTransaction"("posDeviceId");

-- CreateIndex
CREATE UNIQUE INDEX "OfflineSyncJob_jobKey_key" ON "OfflineSyncJob"("jobKey");

-- CreateIndex
CREATE INDEX "OfflineSyncJob_status_idx" ON "OfflineSyncJob"("status");

-- CreateIndex
CREATE INDEX "OfflineSyncJob_posDeviceId_idx" ON "OfflineSyncJob"("posDeviceId");

-- CreateIndex
CREATE UNIQUE INDEX "JournalEntry_entryNumber_key" ON "JournalEntry"("entryNumber");

-- CreateIndex
CREATE INDEX "JournalEntry_entryNumber_idx" ON "JournalEntry"("entryNumber");

-- CreateIndex
CREATE INDEX "JournalEntry_journalCode_entryDate_idx" ON "JournalEntry"("journalCode", "entryDate");

-- CreateIndex
CREATE INDEX "JournalLine_journalEntryId_idx" ON "JournalLine"("journalEntryId");

-- CreateIndex
CREATE INDEX "JournalLine_accountCode_idx" ON "JournalLine"("accountCode");

-- CreateIndex
CREATE UNIQUE INDEX "TaxInvoiceDgi_invoiceNumber_key" ON "TaxInvoiceDgi"("invoiceNumber");

-- CreateIndex
CREATE INDEX "TaxInvoiceDgi_invoiceNumber_idx" ON "TaxInvoiceDgi"("invoiceNumber");

-- CreateIndex
CREATE INDEX "TaxInvoiceDgi_status_idx" ON "TaxInvoiceDgi"("status");

-- CreateIndex
CREATE UNIQUE INDEX "OmnichannelOrder_orderNumber_key" ON "OmnichannelOrder"("orderNumber");

-- CreateIndex
CREATE INDEX "OmnichannelOrder_channel_idx" ON "OmnichannelOrder"("channel");

-- CreateIndex
CREATE INDEX "OmnichannelOrder_branchCode_idx" ON "OmnichannelOrder"("branchCode");

-- CreateIndex
CREATE UNIQUE INDEX "LogisticsTelemetry_trackerCode_key" ON "LogisticsTelemetry"("trackerCode");

-- CreateIndex
CREATE INDEX "LogisticsTelemetry_transportMode_idx" ON "LogisticsTelemetry"("transportMode");

-- CreateIndex
CREATE INDEX "LogisticsTelemetry_isColdChainBreached_idx" ON "LogisticsTelemetry"("isColdChainBreached");

-- CreateIndex
CREATE UNIQUE INDEX "Employee_matricule_key" ON "Employee"("matricule");

-- CreateIndex
CREATE UNIQUE INDEX "Employee_cin_key" ON "Employee"("cin");

-- CreateIndex
CREATE UNIQUE INDEX "Employee_cnssNumber_key" ON "Employee"("cnssNumber");

-- CreateIndex
CREATE INDEX "Employee_matricule_idx" ON "Employee"("matricule");

-- CreateIndex
CREATE INDEX "Employee_branchId_idx" ON "Employee"("branchId");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollSlip_slipCode_key" ON "PayrollSlip"("slipCode");

-- CreateIndex
CREATE INDEX "PayrollSlip_employeeId_periodMonth_idx" ON "PayrollSlip"("employeeId", "periodMonth");

-- CreateIndex
CREATE UNIQUE INDEX "BlockchainAuditBlock_blockIndex_key" ON "BlockchainAuditBlock"("blockIndex");

-- CreateIndex
CREATE UNIQUE INDEX "BlockchainAuditBlock_blockHash_key" ON "BlockchainAuditBlock"("blockHash");

-- CreateIndex
CREATE INDEX "BlockchainAuditBlock_blockIndex_idx" ON "BlockchainAuditBlock"("blockIndex");

-- CreateIndex
CREATE INDEX "BlockchainAuditBlock_entityName_idx" ON "BlockchainAuditBlock"("entityName");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalApiKey_keyPrefix_key" ON "ExternalApiKey"("keyPrefix");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalApiKey_keyHash_key" ON "ExternalApiKey"("keyHash");

-- CreateIndex
CREATE INDEX "ExternalApiKey_keyPrefix_idx" ON "ExternalApiKey"("keyPrefix");

-- CreateIndex
CREATE UNIQUE INDEX "SingularityBriefing_briefingCode_key" ON "SingularityBriefing"("briefingCode");

-- CreateIndex
CREATE INDEX "SingularityBriefing_targetBranchCode_idx" ON "SingularityBriefing"("targetBranchCode");

-- CreateIndex
CREATE INDEX "SingularityBriefing_generatedAt_idx" ON "SingularityBriefing"("generatedAt");

-- CreateIndex
CREATE INDEX "Branch_brandId_idx" ON "Branch"("brandId");

-- CreateIndex
CREATE INDEX "User_branchId_idx" ON "User"("branchId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Branch" ADD CONSTRAINT "Branch_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Brand" ADD CONSTRAINT "Brand_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PosDevice" ADD CONSTRAINT "PosDevice_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebAuthnCredential" ADD CONSTRAINT "WebAuthnCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShippingContainer" ADD CONSTRAINT "ShippingContainer_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartonBox" ADD CONSTRAINT "CartonBox_containerId_fkey" FOREIGN KEY ("containerId") REFERENCES "ShippingContainer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TraceableItem" ADD CONSTRAINT "TraceableItem_cartonId_fkey" FOREIGN KEY ("cartonId") REFERENCES "CartonBox"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PosTransaction" ADD CONSTRAINT "PosTransaction_posDeviceId_fkey" FOREIGN KEY ("posDeviceId") REFERENCES "PosDevice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OfflineSyncJob" ADD CONSTRAINT "OfflineSyncJob_posDeviceId_fkey" FOREIGN KEY ("posDeviceId") REFERENCES "PosDevice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalEntry" ADD CONSTRAINT "JournalEntry_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalLine" ADD CONSTRAINT "JournalLine_journalEntryId_fkey" FOREIGN KEY ("journalEntryId") REFERENCES "JournalEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaxInvoiceDgi" ADD CONSTRAINT "TaxInvoiceDgi_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollSlip" ADD CONSTRAINT "PayrollSlip_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
