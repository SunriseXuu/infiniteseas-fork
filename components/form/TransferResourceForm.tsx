// This form can help players transfer their resources but only form themselves.
// These is a transaction UI but there is no API for buying/selling resouces with other players.

"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { bcs } from "@mysten/bcs";
import toast from "react-hot-toast";

import { MainGame } from "@/game/scenes/MainGame";
import TxToast from "@/components/shared/TxToast";
import { waitForReceipt } from "@/actions/system.action";
import { MAIN_PACKAGE_ID, ITEM_CODE_LIST } from "@/constant";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

export default function TransferResourceForm({
  rosterId,
  fromShipId,
  toShipId,
  shipCopper,
  shipLog,
  shipCotton,
}: {
  rosterId: string;
  fromShipId: string;
  toShipId: string;
  shipCopper: number;
  shipLog: number;
  shipCotton: number;
}) {
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, refetchPlayer } = useGlobalContext();
  const { gameRef } = useGameContext();

  // This action can transfer resouces among ships.
  // Only ships belong to one roster can execute this action.
  async function transferAmongShipsAction() {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Resources transferring, it may take a while...");

    try {
      const tx = new Transaction();

      const resources = bcs.vector(bcs.u32()).serialize(ITEM_CODE_LIST).toBytes();
      const quantities = bcs.vector(bcs.u32()).serialize([shipCopper, shipLog, shipCotton]).toBytes();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::roster_aggregate::transfer_ship_inventory`,
        arguments: [
          tx.object(rosterId),
          tx.object(currentPlayerId),
          tx.object(fromShipId),
          tx.object(toShipId),
          tx.pure(resources),
          tx.pure(quantities),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();
        toast.custom(<TxToast title="Resouces transferred successfully!" digest={digest} />);
      } else toast.error(`Failed to transfer resources: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to transfer resources: ${error.message}!`);
    }
  }

  // Resources on the player's own ships docked near their island can be transferred to their island.
  // Similarly, players can transfer resources from their island to their ships docked nearby.
  // Choice 0 means transfer from ships to the island;
  // Choice 1 means transfer from the island to ships.
  async function transferBetweenIslandAndShipsAction(choice: 0 | 1) {
    if (!currentPlayerId) return toast.error("Please login first!");

    let functionName = "";
    let shipId = "";

    if (choice === 0) {
      functionName = "take_out_ship_inventory";
      shipId = fromShipId;
    } else if (choice === 1) {
      functionName = "put_in_ship_inventory";
      shipId = toShipId;
    }

    toast.loading("Resources transferring, it may take a while...");

    const rosterPosition = (gameRef?.scene as MainGame).getSpriteWorldPosition("ship", rosterId);

    try {
      const tx = new Transaction();

      const resources = bcs.vector(bcs.u32()).serialize(ITEM_CODE_LIST).toBytes();
      const quantities = bcs.vector(bcs.u32()).serialize([shipCopper, shipLog, shipCotton]).toBytes();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::roster_aggregate::${functionName}`,
        arguments: [
          tx.object(rosterId),
          tx.object(currentPlayerId),
          tx.object("0x6"),
          tx.object(shipId),
          tx.pure(resources),
          tx.pure(quantities),
          tx.pure.u32(rosterPosition.x),
          tx.pure.u32(rosterPosition.y),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();

        toast.custom(<TxToast title="Resouces transferred successfully!" digest={digest} />);
      } else toast.error(`Failed to transfer resources: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to transfer resources: ${error.message}!`);
    }
  }

  // TODO: integrate with other UI
  return (
    <>
      <div onClick={transferAmongShipsAction}>Transfer</div>
      <div onClick={() => transferBetweenIslandAndShipsAction(0)}>Transfer from ship to island</div>
      <div onClick={() => transferBetweenIslandAndShipsAction(1)}>Transfer from island to ship</div>
    </>
  );
}
