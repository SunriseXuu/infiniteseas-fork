"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import toast from "react-hot-toast";

import AppModal from "@/components/ui/AppModal";
import AppLoading from "@/components/ui/AppLoading";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";

import { transferErrIntoReadableMsg } from "@/utils/tools";
import { client } from "@/utils/sui.client";

import { useGlobalContext } from "@/context/GlobalContext";
import { CONFIGURATION?.MAIN_PACKAGE_ID } from "@/constant";

export default function CreatePlayerForm({ handleCloseModal }: { handleCloseModal: (registerFlag: boolean) => void }) {
  const { txLock, toggleTxLock, refetchPlayer, refetchEnergy } = useGlobalContext();

  const router = useRouter();

  const [username, setUsername] = useState<string>("");
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  async function createAction() {
    if (!currentAccount) return toast.error("Please connect your wallet first!");
    if (!username) return toast.error("Please enter your player nickname!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();
    setPending(true);

    toast.loading("Creating a new player, it may take a while...");

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      tx.moveCall({
        target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::player_aggregate::create`,
        arguments: [tx.pure.string(username)],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { created, status, error } = await waitForReceipt({ digest });

      if (status === "success" && created) {
        await refetchPlayer(undefined, created[0].reference.objectId);
        await refetchEnergy();

        toast.custom(<TxToast title="New player registered successfully!" digest={digest} />);
        handleCloseModal(true);
        router.replace("/game");
      } else if (error) {
        handleCloseModal(false);
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to create new player: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      handleCloseModal(false);
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to create new player: ${readableErrMsg}!`);
      }
    }

    setPending(false);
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
