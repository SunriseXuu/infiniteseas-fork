import { flushCache, publishData } from "@/actions/redis.action";
import { getAllRosterInfos } from "@/actions/ship.action";
import { IRoster } from "@/interface";
import { NextResponse } from "next/server";

export async function POST() {
  console.log('need to create scheduled cron job');
  
    console.log("Data refresh started at:", new Date().toLocaleString());

    try {
      console.log("Refreshing data...");
      await flushCache();
      const freshRosterData = await getAllRosterInfos();
      
      freshRosterData.forEach(
        async (roster: IRoster) => await publishData(roster)
      );
      console.log(
        "Data refresh completed successfully at:",
        new Date().toLocaleString()
      );
      return NextResponse.json({ data: "Success", status: 200 });
    } catch (error) {
      console.error("Error during data refresh:", error);
      return NextResponse.json({ error: error }, { status: 500 });
    }
}
