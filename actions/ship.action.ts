"use server";

import { SuiClient } from "@mysten/sui/client";
import axios from "axios";

import { INDEXER_BASE_URL, SUI_TESTNET_JSON_RPC } from "@/constant";

const client = new SuiClient({ url: SUI_TESTNET_JSON_RPC });

export async function suiShipInfo({ shipId }: { shipId: string }) {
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

export async function getSailDurationAndCost({
  distance,
  rosterSpeed,
  shipsCount,
}: {
  distance: number;
  rosterSpeed: number;
  shipsCount: number;
}) {
  const { data: cost } = await axios.get(`${INDEXER_BASE_URL}/offChain/calculateTotalTimeAndEnergyCostByDistance`, {
    params: {
      distance,
      speedProperty: rosterSpeed,
      shipCount: shipsCount,
    },
  });

  return { durationLeft: cost[0], energyCost: cost[1] };
}
export async function getRosterInfo (rosterId: string) {
  const suiData = await client.getObject({ id:rosterId, options: { showContent: true } });
  // @ts-ignore
  const content = suiData.data?.content.fields;

  const suiRoster = {
    id_: rosterId,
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
  };

  return suiRoster;
}

// @param status 0: STOP; 1: SAILING; 2: BATTLING; 3: DESTROIED
export async function getRostersByStatus({ status }: { status: number }) {
  const { data: rosters } = await axios.get(`${INDEXER_BASE_URL}/Rosters?status=${status}`);

  const suiPvpRosters = await Promise.all(
    rosters.map(async ({id_}: { id_: string }) => await getRosterInfo(id_))
  );

  return suiPvpRosters;
}

export async function getPveEnemies() {
  const { data: pveEnemies } = await axios.get(`${INDEXER_BASE_URL}/Rosters?environmentOwned=${true}`);

  const suiPveEnemies = await Promise.all(
    pveEnemies.map(async (roster: { id_: any }) => {
      const suiData = await client.getObject({ id: roster.id_, options: { showContent: true } });
      // @ts-ignore
      const content = suiData.data?.content.fields;

      const suiRoster = {
        id_: roster.id_,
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
      };

      return suiRoster;
    })
  );

  return suiPveEnemies;
}

export async function getAllRosterInfos() {
  const { data: allRosterIds } = await axios.get(`${INDEXER_BASE_URL}/rosterExtends/allRosterIds`);
  const rosterInfos = await Promise.all(
    allRosterIds.map(async (rosterId: string) => await getRosterInfo(rosterId))
  );

  return rosterInfos;
}
