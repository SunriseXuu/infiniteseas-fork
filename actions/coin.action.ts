"use server";

import { SuiClient } from "@mysten/sui/client";
import axios from "axios";

import { COIN_PACKAGE_ID, INDEXER_BASE_URL, SUI_TESTNET_JSON_RPC } from "@/constant";

const client = new SuiClient({ url: SUI_TESTNET_JSON_RPC });

export async function suixEnergyCoins({ owner }: { owner: string }) {
  const energyCoins = await client.getCoins({ owner, coinType: `${COIN_PACKAGE_ID}::energy::ENERGY` });
  return energyCoins.data;
}

export async function calculateSailDurationAndCost({
  originX,
  originY,
  destinationX,
  destinationY,
  rosterSpeed,
  shipsCount,
}: {
  originX: number;
  originY: number;
  destinationX: number;
  destinationY: number;
  rosterSpeed: number;
  shipsCount: number;
}) {
  const { data: cost } = await axios.get(
    `${INDEXER_BASE_URL}/offChain/calculateTotalTimeAndEnergyCost?originX=${originX}&originY=${originY}&destinationX=${destinationX}&destinationY=${destinationY}&speedProperty=${rosterSpeed}&shipCount=${shipsCount}`
  );

  return {
    durationLeft: cost[0],
    energyCost: cost[1],
  };
}
