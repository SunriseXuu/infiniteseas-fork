"use client";

import { useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import CambatResultMenu from "@/components/menus/CambatResultMenu";
import AppModal from "@/components/ui/AppModal";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { suiCombatInfo } from "@/actions/combat.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { EXPERIENCE_TABLE, MAIN_PACKAGE_ID } from "@/constant";
import { useGameContext } from "@/context/GameContext";
import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";

export default function CombatForm({
  // initiatorRosterId,
  // responderRosterId,
  handleCloseModal,
}: {
  // initiatorRosterId: string;
  // responderRosterId: string;
  handleCloseModal: () => void;
}) {
  const [combatId, setCombatId] = useState<string>("");
  const [loserId, setLoserId] = useState<string>("");

  const [resultsFlag, setResultsFlag] = useState<boolean>(false);
  const { collidedRosters, setCollidedRosters } = useGameContext();
  const { mutateAsync: signAndExecuteTransactionAsync } =
    useSignAndExecuteTransaction();

  const { currentPlayerId, refetchPlayer } = useGlobalContext();
  console.log({ collidedRosters });

  async function combatAction() {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Starting combat, it may take a while...");

    try {
      if (
        !collidedRosters?.initiatorRosterId ||
        !collidedRosters?.responderRosterId
      )
        return;
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::ship_battle_service::initiate_battle_and_auto_play_till_end`,
        arguments: [
          tx.object(currentPlayerId),
          tx.object(collidedRosters?.initiatorRosterId),
          tx.object(collidedRosters?.responderRosterId),
          tx.object("0x6"),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({
        transaction: tx,
      });
      toast.loading(
        "The transaction is sent to the blockchain, checking the result..."
      );

      const { created, status, error } = await waitForReceipt({ digest });

      // TODO: get combatId here and call suiCombatInfo() to get combat results
      // TODO: Show those results and ask the player if he wants to collect captures
      // TODO: setCombatId() and setLoserId() here

      if (status === "success" && created) {
        await refetchPlayer();

        const data = await suiCombatInfo({
          combatId: created[0].reference.objectId,
        });
        console.log(data);

        toast.custom(
          <TxToast title="Combat executed successfully!" digest={digest} />
        );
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
      //Todo: to get if any has won and then show this popup
      //Better to use another component
      if (
        !collidedRosters?.initiatorRosterId ||
        !collidedRosters?.responderRosterId
      )
        return;

      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::ship_battle_aggregate::take_loot`,
        arguments: [
          tx.object(combatId),
          tx.object(currentPlayerId),
          tx.object(loserId),
          tx.object(collidedRosters.initiatorRosterId),
          tx.object(collidedRosters.responderRosterId),
          tx.object(EXPERIENCE_TABLE),
          tx.object("0x6"),
          tx.pure.u8(choice),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({
        transaction: tx,
      });
      toast.loading(
        "The transaction is sent to the blockchain, checking the result..."
      );

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();

        toast.custom(
          <TxToast title="Captures collected successfully!" digest={digest} />
        );
      } else toast.error(`Failed to collect captures: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to collect captures: ${error.message}!`);
    }

    setResultsFlag(false);
    handleCloseModal();
  }

  if (
    !collidedRosters?.initiatorRosterId ||
    !collidedRosters?.responderRosterId
  ) {
    return null;
  }

  //Todo: check if any of the roaster belongs to me or not, if not then ---> handleCloseModal()
  return (
    <>
      {!resultsFlag ? (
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
                  EventBus.emit(GameEventType.ResumeShipSailing);
                  setCollidedRosters(null);
                  handleCloseModal();
                }}
              >
                No
              </div>
            </div>
          </div>
        </AppModal>
      ) : (
        <CambatResultMenu
          pointsReward={0}
          collectCaptureAction={(flag) => collectCaptureAction(flag)}
        />
      )}
    </>
  );
}
