// This form can help players to know the latest position of the roster
// on the map after the given roster departs.

"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { waitForReceipt } from "@/actions/system.action";
import { MAIN_PACKAGE_ID } from "@/constant";
import { useGlobalContext } from "@/context/GlobalContext";

export default function UpdateRosterForm({ rosterId }: { rosterId: string }) {
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, refetchPlayer } = useGlobalContext();

  async function updateRosterAction() {
    if (!currentPlayerId) return;

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::roster_aggregate::update_location`,
        // TODO: provide roster by rosterId current coordinates here
        arguments: [tx.object(rosterId), tx.object("0x6"), tx.pure.u32(0), tx.pure.u32(0)],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      await waitForReceipt({ digest });

      // After update, refetchPlayer() will get the newest roster's position and other status
      // in the context, which will be shared to all components
      await refetchPlayer();
    } catch (error: any) {
      toast.error(`Failed to update roster: ${error.message}!`);
    }
  }

  // TODO: this components can be integrated with other UI, or used with special use case
  return <div onClick={updateRosterAction}>Update</div>;
}
