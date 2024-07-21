"use client";

import { useTransition } from "react";
import Image from "next/image";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

import AppModal from "@/components/ui/AppModal";
import TxToast from "@/components/shared/TxToast";

import { getLocalCoordinate } from "@/game/utils/math";
import { revalidateGame, waitForReceipt } from "@/actions/system.action";
import { useGlobalContext } from "@/context/GlobalContext";
import { MAIN_PACKAGE_ID, MAP, ROSTER_TABLE, SKILL_PROCESS_TABLE } from "@/constant";

export default function ClaimIslandForm({
  coordinateX,
  coordinateY,
  handleCloseModal,
}: {
  coordinateX: number;
  coordinateY: number;
  handleCloseModal: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, refetchPlayer } = useGlobalContext();

  const { x, y } = getLocalCoordinate(coordinateX, coordinateY);

  async function claimIslandAction() {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Claiming the island, it may take a while...");

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::player_aggregate::claim_island`,
        arguments: [
          tx.object(currentPlayerId),
          tx.object(MAP),
          tx.pure.u32(coordinateX),
          tx.pure.u32(coordinateY),
          tx.object("0x6"),
          tx.object(ROSTER_TABLE),
          tx.object(SKILL_PROCESS_TABLE),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();
        await revalidateGame();

        // Refresh the current route and fetch new data from the server without
        // losing client-side browser or React state.
        startTransition(() => {
          router.refresh();
        });

        toast.custom(<TxToast title="Island claimed successfully!" digest={digest} />);
      } else toast.error(`Failed to claim island: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to claim island: ${error.message}!`);
    }

    handleCloseModal();
  }

  return (
    <AppModal frame="bg-frame-claim">
      <div className="w-72 relative flex flex-col items-center text-2xl text-white">
        <div className="flex flex-col items-center pt-12 pb-24 gap-4">
          <p>Are you sure to</p>
          <p>claim this island?</p>
          <p>
            X: {x}, Y: {y}
          </p>
        </div>

        <button
          className="absolute bottom-5 w-full text-center cursor-pointer"
          type="button"
          onClick={claimIslandAction}
        >
          Claim
        </button>

        <Image
          className="absolute top-5 right-6 cursor-pointer"
          src="/frontend/icon/x-mark.png"
          alt="x-icon"
          width={30}
          height={30}
          priority
          onClick={handleCloseModal}
        />
      </div>
    </AppModal>
  );
}
