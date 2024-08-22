"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useCurrentWallet } from "@mysten/dapp-kit";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useGlobalContext } from "@/context/GlobalContext";

const GameWindow = dynamic(() => import("@/components/game/GameWindow"), { ssr: false });

export default function Page() {
  const router = useRouter();
  // Connection hook
  const { connectionStatus } = useCurrentWallet();
  const { currentPlayerId } = useGlobalContext();
  const isXlScreen = useMediaQuery("(max-width: 1024px)");

  // Check if the player is connected and has a player objectId
  if (connectionStatus !== "connected" || !currentPlayerId) router.replace("/");

  // Check if the screen width is less than 1024px
  if (isXlScreen)
    return (
      <div className="w-full h-screen relative flex justify-center items-center">
        <h1 className="relative text-2xl text-white text-center tracking-wider px-16 z-40">
          Mobile support not available. Please use a desktop or tablet.
        </h1>

        <Image
          className="absolute w-full h-full z-0 object-cover brightness-50"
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
