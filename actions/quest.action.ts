"use server";

import axios from "axios";

import { QUEST_BASE_URL } from "@/constant";

// Complete the island claiming quest by a given wallet address
export async function completeClaimIslandQuest({ playerAddr }: { playerAddr: string }) {
  return await axios.post(`${QUEST_BASE_URL}/complete-claimedIsland`, { wallet: playerAddr });
}

// Get all daily quests by a given wallet address
export async function getAllQuests({ playerAddr }: { playerAddr: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-quests?wallet=${playerAddr}`);
  return data;
}

// Get all newbie quests by a given wallet address
export async function getAllNewbieQuests({ playerAddr }: { playerAddr: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-newplayer-quests?wallet=${playerAddr}`);
  return data;
}

// Get all points pairs (wallet => total points)
export async function getPointsPairs() {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-wallets-and-points`);
  return data;
}
