import dynamic from "next/dynamic";

import { suixAllIslandsInfo } from "@/actions/map.action";
import { getAllRosterInfos } from "@/actions/ship.action";

import { IRoster } from "@/interface";

const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export const revalidate = 60;

export default async function page() {
  const islandsInfo = await suixAllIslandsInfo();
  const rosters: IRoster[] = (await getAllRosterInfos()).filter(
    ({ shipsCount, sequenceNumber }) => shipsCount > 0 && sequenceNumber !== 0
  );

  return <GameWindow islandsInfo={islandsInfo} rosters={rosters} />;
}
