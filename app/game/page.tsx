"use client";

import dynamic from "next/dynamic";

const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export default async function page() {
  return <GameWindow />;
}
