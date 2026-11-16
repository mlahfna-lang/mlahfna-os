import { NextResponse } from "next/server";
import { z } from "zod";

const calculateCommissionsSchema = z.object({
  agentMatricule: z.string().min(3),
  deliveredOrdersCount: z.number().int().nonnegative(),
  commissionRateMad: z.number().positive().default(7.50),
});

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      fiscalYear: 2025,
      country: "Morocco",
      socialRules: {
        cnssEmployeeRate: 0.0448,
        cnssMonthlyCeilingMad: 6000,
        amoEmployeeRate: 0.0226,
        professionalExpensesRate: 0.35,
        professionalExpensesCeilingMad: 2916.67,
        irBracketsCount: 6,
      },
      trackingCommissionRules: {
        condition: "Order status must be strictly 'Livré' (Delivered). Cancelled and returned orders earn 0.00 MAD.",
        standardRateMad: 7.50,
      },
    },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = calculateCommissionsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { agentMatricule, deliveredOrdersCount, commissionRateMad } = parsed.data;
    const totalCommissionMad = deliveredOrdersCount * commissionRateMad;

    return NextResponse.json({
      success: true,
      data: {
        agentMatricule,
        eligibleOrdersCount: deliveredOrdersCount,
        commissionRateMad,
        totalCommissionMad: Number(totalCommissionMad.toFixed(2)),
        currency: "MAD",
        computedAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error calculating payroll commission" },
      { status: 500 }
    );
  }
}
