-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "InvestorContractStatus" AS ENUM ('PENDING', 'READY_FOR_PAYOUT', 'PROCESSING', 'PAID', 'FAILED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "PayoutPaymentMethod" AS ENUM ('BANK_TRANSFER', 'CASH', 'CRYPTO');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "PayoutTransactionStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AlterTable ShippingContainer
ALTER TABLE "ShippingContainer"
  ADD COLUMN IF NOT EXISTS "supplierName" TEXT NOT NULL DEFAULT 'Coopérative Cotonnière Tadla & Filature Atlas',
  ADD COLUMN IF NOT EXISTS "allowEarlyPayoutOnArrival" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "productCostMad" DECIMAL(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "shippingCostMad" DECIMAL(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "customsCostMad" DECIMAL(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "taxesCostMad" DECIMAL(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "otherCostsMad" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- CreateTable SalesOrderLine
CREATE TABLE IF NOT EXISTS "SalesOrderLine" (
    "id" TEXT NOT NULL,
    "containerId" TEXT NOT NULL,
    "traceableItemId" TEXT,
    "productSku" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "totalPrice" DECIMAL(12,2) NOT NULL,
    "isReturned" BOOLEAN NOT NULL DEFAULT false,
    "soldAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SalesOrderLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable InvestorContract
CREATE TABLE IF NOT EXISTS "InvestorContract" (
    "id" TEXT NOT NULL,
    "contractCode" TEXT NOT NULL,
    "containerId" TEXT NOT NULL,
    "investorId" TEXT NOT NULL,
    "investorName" TEXT NOT NULL,
    "investorPhone" TEXT NOT NULL DEFAULT '+212661445566',
    "investmentAmount" DECIMAL(12,2) NOT NULL,
    "profitSharePercent" DECIMAL(5,2) NOT NULL,
    "withholdingTaxPercent" DECIMAL(5,2) NOT NULL DEFAULT 15.00,
    "status" "InvestorContractStatus" NOT NULL DEFAULT 'PENDING',
    "totalRevenueMad" DECIMAL(12,2),
    "totalCostsMad" DECIMAL(12,2),
    "netProfitMad" DECIMAL(12,2),
    "grossPayoutMad" DECIMAL(12,2),
    "taxDeductionMad" DECIMAL(12,2),
    "negativeAdjustmentAppliedMad" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "payoutAmount" DECIMAL(12,2),
    "payoutDate" TIMESTAMP(3),
    "makerFinanceManagerEmail" TEXT,
    "checkerSuperAdminEmail" TEXT,
    "whatsappDispatched" BOOLEAN NOT NULL DEFAULT false,
    "whatsappMessagePreview" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InvestorContract_pkey" PRIMARY KEY ("id")
);

-- CreateTable PayoutTransaction
CREATE TABLE IF NOT EXISTS "PayoutTransaction" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "paymentMethod" "PayoutPaymentMethod" NOT NULL DEFAULT 'BANK_TRANSFER',
    "transactionReference" TEXT NOT NULL,
    "status" "PayoutTransactionStatus" NOT NULL DEFAULT 'PENDING',
    "webhookPayloadJson" TEXT,
    "executedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayoutTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable NegativeAdjustment
CREATE TABLE IF NOT EXISTS "NegativeAdjustment" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "investorId" TEXT NOT NULL,
    "containerId" TEXT NOT NULL,
    "returnedOrderLineId" TEXT,
    "returnedAmountMad" DECIMAL(12,2) NOT NULL,
    "proportionalLossMad" DECIMAL(12,2) NOT NULL,
    "reason" TEXT NOT NULL,
    "isDeductedFromFuturePayout" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NegativeAdjustment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "SalesOrderLine_containerId_idx" ON "SalesOrderLine"("containerId");
CREATE INDEX IF NOT EXISTS "SalesOrderLine_isReturned_idx" ON "SalesOrderLine"("isReturned");
CREATE UNIQUE INDEX IF NOT EXISTS "InvestorContract_contractCode_key" ON "InvestorContract"("contractCode");
CREATE INDEX IF NOT EXISTS "InvestorContract_containerId_idx" ON "InvestorContract"("containerId");
CREATE INDEX IF NOT EXISTS "InvestorContract_investorId_idx" ON "InvestorContract"("investorId");
CREATE INDEX IF NOT EXISTS "InvestorContract_status_idx" ON "InvestorContract"("status");
CREATE UNIQUE INDEX IF NOT EXISTS "PayoutTransaction_transactionReference_key" ON "PayoutTransaction"("transactionReference");
CREATE INDEX IF NOT EXISTS "PayoutTransaction_contractId_idx" ON "PayoutTransaction"("contractId");
CREATE INDEX IF NOT EXISTS "PayoutTransaction_status_idx" ON "PayoutTransaction"("status");
CREATE INDEX IF NOT EXISTS "NegativeAdjustment_investorId_isDeductedFromFuturePayout_idx" ON "NegativeAdjustment"("investorId", "isDeductedFromFuturePayout");
CREATE INDEX IF NOT EXISTS "NegativeAdjustment_contractId_idx" ON "NegativeAdjustment"("contractId");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "SalesOrderLine" ADD CONSTRAINT "SalesOrderLine_containerId_fkey" FOREIGN KEY ("containerId") REFERENCES "ShippingContainer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "InvestorContract" ADD CONSTRAINT "InvestorContract_containerId_fkey" FOREIGN KEY ("containerId") REFERENCES "ShippingContainer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "InvestorContract" ADD CONSTRAINT "InvestorContract_investorId_fkey" FOREIGN KEY ("investorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "PayoutTransaction" ADD CONSTRAINT "PayoutTransaction_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "InvestorContract"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "NegativeAdjustment" ADD CONSTRAINT "NegativeAdjustment_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "InvestorContract"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
