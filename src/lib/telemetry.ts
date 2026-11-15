import { z } from "zod";

export const TelemetryLevelSchema = z.enum(["INFO", "WARN", "ERROR", "SECURITY"]);
export type TelemetryLevel = z.infer<typeof TelemetryLevelSchema>;

export const SpanAttributesSchema = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.boolean(), z.null()])
);
export type SpanAttributes = z.infer<typeof SpanAttributesSchema>;

export type TelemetrySpan = {
  traceId: string;
  spanId: string;
  operation: string;
  startedAt: number;
  attributes: SpanAttributes;
  setAttribute: (key: string, value: string | number | boolean | null) => void;
};

const SENSITIVE_KEYS = /password|secret|token|authorization|hash/i;

function generateHexId(bytes: number): string {
  const array = new Uint8Array(bytes);
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(array);
  } else {
    for (let i = 0; i < bytes; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

function sanitizeAttributes(attrs: SpanAttributes): SpanAttributes {
  const sanitized: SpanAttributes = {};
  for (const [k, v] of Object.entries(attrs)) {
    sanitized[k] = SENSITIVE_KEYS.test(k) ? "[REDACTED]" : v;
  }
  return sanitized;
}

export function logTelemetry(
  level: TelemetryLevel,
  operation: string,
  message: string,
  attributes: SpanAttributes = {}
): void {
  const payload = {
    timestamp: new Date().toISOString(),
    service: "mlahfna-os",
    level,
    operation,
    message,
    attributes: sanitizeAttributes(attributes),
  };

  if (level === "ERROR" || level === "SECURITY") {
    console.error(JSON.stringify(payload));
  } else if (level === "WARN") {
    console.warn(JSON.stringify(payload));
  } else {
    console.info(JSON.stringify(payload));
  }
}

export async function withSpan<T>(
  operation: string,
  fn: (span: TelemetrySpan) => Promise<T>,
  initialAttributes: SpanAttributes = {}
): Promise<T> {
  const traceId = generateHexId(16);
  const spanId = generateHexId(8);
  const startedAt = performance.now();
  const attributes: SpanAttributes = { ...initialAttributes };

  const span: TelemetrySpan = {
    traceId,
    spanId,
    operation,
    startedAt,
    attributes,
    setAttribute(key, value) {
      attributes[key] = value;
    },
  };

  try {
    const result = await fn(span);
    const durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
    logTelemetry("INFO", operation, "Span completed", {
      ...attributes,
      traceId,
      spanId,
      durationMs,
      status: "OK",
    });
    return result;
  } catch (error) {
    const durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    logTelemetry("ERROR", operation, "Span failed", {
      ...attributes,
      traceId,
      spanId,
      durationMs,
      status: "ERROR",
      error: errorMessage,
    });
    throw error;
  }
}
