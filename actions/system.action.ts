"use server";

import { revalidatePath } from "next/cache";
import { SuiClient } from "@mysten/sui/client";
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import axios from "axios";

import { SUI_TESTNET_JSON_RPC } from "@/constant";

const client = new SuiClient({ url: SUI_TESTNET_JSON_RPC });

// When we need to refetch data from server side use this
// e.g. After claiming island refetch islands info
export async function revalidateGame() {
  revalidatePath("/game");
}

// Use this when you want to get result/detail of a transaction
// @param digest is the transaction digest
export async function waitForReceipt({ digest }: { digest: string }) {
  const receipt = await client.waitForTransaction({ digest, options: { showEffects: true, showEvents: true } });

  return {
    created: receipt.effects?.created,
    status: receipt.effects?.status.status,
    error: receipt.effects?.status.error,
    events: receipt.events,
  };
}
