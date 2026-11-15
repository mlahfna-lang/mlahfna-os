-- CreateEnum
CREATE TYPE "MoroccanSeason" AS ENUM ('REGULAR', 'RAMADAN', 'EID_AL_FITR', 'EID_AL_ADHA', 'SUMMER');

-- CreateEnum
CREATE TYPE "BranchOrderStatus" AS ENUM ('DRAFT', 'SENT_TO_CENTRAL_WAREHOUSE', 'APPROVED', 'FULFILLED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PurchaseOrderStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AnomalyType" AS ENUM ('CASHIER_RETURN_SPIKE', 'MASSIVE_CASH_DIFFERENCE', 'UNJUSTIFIED_STOCK_ADJUSTMENT');

-- CreateEnum
CREATE TYPE "AnomalySeverity" AS ENUM ('HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "DualAuthStatus" AS ENUM ('PENDING_DUAL_AUTH', 'EXECUTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "DualAuthActionType" AS ENUM ('DESTROY_STOCK', 'EDIT_CLOSED_INVOICE');

-- CreateTable
CREATE TABLE "Branch" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "managerName" TEXT NOT NULL,
    "managerPhone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Branch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'MLAHFNA_LUXE',
    "basePosPriceMad" DOUBLE PRECISION NOT NULL,
    "currentPosPriceMad" DOUBLE PRECISION NOT NULL,
    "discountPct" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "isDynamicDiscountActive" BOOLEAN NOT NULL DEFAULT false,
    "highStockThreshold" INTEGER NOT NULL DEFAULT 100,
    "lowStockThreshold" INTEGER NOT NULL DEFAULT 25,
    "lastSoldAt" TIMESTAMP(3),
    "cgncAccountCode" TEXT NOT NULL DEFAULT '7111',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockLevel" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "dailyVelocity" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "lastSoldAt" TIMESTAMP(3),
    "reorderThreshold" INTEGER NOT NULL DEFAULT 30,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StockLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BranchSale" (
    "id" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "totalAmountMad" DOUBLE PRECISION NOT NULL,
    "season" "MoroccanSeason" NOT NULL DEFAULT 'REGULAR',
    "soldAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BranchSale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BranchOrder" (
    "id" TEXT NOT NULL,
    "orderCode" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "requestedQty" INTEGER NOT NULL,
    "daysUntilStockout" INTEGER NOT NULL,
    "seasonContext" "MoroccanSeason" NOT NULL DEFAULT 'REGULAR',
    "seasonMultiplier" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "status" "BranchOrderStatus" NOT NULL DEFAULT 'DRAFT',
    "darijaAlertMessage" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BranchOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PurchaseOrder" (
    "id" TEXT NOT NULL,
    "poNumber" TEXT NOT NULL,
    "supplierName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "totalAmountMad" DOUBLE PRECISION NOT NULL,
    "status" "PurchaseOrderStatus" NOT NULL DEFAULT 'PENDING',
    "approvedBy" TEXT,
    "approvedVia" TEXT,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PurchaseOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WhatsAppWebhookLog" (
    "id" TEXT NOT NULL,
    "senderPhone" TEXT NOT NULL,
    "incomingMessage" TEXT NOT NULL,
    "replyMessage" TEXT NOT NULL,
    "commandType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WhatsAppWebhookLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PosSession" (
    "id" TEXT NOT NULL,
    "sessionCode" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "cashierCode" TEXT NOT NULL,
    "cashierName" TEXT NOT NULL,
    "totalTransactions" INTEGER NOT NULL DEFAULT 0,
    "returnCount" INTEGER NOT NULL DEFAULT 0,
    "returnRatePct" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "expectedCashMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "actualCashMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cashDifferenceMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "openedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closedAt" TIMESTAMP(3),

    CONSTRAINT "PosSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockAdjustment" (
    "id" TEXT NOT NULL,
    "adjustmentCode" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "quantityDelta" INTEGER NOT NULL,
    "reason" TEXT,
    "performedBy" TEXT NOT NULL,
    "dualAuthStatus" "DualAuthStatus" NOT NULL DEFAULT 'EXECUTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockAdjustment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FraudAnomaly" (
    "id" TEXT NOT NULL,
    "anomalyCode" TEXT NOT NULL,
    "type" "AnomalyType" NOT NULL,
    "severity" "AnomalySeverity" NOT NULL DEFAULT 'CRITICAL',
    "subjectLabel" TEXT NOT NULL,
    "branchName" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleFr" TEXT NOT NULL,
    "descriptionAr" TEXT NOT NULL,
    "descriptionFr" TEXT NOT NULL,
    "observedValue" DOUBLE PRECISION NOT NULL,
    "normalBaseline" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "isAcknowledged" BOOLEAN NOT NULL DEFAULT false,
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FraudAnomaly_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DualAuthRequest" (
    "id" TEXT NOT NULL,
    "requestCode" TEXT NOT NULL,
    "actionType" "DualAuthActionType" NOT NULL,
    "targetCode" TEXT NOT NULL,
    "targetTitle" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "impactAmountMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "impactQty" INTEGER NOT NULL DEFAULT 0,
    "status" "DualAuthStatus" NOT NULL DEFAULT 'PENDING_DUAL_AUTH',
    "makerEmail" TEXT NOT NULL,
    "makerName" TEXT NOT NULL,
    "makerRole" TEXT NOT NULL DEFAULT 'MANAGER',
    "checkerEmail" TEXT,
    "checkerName" TEXT,
    "checkerRole" TEXT,
    "executedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DualAuthRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Branch_code_key" ON "Branch"("code");

-- CreateIndex
CREATE INDEX "Branch_code_idx" ON "Branch"("code");

-- CreateIndex
CREATE INDEX "Branch_city_idx" ON "Branch"("city");

-- CreateIndex
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");

-- CreateIndex
CREATE INDEX "Product_sku_idx" ON "Product"("sku");

-- CreateIndex
CREATE INDEX "Product_isDynamicDiscountActive_idx" ON "Product"("isDynamicDiscountActive");

-- CreateIndex
CREATE INDEX "StockLevel_branchId_idx" ON "StockLevel"("branchId");

-- CreateIndex
CREATE INDEX "StockLevel_productId_idx" ON "StockLevel"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "StockLevel_productId_branchId_key" ON "StockLevel"("productId", "branchId");

-- CreateIndex
CREATE INDEX "BranchSale_branchId_soldAt_idx" ON "BranchSale"("branchId", "soldAt");

-- CreateIndex
CREATE INDEX "BranchSale_productId_soldAt_idx" ON "BranchSale"("productId", "soldAt");

-- CreateIndex
CREATE INDEX "BranchSale_soldAt_idx" ON "BranchSale"("soldAt");

-- CreateIndex
CREATE UNIQUE INDEX "BranchOrder_orderCode_key" ON "BranchOrder"("orderCode");

-- CreateIndex
CREATE INDEX "BranchOrder_branchId_status_idx" ON "BranchOrder"("branchId", "status");

-- CreateIndex
CREATE INDEX "BranchOrder_productId_idx" ON "BranchOrder"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "PurchaseOrder_poNumber_key" ON "PurchaseOrder"("poNumber");

-- CreateIndex
CREATE INDEX "PurchaseOrder_poNumber_idx" ON "PurchaseOrder"("poNumber");

-- CreateIndex
CREATE INDEX "PurchaseOrder_status_idx" ON "PurchaseOrder"("status");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookLog_createdAt_idx" ON "WhatsAppWebhookLog"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PosSession_sessionCode_key" ON "PosSession"("sessionCode");

-- CreateIndex
CREATE INDEX "PosSession_branchId_idx" ON "PosSession"("branchId");

-- CreateIndex
CREATE INDEX "PosSession_cashierCode_idx" ON "PosSession"("cashierCode");

-- CreateIndex
CREATE UNIQUE INDEX "StockAdjustment_adjustmentCode_key" ON "StockAdjustment"("adjustmentCode");

-- CreateIndex
CREATE INDEX "StockAdjustment_branchId_idx" ON "StockAdjustment"("branchId");

-- CreateIndex
CREATE INDEX "StockAdjustment_productId_idx" ON "StockAdjustment"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "FraudAnomaly_anomalyCode_key" ON "FraudAnomaly"("anomalyCode");

-- CreateIndex
CREATE INDEX "FraudAnomaly_type_idx" ON "FraudAnomaly"("type");

-- CreateIndex
CREATE INDEX "FraudAnomaly_severity_idx" ON "FraudAnomaly"("severity");

-- CreateIndex
CREATE INDEX "FraudAnomaly_detectedAt_idx" ON "FraudAnomaly"("detectedAt");

-- CreateIndex
CREATE UNIQUE INDEX "DualAuthRequest_requestCode_key" ON "DualAuthRequest"("requestCode");

-- CreateIndex
CREATE INDEX "DualAuthRequest_status_idx" ON "DualAuthRequest"("status");

-- CreateIndex
CREATE INDEX "DualAuthRequest_actionType_idx" ON "DualAuthRequest"("actionType");

-- AddForeignKey
ALTER TABLE "StockLevel" ADD CONSTRAINT "StockLevel_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockLevel" ADD CONSTRAINT "StockLevel_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BranchSale" ADD CONSTRAINT "BranchSale_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BranchSale" ADD CONSTRAINT "BranchSale_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BranchOrder" ADD CONSTRAINT "BranchOrder_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BranchOrder" ADD CONSTRAINT "BranchOrder_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PosSession" ADD CONSTRAINT "PosSession_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockAdjustment" ADD CONSTRAINT "StockAdjustment_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockAdjustment" ADD CONSTRAINT "StockAdjustment_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
