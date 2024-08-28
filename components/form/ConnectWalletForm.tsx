"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ConnectModal, useCurrentAccount } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { checkPlayerInWhitelist, getCurrentPlayerId, getNftByOwner } from "@/actions/player.action";
import { useGlobalContext } from "@/context/GlobalContext";

export default function ConnectWalletForm({
  handleNoWallet,
  handleNewPlayer,
  handlePending,
}: {
  handleNoWallet: () => void;
  handleNewPlayer: () => void;
  handlePending: (flag: boolean) => void;
}) {
  const router = useRouter();

  const [loginFlag, setLoginFlag] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();

  const { refetchPlayer, refetchEnergy } = useGlobalContext();

  useEffect(() => {
    if (!currentAccount || !loginFlag) return;

    (async () => {
      handlePending(true);

      const nft = await getNftByOwner({ owner: currentAccount.address });
      const whiteListFlag = await checkPlayerInWhitelist({ owner: currentAccount.address });
      if (!nft && !whiteListFlag) {
        handlePending(false);

        setTimeout(() => {
          window.open("https://claim.infiniteseas.io/", "_blank");
        }, 2000);

        return toast.error(
          "You are not a Batch 0 NFT holder or in the whitelist! Claim NFT first or join our Discord to access Batch 1."
        );
      }

      // Make sure clear the local storage before login
      // Avoid the old storage data for switching account
      localStorage.removeItem("skill-process-ids");
      localStorage.removeItem("roster-ids");

      try {
        toast.loading("Try to connect your wallet...");

        // If on a wrong network, show an error message
        // Currently it only returns sui:unknown or sui:testnet
        // Sui Wallet with Sui Testnet => sui:testnet
        // Sui Wallet with Baku => sui:unknown
        // Razor Wallet with Baku => sui:testnet
        if (!currentAccount.chains.some((chain) => ["sui:unknown", "sui:testnet"].includes(chain))) {
          handlePending(false);
          return toast.error(
            "Your wallet is connected to a different network. Please switch it manually in your wallet plugin."
          );
        }

        // Check if current player is a new player
        const playerId = await getCurrentPlayerId({ owner: currentAccount.address });

        if (playerId) {
          setTimeout(() => {
            toast.loading("Loading your data and assets... it may take a while please be patient and wait!");
          }, 6000);

          await refetchPlayer(currentAccount.address);
          await refetchEnergy(currentAccount.address);

          toast.success("Welcome aboard, Captain!");
          router.replace("/game");
        } else {
          await refetchPlayer(currentAccount.address);
          await refetchEnergy(currentAccount.address);

          handleNewPlayer();
          toast("Seems like you are a new player, please create your profile.");
        }
      } catch (error: any) {
        if (error.message === "Rejected from user") toast.error("Rejected from user!");
        else if (error.message === "Cannot read properties of undefined (reading 'features')") handleNoWallet();
        else toast.error("Failed to connect your wallet!");
      }
    })();
  }, [currentAccount, handleNewPlayer, handleNoWallet, handlePending, loginFlag, refetchEnergy, refetchPlayer, router]);

  return (
    <ConnectModal
      trigger={
        <button
          className="w-72 h-20 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center"
          type="button"
          onClick={() => setLoginFlag(true)}
        >
          <span className="text-white cursor-pointer text-3xl leading-none mt-1">LOGIN</span>
        </button>
      }
      open={open}
      onOpenChange={(isOpen) => setOpen(isOpen)}
    />
  );
}
