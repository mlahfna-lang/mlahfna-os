import { z } from "zod";
import { logTelemetry } from "@/lib/telemetry";

export const QuantumEventTypeSchema = z.enum([
  "BATCH_INTAKE_REGISTERED",
  "STAGE_TRANSITION_COMMITTED",
  "QUALITY_GATE_EVALUATED",
  "IOT_GEOFENCE_PING",
  "WARRANTY_ISSUED",
  "POST_SALE_RMA_CREATED",
]);
export type QuantumEventType = z.infer<typeof QuantumEventTypeSchema>;

export const QuantumDomainEventSchema = z.object({
  eventId: z.string(),
  eventType: QuantumEventTypeSchema,
  batchCode: z.string(),
  stage: z.string(),
  cgncJournalImpact: z.string().optional(),
  occurredAt: z.string(),
  metadata: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.null()])
  ),
});
export type QuantumDomainEvent = z.infer<typeof QuantumDomainEventSchema>;

type EventSubscriber = (event: QuantumDomainEvent) => void;

const subscribers: EventSubscriber[] = [];
const recentEventsRingBuffer: QuantumDomainEvent[] = [];
const MAX_BUFFER = 50;

export function subscribeQuantumEvents(fn: EventSubscriber): () => void {
  subscribers.push(fn);
  return () => {
    const idx = subscribers.indexOf(fn);
    if (idx >= 0) {
      subscribers.splice(idx, 1);
    }
  };
}

export function emitQuantumEvent(
  input: Omit<QuantumDomainEvent, "eventId" | "occurredAt">
): QuantumDomainEvent {
  const event: QuantumDomainEvent = {
    ...input,
    eventId: `EVT-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`,
    occurredAt: new Date().toISOString(),
  };

  recentEventsRingBuffer.unshift(event);
  if (recentEventsRingBuffer.length > MAX_BUFFER) {
    recentEventsRingBuffer.pop();
  }

  logTelemetry("INFO", `quantum.event.${event.eventType}`, "Domain event emitted", {
    eventId: event.eventId,
    batchCode: event.batchCode,
    stage: event.stage,
    cgncJournalImpact: event.cgncJournalImpact ?? "NONE",
  });

  for (const sub of subscribers) {
    try {
      sub(event);
    } catch {
      // Isolate subscriber errors
    }
  }

  return event;
}

export function getRecentQuantumEvents(): readonly QuantumDomainEvent[] {
  return recentEventsRingBuffer;
}
