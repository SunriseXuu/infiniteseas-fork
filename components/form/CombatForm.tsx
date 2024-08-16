"use client";

import { useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";

import AppModal from "@/components/ui/AppModal";
import AppLoading from "@/components/ui/AppLoading";
import TxToast from "@/components/shared/TxToast";

import { suiRosterInfo } from "@/actions/ship.action";
import { waitForReceipt } from "@/actions/system.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { transferErrIntoReadableMsg } from "@/utils/tools";
import { client } from "@/utils/sui.client";

import { MAIN_PACKAGE_ID } from "@/constant";
import { IRoster } from "@/interface";
import { publishBattleResultToRedis } from "@/actions/combat.action";
import { PLAY_BATTLE_1_SOUND } from "../shared/audio";

export default function CombatForm({
  rosters,
  handleAfterCombat,
  handleCloseModal,
  getRosterPosition,
}: {
  rosters: IRoster[];
  handleAfterCombat: (combatId: string) => void;
  handleCloseModal: () => void;
  getRosterPosition: (rosterId: string) => {
    x: number;
    y: number;
  };
}) {
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, currentPlayerId, toggleTxLock, refetchPlayer } = useGlobalContext();
  const { collidedRosters, setCollidedRosters, gameRef } = useGameContext();

  async function combatAction() {
    if (!collidedRosters || !collidedRosters) return;
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();
    setPending(true);

    const initiatorRosterPosition = getRosterPosition(collidedRosters.initiatorRosterId);
    const responderRosterPosition = getRosterPosition(collidedRosters.responderRosterId);

    toast.loading("Starting combat, it may take a while...");

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::ship_battle_service::initiate_battle_and_auto_play_till_end`,
        arguments: [
          tx.object(currentPlayerId),
          tx.object(collidedRosters.initiatorRosterId),
          tx.object(collidedRosters.responderRosterId),
          tx.object("0x6"),
          tx.pure.u32(Math.round(initiatorRosterPosition.x)),
          tx.pure.u32(Math.round(initiatorRosterPosition.y)),
          tx.pure.u32(Math.round(responderRosterPosition.x)),
          tx.pure.u32(Math.round(responderRosterPosition.y)),
        ],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { created, status, error } = await waitForReceipt({ digest });

      if (status === "success" && created) {
        PLAY_BATTLE_1_SOUND();
        // Publish data to redis
        publishBattleResultToRedis(
          created[0].reference.objectId,
          collidedRosters.initiatorRosterId,
          collidedRosters.responderRosterId
        );

        await refetchPlayer();

        // Fetch updated roster status
        // const initiatorRosterUpdateData = await suiRosterInfo({ rosterId: collidedRosters.initiatorRosterId });
        // const responderRosterUpdateData = await suiRosterInfo({ rosterId: collidedRosters.responderRosterId });

        // const initiatorRosterIndex = rosters.findIndex((item) => item.id_ === collidedRosters.initiatorRosterId);
        // if (initiatorRosterIndex !== -1) rosters[initiatorRosterIndex] = initiatorRosterUpdateData;
        // const responderRosterIndex = rosters.findIndex((item) => item.id_ === collidedRosters.responderRosterId);
        // if (responderRosterIndex !== -1) rosters[responderRosterIndex] = responderRosterUpdateData;

        EventBus.emit(GameEventType.ConfirmCombat);
        EventBus.emit(GameEventType.ResumeShipSailing, collidedRosters);

        setCollidedRosters(null);
        handleAfterCombat(created[0].reference.objectId);
        toast.custom(<TxToast title="Combat executed successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to execute combat: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to execute combat: ${readableErrMsg}!`);
      }
    }

    setPending(false);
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
      <div className="w-96 min-h-48 flex flex-col justify-between items-center text-2xl text-white">
        {!pending ? (
          <>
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
          </>
        ) : (
          <AppLoading size={100} />
        )}
      </div>
    </AppModal>
  );
}
