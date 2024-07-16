import GameWindow from "@/components/game/GameWindow";
import { suixAllIslandsInfo } from "@/actions/map.action";

export default async function page() {
  const islandsInfo = await suixAllIslandsInfo();

  return <GameWindow islandsInfo={islandsInfo} />;
}
