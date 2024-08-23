"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";

import AppModal from "@/components/ui/AppModal";
import AppLoading from "@/components/ui/AppLoading";
import TxToast from "@/components/shared/TxToast";

import { suiPlayerInfo } from "@/actions/player.action";
import { suiRosterInfo, suiShipInfo } from "@/actions/ship.action";
import { publishBattleResultToRedis } from "@/actions/combat.action";
import { waitForReceipt } from "@/actions/system.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { client } from "@/utils/sui.client";
import { transferErrIntoReadableMsg, truncateString } from "@/utils/tools";
import { PLAY_BATTLE_SOUND } from "@/utils/audio";

import { IShip } from "@/interface";
import { MAIN_PACKAGE_ID } from "@/constant";

export default function CombatForm({
  handleAfterCombat,
  handleCloseModal,
  getRosterPosition,
}: {
  handleAfterCombat: (combatId: string) => void;
  handleCloseModal: () => void;
  getRosterPosition: (rosterId: string) => {
    x: number;
    y: number;
  };
}) {
  const { txLock, currentPlayerId, currentPlayerInfo, toggleTxLock, refetchPlayer } = useGlobalContext();
  const { collidedRosters, setCollidedRosters } = useGameContext();

  const [initiatorShips, setInitiatorShips] = useState<IShip[]>([]);
  const [responderShips, setResponderShips] = useState<IShip[]>([]);
  const [responderName, setResponderName] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [combatPending, setCombatPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  async function combatAction() {
    if (!collidedRosters) return;
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();
    setCombatPending(true);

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
        PLAY_BATTLE_SOUND();

        // Publish data to redis
        publishBattleResultToRedis(
          created[0].reference.objectId,
          collidedRosters.initiatorRosterId,
          collidedRosters.responderRosterId
        );

        await refetchPlayer();

        EventBus.emit(GameEventType.ConfirmCombat);
        EventBus.emit(GameEventType.ResumeShipSailing, collidedRosters);

        handleAfterCombat(created[0].reference.objectId);
        toast.custom(<TxToast title="Combat executed successfully!" digest={digest} />);
        //setting collidedRosters will trigger the return operation , so must be operated at last of programming flow
        setCollidedRosters(null);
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

    setCombatPending(false);
    handleCloseModal();
    toggleTxLock();
  }

  // Render rosters and their owners info to UI
  useEffect(() => {
    if (!collidedRosters) return;

    (async () => {
      setLoading(true);

      const initiator = await suiRosterInfo({ rosterId: collidedRosters.initiatorRosterId });
      const responder = await suiRosterInfo({ rosterId: collidedRosters.responderRosterId });

      const { name: respName } = await suiPlayerInfo({ playerId: responder.owner });
      setResponderName(respName);

      const initShips: IShip[] = await Promise.all(
        initiator.shipIds.map(async (shipId: string) => await suiShipInfo({ shipId }))
      );
      const respShips: IShip[] = await Promise.all(
        responder.shipIds.map(async (shipId: string) => await suiShipInfo({ shipId }))
      );

      setInitiatorShips(initShips);
      setResponderShips(respShips);
      setLoading(false);
    })();
  }, [collidedRosters]);

  // Check if any of the roster belongs to me or not
  if (!collidedRosters?.initiatorRosterId || !collidedRosters?.responderRosterId) {
    handleCloseModal();
    return null;
  }

  return (
    <AppModal frame="bg-frame-prod">
      <div className="min-w-96 min-h-48 flex flex-col justify-between items-center text-white">
        {!combatPending && !loading ? (
          <>
            <div className="w-full flex justify-between items-start pt-10 pb-5 px-12">
              <div className="w-60 flex flex-col items-start gap-4">
                <p className="text-2xl">{`${currentPlayerInfo.name}'s Roster`}</p>

                <div className="w-full flex flex-col items-center">
                  {initiatorShips.map((ship, index) => (
                    <div key={ship.id_} className="w-full flex justify-between items-center -mt-1">
                      <div className="flex items-center gap-1">
                        <Image src="/frontend/resource/ship-sm.png" alt="ship-icon" width={36} height={36} priority />
                        <p className="text-xs">
                          Ship {index + 1} {truncateString(ship.id_)}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        {[
                          {
                            count: ship.attack,
                            iconUrl: "/frontend/icon/attack.png",
                          },
                          {
                            count: ship.defense,
                            iconUrl: "/frontend/icon/defense.png",
                          },
                          {
                            count: ship.speed,
                            iconUrl: "/frontend/icon/speed.png",
                          },
                        ].map((attr, index) => (
                          <div key={index} className="flex items-end">
                            <Image src={attr.iconUrl} alt="attr-icon" width={24} height={24} priority />
                            <p>{attr.count}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-5xl text-red-400">VS</p>

              <div className="w-60 flex flex-col items-end gap-4">
                <p className="text-2xl">
                  {responderName.includes("Environment Player")
                    ? "Secret Pirate's Roster"
                    : `${responderName}'s Roster`}
                </p>

                <div className="w-full flex flex-col items-center">
                  {responderShips.map((ship, index) => (
                    <div key={ship.id_} className="w-full flex justify-between items-center -mt-1">
                      <div className="flex items-center gap-4">
                        {[
                          {
                            count: ship.speed,
                            iconUrl: "/frontend/icon/speed.png",
                          },
                          {
                            count: ship.defense,
                            iconUrl: "/frontend/icon/defense.png",
                          },
                          {
                            count: ship.attack,
                            iconUrl: "/frontend/icon/attack.png",
                          },
                        ].map((attr, index) => (
                          <div key={index} className="flex items-end gap-1">
                            <Image src={attr.iconUrl} alt="attr-icon" width={24} height={24} priority />
                            <p>{attr.count}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center">
                        <p className="text-xs text-end">
                          Ship {index + 1} {truncateString(ship.id_)}
                        </p>
                        <Image src="/frontend/resource/ship-sm.png" alt="ship-icon" width={36} height={36} priority />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex w-full text-2xl items-center">
              <div
                className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                onClick={combatAction}
              >
                Combat
              </div>

              <div
                className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                onClick={() => {
                  EventBus.emit(GameEventType.ResumeShipSailing, collidedRosters);
                  setCollidedRosters(null);
                  handleCloseModal();
                }}
              >
                Escape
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
