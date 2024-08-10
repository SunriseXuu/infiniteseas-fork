"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useCurrentAccount } from "@mysten/dapp-kit";

import AppLoading from "@/components/ui/AppLoading";

import { getPlayerNft } from "@/actions/player.action";
import {
  getAllNewbieQuestsByNft,
  getAllNewbieQuestsByOwner,
  getAllQuestsByNft,
  getAllQuestsByOwner,
} from "@/actions/quest.action";

export default function QuestsMenu({ handleCloseMenu }: { handleCloseMenu: () => void }) {
  const [page, setPage] = useState<number>(1);
  const [dailyQuestList, setDailyQuestList] = useState<any[]>([]);
  const [newbieQuestList, setNewbieQuestList] = useState<any[]>([]);
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();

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

  useEffect(() => {
    (async () => {
      if (!currentAccount) return;
      setPending(true);

      // Get the NFT objectId of the current player if he/she has one.
      const nft = await getPlayerNft({ owner: currentAccount.address });

      // For daily quests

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

      // For newbie initial quests

      let newbieQuests = [];
      if (nft && nft.id)
        newbieQuests = await getAllNewbieQuestsByNft({ playerAddr: currentAccount.address, nftId: nft.id });
      else newbieQuests = await getAllNewbieQuestsByOwner({ playerAddr: currentAccount.address });

      const formattedNewbieQuests = newbieQuests.map(({ questName, completed }: any) => {
        let questContent = "";
        let totalRewardPoints = 0;

        if (questName === "walletCreated") {
          questContent = "Create and connect your wallet";
          totalRewardPoints = 2;
        } else if (questName === "claimedIsland") {
          questContent = "Claim your first island";
          totalRewardPoints = 5;
        } else if (questName === "minedOreQuantity") {
          questContent = "Mine 5 ores and harvest";
          totalRewardPoints = 3;
        } else if (questName === "cutWoodQuantity") {
          questContent = "Cut 5 woods and harvest";
          totalRewardPoints = 3;
        } else if (questName === "plantedCottonQuantity") {
          questContent = "Plant 1 seed and harvest";
          totalRewardPoints = 3;
        } else if (questName === "first4Craft") {
          questContent = "Craft your first 4 ships";
          totalRewardPoints = 10;
        } else if (questName === "addedToRoster1ShipQuantity") {
          questContent = "Add 4 ships to your Roster1";
          totalRewardPoints = 5;
        } else if (questName === "shipOrderArranged") {
          questContent = "Arrange your ship order | coming soon";
          totalRewardPoints = 3;
        } else if (questName === "rosterSailed") {
          questContent = "Launch your first sail";
          totalRewardPoints = 10;
        } else if (questName === "firstPveWin") {
          questContent = "Win your first PvE battle";
          totalRewardPoints = 15;
        }

        return { questName, questContent, completed, totalRewardPoints };
      });

      setNewbieQuestList(formattedNewbieQuests);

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
