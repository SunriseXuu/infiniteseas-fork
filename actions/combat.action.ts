"use server";

import axios from "axios";

import { publishData } from "@/actions/redis.action";
import { client } from "@/utils/sui.client";
import { INDEXER_BASE_URL, ROSTER_STATUS } from "@/constant";
import { IRoster } from "@/interface";

export async function publishBattleResultToRedis(combatId: string, initiatorRoster: IRoster, responderRoster: IRoster) {
  const { winner, status } = await suiCombatInfo({ combatId });

  if (winner === 1) {
    await publishData({ ...initiatorRoster, status: ROSTER_STATUS.BATTLING });
    await publishData({ ...responderRoster, status: ROSTER_STATUS.DESTROYED });
  } else {
    await publishData({ ...initiatorRoster, status: ROSTER_STATUS.DESTROYED });
    await publishData({ ...responderRoster, status: ROSTER_STATUS.BATTLING });
  }
}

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
