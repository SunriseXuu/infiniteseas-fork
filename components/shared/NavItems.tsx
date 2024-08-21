"use client";

import { useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";

import Leaderboard from "@/components/shared/Leaderboard";
const EnergyFaucetForm = dynamic(() => import("@/components/form/EnergyFaucetForm"), { ssr: false });

import { useGlobalContext } from "@/context/GlobalContext";
import { PLAY_BUTTON_CLICK_SOUND } from "@/utils/audio";

export default function NavItems({
  getCombatHistoryClicked,
  getDailyQuestsClicked,
  getNewbieQuestsClicked,
  getIslandCardClicked,
  getShipsCardClicked,
}: {
  getCombatHistoryClicked: () => void;
  getDailyQuestsClicked: () => void;
  getNewbieQuestsClicked: () => void;
  getIslandCardClicked: () => void;
  getShipsCardClicked: () => void;
}) {
  const { energyBalance } = useGlobalContext();

  const [leaderboardFlag, setLeaderBoardFlag] = useState<boolean>(false);

  return (
    <>
      {/* Top-left buttons */}
      <div className="fixed top-6 left-6 flex flex-col gap-3 z-40">
        {/* <Image
          className="cursor-pointer"
          src="/frontend/home/settings.png"
          alt="setting-button"
          width={50}
          height={50}
          priority
        /> */}
        <Image
          className="cursor-pointer"
          src="/frontend/home/points.png"
          alt="points-button"
          width={50}
          height={50}
          priority
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            setLeaderBoardFlag(true);
          }}
        />
        <Image
          className="cursor-pointer"
          src="/frontend/home/history.png"
          alt="history-button"
          width={50}
          height={50}
          priority
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            getCombatHistoryClicked();
          }}
        />
        <Image
          className="cursor-pointer"
          src="/frontend/home/daily-quest.png"
          alt="daily-quest-button"
          width={50}
          height={50}
          priority
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            getDailyQuestsClicked();
          }}
        />
        <Image
          className="cursor-pointer"
          src="/frontend/home/newbie-quest.png"
          alt="newbie-quest-button"
          width={50}
          height={50}
          priority
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            getNewbieQuestsClicked();
          }}
        />
      </div>

      {/* Top-right items */}
      <div className="fixed top-4 right-4 flex flex-col items-center gap-3 z-40">
        {/* Energy bar */}
        <div className="relative">
          <Image src="/frontend/home/energy-bar.png" alt="energy-bar" width={240} height={120} priority />
          <p className="absolute left-[95px] w-[52px] bottom-[23px] text-white text-center text-lg">{energyBalance}</p>
        </div>

        {/* Faucet */}
        <EnergyFaucetForm />

        {/* Leaderboard */}
        {leaderboardFlag && <Leaderboard handleCloseMenu={() => setLeaderBoardFlag(false)} />}
      </div>

      {/* Bottom-right cards */}
      <div className="flex items-center fixed bottom-2 right-6 gap-1 z-40">
        <Image
          className="cursor-pointer"
          src="/frontend/home/island-card.png"
          alt="island-card"
          width={110}
          height={160}
          priority
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            getIslandCardClicked();
          }}
        />
        <Image
          className="cursor-pointer"
          src="/frontend/home/ships-card.png"
          alt="ship-card"
          width={110}
          height={160}
          priority
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            getShipsCardClicked();
          }}
        />
      </div>
    </>
  );
}
