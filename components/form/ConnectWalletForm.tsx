"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useConnectWallet, useCurrentAccount, useWallets } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import CreatePlayerForm from "@/components/form/CreatePlayerForm";

import { getCurrentPlayerId } from "@/actions/player.action";
import { addWalletToQuest, getPointsPairs } from "@/actions/quest.action";

import { useGlobalContext } from "@/context/GlobalContext";

export default function ConnectWalletForm({ handleConnectError }: { handleConnectError: () => void }) {
  const [newPlayerFlag, setNewPlayerFlag] = useState<boolean>(false);

  const router = useRouter();

  const wallets = useWallets();
  const { mutateAsync: connectAsync } = useConnectWallet();

  const { refetchPlayer, refetchEnergy } = useGlobalContext();

  async function connectAction() {
    try {
      toast.loading("Try to connect your wallet...");

      const { accounts } = await connectAsync({ wallet: wallets[0] });

      setTimeout(() => {
        toast.loading("Loading your data and assets... it may take a while please be patient and wait!");
      }, 6000);

      await refetchPlayer(accounts[0].address);
      await refetchEnergy(accounts[0].address);

      toast.success("Welcome aboard, Captain!");

      // Check if current player is a new player
      const playerId = await getCurrentPlayerId({ owner: accounts[0].address });
      console.log({playerId});
      
      if (playerId) router.replace("/game");
      else {
      toast("It seems you are a new user, Please create a new User Profile.");
        return setNewPlayerFlag(true);
      }

      // Register this wallet address to Quest database
      const pairs = await getPointsPairs();
      if (!pairs.some(({ _id }: { _id: string }) => _id === accounts[0].address))
        await addWalletToQuest({ playerAddr: accounts[0].address });
    } catch (error: any) {
      toast.error("Failed to connect your wallet!");
      handleConnectError();
    }
  }

  return (
    <>
      {newPlayerFlag && <CreatePlayerForm handleCloseModal={() => setNewPlayerFlag(false)} />}

      <button
        className="w-72 h-20 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
        type="button"
        onClick={connectAction}
      >
        <span className="text-white cursor-pointer text-3xl leading-none mt-1">LOGIN</span>
      </button>
    </>
  );
}
