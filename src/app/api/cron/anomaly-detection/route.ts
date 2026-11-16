import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ensureWickedLogicSeedDataAction,
  runRedTeamAnomalyDetectionCron,
} from "@/features/audit/actions";

const CronTriggerQuerySchema = z.object({
  key: z.string().optional(),
  force: z.enum(["true", "false", "1", "0"]).optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = CronTriggerQuerySchema.safeParse(
    Object.fromEntries(searchParams.entries())
  );
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid cron query parameters" },
      { status: 400 }
    );
  }

  await ensureWickedLogicSeedDataAction();
  const result = await runRedTeamAnomalyDetectionCron();

  if (!result.success) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    schedule: "0 2 * * * (Daily Red Team Anti-Fraud Scan)",
    ...result.data,
  });
}

export async function POST(request: NextRequest) {
  return GET(request);
}
