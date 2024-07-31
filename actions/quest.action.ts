"use server";

import axios from "axios";

import { QUEST_BASE_URL } from "@/constant";

export async function addWalletToQuest({
  playerAddr,
  playerId,
  playerName,
}: {
  playerAddr: string;
  playerId: string;
  playerName: string;
}) {
  return await axios.post(`${QUEST_BASE_URL}/add-wallet`, { wallet: playerAddr, playerId, playerName });
}

export async function checkQuest({ playerAddr, questName }: { playerAddr: string; questName: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-quests?wallet=${playerAddr}&quest=${questName}`);
  return data;
}

export async function getAllQuests({ playerAddr }: { playerAddr: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-quests?wallet=${playerAddr}`);
  return data;
}

export async function getPointsPairs() {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-wallets-and-points`);
  return data;
}
