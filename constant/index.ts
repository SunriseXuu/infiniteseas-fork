import { getFullnodeUrl } from "@mysten/sui/client";

// export const SUI_TESTNET_JSON_RPC = "https://fullnode.testnet.sui.io/";
// export const SUI_TESTNET_JSON_RPC = "https://sui-api.rpcpool.com/";
export const SUI_TESTNET_JSON_RPC = getFullnodeUrl("testnet");
export const MOVEMENT_M2_DEVNET_JSON_RPC = "https://sui.devnet.m2.movementlabs.xyz:443";
export const INDEXER_BASE_URL = "http://ec2-34-222-163-11.us-west-2.compute.amazonaws.com:8090/api";
export const QUEST_BASE_URL = "http://34.83.252.6:3000";

export const MAIN_PACKAGE_ID = "0x33c15fdd1220d271bdc111e29669b7b6774365de6303b4072fa92f75959292d1";
export const COIN_PACKAGE_ID = "0xc066d95330f4e9ef7a4d463056c2acb1d25b29354db39f0fcf9378d3f0d26972";
export const FAUCET_PACKAGE_ID = "0xc380ec1877bdc53fec0f9bff2cc5411e1122d5b72b8d930f6b1622cdd6341291";

export const MAP = "0x455d6bceb7c78c939f4e8b41b33ed9833f64b799515789382d381c669977ef7f";
export const MAP_FRIEND_CONFIG = "0x29f15916c348cf8686c2552370fc5c95b4621ec4357210f93cb1eec98ca6ca40";
export const ENERGY_FAUCET = "0x2b28b2d35f831a42075b9c58d55d16d2efdb0a1a1383b6cafe8abdcee906ebdc";

export const EXPERIENCE_TABLE = "0x1e55fe797ab885a39ff8a5bc43836732955f05b73b7629cfbe341715880fa737";
export const SKILL_PROCESS_TABLE = "0x26ff1420471980c060e9ff37984402ae79da201970f3d7d518284e211319a20c";
export const ROSTER_TABLE = "0xc6ac3db4a0247e7bf8c797e476b7759c975e96e64333f9f8b3e2ede8adbaea5a";

export const ITEM_CREATION_MINING = "0x20adf8be1fb1d7ccc1afe3605f5615421a44ed1714d23651072be28b6d0ce37b";
export const ITEM_CREATION_WOODING = "0xe6141a4a8546246266c4111aeb6ac3a52862d62abaa14ce9582292c8dabff542";
export const ITEM_PRODUCTION_FARMING = "0x742da9267cc2b223876ca73f95c2b103668353a1810cfad6af2778b050104fa1";
export const ITEM_PRODUCTION_CRAFTING = "0xb11ccd6bf443a1a48266d70eb3ff605989490249d16b452fef29d84bdbf349e0";

export const GOOGLE_OAUTH_CLIENT_ID = "381498403868-qs7anfokufs993ei4ur0ed8iiee3u1qp.apps.googleusercontent.com";
export const ENOKI_PUBLIC_API_KEY = "enoki_public_302d5b323504ef6b5914e69d835d0e6e";
export const REDIRECT_URL = "https://game.infiniteseas.io/";

export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };
