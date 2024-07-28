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
import { MAIN_PACKAGE_ID } from "@/constant";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

export default function CombatForm({ handleCloseModal }: { handleCloseModal: () => void }) {
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, refetchPlayer } = useGlobalContext();
  const { collidedRosters, setCollidedRosters, gameRef } = useGameContext();

  async function combatAction() {
    if (!collidedRosters?.initiatorRosterId || !collidedRosters?.responderRosterId) return;
    if (!currentPlayerId) return toast.error("Please login first!");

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

      // const displacement = Math.sqrt(
      //   Math.pow(Phaser.Math.Difference(initiatorRosterPosition.x, responderRosterPosition.x), 2) +
      //     Math.pow(Phaser.Math.Difference(initiatorRosterPosition.y, responderRosterPosition.y), 2)
      // );
      // console.log({displacement});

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
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      // TODO? Get the events initiating a battle from combatForm to get result and show the animation
      const { events, status, error } = await waitForReceipt({ digest });
      console.log(events);

      if (status === "success") {
        await refetchPlayer();
        EventBus.emit(GameEventType.ConfirmCombat);

        toast.custom(<TxToast title="Combat executed successfully!" digest={digest} />);
      } else toast.error(`Failed to execute combat: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to execute combat: ${error.message}!`);
    }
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
