import { NextResponse } from "next/server";
import {
  routerInputSchema,
  routeBrandAiMessage,
} from "@/lib/ai/brand-agent-router";

export async function GET() {
  return NextResponse.json({
    success: true,
    service: "Mlahfna Holding OS — Omnichannel Brand AI Router API",
    channels: ["WHATSAPP", "INSTAGRAM", "FACEBOOK", "TIKTOK"],
    status: "READY",
  });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = routerInputSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid AI router payload",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const result = await routeBrandAiMessage(parsed.data);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal error in Brand AI Router" },
      { status: 500 }
    );
  }
}
