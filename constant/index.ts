import config from "@/config";

// Configuration
export const JSON_RPC = config.JSON_RPC;
export const INDEXER_BASE_URL = config.INDEXER_BASE_URL;
export const QUEST_BASE_URL = config.QUEST_BASE_URL;
export const MAIN_PACKAGE_ID = config.MAIN_PACKAGE_ID;
export const COIN_PACKAGE_ID = config.COIN_PACKAGE_ID;
export const FAUCET_PACKAGE_ID = config.FAUCET_PACKAGE_ID;
export const MAP = config.MAP;
export const MAP_FRIEND_CONFIG = config.MAP_FRIEND_CONFIG;
export const ENERGY_FAUCET = config.ENERGY_FAUCET;
export const EXPERIENCE_TABLE = config.EXPERIENCE_TABLE;
export const SKILL_PROCESS_TABLE = config.SKILL_PROCESS_TABLE;
export const ROSTER_TABLE = config.ROSTER_TABLE;
export const ITEM_CREATION_MINING = config.ITEM_CREATION_MINING;
export const ITEM_CREATION_WOODING = config.ITEM_CREATION_WOODING;
export const ITEM_PRODUCTION_FARMING = config.ITEM_PRODUCTION_FARMING;
export const ITEM_PRODUCTION_CRAFTING = config.ITEM_PRODUCTION_CRAFTING;
export const UPSTASH_REDIS_URL = config.UPSTASH_REDIS_URL;
export const UPSTASH_REDIS_REST_URL = config.UPSTASH_REDIS_REST_URL;
export const UPSTASH_REDIS_REST_TOKEN = config.UPSTASH_REDIS_REST_TOKEN;

// zkLogin Configuration
export const GOOGLE_OAUTH_CLIENT_ID = "381498403868-qs7anfokufs993ei4ur0ed8iiee3u1qp.apps.googleusercontent.com";
export const ENOKI_PUBLIC_API_KEY = "enoki_public_302d5b323504ef6b5914e69d835d0e6e";
export const REDIRECT_URL = "https://game.infiniteseas.io/";

// Game Configuration
export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };
