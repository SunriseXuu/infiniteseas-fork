"use client";

import { useEffect, useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";

import { getPointsPairs } from "@/actions/quest.action";
import { getCurrentPlayerId, suiPlayerInfo } from "@/actions/player.action";

export default function Leaderboard() {
  const [rankList, setRankList] = useState<any[]>([]);
  const [currentPlayerRank, setCurrentPlayerRank] = useState<any>();

  const currentAccount = useCurrentAccount();

  useEffect(() => {
    async function initRankList() {
      const pairs = await getPointsPairs();
      const sortedPairs = [...pairs].sort((a, b) => b.totalRewardPoints - a.totalRewardPoints);

      const rankings = await Promise.all(
        sortedPairs.map(async ({ _id, totalRewardPoints }: any) => {
          const playerId = await getCurrentPlayerId({ owner: _id });
          const { name } = await suiPlayerInfo({ playerId });

          return { playerName: name, points: totalRewardPoints };
        })
      );
      setRankList(rankings);

      const cpRank = sortedPairs.findIndex(({ _id }: { _id: string }) => _id === currentAccount?.address) + 1;
      const cpPoints = sortedPairs.filter(({ _id }: { _id: string }) => _id === currentAccount?.address)[0]
        .totalRewardPoints;
      setCurrentPlayerRank({ rank: cpRank, points: cpPoints });
    }

    initRankList();
  }, []);

  return (
    <div className="fixed top-1/2 right-4 -translate-y-1/2 w-[240px] bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-white z-30">
      <div className="bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%]">
        <h1 className="text-center text-2xl py-3">Leaderboard</h1>
      </div>

      <div className="flex justify-between items-center border-b-[1px] border-b-yellow-600 px-6 py-1">
        <p>Ranking</p>
        <p>Player</p>
        <p>Points</p>
      </div>

      <div className="flex flex-col items-center min-h-[240px] max-h-[260px] overflow-y-auto scrollbar-hidden font-medium">
        {rankList.map((rank, index) => (
          <div
            key={index}
            className="w-full flex justify-between items-center border-b-[1px] border-b-yellow-600 px-9 py-1.5"
          >
            <p>{index + 1}</p>
            <p>{rank.playerName}</p>
            <p>{rank.points}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center border-t-[1px] border-t-yellow-600 text-yellow-400 font-semibold px-9 pt-2 pb-6 mx-1 z-40">
        <p>{currentPlayerRank?.rank}</p>
        <p>You</p>
        <p>{currentPlayerRank?.points}</p>
      </div>
    </div>
  );
}
