"use client";

import { useRouter } from "next/navigation";
import { useConnectWallet, useWallets } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { getCurrentPlayerId } from "@/actions/player.action";
import { useGlobalContext } from "@/context/GlobalContext";

export default function ConnectWalletForm({
  handleNoWallet,
  handleNewPlayer,
  handlePending,
}: {
  handleNoWallet: (code: string) => void;
  handleNewPlayer: () => void;
  handlePending: (flag: boolean) => void;
}) {
  const router = useRouter();

  const wallets = useWallets();
  const { mutateAsync: connectAsync } = useConnectWallet();

  const { refetchPlayer, refetchEnergy } = useGlobalContext();

  async function connectAction() {
    handlePending(true);

    try {
      toast.loading("Try to connect your wallet...");

      const { accounts } = await connectAsync({ wallet: wallets[0] });

      // If on a wrong network
      if (!accounts[0].chains.includes("sui:testnet")) {
        handlePending(false);
        return toast.error(
          "Your wallet is connected to a different network. Please switch to `Sui Testnet` manually in your wallet plugin."
        );
      }

      setTimeout(() => {
        toast.loading("Loading your data and assets... it may take a while please be patient and wait!");
      }, 6000);

      await refetchPlayer(accounts[0].address);
      await refetchEnergy(accounts[0].address);

      // Check if current player is a new player
      const playerId = await getCurrentPlayerId({ owner: accounts[0].address });
      if (playerId) {
        toast.success("Welcome aboard, Captain!");
        router.replace("/game");
      } else {
        toast("Seems like you are a new player, please create your profile.");
        handleNewPlayer();
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") return toast.error("Rejected from user!");
      toast.error("Failed to connect your wallet!");
      if (error.message === "Cannot read properties of undefined (reading 'features')") handleNoWallet("NO_WALLET");
    }
  }

  return (
    <button
      className="w-72 h-20 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
      type="button"
      onClick={connectAction}
    >
      <span className="text-white cursor-pointer text-3xl leading-none mt-1">LOGIN</span>
    </button>
  );
}
