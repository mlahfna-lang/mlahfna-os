-- CreateEnum
CREATE TYPE "LabelType" AS ENUM ('CARTON', 'ITEM');

-- CreateEnum
CREATE TYPE "LabelStatus" AS ENUM ('UNASSIGNED', 'ASSIGNED', 'VOIDED');

-- CreateTable
CREATE TABLE "Label" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "cryptoUuid" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "type" "LabelType" NOT NULL DEFAULT 'ITEM',
    "status" "LabelStatus" NOT NULL DEFAULT 'UNASSIGNED',
    "qrPayload" TEXT NOT NULL,
    "barcodePayload" TEXT NOT NULL,
    "zplPayload" TEXT,
    "sheetFormat" TEXT NOT NULL DEFAULT 'AVERY_A4_3X8',
    "productName" TEXT,
    "assignedProductId" TEXT,
    "assignedBatchId" TEXT,
    "assignedMaterialId" TEXT,
    "assignedOrderId" TEXT,
    "assignedByActor" TEXT,
    "assignedLocation" TEXT,
    "assignedAt" TIMESTAMP(3),
    "printedAt" TIMESTAMP(3),
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Label_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Label_code_key" ON "Label"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Label_cryptoUuid_key" ON "Label"("cryptoUuid");

-- CreateIndex
CREATE UNIQUE INDEX "Label_qrPayload_key" ON "Label"("qrPayload");

-- CreateIndex
CREATE UNIQUE INDEX "Label_barcodePayload_key" ON "Label"("barcodePayload");

-- CreateIndex
CREATE INDEX "Label_code_idx" ON "Label"("code");

-- CreateIndex
CREATE INDEX "Label_serialNumber_idx" ON "Label"("serialNumber");

-- CreateIndex
CREATE INDEX "Label_status_type_idx" ON "Label"("status", "type");

-- CreateIndex
CREATE INDEX "Label_assignedProductId_idx" ON "Label"("assignedProductId");

-- CreateIndex
CREATE INDEX "Label_assignedBatchId_idx" ON "Label"("assignedBatchId");

-- CreateIndex
CREATE INDEX "Label_companyId_idx" ON "Label"("companyId");

-- AddForeignKey
ALTER TABLE "Label" ADD CONSTRAINT "Label_assignedProductId_fkey" FOREIGN KEY ("assignedProductId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Label" ADD CONSTRAINT "Label_assignedBatchId_fkey" FOREIGN KEY ("assignedBatchId") REFERENCES "BatchNumber"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Label" ADD CONSTRAINT "Label_assignedMaterialId_fkey" FOREIGN KEY ("assignedMaterialId") REFERENCES "RawMaterial"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Label" ADD CONSTRAINT "Label_assignedOrderId_fkey" FOREIGN KEY ("assignedOrderId") REFERENCES "ManufacturingOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Label" ADD CONSTRAINT "Label_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;
