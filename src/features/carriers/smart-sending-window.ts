export interface SmartSendingWindowConfig {
  startHour: number; // default 8
  startMinute: number; // default 30
  endHour: number; // default 21
  endMinute: number; // default 0
  timeZone: string; // "Africa/Casablanca"
}

export const DEFAULT_SMART_SENDING_WINDOW: SmartSendingWindowConfig = {
  startHour: 8,
  startMinute: 30,
  endHour: 21,
  endMinute: 0,
  timeZone: "Africa/Casablanca",
};

export type OutboundMessageKind =
  | "AUTO_LIVRE"
  | "DUAL_COURIER_ALERT"
  | "DUAL_CLIENT_PHONE"
  | "QR_RAMASSAGE";

export interface OutboundDispatchDecision {
  decision: "SEND_NOW" | "QUEUED_FOR_NEXT_0830";
  moroccoLocalTime: string; // HH:mm
  scheduledDispatchIso: string;
  reasonAr: string;
}

function getMoroccoHourMinute(
  date: Date,
  timeZone: string
): { hour: number; minute: number; yyyy: number; mm: number; dd: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? "0");
  return {
    yyyy: get("year"),
    mm: get("month"),
    dd: get("day"),
    hour: get("hour") === 24 ? 0 : get("hour"),
    minute: get("minute"),
  };
}

/**
 * Smart Sending Window Guardrail (default 08:30–21:00 Morocco time):
 * - Instant `AUTO_LIVRE` messages ALWAYS send immediately upon real-time delivery confirmation.
 * - Transit QR updates & Dual Courier/Customer alerts outside 08:30–21:00 are automatically
 *   queued for 08:30 the next morning Morocco time.
 */
export function evaluateOutboundDispatch(
  kind: OutboundMessageKind,
  now: Date = new Date(),
  config: SmartSendingWindowConfig = DEFAULT_SMART_SENDING_WINDOW
): OutboundDispatchDecision {
  const local = getMoroccoHourMinute(now, config.timeZone);
  const hhmm = `${String(local.hour).padStart(2, "0")}:${String(local.minute).padStart(2, "0")}`;

  if (kind === "AUTO_LIVRE") {
    return {
      decision: "SEND_NOW",
      moroccoLocalTime: hhmm,
      scheduledDispatchIso: now.toISOString(),
      reasonAr: "إشعار Livré فوري عند تأكيد التسليم الحقيقي (مع قفل delivered_notification_sent_at).",
    };
  }

  const currentMins = local.hour * 60 + local.minute;
  const startMins = config.startHour * 60 + config.startMinute;
  const endMins = config.endHour * 60 + config.endMinute;

  if (currentMins >= startMins && currentMins <= endMins) {
    return {
      decision: "SEND_NOW",
      moroccoLocalTime: hhmm,
      scheduledDispatchIso: now.toISOString(),
      reasonAr: `ضمن ساعات الإرسال الذكية (${String(config.startHour).padStart(2, "0")}:${String(config.startMinute).padStart(2, "0")}–${String(config.endHour).padStart(2, "0")}:${String(config.endMinute).padStart(2, "0")} توقيت المغرب).`,
    };
  }

  // Compute next 08:30 Morocco time (UTC+1 standard)
  const targetDate = new Date(now.getTime());
  if (currentMins > endMins) {
    targetDate.setUTCDate(targetDate.getUTCDate() + 1);
  }
  const yyyy = targetDate.getUTCFullYear();
  const mm = String(targetDate.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(targetDate.getUTCDate()).padStart(2, "0");
  const scheduledDispatchIso = `${yyyy}-${mm}-${dd}T07:30:00.000Z`; // 08:30 Africa/Casablanca (UTC+1)

  return {
    decision: "QUEUED_FOR_NEXT_0830",
    moroccoLocalTime: hhmm,
    scheduledDispatchIso,
    reasonAr: `خارج ساعات الإرسال الذكية (${hhmm}) — تم جدولة الإرسال تلقائياً على الساعة 08:30 صباحاً بتوقيت المغرب.`,
  };
}
