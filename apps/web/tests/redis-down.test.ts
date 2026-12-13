import { expect, it } from "vitest";
import { cacheSet, getCache } from "@mockapi/cache";

it("fails quickly instead of hanging when Redis is unreachable", async () => {
  const redis = getCache("redis://127.0.0.1:1"); // nothing listens on port 1
  redis.on("error", () => {}); // connection errors are expected here
  const started = Date.now();
  try {
    await expect(cacheSet(redis, "any-key", null)).rejects.toThrow();
    expect(Date.now() - started).toBeLessThan(4_000);
  } finally {
    redis.disconnect();
  }
}, 60_000);
