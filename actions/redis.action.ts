"use server";

import { Redis } from "@upstash/redis";

import { IIsland, IRoster } from "@/interface";
import { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } from "@/constant";

const redis = new Redis({
  url: UPSTASH_REDIS_REST_URL,
  token: UPSTASH_REDIS_REST_TOKEN,
});

// And publishing messages to the Upstash Redis database with the current timestamp
export async function publishData(type: "roster" | "island", data: IRoster | IIsland) {
  await redis.publish(type, JSON.stringify(data));
  await setCache(data.id_, data);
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

export async function getCountOfKeys(): Promise<number> {
  return await redis.dbsize();
}

export async function getAllKeysAndValues() {
  const results = [];
  let cursor = 0;
  console.time("getAllValues");
  do {
    console.time("getAllKeysAndValues");
    const scanResult = await redis.scan(cursor, {
      count: await redis.dbsize(),
    });
    cursor = parseInt(scanResult[0], 10);
    const keys = scanResult[1];
    if (keys.length > 0) {
      const values = await redis.mget(keys);
      results.push(values);
    }
    console.timeEnd("getAllKeysAndValues");
  } while (cursor !== 0);
  console.timeEnd("getAllValues");

  const data = results.flat().map((values) => values);
  console.log(data.length);

  const islands = data.filter((item: any) => item.hasOwnProperty("occupiedBy")) as IIsland[];
  const rosters = data.filter((item: any) => item.hasOwnProperty("shipsId")) as IRoster[];
  console.log(rosters.length, islands.length);

  return { rosters, islands };
}
