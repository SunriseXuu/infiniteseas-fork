// Each player has 5 rosters, numbered 0-4.
// The roster numbered 0 is the "unassigned roster", where newly built ships are initially added.
// Rosters numbered 1-4 can each accommodate 4 ships.
// This form can help players transfer their ships from one roster to another.

"use client";

import Image from "next/image";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import { bcs } from "@mysten/bcs";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";
import { useGlobalContext } from "@/context/GlobalContext";
import { CONFIGURATION?.MAIN_PACKAGE_ID } from "@/constant";

import { getCache, publishData } from "@/actions/redis.action";
import { waitForReceipt } from "@/actions/system.action";

import { client } from "@/utils/sui.client";
import { transferErrIntoReadableMsg } from "@/utils/tools";
import { PLAY_ADD_ROSTER_SOUND, PLAY_BUTTON_CLICK_SOUND, PLAY_UNASSIGNED_ROSTER_SOUND } from "@/utils/audio";

export default function TransferShipForm({
  fromRosterId,
  shipId,
  toRosterId,
  toPosition,
  actionFlag,
}: {
  fromRosterId: string;
  shipId: string;
  toRosterId: string;
  toPosition: number;
  actionFlag: boolean; // true for adding, false for reomveing
}) {
  const { txLock, currentPlayerId, toggleTxLock, refetchPlayer } = useGlobalContext();

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  async function transferAction(assignToRoster: boolean) {
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");

    // Validation when the action is adding
    if (actionFlag && toPosition >= 4) return toast.error("A roster can contain up to 4 ships only!");
    else if (actionFlag && !shipId) return toast.error("No ship is available from your Unassigned Roster!");

    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    toast.loading("Ship transferring, it may take a while...");

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      const targetPosition = bcs.vector(bcs.u64()).serialize([toPosition]).toBytes();

      tx.moveCall({
        target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::roster_aggregate::transfer_ship`,
        arguments: [
          tx.object(fromRosterId),
          tx.object(currentPlayerId),
          tx.object(shipId),
          tx.object(toRosterId),
          tx.pure(targetPosition),
        ],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        assignToRoster ? PLAY_ADD_ROSTER_SOUND() : PLAY_UNASSIGNED_ROSTER_SOUND();
        await refetchPlayer();
        const cachedRosterFrom = await getCache(fromRosterId);
        const cachedRosterTo = await getCache(toRosterId);
        if (cachedRosterFrom)
          publishData({
            ...cachedRosterFrom,
            shipsCount: cachedRosterFrom.shipsCount - 1,
            shipIds: cachedRosterFrom.shipIds.filter((id) => id !== shipId),
          });
        if (cachedRosterTo)
          publishData({
            ...cachedRosterTo,
            shipsCount: cachedRosterTo.shipsCount + 1,
            shipIds: [...cachedRosterTo.shipIds, shipId],
          });

        toast.custom(<TxToast title="Ship transferred successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to transfer ship: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to transfer ship: ${readableErrMsg}!`);
      }
    }

    toggleTxLock();
  }

  return (
    <>
      {actionFlag ? (
        <div className="w-full flex justify-center items-center">
          <div
            className="w-16 h-16 flex justify-center items-center cursor-pointer bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
            onClick={() => {
              PLAY_BUTTON_CLICK_SOUND();
              transferAction(true);
            }}
          >
            <span className="text-5xl text-white -mt-2">+</span>
          </div>
        </div>
      ) : (
        <Image
          className="absolute top-2 right-2.5 cursor-pointer"
          src="/frontend/icon/x-mark.png"
          alt="x-icon"
          width={28}
          height={28}
          priority
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            transferAction(false);
          }}
        />
      )}
    </>
  );
}
