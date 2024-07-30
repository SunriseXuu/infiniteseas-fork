"use client";

import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation'

import {
  useConnectWallet,
  useCurrentAccount,
  useWallets,
} from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import CreatePlayerForm from "@/components/form/CreatePlayerForm";

import { getCurrentPlayerId } from "@/actions/player.action";
import { addWalletToQuest, getPointsPairs } from "@/actions/quest.action";

import { useGlobalContext } from "@/context/GlobalContext";

export default function ConnectWalletForm() {
  const [newPlayerFlag, setNewPlayerFlag] = useState<boolean>(false);
  const router = useRouter();
  const wallets = useWallets();
  const currentAccount = useCurrentAccount();
  const { mutateAsync: connectAsync } = useConnectWallet();

  const { refetchPlayer, refetchEnergy } = useGlobalContext();

  useEffect(() => {
    // Cannot put this logic in to connectAction directly,
    // because though connectAsync is done, currentAccount is not ready
    async function refetchWhenAccountReady() {
      if (!currentAccount) return;

      await refetchPlayer();
      await refetchEnergy();

      router.replace('/game')
      toast.success("Wallet connected!");
      
      // Register this wallet address to Quest database
      const pairs = await getPointsPairs();
      if (
        !pairs.some(
          ({ _id }: { _id: string }) => _id === currentAccount.address
        )
      )
      await addWalletToQuest({ playerAddr: currentAccount.address });
    }

    refetchWhenAccountReady();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentAccount]);

  async function connectAction() {
    try {
      toast.loading("Connecting your wallet...");

      const { accounts } = await connectAsync({ wallet: wallets[0] });
      // What after connection succeeds is refetchWhenAccountReady

      // Check if current player is a new player
      const playerId = await getCurrentPlayerId({ owner: accounts[0].address });
      if (!playerId) return setNewPlayerFlag(true);
    } catch (error: any) {
      toast.error(`Failed to connect player: ${error.message}!`);
    }
  }

  return (
    <>
      {newPlayerFlag && (
        <CreatePlayerForm handleCloseModal={() => setNewPlayerFlag(false)} />
      )}
      <button
        className="w-72 h-20 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
        type="button"
        onClick={connectAction}
      >
        <span className="text-white cursor-pointer text-3xl leading-none mt-1">
          LOGIN
        </span>
      </button>
    </>
  );
}
