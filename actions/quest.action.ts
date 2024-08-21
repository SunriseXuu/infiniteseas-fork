"use server";

import axios from "axios";

import { QUEST_BASE_URL } from "@/constant";

// Get all daily quests by a given wallet address
export async function getAllQuestsByOwner({ playerAddr }: { playerAddr: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-quests?wallet=${playerAddr}`);
  return data;
}
// Get all daily quests by an NFT objectId
export async function getAllQuestsByNft({ playerAddr, nftId }: { playerAddr: string; nftId: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-quests-nft?wallet=${playerAddr}&nft_id=${nftId}`);
  return data;
}

// Get all newbie quests by a given wallet address
export async function getAllNewbieQuestsByOwner({ playerAddr }: { playerAddr: string }) {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-all-newplayer-quests?wallet=${playerAddr}`);
  return data;
}
// Get all newbie quests by an NFT objectId
export async function getAllNewbieQuestsByNft({ playerAddr, nftId }: { playerAddr: string; nftId: string }) {
  const { data } = await axios.get(
    `${QUEST_BASE_URL}/get-all-newplayer-quests-nft?wallet=${playerAddr}&nft_id=${nftId}`
  );
  return data;
}

// Get all leaderboard data
// wallet address / NFT objectID => total points & player name if it has one
export async function getLeaderboard() {
  const { data } = await axios.get(`${QUEST_BASE_URL}/get-leaderboard`);
  return data;
}
