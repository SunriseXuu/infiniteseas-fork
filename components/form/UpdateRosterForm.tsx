// This form can help players to know the latest position of the roster
// on the map after the given roster departs.

"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { MainGame } from "@/game/scenes/MainGame";

import { waitForReceipt } from "@/actions/system.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { extractMoveAbortCode } from "@/utils/tools";
import { MAIN_PACKAGE_ID } from "@/constant";

export default function UpdateRosterForm({ rosterId }: { rosterId: string }) {
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, currentPlayerId, toggleTxLock, refetchPlayer } = useGlobalContext();
  const { gameRef } = useGameContext();

  async function updateRosterAction() {
    if (!currentPlayerId) return;
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    const rosterPosition = (gameRef?.scene as MainGame).getSpriteWorldPosition("ship", rosterId);

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::roster_aggregate::update_location`,
        arguments: [
          tx.object(rosterId),
          tx.object("0x6"),
          tx.pure.u32(Math.round(rosterPosition.x)),
          tx.pure.u32(Math.round(rosterPosition.y)),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      await waitForReceipt({ digest });

      // After update, refetchPlayer() will get the newest roster's position and other status
      // in the context, which will be shared to all components
      await refetchPlayer();
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = extractMoveAbortCode(error.message);
        toast.error(`Failed to update roster: ${readableErrMsg}!`);
      }
    }

    toggleTxLock();
  }

  // TODO: this components can be integrated with other UI, or used with special use case
  return <div onClick={updateRosterAction}>Update</div>;
}
