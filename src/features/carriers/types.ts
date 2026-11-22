import { z } from "zod";
import type { MoroccanOrderStatus, Order } from "@/types/orders";

export const HOLDING_BRAND_NAMES = [
  "MLAHFNA",
  "MUQAM",
  "DÔU",
  "SABR",
  "LE REEM",
  "ARZI",
  "CERVID",
] as const;

export type HoldingBrandName = (typeof HOLDING_BRAND_NAMES)[number];

export type TimelineDomainCategory =
  | "CARRIER_SYNC"
  | "MESSAGES_ALERTS"
  | "INVENTORY_BL_LABEL"
  | "ACCOUNTING_COMMISSIONS"
  | "SALES_ORIGIN";

export type TimelineEventSource =
  | "5m_poll"
  | "webhook"
  | "agent"
  | "system"
  | "qr_scan";

export interface Order360TimelineEvent {
  id: string;
  orderId: string;
  category: TimelineDomainCategory;
  source: TimelineEventSource;
  title: string;
  titleAr: string;
  description: string;
  actor: string;
  timestampIso: string;
  displayTime: string; // YYYY-MM-DD HH:mm:ss
  tone: "emerald" | "amber" | "red" | "neutral";
  meta?: Record<string, string>;
}

export interface LivreNotificationLockEntry {
  orderId: string;
  sentAtIso: string;
  displayTime: string;
  messageId: string;
  channel: "WHATSAPP" | "SMS";
  recipientPhone: string;
  messagePreview: string;
  triggerSource: "AUTO_POLL_5MIN" | "AUTO_WEBHOOK" | "MANUAL_RESEND";
  resendCount: number;
}

export interface DualLivreurAlertEntry {
  orderId: string;
  notifiedLivreurPhone: string;
  livreurName?: string;
  sentAtIso: string;
  displayTime: string;
  triggerSource: "AUTO_POLL_5MIN" | "AUTO_WEBHOOK";
  courierMessageId: string;
  courierMessagePreview: string;
  clientMessageId: string;
  clientMessagePreview: string;
  slaThresholdHours: number;
  slaEscalated: boolean;
  slaEscalatedAtIso?: string;
}

export interface BlOverrideAuditEntry {
  blRef: string;
  orderId: string;
  reason: string;
  overriddenBy: string;
  timestampIso: string;
}

export interface CarrierApiConfig {
  baseUrl: string;
  customerId: string;
  apiKeyMasked: string;
  webhookEndpoint: string;
  webhookSecretMasked: string;
  pollingEnabled: boolean;
  pollingIntervalMinutes: number;
  autoLivreMessageEnabled: boolean;
  autoDualLivreurAlertEnabled: boolean;
  courierSlaThresholdHours: number;
  autoLivreTemplateAr: string;
  connectionStatus: "CONNECTED" | "DEGRADED" | "DISCONNECTED";
  lastTestedAt: string;
  lastLatencyMs: number;
}

export interface CarrierProfile {
  slug: string;
  name: string;
  nameAr: string;
  code: string;
  accentColor: string;
  defaultFeeMad: number;
  slaHours: number;
  coverageCities: number;
  active: boolean;
  isDefault: boolean;
  apiConfig: CarrierApiConfig;
}

export interface CarrierDispatchBL {
  blRef: string;
  carrierSlug: string;
  carrierName: string;
  createdAtIso: string;
  displayDate: string;
  orderIds: string[];
  totalPieces: number;
  totalCodMad: number;
  totalCarrierFeesMad: number;
  netRemittanceMad: number;
  status: "DISPATCHED" | "VALIDATED" | "SETTLED";
  createdBy: string;
  overrideAudit?: BlOverrideAuditEntry[];
}

export interface CarrierOrderRecord extends Order {
  carrierSlug: string;
  brand: HoldingBrandName;
  orderType: "RETAIL" | "WHOLESALE";
  preferredDeliverySlot?: string;
  channel:
    | "WhatsApp"
    | "Instagram"
    | "TikTok"
    | "Facebook"
    | "Messenger"
    | "Snapchat"
    | "X";
  salesAgent: string;
  followUpAgent: string;
  dispatchedToCarrier: boolean;
  blRef?: string;
  ticketPrintedAt?: string;
  lastSyncedAtIso: string;
  lastSyncedStatus: MoroccanOrderStatus;
  hoursInTransit: number;
  exceptionFlag?:
    | "DELAYED"
    | "RETURNED_BLOCKED"
    | "FOLLOW_UP_REQUIRED"
    | "COURIER_SLA_BREACH"
    | null;
  pieceCommissionMad: number;
  carrierReportedCodMad?: number;
  codSettlementStatus:
    | "PENDING_DELIVERY"
    | "READY_FOR_5141"
    | "SETTLED_5141"
    | "RETURNED_ZERO";
  stockStatus:
    | "RESERVED"
    | "PACKED_QR_SCANNED"
    | "DELIVERED_DEDUCTED"
    | "RESTOCKED"
    | "RETOURS_BLOQUES";
  qrCodeRef: string;
  fabricSpec?: string;
  notifiedLivreurPhone?: string;
  dualLivreurAlert?: DualLivreurAlertEntry;
  deliveredNotificationSentAt?: string;
  livreLock?: LivreNotificationLockEntry;
  blOverrideAudit?: BlOverrideAuditEntry[];
}

export interface DiscrepancyAlertItem {
  id: string;
  orderId: string;
  carrierSlug: string;
  brand: HoldingBrandName;
  type:
    | "COD_MISMATCH"
    | "UNSETTLED_LIVRE"
    | "UNRESTOCKED_RETURN"
    | "COURIER_SLA_BREACH";
  severity: "CRITICAL" | "WARNING";
  titleAr: string;
  details: string;
  varianceMad?: number;
  assignedTo: string;
}

export interface SyncPollLogEntry {
  id: string;
  carrierSlug: string;
  carrierName: string;
  timestampIso: string;
  displayTime: string;
  source: "POLL_5MIN" | "WEBHOOK" | "MANUAL_SYNC";
  checkedCount: number;
  changedCount: number;
  autoLivreMessagesSent: number;
  dualLivreurAlertsSent: number;
  dedupBlockedCount: number;
  summaryAr: string;
}

export const AddCarrierSchema = z.object({
  name: z.string().trim().min(2, "اسم الشركة مطلوب (حرفان على الأقل)").max(60),
  nameAr: z.string().trim().min(2, "الاسم بالعربية مطلوب").max(60),
  code: z
    .string()
    .trim()
    .min(2)
    .max(8)
    .regex(/^[A-Za-z0-9_-]+$/, "الرمز يجب أن يكون حروفاً وأرقاماً إنجليزية فقط"),
  baseUrl: z.string().trim().url("رابط API غير صالح"),
  customerId: z.string().trim().min(2, "معرّف الحساب مطلوب").max(80),
  apiKey: z.string().trim().min(4, "مفتاح API مطلوب").max(160),
  webhookSecret: z
    .string()
    .trim()
    .min(6, "سر الويب هوك مطلوب (6 أحرف على الأقل)")
    .max(160),
  defaultFeeMad: z.number().min(0).max(500),
  slaHours: z.number().int().min(6).max(240),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export type AddCarrierInput = z.infer<typeof AddCarrierSchema>;

export const CarrierConnectionTestSchema = z.object({
  carrierSlug: z.string().trim().min(2).max(60),
  baseUrl: z.string().trim().url(),
  customerId: z.string().trim().min(1),
});

export const CarrierPollSyncSchema = z.object({
  carrierSlug: z.string().trim().min(2).max(60),
  orderSnapshots: z.array(
    z.object({
      orderId: z.string().min(1),
      currentStatus: z.string().min(1),
      alreadyNotifiedLivre: z.boolean(),
      notifiedLivreurPhone: z.string().optional(),
    })
  ),
  simulateTransitionToLivreOrderId: z.string().optional(),
  simulateLivreurPhoneUpdate: z
    .object({
      orderId: z.string().min(1),
      livreurPhone: z.string().min(8),
      livreurName: z.string().optional(),
    })
    .optional(),
});

export const CreateDispatchBlSchema = z.object({
  carrierSlug: z.string().trim().min(2).max(60),
  carrierCode: z.string().trim().min(2).max(10),
  orderIds: z.array(z.string().min(1)).min(1, "يرجى تحديد طلبية واحدة على الأقل"),
  totalCodMad: z.number().min(0),
  totalPieces: z.number().int().min(1),
  feePerOrderMad: z.number().min(0),
  allowDuplicateOverride: z.boolean().optional(),
  overrideReason: z.string().max(240).optional(),
});

export const AutoLivreMessageSchema = z.object({
  orderId: z.string().trim().min(1),
  customerName: z.string().trim().min(1),
  phone: z.string().trim().min(8),
  brand: z.string().trim().min(1),
  carrierName: z.string().trim().min(1),
  totalMad: z.number().min(0),
  isManualResend: z.boolean().default(false),
  alreadySentAuto: z.boolean().default(false),
});
