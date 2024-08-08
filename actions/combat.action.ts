"use server";

import { SuiClient } from "@mysten/sui/client";
import axios from "axios";

import { INDEXER_BASE_URL, MVMT_DEVNET_JSON_RPC } from "@/constant";

const client = new SuiClient({ url: MVMT_DEVNET_JSON_RPC });

export async function suiCombatInfo({ combatId }: { combatId: string }) {
  const combat = await client.getObject({ id: combatId, options: { showContent: true } });

  // @ts-ignore
  const res = combat.data?.content.fields;

  return {
    id_: combatId,
    initiator: res.initiator,
    responder: res.responder,
    initiatorExperiences: res.initiator_experiences,
    responderExperiences: res.responder_experiences,
    roundNumber: res.round_number,
    roundStartedAt: res.round_started_at,
    endedAt: res.ended_at,
    status: res.status,
    winner: res.winner,
  };
}

export async function getCombatShipBasedLoots({ loserRosterId }: { loserRosterId: string }) {
  const { data: loots } = await axios.get(`${INDEXER_BASE_URL}/rosterExtends/getLoots?rosterId=${loserRosterId}`);
  return loots;
}
