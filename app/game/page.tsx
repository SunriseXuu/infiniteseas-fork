import dynamic from "next/dynamic";

import { suixAllIslandsInfo } from "@/actions/map.action";
import { getAllRosterInfos } from "@/actions/ship.action";

import { IRoster } from "@/interface";
import { getAllKeysAndValues } from "@/actions/redis.action";

const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export const revalidate = 10;

export default async function page() {
  const islandsInfo = await suixAllIslandsInfo();
  //get redis cache data for rosters
  const rosters= await  getAllKeysAndValues() as IRoster[];
 console.log({rosters});
 
  return <GameWindow islandsInfo={islandsInfo} rosters={rosters} />;
}
