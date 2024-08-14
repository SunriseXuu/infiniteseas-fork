"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { suixLastTimeOfEnergyClaiming } from "@/actions/coin.action";

import { calculateTimeLeftInSec, transferErrIntoReadableMsg, formatTimeFromSec } from "@/utils/tools";
import { client } from "@/utils/sui.client";

import { useGlobalContext } from "@/context/GlobalContext";
import { ENERGY_FAUCET, FAUCET_PACKAGE_ID } from "@/constant";

export default function EnergyOnboardingForm() {
  const [startedAt, setStartedAt] = useState<string>("");
  const [timeLeftInSec, setTimeLeftInSec] = useState<number>(-1);
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { txLock, toggleTxLock } = useGlobalContext();

  const initTimeLeft = useCallback(async () => {
    if (!currentAccount?.address) return;
    setPending(true);

    const { grantedAt } = await suixLastTimeOfEnergyClaiming({ owner: currentAccount.address });
    const timeInSec = calculateTimeLeftInSec(grantedAt, (60 * 60 * 24).toString());

    setStartedAt(grantedAt);
    setTimeLeftInSec(timeInSec);

    setPending(false);
  }, [currentAccount]);

  useEffect(() => {
    initTimeLeft();
  }, [currentAccount, initTimeLeft]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftInSec((prev) => {
        if (prev <= 0) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeftInSec, startedAt]);

  async function faucetAction() {
    if (!currentAccount) return toast.error("Please connect your wallet first!");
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
        // await initTimeLeft();
        location.reload();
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
      <button
        className="w-64 h-16 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center gap-3"
        type="button"
        disabled={pending}
        onClick={faucetAction}
      >
        <Image src="/frontend/onboarding/claim-energy.png" alt="claim" width={42} height={42} priority />
        <span className="text-xl leading-none mt-1">GET ENERGY</span>
      </button>

      <div className="text-center -mt-2">
        {currentAccount && !pending ? (
          <p className="flex justify-center items-center gap-2">
            <span>{timeLeftInSec === 0 ? "" : `${formatTimeFromSec(timeLeftInSec)}`}</span>
            <span className="text-[#FFB800]">{timeLeftInSec === 0 ? "Available now" : "until next energy claim"}</span>
          </p>
        ) : (
          <p>— —</p>
        )}
        <Image className="w-full" src="/frontend/onboarding/stick.png" alt="stick" width={100} height={10} priority />
      </div>
    </>
  );
}
