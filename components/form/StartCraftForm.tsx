"use client";

import { useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import { bcs } from "@mysten/bcs";
import toast from "react-hot-toast";

import AppModal from "@/components/ui/AppModal";
import AppLoading from "@/components/ui/AppLoading";
import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { useGlobalContext } from "@/context/GlobalContext";
import { ITEM_PRODUCTION_CRAFTING, CONFIGURATION?.MAIN_PACKAGE_ID, ITEM_CODE_LIST } from "@/constant";

import { client } from "@/utils/sui.client";
import { transferErrIntoReadableMsg } from "@/utils/tools";
import { PLAY_CRAFTING_SOUND } from "@/utils/audio";

export default function StartCraftForm({
  shipCopper,
  shipLog,
  shipCotton,
  inventoryCopper,
  inventoryLog,
  inventoryCotton,
  handleCloseModal,
}: {
  shipCopper: number;
  shipLog: number;
  shipCotton: number;
  inventoryCopper: number;
  inventoryLog: number;
  inventoryCotton: number;
  handleCloseModal: () => void;
}) {
  const {
    txLock,
    currentPlayerId,
    skillProcesses,
    energyObjectIds,
    energyBalance,
    toggleTxLock,
    refetchPlayer,
    refetchEnergy,
  } = useGlobalContext();

  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  async function startCraftAction() {
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");

    if (inventoryCopper < 0) return toast.error("Not enough copper in your inventory!");
    if (inventoryLog < 0) return toast.error("Not enough log in your inventory!");
    if (inventoryCotton < 0) return toast.error("Not enough cotton in your inventory!");
    if (shipCopper + shipLog + shipCotton !== 15) return toast.error("The total resources added must be 15!");

    const craftingProcess = skillProcesses.filter((process) => process.skillType === 6)[0];
    if (!craftingProcess.completed)
      return toast.error("Please wait for the end of the crafting process and harvest first!");
    const processId = craftingProcess.id_;

    if (energyBalance < 5) return toast.error("You don't have enough energy coin, please claim some first!");

    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();
    setPending(true);

    toast.loading("Starting crafting, it may take a while...");

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      if (energyObjectIds.length > 1) tx.mergeCoins(tx.object(energyObjectIds[0]), energyObjectIds.slice(1));

      const resources = bcs.vector(bcs.u32()).serialize(ITEM_CODE_LIST).toBytes();
      const quantities = bcs.vector(bcs.u32()).serialize([shipCopper, shipLog, shipCotton]).toBytes();

      tx.moveCall({
        target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::skill_process_service::start_ship_production`,
        arguments: [
          tx.object(processId),
          tx.pure(resources),
          tx.pure(quantities),
          tx.object(currentPlayerId),
          tx.object(ITEM_PRODUCTION_CRAFTING),
          tx.object("0x6"),
          tx.object(energyObjectIds[0]),
        ],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      PLAY_CRAFTING_SOUND();
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();
        await refetchEnergy();

        toast.custom(<TxToast title="Craft started successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to start crafting: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to start crafting: ${readableErrMsg}!`);
      }
    }

    setPending(false);
    handleCloseModal();
    toggleTxLock();
  }

  return (
    <AppModal frame="bg-frame-prod">
      <div className="w-96 min-h-48 flex flex-col justify-between items-center text-2xl text-white">
        {!pending ? (
          <>
            <div className="flex flex-col items-center pt-8 pb-5 gap-2">
              <p>costs 5 energy token</p>
              <p>15 seconds time duration</p>
            </div>

            <div className="flex w-full items-center">
              <div
                className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                onClick={startCraftAction}
              >
                Create
              </div>

              <div
                className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
                onClick={() => handleCloseModal()}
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
