"use server";

import { client } from "@/utils/sui.client";
import { revalidatePath } from "next/cache";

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
