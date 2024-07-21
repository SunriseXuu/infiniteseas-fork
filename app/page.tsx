import dynamic from "next/dynamic";

import { suixAllIslandsInfo } from "@/actions/map.action";
import { getAllRosterInfos, getRostersByStatus } from "@/actions/ship.action";

export const revalidate = 60;
const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export interface IRoster {
  id_: string,
  coordinatesUpdatedAt: string
  updatedCoordinates: { x: number; y: number },
  targetCoordinates: {fields: { x: number; y: number }, type: string} | null,
  durationLeft: string,
  shipIds: string[],
  shipsId: string,
  shipsCount: number
  energyVault: number
  environmentOwned: boolean,
  speed: number
  status: number
}

export default async function page() {
  const islandsInfo = await suixAllIslandsInfo();

  const rosters: IRoster[] = (await getAllRosterInfos()).filter(({shipsCount}) => shipsCount > 0 )
  return <GameWindow islandsInfo={islandsInfo} rosters={rosters} />;
}
