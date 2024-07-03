// Each player has 5 rosters, numbered 0-4.
// The roster numbered 0 is the "unassigned roster", where newly built ships are initially added. 
// Rosters numbered 1-4 can each accommodate 4 ships.
// This form can help players transfer their ships from one roster to another.

"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { bcs } from "@mysten/bcs";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";
import { waitForReceipt } from "@/actions/system.action";
import { MAIN_PACKAGE_ID } from "@/constant";
import { useGlobalContext } from "@/context/GlobalContext";

export default function TransferShipForm({
  fromRosterId,
  shipId,
  toRosterId,
  toPosition,
}: {
  fromRosterId: string;
  shipId: string;
  toRosterId: string;
  toPosition: number;
}) {
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, refetchPlayer } = useGlobalContext();

  async function transferAction() {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Ship transferring, it may take a while...");

    try {
      const tx = new Transaction();

      const targetPosition = bcs.vector(bcs.u64()).serialize([toPosition]).toBytes();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::roster_aggregate::transfer_ship`,
        arguments: [
          tx.object(fromRosterId),
          tx.object(currentPlayerId),
          tx.object(shipId),
          tx.object(toRosterId),
          tx.pure(targetPosition),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();

        toast.custom(<TxToast title="Ship transferred successfully!" digest={digest} />);
      } else toast.error(`Failed to transfer ship: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to transfer ship: ${error.message}!`);
    }
  }

  // TODO: integrate with other UI
  return <div onClick={transferAction}>Transfer</div>;
}
