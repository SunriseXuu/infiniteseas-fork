"use client";

// import { useTransition } from "react";
import Image from "next/image";
// import { useRouter } from "next/navigation";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { getLocalCoordinate } from "@/game/utils/math";

import AppModal from "@/components/ui/AppModal";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { useGlobalContext } from "@/context/GlobalContext";
import { extractMoveAbortCode } from "@/utils/tools";
import { MAIN_PACKAGE_ID, MAP, MAP_FRIEND_CONFIG, ROSTER_TABLE, SKILL_PROCESS_TABLE } from "@/constant";

export default function ClaimIslandForm({
  coordinateX,
  coordinateY,
  handleClaimSucceeded,
  handleCloseModal,
}: {
  coordinateX: number;
  coordinateY: number;
  handleClaimSucceeded: (coordinateX: number, coordinateY: number) => void;
  handleCloseModal: () => void;
}) {
  // const [, startTransition] = useTransition();
  // const router = useRouter();

  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, currentPlayerId, toggleTxLock, refetchPlayer } = useGlobalContext();

  const { x, y } = getLocalCoordinate(coordinateX, coordinateY);

  async function claimIslandAction() {
    if (!currentPlayerId) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    toast.loading("Claiming the island, it may take a while...");

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::player_aggregate::claim_island`,
        arguments: [
          tx.object(MAP_FRIEND_CONFIG),
          tx.object(currentPlayerId),
          tx.object(MAP),
          tx.pure.u32(coordinateX),
          tx.pure.u32(coordinateY),
          tx.object("0x6"),
          tx.object(ROSTER_TABLE),
          tx.object(SKILL_PROCESS_TABLE),
        ],
      });

      // tx.moveCall({
      //   target: `${MAIN_PACKAGE_ID}::player_aggregate::nft_holder_claim_island`,
      //   arguments: [
      //     tx.object(MAP_FRIEND_CONFIG),
      //     tx.object(currentPlayerId),
      //     tx.object()
      //     tx.object(MAP),
      //     tx.pure.u32(coordinateX),
      //     tx.pure.u32(coordinateY),
      //     tx.object("0x6"),
      //     tx.object(ROSTER_TABLE),
      //     tx.object(SKILL_PROCESS_TABLE),
      //   ],
      // });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();

        // Refresh the current route and fetch new data from the server without
        // losing client-side browser or React state.
        // startTransition(() => {
        //   router.refresh();
        // });

        // Temporary way to update island topbar
        handleClaimSucceeded(coordinateX, coordinateY);

        toast.custom(<TxToast title="Island claimed successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = extractMoveAbortCode(error);
        toast.error(`Failed to claim island: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") return toast.error("Rejected from user!");
      const readableErrMsg = extractMoveAbortCode(error.message);
      toast.error(`Failed to claim island: ${readableErrMsg}}!`);
    }

    handleCloseModal();
    toggleTxLock();
  }

  return (
    <AppModal frame="bg-frame-prod">
      <div className="w-72 relative flex flex-col items-center text-2xl text-white gap-8">
        <Image
          className="absolute top-5 right-4 cursor-pointer"
          src="/frontend/icon/x-mark.png"
          alt="x-icon"
          width={32}
          height={32}
          priority
          onClick={handleCloseModal}
        />

        <div className="flex flex-col items-center pt-14 pb-4 gap-3">
          <p>Are you sure to</p>
          <p>claim this island?</p>
          <p>
            (X: {x}, Y: {y})
          </p>
        </div>

        <button
          className="w-full bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-4"
          type="button"
          onClick={claimIslandAction}
        >
          Claim
        </button>
      </div>
    </AppModal>
  );
}
