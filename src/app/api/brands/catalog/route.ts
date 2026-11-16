import { NextResponse } from "next/server";
import { z } from "zod";

const updateSkuSchema = z.object({
  brandId: z.enum(["mlahfna", "le-reem", "sabr", "arzi", "muqam", "dou", "cervid"]),
  sku: z.string().min(3),
  wholesalePriceMad: z.number().positive(),
  retailPriceMad: z.number().positive(),
  stockAvailableUnits: z.number().int().nonnegative().optional(),
});

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      timestamp: new Date().toISOString(),
      holding: "MLAHFNA SARL AU",
      brandsCount: 7,
      currencies: "MAD",
      catalogs: [
        {
          brandId: "mlahfna",
          name: "MLAHFNA",
          skus: [
            { sku: "MLH-GHZ-50", name: "Ghaz Ghlid", wholesale: 50, retail: 70, dims: "4.50m x 1.50m", minWholesale: 10 },
            { sku: "MLH-TRK-60", name: "Turkish 3D", wholesale: 60, retail: 80, dims: "4.50m x 1.50m", minWholesale: 10 },
            { sku: "MLH-MHJ-70", name: "Al-Mehjer", wholesale: 70, retail: 90, dims: "4.50m x 1.50m", minWholesale: 10 },
          ],
        },
        {
          brandId: "muqam",
          name: "MUQAM",
          skus: [
            { sku: "MQM-SLH-550", name: "Selham Sans Capuche (Royal Gulf Cut)", wholesale: 380, retail: 550, shipping: "Included" },
            { sku: "MQM-SWT-199", name: "Pull Jacquard (Pack de 5)", wholesale: 120, retail: 199, shipping: "Free Delivery" },
          ],
        },
      ],
    },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = updateSkuSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Pricing and inventory updated for SKU ${parsed.data.sku} under ${parsed.data.brandId}`,
      data: parsed.data,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error processing catalog update" },
      { status: 500 }
    );
  }
}
