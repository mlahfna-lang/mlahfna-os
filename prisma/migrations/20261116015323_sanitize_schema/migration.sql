-- CreateIndex
CREATE INDEX "BatchNumber_supplierId_idx" ON "BatchNumber"("supplierId");

-- CreateIndex
CREATE INDEX "BatchNumber_companyId_idx" ON "BatchNumber"("companyId");

-- CreateIndex
CREATE INDEX "IoTDevice_companyId_idx" ON "IoTDevice"("companyId");

-- CreateIndex
CREATE INDEX "JournalEntry_companyId_idx" ON "JournalEntry"("companyId");

-- CreateIndex
CREATE INDEX "Label_assignedMaterialId_idx" ON "Label"("assignedMaterialId");

-- CreateIndex
CREATE INDEX "Label_assignedOrderId_idx" ON "Label"("assignedOrderId");

-- CreateIndex
CREATE INDEX "ManufacturingOrder_productionLineId_idx" ON "ManufacturingOrder"("productionLineId");

-- CreateIndex
CREATE INDEX "ManufacturingOrder_companyId_idx" ON "ManufacturingOrder"("companyId");

-- CreateIndex
CREATE INDEX "ProductionLine_companyId_idx" ON "ProductionLine"("companyId");

-- CreateIndex
CREATE INDEX "QualityCheck_manufacturingOrderId_idx" ON "QualityCheck"("manufacturingOrderId");

-- CreateIndex
CREATE INDEX "RawMaterial_companyId_idx" ON "RawMaterial"("companyId");

-- CreateIndex
CREATE INDEX "ShippingContainer_companyId_idx" ON "ShippingContainer"("companyId");

-- CreateIndex
CREATE INDEX "TaxInvoiceDgi_companyId_idx" ON "TaxInvoiceDgi"("companyId");

-- CreateIndex
CREATE INDEX "TraceabilityLog_iotDeviceId_idx" ON "TraceabilityLog"("iotDeviceId");
