// Sui prod configuration

import { getFullnodeUrl } from "@mysten/sui/client";
export const JSON_RPC = getFullnodeUrl("testnet");
export const INDEXER_BASE_URL = "http://ec2-34-222-163-11.us-west-2.compute.amazonaws.com:8093/api";
export const QUEST_BASE_URL = "http://35.197.119.194:3002";

export const MAIN_PACKAGE_ID = "0x974d3257d26446265d89e942d002fce8eeeb0c817bf0feba4c13704af06180ae";
export const COIN_PACKAGE_ID = "0x5bf8697d992fc08e7909d502208f8f7effc1d4c337f797b20d2954388c867e8c";
export const FAUCET_PACKAGE_ID = "0xda80d2c8c648a579fc5f9f4272acfc529a30018305bc5057bd0a2057e778bc1d";

export const MAP = "0x2beb9d2dc5f94f528f4a2fc3258d96ea8f6b1d96afdd06ff22d5b035cefd78b2";
export const MAP_FRIEND_CONFIG = "0x6dd42d348aeae964404e02a57c0a1ed62d4a7ea89a1addbd35148276b704b81b";
export const ENERGY_FAUCET = "0x58add69cec59d2b4123aab5f326a92d3e6b61a21ed3469a4121282b1d6132f1b";

export const EXPERIENCE_TABLE = "0x7f04d201581df0e703cabfe327ff7483238138d706d9145116290937475cf943";
export const SKILL_PROCESS_TABLE = "0x40e24fc0e7e75568b327861dac41ee164e77f0e4864c3c9e7e4227d62e9a9267";
export const ROSTER_TABLE = "0x7d6f0b1dee969a1ee1e8ff664bef561b3eb2d56651204a9774352f0feb7b6f5d";

export const ITEM_CREATION_MINING = "0xc531dcca8f877d8efb7039bc1f6367618119aab16c6169dc6574ae7336d4b69a";
export const ITEM_CREATION_WOODING = "0xd3617868b41f5a42553d422ccbf855e221d4c1ed38db1a46c34f298c23cecf04";
export const ITEM_PRODUCTION_FARMING = "0x507f751eabb9c0a61dc5ee6aa5d9404052cae7ae2e114fdd60304c0d4a789720";
export const ITEM_PRODUCTION_CRAFTING = "0x6428d199e6fc1474bba60d59e2dbe70422d46f1221544cfa6748fae04a21a793";

export const UPSTASH_REDIS_URL =
  "rediss://default:AeyFAAIjcDFmZDZiMDk1ZDFjN2Q0MjI5OTA4Njc5ZmNlMGFhN2I1NHAxMA@square-hermit-60549.upstash.io:6379";
export const UPSTASH_REDIS_REST_URL = "https://square-hermit-60549.upstash.io";
export const UPSTASH_REDIS_REST_TOKEN = "AeyFAAIjcDFmZDZiMDk1ZDFjN2Q0MjI5OTA4Njc5ZmNlMGFhN2I1NHAxMA";
