"use server";

import { SuiClient } from "@mysten/sui/client";

import { SUI_TESTNET_JSON_RPC } from "@/constant";
import { IRoster } from "@/interface";

const client = new SuiClient({ url: SUI_TESTNET_JSON_RPC });

export async function suiCombatInfo({ combatId }: { combatId: string }) {
  const combat = await client.getObject({ id: combatId, options: { showContent: true } });

  // @ts-ignore
  const res = combat.data?.content.fields;

  return {
    id_: combatId,
    initiator: res.initiator as IRoster,
    responder: res.responder as IRoster,
    initiatorExperiences: res.initiator_experiences,
    responderExperiences: res.responder_experiences,
    roundNumber: res.round_number,
    roundStartedAt: res.round_started_at,
    endedAt: res.ended_at,
    status: res.status,
    winner: res.winner,
  };
}
