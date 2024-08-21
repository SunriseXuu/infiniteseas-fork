// Each roster has a specific order of ships, represented by an integer array called positions.
// This form can help players sort their ships in a given roster.

"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import { bcs } from "@mysten/bcs";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";
import { waitForReceipt } from "@/actions/system.action";
import { useGlobalContext } from "@/context/GlobalContext";
import { CONFIGURATION?.MAIN_PACKAGE_ID } from "@/constant";

import { transferErrIntoReadableMsg } from "@/utils/tools";
import { client } from "@/utils/sui.client";

export default function SortRosterForm({
  rosterId,
  newRosterShipIds,
}: {
  rosterId: string;
  newRosterShipIds: string[];
}) {
  const { txLock, currentPlayerId, toggleTxLock, refetchPlayer } = useGlobalContext();

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  // The execution logic of the contract function is to sequentially execute the
  // "ship position adjustment commands" composed of the parameters shipIds and positions.
  // To ensure the correctness of the adjustments, the simplest approach is to pass
  // all the ships' positions in the roster in order into the shipIds and positions arrays.
  async function sortAction() {
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    toast.loading("Sorting the roster, it may take a while...");

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      const targetPositions = bcs
        .vector(bcs.u64())
        .serialize(Array.from({ length: newRosterShipIds.length }, (_, i) => i))
        .toBytes();
      const shipIds = bcs.vector(bcs.u256()).serialize(newRosterShipIds).toBytes();

      tx.moveCall({
        target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::roster_aggregate::adjust_ships_position`,
        arguments: [tx.object(rosterId), tx.object(currentPlayerId), tx.pure(targetPositions), tx.pure(shipIds)],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();

        toast.custom(<TxToast title="Roster sorted successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to sort the roster: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to sort the roster: ${readableErrMsg}!`);
      }
    }

    toggleTxLock();
  }

  return (
    <button
      className="w-[144px] text-center text-white text-2xl cursor-pointer bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] py-2"
      type="button"
      // onClick={sortAction}
      onClick={() => toast("This feature is coming soon!")}
    >
      Sort
    </button>
  );
}
