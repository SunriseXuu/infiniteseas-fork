"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ConnectModal, useCurrentAccount, useDisconnectWallet } from "@mysten/dapp-kit";
import { getFaucetHost, requestSuiFromFaucetV0 } from "@mysten/sui/faucet";
import toast from "react-hot-toast";

import ContactButtons from "@/components/shared/ContactButtons";
import AppLoading from "@/components/ui/AppLoading";
import EnergyOnboardingForm from "@/components/form/EnergyOnboardingForm";

import { getNftById } from "@/actions/player.action";
import { getLeaderboard } from "@/actions/quest.action";

import { truncateString } from "@/utils/tools";

export default function Page() {
  const [rankList, setRankList] = useState<any[]>([]);
  const [leaderboardpending, setLeaderboardPending] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutate: disconnect } = useDisconnectWallet();

  useEffect(() => {
    (async () => {
      setLeaderboardPending(true);
      await prepareLeaderboard();
      setLeaderboardPending(false);

      setInterval(async () => {
        await prepareLeaderboard();
      }, 15000);
    })();
  }, []);

  async function prepareLeaderboard() {
    const pairs = await getLeaderboard();
    const sortedPairs = [...pairs].sort((a, b) => b.totalRewardPoints - a.totalRewardPoints);

    const rankings = await Promise.all(
      sortedPairs.map(async ({ nft_id: nftId, wallet, playerName, totalRewardPoints }, index) => {
        if (index < 3 && nftId) {
          const nft = await getNftById({ nftId });

          return {
            avatarUrl: nft && nft.imageUrl ? nft.imageUrl : undefined,
            nftId,
            wallet,
            playerName,
            points: totalRewardPoints,
          };
        }

        return { nftId, wallet, playerName, points: totalRewardPoints };
      })
    );

    setRankList(rankings);
  }

  // When you are on sui testnet, uncomment this
  async function claimSui() {
    if (!currentAccount) return toast.error("Please connect your wallet first!");
    toast.loading("Claiming SUI coin...");

    try {
      await requestSuiFromFaucetV0({
        host: getFaucetHost("testnet"),
        recipient: currentAccount.address,
      });

      toast.success("1 SUI coin claimed!");
    } catch (error: any) {
      toast.error("Failed to claim SUI coin! Please come back later.");
    }
  }

  return (
    <div className="lg:h-screen relative flex justify-center items-center bg-[#060615] max-lg:px-16 max-lg:py-24">
      <div className="lg:fixed lg:w-[992px] flex max-lg:flex-col text-white lg:gap-4 max-lg:gap-12">
        <div className="basis-3/5 flex flex-col gap-4">
          {/* Faucets */}
          <div className="flex flex-col items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] px-12 py-8 gap-4">
            <div className="w-full flex flex-col items-center">
              <div className="w-full flex justify-between items-center">
                <Image src="/frontend/onboarding/skeleton-left.png" alt="bone" width={100} height={25} priority />
                <h2 className="md:text-3xl text-center font-bold">Infinite Seas Faucet</h2>
                <Image src="/frontend/onboarding/skeleton-right.png" alt="bone" width={100} height={25} priority />
              </div>

              <Image
                className="w-full"
                src="/frontend/onboarding/stick.png"
                alt="stick"
                width={100}
                height={25}
                priority
              />

              <p className="text-sm text-[#FFCD92]">Only for Infinite Sea Batch 0 NFT holders</p>
            </div>

            <div className="w-full rounded-lg bg-[#3C3C3C] px-4 py-2">
              <input
                className="w-full bg-transparent placeholder:text-[#777777] outline-none py-1"
                type="text"
                placeholder="Please connect your wallet first!"
                defaultValue={currentAccount?.address}
                disabled
              />
            </div>

            <div className="flex flex-col items-center font-bold gap-3">
              {/* When you are on sui testnet, uncomment this */}
              <button
                className="w-64 h-16 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center gap-3"
                type="button"
                onClick={claimSui}
              >
                <Image src="/frontend/onboarding/sui.png" alt="sui-logo" width={32} height={32} priority />
                <span className="text-xl leading-none mt-1">CLAIM SUI</span>
              </button>

              {/* When you are on mvmt devnet, uncomment this */}
              {/* <Link
                href="https://faucet.movementlabs.xyz/?network=sui"
                target="_blank"
                className="w-64 h-16 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center gap-3"
              >
                 <Image
                  className="rounded-full"
                  src="/frontend/onboarding/mvmt.svg"
                  alt="mvmt-logo"
                  width={36}
                  height={36}
                  priority
                />
                <span className="text-xl leading-none mt-1">CLAIM MOVE</span> 
              </Link>*/}

              <EnergyOnboardingForm />
            </div>
          </div>

          {/* Top players */}
          <div className="max-lg:hidden relative flex flex-col items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] p-8 gap-4">
            <Image
              className="absolute -top-8 -left-16"
              src="/frontend/onboarding/face.png"
              alt="face-img"
              width={128}
              height={128}
              priority
            />

            <h2 className="text-3xl font-bold">TOP PLAYERS</h2>

            <div className="w-full h-full flex justify-between gap-2">
              <div className="basis-3/5 flex flex-col justify-between items-center bg-[#FFB800] rounded-xl p-4">
                <div className="w-full flex justify-between items-center">
                  <h1 className="text-5xl font-bold">#1</h1>
                  {rankList && rankList.length > 0 && (
                    <div className="flex items-center gap-1">
                      <Image
                        className="rounded-full"
                        src={rankList[0].avatarUrl ? rankList[0].avatarUrl : "/frontend/icon/avatar.png"}
                        alt="avatar-img"
                        width={56}
                        height={56}
                        priority
                      />
                      {rankList[0].playerName ? (
                        <h2 className="text-xl font-bold">{rankList[0].playerName}</h2>
                      ) : (
                        <h2 className="text-xl font-bold">
                          {truncateString(rankList[0].nftId ? rankList[0].nftId : rankList[0].wallet)}
                        </h2>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center text-3xl font-bold gap-2">
                  <h2>POINTS: </h2>
                  {rankList && rankList.length > 0 && <h2>{rankList[0].points}</h2>}
                </div>
              </div>

              <div className="basis-2/5 flex flex-col gap-2">
                <div className="flex-1 flex flex-col justify-between items-center bg-[#535353] rounded-xl px-4 py-2">
                  <div className="w-full flex flex-col justify-between items-center gap-3">
                    <div className="w-full flex justify-between items-center">
                      <h3 className="text-xl font-bold">#2</h3>
                      {rankList && rankList.length > 1 && (
                        <div className="flex items-center gap-1">
                          <Image
                            className="rounded-full"
                            src={rankList[1].avatarUrl ? rankList[1].avatarUrl : "/frontend/icon/avatar.png"}
                            alt="avatar-img"
                            width={36}
                            height={36}
                            priority
                          />
                          {rankList[1].playerName ? (
                            <h3 className="font-bold">{rankList[1].playerName}</h3>
                          ) : (
                            <h3 className="font-bold">
                              {truncateString(rankList[1].nftId ? rankList[1].nftId : rankList[1].wallet)}
                            </h3>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center text-xl gap-1.5">
                      <h3 className="text-lg">POINTS: </h3>
                      {rankList && rankList.length > 1 && <h3>{rankList[1].points}</h3>}
                    </div>
                  </div>
                </div>

                <div className="flex-1 flex flex-col justify-between items-center bg-[#535353] rounded-xl px-4 py-2">
                  <div className="w-full flex flex-col justify-between items-center gap-3">
                    <div className="w-full flex justify-between items-center">
                      <h3 className="text-xl font-bold">#3</h3>
                      {rankList && rankList.length > 2 && (
                        <div className="flex items-center gap-1">
                          <Image
                            className="rounded-full"
                            src={rankList[2].avatarUrl ? rankList[2].avatarUrl : "/frontend/icon/avatar.png"}
                            alt="avatar-img"
                            width={36}
                            height={36}
                            priority
                          />
                          {rankList[2].playerName ? (
                            <h3 className="font-bold">{rankList[2].playerName}</h3>
                          ) : (
                            <h3 className="font-bold">
                              {truncateString(rankList[2].nftId ? rankList[2].nftId : rankList[2].wallet)}
                            </h3>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center text-xl gap-1.5">
                      <h3 className="text-lg">POINTS: </h3>
                      {rankList && rankList.length > 1 && <h3>{rankList[2].points}</h3>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="relative basis-2/5 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-white">
          <Image
            className="absolute -top-9 -right-12 rotate-[27deg]"
            src="/frontend/onboarding/cron.png"
            alt="cron-img"
            width={128}
            height={128}
            priority
          />

          <div className="bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
            <h1 className="text-center text-3xl py-4">Leaderboard</h1>
          </div>

          <div className="flex justify-between items-center border-b-[1px] border-b-yellow-600 text-lg px-8 py-3">
            <p>Ranking</p>
            <p>Player/NFT/Address</p>
            <p>Points</p>
          </div>

          <div className="h-[560px] flex flex-col items-center text-lg font-medium overflow-y-auto scrollbar-hidden">
            {!leaderboardpending ? (
              rankList.map((rank, index) => (
                <div
                  key={index}
                  className="w-full flex justify-between items-center border-b-[1px] border-b-yellow-600 px-12 py-3"
                >
                  <p>{index + 1}</p>
                  {rank.playerName ? (
                    <p>{rank.playerName}</p>
                  ) : (
                    <p>{truncateString(rank.nftId ? rank.nftId : rank.wallet)}</p>
                  )}
                  <p>{rank.points}</p>
                </div>
              ))
            ) : (
              <AppLoading size={150} />
            )}
          </div>

          <div className="h-[20px]" />
        </div>
      </div>

      <div className="absolute top-6 left-6 flex items-center gap-3">
        <Link
          href="/"
          className="w-36 h-12 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
        >
          <span className="text-white text-lg leading-none mt-1">GO BACK</span>
        </Link>

        {!currentAccount ? (
          <ConnectModal
            trigger={
              <button
                className="w-36 h-12 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
                type="button"
              >
                <span className="text-white text-lg leading-none mt-1">CONNECT</span>
              </button>
            }
            open={open}
            onOpenChange={(isOpen) => setOpen(isOpen)}
          />
        ) : (
          <button
            className="w-44 h-12 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
            type="button"
            onClick={() => {
              disconnect();
              setOpen(false);
            }}
          >
            <span className="text-white text-lg leading-none mt-1">DISCONNECT</span>
          </button>
        )}
      </div>

      <ContactButtons />
    </div>
  );
}
