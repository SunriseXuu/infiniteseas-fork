import { getFullnodeUrl } from "@mysten/sui/client";

export const SUI_TESTNET_JSON_RPC = getFullnodeUrl("testnet");
export const MVMT_DEVNET_JSON_RPC = "https://devnet.baku.movementlabs.xyz/";
export const INDEXER_BASE_URL = "http://ec2-34-213-40-58.us-west-2.compute.amazonaws.com:8091/api";
export const QUEST_BASE_URL = "http://34.83.252.6:3001";

export const MAIN_PACKAGE_ID = "0x3a299ef5990725e1827eebc5642ecce465746bc446c962323441ac9847e03ee6";
export const COIN_PACKAGE_ID = "0x372f9438f69527fcf988efbb9efbf7cff850bf4fe967556ddb2727fa91e181a0";
export const FAUCET_PACKAGE_ID = "0x78d0d6c0000c662cd621fc14f7d4e286e00de32a286005dce96f4f212b608ec4";

export const MAP = "0x14908b3fbd949e87dca9042867a0e2bf0539d1d5a4734b1c2e97e38bec2af140";
export const MAP_FRIEND_CONFIG = "0x5264f139c9bc08ed32326ebee682cd51bb744d0f8ff65d96d0d4705e81e86833";
export const ENERGY_FAUCET = "0xa1cfc9aeaa83ef268e0a9455a6763beaefa4e797d62229d623067d2981b2531f";

export const EXPERIENCE_TABLE = "0x341502ed6ecba6a0c34d21799ca9f1db0fcee5b0616186fa7020aa20c909f397";
export const SKILL_PROCESS_TABLE = "0xa6ba712a923cd020d617fea28f18a6faea078cec6c6ec9161dd647d784287f40";
export const ROSTER_TABLE = "0xc3834798725e4c0e35e8d310ef726c3e9386c1824034c9b8b38b075d837bb73b";

export const ITEM_CREATION_MINING = "0xa8ab3dc68b03bdd327080d68ee18c348d05c95cb3d64b019031b36f7454051da";
export const ITEM_CREATION_WOODING = "0xc0719c58d2f503bbad9f46b19cf1d8c5b191833d7721b8141cc35cb0aca44499";
export const ITEM_PRODUCTION_FARMING = "0x82a72d38d7c6b9dc8fe8ffbcab1840ef05334ea2457f45d40f3c72b6d6ee4391";
export const ITEM_PRODUCTION_CRAFTING = "0x5ded1cb9e454f5fa2f6f3e5f92274ceb2742abf88a4714c730125291599604b7";

export const GOOGLE_OAUTH_CLIENT_ID = "381498403868-qs7anfokufs993ei4ur0ed8iiee3u1qp.apps.googleusercontent.com";
export const ENOKI_PUBLIC_API_KEY = "enoki_public_302d5b323504ef6b5914e69d835d0e6e";
export const REDIRECT_URL = "https://game.infiniteseas.io/";

export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };

export const UPSTASH_REDIS_URL = 'rediss://default:AbhkAAIjcDExOTYzYzA3MWFhZDM0MTE5YWY5NjE4ZmRmZTcwZmZmN3AxMA@open-marten-47204.upstash.io:6379'
export const UPSTASH_REDIS_REST_URL = 'https://open-marten-47204.upstash.io'
export const UPSTASH_REDIS_REST_TOKEN = 'AbhkAAIjcDExOTYzYzA3MWFhZDM0MTE5YWY5NjE4ZmRmZTcwZmZmN3AxMA'