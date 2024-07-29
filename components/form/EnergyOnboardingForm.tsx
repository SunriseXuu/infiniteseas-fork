"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { SuiClient } from "@mysten/sui/client";
import { getFaucetHost, requestSuiFromFaucetV0 } from "@mysten/sui/faucet";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";

import { waitForReceipt } from "@/actions/system.action";
import { suixLastTimeOfEnergyClaiming } from "@/actions/coin.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { calculateTimeLeftInSec, formatTimeFromSec } from "@/utils/tools";
import { ENERGY_FAUCET, FAUCET_PACKAGE_ID, SUI_TESTNET_JSON_RPC } from "@/constant";

const client = new SuiClient({ url: SUI_TESTNET_JSON_RPC });

export default function EnergyOnboardingForm({ owner }: { owner: string }) {
  const [startedAt, setStartedAt] = useState<string>("");
  const [timeLeftInSec, setTimeLeftInSec] = useState<number>(-1);

  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { refetchEnergy } = useGlobalContext();

  const initTimeLeft = useCallback(async () => {
    if (!owner) return;

    const { grantedAt } = await suixLastTimeOfEnergyClaiming({ owner });
    const timeInSec = calculateTimeLeftInSec(grantedAt, (60 * 60 * 24).toString());

    setStartedAt(grantedAt);
    setTimeLeftInSec(timeInSec);
  }, [owner]);

  useEffect(() => {
    initTimeLeft();
  }, [owner, initTimeLeft]);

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
    if (!owner) return toast.error("Please enter your wallet address first!");
    if (timeLeftInSec > 0) return toast.error(`You can only claim this after ${formatTimeFromSec(timeLeftInSec)}.`);

    toast.loading("Requesting testnet energy coins, it may take a while...");

    try {
      // Make sure the user has enough testing token to claim energy token
      // TODO: This one is for Sui Testnet
      await requestSuiFromFaucetV0({
        host: getFaucetHost("testnet"),
        recipient: owner,
      });

      const tx = new Transaction();

      tx.moveCall({
        target: `${FAUCET_PACKAGE_ID}::energy_faucet::request_a_drop`,
        arguments: [tx.object(ENERGY_FAUCET), tx.object("0x6")],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await initTimeLeft();
        await refetchEnergy();

        toast.custom(<TxToast title="Energy token sent successfully!" digest={digest} />);
      } else toast.error(`Failed to use the faucet: ${error}`);
    } catch (error: any) {
      toast.error(`Failed to use the faucet: ${error.message}!`);
    }
  }

  return (
    <>
      <button
        className="w-64 h-16 bg-frame-login bg-center bg-no-repeat bg-[length:100%_100%] flex justify-center items-center gap-3"
        type="button"
        onClick={faucetAction}
      >
        <Image src="/frontend/onboarding/claim-energy.png" alt="claim" width={42} height={42} priority />
        <span className="text-xl leading-none mt-1">GET ENERGY</span>
      </button>

      <div className="text-center -mt-2">
        <p>
          <span>{timeLeftInSec === 0 ? "" : `${formatTimeFromSec(timeLeftInSec)}`}</span>
          <span className="text-[#FFB800]"> {timeLeftInSec === 0 ? "Available now" : "until next energy claim"}</span>
        </p>
        <Image className="w-full" src="/frontend/onboarding/stick.png" alt="stick" width={100} height={10} priority />
      </div>
    </>
  );
}
