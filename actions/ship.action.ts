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
    id: shipId,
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
  const { data: cost } = await axios.get(
    `${INDEXER_BASE_URL}/offChain/calculateTotalTimeAndEnergyCostByDistance?distance=${distance}&speedProperty=${rosterSpeed}&shipCount=${shipsCount}`
  );

  return {
    durationLeft: cost[0],
    energyCost: cost[1],
  };
}

export async function getPveEnemies() {
  const { data: pveEnemies } = await axios.get(`${INDEXER_BASE_URL}/Rosters?environmentOwned=true`);
  console.log(pveEnemies);
}
