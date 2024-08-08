"use server";

import { SuiClient } from "@mysten/sui/client";
import axios from "axios";

import { ISailCost, IShip } from "@/interface";
import { INDEXER_BASE_URL, SUI_TESTNET_JSON_RPC } from "@/constant";

const client = new SuiClient({ url: SUI_TESTNET_JSON_RPC });

export async function suiShipInfo({ shipId }: { shipId: string }): Promise<IShip> {
  const ship = await client.getObject({ id: shipId, options: { showContent: true } });

  // @ts-ignore
  const res = ship.data?.content.fields;

  return {
    id_: shipId,
    attack: res.attack,
    defense: res.protection,
    speed: res.speed,
    hp: res.health_points,
    inventory: res.inventory,
  };
}

export async function suiRosterInfo({ rosterId }: { rosterId: string }) {
  const suiData = await client.getObject({ id: rosterId, options: { showContent: true } });
  // @ts-ignore
  const content = suiData.data?.content.fields;

  const suiRoster = {
    id_: rosterId,
    owner: content.roster_id.fields.player_id,
    coordinatesUpdatedAt: content.coordinates_updated_at,
    updatedCoordinates: content.updated_coordinates.fields,
    targetCoordinates: content.target_coordinates,
    durationLeft: content.sail_duration,
    shipIds: content.ship_ids,
    shipsId: content.ships.fields.id.id,
    shipsCount: Number(content.ships.fields.size),
    energyVault: Number(content.energy_vault),
    environmentOwned: content.environment_owned,
    speed: Number(content.speed),
    status: Number(content.status),
    sequenceNumber: content.roster_id.fields.sequence_number,
  };

  return suiRoster;
}

export async function getSailDurationAndCost({
  distance,
  rosterSpeed,
  shipsCount,
}: {
  distance: number;
  rosterSpeed: number;
  shipsCount: number;
}): Promise<ISailCost> {
  const { data: cost } = await axios.get(`${INDEXER_BASE_URL}/offChain/calculateTotalTimeAndEnergyCostByDistance`, {
    params: {
      distance,
      speedProperty: rosterSpeed,
      shipCount: shipsCount,
    },
  });

  return { durationLeft: cost[0], energyCost: cost[1] };
}

export async function getAllRosterInfos() {
  const { data: allRosterIds } = await axios.get(`${INDEXER_BASE_URL}/rosterExtends/allRosterIds`);
  return await Promise.all(allRosterIds.map(async (rosterId: string) => await suiRosterInfo({ rosterId })));
}

// @param status 0: STOP; 1: SAILING; 2: BATTLING; 3: DESTROIED
// @deprecated for now
export async function getRostersByStatus({ status }: { status: number }) {
  const { data: rosters } = await axios.get(`${INDEXER_BASE_URL}/Rosters?status=${status}`);
  return await Promise.all(rosters.map(async ({ id_ }: { id_: string }) => await suiRosterInfo({ rosterId: id_ })));
}

// @deprecated for now
export async function getPveEnemies() {
  const { data: pveEnemies } = await axios.get(`${INDEXER_BASE_URL}/Rosters?environmentOwned=${true}`);
  return await Promise.all(pveEnemies.map(async ({ id_ }: { id_: string }) => await suiRosterInfo({ rosterId: id_ })));
}
