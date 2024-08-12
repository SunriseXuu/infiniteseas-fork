"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { getPlayerNft, suiPlayerInfo } from "@/actions/player.action";
import { getPointsPairs } from "@/actions/quest.action";

export default function IslandTopbar({
  islandOwnerId,
  islandOwnerName,
  islandOwnerExp,
  islandOwnerLevel,
  oreLeft,
  woodLeft,
  seedsLeft,
  shipsCount,
}: {
  islandOwnerId: string;
  islandOwnerName: string;
  islandOwnerExp: number;
  islandOwnerLevel: number;
  oreLeft: number;
  woodLeft: number;
  seedsLeft: number;
  shipsCount: number;
}) {
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [islandOwnerPoints, setIslandOwnerPoints] = useState<number>(0);

  useEffect(() => {
    (async () => {
      if (!islandOwnerId) return setAvatarUrl("");

      // Find out avatar url from local storage
      const islandOwnerNft = localStorage.getItem("islandOwnerNft");
      setAvatarUrl(islandOwnerNft ? islandOwnerNft : "frontend/icon/avatar.png");

      // Cache the NFT avatar image URL here
      const nft = await getPlayerNft({ owner: islandOwnerId });
      if (nft && nft.imageUrl) {
        setAvatarUrl(nft.imageUrl);
        localStorage.setItem("islandOwnerNft", nft.imageUrl);
      }

      // Prepare reward points
      const playerInfo = await suiPlayerInfo({ playerId: islandOwnerId });
      const pairs = await getPointsPairs();
      const ps = pairs.filter(
        ({ wallet, nft_id }: { wallet: string; nft_id: string }) =>
          wallet === playerInfo.owner || (nft && nft_id === nft.id)
      );
      setIslandOwnerPoints(ps && ps.length > 0 ? ps[0].totalRewardPoints : 0);
    })();
  }, [islandOwnerId]);

  const resources = [
    { id: 1, title: "Ore", count: oreLeft, iconUrl: "/frontend/resource/ore.png" },
    { id: 0, title: "Wood", count: woodLeft, iconUrl: "/frontend/resource/wood.png" },
    { id: 2, title: "Seeds", count: seedsLeft, iconUrl: "/frontend/resource/seeds.png" },
    { id: 3, title: "Ships", count: shipsCount, iconUrl: "/frontend/resource/ship.png" },
  ];

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 w-3/5 h-[150px] flex flex-col bg-frame-topbar bg-center bg-no-repeat bg-cotain bg-[length:100%_100%] px-16 py-8 gap-6 z-40">
      <div className="flex justify-between items-center w-full h-1/2">
        <div className="flex items-center gap-2">
          <Image
            className={avatarUrl ? "rounded-full" : ""}
            src={avatarUrl ? avatarUrl : "/frontend/icon/avatar.png"}
            alt="avatar-icon"
            width={48}
            height={48}
            priority
          />

          <h1 className="text-xl text-white">
            {islandOwnerName ? `${islandOwnerName}'s island` : "Island can be claimed"}
          </h1>
        </div>

        <div className="flex items-center gap-1">
          <Image src="/frontend/icon/points.png" alt="points" width={50} height={50} priority />
          <p className="text-white">Reward Points: {islandOwnerPoints}</p>
        </div>

        <div className="flex items-center gap-1">
          <Image src="/frontend/icon/points.png" alt="points" width={50} height={50} priority />
          <p className="text-white">Exp: {islandOwnerExp}</p>
        </div>

        <div className="flex items-center gap-1">
          <Image src="/frontend/icon/points.png" alt="points" width={50} height={50} priority />
          <p className="text-white">Level: {islandOwnerLevel}</p>
        </div>
      </div>

      <div className="w-full h-1/2 flex justify-evenly items-center gap-4">
        {resources.map((resource) => (
          <div key={resource.id} className="flex items-center gap-1">
            <Image src={resource.iconUrl} alt="resource-icon" width={40} height={40} priority />
            <p className="text-white">
              {resource.title}: {resource.count}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
