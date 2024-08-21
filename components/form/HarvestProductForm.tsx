"use client";

import React, { useEffect, useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";
import { waitForReceipt } from "@/actions/system.action";
import { useGlobalContext } from "@/context/GlobalContext";
import {
  EXPERIENCE_TABLE,
  ITEM_CREATION_MINING,
  ITEM_CREATION_WOODING,
  ITEM_PRODUCTION_CRAFTING,
  ITEM_PRODUCTION_FARMING,
  CONFIGURATION?.MAIN_PACKAGE_ID,
} from "@/constant";

import { client } from "@/utils/sui.client";
import { transferErrIntoReadableMsg } from "@/utils/tools";
import { PLAY_BUTTON_CLICK_SOUND, PLAY_CLAIM_ISLAND_HARVEST_SOUND } from "@/utils/audio";

export default function HarvestProductForm({
  processId,
  skillType,
  processCompleted,
  initialCount,
  startedAt,
}: {
  processId: string;
  skillType: number;
  processCompleted: boolean;
  initialCount: number;
  startedAt: string;
}) {
  const { txLock, currentPlayerId, playerRosters, toggleTxLock, refetchPlayer } = useGlobalContext();

  const [count, setCount] = useState<number>(initialCount);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  async function harvestProductAction() {
    if (!currentAccount || !currentPlayerId) return toast.error("Please login first!");

    let functionName = "";
    let itemFormulaId = "";

    // If the player harvests cotton seeds
    if (skillType === 0) {
      if (processCompleted) return toast.error("No cotton to harvest, please start seeding cotton first!");

      functionName = "complete_production";
      itemFormulaId = ITEM_PRODUCTION_FARMING;
    }

    // If the player harvests wood
    else if (skillType === 1) {
      if (processCompleted) return toast.error("No wood to harvest, please start wood cutting first!");

      functionName = "complete_creation";
      itemFormulaId = ITEM_CREATION_WOODING;
    }

    // If the player harvests ore
    else if (skillType === 3) {
      if (processCompleted) return toast.error("No ore to harvest, please start mining first!");

      functionName = "complete_creation";
      itemFormulaId = ITEM_CREATION_MINING;
    }

    // If the player harvests craft
    else if (skillType === 6) {
      if (processCompleted) return toast.error("No ship to harvest, please start crafting first!");

      functionName = "complete_ship_production";
      itemFormulaId = ITEM_PRODUCTION_CRAFTING;
    }

    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    toast.loading("Harvesting creation, it may take a while...");

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      tx.moveCall({
        target: `${CONFIGURATION?.MAIN_PACKAGE_ID}::skill_process_aggregate::${functionName}`,
        arguments:
          skillType === 6
            ? [
                tx.object(processId),
                tx.object(playerRosters[0].id_),
                tx.object(currentPlayerId),
                tx.object(itemFormulaId),
                tx.object(EXPERIENCE_TABLE),
                tx.object("0x6"),
              ]
            : [
                tx.object(processId),
                tx.object(currentPlayerId),
                tx.object(itemFormulaId),
                tx.object(EXPERIENCE_TABLE),
                tx.object("0x6"),
              ],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        PLAY_CLAIM_ISLAND_HARVEST_SOUND();
        await refetchPlayer();
        toast.custom(<TxToast title="Creation Harvested successfully!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to harvest creation: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to harvest creation: ${readableErrMsg}!`);
      }
    }

    toggleTxLock();
  }

  useEffect(() => {
    setCount(initialCount);

    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev <= 0) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [initialCount, startedAt]);

  return (
    <>
      <span className="text-white">{count}s</span>

      <button
        className="text-xs border-[1px] border-white text-white disabled:border-zinc-400 disabled:text-zinc-400 rounded-sm cursor-pointer px-1"
        type="button"
        disabled={processCompleted || count > 0}
        onClick={() => {
          PLAY_BUTTON_CLICK_SOUND();
          harvestProductAction();
        }}
      >
        GET
      </button>
    </>
  );
}
