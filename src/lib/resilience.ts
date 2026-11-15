import { z } from "zod";
import { logTelemetry } from "@/lib/telemetry";

export const CircuitStateSchema = z.enum(["CLOSED", "OPEN", "HALF_OPEN"]);
export type CircuitState = z.infer<typeof CircuitStateSchema>;

export const ResilienceOptionsSchema = z.object({
  operationName: z.string().min(1),
  maxRetries: z.number().int().min(0).max(5).default(2),
  baseDelayMs: z.number().int().min(20).max(5000).default(120),
  timeoutMs: z.number().int().min(500).max(30000).default(5000),
  failureThreshold: z.number().int().min(1).max(20).default(5),
  resetTimeoutMs: z.number().int().min(1000).max(120000).default(15000),
});
export type ResilienceOptions = z.input<typeof ResilienceOptionsSchema>;

type CircuitBreakerRecord = {
  state: CircuitState;
  failures: number;
  lastFailureAt: number;
};

const circuits = new Map<string, CircuitBreakerRecord>();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, opName: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`[Timeout] Operation "${opName}" exceeded ${timeoutMs}ms`));
    }, timeoutMs);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((err: unknown) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function withResilience<T>(
  options: ResilienceOptions,
  task: () => Promise<T>
): Promise<T> {
  const config = ResilienceOptionsSchema.parse(options);
  const now = Date.now();
  const record: CircuitBreakerRecord = circuits.get(config.operationName) ?? {
    state: "CLOSED",
    failures: 0,
    lastFailureAt: 0,
  };

  if (record.state === "OPEN") {
    if (now - record.lastFailureAt >= config.resetTimeoutMs) {
      record.state = "HALF_OPEN";
      circuits.set(config.operationName, record);
    } else {
      logTelemetry("WARN", config.operationName, "Circuit breaker is OPEN; fast-failing call", {
        failures: record.failures,
      });
      throw new Error(`Service temporarily unavailable (${config.operationName})`);
    }
  }

  let lastError: unknown;

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      const result = await withTimeout(task(), config.timeoutMs, config.operationName);

      if (record.failures > 0 || record.state !== "CLOSED") {
        circuits.set(config.operationName, {
          state: "CLOSED",
          failures: 0,
          lastFailureAt: 0,
        });
      }

      return result;
    } catch (error) {
      lastError = error;
      record.failures += 1;
      record.lastFailureAt = Date.now();

      if (record.failures >= config.failureThreshold) {
        record.state = "OPEN";
      }
      circuits.set(config.operationName, record);

      if (attempt < config.maxRetries) {
        const jitter = Math.floor(Math.random() * 50);
        const backoffMs = config.baseDelayMs * Math.pow(2, attempt) + jitter;
        logTelemetry("WARN", config.operationName, "Retrying transient failure", {
          attempt: attempt + 1,
          maxRetries: config.maxRetries,
          backoffMs,
        });
        await sleep(backoffMs);
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Operation "${config.operationName}" failed after retries`);
}
