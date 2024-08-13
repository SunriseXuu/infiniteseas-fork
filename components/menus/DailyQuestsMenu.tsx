"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useCurrentAccount } from "@mysten/dapp-kit";

import AppLoading from "@/components/ui/AppLoading";

import { getNftByOwner } from "@/actions/player.action";
import { getAllQuestsByNft, getAllQuestsByOwner } from "@/actions/quest.action";

export default function DailyQuestsMenu({ handleCloseMenu }: { handleCloseMenu: () => void }) {
  const [dailyQuestList, setDailyQuestList] = useState<any[]>([]);
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();

  useEffect(() => {
    (async () => {
      if (!currentAccount) return;
      setPending(true);

      const nft = await getNftByOwner({ owner: currentAccount.address });

      let dailyQuests = [];
      if (nft && nft.id) dailyQuests = await getAllQuestsByNft({ playerAddr: currentAccount.address, nftId: nft.id });
      else dailyQuests = await getAllQuestsByOwner({ playerAddr: currentAccount.address });

      const formattedDailyQuests = dailyQuests.map(({ questName, completedToday }: any) => {
        let questContent = "";
        let totalRewardPoints = 0;

        if (questName === "craft_ships") {
          questContent = "Craft 4 ships";
          totalRewardPoints = 5;
        } else if (questName === "battle_pve") {
          questContent = "Combat and win over 3 PvE ship rosters";
          totalRewardPoints = 15;
        } else if (questName === "battle_pvp") {
          questContent = "Combat and win over 1 PvP ship roster";
          totalRewardPoints = 20;
        } else if (questName === "claim_energy") {
          questContent = "Claim energy token from faucet";
          totalRewardPoints = 3;
        }

        return { questName, questContent, completed: completedToday, totalRewardPoints };
      });

      setDailyQuestList(formattedDailyQuests);

      setPending(false);
    })();
  }, [currentAccount]);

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
        <h1 className="bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-3xl py-4">
          Daily Quests
        </h1>

        <div className="flex flex-col items-center min-h-72 overflow-y-auto px-8 pt-8 pb-11 gap-4">
          {!pending ? (
            dailyQuestList.map((quest) => (
              <div key={quest.questName} className="w-full flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="relative w-8 h-8">
                    {quest.completed && (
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
