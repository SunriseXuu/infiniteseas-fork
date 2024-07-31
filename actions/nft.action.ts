"use server";

import axios from "axios";

import { QUEST_BASE_URL } from "@/constant";

export async function getAllNfts() {
  const { data } = await axios.get(`${QUEST_BASE_URL}/nfts`);
  return data;
}

// TODO
export async function getNftUrlByAddr({ playerAddr }: { playerAddr: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/nft-by-address?address=${playerAddr}`);
  return data;
}
