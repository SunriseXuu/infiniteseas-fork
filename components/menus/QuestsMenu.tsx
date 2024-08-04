"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useCurrentAccount } from "@mysten/dapp-kit";

import AppLoading from "@/components/ui/AppLoading";
import { getAllQuests } from "@/actions/quest.action";

export default function QuestsMenu({ handleCloseMenu }: { handleCloseMenu: () => void }) {
  const [page, setPage] = useState<number>(1);
  const [dailyQuestList, setDailyQuestList] = useState<any[]>([]);
  const [newbieQuestList, setNewbieQuestList] = useState<any[]>([]);
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();

  useEffect(() => {
    (async () => {
      if (!currentAccount) return;
      setPending(true);

      // For daily quests
      const dailyQuests = await getAllQuests({ playerAddr: currentAccount.address });
      const formattedDailyQuests = dailyQuests.map(({ questName, completedToday, totalRewardPoints }: any) => {
        let questContent;

        if (questName === "craft_ships") questContent = "Craft 4 ships";
        else if (questName === "battle_pve") questContent = "Combat and win over 3 PvE ship rosters";
        else if (questName === "battle_pvp") questContent = "Combat and win over 1 PvP ship roster";
        else if (questName === "claim_energy") questContent = "Claim energy token from faucet";

        return { questName, questContent, completedToday, totalRewardPoints };
      });
      setDailyQuestList(formattedDailyQuests);

      // TODO: For newbie initial quests

      setPending(false);
    })();
  }, []);

  function titleToRender() {
    if (page === 1) return "Daily Quests";
    else if (page === 2) return "Newbie Initial Quests";
    else return "Unknown Quests";
  }

  function questListToRender() {
    if (page === 1) return dailyQuestList;
    else if (page === 2) return newbieQuestList;
    else return [];
  }

  return (
    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[666px] z-40 bg-paper-row bg-center bg-no-repeat bg-[length:100%_100%] text-white p-12 gap-6">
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
        <div className="flex justify-center items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] gap-4">
          {page !== 1 ? (
            <Image
              className="rotate-180 cursor-pointer"
              src="/frontend/icon/chevron.png"
              alt="chevron-icon"
              width={32}
              height={32}
              priority
              onClick={() => setPage((prev) => prev - 1)}
            />
          ) : (
            <div className="w-8" />
          )}
          <h1 className="text-center text-3xl py-4">{titleToRender()}</h1>
          {page !== 2 ? (
            <Image
              className="cursor-pointer"
              src="/frontend/icon/chevron.png"
              alt="chevron-icon"
              width={32}
              height={32}
              priority
              onClick={() => setPage((prev) => prev + 1)}
            />
          ) : (
            <div className="w-8" />
          )}
        </div>

        <div className="flex flex-col items-center min-h-72 overflow-y-auto px-8 pt-8 pb-11 gap-4">
          {!pending ? (
            questListToRender().map((quest) => (
              <div key={quest.questName} className="w-full flex justify-between items-center cursor-pointer">
                <div className="flex items-center gap-2">
                  <div className="relative w-8 h-8">
                    {quest.completedToday && (
                      <Image
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40"
                        src="/frontend/icon/checked.png"
                        alt="checked-icon"
                        width={32}
                        height={32}
                        priority
                      />
                    )}
                    <Image
                      className="w-7 h-7 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                      src="/frontend/icon/checkbox.png"
                      alt="checkbox-icon"
                      width={28}
                      height={28}
                      priority
                    />
                  </div>

                  <p className="text-xl">{quest.questContent}</p>
                </div>

                <p className="text-xl">+{quest.totalRewardPoints} points</p>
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
