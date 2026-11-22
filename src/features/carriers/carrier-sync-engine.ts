import type { MoroccanOrderStatus, Order } from "@/types/orders";
import type {
  AddCarrierInput,
  CarrierDispatchBL,
  CarrierOrderRecord,
  CarrierProfile,
  LivreNotificationLockEntry,
  Order360TimelineEvent,
  SyncPollLogEntry,
} from "./types";

export const FIVE_MINUTES_MS = 5 * 60 * 1000;
export const DEFAULT_LIVRE_TEMPLATE_AR =
  "مرحباً {{customerName}} 🌿 تم تسليم طلبيتك {{orderId}} من {{brand}} عبر {{carrierName}} بنجاح (المبلغ: {{totalMad}} MAD). نتمنى لك تجربة رائعة! لأي استفسار، فريق ملاحفنا رهن إشارتك.";

export const DEFAULT_CARRIERS: CarrierProfile[] = [
  {
    slug: "ozon-express",
    name: "Ozon Express",
    nameAr: "أوزون إكسبريس",
    code: "OZN",
    accentColor: "#B51A2B",
    defaultFeeMad: 45,
    slaHours: 24,
    coverageCities: 94,
    active: true,
    isDefault: true,
    apiConfig: {
      baseUrl: "https://api.ozonexpress.ma/customers",
      customerId: "MLH-OZN-4821",
      apiKeyMasked: "ozn_live_••••••••8f2a",
      webhookEndpoint: "/api/webhooks/ozon",
      webhookSecretMasked: "whsec_ozn_••••••••91c4",
      pollingEnabled: true,
      pollingIntervalMinutes: 5,
      autoLivreMessageEnabled: true,
      autoLivreTemplateAr: DEFAULT_LIVRE_TEMPLATE_AR,
      connectionStatus: "CONNECTED",
      lastTestedAt: "22 Nov 2026, 06:45",
      lastLatencyMs: 142,
    },
  },
  {
    slug: "cathedis",
    name: "Cathedis",
    nameAr: "كاتيديس للتوصيل",
    code: "CTH",
    accentColor: "#FFA586",
    defaultFeeMad: 40,
    slaHours: 24,
    coverageCities: 78,
    active: true,
    isDefault: true,
    apiConfig: {
      baseUrl: "https://api.cathedis.delivery/v2",
      customerId: "MLH-CTH-1094",
      apiKeyMasked: "cth_prod_••••••••3b7e",
      webhookEndpoint: "/api/webhooks/cathedis",
      webhookSecretMasked: "whsec_cth_••••••••44d1",
      pollingEnabled: true,
      pollingIntervalMinutes: 5,
      autoLivreMessageEnabled: true,
      autoLivreTemplateAr: DEFAULT_LIVRE_TEMPLATE_AR,
      connectionStatus: "CONNECTED",
      lastTestedAt: "22 Nov 2026, 06:42",
      lastLatencyMs: 168,
    },
  },
  {
    slug: "aramex",
    name: "Aramex",
    nameAr: "أرامكس المغرب والدولي",
    code: "ARX",
    accentColor: "#EF4444",
    defaultFeeMad: 55,
    slaHours: 48,
    coverageCities: 120,
    active: true,
    isDefault: true,
    apiConfig: {
      baseUrl: "https://ws.aramex.net/ShippingAPI.V2",
      customerId: "MLH-ARX-7730",
      apiKeyMasked: "arx_key_••••••••6e90",
      webhookEndpoint: "/api/webhooks/carriers/aramex",
      webhookSecretMasked: "whsec_arx_••••••••77a2",
      pollingEnabled: true,
      pollingIntervalMinutes: 5,
      autoLivreMessageEnabled: true,
      autoLivreTemplateAr: DEFAULT_LIVRE_TEMPLATE_AR,
      connectionStatus: "CONNECTED",
      lastTestedAt: "22 Nov 2026, 06:40",
      lastLatencyMs: 215,
    },
  },
];

export const INITIAL_CARRIER_ORDERS: CarrierOrderRecord[] = [
  {
    id: "#MLH-2601",
    customerName: "Fatima Zahra El Fassi",
    phone: "0661234567",
    city: "Casablanca",
    addressDetails: "Bd Zerktouni, Résidence Al Amal, Appt 14",
    price: 960,
    date: "22 Nov 2026, 09:15",
    status: "En Cours",
    carrier: "Ozon Express",
    carrierSlug: "ozon-express",
    trackingNumber: "OZN-2026-88412",
    brand: "MLAHFNA",
    channel: "WhatsApp",
    salesAgent: "Salma AI Router",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-OZN-20261122-001",
    ticketPrintedAt: "22 Nov 2026, 10:05",
    lastSyncedAtIso: "2026-11-22T06:45:00.000Z",
    lastSyncedStatus: "En Cours",
    hoursInTransit: 18,
    exceptionFlag: null,
    pieceCommissionMad: 30,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-MLH-2601-9F8A",
    fabricSpec: "Al-Mahjar 4.50m × 1.50m (2 pcs)",
    paymentStatus: "En cours de versement",
    livreurName: "Karim El Mansouri",
    livreurPhone: "0668112233",
    eta: "Aujourd'hui 16:00",
    risk: {
      level: "TRUSTED",
      scorePercent: 96,
      badgeText: "Client Fiable (4 Livraisons)",
      previousOrdersCount: 4,
      successfulDeliveriesCount: 4,
      returnsCount: 0,
    },
    financials: { codAmount: 960, shippingFee: 45, cogs: 490, netProfit: 395, packagingFee: 15 },
    items: [
      { id: "it-1", name: "Mlahfa Al-Mahjar Royal (4.50m × 1.50m)", nameAr: "ملحفة المهجر الملكية", quantity: 2, unitPriceMad: 480, totalPriceMad: 960, sku: "MLH-MHJ-450" },
    ],
    timeline: [],
    notes: [
      { id: "n-1", author: "Widad Belaaissoui", role: "Coordinatrice Suivi COD", timestamp: "22 Nov 2026, 09:40", text: "Client confirmé par WhatsApp — livraison souhaitée avant 17h." },
    ],
  },
  {
    id: "#MUQ-2602",
    customerName: "Amina Benjelloun",
    phone: "0662345678",
    city: "Laâyoune",
    addressDetails: "Hay El Qods, Rue 12, N° 28",
    price: 1450,
    date: "21 Nov 2026, 14:20",
    status: "Livré",
    carrier: "Ozon Express",
    carrierSlug: "ozon-express",
    trackingNumber: "OZN-2026-88390",
    brand: "MUQAM",
    channel: "Instagram",
    salesAgent: "Nadia Omnichannel",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-OZN-20261121-004",
    ticketPrintedAt: "21 Nov 2026, 15:10",
    lastSyncedAtIso: "2026-11-22T06:45:00.000Z",
    lastSyncedStatus: "Livré",
    hoursInTransit: 22,
    exceptionFlag: null,
    pieceCommissionMad: 45,
    codSettlementStatus: "READY_FOR_5141",
    stockStatus: "DELIVERED_DEDUCTED",
    qrCodeRef: "QR-MUQ-2602-7C2E",
    fabricSpec: "Pack Muqam Prestige 4.50m × 1.50m (3 pcs)",
    paymentStatus: "Encaissé",
    livreurName: "Hassan Ould Sidi",
    livreurPhone: "0667445566",
    risk: {
      level: "TRUSTED",
      scorePercent: 98,
      badgeText: "VIP Fidèle",
      previousOrdersCount: 6,
      successfulDeliveriesCount: 6,
      returnsCount: 0,
    },
    financials: { codAmount: 1450, shippingFee: 45, cogs: 710, netProfit: 650, packagingFee: 20 },
    items: [
      { id: "it-2", name: "Coffret MUQAM Signature (4.50m × 1.50m)", nameAr: "باك مقام الفاخر", quantity: 3, unitPriceMad: 483, totalPriceMad: 1450, sku: "MUQ-SIG-450" },
    ],
    timeline: [],
    notes: [
      { id: "n-2", author: "Widad Belaaissoui", role: "Coordinatrice Suivi COD", timestamp: "22 Nov 2026, 06:32", text: "Livraison confirmée — prêt pour rapprochement COD compte 5141." },
    ],
    livreLock: {
      orderId: "#MUQ-2602",
      sentAtIso: "2026-11-22T06:30:00.000Z",
      displayTime: "22 Nov 2026, 06:30",
      messageId: "WA-AUTO-MUQ2602-01",
      channel: "WHATSAPP",
      recipientPhone: "0662345678",
      messagePreview: "مرحباً Amina Benjelloun 🌿 تم تسليم طلبيتك #MUQ-2602 من MUQAM عبر Ozon Express بنجاح (المبلغ: 1450 MAD).",
      triggerSource: "AUTO_POLL_5MIN",
      resendCount: 0,
    },
  },
  {
    id: "#DOU-2603",
    customerName: "Khadija El Idrissi",
    phone: "0663456789",
    city: "Marrakech",
    addressDetails: "Guéliz, Avenue Mohammed V, Imm 8",
    price: 620,
    date: "20 Nov 2026, 11:05",
    status: "Reporté",
    carrier: "Ozon Express",
    carrierSlug: "ozon-express",
    trackingNumber: "OZN-2026-88311",
    brand: "DÔU",
    channel: "TikTok",
    salesAgent: "Yassine Social",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-OZN-20261120-009",
    ticketPrintedAt: "20 Nov 2026, 11:45",
    lastSyncedAtIso: "2026-11-22T06:45:00.000Z",
    lastSyncedStatus: "Reporté",
    hoursInTransit: 54,
    exceptionFlag: "DELAYED",
    pieceCommissionMad: 15,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-DOU-2603-3A1B",
    fabricSpec: "DÔU Silk Edition 4.50m × 1.50m",
    paymentStatus: "Impayé",
    motif: "Client en déplacement — relance programmée aujourd'hui 14h",
    risk: {
      level: "MODERATE",
      scorePercent: 74,
      badgeText: "Suivi Requis",
      previousOrdersCount: 2,
      successfulDeliveriesCount: 1,
      returnsCount: 0,
    },
    financials: { codAmount: 620, shippingFee: 45, cogs: 310, netProfit: 250, packagingFee: 15 },
    items: [
      { id: "it-3", name: "DÔU Voile Soie (4.50m × 1.50m)", nameAr: "ملحفة ضوء حرير", quantity: 1, unitPriceMad: 620, totalPriceMad: 620, sku: "DOU-SLK-450" },
    ],
    timeline: [],
    notes: [
      { id: "n-3", author: "Widad Belaaissoui", role: "Coordinatrice Suivi COD", timestamp: "21 Nov 2026, 18:10", text: "Exception retard >48h détectée — rappel téléphonique planifié." },
    ],
  },
  {
    id: "#SAB-2604",
    customerName: "Souad Bennani",
    phone: "0664567890",
    city: "Rabat",
    addressDetails: "Agdal, Rue Oued Ziz, N° 42",
    price: 890,
    date: "22 Nov 2026, 08:30",
    status: "Ramassé",
    carrier: "Cathedis",
    carrierSlug: "cathedis",
    trackingNumber: "CTH-2026-55210",
    brand: "SABR",
    channel: "Facebook",
    salesAgent: "Salma AI Router",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: undefined,
    lastSyncedAtIso: "2026-11-22T06:42:00.000Z",
    lastSyncedStatus: "Ramassé",
    hoursInTransit: 11,
    exceptionFlag: null,
    pieceCommissionMad: 30,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-SAB-2604-8D4F",
    fabricSpec: "SABR Heritage 4.50m × 1.50m (2 pcs)",
    paymentStatus: "En cours de versement",
    livreurName: "Youssef Tazi",
    livreurPhone: "0669778899",
    eta: "Demain 11:00",
    risk: {
      level: "TRUSTED",
      scorePercent: 92,
      badgeText: "Client Vérifié",
      previousOrdersCount: 3,
      successfulDeliveriesCount: 3,
      returnsCount: 0,
    },
    financials: { codAmount: 890, shippingFee: 40, cogs: 440, netProfit: 395, packagingFee: 15 },
    items: [
      { id: "it-4", name: "SABR Mlahfa Coton Premium (4.50m × 1.50m)", nameAr: "ملحفة صبر قطن ممتاز", quantity: 2, unitPriceMad: 445, totalPriceMad: 890, sku: "SAB-COT-450" },
    ],
    timeline: [],
    notes: [],
  },
  {
    id: "#LRM-2605",
    customerName: "Meriem Chraibi",
    phone: "0665678901",
    city: "Tanger",
    addressDetails: "Malabata, Résidence Détroit, Bât B",
    price: 1180,
    date: "19 Nov 2026, 16:45",
    status: "Retourné",
    carrier: "Cathedis",
    carrierSlug: "cathedis",
    trackingNumber: "CTH-2026-55102",
    brand: "LE REEM",
    channel: "Messenger",
    salesAgent: "Hajar Support",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-CTH-20261119-002",
    ticketPrintedAt: "19 Nov 2026, 17:05",
    lastSyncedAtIso: "2026-11-22T06:42:00.000Z",
    lastSyncedStatus: "Retourné",
    hoursInTransit: 72,
    exceptionFlag: "RETURNED_BLOCKED",
    pieceCommissionMad: 0,
    codSettlementStatus: "RETURNED_ZERO",
    stockStatus: "RETOURS_BLOQUES",
    qrCodeRef: "QR-LRM-2605-1E9C",
    fabricSpec: "LE REEM Soie Satinée 4.50m × 1.50m (2 pcs)",
    paymentStatus: "Impayé",
    motif: "Injoignable après 3 tentatives — Retour bloqué en agence Tanger",
    risk: {
      level: "HIGH_RISK",
      scorePercent: 31,
      badgeText: "Risque Retour (2 Retours)",
      previousOrdersCount: 3,
      successfulDeliveriesCount: 1,
      returnsCount: 2,
      lastReason: "Injoignable à la livraison",
    },
    financials: { codAmount: 1180, shippingFee: 40, cogs: 590, netProfit: -40, packagingFee: 15 },
    items: [
      { id: "it-5", name: "LE REEM Collection Prestige (4.50m × 1.50m)", nameAr: "لو ريم كوليكشن", quantity: 2, unitPriceMad: 590, totalPriceMad: 1180, sku: "LRM-PRS-450" },
    ],
    timeline: [],
    notes: [
      { id: "n-5", author: "Widad Belaaissoui", role: "Coordinatrice Suivi COD", timestamp: "21 Nov 2026, 19:20", text: "Classé en Retours Bloqués — attente scan QR retour au dépôt Casa." },
    ],
  },
  {
    id: "#ARZ-2606",
    customerName: "Nawal Berrada",
    phone: "0666789012",
    city: "Agadir",
    addressDetails: "Sonaba, Av. du 20 Août, Villa 11",
    price: 1720,
    date: "22 Nov 2026, 07:50",
    status: "En Cours",
    carrier: "Aramex",
    carrierSlug: "aramex",
    trackingNumber: "ARX-MA-904812",
    brand: "ARZI",
    channel: "Snapchat",
    salesAgent: "Salma AI Router",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: undefined,
    lastSyncedAtIso: "2026-11-22T06:40:00.000Z",
    lastSyncedStatus: "En Cours",
    hoursInTransit: 14,
    exceptionFlag: null,
    pieceCommissionMad: 45,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-ARZ-2606-5B0D",
    fabricSpec: "ARZI Atlas Woven 4.50m × 1.50m (3 pcs)",
    paymentStatus: "En cours de versement",
    livreurName: "Rachid Amzil",
    livreurPhone: "0661998877",
    eta: "Aujourd'hui 18:00",
    risk: {
      level: "TRUSTED",
      scorePercent: 95,
      badgeText: "Client VIP Sud",
      previousOrdersCount: 5,
      successfulDeliveriesCount: 5,
      returnsCount: 0,
    },
    financials: { codAmount: 1720, shippingFee: 55, cogs: 840, netProfit: 805, packagingFee: 20 },
    items: [
      { id: "it-6", name: "ARZI Coffret Atlas (4.50m × 1.50m)", nameAr: "باك أرزي أطلس", quantity: 3, unitPriceMad: 573, totalPriceMad: 1720, sku: "ARZ-ATL-450" },
    ],
    timeline: [],
    notes: [],
  },
  {
    id: "#CRV-2607",
    customerName: "Sanaa Tazi",
    phone: "0667890123",
    city: "Kénitra",
    addressDetails: "Centre Ville, Av. Mohammed Diouri, N° 7",
    price: 780,
    date: "22 Nov 2026, 08:10",
    status: "En Cours",
    carrier: "Aramex",
    carrierSlug: "aramex",
    trackingNumber: "ARX-MA-904845",
    brand: "CERVID",
    channel: "X",
    salesAgent: "Omar Direct",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-ARX-20261122-001",
    ticketPrintedAt: "22 Nov 2026, 08:55",
    lastSyncedAtIso: "2026-11-22T06:40:00.000Z",
    lastSyncedStatus: "En Cours",
    hoursInTransit: 9,
    exceptionFlag: null,
    pieceCommissionMad: 15,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-CRV-2607-2F7A",
    fabricSpec: "CERVID Edition Capsule 4.50m × 1.50m",
    paymentStatus: "En cours de versement",
    livreurName: "Anas El Fassi",
    livreurPhone: "0663554433",
    eta: "Demain 10:30",
    risk: {
      level: "TRUSTED",
      scorePercent: 90,
      badgeText: "Client Confirmé",
      previousOrdersCount: 2,
      successfulDeliveriesCount: 2,
      returnsCount: 0,
    },
    financials: { codAmount: 780, shippingFee: 55, cogs: 370, netProfit: 340, packagingFee: 15 },
    items: [
      { id: "it-7", name: "CERVID Mlahfa Capsule (4.50m × 1.50m)", nameAr: "ملحفة سيرفيد كابسول", quantity: 1, unitPriceMad: 780, totalPriceMad: 780, sku: "CRV-CAP-450" },
    ],
    timeline: [],
    notes: [],
  },
];

export const INITIAL_DISPATCH_BLS: CarrierDispatchBL[] = [
  {
    blRef: "BL-OZN-20261122-001",
    carrierSlug: "ozon-express",
    carrierName: "Ozon Express",
    createdAtIso: "2026-11-22T05:10:00.000Z",
    displayDate: "22 Nov 2026, 06:10",
    orderIds: ["#MLH-2601"],
    totalPieces: 2,
    totalCodMad: 960,
    totalCarrierFeesMad: 45,
    netRemittanceMad: 915,
    status: "DISPATCHED",
    createdBy: "Widad Belaaissoui",
  },
  {
    blRef: "BL-OZN-20261121-004",
    carrierSlug: "ozon-express",
    carrierName: "Ozon Express",
    createdAtIso: "2026-11-21T15:00:00.000Z",
    displayDate: "21 Nov 2026, 16:00",
    orderIds: ["#MUQ-2602"],
    totalPieces: 3,
    totalCodMad: 1450,
    totalCarrierFeesMad: 45,
    netRemittanceMad: 1405,
    status: "VALIDATED",
    createdBy: "Widad Belaaissoui",
  },
  {
    blRef: "BL-ARX-20261122-001",
    carrierSlug: "aramex",
    carrierName: "Aramex",
    createdAtIso: "2026-11-22T05:45:00.000Z",
    displayDate: "22 Nov 2026, 06:45",
    orderIds: ["#CRV-2607"],
    totalPieces: 1,
    totalCodMad: 780,
    totalCarrierFeesMad: 55,
    netRemittanceMad: 725,
    status: "DISPATCHED",
    createdBy: "Widad Belaaissoui",
  },
];

export const INITIAL_SYNC_LOGS: SyncPollLogEntry[] = [
  {
    id: "sync-init-1",
    carrierSlug: "ozon-express",
    carrierName: "Ozon Express",
    timestampIso: "2026-11-22T06:45:00.000Z",
    displayTime: "22 Nov 2026, 06:45",
    source: "POLL_5MIN",
    checkedCount: 3,
    changedCount: 1,
    autoLivreMessagesSent: 1,
    dedupBlockedCount: 0,
    summaryAr: "مزامنة 5 دقائق: تحديث #MUQ-2602 إلى Livré وإرسال إشعار تلقائي للعميل مع قفل منع التكرار.",
  },
  {
    id: "sync-init-2",
    carrierSlug: "cathedis",
    carrierName: "Cathedis",
    timestampIso: "2026-11-22T06:42:00.000Z",
    displayTime: "22 Nov 2026, 06:42",
    source: "POLL_5MIN",
    checkedCount: 2,
    changedCount: 0,
    autoLivreMessagesSent: 0,
    dedupBlockedCount: 0,
    summaryAr: "مزامنة 5 دقائق: لا توجد تغييرات جديدة في الحالة — لم يتم إرسال إشعارات مكررة.",
  },
];

export function slugifyCarrierName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `carrier-${Date.now()}`;
}

export function createCarrierProfileFromInput(input: AddCarrierInput): CarrierProfile {
  const slug = slugifyCarrierName(input.name);
  const maskedKey = `${input.apiKey.slice(0, 4)}••••••••${input.apiKey.slice(-4)}`;
  const maskedSecret = `${input.webhookSecret.slice(0, 4)}••••••••${input.webhookSecret.slice(-3)}`;

  return {
    slug,
    name: input.name,
    nameAr: input.nameAr,
    code: input.code.toUpperCase(),
    accentColor: input.accentColor,
    defaultFeeMad: input.defaultFeeMad,
    slaHours: input.slaHours,
    coverageCities: 58,
    active: true,
    isDefault: false,
    apiConfig: {
      baseUrl: input.baseUrl,
      customerId: input.customerId,
      apiKeyMasked: maskedKey,
      webhookEndpoint: `/api/webhooks/carriers/${slug}`,
      webhookSecretMasked: maskedSecret,
      pollingEnabled: true,
      pollingIntervalMinutes: 5,
      autoLivreMessageEnabled: true,
      autoLivreTemplateAr: DEFAULT_LIVRE_TEMPLATE_AR,
      connectionStatus: "CONNECTED",
      lastTestedAt: "الآن",
      lastLatencyMs: 135,
    },
  };
}

export function renderAutoLivreMessage(
  template: string,
  params: {
    customerName: string;
    orderId: string;
    brand: string;
    carrierName: string;
    totalMad: number;
  }
): string {
  return template
    .replaceAll("{{customerName}}", params.customerName)
    .replaceAll("{{orderId}}", params.orderId)
    .replaceAll("{{brand}}", params.brand)
    .replaceAll("{{carrierName}}", params.carrierName)
    .replaceAll("{{totalMad}}", params.totalMad.toLocaleString("en-US"));
}

export interface TransitionResult {
  updatedOrder: CarrierOrderRecord;
  statusChanged: boolean;
  autoLivreMessageSent: boolean;
  dedupBlocked: boolean;
  lockEntry?: LivreNotificationLockEntry;
}

/**
 * Pure deterministic carrier status transition engine:
 * - Only mutates & notifies when status actually changes.
 * - On transition to `Livré`: triggers automatic customer notification ONCE using `livreLock`
 *   deduplication, and promotes COD settlement readiness (`READY_FOR_5141`) + commission tracking.
 * - On `Retourné` / `Refusé`: flags `RETURNED_BLOCKED` + `RETOURS_BLOQUES` for Widad follow-up.
 */
export function applyCarrierStatusTransition(
  order: CarrierOrderRecord,
  nextStatus: MoroccanOrderStatus,
  source: "AUTO_POLL_5MIN" | "AUTO_WEBHOOK",
  templateAr: string = DEFAULT_LIVRE_TEMPLATE_AR,
  now: Date = new Date()
): TransitionResult {
  const nowIso = now.toISOString();
  const displayTime = now.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (order.lastSyncedStatus === nextStatus && order.status === nextStatus) {
    return {
      updatedOrder: { ...order, lastSyncedAtIso: nowIso },
      statusChanged: false,
      autoLivreMessageSent: false,
      dedupBlocked: nextStatus === "Livré" && Boolean(order.livreLock),
      lockEntry: order.livreLock,
    };
  }

  let autoLivreMessageSent = false;
  let dedupBlocked = false;
  let livreLock = order.livreLock;
  let codSettlementStatus = order.codSettlementStatus;
  let stockStatus = order.stockStatus;
  let exceptionFlag = order.exceptionFlag;
  let paymentStatus = order.paymentStatus;

  if (nextStatus === "Livré") {
    codSettlementStatus = "READY_FOR_5141";
    stockStatus = "DELIVERED_DEDUCTED";
    exceptionFlag = null;
    paymentStatus = "Encaissé";

    if (order.livreLock) {
      dedupBlocked = true;
    } else {
      autoLivreMessageSent = true;
      livreLock = {
        orderId: order.id,
        sentAtIso: nowIso,
        displayTime,
        messageId: `WA-AUTO-${order.id.replace(/[^A-Z0-9]/gi, "")}-${now.getTime().toString().slice(-4)}`,
        channel: "WHATSAPP",
        recipientPhone: order.phone,
        messagePreview: renderAutoLivreMessage(templateAr, {
          customerName: order.customerName,
          orderId: order.id,
          brand: order.brand,
          carrierName: order.carrier,
          totalMad: order.price,
        }),
        triggerSource: source,
        resendCount: 0,
      };
    }
  } else if (nextStatus === "Retourné" || nextStatus === "Refusé") {
    codSettlementStatus = "RETURNED_ZERO";
    stockStatus = "RETOURS_BLOQUES";
    exceptionFlag = "RETURNED_BLOCKED";
    paymentStatus = "Impayé";
  } else if (
    nextStatus === "Reporté" ||
    nextStatus === "Injoignable" ||
    nextStatus === "Boite Vocal"
  ) {
    exceptionFlag = "FOLLOW_UP_REQUIRED";
  }

  return {
    updatedOrder: {
      ...order,
      status: nextStatus,
      lastSyncedStatus: nextStatus,
      lastSyncedAtIso: nowIso,
      codSettlementStatus,
      stockStatus,
      exceptionFlag,
      paymentStatus,
      livreLock,
    },
    statusChanged: true,
    autoLivreMessageSent,
    dedupBlocked,
    lockEntry: livreLock,
  };
}

/**
 * Manual resend of the `Livré` customer message: keeps the automatic deduplication lock
 * intact while incrementing `resendCount` and recording an explicit audit timestamp.
 */
export function applyManualLivreResend(
  order: CarrierOrderRecord,
  templateAr: string = DEFAULT_LIVRE_TEMPLATE_AR,
  now: Date = new Date()
): CarrierOrderRecord {
  const nowIso = now.toISOString();
  const displayTime = now.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const prevCount = order.livreLock?.resendCount ?? 0;

  return {
    ...order,
    livreLock: {
      orderId: order.id,
      sentAtIso: nowIso,
      displayTime,
      messageId: `WA-MANUAL-${order.id.replace(/[^A-Z0-9]/gi, "")}-${prevCount + 1}`,
      channel: "WHATSAPP",
      recipientPhone: order.phone,
      messagePreview: renderAutoLivreMessage(templateAr, {
        customerName: order.customerName,
        orderId: order.id,
        brand: order.brand,
        carrierName: order.carrier,
        totalMad: order.price,
      }),
      triggerSource: "MANUAL_RESEND",
      resendCount: prevCount + 1,
    },
  };
}

/**
 * Builds the complete 360° Order Lifecycle Timeline uniting all 5 domains.
 * Defaults to reverse-chronological (newest-to-oldest / من الأخير إلى الأول).
 */
export function buildOrder360Timeline(
  order: Order | CarrierOrderRecord,
  sortOrder: "NEWEST_FIRST" | "OLDEST_FIRST" = "NEWEST_FIRST"
): Order360TimelineEvent[] {
  const extended = order as Partial<CarrierOrderRecord>;
  const brand = extended.brand ?? "MLAHFNA";
  const channel = extended.channel ?? "WhatsApp";
  const salesAgent = extended.salesAgent ?? "Salma AI Router";
  const followUpAgent = extended.followUpAgent ?? "Widad Belaaissoui";
  const pieceCount =
    order.items?.reduce((acc, it) => acc + it.quantity, 0) ?? 1;
  const pieceCommission =
    extended.pieceCommissionMad ?? (order.status === "Retourné" ? 0 : pieceCount * 15);
  const qrRef = extended.qrCodeRef ?? order.qrToken ?? `QR-${order.id.replace("#", "")}`;
  const fabricSpec = extended.fabricSpec ?? "4.50m × 1.50m Standard Holding";

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const formatIsoUniform = (iso: string): string => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const mmm = MONTHS[d.getUTCMonth()] ?? "Nov";
    const yyyy = d.getUTCFullYear();
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const min = String(d.getUTCMinutes()).padStart(2, "0");
    return `${dd} ${mmm} ${yyyy}, ${hh}:${min}`;
  };

  const baseTime = new Date("2026-11-22T06:50:00.000Z").getTime();
  const t = (offsetMinutes: number) => {
    const iso = new Date(baseTime + offsetMinutes * 60_000).toISOString();
    return {
      iso,
      display: formatIsoUniform(iso),
    };
  };

  const events: Order360TimelineEvent[] = [];

  // 1. Sales & Omnichannel Origin (Oldest base event)
  const tOrigin = t(-180);
  events.push({
    id: `${order.id}-ev-origin`,
    orderId: order.id,
    category: "SALES_ORIGIN",
    title: `Capture Lead Omnicanal (${channel})`,
    titleAr: `استقبال وتأكيد الطلبية عبر ${channel}`,
    description: `Capture 6 champs validée (Client: ${order.customerName}, Ville: ${order.city}, Marque: ${brand}) — Agent: ${salesAgent}.`,
    actor: salesAgent,
    timestampIso: tOrigin.iso,
    displayTime: tOrigin.display,
    tone: "neutral",
    meta: { Canal: channel, Marque: brand, Agent: salesAgent },
  });

  // 2. Inventory, SKU & QR Packing
  const tStock = t(-130);
  events.push({
    id: `${order.id}-ev-stock`,
    orderId: order.id,
    category: "INVENTORY_QR",
    title: `Réservation Stock & Scan QR (${qrRef})`,
    titleAr: `حجز المخزون ومسح باركود التجهيز (${qrRef})`,
    description: `Réservation FIFO & scan QR au dépôt — Spécification: ${fabricSpec} (${pieceCount} pcs).`,
    actor: "WMS Scanner • Dépôt Central",
    timestampIso: tStock.iso,
    displayTime: tStock.display,
    tone: "emerald",
    meta: { QR: qrRef, Pièces: `${pieceCount} pcs`, Statut: extended.stockStatus ?? "PACKED_QR_SCANNED" },
  });

  // 3. Carrier BL & Ticket Dispatch
  const tDispatch = t(-95);
  events.push({
    id: `${order.id}-ev-dispatch`,
    orderId: order.id,
    category: "CARRIER_SYNC",
    title: `Expédition ${order.carrier} • BL & Étiquette`,
    titleAr: `إرسال عبر ${order.carrier} — إنشاء BL وتيكيت الشحن`,
    description: `Colis pris en charge (${order.trackingNumber ?? "Suivi en cours"}) — ${
      extended.blRef ? `Bon de Livraison ${extended.blRef}` : "Prêt pour lot BL"
    }${extended.ticketPrintedAt ? ` • Étiquette imprimée (${extended.ticketPrintedAt})` : ""}.`,
    actor: `${order.carrier} Dispatch`,
    timestampIso: tDispatch.iso,
    displayTime: tDispatch.display,
    tone: "neutral",
    meta: {
      Transporteur: order.carrier,
      BL: extended.blRef ?? "En attente BL",
      Tracking: order.trackingNumber ?? "—",
    },
  });

  // 4. Follow-Up Notes (Widad Belaaissoui & team)
  (order.notes ?? []).forEach((note, idx) => {
    const tNote = t(-55 + idx * 10);
    events.push({
      id: `${order.id}-ev-note-${note.id}`,
      orderId: order.id,
      category: "NOTIFICATIONS",
      title: `Note Suivi Client • ${note.author}`,
      titleAr: `ملاحظة متابعة العميل • ${note.author}`,
      description: note.text,
      actor: `${note.author} (${note.role})`,
      timestampIso: tNote.iso,
      displayTime: tNote.display,
      tone: "amber",
      meta: { Coordinateur: followUpAgent },
    });
  });

  // 5. 5-Min Carrier Sync Transition
  const tSync = t(-20);
  const isDelivered = order.status === "Livré" || order.status === "Payé";
  const isReturned = order.status === "Retourné" || order.status === "Refusé";
  events.push({
    id: `${order.id}-ev-sync`,
    orderId: order.id,
    category: "CARRIER_SYNC",
    title: `Sync 5-Min Transporteur ➔ ${order.status}`,
    titleAr: `مزامنة شركة التوصيل (كل 5 دقائق) ➔ ${order.status}`,
    description: `Mise à jour dédupliquée depuis ${order.carrier}${
      order.motif ? ` — Motif: ${order.motif}` : ""
    }.`,
    actor: `Moteur Sync 5-Min (${order.carrier})`,
    timestampIso: extended.lastSyncedAtIso ?? tSync.iso,
    displayTime: formatIsoUniform(extended.lastSyncedAtIso ?? tSync.iso),
    tone: isDelivered ? "emerald" : isReturned ? "red" : "amber",
    meta: { Statut: order.status, "Sync Auto": "5 min" },
  });

  // 6. Auto Livré Customer Message (Deduplicated)
  if (extended.livreLock || isDelivered) {
    const lock = extended.livreLock;
    const tMsg = t(-12);
    events.push({
      id: `${order.id}-ev-auto-livre`,
      orderId: order.id,
      category: "NOTIFICATIONS",
      title: lock?.triggerSource === "MANUAL_RESEND"
        ? `Message Livré (Renvoi Manuel #${lock.resendCount})`
        : "Message Automatique Client (Livré — Dédupliqué)",
      titleAr: lock?.triggerSource === "MANUAL_RESEND"
        ? `إعادة إرسال يدوية لإشعار التسليم (#${lock.resendCount})`
        : "رسالة تلقائية فورية للعميل عند التسليم (مع قفل منع التكرار)",
      description:
        lock?.messagePreview ??
        renderAutoLivreMessage(DEFAULT_LIVRE_TEMPLATE_AR, {
          customerName: order.customerName,
          orderId: order.id,
          brand,
          carrierName: order.carrier,
          totalMad: order.price,
        }),
      actor: lock?.triggerSource === "MANUAL_RESEND" ? followUpAgent : "Auto-Notifier WhatsApp (Lock Actif)",
      timestampIso: lock?.sentAtIso ?? tMsg.iso,
      displayTime: formatIsoUniform(lock?.sentAtIso ?? tMsg.iso),
      tone: "emerald",
      meta: {
        Lock: "ANTI-DOUBLON ACTIF",
        Canal: lock?.channel ?? "WHATSAPP",
        Destinataire: order.phone,
      },
    });
  }

  // 7. Return Restock vs. Retours Bloqués
  if (isReturned) {
    const tRet = t(-8);
    events.push({
      id: `${order.id}-ev-return-blocked`,
      orderId: order.id,
      category: "INVENTORY_QR",
      title: "Alerte Stock: Retours Bloqués (Quarantaine WMS)",
      titleAr: "تنبيه المخزون: مرتجعات عالقة بانتظار المسح (Retours Bloqués)",
      description: `Colis retourné par ${order.carrier} — bloqué en quarantaine avant réintégration stock. Assigné à ${followUpAgent}.`,
      actor: followUpAgent,
      timestampIso: tRet.iso,
      displayTime: tRet.display,
      tone: "red",
      meta: { Statut: "Retours Bloqués", Suivi: followUpAgent },
    });
  }

  // 8. Accounting, COD Settlement (5141) & Commissions (Newest)
  const tAcc = t(-2);
  events.push({
    id: `${order.id}-ev-accounting`,
    orderId: order.id,
    category: "ACCOUNTING",
    title: isDelivered
      ? `Comptabilité COD 5141 & Commission (${pieceCommission} MAD)`
      : isReturned
      ? "Impact P&L Retour (Frais Transport Imputés)"
      : "Provision COD & Commission en Attente",
    titleAr: isDelivered
      ? `جاهز للتسوية المحاسبية COD (5141) وعمولة القطع (${pieceCommission} MAD)`
      : isReturned
      ? "تسجيل تكلفة المرتجع في أرباح وخسائر البراند"
      : "تحصيل COD وعمولة التأكيد قيد الانتظار",
    description: `COD: ${order.financials.codAmount.toLocaleString("en-US")} MAD • Frais ${order.carrier}: ${order.financials.shippingFee} MAD • Commission Pièces: ${pieceCommission} MAD • P&L Net ${brand}: ${order.financials.netProfit.toLocaleString("en-US")} MAD.`,
    actor: "Moteur Comptable CGNC 5141",
    timestampIso: tAcc.iso,
    displayTime: tAcc.display,
    tone: isDelivered ? "emerald" : isReturned ? "red" : "amber",
    meta: {
      "COD MAD": `${order.financials.codAmount.toLocaleString("en-US")} MAD`,
      Commission: `${pieceCommission} MAD`,
      "P&L Net": `${order.financials.netProfit.toLocaleString("en-US")} MAD`,
      "Compte 5141": extended.codSettlementStatus ?? (isDelivered ? "READY_FOR_5141" : "PENDING_DELIVERY"),
    },
  });

  return events.sort((a, b) => {
    const diff = new Date(a.timestampIso).getTime() - new Date(b.timestampIso).getTime();
    return sortOrder === "NEWEST_FIRST" ? -diff : diff;
  });
}
