import { NextResponse } from "next/server";
import {
  aiOrderCaptureSchema,
  captureAiOrder,
  OrderCaptureError,
} from "@/lib/ai/order-capture";

/**
 * POST /api/ai-agent/orders
 * Finalizes an AI-agent conversation into a CRM order (6 mandatory fields + items).
 */
export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Malformed JSON payload" }, { status: 400 });
  }

  const parsed = aiOrderCaptureSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues.map((i) => i.message).join(" • ") },
      { status: 400 }
    );
  }

  try {
    const data = await captureAiOrder(parsed.data);
    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderCaptureError) {
      return NextResponse.json({ success: false, error: err.message }, { status: 422 });
    }
    console.error("[POST /api/ai-agent/orders]:", err);
    return NextResponse.json(
      { success: false, error: "تعذر تسجيل الطلبية فـ CRM. عاود المحاولة." },
      { status: 500 }
    );
  }
}
