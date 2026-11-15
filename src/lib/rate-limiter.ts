import { z } from "zod";
import { logTelemetry } from "@/lib/telemetry";

export const RateLimitConfigSchema = z.object({
  key: z.string().min(1),
  limit: z.number().int().positive().default(10),
  windowMs: z.number().int().positive().default(60_000),
});
export type RateLimitConfig = z.input<typeof RateLimitConfigSchema>;

export const RateLimitResultSchema = z.object({
  allowed: z.boolean(),
  remaining: z.number().int().nonnegative(),
  retryAfterSeconds: z.number().int().nonnegative(),
});
export type RateLimitResult = z.infer<typeof RateLimitResultSchema>;

type BucketEntry = {
  timestamps: number[];
};

const MAX_BUCKETS = 10_000;
const store = new Map<string, BucketEntry>();

function pruneStore(now: number, maxWindowMs: number): void {
  if (store.size <= MAX_BUCKETS) {
    return;
  }
  for (const [k, v] of store.entries()) {
    const active = v.timestamps.filter((t) => now - t < maxWindowMs);
    if (active.length === 0) {
      store.delete(k);
    }
    if (store.size <= MAX_BUCKETS * 0.8) {
      break;
    }
  }
}

export function checkRateLimit(rawConfig: RateLimitConfig): RateLimitResult {
  const config = RateLimitConfigSchema.parse(rawConfig);
  const now = Date.now();
  pruneStore(now, config.windowMs);

  const existing = store.get(config.key) ?? { timestamps: [] };
  const validTimestamps = existing.timestamps.filter((t) => now - t < config.windowMs);

  if (validTimestamps.length >= config.limit) {
    const oldest = validTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + config.windowMs - now) / 1000));
    store.set(config.key, { timestamps: validTimestamps });

    logTelemetry("SECURITY", "rate_limiter.blocked", "Rate limit exceeded", {
      key: config.key,
      limit: config.limit,
      retryAfterSeconds,
    });

    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  validTimestamps.push(now);
  store.set(config.key, { timestamps: validTimestamps });

  return {
    allowed: true,
    remaining: Math.max(0, config.limit - validTimestamps.length),
    retryAfterSeconds: 0,
  };
}
