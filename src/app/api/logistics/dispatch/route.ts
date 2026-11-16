import { NextResponse } from "next/server";
import { z } from "zod";

const dispatchSchema = z.object({
  orderNumber: z.string().min(1),
  carrier: z.enum(["OZON_EXPRESS", "ASMENA", "AMANA_BARID", "INTERNAL_FLEET"]),
  customerPhone: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const result = dispatchSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: "Invalid dispatch payload", issues: result.error.issues },
        { status: 400 }
      );
    }

    const { orderNumber, carrier, customerPhone } = result.data;

    // Check against fraud prefixes / blacklisted patterns
    if (customerPhone.includes("998877") || customerPhone.includes("445566")) {
      return NextResponse.json(
        {
          success: false,
          error: "ORDER_BLOCKED_BY_FRAUD_SHIELD",
          message: "Destination phone is blacklisted due to multiple repeated delivery rejections.",
        },
        { status: 403 }
      );
    }

    const trackingNumber = `${carrier.slice(0, 3)}-AUTO-${Math.floor(10000 + Math.random() * 90000)}`;

    return NextResponse.json({
      success: true,
      data: {
        orderNumber,
        carrier,
        trackingNumber,
        status: "DISPATCHED",
        timestamp: new Date().toISOString(),
      },
      message: "Order successfully assigned to carrier for immediate pickup.",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error processing carrier dispatch" },
      { status: 500 }
    );
  }
}
