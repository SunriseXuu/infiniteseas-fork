"use server";

import { client } from "@/utils/sui.client";
import { COIN_PACKAGE_ID, ENERGY_FAUCET } from "@/constant";

export async function suiCoins({ owner }: { owner: string }) {
  const coins = await client.getCoins({ owner });
  return coins.data;
}

export async function suixEnergyCoins({ owner }: { owner: string }) {
  const energyCoins = await client.getCoins({ owner, coinType: `${COIN_PACKAGE_ID}::energy::ENERGY` });
  return energyCoins.data;
}

export async function suixLastTimeOfEnergyClaiming({ owner }: { owner: string }): Promise<{
  amount: string;
  grantedAt: string;
}> {
  const faucet = await client.getObject({ id: ENERGY_FAUCET, options: { showContent: true } });

  // @ts-ignore
  const fieldId = faucet.data?.content.fields.grant_records.fields.id.id;

  const { data: faucetRecords } = await client.getDynamicFields({ parentId: fieldId });

  const grantRecord = faucetRecords.filter((record) => record.name.value === owner)[0];
  if (!grantRecord) return { amount: "", grantedAt: "" };

  const grantRecordData = await client.getObject({ id: grantRecord.objectId, options: { showContent: true } });

  // @ts-ignore
  return grantRecordData.data?.content.fields.value.fields as { amount: string; grantedAt: string };
}
