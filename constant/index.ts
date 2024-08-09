import { getFullnodeUrl } from "@mysten/sui/client";

export const SUI_TESTNET_JSON_RPC = getFullnodeUrl("testnet");
export const INDEXER_BASE_URL = "http://ec2-34-222-163-11.us-west-2.compute.amazonaws.com:8090/api";
export const QUEST_BASE_URL = "http://34.83.252.6:3000";

export const MAIN_PACKAGE_ID = "0x6a0e76655ff75760516e31978a78f866681c27f78fbd1d362fbce55d6654c604";
export const COIN_PACKAGE_ID = "0x2bf603b6589261801f36a76c6022033e9a8ec2f2dcd2f3d31adadc3cda394e20";
export const FAUCET_PACKAGE_ID = "0x137963cf68fa9b48d33631aed8da87a5b9a08159c124c60404018a4217e09f28";
export const WHITE_LIST = "0x1b8c6c2fb343e4b2ec5468ec486e5b8d0f11e6cfe44ee1ed412126192f386314";

export const MAP = "0xdb022390849f3558ccd68b1b9aa498c89cd068ff76b620bf65d1ce2e3e7d8f6a";
export const MAP_FRIEND_CONFIG = "0x13aa36fd0dad20c1e312bc378c14ac4e6e2628433fb56b981103f48fd41d0e9e";
export const ENERGY_FAUCET = "0x4c3ebf5ab23006a6e72459c5ff0a5648a78a7584ea3c3cd1d2ba3bc913dd6a84";

export const EXPERIENCE_TABLE = "0x5e092883226719e6260ae0cec5a61455548a8c045dcc66759afd6c3edcfd2533";
export const SKILL_PROCESS_TABLE = "0x664a0e5d98d6a68ff6264f940c4fe0fa6999e6538ab25d49ffe75aa543d28d81";
export const ROSTER_TABLE = "0xc915e8674a9685a31e5b0f5f0ef0f552e73b0bc3d97efb6d0a4bac331dabc8a5";

export const ITEM_CREATION_MINING = "0x7fb287f029cb0446df99da29dfd35c3edcf7ac134e22cc0d25268e5b09d7eb1a";
export const ITEM_CREATION_WOODING = "0x52ba8e16b0151e002030395a6c20866a6e8fc3923a77e7b43f4e7b4a674770a4";
export const ITEM_PRODUCTION_FARMING = "0x4dbad81d54f97e44a80a3a4c9b2bf035950489bc5a9633f09e30fc149d5a25e4";
export const ITEM_PRODUCTION_CRAFTING = "0x848030f2a5862fa92d6909268b3a76d125239e53aac37dc0aa3bb340f61cab4d";

export const GOOGLE_OAUTH_CLIENT_ID = "381498403868-qs7anfokufs993ei4ur0ed8iiee3u1qp.apps.googleusercontent.com";
export const ENOKI_PUBLIC_API_KEY = "enoki_public_302d5b323504ef6b5914e69d835d0e6e";
export const REDIRECT_URL = "https://game.infiniteseas.io/";

export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };
