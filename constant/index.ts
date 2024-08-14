import { getFullnodeUrl } from "@mysten/sui/client";

export const SUI_TESTNET_JSON_RPC = getFullnodeUrl("testnet");
export const INDEXER_BASE_URL = "http://ec2-34-222-163-11.us-west-2.compute.amazonaws.com:8090/api";
export const QUEST_BASE_URL = "http://34.83.252.6:3000";

export const MAIN_PACKAGE_ID = "0x7f9a02d73bb539a2c1560fcd778f7dae3453a70d2ba05be9b05ffc46dfd5cf73";
export const COIN_PACKAGE_ID = "0xe705afc628f31a03968d3aca37fa9860d17a9219348f78a9800ec207bde6cf11";
export const FAUCET_PACKAGE_ID = "0x8bcd56d3a279fe5d33f3fd3ded4d3dd8a7a1c610abd3b30640d69d09c6c22b6a";

export const MAP = "0xd3b1c4e4689975c8c21fce048393bb1f05507c155373c4ca5fba1d672bb24566";
export const MAP_FRIEND_CONFIG = "0x9b5fbb3f262d7cc606456e6712e20be36cf606cda130e0415d8470ddcc8960bd";
export const ENERGY_FAUCET = "0x9ff1e495fdde9f2bcc34f163ad0a30225c5d17b08fbbccf8d832dbaddb93dc27";

export const EXPERIENCE_TABLE = "0x9659e17e9a5dd582967c1a88c6b820903ce350caecb125a3d4eada5409dc82f2";
export const SKILL_PROCESS_TABLE = "0xe001a5a592255100e89a7ecf50f4cee55653f919d1987b7d8fd6ed86397bca51";
export const ROSTER_TABLE = "0x21d6d72bdcb48e4e590a5b3929ab962701f9c48d388dda1d78f1dc8b766bb606";

export const ITEM_CREATION_MINING = "0x9f2ade83d1aa279715cc28a50d8443367632d9d6767a0032c62d413301798a3c";
export const ITEM_CREATION_WOODING = "0x6a20469fb2c625e4ba2de29178885ce333b3661a3941eceb514744e1f5ff5aed";
export const ITEM_PRODUCTION_FARMING = "0xb9418d33418a935e89869945f7e77165db1f160b3d719698d3defe5f0c2a61e2";
export const ITEM_PRODUCTION_CRAFTING = "0xb43b79e250d92590a912c04087d9ac1014a3559306694771cd3f0df636584015";

export const GOOGLE_OAUTH_CLIENT_ID = "381498403868-qs7anfokufs993ei4ur0ed8iiee3u1qp.apps.googleusercontent.com";
export const ENOKI_PUBLIC_API_KEY = "enoki_public_302d5b323504ef6b5914e69d835d0e6e";
export const REDIRECT_URL = "https://game.infiniteseas.io/";

export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };

export const UPSTASH_REDIS_URL = 'redis-cli --tls -u redis://default:AbhkAAIjcDExOTYzYzA3MWFhZDM0MTE5YWY5NjE4ZmRmZTcwZmZmN3AxMA@open-marten-47204.upstash.io:6379'
export const UPSTASH_REDIS_REST_URL = 'https://open-marten-47204.upstash.io'
export const UPSTASH_REDIS_REST_TOKEN = 'AbhkAAIjcDExOTYzYzA3MWFhZDM0MTE5YWY5NjE4ZmRmZTcwZmZmN3AxMA'