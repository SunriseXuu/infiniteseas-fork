"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useCurrentAccount, useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import toast from "react-hot-toast";

import AppModal from "@/components/ui/AppModal";
import AppLoading from "@/components/ui/AppLoading";
import TxToast from "@/components/shared/TxToast";

import { addWalletToQuest } from "@/actions/quest.action";
import { waitForReceipt } from "@/actions/system.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { extractMoveAbortCode } from "@/utils/tools";
import { MAIN_PACKAGE_ID } from "@/constant";

export default function CreatePlayerForm({ handleCloseModal }: { handleCloseModal: () => void }) {
  const [username, setUsername] = useState<string>("");
  const [newPlayerId, setNewPlayerId] = useState<string>("");
  const [pending, setPending] = useState<boolean>(false);

  const router = useRouter();
  const currentAccount = useCurrentAccount();
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, toggleTxLock, refetchPlayer, refetchEnergy } = useGlobalContext();

  // Just want to prevent `registering the new player to database` from the try-catch block below
  useEffect(() => {
    if (!currentAccount || !newPlayerId) return;
    // Register this new player to the independent database
    addWalletToQuest({ playerAddr: currentAccount.address, playerId: newPlayerId, playerName: username });
  }, [newPlayerId, currentAccount]);

  async function createAction() {
    if (!currentAccount) return toast.error("Please connect your wallet first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    setPending(true);
    toast.loading("Creating a new player, it may take a while...");

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::player_aggregate::create`,
        arguments: [tx.pure.string(username)],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { created, status, error } = await waitForReceipt({ digest });

      if (status === "success" && created) {
        setNewPlayerId(created[0].reference.objectId);

        await refetchPlayer(undefined, created[0].reference.objectId);
        await refetchEnergy();

        toast.custom(<TxToast title="New player registered successfully!" digest={digest} />);
        router.replace("/game");
      } else if (error) {
        const readableErrMsg = extractMoveAbortCode(error);
        toast.error(`Failed to create new player: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = extractMoveAbortCode(error.message);
        toast.error(`Failed to create new player: ${readableErrMsg}!`);
      }
    }

    setPending(false);
    handleCloseModal();
    toggleTxLock();
  }

  return (
    <AppModal frame="bg-frame-player">
      <div className="w-96 min-h-48 flex flex-col items-center text-2xl text-white py-8 gap-6">
        {!pending ? (
          <>
            <div className="flex flex-col items-center gap-1">
              <h1>Create Your Player Name</h1>
              <Image src="/frontend/item/player-bar.png" alt="player-bar" width={300} height={10} priority />
            </div>

            <div className="flex items-center gap-1">
              <label htmlFor="newPlayerName">Name: </label>
              <input
                id="newPlayerName"
                className="w-32 bg-transparent border-b-[1px] border-white outline-none"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="flex items-center cursor-pointer gap-3" onClick={createAction}>
              <Image src="/frontend/item/left-confirm.png" alt="left-confirm" width={20} height={10} priority />
              <span>Confirm</span>
              <Image src="/frontend/item/right-confirm.png" alt="right-confirm" width={20} height={10} priority />
            </div>
          </>
        ) : (
          <AppLoading size={100} />
        )}
      </div>
    </AppModal>
  );
}
