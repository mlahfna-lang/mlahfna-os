import { describe, expect, it } from "vitest";
import {
  computeDeterministicBarcodeBars,
  computeDeterministicQrMatrix,
  DEFAULT_DESIGNER_ELEMENTS,
  generateUniqueLabelBatchDescriptors,
  generateUniqueLabelCodes,
  generateZplBatchStream,
  generateZplForSingleLabel,
  LABEL_SHEET_FORMATS,
} from "@/features/labels/lib/label-engine";
import { generateLabelsPdfDocument } from "@/features/labels/lib/label-pdf-printer";
import {
  AssignScannedLabelInputSchema,
  GenerateLabelBatchInputSchema,
} from "@/features/labels/schemas";

describe("In-House Label Generation & Printing Engine (Phase 7.5)", () => {
  it("generates 10,000 strictly unique ITEM label codes and cryptographic UUIDs with zero collisions", () => {
    const batch = generateUniqueLabelBatchDescriptors({
      type: "ITEM",
      quantity: 10_000,
      startSequence: 1,
      year: 2026,
    });

    expect(batch).toHaveLength(10_000);

    const uniqueCodes = new Set(batch.map((item) => item.code));
    const uniqueCryptoUuids = new Set(batch.map((item) => item.cryptoUuid));
    const uniqueQrPayloads = new Set(batch.map((item) => item.qrPayload));

    expect(uniqueCodes.size).toBe(10_000);
    expect(uniqueCryptoUuids.size).toBe(10_000);
    expect(uniqueQrPayloads.size).toBe(10_000);

    // First and last items follow exact prefix convention (e.g., ITM-2026-00001-...)
    expect(batch[0]?.serialNumber).toBe("ITM-2026-00001");
    expect(batch[0]?.code).toMatch(/^ITM-2026-00001-[0-9A-F]{8}$/);
    expect(batch[0]?.status).toBe("UNASSIGNED");
    expect(batch[9999]?.serialNumber).toBe("ITM-2026-10000");
    expect(batch[9999]?.code).toMatch(/^ITM-2026-10000-[0-9A-F]{8}$/);
  });

  it("generates 10,000 strictly unique CARTON codes even when called with identical sequence numbers", () => {
    const cartonCodes = generateUniqueLabelCodes("CARTON", 10_000, 1);
    expect(cartonCodes).toHaveLength(10_000);

    const codeSet = new Set(cartonCodes);
    expect(codeSet.size).toBe(10_000);
    expect(cartonCodes[0]).toMatch(/^CRT-2026-00001-[0-9A-F]{8}$/);
  });

  it("produces industrial ZPL II thermal printer commands with QR (^BQN) and Code-128 (^BCN)", () => {
    const sample = generateUniqueLabelBatchDescriptors({
      type: "CARTON",
      quantity: 2,
      sheetFormat: "THERMAL_50X30",
    });

    const singleZpl = generateZplForSingleLabel({
      ...sample[0]!,
      sheetFormat: "THERMAL_50X30",
      elements: DEFAULT_DESIGNER_ELEMENTS,
    });

    expect(singleZpl).toContain("^XA");
    expect(singleZpl).toContain("^BQN,2,4");
    expect(singleZpl).toContain("^BCN,36,N,N,N");
    expect(singleZpl).toContain(sample[0]!.code);
    expect(singleZpl).toContain("^XZ");

    const batchZpl = generateZplBatchStream(
      sample,
      "THERMAL_50X30",
      DEFAULT_DESIGNER_ELEMENTS
    );
    expect(batchZpl.split("^XA").length - 1).toBe(2);
  });

  it("computes deterministic 21x21 QR matrices and 1D barcode bars", () => {
    const matrix1 = computeDeterministicQrMatrix(
      "https://mlahfna.ma/scan/ITM-2026-00001",
      21
    );
    const matrix2 = computeDeterministicQrMatrix(
      "https://mlahfna.ma/scan/ITM-2026-00002",
      21
    );

    expect(matrix1).toHaveLength(21);
    expect(matrix1[0]).toHaveLength(21);
    // Top-left finder pattern corner must be solid true
    expect(matrix1[0]?.[0]).toBe(true);
    expect(matrix1[0]?.[6]).toBe(true);
    expect(matrix1[6]?.[0]).toBe(true);
    expect(matrix1).not.toEqual(matrix2);

    const bars = computeDeterministicBarcodeBars("ITM-2026-00001-ABCDEF12");
    expect(bars.length).toBeGreaterThan(20);
  });

  it("generates exact millimeter A4 PDF grid (210x297mm) and paginates Avery 3x8 sheets", () => {
    const labels = generateUniqueLabelBatchDescriptors({
      type: "ITEM",
      quantity: 25, // 24 on page 1 + 1 on page 2 for AVERY_A4_3X8
      sheetFormat: "AVERY_A4_3X8",
    });

    const doc = generateLabelsPdfDocument({
      labels,
      sheetFormat: "AVERY_A4_3X8",
      elements: DEFAULT_DESIGNER_ELEMENTS,
    });

    expect(doc.getNumberOfPages()).toBe(2);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    expect(Math.round(pageWidth)).toBe(LABEL_SHEET_FORMATS.AVERY_A4_3X8.pageWidthMm);
    expect(Math.round(pageHeight)).toBe(LABEL_SHEET_FORMATS.AVERY_A4_3X8.pageHeightMm);
  });

  it("validates GenerateLabelBatchInputSchema and AssignScannedLabelInputSchema", () => {
    const validGen = GenerateLabelBatchInputSchema.safeParse({
      type: "ITEM",
      quantity: 48,
      sheetFormat: "AVERY_A4_3X8",
    });
    expect(validGen.success).toBe(true);

    const invalidGen = GenerateLabelBatchInputSchema.safeParse({
      type: "ITEM",
      quantity: 0,
    });
    expect(invalidGen.success).toBe(false);

    const validAssign = AssignScannedLabelInputSchema.safeParse({
      code: "ITM-2026-00001-9F4A2C8B",
      targetType: "PRODUCT",
      productId: "prod_1",
      locationName: "مستودع عين السبع — الدار البيضاء",
    });
    expect(validAssign.success).toBe(true);
  });
});
