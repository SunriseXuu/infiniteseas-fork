import { NextResponse } from "next/server";

import { flushCache, publishData } from "@/actions/redis.action";
import { getAllRosterInfos } from "@/actions/ship.action";

import { IIsland, IRoster } from "@/interface";
import { suixAllIslandsInfo } from "@/actions/map.action";

export async function GET() {
  console.log("Data refresh started at:", new Date().toLocaleString());

  try {
    const freshRosterData = await getAllRosterInfos();
    const freshIslandData = await suixAllIslandsInfo();
    if(freshRosterData.length === 0 || freshIslandData.length === 0) throw new Error("No data fetched from the indexer/chain");
    // await flushCache();

    freshRosterData.forEach(async (roster: IRoster) => await publishData('roster', roster));
    freshIslandData.forEach(async (island: IIsland) => await publishData('island', island));
    console.log(`Roster: ${freshRosterData.length}, Island: ${freshIslandData.length} refresh completed successfully at:`, new Date().toLocaleString());

    return NextResponse.json({ data: "Success", status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || error }, { status: 500 });
  }
}
