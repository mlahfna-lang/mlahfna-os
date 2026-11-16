import { jsPDF } from "jspdf";
import {
  computeDeterministicBarcodeBars,
  computeDeterministicQrMatrix,
  LABEL_SHEET_FORMATS,
  type LabelDesignerElement,
} from "@/features/labels/lib/label-engine";
import type { LabelTypeValue, SheetFormatId } from "@/features/labels/schemas";

export interface PrintableLabelItem {
  code: string;
  serialNumber: string;
  cryptoUuid: string;
  type: LabelTypeValue;
  status: string;
  productName: string | null;
  qrPayload: string;
}

/**
 * Generates an exact millimeter-aligned PDF document (A4 sticker grid or Thermal Roll)
 * using jsPDF with `unit: "mm"`.
 */
export function generateLabelsPdfDocument(params: {
  labels: readonly PrintableLabelItem[];
  sheetFormat: SheetFormatId;
  elements: readonly LabelDesignerElement[];
  companyTitle?: string;
  showCutGuides?: boolean;
}): jsPDF {
  const format =
    LABEL_SHEET_FORMATS[params.sheetFormat] ?? LABEL_SHEET_FORMATS.AVERY_A4_3X8;
  const companyTitle = params.companyTitle ?? "MLAHFNA HOLDING S.A.";
  const showCutGuides = params.showCutGuides ?? true;

  const orientation =
    format.pageWidthMm > format.pageHeightMm ? "landscape" : "portrait";

  const doc = new jsPDF({
    orientation,
    unit: "mm",
    format: [format.pageWidthMm, format.pageHeightMm],
    compress: true,
  });

  const activeElements = [...params.elements]
    .filter((e) => e.enabled)
    .sort((a, b) => a.order - b.order);
  const activeSet = new Set(activeElements.map((e) => e.id));

  const labelsPerPage = format.cols * format.rows;
  const items =
    params.labels.length > 0
      ? params.labels
      : [
          {
            code: "ITM-2026-00001-9F4A2C8B",
            serialNumber: "ITM-2026-00001",
            cryptoUuid: "ITM-2026-00001-UUID",
            type: "ITEM" as const,
            status: "UNASSIGNED",
            productName: "UNASSIGNED — STICK & SCAN",
            qrPayload: "https://mlahfna.ma/scan/ITM-2026-00001-9F4A2C8B",
          },
        ];

  items.forEach((label, index) => {
    const slotInPage = index % labelsPerPage;
    if (index > 0 && slotInPage === 0) {
      doc.addPage([format.pageWidthMm, format.pageHeightMm], orientation);
    }

    const col = slotInPage % format.cols;
    const row = Math.floor(slotInPage / format.cols);

    const xMm =
      format.marginLeftMm + col * (format.labelWidthMm + format.gapXMm);
    const yMm =
      format.marginTopMm + row * (format.labelHeightMm + format.gapYMm);

    const wMm = format.labelWidthMm;
    const hMm = format.labelHeightMm;

    // 1. Optional faint millimeter cut/alignment guide border
    if (showCutGuides) {
      doc.setDrawColor(200, 208, 218);
      doc.setLineWidth(0.15);
      doc.roundedRect(xMm, yMm, wMm, hMm, 1.2, 1.2, "S");
    }

    const padMm = hMm >= 100 ? 4.0 : 2.2;
    let currentY = yMm + padMm;

    // 2. Render Company Logo Header if enabled
    if (activeSet.has("COMPANY_LOGO")) {
      doc.setFillColor(15, 23, 42);
      const headerHeight = hMm >= 100 ? 8.0 : 4.2;
      doc.rect(xMm + 1, currentY - 0.5, wMm - 2, headerHeight, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(hMm >= 100 ? 9.5 : 5.6);
      doc.text(
        `${companyTitle}  •  ${label.type}`,
        xMm + 2.5,
        currentY + (hMm >= 100 ? 4.8 : 2.3)
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(hMm >= 100 ? 7.5 : 4.6);
      doc.text(
        label.status,
        xMm + wMm - 2.5,
        currentY + (hMm >= 100 ? 4.8 : 2.3),
        { align: "right" }
      );

      currentY += headerHeight + (hMm >= 100 ? 3.5 : 1.5);
    }

    // 3. Body Zone: QR Code on left + Product Name & 1D Barcode on right
    const qrSideMm = activeSet.has("QR_CODE")
      ? Math.min(wMm * 0.34, hMm - (currentY - yMm) - (activeSet.has("SERIAL_NUMBER") ? 5.2 : 2.0))
      : 0;

    if (activeSet.has("QR_CODE") && qrSideMm > 4) {
      const matrix = computeDeterministicQrMatrix(label.qrPayload, 21);
      const cellMm = qrSideMm / 21;
      const qrX = xMm + padMm;
      const qrY = currentY;

      doc.setFillColor(15, 23, 42);
      for (let r = 0; r < 21; r++) {
        for (let c = 0; c < 21; c++) {
          if (matrix[r][c]) {
            doc.rect(
              qrX + c * cellMm,
              qrY + r * cellMm,
              cellMm + 0.04,
              cellMm + 0.04,
              "F"
            );
          }
        }
      }
    }

    const rightStartX =
      activeSet.has("QR_CODE") && qrSideMm > 4
        ? xMm + padMm + qrSideMm + 2.2
        : xMm + padMm;
    const rightAvailW = xMm + wMm - rightStartX - padMm;
    let rightY = currentY + (hMm >= 100 ? 4.0 : 2.2);

    // 4. Product Name / Assignment Placeholder
    if (activeSet.has("PRODUCT_NAME") && rightAvailW > 8) {
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(hMm >= 100 ? 10 : 6.0);
      const rawTitle =
        label.productName && !/[^\x00-\x7F]/.test(label.productName)
          ? label.productName
          : label.status === "ASSIGNED"
          ? `ASSIGNED SKU (${label.serialNumber})`
          : `UNASSIGNED ${label.type} — STICK & SCAN`;
      const clipped = rawTitle.slice(0, hMm >= 100 ? 36 : 26);
      doc.text(clipped, rightStartX, rightY);
      rightY += hMm >= 100 ? 5.5 : 2.8;
    }

    // 5. 1D Code-128 Linear Barcode
    if (activeSet.has("BARCODE") && rightAvailW > 10) {
      const bars = computeDeterministicBarcodeBars(label.code);
      const totalUnits = bars.reduce((acc, v) => acc + v, 0);
      const barMaxW = Math.min(rightAvailW, wMm * 0.58);
      const unitW = barMaxW / totalUnits;
      const barH = hMm >= 100 ? 18.0 : Math.min(8.2, hMm * 0.25);

      doc.setFillColor(15, 23, 42);
      let cursorBarX = rightStartX;
      for (let i = 0; i < bars.length; i++) {
        const bw = bars[i] * unitW;
        if (i % 2 === 0) {
          doc.rect(cursorBarX, rightY, bw, barH, "F");
        }
        cursorBarX += bw;
      }
      rightY += barH + (hMm >= 100 ? 4.5 : 2.2);
    }

    // 6. Footer Serial Number & High-Entropy Code
    if (activeSet.has("SERIAL_NUMBER")) {
      doc.setTextColor(51, 65, 85);
      doc.setFont("courier", "bold");
      doc.setFontSize(hMm >= 100 ? 8.5 : 5.2);
      const footerY = yMm + hMm - (hMm >= 100 ? 4.0 : 1.8);
      doc.text(
        `SN: ${label.code}`,
        xMm + padMm,
        footerY
      );
    }
  });

  return doc;
}
