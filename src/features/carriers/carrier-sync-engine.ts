import type { MoroccanOrderStatus, Order } from "@/types/orders";
import type {
  AddCarrierInput,
  CarrierDispatchBL,
  CarrierOrderRecord,
  CarrierProfile,
  DiscrepancyAlertItem,
  DualLivreurAlertEntry,
  LivreNotificationLockEntry,
  Order360TimelineEvent,
  SyncPollLogEntry,
} from "./types";

export const FIVE_MINUTES_MS = 5 * 60 * 1000;

export const DEFAULT_LIVRE_TEMPLATE_AR =
  "سلام {{customerName}} 🌿 شكراً بزاف على الثقة ديالك في {{brand}}! كنأكدو ليك بلي الطلبية {{orderId}} توصلاتك بنجاح عبر {{carrierName}} ({{totalMad}} MAD). بالصحة والراحة، وإلى احتاجيتي أي حاجة فريق ملاحفنا ديما معاك.";

export function formatExactTimestampUtc(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const min = String(d.getUTCMinutes()).padStart(2, "0");
  const ss = String(d.getUTCSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

export function renderCourierUrgentAlert(params: {
  orderId: string;
  brand: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  totalMad: number;
}): string {
  return `🚨🚨 طلبية مستعجلة (${params.orderId} • ${params.brand}) — المرجو التواصل الفوري مع الزبون وتسليم الطلبية في أقرب وقت ممكن! الزبون: ${params.customerName} (${params.customerPhone}) | العنوان: ${params.city} - ${params.address} | المبلغ COD: ${params.totalMad.toLocaleString("en-US")} MAD.`;
}

export function renderClientCourierPhoneAlert(params: {
  customerName: string;
  orderId: string;
  brand: string;
  livreurPhone: string;
  livreurName?: string;
}): string {
  const courierLabel = params.livreurName
    ? `${params.livreurName} (${params.livreurPhone})`
    : params.livreurPhone;
  return `سلام ${params.customerName} 🚚 طلبيتك ${params.orderId} من ${params.brand} راه في الطريق مع الموزع ${courierLabel}. المرجو الإجابة على الاتصال عند توصلك بالمكالمة لتسريع التسليم.`;
}

export const DEFAULT_CARRIERS: CarrierProfile[] = [
  {
    slug: "ozon-express",
    name: "Ozon Express",
    nameAr: "أوزون إكسبريس",
    code: "OZN",
    accentColor: "#052659",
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
      autoDualLivreurAlertEnabled: true,
      courierSlaThresholdHours: 4,
      autoLivreTemplateAr: DEFAULT_LIVRE_TEMPLATE_AR,
      connectionStatus: "CONNECTED",
      lastTestedAt: "2026-11-22 06:45:00",
      lastLatencyMs: 142,
    },
  },
  {
    slug: "cathedis",
    name: "Cathedis",
    nameAr: "كاتيديس للتوصيل",
    code: "CTH",
    accentColor: "#7DA0CA",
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
      autoDualLivreurAlertEnabled: true,
      courierSlaThresholdHours: 4,
      autoLivreTemplateAr: DEFAULT_LIVRE_TEMPLATE_AR,
      connectionStatus: "CONNECTED",
      lastTestedAt: "2026-11-22 06:42:00",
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
      autoDualLivreurAlertEnabled: true,
      courierSlaThresholdHours: 6,
      autoLivreTemplateAr: DEFAULT_LIVRE_TEMPLATE_AR,
      connectionStatus: "CONNECTED",
      lastTestedAt: "2026-11-22 06:40:00",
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
    preferredDeliverySlot: "22 Nov 2026 • 14:00–17:00",
    price: 960,
    date: "2026-11-22 09:15:00",
    status: "En Cours",
    carrier: "Ozon Express",
    carrierSlug: "ozon-express",
    trackingNumber: "OZN-2026-88412",
    brand: "MLAHFNA",
    orderType: "RETAIL",
    channel: "WhatsApp",
    salesAgent: "Salma AI Router",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-OZN-20261122-001",
    ticketPrintedAt: "2026-11-22 10:05:00",
    lastSyncedAtIso: "2026-11-22T06:45:00.000Z",
    lastSyncedStatus: "En Cours",
    hoursInTransit: 18,
    exceptionFlag: null,
    pieceCommissionMad: 30,
    carrierReportedCodMad: 960,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-MLH-2601-9F8A",
    fabricSpec: "Al-Mahjar 4.50m × 1.50m (2 pcs)",
    paymentStatus: "En cours de versement",
    livreurName: "Karim El Mansouri",
    livreurPhone: "0668112233",
    notifiedLivreurPhone: "0668112233",
    dualLivreurAlert: {
      orderId: "#MLH-2601",
      notifiedLivreurPhone: "0668112233",
      livreurName: "Karim El Mansouri",
      sentAtIso: "2026-11-22T06:20:00.000Z",
      displayTime: "2026-11-22 06:20:00",
      triggerSource: "AUTO_POLL_5MIN",
      courierMessageId: "WA-COURIER-MLH2601-01",
      courierMessagePreview: renderCourierUrgentAlert({
        orderId: "#MLH-2601",
        brand: "MLAHFNA",
        customerName: "Fatima Zahra El Fassi",
        customerPhone: "0661234567",
        city: "Casablanca",
        address: "Bd Zerktouni, Résidence Al Amal, Appt 14",
        totalMad: 960,
      }),
      clientMessageId: "WA-CLIENT-MLH2601-01",
      clientMessagePreview: renderClientCourierPhoneAlert({
        customerName: "Fatima Zahra El Fassi",
        orderId: "#MLH-2601",
        brand: "MLAHFNA",
        livreurPhone: "0668112233",
        livreurName: "Karim El Mansouri",
      }),
      slaThresholdHours: 4,
      slaEscalated: false,
    },
    eta: "Aujourd'hui 16:00",
    risk: {
      level: "TRUSTED",
      scorePercent: 96,
      badgeText: "Client Fiable (4 Livraisons)",
      previousOrdersCount: 4,
      successfulDeliveriesCount: 4,
      returnsCount: 0,
    },
    financials: {
      codAmount: 960,
      shippingFee: 45,
      cogs: 490,
      netProfit: 395,
      packagingFee: 15,
    },
    items: [
      {
        id: "it-1",
        name: "Mlahfa Al-Mahjar Royal (4.50m × 1.50m)",
        nameAr: "ملحفة المهجر الملكية",
        quantity: 2,
        unitPriceMad: 480,
        totalPriceMad: 960,
        sku: "MLH-MHJ-450",
      },
    ],
    timeline: [],
    notes: [
      {
        id: "n-1",
        author: "Widad Belaaissoui",
        role: "Coordinatrice Suivi COD",
        timestamp: "2026-11-22 06:15:00",
        text: "Client confirmé par WhatsApp — livraison souhaitée avant 17h.",
      },
    ],
  },
  {
    id: "#MUQ-2602",
    customerName: "Amina Benjelloun",
    phone: "0662345678",
    city: "Laâyoune",
    addressDetails: "Hay El Qods, Rue 12, N° 28",
    preferredDeliverySlot: "21 Nov 2026 • 16:00–19:00",
    price: 1450,
    date: "2026-11-21 14:20:00",
    status: "Livré",
    carrier: "Ozon Express",
    carrierSlug: "ozon-express",
    trackingNumber: "OZN-2026-88390",
    brand: "MUQAM",
    orderType: "WHOLESALE",
    channel: "Instagram",
    salesAgent: "Nadia Omnichannel",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-OZN-20261121-004",
    ticketPrintedAt: "2026-11-21 15:10:00",
    lastSyncedAtIso: "2026-11-22T06:45:00.000Z",
    lastSyncedStatus: "Livré",
    hoursInTransit: 22,
    exceptionFlag: null,
    pieceCommissionMad: 45,
    carrierReportedCodMad: 1400, // Intentional 50 MAD discrepancy for Discrepancy Radar!
    codSettlementStatus: "READY_FOR_5141",
    stockStatus: "DELIVERED_DEDUCTED",
    qrCodeRef: "QR-MUQ-2602-7C2E",
    fabricSpec: "Pack Muqam Prestige 4.50m × 1.50m (3 pcs)",
    paymentStatus: "Encaissé",
    livreurName: "Hassan Ould Sidi",
    livreurPhone: "0667445566",
    notifiedLivreurPhone: "0667445566",
    deliveredNotificationSentAt: "2026-11-22T06:30:00.000Z",
    risk: {
      level: "TRUSTED",
      scorePercent: 98,
      badgeText: "VIP Fidèle",
      previousOrdersCount: 6,
      successfulDeliveriesCount: 6,
      returnsCount: 0,
    },
    financials: {
      codAmount: 1450,
      shippingFee: 45,
      cogs: 710,
      netProfit: 650,
      packagingFee: 20,
    },
    items: [
      {
        id: "it-2",
        name: "Coffret MUQAM Signature (4.50m × 1.50m)",
        nameAr: "باك مقام الفاخر",
        quantity: 3,
        unitPriceMad: 483,
        totalPriceMad: 1450,
        sku: "MUQ-SIG-450",
      },
    ],
    timeline: [],
    notes: [
      {
        id: "n-2",
        author: "Widad Belaaissoui",
        role: "Coordinatrice Suivi COD",
        timestamp: "2026-11-22 06:32:00",
        text: "Livraison confirmée — écart COD de 50 MAD détecté vs déclaration Ozon Express.",
      },
    ],
    livreLock: {
      orderId: "#MUQ-2602",
      sentAtIso: "2026-11-22T06:30:00.000Z",
      displayTime: "2026-11-22 06:30:00",
      messageId: "WA-AUTO-MUQ2602-01",
      channel: "WHATSAPP",
      recipientPhone: "0662345678",
      messagePreview:
        "سلام Amina Benjelloun 🌿 شكراً بزاف على الثقة ديالك في MUQAM! كنأكدو ليك بلي الطلبية #MUQ-2602 توصلاتك بنجاح عبر Ozon Express (1,450 MAD).",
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
    preferredDeliverySlot: "22 Nov 2026 • 14:00–16:00",
    price: 620,
    date: "2026-11-20 11:05:00",
    status: "Reporté",
    carrier: "Ozon Express",
    carrierSlug: "ozon-express",
    trackingNumber: "OZN-2026-88311",
    brand: "DÔU",
    orderType: "RETAIL",
    channel: "TikTok",
    salesAgent: "Yassine Social",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-OZN-20261120-009",
    ticketPrintedAt: "2026-11-20 11:45:00",
    lastSyncedAtIso: "2026-11-22T06:45:00.000Z",
    lastSyncedStatus: "Reporté",
    hoursInTransit: 54,
    exceptionFlag: "COURIER_SLA_BREACH",
    pieceCommissionMad: 15,
    carrierReportedCodMad: 620,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-DOU-2603-3A1B",
    fabricSpec: "DÔU Silk Edition 4.50m × 1.50m",
    paymentStatus: "Impayé",
    livreurName: "Said Benmoussa",
    livreurPhone: "0665223344",
    notifiedLivreurPhone: "0665223344",
    dualLivreurAlert: {
      orderId: "#DOU-2603",
      notifiedLivreurPhone: "0665223344",
      livreurName: "Said Benmoussa",
      sentAtIso: "2026-11-22T01:00:00.000Z",
      displayTime: "2026-11-22 01:00:00",
      triggerSource: "AUTO_POLL_5MIN",
      courierMessageId: "WA-COURIER-DOU2603-01",
      courierMessagePreview: renderCourierUrgentAlert({
        orderId: "#DOU-2603",
        brand: "DÔU",
        customerName: "Khadija El Idrissi",
        customerPhone: "0663456789",
        city: "Marrakech",
        address: "Guéliz, Avenue Mohammed V, Imm 8",
        totalMad: 620,
      }),
      clientMessageId: "WA-CLIENT-DOU2603-01",
      clientMessagePreview: renderClientCourierPhoneAlert({
        customerName: "Khadija El Idrissi",
        orderId: "#DOU-2603",
        brand: "DÔU",
        livreurPhone: "0665223344",
        livreurName: "Said Benmoussa",
      }),
      slaThresholdHours: 4,
      slaEscalated: true,
      slaEscalatedAtIso: "2026-11-22T05:30:00.000Z",
    },
    motif: "Dépassement SLA (>4h après alerte 🚨🚨) — escaladé vers Widad Belaaissoui",
    risk: {
      level: "MODERATE",
      scorePercent: 74,
      badgeText: "Suivi Requis",
      previousOrdersCount: 2,
      successfulDeliveriesCount: 1,
      returnsCount: 0,
    },
    financials: {
      codAmount: 620,
      shippingFee: 45,
      cogs: 310,
      netProfit: 250,
      packagingFee: 15,
    },
    items: [
      {
        id: "it-3",
        name: "DÔU Voile Soie (4.50m × 1.50m)",
        nameAr: "ملحفة ضوء حرير",
        quantity: 1,
        unitPriceMad: 620,
        totalPriceMad: 620,
        sku: "DOU-SLK-450",
      },
    ],
    timeline: [],
    notes: [
      {
        id: "n-3",
        author: "Widad Belaaissoui",
        role: "Coordinatrice Suivi COD",
        timestamp: "2026-11-22 05:35:00",
        text: "Escalade SLA livreur reçue — rappel client et replanification 14h.",
      },
    ],
  },
  {
    id: "#SAB-2604",
    customerName: "Souad Bennani",
    phone: "0664567890",
    city: "Rabat",
    addressDetails: "Agdal, Rue Oued Ziz, N° 42",
    preferredDeliverySlot: "23 Nov 2026 • 10:00–13:00",
    price: 890,
    date: "2026-11-22 08:30:00",
    status: "Ramassé",
    carrier: "Cathedis",
    carrierSlug: "cathedis",
    trackingNumber: "CTH-2026-55210",
    brand: "SABR",
    orderType: "RETAIL",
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
    carrierReportedCodMad: 890,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-SAB-2604-8D4F",
    fabricSpec: "SABR Heritage 4.50m × 1.50m (2 pcs)",
    paymentStatus: "En cours de versement",
    livreurName: "Youssef Tazi",
    livreurPhone: undefined,
    eta: "Demain 11:00",
    risk: {
      level: "TRUSTED",
      scorePercent: 92,
      badgeText: "Client Vérifié",
      previousOrdersCount: 3,
      successfulDeliveriesCount: 3,
      returnsCount: 0,
    },
    financials: {
      codAmount: 890,
      shippingFee: 40,
      cogs: 440,
      netProfit: 395,
      packagingFee: 15,
    },
    items: [
      {
        id: "it-4",
        name: "SABR Mlahfa Coton Premium (4.50m × 1.50m)",
        nameAr: "ملحفة صبر قطن ممتاز",
        quantity: 2,
        unitPriceMad: 445,
        totalPriceMad: 890,
        sku: "SAB-COT-450",
      },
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
    preferredDeliverySlot: "19 Nov 2026 • 15:00–18:00",
    price: 1180,
    date: "2026-11-19 16:45:00",
    status: "Retourné",
    carrier: "Cathedis",
    carrierSlug: "cathedis",
    trackingNumber: "CTH-2026-55102",
    brand: "LE REEM",
    orderType: "RETAIL",
    channel: "Messenger",
    salesAgent: "Hajar Support",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-CTH-20261119-002",
    ticketPrintedAt: "2026-11-19 17:05:00",
    lastSyncedAtIso: "2026-11-22T06:42:00.000Z",
    lastSyncedStatus: "Retourné",
    hoursInTransit: 72,
    exceptionFlag: "RETURNED_BLOCKED",
    pieceCommissionMad: 0,
    carrierReportedCodMad: 0,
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
    financials: {
      codAmount: 1180,
      shippingFee: 40,
      cogs: 590,
      netProfit: -40,
      packagingFee: 15,
    },
    items: [
      {
        id: "it-5",
        name: "LE REEM Collection Prestige (4.50m × 1.50m)",
        nameAr: "لو ريم كوليكشن",
        quantity: 2,
        unitPriceMad: 590,
        totalPriceMad: 1180,
        sku: "LRM-PRS-450",
      },
    ],
    timeline: [],
    notes: [
      {
        id: "n-5",
        author: "Widad Belaaissoui",
        role: "Coordinatrice Suivi COD",
        timestamp: "2026-11-21 19:20:00",
        text: "Classé en Retours Bloqués — attente scan QR retour au dépôt Casa.",
      },
    ],
  },
  {
    id: "#ARZ-2606",
    customerName: "Nawal Berrada",
    phone: "0666789012",
    city: "Agadir",
    addressDetails: "Sonaba, Av. du 20 Août, Villa 11",
    preferredDeliverySlot: "22 Nov 2026 • 16:00–19:00",
    price: 1720,
    date: "2026-11-22 07:50:00",
    status: "En Cours",
    carrier: "Aramex",
    carrierSlug: "aramex",
    trackingNumber: "ARX-MA-904812",
    brand: "ARZI",
    orderType: "WHOLESALE",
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
    carrierReportedCodMad: 1720,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-ARZ-2606-5B0D",
    fabricSpec: "ARZI Atlas Woven 4.50m × 1.50m (3 pcs)",
    paymentStatus: "En cours de versement",
    livreurName: "Rachid Amzil",
    livreurPhone: undefined,
    eta: "Aujourd'hui 18:00",
    risk: {
      level: "TRUSTED",
      scorePercent: 95,
      badgeText: "Client VIP Sud",
      previousOrdersCount: 5,
      successfulDeliveriesCount: 5,
      returnsCount: 0,
    },
    financials: {
      codAmount: 1720,
      shippingFee: 55,
      cogs: 840,
      netProfit: 805,
      packagingFee: 20,
    },
    items: [
      {
        id: "it-6",
        name: "ARZI Coffret Atlas (4.50m × 1.50m)",
        nameAr: "باك أرزي أطلس",
        quantity: 3,
        unitPriceMad: 573,
        totalPriceMad: 1720,
        sku: "ARZ-ATL-450",
      },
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
    preferredDeliverySlot: "23 Nov 2026 • 09:30–12:00",
    price: 780,
    date: "2026-11-22 08:10:00",
    status: "En Cours",
    carrier: "Aramex",
    carrierSlug: "aramex",
    trackingNumber: "ARX-MA-904845",
    brand: "CERVID",
    orderType: "RETAIL",
    channel: "X",
    salesAgent: "Omar Direct",
    followUpAgent: "Widad Belaaissoui",
    dispatchedToCarrier: true,
    blRef: "BL-ARX-20261122-001",
    ticketPrintedAt: "2026-11-22 08:55:00",
    lastSyncedAtIso: "2026-11-22T06:40:00.000Z",
    lastSyncedStatus: "En Cours",
    hoursInTransit: 9,
    exceptionFlag: null,
    pieceCommissionMad: 15,
    carrierReportedCodMad: 780,
    codSettlementStatus: "PENDING_DELIVERY",
    stockStatus: "PACKED_QR_SCANNED",
    qrCodeRef: "QR-CRV-2607-2F7A",
    fabricSpec: "CERVID Edition Capsule 4.50m × 1.50m",
    paymentStatus: "En cours de versement",
    livreurName: "Anas El Fassi",
    livreurPhone: "0663554433",
    notifiedLivreurPhone: "0663554433",
    eta: "Demain 10:30",
    risk: {
      level: "TRUSTED",
      scorePercent: 90,
      badgeText: "Client Confirmé",
      previousOrdersCount: 2,
      successfulDeliveriesCount: 2,
      returnsCount: 0,
    },
    financials: {
      codAmount: 780,
      shippingFee: 55,
      cogs: 370,
      netProfit: 340,
      packagingFee: 15,
    },
    items: [
      {
        id: "it-7",
        name: "CERVID Mlahfa Capsule (4.50m × 1.50m)",
        nameAr: "ملحفة سيرفيد كابسول",
        quantity: 1,
        unitPriceMad: 780,
        totalPriceMad: 780,
        sku: "CRV-CAP-450",
      },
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
    displayDate: "2026-11-22 05:10:00",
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
    displayDate: "2026-11-21 15:00:00",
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
    displayDate: "2026-11-22 05:45:00",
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
    displayTime: "2026-11-22 06:45:00",
    source: "POLL_5MIN",
    checkedCount: 3,
    changedCount: 1,
    autoLivreMessagesSent: 1,
    dualLivreurAlertsSent: 1,
    dedupBlockedCount: 0,
    summaryAr:
      "مزامنة 5 دقائق: تحديث #MUQ-2602 إلى Livré + رسالة دارجة تلقائية (قفل مفعّل) + إرسال تنبيه 🚨🚨 الموزع والزبون للطلبية #MLH-2601.",
  },
  {
    id: "sync-init-2",
    carrierSlug: "cathedis",
    carrierName: "Cathedis",
    timestampIso: "2026-11-22T06:42:00.000Z",
    displayTime: "2026-11-22 06:42:00",
    source: "POLL_5MIN",
    checkedCount: 2,
    changedCount: 0,
    autoLivreMessagesSent: 0,
    dualLivreurAlertsSent: 0,
    dedupBlockedCount: 0,
    summaryAr:
      "مزامنة 5 دقائق: لا توجد تغييرات جديدة في الحالة — 0 إشعارات مكررة.",
  },
];

export function slugifyCarrierName(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `carrier-${Date.now()}`
  );
}

export function createCarrierProfileFromInput(
  input: AddCarrierInput
): CarrierProfile {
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
      autoDualLivreurAlertEnabled: true,
      courierSlaThresholdHours: 4,
      autoLivreTemplateAr: DEFAULT_LIVRE_TEMPLATE_AR,
      connectionStatus: "CONNECTED",
      lastTestedAt: formatExactTimestampUtc(new Date().toISOString()),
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

export interface DualAlertResult {
  updatedOrder: CarrierOrderRecord;
  dualAlertSent: boolean;
  dedupBlocked: boolean;
  alertEntry?: DualLivreurAlertEntry;
}

/**
 * Dual Courier (🚨🚨 Urgent) + Customer (livreur_phone) alert engine.
 * Strictly deduplicated per (orderId + notifiedLivreurPhone).
 */
export function applyLivreurPhoneUpdate(
  order: CarrierOrderRecord,
  incomingLivreurPhone: string,
  incomingLivreurName: string | undefined,
  source: "AUTO_POLL_5MIN" | "AUTO_WEBHOOK",
  slaThresholdHours: number = 4,
  now: Date = new Date()
): DualAlertResult {
  const cleanPhone = incomingLivreurPhone.trim();
  if (!cleanPhone) {
    return { updatedOrder: order, dualAlertSent: false, dedupBlocked: false };
  }

  if (order.notifiedLivreurPhone === cleanPhone) {
    return {
      updatedOrder: {
        ...order,
        livreurPhone: cleanPhone,
        livreurName: incomingLivreurName ?? order.livreurName,
        lastSyncedAtIso: now.toISOString(),
      },
      dualAlertSent: false,
      dedupBlocked: true,
      alertEntry: order.dualLivreurAlert,
    };
  }

  const nowIso = now.toISOString();
  const displayTime = formatExactTimestampUtc(nowIso);
  const idClean = order.id.replace(/[^A-Z0-9]/gi, "");
  const suffix = now.getTime().toString().slice(-4);

  const alertEntry: DualLivreurAlertEntry = {
    orderId: order.id,
    notifiedLivreurPhone: cleanPhone,
    livreurName: incomingLivreurName ?? order.livreurName,
    sentAtIso: nowIso,
    displayTime,
    triggerSource: source,
    courierMessageId: `WA-COURIER-${idClean}-${suffix}`,
    courierMessagePreview: renderCourierUrgentAlert({
      orderId: order.id,
      brand: order.brand,
      customerName: order.customerName,
      customerPhone: order.phone,
      city: order.city,
      address: order.addressDetails ?? order.city,
      totalMad: order.price,
    }),
    clientMessageId: `WA-CLIENT-${idClean}-${suffix}`,
    clientMessagePreview: renderClientCourierPhoneAlert({
      customerName: order.customerName,
      orderId: order.id,
      brand: order.brand,
      livreurPhone: cleanPhone,
      livreurName: incomingLivreurName ?? order.livreurName,
    }),
    slaThresholdHours,
    slaEscalated: false,
  };

  return {
    updatedOrder: {
      ...order,
      livreurPhone: cleanPhone,
      livreurName: incomingLivreurName ?? order.livreurName,
      notifiedLivreurPhone: cleanPhone,
      dualLivreurAlert: alertEntry,
      lastSyncedAtIso: nowIso,
    },
    dualAlertSent: true,
    dedupBlocked: false,
    alertEntry,
  };
}

/**
 * Evaluates Courier SLA escalation: if a 🚨🚨 courier alert was sent past `slaThresholdHours`
 * with no delivery completion, escalates to Widad Belaaissoui's follow-up queue.
 */
export function evaluateCourierSlaEscalation(
  order: CarrierOrderRecord,
  now: Date = new Date()
): CarrierOrderRecord {
  if (
    !order.dualLivreurAlert ||
    order.dualLivreurAlert.slaEscalated ||
    order.status === "Livré" ||
    order.status === "Payé" ||
    order.status === "Retourné"
  ) {
    return order;
  }

  const elapsedHours =
    (now.getTime() - new Date(order.dualLivreurAlert.sentAtIso).getTime()) /
    (1000 * 60 * 60);

  if (elapsedHours >= order.dualLivreurAlert.slaThresholdHours) {
    return {
      ...order,
      exceptionFlag: "COURIER_SLA_BREACH",
      motif: `تجاوز مهلة الموزع (>${order.dualLivreurAlert.slaThresholdHours}h بعد تنبيه 🚨🚨) — تصعيد لـ Widad Belaaissoui`,
      dualLivreurAlert: {
        ...order.dualLivreurAlert,
        slaEscalated: true,
        slaEscalatedAtIso: now.toISOString(),
      },
    };
  }

  return order;
}

export interface TransitionResult {
  updatedOrder: CarrierOrderRecord;
  statusChanged: boolean;
  autoLivreMessageSent: boolean;
  dedupBlocked: boolean;
  lockEntry?: LivreNotificationLockEntry;
}

export function applyCarrierStatusTransition(
  order: CarrierOrderRecord,
  nextStatus: MoroccanOrderStatus,
  source: "AUTO_POLL_5MIN" | "AUTO_WEBHOOK",
  templateAr: string = DEFAULT_LIVRE_TEMPLATE_AR,
  now: Date = new Date()
): TransitionResult {
  const nowIso = now.toISOString();
  const displayTime = formatExactTimestampUtc(nowIso);

  if (order.lastSyncedStatus === nextStatus && order.status === nextStatus) {
    return {
      updatedOrder: { ...order, lastSyncedAtIso: nowIso },
      statusChanged: false,
      autoLivreMessageSent: false,
      dedupBlocked:
        nextStatus === "Livré" &&
        Boolean(order.deliveredNotificationSentAt || order.livreLock),
      lockEntry: order.livreLock,
    };
  }

  let autoLivreMessageSent = false;
  let dedupBlocked = false;
  let livreLock = order.livreLock;
  let deliveredNotificationSentAt = order.deliveredNotificationSentAt;
  let codSettlementStatus = order.codSettlementStatus;
  let stockStatus = order.stockStatus;
  let exceptionFlag = order.exceptionFlag;
  let paymentStatus = order.paymentStatus;

  if (nextStatus === "Livré") {
    codSettlementStatus = "READY_FOR_5141";
    stockStatus = "DELIVERED_DEDUCTED";
    exceptionFlag = null;
    paymentStatus = "Encaissé";

    if (order.deliveredNotificationSentAt || order.livreLock) {
      dedupBlocked = true;
    } else {
      autoLivreMessageSent = true;
      deliveredNotificationSentAt = nowIso;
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
      deliveredNotificationSentAt,
      livreLock,
    },
    statusChanged: true,
    autoLivreMessageSent,
    dedupBlocked,
    lockEntry: livreLock,
  };
}

export function applyManualLivreResend(
  order: CarrierOrderRecord,
  templateAr: string = DEFAULT_LIVRE_TEMPLATE_AR,
  now: Date = new Date()
): CarrierOrderRecord {
  const nowIso = now.toISOString();
  const displayTime = formatExactTimestampUtc(nowIso);
  const prevCount = order.livreLock?.resendCount ?? 0;

  return {
    ...order,
    deliveredNotificationSentAt: order.deliveredNotificationSentAt ?? nowIso,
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
 * Discrepancy Radar: detects COD mismatches, un-settled Livré orders,
 * un-restocked Retourné items (Retours Bloqués), and Courier SLA breaches.
 */
export function computeDiscrepancyRadar(
  orders: CarrierOrderRecord[]
): DiscrepancyAlertItem[] {
  const alerts: DiscrepancyAlertItem[] = [];

  for (const ord of orders) {
    if (
      typeof ord.carrierReportedCodMad === "number" &&
      ord.status !== "Retourné" &&
      ord.status !== "Refusé" &&
      ord.carrierReportedCodMad !== ord.price
    ) {
      const variance = ord.price - ord.carrierReportedCodMad;
      alerts.push({
        id: `disc-cod-${ord.id}`,
        orderId: ord.id,
        carrierSlug: ord.carrierSlug,
        brand: ord.brand,
        type: "COD_MISMATCH",
        severity: "CRITICAL",
        titleAr: `فرق في مبلغ COD (${ord.id})`,
        details: `المتوقع: ${ord.price} MAD • المصرح به لدى ${ord.carrier}: ${ord.carrierReportedCodMad} MAD (فارق ${variance > 0 ? `+${variance}` : variance} MAD).`,
        varianceMad: variance,
        assignedTo: "المحاسبة 5141 • Widad Belaaissoui",
      });
    }

    if (
      (ord.status === "Livré" || ord.status === "Payé") &&
      ord.codSettlementStatus === "READY_FOR_5141"
    ) {
      alerts.push({
        id: `disc-settle-${ord.id}`,
        orderId: ord.id,
        carrierSlug: ord.carrierSlug,
        brand: ord.brand,
        type: "UNSETTLED_LIVRE",
        severity: "WARNING",
        titleAr: `طلبية Livré غير مسوّاة بعد في 5141 (${ord.id})`,
        details: `تم التسليم (${ord.price.toLocaleString("en-US")} MAD • عمولة ${ord.pieceCommissionMad} MAD) وبانتظار مطابقة التحويل البنكي.`,
        varianceMad: ord.price,
        assignedTo: "المحاسبة CGNC 5141",
      });
    }

    if (
      (ord.status === "Retourné" || ord.status === "Refusé") &&
      ord.stockStatus === "RETOURS_BLOQUES"
    ) {
      alerts.push({
        id: `disc-ret-${ord.id}`,
        orderId: ord.id,
        carrierSlug: ord.carrierSlug,
        brand: ord.brand,
        type: "UNRESTOCKED_RETURN",
        severity: "CRITICAL",
        titleAr: `مرتجع غير مُعاد للمخزون — Retours Bloqués (${ord.id})`,
        details: `${ord.brand} (${ord.fabricSpec ?? "SKU"}) ما زال في الحجر ولم يتم مسح QR لإعادته إلى Stock Réintégré.`,
        assignedTo: "WMS + Widad Belaaissoui",
      });
    }

    if (ord.exceptionFlag === "COURIER_SLA_BREACH" || ord.dualLivreurAlert?.slaEscalated) {
      alerts.push({
        id: `disc-sla-${ord.id}`,
        orderId: ord.id,
        carrierSlug: ord.carrierSlug,
        brand: ord.brand,
        type: "COURIER_SLA_BREACH",
        severity: "CRITICAL",
        titleAr: `تصعيد SLA الموزع بعد تنبيه 🚨🚨 (${ord.id})`,
        details: `الموزع ${ord.livreurName ?? ""} (${ord.livreurPhone ?? "—"}) تجاوز مهلة ${ord.dualLivreurAlert?.slaThresholdHours ?? 4} ساعات دون تحديث تسليم.`,
        assignedTo: "Widad Belaaissoui",
      });
    }
  }

  return alerts;
}

/**
 * Universal 360° Order Lifecycle Timeline uniting all domains.
 * Defaults to reverse-chronological (NEWEST_FIRST / من الأخير إلى الأول) with exact YYYY-MM-DD HH:mm:ss timestamps.
 */
export function buildOrder360Timeline(
  order: Order | CarrierOrderRecord,
  sortOrder: "NEWEST_FIRST" | "OLDEST_FIRST" = "NEWEST_FIRST"
): Order360TimelineEvent[] {
  const extended = order as Partial<CarrierOrderRecord>;
  const brand = extended.brand ?? "MLAHFNA";
  const orderType = extended.orderType ?? "RETAIL";
  const channel = extended.channel ?? "WhatsApp";
  const salesAgent = extended.salesAgent ?? "Salma AI Router";
  const followUpAgent = extended.followUpAgent ?? "Widad Belaaissoui";
  const pieceCount =
    order.items?.reduce((acc, it) => acc + it.quantity, 0) ?? 1;
  const pieceCommission =
    extended.pieceCommissionMad ??
    (order.status === "Retourné" ? 0 : pieceCount * 15);
  const qrRef =
    extended.qrCodeRef ?? order.qrToken ?? `QR-${order.id.replace("#", "")}`;
  const fabricSpec = extended.fabricSpec ?? "4.50m × 1.50m Standard Holding";

  const baseTime = new Date("2026-11-22T06:50:00.000Z").getTime();
  const t = (offsetMinutes: number) => {
    const iso = new Date(baseTime + offsetMinutes * 60_000).toISOString();
    return { iso, display: formatExactTimestampUtc(iso) };
  };

  const events: Order360TimelineEvent[] = [];

  // 1. Sales & Omnichannel Origin (6-field lead capture)
  const tOrigin = t(-180);
  events.push({
    id: `${order.id}-ev-origin`,
    orderId: order.id,
    category: "SALES_ORIGIN",
    source: "agent",
    title: `Capture Lead 6 Champs (${channel})`,
    titleAr: `التقاط وتأكيد الطلبية (6 حقول) عبر ${channel}`,
    description: `الزبون: ${order.customerName} (${order.phone}) • المدينة: ${order.city} • العنوان: ${order.addressDetails ?? order.city} • الموعد: ${extended.preferredDeliverySlot ?? "عاجل"} • النوع: ${orderType}.`,
    actor: salesAgent,
    timestampIso: tOrigin.iso,
    displayTime: tOrigin.display,
    tone: "neutral",
    meta: { Canal: channel, Marque: brand, Type: orderType },
  });

  // 2. Inventory, SKU & QR Packing
  const tStock = t(-130);
  events.push({
    id: `${order.id}-ev-stock`,
    orderId: order.id,
    category: "INVENTORY_BL_LABEL",
    source: "qr_scan",
    title: `Réservation Stock & Scan QR (${qrRef})`,
    titleAr: `حجز المخزون ومسح QR التجهيز (${qrRef})`,
    description: `تأكيد المخزون والتجهيز — ${fabricSpec} (${pieceCount} pcs) • حالة المخزون: ${extended.stockStatus ?? "PACKED_QR_SCANNED"}.`,
    actor: "WMS QR Scanner",
    timestampIso: tStock.iso,
    displayTime: tStock.display,
    tone: "emerald",
    meta: { QR: qrRef, Pièces: `${pieceCount} pcs`, Stock: extended.stockStatus ?? "PACKED_QR_SCANNED" },
  });

  // 3. Carrier Dispatch, BL & Shipping Label (Ticket)
  const tDispatch = t(-95);
  events.push({
    id: `${order.id}-ev-dispatch`,
    orderId: order.id,
    category: "INVENTORY_BL_LABEL",
    source: "system",
    title: `Expédition ${order.carrier} • BL & Étiquette`,
    titleAr: `إرسال عبر ${order.carrier} — وثيقة BL وتيكيت الشحن`,
    description: `رقم التتبع: ${order.trackingNumber ?? "—"} • ${
      extended.blRef ? `BL: ${extended.blRef}` : "في انتظار إنشاء BL"
    }${extended.ticketPrintedAt ? ` • تيكيت مطبوع (${extended.ticketPrintedAt})` : ""}.`,
    actor: `${order.carrier} Dispatch`,
    timestampIso: tDispatch.iso,
    displayTime: tDispatch.display,
    tone: "neutral",
    meta: { Transporteur: order.carrier, BL: extended.blRef ?? "En attente" },
  });

  // 4. Dual Courier (🚨🚨) + Customer Phone Alert
  if (extended.dualLivreurAlert) {
    const dual = extended.dualLivreurAlert;
    events.push({
      id: `${order.id}-ev-dual-courier`,
      orderId: order.id,
      category: "MESSAGES_ALERTS",
      source: dual.triggerSource === "AUTO_WEBHOOK" ? "webhook" : "5m_poll",
      title: `Alerte Dual 🚨🚨 Livreur (${dual.notifiedLivreurPhone}) & Client`,
      titleAr: `تنبيه مزدوج 🚨🚨 للموزع (${dual.notifiedLivreurPhone}) وإشعار الزبون`,
      description: `رسالة 1 للموزع: ${dual.courierMessagePreview} | رسالة 2 للزبون: ${dual.clientMessagePreview}`,
      actor: "Moteur Dual-Alert (Lock Actif)",
      timestampIso: dual.sentAtIso,
      displayTime: formatExactTimestampUtc(dual.sentAtIso),
      tone: dual.slaEscalated ? "red" : "amber",
      meta: {
        Livreur: dual.notifiedLivreurPhone,
        Lock: "notified_livreur_phone",
        SLA: dual.slaEscalated ? "ESCALADÉ WIDAD" : `${dual.slaThresholdHours}h OK`,
      },
    });
  }

  // 5. Follow-Up Notes (Widad Belaaissoui)
  (order.notes ?? []).forEach((note, idx) => {
    const tNote = t(-55 + idx * 10);
    events.push({
      id: `${order.id}-ev-note-${note.id}`,
      orderId: order.id,
      category: "MESSAGES_ALERTS",
      source: "agent",
      title: `Suivi Client • ${note.author}`,
      titleAr: `متابعة العميل • ${note.author}`,
      description: note.text,
      actor: `${note.author} (${note.role})`,
      timestampIso: tNote.iso,
      displayTime: tNote.display,
      tone: "amber",
      meta: { Suivi: followUpAgent },
    });
  });

  // 6. 5-Minute Carrier Sync Transition
  const tSyncIso = extended.lastSyncedAtIso ?? t(-20).iso;
  const isDelivered = order.status === "Livré" || order.status === "Payé";
  const isReturned = order.status === "Retourné" || order.status === "Refusé";
  events.push({
    id: `${order.id}-ev-sync`,
    orderId: order.id,
    category: "CARRIER_SYNC",
    source: "5m_poll",
    title: `Sync 5-Min ${order.carrier} ➔ ${order.status}`,
    titleAr: `مزامنة 5 دقائق (${order.carrier}) ➔ ${order.status}`,
    description: `تحديث تلقائي مُتحقق من عدم التكرار${order.motif ? ` — السبب: ${order.motif}` : ""}.`,
    actor: `5m_poll (${order.carrier})`,
    timestampIso: tSyncIso,
    displayTime: formatExactTimestampUtc(tSyncIso),
    tone: isDelivered ? "emerald" : isReturned ? "red" : "amber",
    meta: { Statut: order.status, Cycle: "5 min" },
  });

  // 7. Instant Automatic Darija Livré Customer Message
  if (extended.livreLock || extended.deliveredNotificationSentAt || isDelivered) {
    const lock = extended.livreLock;
    const msgIso = lock?.sentAtIso ?? extended.deliveredNotificationSentAt ?? t(-12).iso;
    events.push({
      id: `${order.id}-ev-auto-livre`,
      orderId: order.id,
      category: "MESSAGES_ALERTS",
      source:
        lock?.triggerSource === "MANUAL_RESEND"
          ? "agent"
          : lock?.triggerSource === "AUTO_WEBHOOK"
          ? "webhook"
          : "5m_poll",
      title:
        lock?.triggerSource === "MANUAL_RESEND"
          ? `Renvoi Manuel Message Livré (#${lock.resendCount})`
          : "Message Automatique Darija (Livré — Idempotent)",
      titleAr:
        lock?.triggerSource === "MANUAL_RESEND"
          ? `إعادة إرسال يدوية لرسالة التسليم (#${lock.resendCount})`
          : "رسالة تلقائية فورية للعميل بالدارجة عند Livré (قفل منع التكرار)",
      description:
        lock?.messagePreview ??
        renderAutoLivreMessage(DEFAULT_LIVRE_TEMPLATE_AR, {
          customerName: order.customerName,
          orderId: order.id,
          brand,
          carrierName: order.carrier,
          totalMad: order.price,
        }),
      actor:
        lock?.triggerSource === "MANUAL_RESEND"
          ? followUpAgent
          : "Auto-Notifier Livré",
      timestampIso: msgIso,
      displayTime: formatExactTimestampUtc(msgIso),
      tone: "emerald",
      meta: {
        Idempotency: "delivered_notification_sent_at",
        Destinataire: order.phone,
      },
    });
  }

  // 8. Return Restock vs. Retours Bloqués
  if (isReturned) {
    const tRet = t(-8);
    events.push({
      id: `${order.id}-ev-return-blocked`,
      orderId: order.id,
      category: "INVENTORY_BL_LABEL",
      source: "system",
      title:
        extended.stockStatus === "RESTOCKED"
          ? "Stock Réintégré (Retour Scanné)"
          : "Retours Bloqués (Non Réintégré)",
      titleAr:
        extended.stockStatus === "RESTOCKED"
          ? "تمت إعادة المرتجع إلى المخزون (Stock Réintégré)"
          : "تنبيه: مرتجع عالق بانتظار المسح (Retours Bloqués)",
      description: `الطلبية المرتجعة عبر ${order.carrier} — المتابعة مع ${followUpAgent}.`,
      actor: followUpAgent,
      timestampIso: tRet.iso,
      displayTime: tRet.display,
      tone: extended.stockStatus === "RESTOCKED" ? "emerald" : "red",
      meta: { Stock: extended.stockStatus ?? "RETOURS_BLOQUES" },
    });
  }

  // 9. Accounting, Commissions & Discrepancy Check (Newest)
  const tAcc = t(-1);
  const hasCodMismatch =
    typeof extended.carrierReportedCodMad === "number" &&
    !isReturned &&
    extended.carrierReportedCodMad !== order.price;
  events.push({
    id: `${order.id}-ev-accounting`,
    orderId: order.id,
    category: "ACCOUNTING_COMMISSIONS",
    source: "system",
    title: hasCodMismatch
      ? "Alerte Écart COD Détecté (Discrepancy Radar)"
      : isDelivered
      ? `Comptabilité COD 5141 & Commission (${pieceCommission} MAD)`
      : "Provision COD & Commission Pièce",
    titleAr: hasCodMismatch
      ? `تنبيه رادار الفروقات: فرق في مبلغ COD (${order.price} vs ${extended.carrierReportedCodMad} MAD)`
      : isDelivered
      ? `تسوية COD 5141 وعمولة القطع (${pieceCommission} MAD) — P&L ${brand}`
      : `تتبع COD وعمولة القطع (${pieceCommission} MAD)`,
    description: `COD: ${order.financials.codAmount.toLocaleString("en-US")} MAD • شحن ${order.carrier}: ${order.financials.shippingFee} MAD • عمولة القطع: ${pieceCommission} MAD • صافي P&L (${brand} ${orderType}): ${order.financials.netProfit.toLocaleString("en-US")} MAD.`,
    actor: "Moteur Comptable CGNC 5141",
    timestampIso: tAcc.iso,
    displayTime: tAcc.display,
    tone: hasCodMismatch ? "red" : isDelivered ? "emerald" : isReturned ? "red" : "amber",
    meta: {
      COD: `${order.financials.codAmount.toLocaleString("en-US")} MAD`,
      Commission: `${pieceCommission} MAD`,
      "Compte 5141": extended.codSettlementStatus ?? "PENDING_DELIVERY",
    },
  });

  return events.sort((a, b) => {
    const diff =
      new Date(a.timestampIso).getTime() - new Date(b.timestampIso).getTime();
    return sortOrder === "NEWEST_FIRST" ? -diff : diff;
  });
}
