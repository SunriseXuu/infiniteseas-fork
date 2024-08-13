import { getFullnodeUrl } from "@mysten/sui/client";

export const SUI_TESTNET_JSON_RPC = getFullnodeUrl("testnet");
export const INDEXER_BASE_URL = "http://ec2-34-222-163-11.us-west-2.compute.amazonaws.com:8090/api";
export const QUEST_BASE_URL = "http://34.83.252.6:3000";

export const MAIN_PACKAGE_ID = "0xca58711cb91827fe99abeb0d31dc73ada51cdbf91fc908cb179de7a44a666b26";
export const COIN_PACKAGE_ID = "0x8db6ef45ee4d071d9f4e74be4abf0a12aad8b2022dae7ca94880730c4ea50def";
export const FAUCET_PACKAGE_ID = "0xb3e447c68c3f262069699174768ab0cccbd5cf5dcfe28a56fb8ad55898eebd42";

export const MAP = "0xb1119473d554e4372fa1925a79b6689543ce41650631b7fd59bd27cd05540c5f";
export const MAP_FRIEND_CONFIG = "0x33db44220259e06c94404508e6946b0bc99fb121b8afe60b35d204be6b704070";
export const ENERGY_FAUCET = "0x79ea3c0043c75953e47a99f031641d66c94c067f41398534ae209af75c533d41";

export const EXPERIENCE_TABLE = "0xf37d9950805f59ce1855bca38249efff854235e7930b1e45534a018ea8bd4b27";
export const SKILL_PROCESS_TABLE = "0xc790bf5bae1d9237d49a63f4fefbff2d09a62a4f20e75980ca1a4b94a9181b9a";
export const ROSTER_TABLE = "0x311172787cc7d8aae0af4bd5463533b13bf55e9c0474c6ba9cac5fd40d3f4a8f";

export const ITEM_CREATION_MINING = "0x87c136825e172bf0bc798e1d035b82d5cd0e4bda7c6d3d2b25933d486a3aa3b2";
export const ITEM_CREATION_WOODING = "0xfc5a52a67562379791fb5050606f79fc0fdbad392f0d31ef09385a073e354ed5";
export const ITEM_PRODUCTION_FARMING = "0x45b4f6bef265c4631645ba91026405e5dbd99cc8e3d733f7784bda0475cc78fb";
export const ITEM_PRODUCTION_CRAFTING = "0x2493768f645fdd7c6abd4e87103306d28ceb91107b53ec00ee49c5bed3fb5b03";

export const GOOGLE_OAUTH_CLIENT_ID = "381498403868-qs7anfokufs993ei4ur0ed8iiee3u1qp.apps.googleusercontent.com";
export const ENOKI_PUBLIC_API_KEY = "enoki_public_302d5b323504ef6b5914e69d835d0e6e";
export const REDIRECT_URL = "https://game.infiniteseas.io/";

export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };

export const UPSTASH_REDIS_URL = 'rediss://default:AeicAAIjcDE5NTM4ZWEwNDA1MzA0NDgzOTc4YzJkODM4NDNlYzZjYXAxMA@related-alien-59548.upstash.io:6379'
export const UPSTASH_REDIS_REST_URL = 'https://related-alien-59548.upstash.io'
export const UPSTASH_REDIS_REST_TOKEN = 'AeicAAIjcDE5NTM4ZWEwNDA1MzA0NDgzOTc4YzJkODM4NDNlYzZjYXAxMA'