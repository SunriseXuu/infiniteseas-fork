"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { getLocalCoordinate } from "@/game/utils/math";

import AppModal from "@/components/ui/AppModal";
import AppLoading from "@/components/ui/AppLoading";
import TxToast from "@/components/shared/TxToast";

import { checkPlayerInWhitelist, getNewPlayerProcessAndRosterIds, getPlayerNft } from "@/actions/player.action";
import { completeClaimIslandQuest } from "@/actions/quest.action";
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
  const [islandClaimedFlag, setislandClaimedFlag] = useState<boolean>(false);
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, currentPlayerId, toggleTxLock, refetchPlayer } = useGlobalContext();

  const { x, y } = getLocalCoordinate(coordinateX, coordinateY);

  // Just want to prevent this part from the try-catch block below
  useEffect(() => {
    if (!currentAccount) return;
    // Complete claim island quest of this player to the independent database
    completeClaimIslandQuest({ playerAddr: currentAccount.address });
    // Only do this when island is claimed successfully
  }, [islandClaimedFlag]);

  async function claimIslandAction() {
    if (!currentPlayerId || !currentAccount) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    setPending(true);
    toast.loading("Claiming the island, it may take a while...");

    try {
      const tx = new Transaction();

      // Get the NFT objectId of the current player if he/she has one.
      const nft = await getPlayerNft({ owner: currentAccount.address });

      // If the player has an NFT, call the `nft_holder_claim_island` function.
      if (nft && nft.id)
        tx.moveCall({
          target: `${MAIN_PACKAGE_ID}::player_aggregate::nft_holder_claim_island`,
          arguments: [
            tx.object(MAP_FRIEND_CONFIG),
            tx.object(currentPlayerId),
            tx.object(nft.id),
            tx.object(MAP),
            tx.pure.u32(coordinateX),
            tx.pure.u32(coordinateY),
            tx.object("0x6"),
            tx.object(ROSTER_TABLE),
            tx.object(SKILL_PROCESS_TABLE),
          ],
        });
      // Otherwise, call the `claim_island` function as the default way.
      // Those who don't have an NFT but are in the whitelist can claim the island.
      else if (await checkPlayerInWhitelist({ owner: currentAccount.address })) {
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
      }
      // Finally, if the player is not matched, show an error message.
      else return toast.error("You are not allowed to claim an island during Batch 0 time!");

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { created, status, error } = await waitForReceipt({ digest });

      if (status === "success" && created) {
        const createdIds = created.map((item) => item.reference.objectId);
        const { skillProcessIds, rosterIds } = await getNewPlayerProcessAndRosterIds({ createdIds });
        localStorage.setItem("skill-process-ids", JSON.stringify(skillProcessIds));
        localStorage.setItem("roster-Id", JSON.stringify(rosterIds));

        await refetchPlayer();

        // Temporary way to update island topbar UI
        handleClaimSucceeded(coordinateX, coordinateY);

        setislandClaimedFlag(true);
        toast.custom(<TxToast title="Island claimed successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = extractMoveAbortCode(error);
        toast.error(`Failed to claim island: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = extractMoveAbortCode(error.message);
        toast.error(`Failed to claim island: ${readableErrMsg}}!`);
      }
    }

    setPending(false);
    handleCloseModal();
    toggleTxLock();
  }

  return (
    <AppModal frame="bg-frame-prod">
      <div className="w-72 min-h-40 relative flex flex-col justify-between items-center text-2xl text-white gap-8">
        {!pending ? (
          <>
            <Image
              className="absolute top-5 right-4 cursor-pointer"
              src="/frontend/icon/x-mark.png"
              alt="x-icon"
              width={32}
              height={32}
              priority
              onClick={handleCloseModal}
            />

            <div className="flex flex-col items-center pt-10 gap-3">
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
          </>
        ) : (
          <AppLoading size={85} />
        )}
      </div>
    </AppModal>
  );
}
