type AbortMap = {
  [key: string]: { [code: string]: string };
};

export const ABORT_MAP: AbortMap = {
  player: {
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  player_aggregate: {
    "50": "ENotPublisher",
  },
  player_claim_island_logic: {
    "22": "ESenderHasNoPermission",
    "23": "EPlayerAlreadyClaimedIsland",
    "24": "EForNftHoldersOnly",
    "25": "ENotForEveryone",
    "26": "EInvalidClaimIslandSetting",
    "27": "EInvalidCoordinates",
  },
  player_nft_holder_claim_island_logic: {
    "22": "ESenderHasNoPermission",
    "23": "EPlayerAlreadyClaimedIsland",
    "24": "EMismatchAvatarOwner",
    "27": "EInvalidCoordinates",
  },
  player_properties: {
    "27": "EInvalidCoordinates",
  },
  roster: {
    "101": "EIdAlreadyExists",
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
    "0": "ENotAdmin",
    "1": "ENotUpgrade",
    "2": "EWrongSchemaVersion",
  },
  roster_adjust_ships_position_logic: {
    "10": "EShipIdsAndPositionsLengthMismatch",
    "11": "EShipIdNotFound",
  },
  roster_aggregate: {
    "50": "ENotPublisher",
  },
  roster_create_environment_roster_logic: {
    "1": "EInvalidShipResourceQuantity",
    "2": "EInvalidShipBaseResourceQuantity",
  },
  roster_create_logic: {
    "10": "EInvalidRosterSequenceNumber",
  },
  roster_set_sail_logic: {
    "10": "ERosterUnfitToSail",
    "11": "ENotEnoughEnergy",
    "12": "EIllegalSailDuration",
    "101": "EInvalidUpdatedCoordinates",
    "1388889": "ENERGY_AMOUNT_PER_SECOND_PER_SHIP",
  },
  roster_transfer_ship_logic: {
    "10": "EShipNotFoundInSourceRoster",
    "11": "ERostersTooFarAway",
  },
  ship: {
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  ship_battle: {
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  ship_battle_initiate_battle_logic: {
    "10": "EInitiatorNotBattleReady",
    "11": "EResponderNotBattleReady",
    "12": "ENotCloseEnoughToBattle",
  },
  ship_battle_make_move_logic: {
    "11": "ERoundMoverNotSet",
    "12": "EAttackerShipNotSet",
    "13": "EDefenderShipNotSet",
    "14": "EWinnerNotSet",
    "15": "EWinnerSetButBattleNotEnded",
    "16": "EInvalidWinner",
  },
  ship_battle_take_loot_logic: {
    "10": "EInitiatorNotDestroyed",
    "11": "EResponderNotDestroyed",
    "12": "EInvalidWinner",
    "13": "EBattleNotEnded",
    "14": "EInvalidLoserStatus",
    "15": "EWinnerNotSet",
    "16": "EBattleEndedAtNotSet",
    "17": "EPayerHasNoClaimedIsland",
  },
  skill_process: {
    "101": "EIdAlreadyExists",
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  skill_process_complete_creation_logic: {
    "10": "EProcessNotStarted",
    "14": "EStillInProgress",
  },
  skill_process_complete_production_logic: {
    "10": "EProcessNotStarted",
    "14": "EStillInProgress",
    "24": "EItemProduceIndividuals",
  },
  skill_process_complete_ship_production_logic: {
    "10": "EProcessNotStarted",
    "14": "EStillInProgress",
    "24": "EItemIdIsNotShip",
    "25": "EBuidingExpencesNotSet",
    "26": "ERosterIsNotUnassignedShips",
    "27": "EInvalidRoasterPlayerId",
    "30": "EProcessFailed",
  },
  skill_process_create_logic: {
    "10": "EInvalidPlayerId",
    "22": "ESenderHasNoPermission",
    "23": "EInvalidSequenceNumber",
  },
  skill_process_start_creation_logic: {
    "10": "EProcessAlreadyStarted",
    "13": "ENotEnoughEnergy",
    "14": "ELowerThanRequiredLevel",
    "22": "ESenderHasNoPermission",
  },
  skill_process_start_production_logic: {
    "10": "EProcessAlreadyStarted",
    "13": "ENotEnoughEnergy",
    "14": "ELowerThanRequiredLevel",
    "22": "ESenderHasNoPermission",
    "24": "EItemProduceIndividuals",
  },
  skill_process_start_ship_production_logic: {
    "10": "EProcessAlreadyStarted",
    "13": "ENotEnoughEnergy",
    "14": "ELowerThanRequiredLevel",
    "22": "ESenderHasNoPermission",
    "24": "EItemIdIsNotShip",
    "25": "EMaterialsMismatch",
    "26": "ENotEnoughMaterials",
  },
  experience_table_util: {
    "15": "EExperienceTableNotInitialized",
  },
  permission_util: {
    "1": "ESenderIsNotPlayerOwner",
    "2": "EPlayerIsNotRosterOwner",
  },
  roster_util: {
    "1": "EEmptyRosterShipIds",
    "10": "EInvalidRosterStatus",
    "11": "ETargetCoordinatesNotSet",
    "12": "EInvalidRoasterUpdateTime",
    "13": "EOriginCoordinatesNotSet",
    "21": "EPayerHasNoClaimedIsland",
    "22": "ERosterNotAnchoredAtIsland",
    "23": "ERosterIsUnassignedShips",
    "24": "EInconsistentRosterShipId",
    "25": "ERosterIsFull",
    "26": "EIsEnvironmentRoster",
  },
  ship_battle_util: {
    "10": "EInitiatorBattleIdMismatch",
    "11": "EResponderBattleIdMismatch",
    "12": "EInitiatorIdMismatch",
    "13": "EResponderIdMismatch",
    "21": "EShipNotFoundById",
    "22": "ENoLivingShips",
    "23": "ERoundMoverNotSet",
    "24": "EInvalidSide",
  },
  skill_process_util: {
    "11": "EInvalidPlayerId",
    "12": "EIncorrectSkillType",
    "22": "EIncorrectItemId",
  },

  coordinates: {
    "102": "EDataTooLong",
  },
  daily_quests: {
    "102": "EDataTooLong",
  },
  experience_level: {
    "102": "EDataTooLong",
  },
  experience_table: {
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
  },
  experience_table_add_level_logic: {
    "10": "ELevelNotEqualToIndex",
  },
  experience_table_aggregate: {
    "50": "ENotPublisher",
  },
  experience_table_update_level_logic: {
    "10": "EInvalidLevel",
  },
  item: {
    "101": "EIdAlreadyExists",
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  item_aggregate: {
    "50": "ENotPublisher",
  },
  item_creation: {
    "101": "EIdAlreadyExists",
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  item_creation_aggregate: {
    "50": "ENotPublisher",
  },
  item_id_quantity_pair: {
    "102": "EDataTooLong",
  },
  item_id_quantity_pairs: {
    "102": "EDataTooLong",
  },
  item_production: {
    "101": "EIdAlreadyExists",
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  item_production_aggregate: {
    "50": "ENotPublisher",
  },
  newbie_initial_quests: {
    "102": "EDataTooLong",
  },
  roster_id: {
    "102": "EDataTooLong",
  },
  skill_process_id: {
    "102": "EDataTooLong",
    "106": "EInvalidEnumValue",
  },
  skill_type_item_id_pair: {
    "102": "EDataTooLong",
    "106": "EInvalidEnumValue",
  },
  skill_type_player_id_pair: {
    "102": "EDataTooLong",
    "106": "EInvalidEnumValue",
  },
  compare: {
    "0": "EQUAL",
  },
  fight_to_death: {
    "1": "EInvalidSelfHealth",
    "2": "EInvalidOpponentHealth",
  },
  item_id: {
    "10": "EInvalidSkillType",
  },
  ship_util: {
    "1": "ENormalLogsNotFound",
    "2": "ECottonsNotFound",
    "3": "ECopperOresNotFound",
    "4": "EShipIdNotFound",
  },
  sorted_vector_util: {
    "0": "EQUAL",
    "1": "EItemAlreadyExists",
    "2": "EInsufficientQuantity",
    "3": "EItemNotFound",
    "4": "EEmptyList",
    "5": "EIncorrectListLength",
  },
  energy_faucet: {
    "50": "EInvalidPublisher",
    "60": "EInsufficientTimeInterval",
    "70": "EInsufficientBalance",
    "80": "ETestBalanceMismatch",
  },
  map: {
    "101": "EIdAlreadyExists",
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "111": "EIdNotFound",
    "0": "ENotAdmin",
    "1": "ENotUpgrade",
    "2": "EWrongSchemaVersion",
  },
  map_add_island_logic: {
    "1": "ELocationAlreadyExists",
  },
  map_aggregate: {
    "50": "EInvalidAdminCap",
  },
  map_claim_island_logic: {
    "1": "ELocationTypeMismatch",
    "2": "EIslandAlreadyClaimed",
    "3": "ELocationNotFound",
  },
  map_friend_config: {
    "101": "ENotAllowedCaller",
    "102": "EInvalidPublisher",
  },
  map_gather_island_resources_logic: {
    "5": "EResourceNotRegeneratedYet",
    "10": "ELocationNotFound",
    "11": "ELocationNotAnIsland",
    "12": "EIslandNotOccupied",
    "13": "EPlayerIsNotIslandOwner",
  },
  map_location: {
    "102": "EDataTooLong",
  },
  map_util: {
    "10": "ELocationNotFound",
    "11": "ELocationNotAnIsland",
  },
  avatar: {
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  avatar_aggregate: {
    "50": "ENotPublisher",
  },
  avatar_change: {
    "101": "EIdAlreadyExists",
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "107": "EEmptyObjectID",
  },
  avatar_change_aggregate: {
    "50": "ENotPublisher",
  },
  avatar_update_logic: {
    "101": "EInvalidSender",
    "102": "EAvatarIdMismatch",
  },
  whitelist: {
    "101": "EIdAlreadyExists",
    "102": "EDataTooLong",
    "103": "EInappropriateVersion",
    "111": "EIdNotFound",
  },
  whitelist_aggregate: {
    "50": "ENotPublisher",
  },
  whitelist_claim_logic: {
    "50": "EGloballyPaused",
    "51": "ENotInWhitelist",
    "52": "EAlreadyClaimed",
    "53": "EPaused",
  },
  whitelist_entry: {
    "102": "EDataTooLong",
  },
  sorted_u8_vector_util: {
    "1": "EItemAlreadyExists",
    "3": "EItemNotFound",
  },
};
