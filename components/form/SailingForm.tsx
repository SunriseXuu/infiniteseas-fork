"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

// import AppModal from "@/components/ui/AppModal";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { MAIN_PACKAGE_ID } from "@/constant";
import { useGlobalContext } from "@/context/GlobalContext";

export default function SailingForm({
  rosterId,
  coordinateX,
  coordinateY,
  energyCost,
}: // handleCloseModal,
{
  rosterId: string;
  coordinateX: number;
  coordinateY: number;
  energyCost: number;
  // handleCloseModal: () => void;
}) {
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, energyObjectIds, refetchPlayer, refetchEnergy } = useGlobalContext();

  async function sailAction() {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Starting sailing, it may take a while...");

    try {
      const tx = new Transaction();

      if (energyObjectIds.length > 1) tx.mergeCoins(tx.object(energyObjectIds[0]), energyObjectIds.slice(1));

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::roster_service::set_sail`,
        arguments: [
          tx.object(rosterId),
          tx.object(currentPlayerId),
          tx.pure.u32(coordinateX),
          tx.pure.u32(coordinateY),
          tx.object("0x6"),
          tx.object(energyObjectIds[0]),
          tx.pure.u64(energyCost),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();
        await refetchEnergy();

        toast.custom(<TxToast title="Sailing started successfully!" digest={digest} />);
      } else toast.error(`Failed to start sailing: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to start sailing: ${error.message}!`);
    }
  }

  // TODO: integrate with other UI
  return <div onClick={sailAction}>SAIL</div>;
}
