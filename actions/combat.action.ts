"use server";

import { SuiClient } from "@mysten/sui/client";

import { SUI_TESTNET_JSON_RPC } from "@/constant";

const client = new SuiClient({ url: SUI_TESTNET_JSON_RPC });

export async function suiCombatInfo({ combatId }: { combatId: string }) {
  const combat = await client.getObject({ id: combatId, options: { showContent: true } });

  // @ts-ignore
  const res = combat.data?.content.fields;

  return {
    endedAt: res.ended_at,
    initiator: res.initiator,
    responder: res.responder,
    roundNumber: res.round_number,
    status: res.status,
    winner: res.winner,
  };
}
