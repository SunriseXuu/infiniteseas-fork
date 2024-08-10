"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useCurrentAccount } from "@mysten/dapp-kit";

import AppLoading from "@/components/ui/AppLoading";

import { getPointsPairs } from "@/actions/quest.action";
import { getPlayerNft } from "@/actions/player.action";

export default function Leaderboard({ handleCloseMenu }: { handleCloseMenu: () => void }) {
  const [rankList, setRankList] = useState<any[]>([]);
  const [currentPlayerRank, setCurrentPlayerRank] = useState<any>();
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();

  useEffect(() => {
    async function initRankList() {
      setPending(true);

      // For other players
      const pairs = await getPointsPairs();
      const sortedPairs = [...pairs].sort((a, b) => b.totalRewardPoints - a.totalRewardPoints);
      const rankings = sortedPairs.map(({ playerName, totalRewardPoints }) => {
        return { playerName, points: totalRewardPoints };
      });
      setRankList(rankings);

      // For the current player
      if (!currentAccount) return;
      const nft = await getPlayerNft({ owner: currentAccount.address });
      const cpRank =
        sortedPairs.findIndex(
          ({ wallet, nft_id }: { wallet: string; nft_id: string }) =>
            wallet === currentAccount.address || (nft && nft_id === nft.id)
        ) + 1;
      const cpPoints = sortedPairs.filter(
        ({ wallet, nft_id }: { wallet: string; nft_id: string }) =>
          wallet === currentAccount.address || (nft && nft_id === nft.id)
      );
      setCurrentPlayerRank({ cpRank, cpPoints: cpPoints && cpPoints.length > 0 ? cpPoints[0].totalRewardPoints : 0 });

      setPending(false);
    }

    initRankList();
  }, [currentAccount?.address]);

  return (
    <div className="relative w-[240px] bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-white z-30">
      <Image
        className="absolute top-4 right-3 cursor-pointer z-40"
        src="/frontend/icon/x-mark.png"
        alt="x-icon"
        width={24}
        height={24}
        priority
        onClick={handleCloseMenu}
      />

      <div className="bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%]">
        <h1 className="text-center text-2xl py-3">Leaderboard</h1>
      </div>

      <div className="flex justify-between items-center border-b-[1px] border-b-yellow-600 px-6 py-1">
        <p>Ranking</p>
        <p>Player</p>
        <p>Points</p>
      </div>

      <div className="flex flex-col items-center min-h-[240px] max-h-[260px] overflow-y-auto scrollbar-hidden font-medium">
        {!pending ? (
          rankList.map((rank, index) => (
            <div
              key={index}
              className="w-full flex justify-between items-center border-b-[1px] border-b-yellow-600 px-9 py-1.5"
            >
              <p>{index + 1}</p>
              <p>{rank.playerName}</p>
              <p>{rank.points}</p>
            </div>
          ))
        ) : (
          <AppLoading size={80} />
        )}
      </div>

      {/* Rank and points of the current player */}
      {currentPlayerRank && !pending && (
        <div className="flex justify-between items-center border-t-[1px] border-t-yellow-600 text-yellow-400 font-semibold px-9 pt-2 pb-6 mx-1 z-40">
          <p>{currentPlayerRank?.cpRank}</p>
          <p>You</p>
          <p>{currentPlayerRank?.cpPoints}</p>
        </div>
      )}
    </div>
  );
}
