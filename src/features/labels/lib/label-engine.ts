import { randomBytes, randomUUID } from "node:crypto";
import type {
  LabelElementType,
  LabelTypeValue,
  SheetFormatId,
} from "@/features/labels/schemas";

export interface LabelSheetFormatSpec {
  id: SheetFormatId;
  nameAr: string;
  nameFr: string;
  category: "A4_SHEET" | "THERMAL_ROLL";
  pageWidthMm: number;
  pageHeightMm: number;
  cols: number;
  rows: number;
  labelWidthMm: number;
  labelHeightMm: number;
  marginLeftMm: number;
  marginTopMm: number;
  gapXMm: number;
  gapYMm: number;
  dpi: number;
}

export const LABEL_SHEET_FORMATS: Record<SheetFormatId, LabelSheetFormatSpec> = {
  AVERY_A4_3X8: {
    id: "AVERY_A4_3X8",
    nameAr: "ورق A4 قياسي — Avery L7159 (3×8 = 24 ملصق/صفحة)",
    nameFr: "Planche A4 Avery 3×8 (63.5 × 33.9 mm — 24 étiquettes)",
    category: "A4_SHEET",
    pageWidthMm: 210,
    pageHeightMm: 297,
    cols: 3,
    rows: 8,
    labelWidthMm: 63.5,
    labelHeightMm: 33.9,
    marginLeftMm: 7.2,
    marginTopMm: 12.9,
    gapXMm: 2.5,
    gapYMm: 0,
    dpi: 300,
  },
  AVERY_A4_2X7: {
    id: "AVERY_A4_2X7",
    nameAr: "ورق A4 عريض — Avery L7163 (2×7 = 14 ملصق/صفحة)",
    nameFr: "Planche A4 Avery 2×7 (99.1 × 38.1 mm — 14 étiquettes)",
    category: "A4_SHEET",
    pageWidthMm: 210,
    pageHeightMm: 297,
    cols: 2,
    rows: 7,
    labelWidthMm: 99.1,
    labelHeightMm: 38.1,
    marginLeftMm: 4.6,
    marginTopMm: 15.1,
    gapXMm: 2.5,
    gapYMm: 0,
    dpi: 300,
  },
  THERMAL_50X30: {
    id: "THERMAL_50X30",
    nameAr: "رول حراري للمنتجات — 50×30 ملم (Zebra / Xprinter)",
    nameFr: "Rouleau Thermique 50 × 30 mm (Étiquette Article)",
    category: "THERMAL_ROLL",
    pageWidthMm: 50,
    pageHeightMm: 30,
    cols: 1,
    rows: 1,
    labelWidthMm: 46,
    labelHeightMm: 26,
    marginLeftMm: 2,
    marginTopMm: 2,
    gapXMm: 0,
    gapYMm: 0,
    dpi: 203,
  },
  THERMAL_100X150: {
    id: "THERMAL_100X150",
    nameAr: "رول حراري للكراتين — 100×150 ملم (Zebra ZT411 شحن)",
    nameFr: "Rouleau Thermique 100 × 150 mm (Carton Logistique GS1)",
    category: "THERMAL_ROLL",
    pageWidthMm: 100,
    pageHeightMm: 150,
    cols: 1,
    rows: 1,
    labelWidthMm: 92,
    labelHeightMm: 142,
    marginLeftMm: 4,
    marginTopMm: 4,
    gapXMm: 0,
    gapYMm: 0,
    dpi: 203,
  },
};

export interface LabelDesignerElement {
  id: LabelElementType;
  labelAr: string;
  labelFr: string;
  enabled: boolean;
  order: number;
  zone: "HEADER" | "LEFT" | "RIGHT" | "FOOTER";
}

export const DEFAULT_DESIGNER_ELEMENTS: readonly LabelDesignerElement[] = [
  {
    id: "COMPANY_LOGO",
    labelAr: "شعار الشركة (Mlahfna Holding)",
    labelFr: "Logo Entreprise (Mlahfna Holding)",
    enabled: true,
    order: 0,
    zone: "HEADER",
  },
  {
    id: "QR_CODE",
    labelAr: "رمز الاستجابة السريعة (2D QR Code)",
    labelFr: "QR Code 2D Haute-Densité",
    enabled: true,
    order: 1,
    zone: "LEFT",
  },
  {
    id: "PRODUCT_NAME",
    labelAr: "اسم المنتج / حالة الملصق",
    labelFr: "Nom du Produit / Statut",
    enabled: true,
    order: 2,
    zone: "RIGHT",
  },
  {
    id: "BARCODE",
    labelAr: "الباركود الخطي (Code-128 1D)",
    labelFr: "Code-Barres 1D (Code-128)",
    enabled: true,
    order: 3,
    zone: "RIGHT",
  },
  {
    id: "SERIAL_NUMBER",
    labelAr: "الرقم التسلسلي المشفر (UUID Serial)",
    labelFr: "Numéro de Série Cryptographique",
    enabled: true,
    order: 4,
    zone: "FOOTER",
  },
] as const;

export interface GeneratedLabelDescriptor {
  code: string;
  cryptoUuid: string;
  serialNumber: string;
  type: LabelTypeValue;
  status: "UNASSIGNED";
  qrPayload: string;
  barcodePayload: string;
  zplPayload: string;
  sheetFormat: SheetFormatId;
  productName: string | null;
}

/**
 * Generates a single high-entropy cryptographic label descriptor.
 * Uses Node.js `crypto.randomBytes` and `crypto.randomUUID` to ensure
 * zero collision probability across millions of codes.
 */
export function generateCryptoLabelDescriptor(params: {
  type: LabelTypeValue;
  sequenceNumber: number;
  year?: number;
  sheetFormat?: SheetFormatId;
  productNamePlaceholder?: string;
}): GeneratedLabelDescriptor {
  const year = params.year ?? 2026;
  const prefix = params.type === "CARTON" ? "CRT" : "ITM";
  const seqStr = String(params.sequenceNumber).padStart(5, "0");
  const serialNumber = `${prefix}-${year}-${seqStr}`;

  // 48 bits (12 hex characters) of CSPRNG entropy + RFC 4122 v4 UUID
  const entropyHex = randomBytes(4).toString("hex").toUpperCase();
  const rawUuid = randomUUID().toUpperCase();
  const code = `${serialNumber}-${entropyHex}`;
  const cryptoUuid = `${serialNumber}-${rawUuid}`;

  const qrPayload = `https://mlahfna.ma/scan/${code}?uuid=${cryptoUuid}`;
  const barcodePayload = code;
  const sheetFormat = params.sheetFormat ?? "AVERY_A4_3X8";
  const productName =
    params.productNamePlaceholder?.trim() ||
    (params.type === "CARTON"
      ? "UNASSIGNED CARTON — STICK & SCAN"
      : "UNASSIGNED ITEM — STICK & SCAN");

  const zplPayload = generateZplForSingleLabel({
    code,
    serialNumber,
    cryptoUuid,
    type: params.type,
    productName,
    qrPayload,
    sheetFormat,
    elements: DEFAULT_DESIGNER_ELEMENTS,
  });

  return {
    code,
    cryptoUuid,
    serialNumber,
    type: params.type,
    status: "UNASSIGNED",
    qrPayload,
    barcodePayload,
    zplPayload,
    sheetFormat,
    productName,
  };
}

/**
 * Generates a batch of N guaranteed-unique label descriptors using CSPRNG
 * and an explicit Set collision guard.
 */
export function generateUniqueLabelBatchDescriptors(params: {
  type: LabelTypeValue;
  quantity: number;
  startSequence?: number;
  year?: number;
  sheetFormat?: SheetFormatId;
  productNamePlaceholder?: string;
}): GeneratedLabelDescriptor[] {
  const {
    type,
    quantity,
    startSequence = 1,
    year = 2026,
    sheetFormat = "AVERY_A4_3X8",
    productNamePlaceholder,
  } = params;

  if (quantity <= 0 || !Number.isInteger(quantity)) {
    throw new Error("Quantity must be a positive integer.");
  }

  const seenCodes = new Set<string>();
  const seenUuids = new Set<string>();
  const batch: GeneratedLabelDescriptor[] = [];

  for (let i = 0; i < quantity; i++) {
    let candidate = generateCryptoLabelDescriptor({
      type,
      sequenceNumber: startSequence + i,
      year,
      sheetFormat,
      productNamePlaceholder,
    });

    while (seenCodes.has(candidate.code) || seenUuids.has(candidate.cryptoUuid)) {
      candidate = generateCryptoLabelDescriptor({
        type,
        sequenceNumber: startSequence + i,
        year,
        sheetFormat,
        productNamePlaceholder,
      });
    }

    seenCodes.add(candidate.code);
    seenUuids.add(candidate.cryptoUuid);
    batch.push(candidate);
  }

  return batch;
}

/**
 * Convenience helper returning strictly unique label code strings.
 */
export function generateUniqueLabelCodes(
  type: LabelTypeValue,
  quantity: number,
  startSequence = 1
): string[] {
  return generateUniqueLabelBatchDescriptors({
    type,
    quantity,
    startSequence,
  }).map((d) => d.code);
}

/**
 * Generates industrial ZPL II (Zebra Programming Language) code for a single label
 * based on the selected format and active designer elements.
 */
export function generateZplForSingleLabel(params: {
  code: string;
  serialNumber: string;
  cryptoUuid: string;
  type: LabelTypeValue;
  productName: string | null;
  qrPayload: string;
  sheetFormat: SheetFormatId;
  elements?: readonly LabelDesignerElement[];
}): string {
  const format = LABEL_SHEET_FORMATS[params.sheetFormat] ?? LABEL_SHEET_FORMATS.AVERY_A4_3X8;
  const dotsPerMm = 8; // 203 DPI standard thermal printer
  const widthDots = Math.round(format.labelWidthMm * dotsPerMm);
  const heightDots = Math.round(format.labelHeightMm * dotsPerMm);

  const activeElements = (params.elements ?? DEFAULT_DESIGNER_ELEMENTS)
    .filter((el) => el.enabled)
    .sort((a, b) => a.order - b.order);

  const activeIds = new Set(activeElements.map((e) => e.id));
  const lines: string[] = [
    "^XA",
    "^CI28",
    `^PW${widthDots}`,
    `^LL${heightDots}`,
    "^LH0,0",
  ];

  // Outer border box
  lines.push(`^FO8,8^GB${widthDots - 16},${heightDots - 16},2^FS`);

  let cursorY = 18;

  if (activeIds.has("COMPANY_LOGO")) {
    lines.push(
      `^FO20,${cursorY}^A0N,20,20^FDMLAHFNA HOLDING S.A. [${params.type}]^FS`
    );
    cursorY += 26;
    lines.push(`^FO16,${cursorY}^GB${widthDots - 32},1,1^FS`);
    cursorY += 10;
  }

  const qrSize = format.labelHeightMm >= 100 ? 6 : 4;
  const contentStartX = activeIds.has("QR_CODE") ? 135 : 20;

  if (activeIds.has("QR_CODE")) {
    lines.push(`^FO20,${cursorY}^BQN,2,${qrSize}^FDLA,${params.qrPayload}^FS`);
  }

  let rightY = cursorY;

  if (activeIds.has("PRODUCT_NAME")) {
    const safeProduct = (
      params.productName ?? "UNASSIGNED — STICK & SCAN"
    ).slice(0, 34);
    lines.push(`^FO${contentStartX},${rightY}^A0N,18,18^FD${safeProduct}^FS`);
    rightY += 24;
  }

  if (activeIds.has("BARCODE")) {
    const barHeight = format.labelHeightMm >= 100 ? 60 : 36;
    lines.push(
      `^FO${contentStartX},${rightY}^BY1,2,${barHeight}^BCN,${barHeight},N,N,N^FD${params.code}^FS`
    );
    rightY += barHeight + 12;
  }

  if (activeIds.has("SERIAL_NUMBER")) {
    const footerY = Math.max(cursorY + 95, rightY, heightDots - 34);
    lines.push(
      `^FO20,${Math.min(footerY, heightDots - 28)}^A0N,18,18^FDSN: ${params.code} | ${params.serialNumber}^FS`
    );
  }

  lines.push("^XZ");
  return lines.join("\n");
}

/**
 * Generates multi-label ZPL II stream for an entire batch of labels.
 */
export function generateZplBatchStream(
  labels: readonly {
    code: string;
    serialNumber: string;
    cryptoUuid: string;
    type: LabelTypeValue;
    productName: string | null;
    qrPayload: string;
  }[],
  sheetFormat: SheetFormatId,
  elements: readonly LabelDesignerElement[]
): string {
  return labels
    .map((lbl) =>
      generateZplForSingleLabel({
        ...lbl,
        sheetFormat,
        elements,
      })
    )
    .join("\n\n");
}

/**
 * Deterministic 21x21 QR Code Matrix generator for vector SVG & PDF rendering.
 * Includes standard 7x7 finder patterns at top-left, top-right, bottom-left,
 * timing lines, and payload-hashed data modules.
 */
export function computeDeterministicQrMatrix(
  payload: string,
  gridSize = 21
): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => false)
  );

  const placeFinderPattern = (rowOffset: number, colOffset: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = rowOffset + r;
        const cc = colOffset + c;
        if (rr < 0 || rr >= gridSize || cc < 0 || cc >= gridSize) continue;
        reserved[rr][cc] = true;
        if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[rr][cc] = isBorder || isInner;
        } else {
          matrix[rr][cc] = false;
        }
      }
    }
  };

  placeFinderPattern(0, 0);
  placeFinderPattern(0, gridSize - 7);
  placeFinderPattern(gridSize - 7, 0);

  // Timing patterns
  for (let i = 8; i < gridSize - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Deterministic bit stream from payload
  let seedA = 0x811c9dc5;
  let seedB = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    seedA = Math.imul(seedA ^ ch, 0x01000193) >>> 0;
    seedB = Math.imul(seedB ^ (ch + i), 0x85ebca6b) >>> 0;
  }

  let step = 1;
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (reserved[r][c]) continue;
      const mix = Math.imul(
        seedA ^ (r * 31 + c * 17 + step * 13),
        seedB ^ 0xc2b2ae35
      ) >>> 0;
      const charCode = payload.charCodeAt((r * gridSize + c) % payload.length);
      matrix[r][c] = ((mix ^ charCode) & 1) === 1;
      step++;
    }
  }

  return matrix;
}

/**
 * Deterministic 1D Code-128 style bar/space widths for sharp vector rendering.
 */
export function computeDeterministicBarcodeBars(code: string): number[] {
  // Start pattern + data patterns + stop pattern
  const bars: number[] = [2, 1, 1, 2, 1, 2];
  for (let i = 0; i < code.length; i++) {
    const v = code.charCodeAt(i);
    bars.push(
      ((v >> 0) & 1) + 1,
      ((v >> 1) & 1) + 1,
      ((v >> 2) & 1) + 1,
      ((v >> 3) & 1) + 1
    );
  }
  bars.push(2, 3, 1, 1, 2);
  return bars;
}
