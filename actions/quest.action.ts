"use server";

import axios from "axios";

import { INDEXER_BASE_URL } from "@/constant";

// Craft 4 ships to complete this quest, and +5 points
export async function checkCraftForDailyQuest({ playerAddr }: { playerAddr: string }) {
  const { data: craftRecords } = await axios.get(
    `${INDEXER_BASE_URL}/contractEvents/getShipProductionCompletedEvents`,
    {
      params: {
        startAt: "",
        endedAt: "",
        senderAddress: playerAddr,
      },
    }
  );

  if (craftRecords.length < 4) return;

  // TODO: Call Sunil's API to add 5 points to this player
}

// Claim the energy faucet to complete this quest, and +3 points
export async function checkFaucetForDailyQuest({ playerAddr }: { playerAddr: string }) {
  const { data: faucetRecords } = await axios.get(`${INDEXER_BASE_URL}/contractEvents/getFaucetRequestedEvents`, {
    params: {
      startAt: "",
      endedAt: "",
      senderAddress: playerAddr,
    },
  });

  if (!faucetRecords.some((record: any) => record.suiSender === playerAddr)) return;

  // TODO: Call Sunil's API to add 3 points to this player
}

// Win over 3 PVE enemies to complete this quest, and +15 points
export async function checkCombatToPVEForDailyQuest({ playerAddr }: { playerAddr: string }) {
  const { data: combats } = await axios.get(`${INDEXER_BASE_URL}/contractEvents/getPlayerVsEnvironmentEvents`, {
    params: {
      startAt: "",
      endedAt: "",
      senderAddress: playerAddr,
    },
  });

  if (combats.filter((combat: any) => combat.winner === 1) < 3) return;

  // TODO: Call Sunil's API to add 15 points to this player
}

// Win over 1 PVP enemy to complete this quest, and +20 points
export async function checkCombatToPVPForDailyQuest({ playerAddr }: { playerAddr: string }) {
  const { data: combats } = await axios.get(`${INDEXER_BASE_URL}/contractEvents/getPlayerVsPlayerEvents`, {
    params: {
      startAt: "",
      endedAt: "",
      senderAddress: playerAddr,
    },
  });

  if (
    !combats.some(
      ({ initiatorSenderAddress, responderSenderAddress, winner }: any) =>
        (initiatorSenderAddress === playerAddr && winner === 1) ||
        (responderSenderAddress === playerAddr && winner === 0)
    )
  )
    return;

  // TODO: Call Sunil's API to add 20 points to this player
}
