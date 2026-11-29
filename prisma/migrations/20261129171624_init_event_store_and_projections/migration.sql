-- CreateEnum
CREATE TYPE "CashBarrierStage" AS ENUM ('STAGE_1_CLIENT_PAID', 'STAGE_2_LIVREUR_HELD', 'STAGE_3_CARRIER_AGENCY', 'STAGE_4_CIH_BANK_TRANSFER', 'STAGE_5_TREASURY_SETTLED');

-- CreateEnum
CREATE TYPE "CameraType" AS ENUM ('USB_WEBCAM', 'IP_CAMERA', 'RTSP_STREAM');

-- CreateEnum
CREATE TYPE "CustomerType" AS ENUM ('RETAIL', 'WHOLESALE_MERCHANT', 'FACTORY');

-- CreateEnum
CREATE TYPE "CustomerRiskTier" AS ENUM ('VIP', 'LOW', 'MEDIUM', 'HIGH', 'BLACKLISTED');

-- CreateEnum
CREATE TYPE "B2bCustomerTier" AS ENUM ('BRONZE', 'SILVER', 'GOLD', 'VIP_ROYAL');

-- CreateEnum
CREATE TYPE "InstallmentStatus" AS ENUM ('ON_TIME', 'LATE', 'DEFAULTED', 'SETTLED');

-- CreateEnum
CREATE TYPE "InstallmentPaymentStatus" AS ENUM ('PENDING', 'PAID', 'OVERDUE');

-- CreateEnum
CREATE TYPE "CommissionStatus" AS ENUM ('ELIGIBLE_PAID', 'CANCELLED_RETURN', 'PENDING_DELIVERY');

-- CreateEnum
CREATE TYPE "BrandEnum" AS ENUM ('MLAHFNA', 'MUQAM', 'LE_REEM', 'SABR', 'ARZI', 'DOU', 'CERVID');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('A_CONFIRMER', 'CONFIRME', 'EMBALLE', 'EN_COURS', 'REPORTE', 'LIVRE', 'RETOURNE', 'ANNULE');

-- CreateEnum
CREATE TYPE "OrderPaymentStatus" AS ENUM ('NON_PAYE', 'EN_COURS_VERSEMENT', 'ENCAISSE', 'REMBOURSE');

-- CreateEnum
CREATE TYPE "OrderChannel" AS ENUM ('COD_ECOM', 'WHOLESALE_B2B', 'POS_SHOP', 'WHATSAPP_AI');

-- CreateEnum
CREATE TYPE "CarrierEnum" AS ENUM ('OZON_EXPRESS', 'AMANA', 'SPEEDAF', 'ONCF_EXPRESS', 'MLAHFNA_FLEET');

-- CreateEnum
CREATE TYPE "ItemReservationState" AS ENUM ('NONE', 'RESERVED', 'DEDUCTED', 'QUARANTINED', 'RESTOCKED');

-- CreateEnum
CREATE TYPE "QrScanStage" AS ENUM ('PACK_VERIFY', 'DRIVER_HANDOVER', 'DELIVERY_CONFIRM', 'RETURN_INTAKE');

-- CreateEnum
CREATE TYPE "StockMovementType" AS ENUM ('RESERVE', 'RELEASE', 'DEDUCT_SALE', 'DEDUCT_PACKAGING', 'QUARANTINE_IN', 'RESTOCK_INTACT', 'WRITE_OFF_DAMAGED');

-- CreateEnum
CREATE TYPE "QuarantineCondition" AS ENUM ('PENDING', 'INTACT', 'DAMAGED', 'CARRIER_LOST');

-- CreateTable
CREATE TABLE "CodCashBarrierLog" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "stage" "CashBarrierStage" NOT NULL,
    "amountMAD" DECIMAL(10,2) NOT NULL,
    "referenceRef" TEXT,
    "verifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CodCashBarrierLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BrandJournalEntry" (
    "id" TEXT NOT NULL,
    "orderId" TEXT,
    "brand" "BrandEnum" NOT NULL,
    "cgncAccount" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "debitMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "creditMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "postedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BrandJournalEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Camera" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "type" "CameraType" NOT NULL,
    "ipAddress" TEXT,
    "port" INTEGER,
    "username" TEXT,
    "password" TEXT,
    "streamUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Camera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Customer" (
    "id" TEXT NOT NULL,
    "customerCode" TEXT,
    "fullName" TEXT NOT NULL DEFAULT '',
    "companyName" TEXT,
    "contactName" TEXT,
    "phone" TEXT NOT NULL,
    "secondaryPhone" TEXT,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL DEFAULT '',
    "gpsLat" DOUBLE PRECISION,
    "gpsLng" DOUBLE PRECISION,
    "locationNotes" TEXT,
    "customerType" "CustomerType" NOT NULL DEFAULT 'RETAIL',
    "riskScore" INTEGER NOT NULL DEFAULT 0,
    "riskTier" "CustomerRiskTier" NOT NULL DEFAULT 'LOW',
    "totalOrders" INTEGER NOT NULL DEFAULT 0,
    "deliveredCount" INTEGER NOT NULL DEFAULT 0,
    "returnedCount" INTEGER NOT NULL DEFAULT 0,
    "postponedCount" INTEGER NOT NULL DEFAULT 0,
    "totalSpentMAD" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "unpaidLcnBalanceMAD" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "preferredBrands" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "whatsappOptIn" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "iceNumber" TEXT,
    "ice" TEXT,
    "email" TEXT,
    "creditLimit" DOUBLE PRECISION NOT NULL DEFAULT 100000.0,
    "currentDebt" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "tier" "B2bCustomerTier" NOT NULL DEFAULT 'SILVER',
    "cgncAccountCode" TEXT NOT NULL DEFAULT '3421',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstallmentPlan" (
    "id" TEXT NOT NULL,
    "planCode" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "orderId" TEXT,
    "totalAmountMad" DOUBLE PRECISION NOT NULL,
    "paidAmountMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "remainingAmountMad" DOUBLE PRECISION NOT NULL,
    "monthsCount" INTEGER NOT NULL DEFAULT 3,
    "monthlyPaymentMad" DOUBLE PRECISION NOT NULL,
    "status" "InstallmentStatus" NOT NULL DEFAULT 'ON_TIME',
    "nextDueDate" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InstallmentPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstallmentPayment" (
    "id" TEXT NOT NULL,
    "paymentCode" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "installmentNumber" INTEGER NOT NULL,
    "dueAmountMad" DOUBLE PRECISION NOT NULL,
    "paidAmountMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "status" "InstallmentPaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paymentMethod" TEXT,
    "referenceDoc" TEXT,
    "journalEntryNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InstallmentPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommissionLedger" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "agentId" TEXT,
    "role" TEXT NOT NULL DEFAULT 'CLOSER',
    "amountMAD" DECIMAL(10,2) NOT NULL,
    "status" "CommissionStatus" NOT NULL DEFAULT 'PENDING_DELIVERY',
    "settledAt" TIMESTAMP(3),
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommissionLedger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "qrToken" TEXT NOT NULL,
    "trackingCode" TEXT NOT NULL,
    "brand" "BrandEnum" NOT NULL DEFAULT 'MLAHFNA',
    "channel" "OrderChannel" NOT NULL DEFAULT 'COD_ECOM',
    "customerId" TEXT NOT NULL,
    "stockLocationId" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'A_CONFIRMER',
    "paymentStatus" "OrderPaymentStatus" NOT NULL DEFAULT 'NON_PAYE',
    "subtotalMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "discountMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "codAmountMAD" DECIMAL(10,2) NOT NULL,
    "shippingFeeMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "carrierCommissionMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "packagingCostMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "closerCommissionMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "netProfitMAD" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "carrier" "CarrierEnum" NOT NULL DEFAULT 'MLAHFNA_FLEET',
    "carrierTrackingRef" TEXT,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "fleetTripId" TEXT,
    "packingClipId" TEXT,
    "confirmedById" TEXT,
    "suiviAgentId" TEXT,
    "etaDate" TIMESTAMP(3),
    "packedAt" TIMESTAMP(3),
    "shippedAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "variantId" TEXT,
    "sku" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "qty" INTEGER NOT NULL,
    "unitPriceMAD" DECIMAL(10,2) NOT NULL,
    "unitCogsMAD" DECIMAL(10,2) NOT NULL,
    "fifoBatchId" TEXT,
    "reservationState" "ItemReservationState" NOT NULL DEFAULT 'NONE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QrScanEvent" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "scanStage" "QrScanStage" NOT NULL,
    "locationName" TEXT DEFAULT 'HQ_LAAYOUNE',
    "scannedById" TEXT,
    "deviceInfo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QrScanEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockLocation" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StockLocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL,
    "variantId" TEXT,
    "sku" TEXT,
    "stockLocationId" TEXT NOT NULL,
    "orderId" TEXT,
    "type" "StockMovementType" NOT NULL,
    "qtyDelta" INTEGER NOT NULL,
    "performedById" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuarantineAudit" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "orderItemId" TEXT,
    "variantId" TEXT,
    "sku" TEXT,
    "qty" INTEGER NOT NULL,
    "condition" "QuarantineCondition" NOT NULL DEFAULT 'PENDING',
    "inspectedById" TEXT,
    "notes" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuarantineAudit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WmsStockLevel" (
    "id" TEXT NOT NULL,
    "variantId" TEXT,
    "sku" TEXT NOT NULL,
    "stockLocationId" TEXT NOT NULL,
    "onHandQty" INTEGER NOT NULL DEFAULT 0,
    "reservedQty" INTEGER NOT NULL DEFAULT 0,
    "availableQty" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WmsStockLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FifoBatch" (
    "id" TEXT NOT NULL,
    "variantId" TEXT,
    "sku" TEXT NOT NULL,
    "stockLocationId" TEXT NOT NULL,
    "containerRef" TEXT,
    "unitCogsMAD" DECIMAL(10,2) NOT NULL,
    "initialQty" INTEGER NOT NULL,
    "remainingQty" INTEGER NOT NULL,
    "qcAbarVerified" BOOLEAN NOT NULL DEFAULT true,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FifoBatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CodCashBarrierLog_orderId_idx" ON "CodCashBarrierLog"("orderId");

-- CreateIndex
CREATE INDEX "CodCashBarrierLog_stage_idx" ON "CodCashBarrierLog"("stage");

-- CreateIndex
CREATE INDEX "CodCashBarrierLog_verifiedAt_idx" ON "CodCashBarrierLog"("verifiedAt");

-- CreateIndex
CREATE INDEX "BrandJournalEntry_orderId_idx" ON "BrandJournalEntry"("orderId");

-- CreateIndex
CREATE INDEX "BrandJournalEntry_brand_idx" ON "BrandJournalEntry"("brand");

-- CreateIndex
CREATE INDEX "BrandJournalEntry_cgncAccount_idx" ON "BrandJournalEntry"("cgncAccount");

-- CreateIndex
CREATE INDEX "BrandJournalEntry_postedAt_idx" ON "BrandJournalEntry"("postedAt");

-- CreateIndex
CREATE INDEX "Camera_location_idx" ON "Camera"("location");

-- CreateIndex
CREATE INDEX "Camera_type_idx" ON "Camera"("type");

-- CreateIndex
CREATE INDEX "Camera_isActive_idx" ON "Camera"("isActive");

-- CreateIndex
CREATE INDEX "Camera_createdAt_idx" ON "Camera"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_customerCode_key" ON "Customer"("customerCode");

-- CreateIndex
CREATE INDEX "Customer_customerCode_idx" ON "Customer"("customerCode");

-- CreateIndex
CREATE INDEX "Customer_phone_idx" ON "Customer"("phone");

-- CreateIndex
CREATE INDEX "Customer_iceNumber_idx" ON "Customer"("iceNumber");

-- CreateIndex
CREATE INDEX "Customer_city_idx" ON "Customer"("city");

-- CreateIndex
CREATE INDEX "Customer_riskTier_idx" ON "Customer"("riskTier");

-- CreateIndex
CREATE INDEX "Customer_companyId_idx" ON "Customer"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "InstallmentPlan_planCode_key" ON "InstallmentPlan"("planCode");

-- CreateIndex
CREATE INDEX "InstallmentPlan_planCode_idx" ON "InstallmentPlan"("planCode");

-- CreateIndex
CREATE INDEX "InstallmentPlan_customerId_idx" ON "InstallmentPlan"("customerId");

-- CreateIndex
CREATE INDEX "InstallmentPlan_status_idx" ON "InstallmentPlan"("status");

-- CreateIndex
CREATE INDEX "InstallmentPlan_nextDueDate_idx" ON "InstallmentPlan"("nextDueDate");

-- CreateIndex
CREATE INDEX "InstallmentPlan_createdAt_idx" ON "InstallmentPlan"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "InstallmentPayment_paymentCode_key" ON "InstallmentPayment"("paymentCode");

-- CreateIndex
CREATE INDEX "InstallmentPayment_paymentCode_idx" ON "InstallmentPayment"("paymentCode");

-- CreateIndex
CREATE INDEX "InstallmentPayment_planId_idx" ON "InstallmentPayment"("planId");

-- CreateIndex
CREATE INDEX "InstallmentPayment_status_idx" ON "InstallmentPayment"("status");

-- CreateIndex
CREATE INDEX "InstallmentPayment_dueDate_idx" ON "InstallmentPayment"("dueDate");

-- CreateIndex
CREATE INDEX "CommissionLedger_orderId_idx" ON "CommissionLedger"("orderId");

-- CreateIndex
CREATE INDEX "CommissionLedger_agentId_idx" ON "CommissionLedger"("agentId");

-- CreateIndex
CREATE INDEX "CommissionLedger_status_idx" ON "CommissionLedger"("status");

-- CreateIndex
CREATE INDEX "CommissionLedger_createdAt_idx" ON "CommissionLedger"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Order_qrToken_key" ON "Order"("qrToken");

-- CreateIndex
CREATE UNIQUE INDEX "Order_trackingCode_key" ON "Order"("trackingCode");

-- CreateIndex
CREATE INDEX "Order_orderNumber_idx" ON "Order"("orderNumber");

-- CreateIndex
CREATE INDEX "Order_qrToken_idx" ON "Order"("qrToken");

-- CreateIndex
CREATE INDEX "Order_trackingCode_idx" ON "Order"("trackingCode");

-- CreateIndex
CREATE INDEX "Order_customerId_idx" ON "Order"("customerId");

-- CreateIndex
CREATE INDEX "Order_stockLocationId_idx" ON "Order"("stockLocationId");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE INDEX "Order_paymentStatus_idx" ON "Order"("paymentStatus");

-- CreateIndex
CREATE INDEX "Order_brand_idx" ON "Order"("brand");

-- CreateIndex
CREATE INDEX "Order_carrier_idx" ON "Order"("carrier");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "OrderItem_sku_idx" ON "OrderItem"("sku");

-- CreateIndex
CREATE INDEX "OrderItem_fifoBatchId_idx" ON "OrderItem"("fifoBatchId");

-- CreateIndex
CREATE INDEX "OrderItem_reservationState_idx" ON "OrderItem"("reservationState");

-- CreateIndex
CREATE INDEX "QrScanEvent_orderId_idx" ON "QrScanEvent"("orderId");

-- CreateIndex
CREATE INDEX "QrScanEvent_scanStage_idx" ON "QrScanEvent"("scanStage");

-- CreateIndex
CREATE INDEX "QrScanEvent_createdAt_idx" ON "QrScanEvent"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "StockLocation_code_key" ON "StockLocation"("code");

-- CreateIndex
CREATE INDEX "StockLocation_code_idx" ON "StockLocation"("code");

-- CreateIndex
CREATE INDEX "StockLocation_city_idx" ON "StockLocation"("city");

-- CreateIndex
CREATE INDEX "StockLocation_isActive_idx" ON "StockLocation"("isActive");

-- CreateIndex
CREATE INDEX "StockMovement_stockLocationId_idx" ON "StockMovement"("stockLocationId");

-- CreateIndex
CREATE INDEX "StockMovement_orderId_idx" ON "StockMovement"("orderId");

-- CreateIndex
CREATE INDEX "StockMovement_type_idx" ON "StockMovement"("type");

-- CreateIndex
CREATE INDEX "StockMovement_sku_idx" ON "StockMovement"("sku");

-- CreateIndex
CREATE INDEX "StockMovement_createdAt_idx" ON "StockMovement"("createdAt");

-- CreateIndex
CREATE INDEX "QuarantineAudit_orderId_idx" ON "QuarantineAudit"("orderId");

-- CreateIndex
CREATE INDEX "QuarantineAudit_condition_idx" ON "QuarantineAudit"("condition");

-- CreateIndex
CREATE INDEX "QuarantineAudit_sku_idx" ON "QuarantineAudit"("sku");

-- CreateIndex
CREATE INDEX "QuarantineAudit_createdAt_idx" ON "QuarantineAudit"("createdAt");

-- CreateIndex
CREATE INDEX "WmsStockLevel_sku_idx" ON "WmsStockLevel"("sku");

-- CreateIndex
CREATE INDEX "WmsStockLevel_stockLocationId_idx" ON "WmsStockLevel"("stockLocationId");

-- CreateIndex
CREATE UNIQUE INDEX "WmsStockLevel_sku_stockLocationId_key" ON "WmsStockLevel"("sku", "stockLocationId");

-- CreateIndex
CREATE INDEX "FifoBatch_sku_idx" ON "FifoBatch"("sku");

-- CreateIndex
CREATE INDEX "FifoBatch_stockLocationId_idx" ON "FifoBatch"("stockLocationId");

-- CreateIndex
CREATE INDEX "FifoBatch_receivedAt_idx" ON "FifoBatch"("receivedAt");

-- CreateIndex
CREATE INDEX "FifoBatch_qcAbarVerified_idx" ON "FifoBatch"("qcAbarVerified");

-- CreateIndex
CREATE INDEX "DualAuthRequest_createdAt_idx" ON "DualAuthRequest"("createdAt");

-- CreateIndex
CREATE INDEX "JournalEntry_referenceDoc_idx" ON "JournalEntry"("referenceDoc");

-- CreateIndex
CREATE INDEX "JournalEntry_createdAt_idx" ON "JournalEntry"("createdAt");

-- CreateIndex
CREATE INDEX "LogisticsTelemetry_recordedAt_idx" ON "LogisticsTelemetry"("recordedAt");

-- CreateIndex
CREATE INDEX "LogisticsTelemetry_transportMode_recordedAt_idx" ON "LogisticsTelemetry"("transportMode", "recordedAt");

-- CreateIndex
CREATE INDEX "OmnichannelOrder_customerPhone_idx" ON "OmnichannelOrder"("customerPhone");

-- CreateIndex
CREATE INDEX "OmnichannelOrder_ecomSyncStatus_idx" ON "OmnichannelOrder"("ecomSyncStatus");

-- CreateIndex
CREATE INDEX "OmnichannelOrder_createdAt_idx" ON "OmnichannelOrder"("createdAt");

-- CreateIndex
CREATE INDEX "OmnichannelOrder_branchCode_createdAt_idx" ON "OmnichannelOrder"("branchCode", "createdAt");

-- CreateIndex
CREATE INDEX "PayrollSlip_periodMonth_idx" ON "PayrollSlip"("periodMonth");

-- CreateIndex
CREATE INDEX "PayrollSlip_generatedAt_idx" ON "PayrollSlip"("generatedAt");

-- CreateIndex
CREATE INDEX "Product_category_idx" ON "Product"("category");

-- CreateIndex
CREATE INDEX "Product_cgncAccountCode_idx" ON "Product"("cgncAccountCode");

-- CreateIndex
CREATE INDEX "Product_createdAt_idx" ON "Product"("createdAt");

-- CreateIndex
CREATE INDEX "StockAdjustment_dualAuthStatus_idx" ON "StockAdjustment"("dualAuthStatus");

-- CreateIndex
CREATE INDEX "StockAdjustment_createdAt_idx" ON "StockAdjustment"("createdAt");

-- CreateIndex
CREATE INDEX "StockLevel_quantity_idx" ON "StockLevel"("quantity");

-- CreateIndex
CREATE INDEX "StockTransfer_productSku_idx" ON "StockTransfer"("productSku");

-- CreateIndex
CREATE INDEX "StockTransfer_createdAt_idx" ON "StockTransfer"("createdAt");

-- CreateIndex
CREATE INDEX "TaxInvoiceDgi_clientIce_idx" ON "TaxInvoiceDgi"("clientIce");

-- CreateIndex
CREATE INDEX "TaxInvoiceDgi_issuedAt_idx" ON "TaxInvoiceDgi"("issuedAt");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookLog_senderPhone_idx" ON "WhatsAppWebhookLog"("senderPhone");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookLog_commandType_idx" ON "WhatsAppWebhookLog"("commandType");

-- AddForeignKey
ALTER TABLE "CodCashBarrierLog" ADD CONSTRAINT "CodCashBarrierLog_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrandJournalEntry" ADD CONSTRAINT "BrandJournalEntry_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstallmentPlan" ADD CONSTRAINT "InstallmentPlan_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstallmentPayment" ADD CONSTRAINT "InstallmentPayment_planId_fkey" FOREIGN KEY ("planId") REFERENCES "InstallmentPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionLedger" ADD CONSTRAINT "CommissionLedger_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_stockLocationId_fkey" FOREIGN KEY ("stockLocationId") REFERENCES "StockLocation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QrScanEvent" ADD CONSTRAINT "QrScanEvent_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_stockLocationId_fkey" FOREIGN KEY ("stockLocationId") REFERENCES "StockLocation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuarantineAudit" ADD CONSTRAINT "QuarantineAudit_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuarantineAudit" ADD CONSTRAINT "QuarantineAudit_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WmsStockLevel" ADD CONSTRAINT "WmsStockLevel_stockLocationId_fkey" FOREIGN KEY ("stockLocationId") REFERENCES "StockLocation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FifoBatch" ADD CONSTRAINT "FifoBatch_stockLocationId_fkey" FOREIGN KEY ("stockLocationId") REFERENCES "StockLocation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
