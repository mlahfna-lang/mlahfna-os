import { NextResponse } from "next/server";
import {
  ensureWickedLogicSeedDataAction,
  runRedTeamAnomalyDetectionCron,
} from "@/actions/wicked-logic.actions";

export async function GET() {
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

export async function POST() {
  return GET();
}
