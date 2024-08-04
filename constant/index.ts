import { getFullnodeUrl } from "@mysten/sui/client";

export const SUI_TESTNET_JSON_RPC = getFullnodeUrl("testnet");
export const MOVEMENT_M2_DEVNET_JSON_RPC = "https://sui.devnet.m2.movementlabs.xyz:443";
export const INDEXER_BASE_URL = "http://ec2-34-222-163-11.us-west-2.compute.amazonaws.com:8090/api";
export const QUEST_BASE_URL = "http://34.83.252.6:3000";

export const MAIN_PACKAGE_ID = "0xbd960066fada89de49068a51e9d898f2d5fae4a5e71c8af4d25ae32d512b1d47";
export const COIN_PACKAGE_ID = "0x791f2dbe9dc8ddf9cd4b004e7d3e56697a78880251ee85d357020aeb3dc85fc5";
export const FAUCET_PACKAGE_ID = "0xbb53793a91e8f68a15a3934bfcb7c988521f62ba54bb08a2bfb687b003e25dc8";

export const MAP = "0x66c25891f06e9a33fea970812999e208e0f2d48385cab09dc827e10220678b81";
export const MAP_FRIEND_CONFIG = "0x63dedc753bd27bfe11a9797e5d7762d8f1c13fa410461659dd1ea9c308f41b42";
export const ENERGY_FAUCET = "0x6534306fcb9086fcc91cce68831385eb828f689e4b613c7e98ec6e0ec6521da1";

export const EXPERIENCE_TABLE = "0xce6c71d58ff6c18ee44ef0bbf7b4a410f98d99c12ac76056c2d9096122e9395a";
export const SKILL_PROCESS_TABLE = "0x0c907514f181685f87f3e1b3c101efb9a610d2b7266f15fe0c5c11d65487f09f";
export const ROSTER_TABLE = "0x90b94743585187def59ec0d92d4246373229fe1fbe916525cdcd0d334c599005";

export const ITEM_CREATION_MINING = "0xde2b3f6b747b28ec6d0831f83b7c2b655fe058823cb6755aff1c05eeb4a26ec8";
export const ITEM_CREATION_WOODING = "0x390183d014348ad2f44d5b3334cb1c8518fca9e5a7b3259c12c140c2d6acdb6f";
export const ITEM_PRODUCTION_FARMING = "0xf617cdf3b4d61313be3a79183126e685ea289fcebf6889369b3a475d8c9f0233";
export const ITEM_PRODUCTION_CRAFTING = "0xec220341b26571111dae1ce558bf71689f553ed1f2d71a3e35f00298ded6a9c6";

export const GOOGLE_OAUTH_CLIENT_ID = "381498403868-qs7anfokufs993ei4ur0ed8iiee3u1qp.apps.googleusercontent.com";
export const ENOKI_PUBLIC_API_KEY = "enoki_public_302d5b323504ef6b5914e69d835d0e6e";
export const REDIRECT_URL = "https://game.infiniteseas.io/";

export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };
