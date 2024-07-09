"use server";

import { SuiClient } from "@mysten/sui/client";

import { SUI_TESTNET_JSON_RPC } from "@/constant";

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
