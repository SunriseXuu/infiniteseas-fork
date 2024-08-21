// This form can help players to know the latest position of the roster
// on the map after the given roster departs.

"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";
import { waitForReceipt } from "@/actions/system.action";
import { useGlobalContext } from "@/context/GlobalContext";
import { CONFIGURATION?.MAIN_PACKAGE_ID } from "@/constant";

import { client } from "@/utils/sui.client";
import { transferErrIntoReadableMsg } from "@/utils/tools";

export default function UpdateRosterForm({ rosterId }: { rosterId: string }) {
  const { txLock, toggleTxLock, refetchPlayer } = useGlobalContext();

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  async function updateRosterAction() {
    if (!currentAccount) return;
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    // Todo: getRosterPosition method from GameWindow.tsx
    // const rosterPosition = getRosterPosition(rosterId);

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      tx.moveCall({
        target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::roster_aggregate::update_location`,
        arguments: [
          tx.object(rosterId),
          tx.object("0x6"),
          // tx.pure.u32(Math.round(rosterPosition.x)),
          // tx.pure.u32(Math.round(rosterPosition.y)),
        ],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();
        toast.custom(<TxToast title="Roster updated successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to transfer inventory: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to update roster: ${readableErrMsg}!`);
      }
    }

    toggleTxLock();
  }

  return <div onClick={updateRosterAction}>Update</div>;
}
