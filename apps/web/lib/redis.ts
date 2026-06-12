import { getCache } from "@mockapi/cache";
import Redis from "ioredis";

export function getRedis(): Redis {
  return getCache(process.env.REDIS_URL!);
}
