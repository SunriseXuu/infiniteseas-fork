"use server";

import axios from "axios";

import { QUEST_BASE_URL } from "@/constant";

export async function addWalletToQuest({ playerAddr, playerName }: { playerAddr: string; playerName: string }) {
  console.log("addWalletToQuest", playerAddr, playerName);
  return await axios.post(`${QUEST_BASE_URL}/add-wallet`, { wallet: playerAddr, playerName });
}

export async function completeClaimIslandQuest({ playerAddr }: { playerAddr: string }) {
  return await axios.post(`${QUEST_BASE_URL}/complete-claimedIsland`, { wallet: playerAddr });
}

export async function checkQuest({ playerAddr, questName }: { playerAddr: string; questName: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-quests?wallet=${playerAddr}&quest=${questName}`);
  return data;
}

export async function getAllQuests({ playerAddr }: { playerAddr: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-quests?wallet=${playerAddr}`);
  return data;
}

export async function getAllNewbieQuests({ playerAddr }: { playerAddr: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-newplayer-quests?wallet=${playerAddr}`);
  return data;
}

export async function getPointsPairs() {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-wallets-and-points`);
  return data;
}
