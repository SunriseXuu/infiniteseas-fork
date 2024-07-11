// This form is used to confirm player's sailing decision

"use client";

import { useEffect, useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";

import AppModal from "@/components/ui/AppModal";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { calculateSailDurationAndCost } from "@/actions/coin.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { formatSui } from "@/utils/tools";
import { MAIN_PACKAGE_ID } from "@/constant";

interface ISailCost {
  durationLeft: number;
  energyCost: number;
}

export default function SailingForm({ roster, endSail }: { roster: any; endSail: (closeShipsMenu: boolean) => void }) {
  const [sailingCost, setSailingCost] = useState<ISailCost>({
    durationLeft: 0,
    energyCost: 0,
  });

  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, energyObjectIds, refetchPlayer, refetchEnergy } = useGlobalContext();
  const { sailDestinationCoordinate, setSailDestinationCoordinate } = useGameContext();

  async function sailAction() {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Starting sailing, it may take a while...");

    try {
      if (!sailDestinationCoordinate || !sailingCost) return;
      const tx = new Transaction();

      if (energyObjectIds.length > 1) tx.mergeCoins(tx.object(energyObjectIds[0]), energyObjectIds.slice(1));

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
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({
        transaction: tx,
      });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();
        await refetchEnergy();

        // Start Game Sailing animation
        EventBus.emit(GameEventType.ConfirmedSailing);
        toast.custom(<TxToast title="Sailing started successfully!" digest={digest} />);

        // Temporary Battle Popup trigger
        setTimeout(() => {
          // Trigger battle confirmation popup
        }, 5000);
      } else toast.error(`Failed to start sailing: ${error}!`);
    } catch (error: any) {
      toast.error(`Failed to start sailing: ${error.message}!`);
    }

    setSailDestinationCoordinate(null);
    endSail(true);
  }

  useEffect(() => {
    // Calculate sail Costing
    (async () => {
      const response = await calculateSailDurationAndCost({
        originX: roster.updatedCoordinates.x,
        originY: roster.updatedCoordinates.y,
        destinationX: sailDestinationCoordinate?.x || 0,
        destinationY: sailDestinationCoordinate?.y || 0,
        rosterSpeed: roster.speed,
        shipsCount: roster.shipsCount,
      });

      setSailingCost(response);
    })();
  }, [
    roster.shipsCount,
    roster.speed,
    roster.updatedCoordinates.x,
    roster.updatedCoordinates.y,
    sailDestinationCoordinate,
  ]);

  if (!sailDestinationCoordinate) return null;

  return (
    <AppModal frame="bg-frame-prod">
      <div className="w-96 flex flex-col items-center text-2xl text-white">
        <div className="flex flex-col items-center pt-8 pb-5 gap-2">
          <p>
            Destination (X: {sailDestinationCoordinate?.x}, Y: {sailDestinationCoordinate?.y})
          </p>
          <p>Costs {formatSui(sailingCost.energyCost.toString())} energy token</p>
          <p>{sailingCost?.durationLeft} seconds duration</p>
        </div>

        <div className="flex w-full items-center">
          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
            onClick={sailAction}
          >
            Y
          </div>

          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
            onClick={() => {
              EventBus.emit(GameEventType.CallToDiscardSailing);
              setSailDestinationCoordinate(null);
            }}
          >
            N
          </div>
        </div>
      </div>
    </AppModal>
  );
}
