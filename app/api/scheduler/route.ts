import { NextResponse } from "next/server";

import { flushCache, publishData } from "@/actions/redis.action";
import { getAllRosterInfos } from "@/actions/ship.action";

import { IRoster } from "@/interface";

export async function GET() {
  console.log("need to create scheduled cron job");
  console.log("Data refresh started at:", new Date().toLocaleString());

  try {
    console.log("flusihing data...");

    await flushCache();

    console.log("getting data...");
    const freshRosterData = await getAllRosterInfos();
    console.log("length of data", freshRosterData.length)
    
    freshRosterData.forEach(async (roster: IRoster) => await publishData(roster));
    console.log(`Data ${freshRosterData.length} refresh completed successfully at:`, new Date().toLocaleString());

    return NextResponse.json({ data: "Success", status: 200 });
  } catch (error) {
    console.error("Error during data refresh:", error);
    return NextResponse.json({ error: error }, { status: 500 });
  }
}
