import { BehaviorConfig } from "@mockapi/types";
import { SimulatedError, RateLimitError } from "@mockapi/errors";
import Redis from "ioredis";

// fallback in-memory store when Redis is not available
const memoryStore = new Map<string, { count: number; windowStart: number }>();

export async function applyLatency(behavior?: BehaviorConfig): Promise<void> {
  if (!behavior?.latency) return;
  const { min, max } = behavior.latency;
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  await new Promise((resolve) => setTimeout(resolve, delay));
}

export function applyErrorRate(behavior?: BehaviorConfig): void {
  if (!behavior?.errorRate) return;
  if (Math.random() < behavior.errorRate) {
    throw new SimulatedError(
      `Simulated failure (configured error rate: ${behavior.errorRate * 100}%)`
    );
  }
}

export async function applyRateLimitRedis(
  redis: Redis,
  key: string,
  behavior?: BehaviorConfig
): Promise<void> {
  if (!behavior?.rateLimit) return;

  const redisKey = `rl:${key}`;
  const windowSeconds = 60;

  const count = await redis.incr(redisKey);
  if (count === 1) await redis.expire(redisKey, windowSeconds);

  if (count > behavior.rateLimit) {
    throw new RateLimitError();
  }
}

export function applyRateLimitMemory(key: string, behavior?: BehaviorConfig): void {
  if (!behavior?.rateLimit) return;

  const now = Date.now();
  const windowMs = 60_000;
  const entry = memoryStore.get(key);

  if (!entry || now - entry.windowStart > windowMs) {
    memoryStore.set(key, { count: 1, windowStart: now });
    return;
  }

  entry.count++;
  if (entry.count > behavior.rateLimit) throw new RateLimitError();
}

export async function applySimulation(
  key: string,
  behavior?: BehaviorConfig,
  redis?: Redis
): Promise<void> {
  if (redis) {
    await applyRateLimitRedis(redis, key, behavior);
  } else {
    applyRateLimitMemory(key, behavior);
  }
  applyErrorRate(behavior);
  await applyLatency(behavior);
}
