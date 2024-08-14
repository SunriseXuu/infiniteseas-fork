"use server";

import axios from "axios";

import { suiRosterInfo } from "@/actions/ship.action";
import { suiCombatInfo } from "@/actions/combat.action";

import { client } from "@/utils/sui.client";
import { INDEXER_BASE_URL, MAP } from "@/constant";

export async function suiPlayerInfo({ playerId }: { playerId: string }) {
  const player = await client.getObject({ id: playerId, options: { showContent: true } });
  // @ts-ignore
  const content = player.data?.content.fields;

  const suiPlayer = {
    id_: content.id.id,
    owner: content.owner,
    claimedIsland: content.claimed_island,
    name: content.name,
    experience: content.experience,
    level: content.level,
    inventory: content.inventory,
  };

  return suiPlayer;
}

export async function suiSkillProcessInfo({ skillProcessId }: { skillProcessId: string }) {
  const suiData = await client.getObject({ id: skillProcessId, options: { showContent: true } });
  // @ts-ignore
  const content = suiData.data?.content.fields;

  const suiProcess = {
    id_: skillProcessId,
    skillType: content.skill_process_id.fields.skill_type,
    sequenceNumber: content.skill_process_id.fields.sequence_number,
    batchSize: content.batch_size,
    completed: content.completed,
    creationTime: content.creation_time,
    startedAt: content.started_at,
    endedAt: content.ended_at,
  };

  return suiProcess;
}

export async function suiPlayerSkillProcesses({ skillProcessIds }: { skillProcessIds: string[] }) {
  return await Promise.all(
    skillProcessIds.map(async (id: string) => await suiSkillProcessInfo({ skillProcessId: id }))
  );
}

export async function suiPlayerRosters({ rosterIds }: { rosterIds: string[] }) {
  return await Promise.all(rosterIds.map(async (id: string) => await suiRosterInfo({ rosterId: id })));
}

// Although this API can get any player's objectId by his/her wallet address
// We can only get the current player's wallet address, so it called `getCurrentPlayerId`
export async function getCurrentPlayerId({ owner }: { owner: string }) {
  const { data } = await axios.get(`${INDEXER_BASE_URL}/Players?owner=${owner}`);

  if (data.length === 0) return;
  return data[0].id;
}

export async function getPlayerSkillProcesses({ playerId }: { playerId: string }) {
  const { data: processes } = await axios.get(`${INDEXER_BASE_URL}/SkillProcesses?skillProcessId.playerId=${playerId}`);
  return await Promise.all(
    processes.map(async ({ id_ }: { id_: string }) => await suiSkillProcessInfo({ skillProcessId: id_ }))
  );
}

export async function getPlayerRosters({ playerId }: { playerId: string }) {
  const { data: rosters } = await axios.get(`${INDEXER_BASE_URL}/Rosters?rosterId.playerId=${playerId}`);
  return await Promise.all(rosters.map(async ({ id_ }: { id_: string }) => await suiRosterInfo({ rosterId: id_ })));
}

export async function getPlayerCombatResults({ playerId }: { playerId: string }) {
  const { data: combatResults } = await axios.get(`${INDEXER_BASE_URL}/ShipBattleHistories?playerId=${playerId}`);
  return await Promise.all(combatResults.map(async ({ id }: { id: string }) => await suiCombatInfo({ combatId: id })));
}

// After island is claimed, we cannot use the indexer to get all object ids that we need
// Because of the delay, so we need to figure out them through `created` field
export async function getNewPlayerProcessAndRosterIds({ createdIds }: { createdIds: string[] }) {
  const skillProcessIds = ["", "", "", "", ""];
  const rosterIds = ["", "", "", "", ""];

  for (let i = 0; i < createdIds.length; i++) {
    const suiData = await client.getObject({ id: createdIds[i], options: { showContent: true } });
    // @ts-ignore
    const content = suiData.data?.content.fields;

    // Populate and sort skill process ids
    if (!!content.skill_process_id) {
      const sequenceNumber = content.skill_process_id.fields.sequence_number;
      const skillType = content.skill_process_id.fields.skill_type;

      if (skillType === 0 && sequenceNumber === 0) skillProcessIds[0] = content.id.id;
      if (skillType === 0 && sequenceNumber === 1) skillProcessIds[1] = content.id.id;
      if (skillType === 1 && sequenceNumber === 0) skillProcessIds[2] = content.id.id;
      if (skillType === 3 && sequenceNumber === 0) skillProcessIds[3] = content.id.id;
      if (skillType === 6 && sequenceNumber === 0) skillProcessIds[4] = content.id.id;
    }

    // Populate and sort roster ids
    if (!!content.roster_id) {
      const sequenceNumber = content.roster_id.fields.sequence_number;

      if (sequenceNumber === 0) rosterIds[0] = content.id.id;
      if (sequenceNumber === 1) rosterIds[1] = content.id.id;
      if (sequenceNumber === 2) rosterIds[2] = content.id.id;
      if (sequenceNumber === 3) rosterIds[3] = content.id.id;
      if (sequenceNumber === 4) rosterIds[4] = content.id.id;
    }
  }

  return { skillProcessIds, rosterIds };
}

// Get the NFT of the given player
export async function getNftByOwner({ owner }: { owner: string }) {
  const { data } = await axios.get(`${INDEXER_BASE_URL}/Avatars?owner=${owner}`);

  if (data.length === 0) return;
  return data[0];
}

// Get the NFT of its objectId
export async function getNftById({ nftId }: { nftId: string }) {
  const { data } = await axios.get(`${INDEXER_BASE_URL}/Avatars?id=${nftId}`);

  if (data.length === 0) return;
  return data[0];
}

// Check if the given player is in the whitelist
export async function checkPlayerInWhitelist({ owner }: { owner: string }) {
  const { data } = await axios.get(`${INDEXER_BASE_URL}/Maps/${MAP}/MapClaimIslandWhitelistItems?key=${owner}`);
  return data.length > 0;
}
