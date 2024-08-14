"use server";

import { IRoster } from "@/interface";
import Redis from 'ioredis';


// And publishing messages to the Upstash Redis database with the current timestamp
export async function publishData(roster: IRoster) {
  const redis = new Redis()
  "use server";
  console.log("data published");

  await redis.publish(
    "rosters",
    JSON.stringify({
      date: new Date().toString(),
      data: JSON.stringify(roster),
    })
  );
  await setCache(roster.id_, roster);
}

export async function setCache(key: string, data: object) {
  const redis = new Redis()
  return await redis.set(key, JSON.stringify(data));
}

export async function getCache(key: string) {
  const redis = new Redis()
  const cachedData = await redis.get(key);
  return cachedData ? JSON.parse(cachedData) as IRoster : null
}

export async function getAllKeysAndValues() {
  const redis = new Redis()
  const results = [];
  let cursor = 0;

  do {
    const scanResult = await redis.scan(cursor, "MATCH", "*", "COUNT", 100);
    cursor = parseInt(scanResult[0], 10);
    const keys = scanResult[1];

    if (keys.length > 0) {
      const values = await redis.mget(keys);
      results.push(values);
    }
  } while (cursor !== 0);

  return results
    .flat()
    .map((values) => values && JSON.parse(values)) as IRoster[];
}
