"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useCurrentWallet } from "@mysten/dapp-kit";

import { useGlobalContext } from "@/context/GlobalContext";

const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export default function Page() {
  const router = useRouter();
  // Connection hook
  const { connectionStatus } = useCurrentWallet();
  const { currentPlayerId } = useGlobalContext();

  // Check if the player is connected and has a player objectId
  if (connectionStatus !== "connected" || !currentPlayerId) router.replace("/");

  // Check if the screen width is less than 1024px
  if (window.innerWidth < 1024)
    return (
      <div className="w-full h-screen relative flex justify-center items-center">
        <h1 className="relative text-4xl text-white px-16 z-40">We do not support small screens for game experience.</h1>
        <Image
          className="absolute w-full h-full z-0"
          src="/frontend/onboarding/cover.png"
          alt="cover-img"
          width={1024}
          height={768}
        />
      </div>
    );

  // Return the GameWindow component
  return <GameWindow />;
}
