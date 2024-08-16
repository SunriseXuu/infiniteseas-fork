"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";
import { useGlobalContext } from "@/context/GlobalContext";
import { ENERGY_FAUCET, FAUCET_PACKAGE_ID } from "@/constant";

import { waitForReceipt } from "@/actions/system.action";
import { suixLastTimeOfEnergyClaiming } from "@/actions/coin.action";

import { client } from "@/utils/sui.client";
import { calculateTimeLeftInSec, transferErrIntoReadableMsg, formatTimeFromSec } from "@/utils/tools";
import { PLAY_BUTTON_CLICK_SOUND, PLAY_CLAIM_ENERGY_SOUND } from "@/utils/audio";

export default function EnergyFaucetForm() {
  const [startedAt, setStartedAt] = useState<string>("");
  const [timeLeftInSec, setTimeLeftInSec] = useState<number>(-1);
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, toggleTxLock, refetchEnergy } = useGlobalContext();

  const initTimeLeft = async (address: string) => {
    setPending(true);

    const { grantedAt } = await suixLastTimeOfEnergyClaiming({ owner: address });
    const timeInSec = calculateTimeLeftInSec(grantedAt, (60 * 60 * 24).toString());

    setStartedAt(grantedAt);
    setTimeLeftInSec(timeInSec);

    setPending(false);
  };

  useEffect(() => {
    if (!currentAccount) return;
    initTimeLeft(currentAccount.address);
  }, [currentAccount]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftInSec((prev) => {
        if (prev <= 0) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeftInSec, startedAt]);

  async function claimAction() {
    if (pending) return;
    if (!currentAccount) return toast.error("Please login first!");
    if (timeLeftInSec > 0) return toast.error(`You can only claim this after ${formatTimeFromSec(timeLeftInSec)}.`);
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    toast.loading("Requesting testnet energy coins, it may take a while...");

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      tx.moveCall({
        target: `${FAUCET_PACKAGE_ID}::energy_faucet::request_a_drop`,
        arguments: [tx.object(ENERGY_FAUCET), tx.object("0x6")],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        PLAY_CLAIM_ENERGY_SOUND();
        await initTimeLeft(currentAccount.address);
        await refetchEnergy();

        toast.custom(<TxToast title="50 ENERGY token claimed!" digest={digest} />);
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        toast.error(`Failed to use the faucet: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        toast.error(`Failed to use the faucet: ${readableErrMsg}!`);
      }
    }

    toggleTxLock();
  }

  return (
    <>
      {currentAccount && (
        <div
          className="text-white flex flex-col items-center z-40"
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            claimAction();
          }}
        >
          <button
            className="bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] flex items-center text-lg px-4 py-2 gap-2 z-10"
            type="button"
          >
            <Image src="/frontend/icon/energy.png" alt="energy-icon" width={20} height={40} priority />
            <span>Claim Energy</span>
          </button>

          <button
            className="w-36 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center text-sm py-1 -mt-1.5 gap-2 z-0"
            type="button"
          >
            {timeLeftInSec === 0 ? "Available now" : `Available in ${formatTimeFromSec(timeLeftInSec)}`}
          </button>
        </div>
      )}
    </>
  );
}
