/**
 * MLAHFNA OS — Inventory Domain Models
 * Traditional Mlahfa Fabrics & Multi-Warehouse Stock Transfers
 */

export interface FabricItem {
  id: string;
  sku: string;
  name: string;
  nameAr: string;
  category: "GHAZ_GHLID" | "TURKISH_3D" | "AL_MEHJER" | "SAHARA_SATIN" | "MUQAM_KNIT";
  dimensions: string; // standard 4.50m x 1.50m
  wholesalePriceMad: number; // Ghaz Ghlid: 50 MAD, Turkish 3D: 60 MAD, Al-Mehjer: 70 MAD
  retailPriceMad: number;
  minWholesaleQuantity: number; // 10 pcs / 5 rolls rule
  totalStockRolls: number;
  totalMeters: number;
  stockByWarehouse: {
    warehouseId: string;
    warehouseName: string;
    warehouseNameAr: string;
    rolls: number;
    meters: number;
  }[];
  composition: string;
  dyeLot: string;
  status: "IN_STOCK" | "LOW_STOCK" | "REORDER_TRIGGERED";
}

export interface StockWarehouse {
  id: string;
  code: string;
  name: string;
  nameAr: string;
  city: string;
  manager: string;
  totalCapacityRolls: number;
  currentRolls: number;
  status: "OPTIMAL" | "NEAR_CAPACITY" | "MAINTENANCE";
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  sourceWarehouseId: string;
  sourceWarehouseName: string;
  destinationWarehouseId: string;
  destinationWarehouseName: string;
  fabricSku: string;
  fabricName: string;
  rollsCount: number;
  scannedBarcodes: string[];
  status: "PENDING_ORIGIN_APPROVAL" | "IN_TRANSIT" | "PENDING_DESTINATION_RECEIPT" | "COMPLETED" | "REJECTED";
  originApprovedBy?: string;
  destinationApprovedBy?: string;
  initiatedAt: string;
  completedAt?: string;
  vehiclePlate?: string;
}
