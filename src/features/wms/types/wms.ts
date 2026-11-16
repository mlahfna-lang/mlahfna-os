export type ContainerStatus = "AT_SEA" | "CUSTOMS_HOLD" | "CLEARED" | "UNLOADING" | "WAREHOUSE_RECEIVED";
export type CartonStatus = "SEALED" | "INSPECTED" | "DISCREPANCY" | "TRANSFERRED";
export type TransferApprovalStatus = "DRAFT" | "PENDING_CHECKER" | "BARCODE_SCANNED" | "APPROVED" | "REJECTED";

export interface ItemRoll {
  id: string;
  barcode: string;
  fabricName: string;
  fabricCode: "GHAZ_GHLID" | "TURKISH_3D" | "AL_MEHJER" | "COTTON_VOILE" | "GULF_SILK";
  lengthMeters: number;
  widthMeters: number;
  weightKg: number;
  unitCostMad: number;
  retailValueMad: number;
  isInspected: boolean;
  qrCodeDigest: string;
}

export interface MasterCarton {
  id: string;
  cartonNumber: string;
  cartonBarcode: string;
  status: CartonStatus;
  fabricType: string;
  totalRolls: number;
  totalWeightKg: number;
  cbm: number;
  rolls: ItemRoll[];
}

export interface MaritimeContainer {
  id: string;
  containerNumber: string; // e.g., "MSKU-982410-4"
  containerType: "40HC" | "40GP" | "20GP";
  shippingLine: "Maersk" | "CMA CGM" | "COSCO";
  vesselName: string;
  billOfLading: string;
  originPort: string; // "Ningbo-Zhoushan Port, China"
  destinationPort: string; // "Tanger-Med Terminal 2, Morocco"
  departureDate: string;
  estimatedArrival: string;
  status: ContainerStatus;
  customsDUM: string; // Document Unique de Marchandise e.g. "DUM-2025-CAS-4912"
  totalCartons: number;
  totalRolls: number;
  declaredValueMad: number;
  customsDutyPaidMad: number;
  tvaImportPaidMad: number;
  logisticsPartner: string; // "Ayoub Ait Fkir Freight Corp"
  masterCartons: MasterCarton[];
}

export interface DualApprovalTransfer {
  id: string;
  transferRef: string;
  sourceWarehouse: string; // "Sapino Central Hub - Nouaceur"
  destinationBranch: "Maarif - Casablanca" | "Gueliz - Marrakech";
  branchManager: "Youssef Fassi" | "Salma Bennani";
  makerName: string;
  makerTimestamp: string;
  checkerName?: string;
  checkerTimestamp?: string;
  barcodeScannedBy?: string;
  barcodeScanVerified: boolean;
  status: TransferApprovalStatus;
  items: {
    sku: string;
    description: string;
    quantityRolls: number;
    declaredValueMad: number;
    scannedBarcodeList: string[];
  }[];
  notes: string;
}
