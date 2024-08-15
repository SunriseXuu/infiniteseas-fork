import dynamic from "next/dynamic";

const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export const revalidate = 10;

export default async function page() {
  return <GameWindow />;
}
