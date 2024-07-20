"use client";

import { useState } from "react";
import Image from "next/image";

import Leaderboard from "@/components/shared/Leaderboard";
import EnergyFaucetForm from "@/components/form/EnergyFaucetForm";

import { useGlobalContext } from "@/context/GlobalContext";
import { PLAY_NORMAL_CLICK } from "./audio";

export default function NavItems({
  getIslandClicked,
  getShipsClicked,
  getCombatHistoryClicked,
  getDailyQuestClicked,
}: {
  getIslandClicked: () => void;
  getShipsClicked: () => void;
  getCombatHistoryClicked: () => void;
  getDailyQuestClicked: () => void;
}) {
  const [leaderboardFlag, setLeaderBoardFlag] = useState<boolean>(false);

  const { energyBalance } = useGlobalContext();

  function handleSettingButton() {
    console.log("Here is setting button");
  }

  function handleEnergyBar() {
    console.log("Here is energy bar");
  }

  return (
    <>
      {/* Top-left buttons */}
      <div className="fixed top-6 left-6 flex flex-col gap-3 z-40">
        <Image
          className="cursor-pointer"
          src="/frontend/home/settings.png"
          alt="setting-button"
          width={50}
          height={50}
          priority
          onClick={handleSettingButton}
        />
        <Image
          className="cursor-pointer"
          src="/frontend/home/points.png"
          alt="points-button"
          width={50}
          height={50}
          priority
          onClick={() => setLeaderBoardFlag(prev => !prev)}
        />
        <Image
          className="cursor-pointer"
          src="/frontend/home/history.png"
          alt="history-button"
          width={50}
          height={50}
          priority
          onClick={getCombatHistoryClicked}
        />
        <Image
          className="cursor-pointer"
          src="/frontend/home/daily-quest.png"
          alt="daily-quest-button"
          width={50}
          height={50}
          priority
          onClick={getDailyQuestClicked}
        />
      </div>

      {/* Energy bar */}
      <div className="fixed top-4 right-4 cursor-pointer z-40">
        <Image
          src="/frontend/home/energy-bar.png"
          alt="energy-bar"
          width={240}
          height={120}
          priority
          onClick={handleEnergyBar}
        />
        <p className="absolute left-[95px] w-[52px] bottom-[23px] text-white text-center text-lg">{energyBalance}</p>
      </div>

      {/* Faucet */}
      <EnergyFaucetForm />

      {/* Leaderboard */}
      {leaderboardFlag && <Leaderboard />}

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
            PLAY_NORMAL_CLICK();
            getIslandClicked();
          }}
        />
        <Image
          className="cursor-pointer"
          src="/frontend/home/ships-card.png"
          alt="ship-card"
          width={110}
          height={160}
          priority
          onClick={getShipsClicked}
        />
      </div>
    </>
  );
}
