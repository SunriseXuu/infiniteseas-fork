"use server";

import { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } from "@/constant";
import { IRoster } from "@/interface";
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: UPSTASH_REDIS_REST_URL,
  token: UPSTASH_REDIS_REST_TOKEN,
})

// And publishing messages to the Upstash Redis database with the current timestamp
export async function publishData(roster: IRoster) {
  console.log("data published");

  await redis.publish(
    "rosters",
    JSON.stringify(roster),
  );
  await setCache(roster.id_, roster);
}

export async function setCache(key: string, data: object) {
  return await redis.set(key, JSON.stringify(data));
}

export async function getCache(key: string): Promise<IRoster | null> {
  return await redis.get(key);
}

export async function deleteCache(key: string) {
  return await redis.del(key);
}

export async function flushCache() {
  return await redis.flushall();
}

export async function getAllKeysAndValues() {
  const results = [];
  let cursor = 0;

  do {
    const scanResult = await redis.scan(cursor, {
      count: 100000
    });
    cursor = parseInt(scanResult[0], 10);
    const keys = scanResult[1];

    if (keys.length > 0) {
      const values = await redis.mget(keys);
      results.push(values);
    }
  } while (cursor !== 0);

  return results
    .flat()
    .map((values) => values) as IRoster[];
}
