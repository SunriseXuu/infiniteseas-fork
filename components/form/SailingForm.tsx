// This form is used to confirm player's sailing decision

"use client";

import { useEffect, useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";
import { getLocalCoordinate } from "@/game/utils/math";

import AppModal from "@/components/ui/AppModal";
import AppLoading from "@/components/ui/AppLoading";
import TxToast from "@/components/shared/TxToast";

import { getSailDurationAndCost } from "@/actions/ship.action";
import { publishData } from "@/actions/redis.action";
import { waitForReceipt } from "@/actions/system.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { client } from "@/utils/sui.client";
import { transferErrIntoReadableMsg, formatSui } from "@/utils/tools";
import { PLAY_SAILING_SOUND } from "@/utils/audio";

import { IRoster, ISailCost } from "@/interface";
import { MAIN_PACKAGE_ID, ROSTER_STATUS } from "@/constant";

export default function SailingForm({
  roster,
  endSail,
  getRosterPosition,
}: {
  roster: IRoster;
  endSail: (closeShipsMenu?: boolean) => void;
  getRosterPosition: (rosterId: string) => {
    x: number;
    y: number;
  };
}) {
  const [sailCostAndDuration, setSailCostAndDuration] = useState<ISailCost>({ durationLeft: 0, energyCost: 0 });
  const [calculating, setCalculating] = useState<boolean>(false);
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, currentPlayerId, energyObjectIds, toggleTxLock, refetchPlayer, refetchEnergy } = useGlobalContext();
  const { sailDestinationCoordinate, setSailDestinationCoordinate, gameRef } = useGameContext();

  const { x, y } = getLocalCoordinate(sailDestinationCoordinate?.x, sailDestinationCoordinate?.y);

  useEffect(() => {
    if (!sailDestinationCoordinate) return;
    // const displacement = Math.sqrt(
    //   Math.pow(Phaser.Math.Difference(roster.targetCoordinates!.fields.x, sailDestinationCoordinate.x), 2) +
    //     Math.pow(Phaser.Math.Difference(roster.targetCoordinates!.fields.y, sailDestinationCoordinate.y), 2)
    // );

    // Calculate sail Costing
    (async () => {
      setCalculating(true);

      const durationAndCost = await getSailDurationAndCost({
        distance: sailDestinationCoordinate.distance,
        rosterSpeed: roster.speed,
        shipsCount: roster.shipsCount,
      });

      setSailCostAndDuration(durationAndCost);
      setCalculating(false);
    })();
  }, [roster, sailDestinationCoordinate]);

  async function sailAction() {
    if (sailCostAndDuration.durationLeft === 0) return;
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();
    setPending(true);

    toast.loading("Starting sailing, it may take a while...");

    const rosterPosition = getRosterPosition(roster.id_);

    try {
      if (!sailDestinationCoordinate || !sailCostAndDuration) return;

      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      if (energyObjectIds.length > 1) tx.mergeCoins(tx.object(energyObjectIds[0]), energyObjectIds.slice(1));

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::roster_service::set_sail`,
        arguments: [
          tx.object(roster.id_),
          tx.object(currentPlayerId),
          tx.pure.u32(Math.round(sailDestinationCoordinate?.x)),
          tx.pure.u32(Math.round(sailDestinationCoordinate?.y)),
          tx.object("0x6"),
          tx.object(energyObjectIds[0]),
          tx.pure.u64(sailCostAndDuration.energyCost),
          tx.pure.u64(sailCostAndDuration.durationLeft),
          tx.pure.u32(roster.status === ROSTER_STATUS.SAILING ? Math.round(rosterPosition.x) : 0),
          tx.pure.u32(roster.status === ROSTER_STATUS.SAILING ? Math.round(rosterPosition.y) : 0),
        ],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error, timestamp } = await waitForReceipt({ digest });

      if (status === "success") {
        PLAY_SAILING_SOUND();
        //publish to roster
        await publishData({
          ...roster,
          setSailAt: timestamp || Date.now().toString(),
          durationLeft: sailCostAndDuration.durationLeft.toString(),
          targetCoordinates: {
            fields: {
              x: sailDestinationCoordinate.x,
              y: sailDestinationCoordinate.y,
            },
            type: roster.targetCoordinates?.type!,
          },
        });
        await refetchPlayer();
        await refetchEnergy();

        // Start Game Sailing animation
        // EventBus.emit(GameEventType.ConfirmedSailing);
        toast.custom(<TxToast title="Sailing started successfully!" digest={digest} />);
        endSail(true);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to start sailing: ${readableErrMsg}!`);
        endSail();
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to start sailing: ${readableErrMsg}!`);
      }
      endSail();
    }

    setPending(false);
    toggleTxLock();
  }

  if (!sailDestinationCoordinate) return null;

  return (
    <AppModal frame="bg-frame-prod">
      <div className="w-96 min-h-48 flex flex-col justify-between items-center text-2xl text-white">
        {!pending ? (
          <>
            <div className="flex flex-col items-center pt-8 pb-5 gap-2">
              <p>
                Destination: (X: {x}, Y: {y})
              </p>

              {!calculating ? (
                <>
                  {sailCostAndDuration.durationLeft > 0 ? (
                    <>
                      <p>Costs {formatSui(sailCostAndDuration.energyCost.toString())} energy token</p>
                      <p>{sailCostAndDuration.durationLeft} seconds duration</p>
                    </>
                  ) : (
                    <>
                      <p>Too close to sail</p>
                      <p>Please select another destination</p>
                    </>
                  )}
                </>
              ) : (
                <AppLoading size={75} />
              )}
            </div>

            <div className="flex w-full items-center">
              {sailCostAndDuration.durationLeft > 0 && (
                <div
                  className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                  onClick={sailAction}
                >
                  Sail
                </div>
              )}
              <div
                className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                onClick={() => {
                  EventBus.emit(GameEventType.ToggleInteraction, true);
                  EventBus.emit(GameEventType.CallToDiscardSailing);
                  setSailDestinationCoordinate(null);
                }}
              >
                Cancel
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
