// Network configuration
import { getFullnodeUrl } from "@mysten/sui/client";
export const SUI_TESTNET_JSON_RPC = getFullnodeUrl("testnet");
export const INDEXER_BASE_URL = "http://ec2-34-222-163-11.us-west-2.compute.amazonaws.com:8090/api";
export const QUEST_BASE_URL = "http://34.83.252.6:3000";

// Contract configuration
export const MAIN_PACKAGE_ID = "0xce65a6768605452553c4d4047128cf7838439143741fcb71388ec033d2aa5628";
export const COIN_PACKAGE_ID = "0x9ebeefb7db1c5a6ab586249e0e1f5a1b707902318dcce8609c6cb3a6c389b40b";
export const FAUCET_PACKAGE_ID = "0xa8d77845bb23ef5eb0ab320106b1849d1f13844906d4405a7dfb3038da9efa1b";

export const MAP = "0x18d8c122d2fea3d52a13ba0f72508faa5e1173dc98455349af9ec338194d2966";
export const MAP_FRIEND_CONFIG = "0x9faed897b2773b305b783f0524bb2f210076af3d8d2061ccf6d137c1f7d74124";
export const ENERGY_FAUCET = "0x0fcb3075af0fb4ae97c3320f350a40ec374c31dc355af4ea606a35a226fe95db";

export const EXPERIENCE_TABLE = "0x1f515564a2bf889c101afe4fb8416f992b56ef633ed9e2403bbf9a8f5d9a45b8";
export const SKILL_PROCESS_TABLE = "0x3e17670ecea817448c653630c405787306ca1ae574244165c45a9bf56eb5c8f6";
export const ROSTER_TABLE = "0x3734d696fa033f05242bf7ffa24292fc5c5b2f3a02bb20d45904e50f831575de";

export const ITEM_CREATION_MINING = "0x34c32be1f2115fcf97187925be8a8d01cedb9a5b166bf989d199e4b8059a580f";
export const ITEM_CREATION_WOODING = "0xa5f8d52179ebfe6bd4a2b3055f47a825ad077adb124eeef25d96fbce2749d4dc";
export const ITEM_PRODUCTION_FARMING = "0xeb1b75ccd48261929dac4d4824f9204e5c6644278a191172a29be6a4efa13b51";
export const ITEM_PRODUCTION_CRAFTING = "0x98fcada9b3aa9fc57b650e9f6baf141a12b2fe2cf657b0a85b015ada9161333d";

export const GOOGLE_OAUTH_CLIENT_ID = "381498403868-qs7anfokufs993ei4ur0ed8iiee3u1qp.apps.googleusercontent.com";
export const ENOKI_PUBLIC_API_KEY = "enoki_public_302d5b323504ef6b5914e69d835d0e6e";
export const REDIRECT_URL = "https://game.infiniteseas.io/";

// Redis configuration
export const UPSTASH_REDIS_URL =
  "rediss://default:AbhkAAIjcDExOTYzYzA3MWFhZDM0MTE5YWY5NjE4ZmRmZTcwZmZmN3AxMA@open-marten-47204.upstash.io:6379";
export const UPSTASH_REDIS_REST_URL = "https://open-marten-47204.upstash.io";
export const UPSTASH_REDIS_REST_TOKEN = "AbhkAAIjcDExOTYzYzA3MWFhZDM0MTE5YWY5NjE4ZmRmZTcwZmZmN3AxMA";

// Game configuration
export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };
