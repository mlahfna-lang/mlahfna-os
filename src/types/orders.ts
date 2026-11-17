export type MoroccanOrderStatus =
  | "Nouveau"
  | "Confirmé"
  | "En Cours"
  | "Ramassé"
  | "Livré"
  | "Payé"
  | "Retourné"
  | "Refusé"
  | "Annulé"
  | "Reporté"
  | "Injoignable"
  | "Boite Vocal"
  | "Reporté aujourd'hui"
  | "Zone Non-couverte";

export type MoroccanPaymentStatus =
  | "Encaissé"
  | "En cours de versement"
  | "Impayé";

export interface OrderItem {
  id: string;
  name: string;
  nameAr?: string;
  quantity: number;
  unitPriceMad: number;
  totalPriceMad: number;
  sku: string;
}

export interface OrderFinancials {
  codAmount: number;
  shippingFee: number;
  cogs: number;
  netProfit: number;
  packagingFee?: number;
}

export interface OrderTimelineStep {
  id: string;
  title: string;
  description: string;
  actor?: string;
  timestamp: string;
  status: "completed" | "current" | "pending";
}

export interface OrderNote {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  text: string;
}

export interface CustomerRiskProfile {
  level: "TRUSTED" | "MODERATE" | "HIGH_RISK";
  scorePercent: number; // e.g. 98 for trusted, 24 for high risk
  badgeText: string; // e.g. "Trusted Buyer", "High Risk (3 Returns)"
  previousOrdersCount: number;
  successfulDeliveriesCount: number;
  returnsCount: number;
  lastReason?: string;
}

export interface Order {
  id: string; // e.g. "#11263489"
  customerName: string;
  phone: string; // e.g. "0654565479"
  city: string; // e.g. "Zagora", "Marrakech"
  addressDetails?: string;
  price: number; // in MAD
  date: string; // e.g. "16 Nov 2026, 14:32"
  status: MoroccanOrderStatus;
  carrier: string; // e.g. "Amana Express", "Ozon Express", "Asmena"
  trackingNumber?: string;
  risk: CustomerRiskProfile;
  customerRiskScore?: number; // 0-100
  returnRate?: number; // percentage, e.g. 8.5 (8.5%)
  financials: OrderFinancials;
  timeline: OrderTimelineStep[];
  notes: OrderNote[];
  items?: OrderItem[];
  // Logistics & COD Expansion Fields
  brand?: string;
  qrToken?: string;
  livreurName?: string;
  livreurPhone?: string;
  paymentStatus?: MoroccanPaymentStatus;
  motif?: string;
  eta?: string;
}
