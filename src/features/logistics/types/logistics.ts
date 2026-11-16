/**
 * MLAHFNA OS — Logistics Domain Models
 * China Imports, Port Tanger-Med DUM, Courier Dispatch & Anti-Fraud Blacklist
 */

export interface MaritimeContainer {
  id: string;
  containerNumber: string;
  size: "40ft_HQ" | "20ft_Standard";
  vessel: string;
  originPort: string; // Ningbo-Zhoushan Port (China)
  destinationPort: string; // Port Tanger-Med (Morocco)
  eta: string;
  contents: string;
  declaredValueMad: number;
  weightTons: number;
  iotTemperatureCelsius: number;
  iotHumidityPct: number;
  customsDumNumber: string; // e.g. DUM #904812
  customsStatus: "PORTNET_REGISTERED" | "SCANNER_GREEN" | "BAD_ISSUED" | "CLEARED_WAREHOUSE";
  supplierPartner: string; // Ayoub Ait Fkir (Zhejiang Silk & Textile Exports)
}

export interface CourierDispatchOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  carrier: "OZON_EXPRESS" | "ASMENA" | "AMANA_BARID" | "INTERNAL_FLEET";
  amountMad: number;
  itemsDescription: string;
  status: "CONFIRMED" | "DISPATCHED" | "IN_TRANSIT" | "LIVRE" | "RETOUR" | "REPORTED_FRAUD";
  trackingCode: string;
  dispatchedAt: string;
  deliveredAt?: string;
  codRemittanceStatus: "PENDING_COLLECTION" | "HELD_BY_CARRIER" | "RECONCILED_BANK_5141";
}

export interface BlacklistedAddress {
  id: string;
  phone: string;
  customerName: string;
  city: string;
  addressSnippet: string;
  reason: "REPEATED_REFUSALS" | "GHOST_PHONE" | "FAKE_LOCATION" | "MANUAL_SECURITY_FLAG";
  refusedOrdersCount: number;
  blacklistedAt: string;
  preventedLossMad: number;
}
