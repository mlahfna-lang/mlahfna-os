import { z } from "zod";
import type { HoldingBrandName } from "@/features/carriers/types";

export type ColisSubBranch =
  | "ALL"
  | "EN_ATTENTE"
  | "FI_AL_GHAYEB"
  | "LIVRE_FACTURATION"
  | "RETOURS_QR";

export type CustodyAgingBucket = "ALL" | "0_3_DAYS" | "4_7_DAYS" | "OVER_7_DAYS";

export type ColisPriorityBadge =
  | "GROS"
  | "URGENT"
  | "CADEAU_PACKAGING"
  | "ECHANGE_PARTIEL";

export type ColisChannel =
  | "WhatsApp"
  | "Instagram"
  | "TikTok"
  | "Facebook"
  | "Messenger"
  | "Snapchat"
  | "X";

export type ColisOperationalStatus =
  | "EN_ATTENTE"
  | "EN_TRANSIT"
  | "REPORTE"
  | "LIVRE_ATTENTE_VIREMENT"
  | "FACTURE_VIRE"
  | "RETOUR_EN_ROUTE"
  | "STOCK_REINTEGRE"
  | "RETOURS_BLOQUES";

export type ColisLifecycleDomain =
  | "CONTAINER_MFG"
  | "INVENTORY_QR_PHOTO"
  | "OMNICHANNEL_6FIELDS"
  | "HANDOVER_BL_TICKET"
  | "SYNC_ALERTS_SUIVI"
  | "RETURN_INSPECTION"
  | "ACCOUNTING_VIREMENT";

export type ColisEventSource =
  | "5m_poll"
  | "webhook"
  | "agent"
  | "system"
  | "qr_scan";

export interface ColisCatalogSku {
  sku: string;
  name: string;
  nameAr: string;
  brand: HoldingBrandName;
  dimensions: string;
  unitPriceMad: number;
  wholesalePriceMad: number;
  availableStock: number;
  thumbnailBg: string;
  thumbnailAccent: string;
  containerId: string;
  batchLot: string;
  productionDate: string;
}

export interface ColisBankVirementProof {
  verified: boolean;
  bankName: string; // e.g., "CIH BANK"
  virementPdfRef: string;
  matchedAtIso: string;
  crbtMad: number;
  carrierFeesMad: number;
  netBankAmountMad: number;
}

export interface ColisReturnInspection {
  status: "NONE" | "PENDING_SCAN" | "STOCK_REINTEGRE" | "RETOURS_BLOQUES";
  scannedAtIso?: string;
  inspectedBy?: string;
  photoMatched?: boolean;
  discrepancyNote?: string;
}

export interface ColisSameChannelMessage {
  id: string;
  channel: ColisChannel;
  recipient: string;
  trigger: "QR_RAMASSAGE" | "DUAL_CLIENT_PHONE" | "AUTO_LIVRE" | "MANUAL_RESEND";
  preview: string;
  sentAtIso: string;
}

export interface ColisParcelRecord {
  unifiedCode: string; // Canonical MLH-2026-XXXX (or MLH-2026-XXXX-EX1 / -R1 for exchange/reship)
  parentUnifiedCode?: string; // Master root code (e.g. MLH-2026-XXXX)
  shipmentVersion?: string; // e.g. "EX1", "R1"
  brand: HoldingBrandName;
  orderType: "RETAIL" | "WHOLESALE";
  status: ColisOperationalStatus;
  priorityBadges: ColisPriorityBadge[];

  // 6 Standardized Customer Fields
  customerName: string;
  activePhone: string;
  city: string;
  exactAddress: string;
  preferredDeliveryDate: string; // YYYY-MM-DD
  preferredTimeSlot: string; // e.g., "14:00 - 17:00"

  // Product & Stock
  sku: string;
  productName: string;
  productDimensions: string;
  quantity: number;
  codAmountMad: number;
  cogsMad: number;
  pieceCommissionMad: number;
  thumbnailBg: string;
  thumbnailAccent: string;

  // Container & Manufacturing Origin
  containerId: string;
  batchLot: string;
  productionDate: string;

  // Omnichannel Origin
  channel: ColisChannel;
  salesAgent: string;
  chatPreview: string;
  createdAtIso: string;

  // Carrier & Custody ("في الغايب")
  carrierSlug: string;
  carrierName: string;
  blRef?: string;
  ticketPrintedAtIso?: string;
  ramassageScannedAtIso?: string;
  custodyDays: number;
  lastSyncAtIso: string;
  livreurName?: string;
  livreurPhone?: string;
  notifiedLivreurPhone?: string;
  courierAlertSentAtIso?: string;
  deliveredNotificationSentAtIso?: string;
  manualResendCount: number;
  followUpAssignedTo: string;
  followUpNote?: string;

  // Return Inspection & Accounting Virement
  returnInspection: ColisReturnInspection;
  bankVirementProof?: ColisBankVirementProof;
  sameChannelLogs: ColisSameChannelMessage[];
}

export interface CustomerTrustSummary {
  phone: string;
  pastDelivered: number;
  pastReturned: number;
  tier: "VIP_TRUSTED" | "NORMAL" | "HIGH_RISK";
  labelAr: string;
  hasDuplicate24_48h: boolean;
  duplicateCodes: string[];
}

export interface Colis360LifecycleEvent {
  id: string;
  unifiedCode: string;
  domain: ColisLifecycleDomain;
  source: ColisEventSource;
  titleAr: string;
  description: string;
  actor: string;
  timestampIso: string;
  displayTime: string; // YYYY-MM-DD HH:mm:ss
  tone: "emerald" | "amber" | "red" | "neutral";
  meta?: Record<string, string>;
}

export const CreateColisOrderSchema = z.object({
  customerName: z.string().trim().min(2, "الاسم الكامل مطلوب"),
  activePhone: z
    .string()
    .trim()
    .min(9, "رقم الهاتف النشط غير صالح")
    .max(20),
  city: z.string().trim().min(2, "المدينة مطلوبة"),
  exactAddress: z.string().trim().min(4, "العنوان الدقيق مطلوب"),
  preferredDeliveryDate: z.string().trim().min(8, "تاريخ التوصيل المفضل مطلوب"),
  preferredTimeSlot: z.string().trim().min(3, "الفترة الزمنية مطلوبة"),
  brand: z.enum([
    "MLAHFNA",
    "MUQAM",
    "DÔU",
    "SABR",
    "LE REEM",
    "ARZI",
    "CERVID",
  ]),
  sku: z.string().trim().min(2, "المنتج / SKU مطلوب"),
  quantity: z.number().int().min(1, "الكمية يجب أن تكون 1 على الأقل").max(500),
  orderType: z.enum(["RETAIL", "WHOLESALE"]),
  codAmountMad: z.number().min(0, "مبلغ COD غير صالح"),
  carrierSlug: z.string().trim().min(2),
  priorityBadges: z.array(
    z.enum(["GROS", "URGENT", "CADEAU_PACKAGING", "ECHANGE_PARTIEL"])
  ),
  channel: z.enum([
    "WhatsApp",
    "Instagram",
    "TikTok",
    "Facebook",
    "Messenger",
    "Snapchat",
    "X",
  ]),
});

export type CreateColisOrderInput = z.infer<typeof CreateColisOrderSchema>;
