import { NextResponse } from "next/server";
import {
  expireStaleReservations,
  INITIAL_BRAND_CATALOG_METADATA,
  INITIAL_BRAND_PDF_HISTORY,
  INITIAL_STOCK_BALANCES,
  runHourlyBrandPdfCatalogCycle,
  type BrandShortCode,
} from "@/features/inventory-catalog/master-wms-catalog-engine";

export async function POST(request: Request) {
  try {
    let targetBrandCode: BrandShortCode | undefined;
    try {
      const body = (await request.json()) as { brandCode?: BrandShortCode };
      if (body?.brandCode) {
        targetBrandCode = body.brandCode;
      }
    } catch {
      // Optional JSON body
    }

    const reservationCleanup = expireStaleReservations({
      balances: INITIAL_STOCK_BALANCES,
      reservations: [],
      now: new Date(),
    });

    const cycle = runHourlyBrandPdfCatalogCycle({
      brands: INITIAL_BRAND_CATALOG_METADATA,
      balances: reservationCleanup.updatedBalances,
      pdfHistory: INITIAL_BRAND_PDF_HISTORY,
      targetBrandCode,
      now: new Date(),
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          generatedCount: cycle.generatedCount,
          supersededDeletedKeys: cycle.supersededDeletedKeys,
          expiredReservationsReleased: reservationCleanup.expiredCount,
          brands: cycle.updatedBrands,
          activePdfs: cycle.updatedPdfHistory.filter((p) => p.status === "ACTIVE"),
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Hourly brand PDF catalog generation failed",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return POST(request);
}
