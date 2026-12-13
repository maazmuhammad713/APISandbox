import Redis from "ioredis";

let client: Redis | null = null;

export function getCache(redisUrl: string): Redis {
  if (!client) {
    // Without commandTimeout, commands wait 10+ seconds for retries when Redis is down.
    client = new Redis(redisUrl, { lazyConnect: true, commandTimeout: 2000 });
  }
  return client;
}

export async function connectCache(redisUrl: string): Promise<void> {
  const redis = getCache(redisUrl);
  await redis.connect();
}

export async function disconnectCache(): Promise<void> {
  if (client) {
    await client.quit();
    client = null;
  }
}

export async function cacheGet<T>(redis: Redis, key: string): Promise<T | null> {
  const val = await redis.get(key);
  if (!val) return null;
  return JSON.parse(val) as T;
}

export async function cacheSet(
  redis: Redis,
  key: string,
  value: unknown,
  ttlSeconds = 300
): Promise<void> {
  await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
}

export async function cacheSetIfAbsent(
  redis: Redis,
  key: string,
  value: unknown,
  ttlSeconds = 300
): Promise<void> {
  await redis.set(key, JSON.stringify(value), "EX", ttlSeconds, "NX");
}

export async function cacheDel(redis: Redis, key: string): Promise<void> {
  await redis.del(key);
}

export async function cacheDelPattern(redis: Redis, pattern: string): Promise<void> {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) await redis.del(...keys);
}
