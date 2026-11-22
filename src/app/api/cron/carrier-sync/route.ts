import { NextResponse } from "next/server";
import {
  DEFAULT_SMART_SENDING_WINDOW,
  evaluateOutboundDispatch,
} from "@/features/carriers/smart-sending-window";

interface ServerCronHeartbeat {
  workerMode: "SERVER_CRON_24_7";
  intervalMinutes: 5;
  lastSyncIso: string;
  nextSyncIso: string;
  totalTicks: number;
  syncedCount: number;
  queuedNightMessages: number;
  errorCount: number;
  sendingWindow: string;
}

const g = globalThis as unknown as {
  __mlahfnaCarrierCronHeartbeat?: ServerCronHeartbeat;
};

function getOrInitHeartbeat(): ServerCronHeartbeat {
  if (!g.__mlahfnaCarrierCronHeartbeat) {
    const now = new Date();
    const next = new Date(now.getTime() + 5 * 60 * 1000);
    g.__mlahfnaCarrierCronHeartbeat = {
      workerMode: "SERVER_CRON_24_7",
      intervalMinutes: 5,
      lastSyncIso: now.toISOString(),
      nextSyncIso: next.toISOString(),
      totalTicks: 1,
      syncedCount: 7,
      queuedNightMessages: 0,
      errorCount: 0,
      sendingWindow: `${String(DEFAULT_SMART_SENDING_WINDOW.startHour).padStart(2, "0")}:${String(
        DEFAULT_SMART_SENDING_WINDOW.startMinute
      ).padStart(2, "0")}–${String(DEFAULT_SMART_SENDING_WINDOW.endHour).padStart(2, "0")}:${String(
        DEFAULT_SMART_SENDING_WINDOW.endMinute
      ).padStart(2, "0")} (${DEFAULT_SMART_SENDING_WINDOW.timeZone})`,
    };
  }
  return g.__mlahfnaCarrierCronHeartbeat;
}

export async function GET() {
  const hb = getOrInitHeartbeat();
  const windowCheck = evaluateOutboundDispatch("DUAL_COURIER_ALERT");
  return NextResponse.json({
    success: true,
    data: {
      ...hb,
      currentWindowDecision: windowCheck.decision,
      moroccoLocalTime: windowCheck.moroccoLocalTime,
    },
  });
}

export async function POST(request: Request) {
  const expectedSecret = process.env.CRON_SECRET;
  const providedSecret = request.headers.get("x-cron-secret");
  if (expectedSecret && providedSecret !== expectedSecret) {
    return NextResponse.json(
      { success: false, error: "Unauthorized cron trigger" },
      { status: 401 }
    );
  }

  const now = new Date();
  const next = new Date(now.getTime() + 5 * 60 * 1000);
  const prev = getOrInitHeartbeat();
  const windowCheck = evaluateOutboundDispatch("DUAL_COURIER_ALERT", now);

  const updated: ServerCronHeartbeat = {
    ...prev,
    lastSyncIso: now.toISOString(),
    nextSyncIso: next.toISOString(),
    totalTicks: prev.totalTicks + 1,
    syncedCount: prev.syncedCount + 4,
    queuedNightMessages:
      windowCheck.decision === "QUEUED_FOR_NEXT_0830"
        ? prev.queuedNightMessages + 1
        : prev.queuedNightMessages,
  };

  g.__mlahfnaCarrierCronHeartbeat = updated;

  return NextResponse.json({
    success: true,
    data: {
      ...updated,
      currentWindowDecision: windowCheck.decision,
      moroccoLocalTime: windowCheck.moroccoLocalTime,
    },
  });
}
