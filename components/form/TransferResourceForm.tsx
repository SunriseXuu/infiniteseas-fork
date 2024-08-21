// This form can help players transfer their inventory but only form themselves.
// These is a transaction UI but there is no API for buying/selling inventory with other players.

"use client";

import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import { bcs } from "@mysten/bcs";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";
import { waitForReceipt } from "@/actions/system.action";
import { useGlobalContext } from "@/context/GlobalContext";
import { CONFIGURATION?.MAIN_PACKAGE_ID, ITEM_CODE_LIST } from "@/constant";

import { client } from "@/utils/sui.client";
import { transferErrIntoReadableMsg } from "@/utils/tools";
import { PLAY_BUTTON_CLICK_SOUND, PLAY_TRANSFER_INVENTORY_SOUND } from "@/utils/audio";

export default function TransferResourceForm({
  rosterId,
  col1ShipId,
  col2ShipId,
  col2IslandFlag,
  transferPath,
  getRosterPosition,
}: {
  rosterId: string;
  col1ShipId: string;
  col2ShipId: string;
  col2IslandFlag: boolean;
  transferPath: any[];
  getRosterPosition: (rosterId: string) => {
    x: number;
    y: number;
  };
}) {
  const { txLock, currentPlayerId, toggleTxLock, refetchPlayer } = useGlobalContext();

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  // This action can transfer inventory among ships.
  // Only ships belong to one roster can execute this action.
  async function transferBetweenShipsAction() {
    PLAY_BUTTON_CLICK_SOUND();
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");
    if (!transferPath.some((path) => path.quantity !== 0)) return toast.error("No tranfer found!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    const forwardPath: number[] = transferPath.map((path) => (path.quantity > 0 ? path.quantity : 0));
    const reversePath: number[] = transferPath.map((path) => (path.quantity < 0 ? Math.abs(path.quantity) : 0));

    toast.loading("Inventory transferring, it may take a while...");

    try {
      const tx = new Transaction();

      const inventory = bcs.vector(bcs.u32()).serialize(ITEM_CODE_LIST).toBytes();

      tx.setSender(currentAccount.address);

      // These two move calls can be existed at the same time.
      // Because they are two different directions of transfer.

      if (forwardPath.some((quantity) => quantity !== 0)) {
        const quantities = bcs.vector(bcs.u32()).serialize(forwardPath).toBytes();

        tx.moveCall({
          target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::roster_aggregate::transfer_ship_inventory`,
          arguments: [
            tx.object(rosterId),
            tx.object(currentPlayerId),
            tx.object(col1ShipId),
            tx.object(col2ShipId),
            tx.pure(inventory),
            tx.pure(quantities),
          ],
        });
      }

      if (reversePath.some((quantity) => quantity !== 0)) {
        const quantities = bcs.vector(bcs.u32()).serialize(reversePath).toBytes();

        tx.moveCall({
          target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::roster_aggregate::transfer_ship_inventory`,
          arguments: [
            tx.object(rosterId),
            tx.object(currentPlayerId),
            tx.object(col2ShipId),
            tx.object(col1ShipId),
            tx.pure(inventory),
            tx.pure(quantities),
          ],
        });
      }

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        PLAY_TRANSFER_INVENTORY_SOUND();
        await refetchPlayer();
        toast.custom(<TxToast title="Resouces transferred successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to transfer inventory: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to transfer inventory: ${readableErrMsg}!`);
      }
    }

    toggleTxLock();
  }

  // Inventory on the player's own ships docked near their island can be transferred to their island.
  // Similarly, players can transfer inventory from their island to their ships docked nearby.
  async function transferBetweenIslandAndShipsAction() {
    PLAY_BUTTON_CLICK_SOUND();
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");
    if (!transferPath.some((path) => path.quantity !== 0)) return toast.error("No tranfer found!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    const forwardPath: number[] = transferPath.map((path) => (path.quantity > 0 ? path.quantity : 0));
    const reversePath: number[] = transferPath.map((path) => (path.quantity < 0 ? Math.abs(path.quantity) : 0));

    const rosterPosition = getRosterPosition(rosterId);

    toast.loading("Inventory transferring, it may take a while...");

    try {
      const tx = new Transaction();

      const inventory = bcs.vector(bcs.u32()).serialize(ITEM_CODE_LIST).toBytes();

      tx.setSender(currentAccount.address);

      // These two move calls can be existed at the same time.
      // Because they are two different directions of transfer.

      if (forwardPath.some((quantity) => quantity !== 0)) {
        const quantities = bcs.vector(bcs.u32()).serialize(forwardPath).toBytes();

        tx.moveCall({
          target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::roster_aggregate::take_out_ship_inventory`,
          arguments: [
            tx.object(rosterId),
            tx.object(currentPlayerId),
            tx.object("0x6"),
            tx.object(col1ShipId),
            tx.pure(inventory),
            tx.pure(quantities),
            tx.pure.u32(Math.round(rosterPosition.x)),
            tx.pure.u32(Math.round(rosterPosition.y)),
          ],
        });
      }

      if (reversePath.some((quantity) => quantity !== 0)) {
        const quantities = bcs.vector(bcs.u32()).serialize(reversePath).toBytes();

        tx.moveCall({
          target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::roster_aggregate::put_in_ship_inventory`,
          arguments: [
            tx.object(rosterId),
            tx.object(currentPlayerId),
            tx.object("0x6"),
            tx.object(col1ShipId),
            tx.pure(inventory),
            tx.pure(quantities),
            tx.pure.u32(Math.round(rosterPosition.x)),
            tx.pure.u32(Math.round(rosterPosition.y)),
          ],
        });
      }

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        PLAY_TRANSFER_INVENTORY_SOUND();
        await refetchPlayer();
        toast.custom(<TxToast title="Resouces transferred successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to transfer inventory: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to transfer inventory: ${readableErrMsg}!`);
      }
    }

    toggleTxLock();
  }

  return (
    <button
      className="h-12 text-white flex justify-center items-center cursor-pointer bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] px-8 py-1"
      type="button"
      onClick={col2IslandFlag ? transferBetweenIslandAndShipsAction : transferBetweenShipsAction}
    >
      Transfer
    </button>
  );
}
