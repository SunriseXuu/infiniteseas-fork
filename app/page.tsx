import dynamic from "next/dynamic";

import { suixAllIslandsInfo } from "@/actions/map.action";

const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export default async function page() {
  const islandsInfo = await suixAllIslandsInfo();

  return <GameWindow islandsInfo={islandsInfo} />;
}
