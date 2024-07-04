"use client";

import { useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

// import AppModal from "@/components/ui/AppModal";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { EXPERIENCE_TABLE, MAIN_PACKAGE_ID } from "@/constant";
import { useGlobalContext } from "@/context/GlobalContext";

export default function CombatForm({
  initiatorRosterId,
  responderRosterId,
}: // handleCloseModal,
{
  initiatorRosterId: string;
  responderRosterId: string;
  // handleCloseModal: () => void;
}) {
  const [combatId, setCombatId] = useState<string>("");
  const [loserId, setLoserId] = useState<string>("");

  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, refetchPlayer } = useGlobalContext();

  async function combatAction() {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Starting combat, it may take a while...");

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::ship_battle_service::initiate_battle_and_auto_play_till_end`,
        arguments: [
          tx.object(currentPlayerId),
          tx.object(initiatorRosterId),
          tx.object(responderRosterId),
          tx.object("0x6"),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      // TODO: get combatId here and call suiCombatInfo() to get combat results
      // TODO: Show those results and ask the player if he wants to collect captures
      // TODO: setCombatId() and setLoserId() here

      if (status === "success") {
        await refetchPlayer();

        toast.custom(<TxToast title="Combat executed successfully!" digest={digest} />);
      } else toast.error(`Failed to execute combat: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to execute combat: ${error.message}!`);
    }
  }

  // Choice 0 means cancel collect, 1 means collect
  async function collectCaptureAction(choice: 0 | 1) {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Collecting captures, it may take a while...");

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::ship_battle_aggregate::take_loot`,
        arguments: [
          tx.object(combatId),
          tx.object(currentPlayerId),
          tx.object(loserId),
          tx.object(initiatorRosterId),
          tx.object(responderRosterId),
          tx.object(EXPERIENCE_TABLE),
          tx.object("0x6"),
          tx.pure.u8(choice),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();

        toast.custom(<TxToast title="Captures collected successfully!" digest={digest} />);
      } else toast.error(`Failed to collect captures: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to collect captures: ${error.message}!`);
    }
  }

  // TODO: integrate with other UI
  return (
    <>
      <div onClick={combatAction}>Combat</div>
      <div onClick={() => collectCaptureAction(1)}>Take All</div>
      <div onClick={() => collectCaptureAction(0)}>Cancel</div>
    </>
  );
}
