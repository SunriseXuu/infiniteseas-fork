// This form is used to confirm player's sailing decision

"use client";

import { useEffect, useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";
import { MainGame } from "@/game/scenes/MainGame";
import { getLocalCoordinate } from "@/game/utils/math";

import AppModal from "@/components/ui/AppModal";
import AppLoading from "@/components/ui/AppLoading";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { getSailDurationAndCost } from "@/actions/ship.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { extractMoveAbortCode, formatSui } from "@/utils/tools";
import { MAIN_PACKAGE_ID } from "@/constant";
import { ISailCost } from "@/interface";

export default function SailingForm({ roster, endSail }: { roster: any; endSail: (closeShipsMenu?: boolean) => void }) {
  const [sailingCost, setSailingCost] = useState<ISailCost>({ durationLeft: 0, energyCost: 0 });
  const [pending, setPending] = useState(false);

  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, currentPlayerId, energyObjectIds, toggleTxLock, refetchPlayer, refetchEnergy } = useGlobalContext();
  const { sailDestinationCoordinate, setSailDestinationCoordinate, gameRef } = useGameContext();

  const { x, y } = getLocalCoordinate(sailDestinationCoordinate?.x, sailDestinationCoordinate?.y);

  useEffect(() => {
    if (!sailDestinationCoordinate) return;

    // Calculate sail Costing
    (async () => {
      setPending(true);

      const durationAndCost = await getSailDurationAndCost({
        distance: sailDestinationCoordinate.distance,
        rosterSpeed: roster.speed,
        shipsCount: roster.shipsCount,
      });

      setSailingCost(durationAndCost);
      setPending(false);
    })();
  }, [
    roster.shipsCount,
    roster.speed,
    roster.updatedCoordinates.x,
    roster.updatedCoordinates.y,
    sailDestinationCoordinate,
  ]);

  async function sailAction() {
    if (sailingCost.durationLeft === 0) return;
    if (!currentPlayerId) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    toast.loading("Starting sailing, it may take a while...");

    const rosterPosition = (gameRef?.scene as MainGame).getSpriteWorldPosition("ship", roster.id_);

    try {
      if (!sailDestinationCoordinate || !sailingCost) return;

      const tx = new Transaction();

      if (energyObjectIds.length > 1) tx.mergeCoins(tx.object(energyObjectIds[0]), energyObjectIds.slice(1));

      tx.setGasBudget(11000000);

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::roster_service::set_sail`,
        arguments: [
          tx.object(roster.id_),
          tx.object(currentPlayerId),
          tx.pure.u32(sailDestinationCoordinate?.x),
          tx.pure.u32(sailDestinationCoordinate?.y),
          tx.object("0x6"),
          tx.object(energyObjectIds[0]),
          tx.pure.u64(sailingCost.energyCost),
          tx.pure.u64(sailingCost.durationLeft),
          tx.pure.u32(rosterPosition.x),
          tx.pure.u32(rosterPosition.y),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();
        await refetchEnergy();

        // Start Game Sailing animation
        // EventBus.emit(GameEventType.ConfirmedSailing);
        toast.custom(<TxToast title="Sailing started successfully!" digest={digest} />);
        endSail(true);
      } else if (error) {
        const readableErrMsg = extractMoveAbortCode(error);
        toast.error(`Failed to start sailing: ${readableErrMsg}!`);
        endSail();
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") return toast.error("Rejected from user!");
      const readableErrMsg = extractMoveAbortCode(error.message);
      toast.error(`Failed to start sailing: ${readableErrMsg}!`);
      endSail();
    }

    toggleTxLock();
  }

  if (!sailDestinationCoordinate) return null;

  return (
    <AppModal frame="bg-frame-prod">
      <div className="w-96 min-h-48 flex flex-col items-center text-2xl text-white">
        {!pending ? (
          <>
            <div className="flex flex-col items-center pt-8 pb-5 gap-2">
              <p>
                Destination: (X: {x}, Y: {y})
              </p>

              {sailingCost.durationLeft > 0 ? (
                <>
                  <p>Costs {formatSui(sailingCost.energyCost.toString())} energy token</p>
                  <p>{sailingCost.durationLeft} seconds duration</p>
                </>
              ) : (
                <>
                  <p>Too close to sail</p>
                  <p>Please select another destination</p>
                </>
              )}
            </div>

            <div className="flex w-full items-center">
              {sailingCost.durationLeft > 0 && (
                <div
                  className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                  onClick={sailAction}
                >
                  Sail
                </div>
              )}
              {sailingCost.durationLeft === 0 && !!sailDestinationCoordinate.nearbyShipId && (
                <div
                className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                onClick={() => {
                  EventBus.emit(GameEventType.CallToCombat, roster.id_, sailDestinationCoordinate.nearbyShipId);
                  setSailDestinationCoordinate(null);
                }}
                >
                Battle
              </div>
              )}
              <div
                className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                onClick={() => {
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
