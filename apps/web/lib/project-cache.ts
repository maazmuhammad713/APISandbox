import { cacheSet } from "@mockapi/cache";
import { getRedis } from "@/lib/redis";

export const projectCacheKey = (apiKey: string) => `project:apikey:${apiKey}`;

const CLEARED_SECONDS = 10;

// Call after the database change succeeds. Replaces the cached project with a short-lived
// null instead of deleting it: reads treat null as a miss and go to MongoDB, while a request
// that read the old project before the change can't cache it, because the key is taken.
//
// The change is already saved, so a Redis failure is logged, not reported as a failed update.
export async function clearProjectCache(apiKey: string): Promise<void> {
  try {
    await cacheSet(getRedis(), projectCacheKey(apiKey), null, CLEARED_SECONDS);
  } catch (err) {
    console.error("Could not clear the project cache; it may be stale for up to 5 minutes", err);
  }
}
