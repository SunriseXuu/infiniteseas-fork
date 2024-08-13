'use server'

import { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } from '@/constant';
import { IRoster } from '@/interface';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: UPSTASH_REDIS_REST_URL,
  token: UPSTASH_REDIS_REST_TOKEN,
})
// And publishing messages to the Upstash Redis database with the current timestamp
export async function publishData(roster: IRoster) {
  'use server'
  await redis.publish(
    roster.id_,
    JSON.stringify({
      date: new Date().toString(),
      data: JSON.stringify(roster),
    }),
  )
  await setCache(
    roster.id_,
    roster,
  )
}

export async function setCache(key: string, data: object){
  return await redis.set(key, JSON.stringify(data));
};

export async function getCache(key: string){
  return await redis.get(key);
};