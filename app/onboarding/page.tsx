"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useConnectWallet, useWallets } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import ContactButtons from "@/components/shared/ContactButtons";
import AppLoading from "@/components/ui/AppLoading";

import { getPointsPairs } from "@/actions/quest.action";
import { getCurrentPlayerId, suiPlayerInfo } from "@/actions/player.action";
import EnergyOnboardingForm from "@/components/form/EnergyOnboardingForm";

export default function page() {
  const [ownerAddr, setOwnerAddr] = useState<string>("");
  const [rankList, setRankList] = useState<any[]>([]);

  const [noWalletFlag, setNoWalletFlag] = useState<boolean>(false);
  const [faucetMenuFlag, setFaucetMenuFlag] = useState<boolean>(false);
  const [leaderboardpending, setLeaderboardPending] = useState<boolean>(false);

  const wallets = useWallets();
  const { mutateAsync: connectAsync } = useConnectWallet();

  useEffect(() => {
    async function initRankList() {
      setLeaderboardPending(true);

      const pairs = await getPointsPairs();
      const sortedPairs = [...pairs].sort((a, b) => b.totalRewardPoints - a.totalRewardPoints);

      const rankings = (
        await Promise.all(
          sortedPairs.map(async ({ _id: owner, totalRewardPoints: points }: any) => {
            const playerId = await getCurrentPlayerId({ owner });
            if (!playerId) return { playerName: null, points: null };

            const { name: playerName } = await suiPlayerInfo({ playerId });
            return { playerName, points };
          })
        )
      ).filter(({ playerName, points }) => playerName !== null && points !== null);
      setRankList(rankings);

      setLeaderboardPending(false);
    }

    initRankList();
  }, []);

  async function login() {}

  async function claimMove() {}

  async function connectWallet() {
    try {
      toast.loading("Try to connect your wallet...");

      const { accounts } = await connectAsync({ wallet: wallets[0] });

      if (accounts && accounts.length > 0) toast.success("Wallet connected!");
      else setNoWalletFlag(true);
    } catch (error: any) {
      toast.error(`Failed to connect player: ${error.message}!`);
    }
  }

  async function handleFaucetClicked() {
    setFaucetMenuFlag(true);
  }

  return (
    <div
      className={`w-full h-screen fixed top-0 left-0 flex justify-center items-center ${
        faucetMenuFlag ? "bg-[#060615]" : ""
      } z-40`}
    >
      {/* No wallet menu */}
      {noWalletFlag && (
        <div className="w-2/3 flex flex-col bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-white p-8 gap-4">
          <h2 className="text-3xl font-bold">Seems like there is no wallet plugin in your browser</h2>

          <div className="flex justify-center items-center gap-4">
            <Link
              href="https://chromewebstore.google.com/detail/sui-wallet/opcgpfmipidbgpenhmajoajpbobppdil"
              target="_blank"
              className="w-36 h-12 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
            >
              <span className="text-white text-lg leading-none mt-1">Install</span>
            </Link>
            <button
              className="w-36 h-12 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
              type="button"
              onClick={() => setNoWalletFlag(true)}
            >
              <span className="text-white text-lg leading-none mt-1">Cancel</span>
            </button>
          </div>
        </div>
      )}

      {!faucetMenuFlag ? (
        <>
          <Image
            className="absolute w-full h-full z-0"
            src="/frontend/onboarding/cover.png"
            alt="cover-img"
            width={1024}
            height={768}
          />

          <Image
            className="w-2/3 absolute top-1/3 left-1/2 -translate-x-1/2 z-10"
            src="/frontend/onboarding/title.png"
            alt="title-img"
            width={1000}
            height={200}
          />

          <div className="w-1/3 absolute top-3/4 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center font-bold gap-6">
            <button
              className="w-72 h-20 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
              type="button"
              onClick={login}
            >
              <span className="text-white text-3xl leading-none mt-1">LOGIN</span>
            </button>

            <button
              className="w-72 h-20 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex flex-col justify-center items-center"
              type="button"
              onClick={handleFaucetClicked}
            >
              <span className="text-white text-3xl leading-none mt-1">FAUCET</span>
              <span className="text-[#D39853] text-sm leading-none mt-1">Move Testnet Faucet</span>
            </button>
          </div>

          <ContactButtons />
        </>
      ) : (
        <>
          <div className="w-2/3 flex text-white gap-4">
            <div className="basis-3/5 flex flex-col gap-4">
              {/* Faucets */}
              <div className="flex flex-col items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] px-16 py-8 gap-4">
                <div className="w-full flex flex-col items-center">
                  <div className="flex justify-between items-end">
                    <Image src="/frontend/onboarding/skeleton-left.png" alt="bone" width={100} height={25} priority />
                    <h2 className="text-3xl font-bold">Infinite Seas Faucet</h2>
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
                    placeholder="Enter your address here"
                    value={ownerAddr}
                    onChange={(e) => setOwnerAddr(e.target.value)}
                  />
                </div>

                <div className="flex flex-col items-center font-bold gap-3">
                  <button
                    className="w-64 h-16 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center gap-3"
                    type="button"
                    onClick={claimMove}
                  >
                    <Image src="/frontend/onboarding/movement.png" alt="movement" width={42} height={42} priority />
                    <span className="text-xl leading-none mt-1">GLAIM MOVE</span>
                  </button>

                  <EnergyOnboardingForm owner={ownerAddr} />
                </div>
              </div>

              {/* Top players */}
              <div className="relative flex flex-col items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] p-8 gap-4">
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
                      <div className="flex items-center gap-1">
                        <Image src="/frontend/icon/avatar.png" alt="avatar-img" width={42} height={42} priority />
                        <h2 className="text-3xl font-bold">KEVIN</h2>
                      </div>
                    </div>

                    <h2 className="text-3xl font-bold">POINTS: 293847</h2>
                  </div>

                  <div className="basis-2/5 flex flex-col gap-2">
                    <div className="flex-1 flex flex-col justify-between items-center bg-[#535353] rounded-xl px-4 py-2">
                      <div className="w-full flex flex-col justify-between items-center gap-3">
                        <div className="w-full flex justify-between items-center">
                          <h3 className="text-xl font-bold">#2</h3>
                          <div className="flex items-center gap-1">
                            <Image src="/frontend/icon/avatar.png" alt="avatar-img" width={24} height={24} priority />
                            <h3 className="text-xl font-bold">Sunil</h3>
                          </div>
                        </div>

                        <h3 className="text-xl">POINTS: 293847</h3>
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col justify-between items-center bg-[#535353] rounded-xl px-4 py-2">
                      <div className="w-full flex flex-col justify-between items-center gap-3">
                        <div className="w-full flex justify-between items-center">
                          <h3 className="text-xl font-bold">#3</h3>
                          <div className="flex items-center gap-1">
                            <Image src="/frontend/icon/avatar.png" alt="avatar-img" width={24} height={24} priority />
                            <h3 className="text-xl font-bold">Mich</h3>
                          </div>
                        </div>

                        <h3 className="text-xl">POINTS: 293847</h3>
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
                <p>Player</p>
                <p>Points</p>
              </div>

              <div className="flex flex-col items-center text-lg font-medium overflow-y-auto scrollbar-hidden">
                {!leaderboardpending ? (
                  rankList.map((rank, index) => (
                    <div
                      key={index}
                      className="w-full flex justify-between items-center border-b-[1px] border-b-yellow-600 px-12 py-3"
                    >
                      <p>{index + 1}</p>
                      <p>{rank.playerName}</p>
                      <p>{rank.points}</p>
                    </div>
                  ))
                ) : (
                  <AppLoading />
                )}
              </div>
            </div>
          </div>

          <button
            className="absolute top-6 left-6 w-36 h-12 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
            type="button"
            onClick={() => setFaucetMenuFlag(false)}
          >
            <span className="text-white text-lg leading-none mt-1">GO BACK</span>
          </button>

          <ContactButtons />
        </>
      )}
    </div>
  );
}
