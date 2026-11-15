-- CreateEnum
CREATE TYPE "MaterialCategory" AS ENUM ('COTTON', 'YARN', 'CARTON', 'DYE', 'FABRIC');

-- CreateEnum
CREATE TYPE "TraceabilityStage" AS ENUM ('RAW_MATERIAL_INTAKE', 'SPINNING_WEAVING', 'QUALITY_ASSURANCE', 'PACKAGING_CARTON', 'WAREHOUSE_STORAGE', 'CONTAINER_TRANSIT', 'STORE_DELIVERY', 'CLIENT_HANDOVER', 'POST_SALE_RETURN');

-- CreateEnum
CREATE TYPE "ManufacturingStatus" AS ENUM ('PLANNED', 'IN_PRODUCTION', 'QUALITY_GATE', 'COMPLETED', 'HALTED');

-- CreateEnum
CREATE TYPE "IoTDeviceType" AS ENUM ('RFID_READER', 'MOISTURE_SENSOR', 'GPS_CONTAINER_TRACKER', 'THERMAL_CAMERA', 'LOOM_TELEMETRY');

-- CreateEnum
CREATE TYPE "ReturnStatus" AS ENUM ('REQUESTED', 'APPROVED_EXCHANGE', 'REFUNDED_CGNC', 'REJECTED');

-- CreateTable
CREATE TABLE "Supplier" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ice" TEXT,
    "country" TEXT NOT NULL DEFAULT 'MA',
    "city" TEXT,
    "contactEmail" TEXT,
    "esgScore" DOUBLE PRECISION NOT NULL DEFAULT 92.5,
    "reliabilityScore" DOUBLE PRECISION NOT NULL DEFAULT 98.0,
    "cgncAccountCode" TEXT NOT NULL DEFAULT '4411',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawMaterial" (
    "id" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameAr" TEXT,
    "category" "MaterialCategory" NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'KG',
    "moisturePct" DOUBLE PRECISION,
    "micronaireIndex" DOUBLE PRECISION,
    "unitCostMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "stockQuantity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cgncAccountCode" TEXT NOT NULL DEFAULT '3121',
    "supplierId" TEXT NOT NULL,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RawMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BatchNumber" (
    "id" TEXT NOT NULL,
    "batchCode" TEXT NOT NULL,
    "qrPayload" TEXT NOT NULL,
    "blockchainHash" TEXT NOT NULL,
    "currentStage" "TraceabilityStage" NOT NULL DEFAULT 'RAW_MATERIAL_INTAKE',
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'KG',
    "aiQualityGrade" TEXT NOT NULL DEFAULT 'A+',
    "carbonFootprintKg" DOUBLE PRECISION NOT NULL DEFAULT 12.4,
    "waterLitersUsed" DOUBLE PRECISION NOT NULL DEFAULT 420.0,
    "originRegion" TEXT NOT NULL DEFAULT 'Tadla-Azilal, Maroc',
    "destinationClient" TEXT,
    "rawMaterialId" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BatchNumber_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductionLine" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "factoryLocation" TEXT NOT NULL DEFAULT 'Zone Industrielle Tanger-Med',
    "oeeAvailability" DOUBLE PRECISION NOT NULL DEFAULT 96.4,
    "oeePerformance" DOUBLE PRECISION NOT NULL DEFAULT 94.1,
    "oeeQuality" DOUBLE PRECISION NOT NULL DEFAULT 99.2,
    "energyKwhPerHour" DOUBLE PRECISION NOT NULL DEFAULT 48.5,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductionLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Machine" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "machineType" TEXT NOT NULL,
    "rpm" INTEGER NOT NULL DEFAULT 1250,
    "temperatureC" DOUBLE PRECISION NOT NULL DEFAULT 38.2,
    "vibrationMmPerSec" DOUBLE PRECISION NOT NULL DEFAULT 1.4,
    "aiFailureRiskPct" DOUBLE PRECISION NOT NULL DEFAULT 2.1,
    "isOperational" BOOLEAN NOT NULL DEFAULT true,
    "productionLineId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Machine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManufacturingOrder" (
    "id" TEXT NOT NULL,
    "orderCode" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "targetUnits" INTEGER NOT NULL,
    "completedUnits" INTEGER NOT NULL DEFAULT 0,
    "scrapUnits" INTEGER NOT NULL DEFAULT 0,
    "status" "ManufacturingStatus" NOT NULL DEFAULT 'IN_PRODUCTION',
    "batchId" TEXT NOT NULL,
    "productionLineId" TEXT NOT NULL,
    "companyId" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ManufacturingOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QualityCheck" (
    "id" TEXT NOT NULL,
    "checkCode" TEXT NOT NULL,
    "inspectorName" TEXT NOT NULL,
    "aiVisionConfidence" DOUBLE PRECISION NOT NULL DEFAULT 99.4,
    "defectRatePct" DOUBLE PRECISION NOT NULL DEFAULT 0.2,
    "tensileStrengthN" DOUBLE PRECISION NOT NULL DEFAULT 410.0,
    "passed" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "batchId" TEXT NOT NULL,
    "manufacturingOrderId" TEXT,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QualityCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TraceabilityLog" (
    "id" TEXT NOT NULL,
    "stage" "TraceabilityStage" NOT NULL,
    "locationName" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "temperatureC" DOUBLE PRECISION NOT NULL DEFAULT 22.5,
    "humidityPct" DOUBLE PRECISION NOT NULL DEFAULT 48.0,
    "previousHash" TEXT NOT NULL,
    "currentHash" TEXT NOT NULL,
    "actorName" TEXT NOT NULL,
    "notes" TEXT,
    "batchId" TEXT NOT NULL,
    "iotDeviceId" TEXT,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TraceabilityLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IoTDevice" (
    "id" TEXT NOT NULL,
    "deviceCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "IoTDeviceType" NOT NULL,
    "locationLabel" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "batteryPct" DOUBLE PRECISION NOT NULL DEFAULT 94.0,
    "temperatureC" DOUBLE PRECISION NOT NULL DEFAULT 21.8,
    "humidityPct" DOUBLE PRECISION NOT NULL DEFAULT 46.5,
    "isOnline" BOOLEAN NOT NULL DEFAULT true,
    "lastPingAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IoTDevice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Warranty" (
    "id" TEXT NOT NULL,
    "certificateCode" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientPhone" TEXT,
    "garmentSerial" TEXT NOT NULL,
    "validUntil" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "batchId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Warranty_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientFeedback" (
    "id" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "rating" INTEGER NOT NULL DEFAULT 5,
    "sentiment" TEXT NOT NULL DEFAULT 'POSITIVE',
    "comment" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReturnRequest" (
    "id" TEXT NOT NULL,
    "rmaCode" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "ReturnStatus" NOT NULL DEFAULT 'REQUESTED',
    "refundAmountMad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cgncCreditNote" TEXT NOT NULL DEFAULT '7119',
    "batchId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReturnRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_code_key" ON "Supplier"("code");

-- CreateIndex
CREATE INDEX "Supplier_code_idx" ON "Supplier"("code");

-- CreateIndex
CREATE INDEX "Supplier_companyId_idx" ON "Supplier"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "RawMaterial_sku_key" ON "RawMaterial"("sku");

-- CreateIndex
CREATE INDEX "RawMaterial_sku_idx" ON "RawMaterial"("sku");

-- CreateIndex
CREATE INDEX "RawMaterial_category_idx" ON "RawMaterial"("category");

-- CreateIndex
CREATE INDEX "RawMaterial_supplierId_idx" ON "RawMaterial"("supplierId");

-- CreateIndex
CREATE UNIQUE INDEX "BatchNumber_batchCode_key" ON "BatchNumber"("batchCode");

-- CreateIndex
CREATE UNIQUE INDEX "BatchNumber_qrPayload_key" ON "BatchNumber"("qrPayload");

-- CreateIndex
CREATE INDEX "BatchNumber_batchCode_idx" ON "BatchNumber"("batchCode");

-- CreateIndex
CREATE INDEX "BatchNumber_currentStage_idx" ON "BatchNumber"("currentStage");

-- CreateIndex
CREATE INDEX "BatchNumber_rawMaterialId_idx" ON "BatchNumber"("rawMaterialId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductionLine_code_key" ON "ProductionLine"("code");

-- CreateIndex
CREATE INDEX "ProductionLine_code_idx" ON "ProductionLine"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Machine_code_key" ON "Machine"("code");

-- CreateIndex
CREATE INDEX "Machine_productionLineId_idx" ON "Machine"("productionLineId");

-- CreateIndex
CREATE UNIQUE INDEX "ManufacturingOrder_orderCode_key" ON "ManufacturingOrder"("orderCode");

-- CreateIndex
CREATE INDEX "ManufacturingOrder_orderCode_idx" ON "ManufacturingOrder"("orderCode");

-- CreateIndex
CREATE INDEX "ManufacturingOrder_status_idx" ON "ManufacturingOrder"("status");

-- CreateIndex
CREATE INDEX "ManufacturingOrder_batchId_idx" ON "ManufacturingOrder"("batchId");

-- CreateIndex
CREATE UNIQUE INDEX "QualityCheck_checkCode_key" ON "QualityCheck"("checkCode");

-- CreateIndex
CREATE INDEX "QualityCheck_batchId_idx" ON "QualityCheck"("batchId");

-- CreateIndex
CREATE INDEX "TraceabilityLog_batchId_recordedAt_idx" ON "TraceabilityLog"("batchId", "recordedAt");

-- CreateIndex
CREATE INDEX "TraceabilityLog_stage_idx" ON "TraceabilityLog"("stage");

-- CreateIndex
CREATE UNIQUE INDEX "IoTDevice_deviceCode_key" ON "IoTDevice"("deviceCode");

-- CreateIndex
CREATE INDEX "IoTDevice_deviceCode_idx" ON "IoTDevice"("deviceCode");

-- CreateIndex
CREATE INDEX "IoTDevice_type_idx" ON "IoTDevice"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Warranty_certificateCode_key" ON "Warranty"("certificateCode");

-- CreateIndex
CREATE UNIQUE INDEX "Warranty_garmentSerial_key" ON "Warranty"("garmentSerial");

-- CreateIndex
CREATE INDEX "Warranty_batchId_idx" ON "Warranty"("batchId");

-- CreateIndex
CREATE INDEX "ClientFeedback_batchId_idx" ON "ClientFeedback"("batchId");

-- CreateIndex
CREATE UNIQUE INDEX "ReturnRequest_rmaCode_key" ON "ReturnRequest"("rmaCode");

-- CreateIndex
CREATE INDEX "ReturnRequest_batchId_idx" ON "ReturnRequest"("batchId");

-- CreateIndex
CREATE INDEX "ReturnRequest_status_idx" ON "ReturnRequest"("status");

-- AddForeignKey
ALTER TABLE "Supplier" ADD CONSTRAINT "Supplier_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RawMaterial" ADD CONSTRAINT "RawMaterial_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RawMaterial" ADD CONSTRAINT "RawMaterial_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BatchNumber" ADD CONSTRAINT "BatchNumber_rawMaterialId_fkey" FOREIGN KEY ("rawMaterialId") REFERENCES "RawMaterial"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BatchNumber" ADD CONSTRAINT "BatchNumber_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BatchNumber" ADD CONSTRAINT "BatchNumber_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductionLine" ADD CONSTRAINT "ProductionLine_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Machine" ADD CONSTRAINT "Machine_productionLineId_fkey" FOREIGN KEY ("productionLineId") REFERENCES "ProductionLine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManufacturingOrder" ADD CONSTRAINT "ManufacturingOrder_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchNumber"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManufacturingOrder" ADD CONSTRAINT "ManufacturingOrder_productionLineId_fkey" FOREIGN KEY ("productionLineId") REFERENCES "ProductionLine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManufacturingOrder" ADD CONSTRAINT "ManufacturingOrder_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityCheck" ADD CONSTRAINT "QualityCheck_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchNumber"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityCheck" ADD CONSTRAINT "QualityCheck_manufacturingOrderId_fkey" FOREIGN KEY ("manufacturingOrderId") REFERENCES "ManufacturingOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TraceabilityLog" ADD CONSTRAINT "TraceabilityLog_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchNumber"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TraceabilityLog" ADD CONSTRAINT "TraceabilityLog_iotDeviceId_fkey" FOREIGN KEY ("iotDeviceId") REFERENCES "IoTDevice"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IoTDevice" ADD CONSTRAINT "IoTDevice_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Warranty" ADD CONSTRAINT "Warranty_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchNumber"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientFeedback" ADD CONSTRAINT "ClientFeedback_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchNumber"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnRequest" ADD CONSTRAINT "ReturnRequest_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "BatchNumber"("id") ON DELETE CASCADE ON UPDATE CASCADE;
