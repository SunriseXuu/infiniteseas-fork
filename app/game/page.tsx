"use client";

import { useGlobalContext } from "@/context/GlobalContext";
import { useCurrentWallet } from "@mysten/dapp-kit";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export default function Page() {
  const router = useRouter();
  // Connection hook
  const { connectionStatus } = useCurrentWallet();
  const { currentPlayerId } = useGlobalContext();

  // Check if the player is connected and has a player objectId
  if (connectionStatus !== "connected" || !currentPlayerId) {
    router.replace("/");
    return null;
  }
  
  return <GameWindow />;
}
