"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import AppLoading from "@/components/ui/AppLoading";
import { getPlayerCombatResults } from "@/actions/player.action";
import { useGlobalContext } from "@/context/GlobalContext";

export default function CombatHistoryMenu({
  handleCloseMenu,
  getCombatTx,
}: {
  handleCloseMenu: () => void;
  getCombatTx: () => void;
}) {
  const [pending, setPending] = useState<boolean>(false);

  const { currentPlayerId } = useGlobalContext();

  useEffect(() => {
    async function init() {
      if (!currentPlayerId) return;
      setPending(true);

      await getPlayerCombatResults({ playerId: currentPlayerId });

      setPending(false);
    }

    init();
  }, [currentPlayerId]);

  const histories = [
    { id: 0, enemyType: "PVP", enemyName: "Kevin", combatResultFlag: true },
    { id: 1, enemyType: "PVP", enemyName: "Mich", combatResultFlag: false },
    { id: 2, enemyType: "PVP", enemyName: "April", combatResultFlag: true },
    { id: 3, enemyType: "PVE", combatResultFlag: false },
    { id: 4, enemyType: "PVP", enemyName: "Kai", combatResultFlag: true },
  ];

  return (
    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] z-40 bg-paper-row bg-center bg-no-repeat bg-[length:100%_100%] text-white p-12 gap-6">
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
                key={history.id}
                className="w-full flex justify-between items-center cursor-pointer"
                onClick={() => getCombatTx()}
              >
                <div className="flex items-center gap-2">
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
            <AppLoading />
          )}
        </div>
      </div>
    </div>
  );
}
