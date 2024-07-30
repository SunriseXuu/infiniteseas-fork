// Each player has 5 rosters, numbered 0-4.
// The roster numbered 0 is the "unassigned roster", where newly built ships are initially added.
// Rosters numbered 1-4 can each accommodate 4 ships.
// This form can help players transfer their ships from one roster to another.

"use client";

import Image from "next/image";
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
  actionFlag,
}: {
  fromRosterId: string;
  shipId: string;
  toRosterId: string;
  toPosition: number;
  actionFlag: boolean; // true for adding, false for reomveing
}) {
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, refetchPlayer } = useGlobalContext();

  async function transferAction() {
    if (!currentPlayerId) return toast.error("Please login first!");

    // Validation when the action is adding
    if (actionFlag && toPosition >= 4) return toast.error("A roster can only contain 4 ships!");
    else if (actionFlag && !shipId) return toast.error("No ship is available from your Unassigned Roster!");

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
      } else toast.error(`Failed to transfer ship: ${error}!`);
    } catch (error: any) {
      toast.error(`Failed to transfer ship: ${error.message}!`);
    }
  }

  return (
    <>
      {actionFlag ? (
        <div className="w-full flex justify-center items-center">
          <div
            className="w-16 h-16 flex justify-center items-center cursor-pointer bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
            onClick={transferAction}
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
          onClick={transferAction}
        />
      )}
    </>
  );
}
