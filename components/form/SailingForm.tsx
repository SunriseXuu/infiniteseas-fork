// This form is used to confirm player's sailing decision

"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import AppModal from "@/components/ui/AppModal";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { useGlobalContext } from "@/context/GlobalContext";
import { MAIN_PACKAGE_ID } from "@/constant";

export default function SailingForm({
  rosterId,
  destinationX,
  destinationY,
  energyCost,
  duration,
  handleCloseModal,
}: {
  rosterId: string;
  destinationX: number;
  destinationY: number;
  energyCost: number;
  duration: number;
  handleCloseModal: () => void;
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
          tx.pure.u32(destinationX),
          tx.pure.u32(destinationY),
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

  return (
    <AppModal frame="bg-frame-prod">
      <div className="w-96 flex flex-col items-center text-2xl text-white">
        <div className="flex flex-col items-center pt-8 pb-5 gap-2">
          <p>
            Destination (X: {destinationX}, Y: {destinationY})
          </p>
          <p>Costs {energyCost} energy token</p>
          <p>{duration} seconds duration</p>
        </div>

        <div className="flex w-full items-center">
          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
            onClick={sailAction}
          >
            Y
          </div>

          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
            onClick={() => handleCloseModal()}
          >
            N
          </div>
        </div>
      </div>
    </AppModal>
  );
}
