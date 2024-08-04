"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";
import { MainGame } from "@/game/scenes/MainGame";

import AppModal from "@/components/ui/AppModal";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { extractMoveAbortCode } from "@/utils/tools";
import { MAIN_PACKAGE_ID } from "@/constant";
import { IRoster } from "@/interface";
import { MutableRefObject } from "react";
import { suiRosterInfo } from "@/actions/ship.action";

export default function CombatForm({
  handleAfterCombat,
  handleCloseModal,
  rosterInfoRef
}: {
  handleAfterCombat: (combatId: string) => void;
  handleCloseModal: () => void;
  rosterInfoRef: MutableRefObject<IRoster[]>
}) {
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, currentPlayerId, toggleTxLock, refetchPlayer } = useGlobalContext();
  const { collidedRosters, setCollidedRosters, gameRef } = useGameContext();

  async function combatAction() {
    if (!collidedRosters?.initiatorRosterId || !collidedRosters?.responderRosterId) return;
    if (!currentPlayerId) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    toast.loading("Starting combat, it may take a while...");

    const initiatorRosterPosition = (gameRef?.scene as MainGame).getSpriteWorldPosition(
      "ship",
      collidedRosters.initiatorRosterId
    );
    const responderRosterPosition = (gameRef?.scene as MainGame).getSpriteWorldPosition(
      "ship",
      collidedRosters.responderRosterId
    );

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::ship_battle_service::initiate_battle_and_auto_play_till_end`,
        arguments: [
          tx.object(currentPlayerId),
          tx.object(collidedRosters?.initiatorRosterId),
          tx.object(collidedRosters?.responderRosterId),
          tx.object("0x6"),
          tx.pure.u32(initiatorRosterPosition.x),
          tx.pure.u32(initiatorRosterPosition.y),
          tx.pure.u32(responderRosterPosition.x),
          tx.pure.u32(responderRosterPosition.y),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      // TODO? Get the events initiating a battle from combatForm to get result and show the animation
      const { created, events, status, error } = await waitForReceipt({ digest });
      console.log(events);

      if (status === "success" && created) {
        await refetchPlayer();
        //fetch updated roster status
        const initiatorRosterUpdateData = await suiRosterInfo({rosterId: collidedRosters.initiatorRosterId})
        const responderRosterUpdateData = await suiRosterInfo({rosterId: collidedRosters.responderRosterId})
        const initiatorRosterIndex = rosterInfoRef.current.findIndex(item => item.id_ === collidedRosters.initiatorRosterId);
        if (initiatorRosterIndex !== -1) rosterInfoRef.current[initiatorRosterIndex] = initiatorRosterUpdateData;
        const responderRosterIndex = rosterInfoRef.current.findIndex(item => item.id_ === collidedRosters.responderRosterId);
        if (responderRosterIndex !== -1) rosterInfoRef.current[responderRosterIndex] = responderRosterUpdateData; 

        EventBus.emit(GameEventType.ConfirmCombat);
        handleAfterCombat(created[0].reference.objectId);
        EventBus.emit(GameEventType.ResumeShipSailing, collidedRosters);
        toast.custom(<TxToast title="Combat executed successfully!" digest={digest} />);
        //set collided to null
        setCollidedRosters(null)
      } else if (error) {
        const readableErrMsg = extractMoveAbortCode(error);
        toast.error(`Failed to execute combat: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") return toast.error("Rejected from user!");
      const readableErrMsg = extractMoveAbortCode(error.message);
      toast.error(`Failed to execute combat: ${readableErrMsg}!`);
    }

    handleCloseModal();
    toggleTxLock();
  }

  // Check if any of the roster belongs to me or not
  if (!collidedRosters?.initiatorRosterId || !collidedRosters?.responderRosterId) {
    handleCloseModal();
    return null;
  }

  return (
    <AppModal frame="bg-frame-prod">
      <div className="w-96 flex flex-col items-center text-2xl text-white">
        <div className="flex flex-col items-center pt-8 pb-5 gap-2">
          <p>Do you want to fight</p>
          <p>with this enemy roster</p>
        </div>

        <div className="flex w-full items-center">
          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
            onClick={combatAction}
          >
            Yes
          </div>

          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
            onClick={() => {
              EventBus.emit(GameEventType.ResumeShipSailing, collidedRosters);
              setCollidedRosters(null);
              handleCloseModal();
            }}
          >
            No
          </div>
        </div>
      </div>
    </AppModal>
  );
}
