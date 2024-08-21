// Can be 'nodejs', but Vercel recommends using 'edge'
export const runtime = "nodejs";

// Prevents this route's response from being cached
export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
// Use ioredis to subscribe
import Redis from "ioredis";
import { UPSTASH_REDIS_URL } from "@/constant";

// Define the key to listen and publish messages to
const setKey = "rosters";

// Create a redis subscriber
const redisSubscriber = new Redis(UPSTASH_REDIS_URL);

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();
  // Create a stream
  const responseStream = new TransformStream();
  const writer = responseStream.writable.getWriter();

  // Subscribe to Redis updates for the key: "rosters"
  // In case of any error, just log it
  redisSubscriber.subscribe(setKey, (err) => {
    if (!err) return;
    console.error("Failed to subscribe to Redis channel:", err);
    writer.close();
  });

  // Listen for new posts from Redis
  redisSubscriber.on("message", (channel, message) => {
    // Send data with the response in the SSE format
    // Only send data when the channel message is reeived is same as the message is published to
    if (channel === setKey) writer.write(encoder.encode(`data: ${message}\n\n`));
  });

  redisSubscriber.on("end", () => {
    writer.close();
  });

  req.signal.onabort = async () => {
    console.log("Aborted: closing writer.");
    await writer.ready;
    await writer.close();
  };

  // Return the stream and try to keep the connection alive
  return new Response(responseStream.readable, {
    // Set headers for Server-Sent Events (SSE) / stream from the server
    headers: {
      Connection: "keep-alive",
      "Content-Encoding": "none",
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
    },
  });
}
