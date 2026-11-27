import { describe, expect, it } from "vitest";
import {
  enforceNoBarcodeNoStoreGate,
  generateBrandIsolatedSkuAndLotQr,
  isValidEan13,
  verifyContainerPdfVaultDocument,
} from "../supreme-brand-barcode-vault";
import {
  evaluateFiveMinuteCarrierPoll,
  processLiveQrScanStationEvent,
  reconcileBankVirementPdf,
} from "../../colis/supreme-orders-virement-engine";
import { NAVIGATION_PILLARS } from "@/components/layout/FloatingSidebar";

describe("Supreme Constitution v5.0 — Wave 1, 2 & 3 Verification", () => {
  it("Wave 1: exposes all core pillars (including separated Sourcing & Usine) in the Dual-Rail Sidebar", () => {
    expect(NAVIGATION_PILLARS.length).toBeGreaterThanOrEqual(10);
    expect(NAVIGATION_PILLARS[0]?.href).toBe("/dashboard");
    expect(NAVIGATION_PILLARS.every((p) => p.label.ar && p.label.fr && p.label.en)).toBe(
      true
    );
  });

  it("Wave 2: generates valid GS1 EAN-13, isolated SKU, Lot QR & enforces No-Barcode = No-Store", () => {
    const bundle = generateBrandIsolatedSkuAndLotQr({
      brandCode: "MUQAM",
      subCategoryCode: "PFM",
      tagCode: "OUD",
      sequence: 42,
      lotBatchCode: "LOT-2026-11",
      warehouseCode: "WH-CASA",
    });

    expect(bundle.sku).toBe("MUQ-PFM-OUD-0042");
    expect(isValidEan13(bundle.ean13)).toBe(true);
    expect(bundle.lotQrPayload).toContain("MUQAM|MUQ-PFM-OUD-0042");
    expect(bundle.zebraZpl58x38).toContain("^PW464");

    const allowed = enforceNoBarcodeNoStoreGate({
      storeBrandCode: "MUQAM",
      productBrandCode: "MUQAM",
      ean13: bundle.ean13,
      lotQrPayload: bundle.lotQrPayload,
      sellableQty: 15,
    });
    expect(allowed.allowed).toBe(true);

    const crossBrandBlocked = enforceNoBarcodeNoStoreGate({
      storeBrandCode: "DOU",
      productBrandCode: "MUQAM",
      ean13: bundle.ean13,
      lotQrPayload: bundle.lotQrPayload,
      sellableQty: 15,
    });
    expect(crossBrandBlocked.allowed).toBe(false);
    expect(crossBrandBlocked.reasonCode).toBe("CROSS_BRAND_ISOLATION_VIOLATION");

    const noBarcodeBlocked = enforceNoBarcodeNoStoreGate({
      storeBrandCode: "MUQAM",
      productBrandCode: "MUQAM",
      ean13: "123",
      lotQrPayload: bundle.lotQrPayload,
      sellableQty: 15,
    });
    expect(noBarcodeBlocked.allowed).toBe(false);
    expect(noBarcodeBlocked.reasonCode).toBe("MISSING_OR_INVALID_EAN13");
  });

  it("Wave 2: verifies Server PDF Vault SHA-256 for PortNet/BADR/EI/CoC/SWIFT", () => {
    const valid = verifyContainerPdfVaultDocument({
      id: "doc-1",
      containerId: "MSCU-849201-4",
      docType: "PORTNET",
      fileName: "DUM-88412.pdf",
      storageKey: "vault/containers/MSCU-849201-4/DUM-88412.pdf",
      sha256Hex: "a".repeat(64),
      referenceCode: "PN-TNG-2026-88412",
      verifiedByAudit: true,
      verifiedAtIso: "2026-11-24T07:00:00Z",
    });
    expect(valid.valid).toBe(true);
  });

  it("Wave 3: enforces Anti-Double-Scan lock, Visual Return Photo, 5m Carrier Poll & Bank Virement PDF reconciliation", () => {
    const lockSet = new Set<string>();
    const first = processLiveQrScanStationEvent({
      unifiedCode: "MLH-2026-4102",
      scannedBarcodeOrQr: "6111020000421",
      mode: "PACK_OUTBOUND",
      operatorId: "op-1",
      recentScanKeys: lockSet,
    });
    expect(first.success).toBe(true);

    const duplicate = processLiveQrScanStationEvent({
      unifiedCode: "MLH-2026-4102",
      scannedBarcodeOrQr: "6111020000421",
      mode: "PACK_OUTBOUND",
      operatorId: "op-1",
      recentScanKeys: lockSet,
    });
    expect(duplicate.success).toBe(false);
    expect(duplicate.status).toBe("ANTI_DOUBLE_SCAN_LOCKED");

    const retourNoPhoto = processLiveQrScanStationEvent({
      unifiedCode: "MLH-2026-4106",
      scannedBarcodeOrQr: "6111050000099",
      mode: "RETOUR_INSPECTION",
      operatorId: "op-1",
      recentScanKeys: lockSet,
    });
    expect(retourNoPhoto.success).toBe(false);
    expect(retourNoPhoto.status).toBe("VISUAL_RETURN_PHOTO_REQUIRED");

    const virementReport = reconcileBankVirementPdf(
      [
        {
          bankName: "CIH_BANK",
          virementRef: "VIR-99812",
          orderCode: "MLH-2026-4105",
          creditedMad: 1290,
          valueDateIso: "2026-11-24",
        },
        {
          bankName: "ATTIJARIWAFA",
          virementRef: "VIR-99813",
          orderCode: "MLH-2026-4109",
          creditedMad: 800,
          valueDateIso: "2026-11-24",
        },
      ],
      [
        { unifiedCode: "MLH-2026-4105", expectedNetMad: 1290 },
        { unifiedCode: "MLH-2026-4109", expectedNetMad: 850 },
      ]
    );
    expect(virementReport.matchedCodes).toEqual(["MLH-2026-4105"]);
    expect(virementReport.discrepancies).toHaveLength(1);
    expect(virementReport.discrepancies[0]?.deltaMad).toBe(-50);

    const alerts = evaluateFiveMinuteCarrierPoll([
      {
        unifiedCode: "MLH-2026-4102",
        carrier: "OZON_EXPRESS",
        custodyStatus: "FI_AL_GHAYEB",
        hoursInGhayeb: 52,
        courierPhone: "0667445566",
      },
    ]);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]?.escalate).toBe(true);
    expect(alerts[0]?.alertMessage).toContain("🚨🚨");
  });
});
