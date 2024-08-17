"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import AppLoading from "@/components/ui/AppLoading";

import { getPlayerCombatResults, suiPlayerInfo } from "@/actions/player.action";
import { suiRosterInfo } from "@/actions/ship.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { COMBAT_STATUS } from "@/constant";

export default function CombatHistoryMenu({
  showCombatResults,
  handleCloseMenu,
}: {
  showCombatResults: (combatId: string) => void;
  handleCloseMenu: () => void;
}) {
  const { currentPlayerId, playerRosters } = useGlobalContext();

  const [histories, setHistories] = useState<any[]>([]);
  const [pending, setPending] = useState<boolean>(false);

  useEffect(() => {
    async function initCombatHistories() {
      if (!currentPlayerId) return;
      setPending(true);

      const results = await getPlayerCombatResults({ playerId: currentPlayerId });

      const combats = await Promise.all(
        results.map(async (result) => {
          const initiator = await suiRosterInfo({ rosterId: result.initiator });
          const responder = await suiRosterInfo({ rosterId: result.responder });

          const enemyType = initiator.environmentOwned || responder.environmentOwned ? "PVE" : "PVP";

          let enemyName, combatResultFlag;
          if (playerRosters.some((roster) => roster.id_ === initiator.id_)) {
            enemyName = (await suiPlayerInfo({ playerId: responder.owner })).name;
            result.winner === 1 ? (combatResultFlag = true) : (combatResultFlag = false);
          } else if (playerRosters.some((roster) => roster.id_ === responder.id_)) {
            enemyName = (await suiPlayerInfo({ playerId: initiator.owner })).name;
            result.winner === 0 ? (combatResultFlag = true) : (combatResultFlag = false);
          }

          return { combatId: result.id_, enemyType, enemyName, combatResultFlag, status: result.status };
        })
      );
      setHistories(combats);

      setPending(false);
    }

    initCombatHistories();
  }, [currentPlayerId, playerRosters]);

  // Currently, only the last combat can be clicked
  function handleCombatClicked(combatId: string, status: number) {
    if (status === COMBAT_STATUS.CLEANED) return;
    showCombatResults(combatId);
    handleCloseMenu();
  }

  return (
    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[512px] z-40 bg-paper-row bg-center bg-no-repeat bg-[length:100%_100%] text-white p-12 gap-6">
      <Image
        className="absolute top-4 right-4 cursor-pointer"
        src="/frontend/icon/x-mark.png"
        alt="x-icon"
        width={36}
        height={36}
        priority
        onClick={handleCloseMenu}
      />

      <div className="w-full h-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
        <div className="bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
          <h1 className="text-center text-3xl py-2">Combat History</h1>
        </div>

        <div className="max-h-96 min-h-72 flex flex-col items-center overflow-y-auto px-6 pt-4 pb-7 gap-4">
          {!pending ? (
            histories.map((history) => (
              <div
                key={history.status}
                className={`w-full flex justify-between items-center ${
                  history.status === COMBAT_STATUS.ENDED ? "cursor-pointer" : ""
                }`}
                onClick={() => handleCombatClicked(history.combatId, history.status)}
              >
                <div className="relative flex items-center gap-2">
                  {history.status === COMBAT_STATUS.ENDED && (
                    <div className="absolute top-0 left-0 w-2.5 h-2.5 bg-red-600 rounded-full" />
                  )}

                  <Image
                    src={history.enemyType === "PVP" ? "/frontend/icon/avatar.png" : "/frontend/icon/pirate.png"}
                    alt="enemy-icon"
                    width={40}
                    height={40}
                    priority
                  />

                  <p className="text-xl">{history.enemyType === "PVP" ? history.enemyName : "Secret Pirate"}</p>
                </div>

                {history.combatResultFlag ? (
                  <p className="text-xl">WIN</p>
                ) : (
                  <p className="text-xl text-red-600">LOST</p>
                )}
              </div>
            ))
          ) : (
            <AppLoading size={100} />
          )}
        </div>
      </div>
    </div>
  );
}
