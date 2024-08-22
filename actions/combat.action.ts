"use server";

import axios from "axios";

import { getCache, publishData } from "@/actions/redis.action";
import { client } from "@/utils/sui.client";
import { INDEXER_BASE_URL, ROSTER_STATUS } from "@/constant";

export async function publishBattleResultToRedis(
  combatId: string,
  initiatorRosterId: string,
  responderRosterId: string
) {
  const { winner } = await suiCombatInfo({ combatId });
  const cachedInitiatorRoster = await getCache(initiatorRosterId);
  const cachedResponderRoster = await getCache(responderRosterId);

  if (winner === 1) {
    cachedInitiatorRoster &&
      (await publishData("roster", { ...cachedInitiatorRoster, status: ROSTER_STATUS.BATTLING }));
    cachedResponderRoster &&
      (await publishData("roster", { ...cachedResponderRoster, status: ROSTER_STATUS.DESTROYED }));
  } else {
    cachedInitiatorRoster &&
      (await publishData("roster", { ...cachedInitiatorRoster, status: ROSTER_STATUS.DESTROYED }));
    cachedResponderRoster &&
      (await publishData("roster", { ...cachedResponderRoster, status: ROSTER_STATUS.BATTLING }));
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
