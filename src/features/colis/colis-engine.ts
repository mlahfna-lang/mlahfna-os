import { formatExactTimestampUtc } from "@/features/carriers/carrier-sync-engine";
import { evaluateOutboundDispatch } from "@/features/carriers/smart-sending-window";
import type {
  Colis360LifecycleEvent,
  ColisCatalogSku,
  ColisParcelRecord,
  CreateColisOrderInput,
  CustodyAgingBucket,
  CustomerTrustSummary,
} from "./types";

export const COLIS_CATALOG_SKUS: ColisCatalogSku[] = [
  {
    sku: "MLH-MHJ-450",
    name: "Mlahfa Al-Mahjar Royal",
    nameAr: "ملحفة المهجر الملكية",
    brand: "MLAHFNA",
    dimensions: "4.50m × 1.50m",
    unitPriceMad: 480,
    wholesalePriceMad: 360,
    availableStock: 148,
    thumbnailBg: "#151C08",
    thumbnailAccent: "#D8EB8A",
    containerId: "MSCU-849201-4",
    batchLot: "LOT-MLH-2026-Q4-01",
    productionDate: "2026-10-18",
  },
  {
    sku: "MUQ-SIG-450",
    name: "Coffret MUQAM Signature",
    nameAr: "باك مقام الفاخر",
    brand: "MUQAM",
    dimensions: "4.50m × 1.50m",
    unitPriceMad: 520,
    wholesalePriceMad: 390,
    availableStock: 92,
    thumbnailBg: "#242F49",
    thumbnailAccent: "#D8EB8A",
    containerId: "CMAU-552109-8",
    batchLot: "LOT-MUQ-2026-Q4-03",
    productionDate: "2026-10-22",
  },
  {
    sku: "DOU-SLK-450",
    name: "DÔU Voile Soie Edition",
    nameAr: "ملحفة ضوء حرير",
    brand: "DÔU",
    dimensions: "4.50m × 1.50m",
    unitPriceMad: 620,
    wholesalePriceMad: 470,
    availableStock: 64,
    thumbnailBg: "#3B1728",
    thumbnailAccent: "#F472B6",
    containerId: "MSCU-849201-4",
    batchLot: "LOT-DOU-2026-Q4-02",
    productionDate: "2026-10-25",
  },
  {
    sku: "SAB-COT-450",
    name: "SABR Coton Supima Heritage",
    nameAr: "ملحفة صبر قطن سبيما",
    brand: "SABR",
    dimensions: "4.50m × 1.50m",
    unitPriceMad: 445,
    wholesalePriceMad: 335,
    availableStock: 115,
    thumbnailBg: "#1F2937",
    thumbnailAccent: "#10B981",
    containerId: "HLXU-309412-2",
    batchLot: "LOT-SAB-2026-Q4-05",
    productionDate: "2026-10-29",
  },
  {
    sku: "LRM-PRS-450",
    name: "LE REEM Soie Satinée",
    nameAr: "لو ريم حرير ساتان",
    brand: "LE REEM",
    dimensions: "4.50m × 1.50m",
    unitPriceMad: 590,
    wholesalePriceMad: 440,
    availableStock: 53,
    thumbnailBg: "#31102F",
    thumbnailAccent: "#C084FC",
    containerId: "CMAU-552109-8",
    batchLot: "LOT-LRM-2026-Q4-04",
    productionDate: "2026-11-01",
  },
  {
    sku: "ARZ-ATL-LXXL",
    name: "ARZI Atlas Jacquard Ensemble",
    nameAr: "طقم أرزي جاكار أطلس",
    brand: "ARZI",
    dimensions: "L–XXL",
    unitPriceMad: 575,
    wholesalePriceMad: 430,
    availableStock: 76,
    thumbnailBg: "#2A1E17",
    thumbnailAccent: "#F59E0B",
    containerId: "HLXU-309412-2",
    batchLot: "LOT-ARZ-2026-Q4-07",
    productionDate: "2026-11-04",
  },
  {
    sku: "CRV-CAP-450",
    name: "CERVID Capsule Saharienne",
    nameAr: "سيرفيد كابسول الصحراء",
    brand: "CERVID",
    dimensions: "4.50m × 1.50m",
    unitPriceMad: 780,
    wholesalePriceMad: 590,
    availableStock: 41,
    thumbnailBg: "#1E293B",
    thumbnailAccent: "#38BDF8",
    containerId: "MSCU-849201-4",
    batchLot: "LOT-CRV-2026-Q4-09",
    productionDate: "2026-11-08",
  },
];

export const INITIAL_COLIS_PARCELS: ColisParcelRecord[] = [
  {
    unifiedCode: "MLH-2026-4101",
    brand: "MLAHFNA",
    orderType: "RETAIL",
    status: "EN_ATTENTE",
    priorityBadges: ["URGENT", "CADEAU_PACKAGING"],
    customerName: "Salma Benkirane",
    activePhone: "0661445566",
    city: "Casablanca",
    exactAddress: "Maârif, Rue Ibnou Mounir, Résidence Al Fath, N° 9",
    preferredDeliveryDate: "2026-11-23",
    preferredTimeSlot: "14:00 - 17:00",
    sku: "MLH-MHJ-450",
    productName: "Mlahfa Al-Mahjar Royal",
    productDimensions: "4.50m × 1.50m",
    quantity: 2,
    codAmountMad: 960,
    cogsMad: 480,
    pieceCommissionMad: 30,
    thumbnailBg: "#151C08",
    thumbnailAccent: "#D8EB8A",
    containerId: "MSCU-849201-4",
    batchLot: "LOT-MLH-2026-Q4-01",
    productionDate: "2026-10-18",
    channel: "WhatsApp",
    salesAgent: "Salma AI Router",
    chatPreview: "بغيت 2 ملاحف المهجر مع بطاقة هدية عاجل للدار البيضاء",
    createdAtIso: "2026-11-22T05:30:00.000Z",
    carrierSlug: "ozon-express",
    carrierName: "Ozon Express",
    custodyDays: 0,
    lastSyncAtIso: "2026-11-22T06:45:00.000Z",
    manualResendCount: 0,
    followUpAssignedTo: "Widad Belaaissoui",
    returnInspection: { status: "NONE" },
    sameChannelLogs: [],
  },
  {
    unifiedCode: "MLH-2026-4102",
    brand: "MUQAM",
    orderType: "WHOLESALE",
    status: "EN_TRANSIT",
    priorityBadges: ["GROS", "URGENT"],
    customerName: "Comptoir Sahara Prestige (Gros)",
    activePhone: "0662345678",
    city: "Laâyoune",
    exactAddress: "Avenue Smara, Galerie Commerciale Al Massira, Magasin 14",
    preferredDeliveryDate: "2026-11-22",
    preferredTimeSlot: "10:00 - 13:00",
    sku: "MUQ-SIG-450",
    productName: "Coffret MUQAM Signature",
    productDimensions: "4.50m × 1.50m",
    quantity: 12,
    codAmountMad: 4680,
    cogsMad: 2640,
    pieceCommissionMad: 120,
    thumbnailBg: "#242F49",
    thumbnailAccent: "#D8EB8A",
    containerId: "CMAU-552109-8",
    batchLot: "LOT-MUQ-2026-Q4-03",
    productionDate: "2026-10-22",
    channel: "Instagram",
    salesAgent: "Nadia Omnichannel",
    chatPreview: "طلبية جملة 12 قطعة مقام — إرسال فوري للعيون",
    createdAtIso: "2026-11-20T09:15:00.000Z",
    carrierSlug: "ozon-express",
    carrierName: "Ozon Express",
    blRef: "BL-OZN-20261120-011",
    ticketPrintedAtIso: "2026-11-20T10:15:00.000Z",
    ramassageScannedAtIso: "2026-11-20T11:00:00.000Z",
    custodyDays: 2,
    lastSyncAtIso: "2026-11-22T06:45:00.000Z",
    livreurName: "Hassan Ould Sidi",
    livreurPhone: "0667445566",
    notifiedLivreurPhone: "0667445566",
    courierAlertSentAtIso: "2026-11-22T06:10:00.000Z",
    manualResendCount: 0,
    followUpAssignedTo: "Widad Belaaissoui",
    returnInspection: { status: "NONE" },
    sameChannelLogs: [
      {
        id: "msg-4102-1",
        channel: "Instagram",
        recipient: "0662345678",
        trigger: "QR_RAMASSAGE",
        preview: "تم شحن طلبيتك MLH-2026-4102 عبر Ozon Express وهي الآن في الطريق إليك.",
        sentAtIso: "2026-11-20T11:00:05.000Z",
      },
    ],
  },
  {
    unifiedCode: "MLH-2026-4103",
    brand: "DÔU",
    orderType: "RETAIL",
    status: "REPORTE",
    priorityBadges: ["ECHANGE_PARTIEL"],
    customerName: "Khadija El Idrissi",
    activePhone: "0663456789",
    city: "Marrakech",
    exactAddress: "Guéliz, Av. Mohammed V, Imm 8, Appt 3",
    preferredDeliveryDate: "2026-11-22",
    preferredTimeSlot: "15:00 - 18:00",
    sku: "DOU-SLK-450",
    productName: "DÔU Voile Soie Edition",
    productDimensions: "4.50m × 1.50m",
    quantity: 1,
    codAmountMad: 620,
    cogsMad: 310,
    pieceCommissionMad: 15,
    thumbnailBg: "#3B1728",
    thumbnailAccent: "#F472B6",
    containerId: "MSCU-849201-4",
    batchLot: "LOT-DOU-2026-Q4-02",
    productionDate: "2026-10-25",
    channel: "TikTok",
    salesAgent: "Yassine Social",
    chatPreview: "تبديل لون الملحفة مع تسليم القطعة الجديدة",
    createdAtIso: "2026-11-17T10:00:00.000Z",
    carrierSlug: "cathedis",
    carrierName: "Cathedis",
    blRef: "BL-CTH-20261117-004",
    ticketPrintedAtIso: "2026-11-17T11:00:00.000Z",
    ramassageScannedAtIso: "2026-11-17T12:00:00.000Z",
    custodyDays: 5,
    lastSyncAtIso: "2026-11-22T06:42:00.000Z",
    livreurName: "Said Benmoussa",
    livreurPhone: "0665223344",
    notifiedLivreurPhone: "0665223344",
    courierAlertSentAtIso: "2026-11-21T16:00:00.000Z",
    manualResendCount: 0,
    followUpAssignedTo: "Widad Belaaissoui",
    followUpNote: "في الغايب منذ 5 أيام — تصعيد فوري لـ Widad Belaaissoui",
    returnInspection: { status: "NONE" },
    sameChannelLogs: [],
  },
  {
    unifiedCode: "MLH-2026-4104",
    brand: "ARZI",
    orderType: "RETAIL",
    status: "LIVRE_ATTENTE_VIREMENT",
    priorityBadges: [],
    customerName: "Nawal Berrada",
    activePhone: "0666789012",
    city: "Agadir",
    exactAddress: "Sonaba, Av. du 20 Août, Villa 11",
    preferredDeliveryDate: "2026-11-14",
    preferredTimeSlot: "16:00 - 19:00",
    sku: "ARZ-ATL-LXXL",
    productName: "ARZI Atlas Jacquard Ensemble",
    productDimensions: "L–XXL",
    quantity: 2,
    codAmountMad: 1150,
    cogsMad: 560,
    pieceCommissionMad: 30,
    thumbnailBg: "#2A1E17",
    thumbnailAccent: "#F59E0B",
    containerId: "HLXU-309412-2",
    batchLot: "LOT-ARZ-2026-Q4-07",
    productionDate: "2026-11-04",
    channel: "Snapchat",
    salesAgent: "Salma AI Router",
    chatPreview: "2 أطقم أرزي مقاس L-XXL لأكادير",
    createdAtIso: "2026-11-13T14:00:00.000Z",
    carrierSlug: "aramex",
    carrierName: "Aramex",
    blRef: "BL-ARX-20261113-002",
    ticketPrintedAtIso: "2026-11-13T15:00:00.000Z",
    ramassageScannedAtIso: "2026-11-13T16:00:00.000Z",
    custodyDays: 9, // >7 days! Delivered but NOT YET matched to Bank Virement PDF -> STILL IN "في الغايب"!
    lastSyncAtIso: "2026-11-22T06:40:00.000Z",
    livreurName: "Rachid Amzil",
    livreurPhone: "0661998877",
    notifiedLivreurPhone: "0661998877",
    deliveredNotificationSentAtIso: "2026-11-15T18:20:00.000Z",
    manualResendCount: 0,
    followUpAssignedTo: "Widad Belaaissoui",
    followUpNote: "مُسلّمة منذ +7 أيام دون إثبات تحويل بنكي PDF — جاهزة لمطالبة شركة التوصيل",
    returnInspection: { status: "NONE" },
    sameChannelLogs: [
      {
        id: "msg-4104-1",
        channel: "Snapchat",
        recipient: "0666789012",
        trigger: "AUTO_LIVRE",
        preview: "سلام Nawal Berrada 🌿 شكراً بزاف على الثقة ديالك في ARZI! كنأكدو بلي MLH-2026-4104 توصلاتك بنجاح.",
        sentAtIso: "2026-11-15T18:20:00.000Z",
      },
    ],
  },
  {
    unifiedCode: "MLH-2026-4105",
    brand: "SABR",
    orderType: "RETAIL",
    status: "FACTURE_VIRE",
    priorityBadges: [],
    customerName: "Amina Benjelloun",
    activePhone: "0662345678",
    city: "Rabat",
    exactAddress: "Agdal, Rue Oued Ziz, N° 42",
    preferredDeliveryDate: "2026-11-18",
    preferredTimeSlot: "11:00 - 14:00",
    sku: "SAB-COT-450",
    productName: "SABR Coton Supima Heritage",
    productDimensions: "4.50m × 1.50m",
    quantity: 3,
    codAmountMad: 1335,
    cogsMad: 630,
    pieceCommissionMad: 45,
    thumbnailBg: "#1F2937",
    thumbnailAccent: "#10B981",
    containerId: "HLXU-309412-2",
    batchLot: "LOT-SAB-2026-Q4-05",
    productionDate: "2026-10-29",
    channel: "Facebook",
    salesAgent: "Salma AI Router",
    chatPreview: "3 ملاحف صبر قطن ممتاز للرباط",
    createdAtIso: "2026-11-17T08:00:00.000Z",
    carrierSlug: "ozon-express",
    carrierName: "Ozon Express",
    blRef: "BL-OZN-20261117-001",
    ticketPrintedAtIso: "2026-11-17T09:00:00.000Z",
    ramassageScannedAtIso: "2026-11-17T10:00:00.000Z",
    custodyDays: 0,
    lastSyncAtIso: "2026-11-21T14:00:00.000Z",
    livreurName: "Youssef Tazi",
    livreurPhone: "0669778899",
    notifiedLivreurPhone: "0669778899",
    deliveredNotificationSentAtIso: "2026-11-19T12:10:00.000Z",
    manualResendCount: 0,
    followUpAssignedTo: "Widad Belaaissoui",
    returnInspection: { status: "NONE" },
    bankVirementProof: {
      verified: true,
      bankName: "CIH BANK",
      virementPdfRef: "VIR-CIH-OZN-20261121-089.pdf",
      matchedAtIso: "2026-11-21T14:00:00.000Z",
      crbtMad: 1335,
      carrierFeesMad: 45,
      netBankAmountMad: 1290,
    },
    sameChannelLogs: [],
  },
  {
    unifiedCode: "MLH-2026-4106",
    brand: "LE REEM",
    orderType: "RETAIL",
    status: "RETOUR_EN_ROUTE",
    priorityBadges: [],
    customerName: "Meriem Chraibi",
    activePhone: "0665678901",
    city: "Tanger",
    exactAddress: "Malabata, Résidence Détroit, Bât B",
    preferredDeliveryDate: "2026-11-18",
    preferredTimeSlot: "14:00 - 18:00",
    sku: "LRM-PRS-450",
    productName: "LE REEM Soie Satinée",
    productDimensions: "4.50m × 1.50m",
    quantity: 2,
    codAmountMad: 1180,
    cogsMad: 590,
    pieceCommissionMad: 0,
    thumbnailBg: "#31102F",
    thumbnailAccent: "#C084FC",
    containerId: "CMAU-552109-8",
    batchLot: "LOT-LRM-2026-Q4-04",
    productionDate: "2026-11-01",
    channel: "Messenger",
    salesAgent: "Hajar Support",
    chatPreview: "طلبية لو ريم لطنجة",
    createdAtIso: "2026-11-16T11:30:00.000Z",
    carrierSlug: "cathedis",
    carrierName: "Cathedis",
    blRef: "BL-CTH-20261116-008",
    ticketPrintedAtIso: "2026-11-16T12:15:00.000Z",
    ramassageScannedAtIso: "2026-11-16T13:00:00.000Z",
    custodyDays: 6, // Still in "في الغايب" until physically scanned & photo-verified at warehouse!
    lastSyncAtIso: "2026-11-22T06:42:00.000Z",
    manualResendCount: 0,
    followUpAssignedTo: "Widad Belaaissoui",
    followUpNote: "مرتجع في الطريق — يبقى في الغايب حتى المسح البصري QR بالمستودع",
    returnInspection: { status: "PENDING_SCAN" },
    sameChannelLogs: [],
  },
  {
    unifiedCode: "MLH-2026-4107",
    brand: "CERVID",
    orderType: "RETAIL",
    status: "EN_ATTENTE",
    priorityBadges: ["URGENT"],
    customerName: "Salma Benkirane",
    activePhone: "0661445566", // Intentional duplicate phone within 24h for Anti-Fraud Radar!
    city: "Casablanca",
    exactAddress: "Maârif, Rue Ibnou Mounir, Résidence Al Fath, N° 9",
    preferredDeliveryDate: "2026-11-23",
    preferredTimeSlot: "14:00 - 17:00",
    sku: "CRV-CAP-450",
    productName: "CERVID Capsule Saharienne",
    productDimensions: "4.50m × 1.50m",
    quantity: 1,
    codAmountMad: 780,
    cogsMad: 370,
    pieceCommissionMad: 15,
    thumbnailBg: "#1E293B",
    thumbnailAccent: "#38BDF8",
    containerId: "MSCU-849201-4",
    batchLot: "LOT-CRV-2026-Q4-09",
    productionDate: "2026-11-08",
    channel: "X",
    salesAgent: "Omar Direct",
    chatPreview: "طلبية إضافية سيرفيد لنفس العنوان",
    createdAtIso: "2026-11-22T06:15:00.000Z",
    carrierSlug: "aramex",
    carrierName: "Aramex",
    custodyDays: 0,
    lastSyncAtIso: "2026-11-22T06:40:00.000Z",
    manualResendCount: 0,
    followUpAssignedTo: "Widad Belaaissoui",
    returnInspection: { status: "NONE" },
    sameChannelLogs: [],
  },
];

/**
 * STRICT MUTUAL EXCLUSIVITY GUARDRAIL ("في الغايب" vs "المُسلّمة والفوترة"):
 * A parcel belongs to "في الغايب" ONLY after carrier handover QR scan (Ramassage)
 * AND while in transit (EN_TRANSIT, REPORTE) OR in return transit (RETOUR_EN_ROUTE)
 * prior to physical warehouse Return QR scan.
 * As soon as Livré is confirmed (LIVRE_ATTENTE_VIREMENT / FACTURE_VIRE),
 * it immediately leaves "في الغايب" and lives exclusively in "المُسلّمة والفوترة".
 */
export function isParcelInFiAlGhayeb(parcel: ColisParcelRecord): boolean {
  if (!parcel.ramassageScannedAtIso) return false;
  return (
    parcel.status === "EN_TRANSIT" ||
    parcel.status === "REPORTE" ||
    parcel.status === "RETOUR_EN_ROUTE"
  );
}

/**
 * Exchange & Re-Shipment Versioning Guardrail:
 * Keeps parent Unified Order Code (e.g., MLH-2026-8841) as master root while
 * appending -EX1 / -R1 ONLY for exchanges or re-dispatches to prevent carrier
 * API duplicate rejection and QR scan collisions.
 */
export function createShipmentVersionCode(
  parentOrVersionedCode: string,
  kind: "EXCHANGE" | "RESHIP",
  existingCodes: string[]
): { rootCode: string; versionedCode: string; suffix: string } {
  const rootCode = parentOrVersionedCode
    .trim()
    .toUpperCase()
    .replace(/-(EX|R)\d+$/, "");
  const prefix = kind === "EXCHANGE" ? "EX" : "R";
  let n = 1;
  let suffix = `${prefix}${n}`;
  let versionedCode = `${rootCode}-${suffix}`;
  while (existingCodes.includes(versionedCode)) {
    n += 1;
    suffix = `${prefix}${n}`;
    versionedCode = `${rootCode}-${suffix}`;
  }
  return { rootCode, versionedCode, suffix };
}

export function createVersionedShipmentParcel(
  parent: ColisParcelRecord,
  kind: "EXCHANGE" | "RESHIP",
  existingCodes: string[],
  now: Date = new Date()
): ColisParcelRecord {
  const { rootCode, versionedCode, suffix } = createShipmentVersionCode(
    parent.parentUnifiedCode ?? parent.unifiedCode,
    kind,
    existingCodes
  );
  const nowIso = now.toISOString();
  const nextBadges =
    kind === "EXCHANGE" && !parent.priorityBadges.includes("ECHANGE_PARTIEL")
      ? [...parent.priorityBadges, "ECHANGE_PARTIEL" as const]
      : parent.priorityBadges;

  return {
    ...parent,
    unifiedCode: versionedCode,
    parentUnifiedCode: rootCode,
    shipmentVersion: suffix,
    status: "EN_ATTENTE",
    priorityBadges: nextBadges,
    blRef: undefined,
    ticketPrintedAtIso: undefined,
    ramassageScannedAtIso: undefined,
    custodyDays: 0,
    createdAtIso: nowIso,
    lastSyncAtIso: nowIso,
    livreurPhone: undefined,
    notifiedLivreurPhone: undefined,
    deliveredNotificationSentAtIso: undefined,
    bankVirementProof: undefined,
    returnInspection: { status: "NONE" },
    followUpNote:
      kind === "EXCHANGE"
        ? `نسخة استبدال (${suffix}) مرتبطة بالأصل ${rootCode}`
        : `إعادة شحن (${suffix}) مرتبطة بالأصل ${rootCode}`,
  };
}

export function getCustodyAgingBucket(custodyDays: number): Exclude<CustodyAgingBucket, "ALL"> {
  if (custodyDays <= 3) return "0_3_DAYS";
  if (custodyDays <= 7) return "4_7_DAYS";
  return "OVER_7_DAYS";
}

export function recommendCarrierForCity(city: string): {
  carrierSlug: string;
  carrierName: string;
  reasonAr: string;
} {
  const c = city.toLowerCase();
  if (c.includes("laâyoune") || c.includes("laayoune") || c.includes("casablanca") || c.includes("rabat")) {
    return {
      carrierSlug: "ozon-express",
      carrierName: "Ozon Express",
      reasonAr: "أعلى نسبة تسليم (94%) في هذا المحور",
    };
  }
  if (c.includes("tanger") || c.includes("marrakech")) {
    return {
      carrierSlug: "cathedis",
      carrierName: "Cathedis",
      reasonAr: "تعريفة مثالية 40 MAD و SLA 24h",
    };
  }
  return {
    carrierSlug: "aramex",
    carrierName: "Aramex",
    reasonAr: "تغطية وطنية شاملة 120 مدينة",
  };
}

/**
 * Cross-brand Anti-Fraud & Customer Trust Score + 24-48h Duplicate Order Radar
 */
export function computeCustomerTrustProfile(
  phone: string,
  allParcels: ColisParcelRecord[],
  currentCode: string
): CustomerTrustSummary {
  const clean = phone.replace(/\D/g, "");
  const samePhone = allParcels.filter(
    (p) => p.activePhone.replace(/\D/g, "") === clean
  );

  // Baseline historical ledger + live parcels
  let pastDelivered = samePhone.filter(
    (p) => p.status === "FACTURE_VIRE" || p.status === "LIVRE_ATTENTE_VIREMENT"
  ).length;
  let pastReturned = samePhone.filter(
    (p) =>
      p.status === "RETOUR_EN_ROUTE" ||
      p.status === "STOCK_REINTEGRE" ||
      p.status === "RETOURS_BLOQUES"
  ).length;

  // Known cross-brand VIP / Risk history
  if (clean.endsWith("2345678")) pastDelivered += 5;
  if (clean.endsWith("5678901")) pastReturned += 2;

  const currentParcel = allParcels.find((p) => p.unifiedCode === currentCode);
  const currentTs = currentParcel
    ? new Date(currentParcel.createdAtIso).getTime()
    : Date.now();

  const duplicateCodes = samePhone
    .filter((p) => {
      if (p.unifiedCode === currentCode) return false;
      const diffHours =
        Math.abs(currentTs - new Date(p.createdAtIso).getTime()) / (1000 * 60 * 60);
      return diffHours <= 48;
    })
    .map((p) => p.unifiedCode);

  const tier: CustomerTrustSummary["tier"] =
    pastReturned >= 2
      ? "HIGH_RISK"
      : pastDelivered >= 2 && pastReturned === 0
      ? "VIP_TRUSTED"
      : "NORMAL";

  const labelAr =
    tier === "VIP_TRUSTED"
      ? `زبون موثوق VIP (${pastDelivered} تسليم / 0 مرتجع)`
      : tier === "HIGH_RISK"
      ? `خطر مرتجعات (${pastReturned} مرتجع)`
      : `سجل عادي (${pastDelivered} تسليم)`;

  return {
    phone,
    pastDelivered,
    pastReturned,
    tier,
    labelAr,
    hasDuplicate24_48h: duplicateCodes.length > 0,
    duplicateCodes,
  };
}

export function generateUnifiedOrderCode(existingCodes: string[]): string {
  let seq = 4108 + existingCodes.length;
  let candidate = `MLH-2026-${seq}`;
  while (existingCodes.includes(candidate)) {
    seq += 1;
    candidate = `MLH-2026-${seq}`;
  }
  return candidate;
}

export function createColisParcelFromInput(
  input: CreateColisOrderInput,
  existingCodes: string[],
  carrierName: string
): ColisParcelRecord {
  const skuObj =
    COLIS_CATALOG_SKUS.find((s) => s.sku === input.sku) ?? COLIS_CATALOG_SKUS[0];
  const unifiedCode = generateUnifiedOrderCode(existingCodes);
  const nowIso = new Date().toISOString();
  const badges = Array.from(
    new Set([
      ...input.priorityBadges,
      ...(input.orderType === "WHOLESALE" ? (["GROS"] as const) : []),
    ])
  );

  return {
    unifiedCode,
    brand: input.brand,
    orderType: input.orderType,
    status: "EN_ATTENTE",
    priorityBadges: badges,
    customerName: input.customerName,
    activePhone: input.activePhone,
    city: input.city,
    exactAddress: input.exactAddress,
    preferredDeliveryDate: input.preferredDeliveryDate,
    preferredTimeSlot: input.preferredTimeSlot,
    sku: skuObj.sku,
    productName: skuObj.name,
    productDimensions: skuObj.dimensions,
    quantity: input.quantity,
    codAmountMad: input.codAmountMad,
    cogsMad: Math.round(input.codAmountMad * 0.48),
    pieceCommissionMad: input.orderType === "WHOLESALE" ? input.quantity * 10 : input.quantity * 15,
    thumbnailBg: skuObj.thumbnailBg,
    thumbnailAccent: skuObj.thumbnailAccent,
    containerId: skuObj.containerId,
    batchLot: skuObj.batchLot,
    productionDate: skuObj.productionDate,
    channel: input.channel,
    salesAgent: "Agent Confirmation 6-Champs",
    chatPreview: `طلبية جديدة مؤكدة (${input.quantity} × ${skuObj.nameAr}) — ${input.city}`,
    createdAtIso: nowIso,
    carrierSlug: input.carrierSlug,
    carrierName,
    custodyDays: 0,
    lastSyncAtIso: nowIso,
    manualResendCount: 0,
    followUpAssignedTo: "Widad Belaaissoui",
    returnInspection: { status: "NONE" },
    sameChannelLogs: [],
  };
}

export type QrScanOutcome =
  | {
      kind: "RAMASSAGE_SUCCESS";
      updatedParcel: ColisParcelRecord;
      messageAr: string;
      dispatchDecision: "SEND_NOW" | "QUEUED_FOR_NEXT_0830";
    }
  | {
      kind: "OPEN_RETURN_INSPECTION";
      parcel: ColisParcelRecord;
      messageAr: string;
    }
  | {
      kind: "DUPLICATE_WARNING";
      messageAr: string;
    }
  | {
      kind: "ERROR_ALERT";
      messageAr: string;
    };

export function processColisQrScan(
  rawCode: string,
  mode: "RAMASSAGE" | "RETURN_INSPECTION",
  parcels: ColisParcelRecord[],
  now: Date = new Date()
): QrScanOutcome {
  const code = rawCode.trim().toUpperCase();
  const target = parcels.find((p) => p.unifiedCode.toUpperCase() === code);

  if (!target) {
    return {
      kind: "ERROR_ALERT",
      messageAr: `كود غير موجود (${code}) — يرجى التحقق من الكود الموحد MLH-2026-XXXX.`,
    };
  }

  const nowIso = now.toISOString();

  if (mode === "RAMASSAGE") {
    // Anti-Double-Scan Guard: never send duplicate customer messages in same stage
    if (target.ramassageScannedAtIso && target.status !== "EN_ATTENTE") {
      return {
        kind: "DUPLICATE_WARNING",
        messageAr: `تم مسح هذا الطرد مسبقاً في هذه المرحلة (${target.unifiedCode} • ${target.carrierName}) — لم يتم إرسال أي رسالة مكررة للزبون.`,
      };
    }

    const windowEval = evaluateOutboundDispatch("QR_RAMASSAGE", now);
    const msgPreview = `مرحباً ${target.customerName} 📦 تم تسليم طلبيتك ${target.unifiedCode} (${target.brand}) إلى شركة التوصيل ${target.carrierName} وهي الآن في الطريق إليك (${target.city}).`;
    const updatedParcel: ColisParcelRecord = {
      ...target,
      status: "EN_TRANSIT",
      ramassageScannedAtIso: nowIso,
      lastSyncAtIso: nowIso,
      custodyDays: 0,
      sameChannelLogs: [
        {
          id: `qr-ram-${now.getTime()}`,
          channel: target.channel,
          recipient: target.activePhone,
          trigger: "QR_RAMASSAGE",
          preview:
            windowEval.decision === "QUEUED_FOR_NEXT_0830"
              ? `[مجدول 08:30 المغرب] ${msgPreview}`
              : msgPreview,
          sentAtIso: windowEval.scheduledDispatchIso,
        },
        ...target.sameChannelLogs,
      ],
    };

    return {
      kind: "RAMASSAGE_SUCCESS",
      updatedParcel,
      dispatchDecision: windowEval.decision,
      messageAr:
        windowEval.decision === "QUEUED_FOR_NEXT_0830"
          ? `✅ تم مسح Ramassage لـ ${target.unifiedCode} — دخلت "في الغايب" وتم جدولة رسالة ${target.channel} للساعة 08:30 صباحاً بتوقيت المغرب.`
          : `✅ تم مسح Ramassage لـ ${target.unifiedCode} — خُصم المخزون، انتقلت إلى "في الغايب"، وأُرسلت رسالة تلقائية عبر ${target.channel}.`,
    };
  }

  // RETURN_INSPECTION mode — Anti-Double-Scan Guard
  if (
    target.returnInspection.status === "STOCK_REINTEGRE" &&
    target.status === "STOCK_REINTEGRE"
  ) {
    return {
      kind: "DUPLICATE_WARNING",
      messageAr: `تم مسح هذا الطرد مسبقاً في هذه المرحلة (${target.unifiedCode} — Stock Réintégré).`,
    };
  }

  return {
    kind: "OPEN_RETURN_INSPECTION",
    parcel: target,
    messageAr: `🔍 فتح نافذة التحقق البصري للمرتجع ${target.unifiedCode} — يرجى مطابقة القطعة مع الصورة المرجعية.`,
  };
}

/**
 * 360° Container-to-Bank Order Lifecycle Builder (Newest-to-Oldest default)
 */
export function buildColis360Lifecycle(
  parcel: ColisParcelRecord,
  sortOrder: "NEWEST_FIRST" | "OLDEST_FIRST" = "NEWEST_FIRST"
): Colis360LifecycleEvent[] {
  const events: Colis360LifecycleEvent[] = [];

  // 1. Container, Raw Material & Manufacturing
  const mfgIso = `${parcel.productionDate}T08:00:00.000Z`;
  events.push({
    id: `${parcel.unifiedCode}-mfg`,
    unifiedCode: parcel.unifiedCode,
    domain: "CONTAINER_MFG",
    source: "system",
    titleAr: `الحاوية والتصنيع (${parcel.containerId})`,
    description: `الحاوية البحرية: ${parcel.containerId} • الدفعة: ${parcel.batchLot} • تاريخ الإنتاج وفحص الجودة QC: ${parcel.productionDate}.`,
    actor: "Supply Chain & Atelier QC",
    timestampIso: mfgIso,
    displayTime: formatExactTimestampUtc(mfgIso),
    tone: "neutral",
    meta: { Container: parcel.containerId, Lot: parcel.batchLot },
  });

  // 2. Inventory, SKU & Reference Photo
  const invIso = new Date(
    new Date(parcel.createdAtIso).getTime() + 5 * 60_000
  ).toISOString();
  events.push({
    id: `${parcel.unifiedCode}-inv`,
    unifiedCode: parcel.unifiedCode,
    domain: "INVENTORY_QR_PHOTO",
    source: "qr_scan",
    titleAr: `المخزون والـ SKU والصورة المرجعية (${parcel.sku})`,
    description: `توليد الكود الموحد ${parcel.unifiedCode} • المنتج: ${parcel.productName} (${parcel.productDimensions}) • الكمية: ${parcel.quantity} pcs.`,
    actor: "WMS Catalog & QR Birth",
    timestampIso: invIso,
    displayTime: formatExactTimestampUtc(invIso),
    tone: "emerald",
    meta: { SKU: parcel.sku, Spec: parcel.productDimensions, Qty: `${parcel.quantity}` },
  });

  // 3. Omnichannel Origin & 6 Fields
  events.push({
    id: `${parcel.unifiedCode}-omni`,
    unifiedCode: parcel.unifiedCode,
    domain: "OMNICHANNEL_6FIELDS",
    source: "agent",
    titleAr: `منشأ الطلبية (${parcel.channel}) — 6 حقول موحدة`,
    description: `الزبون: ${parcel.customerName} (${parcel.activePhone}) • ${parcel.city} — ${parcel.exactAddress} • الموعد: ${parcel.preferredDeliveryDate} (${parcel.preferredTimeSlot}) • المحادثة: "${parcel.chatPreview}".`,
    actor: parcel.salesAgent,
    timestampIso: parcel.createdAtIso,
    displayTime: formatExactTimestampUtc(parcel.createdAtIso),
    tone: "neutral",
    meta: { Canal: parcel.channel, Brand: parcel.brand, Type: parcel.orderType },
  });

  // 4. Handover (Ramassage), BL & Ticket
  if (parcel.ramassageScannedAtIso || parcel.blRef) {
    const handIso = parcel.ramassageScannedAtIso ?? parcel.lastSyncAtIso;
    events.push({
      id: `${parcel.unifiedCode}-handover`,
      unifiedCode: parcel.unifiedCode,
      domain: "HANDOVER_BL_TICKET",
      source: "qr_scan",
      titleAr: `مسح التسليم للموزع (Ramassage) — دخول "في الغايب"`,
      description: `الشركة: ${parcel.carrierName} • BL: ${parcel.blRef ?? "بانتظار BL"} • التيكيت: ${
        parcel.ticketPrintedAtIso ? formatExactTimestampUtc(parcel.ticketPrintedAtIso) : "جاهز للطباعة"
      } • مدة العهدة: ${parcel.custodyDays} أيام.`,
      actor: "QR Scan Station",
      timestampIso: handIso,
      displayTime: formatExactTimestampUtc(handIso),
      tone: parcel.custodyDays > 7 ? "red" : parcel.custodyDays >= 4 ? "amber" : "emerald",
      meta: { Carrier: parcel.carrierName, BL: parcel.blRef ?? "—", Custody: `${parcel.custodyDays}j` },
    });
  }

  // 5. 5-Min Sync, Dual 🚨🚨 Alerts & Widad Follow-Up
  events.push({
    id: `${parcel.unifiedCode}-sync`,
    unifiedCode: parcel.unifiedCode,
    domain: "SYNC_ALERTS_SUIVI",
    source: "5m_poll",
    titleAr: `مزامنة 5 دقائق وتنبيهات الموزع/الزبون (${parcel.status})`,
    description: `${
      parcel.notifiedLivreurPhone
        ? `تنبيه مزدوج 🚨🚨 مُرسل للموزع (${parcel.notifiedLivreurPhone}) وللزبون.`
        : "في انتظار إسناد هاتف الموزع."
    }${
      parcel.deliveredNotificationSentAtIso
        ? " • رسالة الدارجة التلقائية (Livré) مُرسلة ومقفلة."
        : ""
    }${parcel.followUpNote ? ` • متابعة (${parcel.followUpAssignedTo}): ${parcel.followUpNote}` : ""}`,
    actor: `5m_poll • ${parcel.followUpAssignedTo}`,
    timestampIso: parcel.lastSyncAtIso,
    displayTime: formatExactTimestampUtc(parcel.lastSyncAtIso),
    tone:
      parcel.status === "FACTURE_VIRE" || parcel.status === "LIVRE_ATTENTE_VIREMENT"
        ? "emerald"
        : parcel.status === "RETOURS_BLOQUES" || parcel.custodyDays > 7
        ? "red"
        : "amber",
    meta: {
      Livreur: parcel.livreurPhone ?? "—",
      Suivi: parcel.followUpAssignedTo,
    },
  });

  // 6. Return QR & Visual Photo Inspection
  if (parcel.returnInspection.status !== "NONE") {
    const retIso = parcel.returnInspection.scannedAtIso ?? parcel.lastSyncAtIso;
    events.push({
      id: `${parcel.unifiedCode}-return`,
      unifiedCode: parcel.unifiedCode,
      domain: "RETURN_INSPECTION",
      source: "qr_scan",
      titleAr:
        parcel.returnInspection.status === "STOCK_REINTEGRE"
          ? "تحقق بصري QR مكتمل ➔ Stock Réintégré"
          : parcel.returnInspection.status === "RETOURS_BLOQUES"
          ? "تنبيه فرق بصري ➔ Retours Bloqués / Écart"
          : "مرتجع في الطريق — بانتظار المسح البصري QR",
      description:
        parcel.returnInspection.discrepancyNote ??
        (parcel.returnInspection.photoMatched
          ? "تمت مطابقة القطعة المرتجعة مع الصورة المرجعية وإعادة إدماجها في المخزون."
          : "الطلبية تبقى في عهدة شركة التوصيل (في الغايب) حتى المسح الفعلي بالمستودع."),
      actor: parcel.returnInspection.inspectedBy ?? "Warehouse Return Station",
      timestampIso: retIso,
      displayTime: formatExactTimestampUtc(retIso),
      tone:
        parcel.returnInspection.status === "STOCK_REINTEGRE"
          ? "emerald"
          : "red",
      meta: { Status: parcel.returnInspection.status },
    });
  }

  // 7. Accounting & Bank Virement PDF Proof
  const baseAccIso = parcel.bankVirementProof?.matchedAtIso ?? parcel.lastSyncAtIso;
  const accIso = new Date(new Date(baseAccIso).getTime() + 1000).toISOString();
  const netProfit =
    parcel.codAmountMad -
    parcel.cogsMad -
    (parcel.bankVirementProof?.carrierFeesMad ?? 45) -
    parcel.pieceCommissionMad;
  events.push({
    id: `${parcel.unifiedCode}-accounting`,
    unifiedCode: parcel.unifiedCode,
    domain: "ACCOUNTING_VIREMENT",
    source: "system",
    titleAr: parcel.bankVirementProof?.verified
      ? `Facturé & Viré (Confirmé ${parcel.bankVirementProof.bankName})`
      : "المحاسبة والعمولات — بانتظار إثبات التحويل البنكي PDF",
    description: parcel.bankVirementProof?.verified
      ? `إثبات PDF: ${parcel.bankVirementProof.virementPdfRef} • Crbt: ${parcel.bankVirementProof.crbtMad} MAD • Frais: -${parcel.bankVirementProof.carrierFeesMad} MAD • الصافي البنكي: ${parcel.bankVirementProof.netBankAmountMad} MAD • عمولة القطع: ${parcel.pieceCommissionMad} MAD.`
      : `COD المتوقع: ${parcel.codAmountMad.toLocaleString("en-US")} MAD • التكلفة COGS: ${parcel.cogsMad} MAD • عمولة القطع: ${parcel.pieceCommissionMad} MAD • صافي الربح التقديري: ${netProfit} MAD.`,
    actor: "Comptabilité CGNC 5141",
    timestampIso: accIso,
    displayTime: formatExactTimestampUtc(accIso),
    tone: parcel.bankVirementProof?.verified ? "emerald" : "amber",
    meta: {
      Bank: parcel.bankVirementProof?.bankName ?? "En attente PDF",
      COD: `${parcel.codAmountMad} MAD`,
      Commission: `${parcel.pieceCommissionMad} MAD`,
    },
  });

  return events.sort((a, b) => {
    const diff =
      new Date(a.timestampIso).getTime() - new Date(b.timestampIso).getTime();
    return sortOrder === "NEWEST_FIRST" ? -diff : diff;
  });
}
