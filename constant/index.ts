export const CURRENT_ENVIRONMENT: "sui-test" | "mvmt-test" | "mvmt-prod" = "sui-test";

const getConfiguration = () => {
  if (CURRENT_ENVIRONMENT === "sui-test")
    return {
      // Network Configuration
      JSON_RPC: "https://devnet.baku.movementlabs.xyz/",
      INDEXER_BASE_URL:
        "http://ec2-18-236-242-218.us-west-2.compute.amazonaws.com:8091/api",
      QUEST_BASE_URL: "http://35.233.148.100:3001",

      // Contract Configuration
      MAIN_PACKAGE_ID:
        "0x893977e7e20a1dc2f2cf195744d97840909a099178b744b74cd6cdf35d7f48e0",
      COIN_PACKAGE_ID:
        "0x9c624ce77476a23cb8c000a6f543218e70ef7116b285bc56660ebc6bbc6a0c9b",
      FAUCET_PACKAGE_ID:
        "0x488bac9e56363f9a6cfe68c98aaf519dbaba7d58755d1c489ff6170077e35de9",

      MAP: "0xd2f722e63f7e441f47e73458e59fa1bc83420d06ce9bf22abd874c66d1abd773",
      MAP_FRIEND_CONFIG:
        "0x9adeb1a89f62de46dafeab1612d7ea5d10bd2aa55a176fbe15606ee1d49fa1a1",
      ENERGY_FAUCET:
        "0xde1c83aefe6f0a9902f84c248bd9ff4bbce1243540521955719d5e9bad7d104a",

      EXPERIENCE_TABLE:
        "0xfd007b9ae73625257b17c22655b52fe22e7b9679aa4321ad009b94f83af52c63",
      SKILL_PROCESS_TABLE:
        "0x600a239eac230b263c2008f19167cf340ecdf55bdef36fc9d4ac9e5af3a34679",
      ROSTER_TABLE:
        "0xb05e89e77fbe2895005ed53df1f409b46f90452b94505ea28f45ce4e63d34a45",

      ITEM_CREATION_MINING:
        "0x238c98cd479f6ee92bb94bfd99e7cc415dd5fbf71a874706f77b76ae62fec78d",
      ITEM_CREATION_WOODING:
        "0xd9c53fee4577dd8334cfa2200c756512ac4ad1571806535e020a29d4ff6b8c1d",
      ITEM_PRODUCTION_FARMING:
        "0xce575569214ae2e994bca5e126ad9385a2d8c8ed2a78999b44d4bedcfdf131c8",
      ITEM_PRODUCTION_CRAFTING:
        "0xad77b78abb5c3aed647df8d652fa3910d13dfdc1f2b90ecd5eec4ffc68602f65",

      // Redis Configuration
      UPSTASH_REDIS_URL:
        "rediss://default:AbygAAIjcDFhZWVmNjRlNzFhYzc0NjRmOTRlNWU3NWFiMDU1MjkwZHAxMA@intense-bonefish-48288.upstash.io:6379",
      UPSTASH_REDIS_REST_URL: "https://intense-bonefish-48288.upstash.io",
      UPSTASH_REDIS_REST_TOKEN:
        "AbygAAIjcDFhZWVmNjRlNzFhYzc0NjRmOTRlNWU3NWFiMDU1MjkwZHAxMA",
    };
  else (CURRENT_ENVIRONMENT === "mvmt-test")
    return {
      // Network Configuration
      JSON_RPC: "https://devnet.baku.movementlabs.xyz/",
      INDEXER_BASE_URL:
        "http://ec2-18-236-242-218.us-west-2.compute.amazonaws.com:8091/api",
      QUEST_BASE_URL: "http://35.233.148.100:3001",

      // Contract Configuration
      MAIN_PACKAGE_ID:
        "0x893977e7e20a1dc2f2cf195744d97840909a099178b744b74cd6cdf35d7f48e0",
      COIN_PACKAGE_ID:
        "0x9c624ce77476a23cb8c000a6f543218e70ef7116b285bc56660ebc6bbc6a0c9b",
      FAUCET_PACKAGE_ID:
        "0x488bac9e56363f9a6cfe68c98aaf519dbaba7d58755d1c489ff6170077e35de9",

      MAP: "0xd2f722e63f7e441f47e73458e59fa1bc83420d06ce9bf22abd874c66d1abd773",
      MAP_FRIEND_CONFIG:
        "0x9adeb1a89f62de46dafeab1612d7ea5d10bd2aa55a176fbe15606ee1d49fa1a1",
      ENERGY_FAUCET:
        "0xde1c83aefe6f0a9902f84c248bd9ff4bbce1243540521955719d5e9bad7d104a",

      EXPERIENCE_TABLE:
        "0xfd007b9ae73625257b17c22655b52fe22e7b9679aa4321ad009b94f83af52c63",
      SKILL_PROCESS_TABLE:
        "0x600a239eac230b263c2008f19167cf340ecdf55bdef36fc9d4ac9e5af3a34679",
      ROSTER_TABLE:
        "0xb05e89e77fbe2895005ed53df1f409b46f90452b94505ea28f45ce4e63d34a45",

      ITEM_CREATION_MINING:
        "0x238c98cd479f6ee92bb94bfd99e7cc415dd5fbf71a874706f77b76ae62fec78d",
      ITEM_CREATION_WOODING:
        "0xd9c53fee4577dd8334cfa2200c756512ac4ad1571806535e020a29d4ff6b8c1d",
      ITEM_PRODUCTION_FARMING:
        "0xce575569214ae2e994bca5e126ad9385a2d8c8ed2a78999b44d4bedcfdf131c8",
      ITEM_PRODUCTION_CRAFTING:
        "0xad77b78abb5c3aed647df8d652fa3910d13dfdc1f2b90ecd5eec4ffc68602f65",

      // Redis Configuration
      UPSTASH_REDIS_URL:
        "rediss://default:AbygAAIjcDFhZWVmNjRlNzFhYzc0NjRmOTRlNWU3NWFiMDU1MjkwZHAxMA@intense-bonefish-48288.upstash.io:6379",
      UPSTASH_REDIS_REST_URL: "https://intense-bonefish-48288.upstash.io",
      UPSTASH_REDIS_REST_TOKEN:
        "AbygAAIjcDFhZWVmNjRlNzFhYzc0NjRmOTRlNWU3NWFiMDU1MjkwZHAxMA",
    };
};
// Game Configuration
export const ITEM_CODE_LIST = [301, 200, 102];
export const ROSTER_STATUS = { STOP: 0, SAILING: 1, BATTLING: 2, DESTROYED: 3 };
export const COMBAT_STATUS = { BATTLING: 0, ENDED: 1, CLEANED: 2 };

export const CONFIGURATION = getConfiguration();