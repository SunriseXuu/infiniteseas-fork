"use server";

import axios from "axios";

import { QUEST_BASE_URL } from "@/constant";

export async function getAllNfts() {
  const { data } = await axios.get(`${QUEST_BASE_URL}/nfts`);
  return data;
}

export async function getNftUrlByPlayerId({ playerId }: { playerId: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/nft-by-playerId?playerId=${playerId}`);
  return data;
}
