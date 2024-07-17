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

// @param status 0: STOP; 1: SAILING; 2: BATTLING; 3: DESTROIED
export async function getRostersByStatus({ status }: { status: number }) {
  const { data: rosters } = await axios.get(`${INDEXER_BASE_URL}/Rosters?status=${status}`);
  return rosters;
}

export async function getPveEnemies() {
  const { data: pveEnemies } = await axios.get(`${INDEXER_BASE_URL}/Rosters?environmentOwned=${true}`);
  return pveEnemies;
}
