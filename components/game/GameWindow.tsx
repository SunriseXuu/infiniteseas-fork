"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import toast from "react-hot-toast";

import { EventBus } from "@/game/EventBus";
import { getWorldCoordinate } from "@/game/utils/math";
import { GameEventType } from "@/game/constant";

import Game from "@/components/game/Game";
import NavItems from "@/components/shared/NavItems";
import IslandTopbar from "@/components/shared/IslandTopbar";
import ActionButtons from "@/components/shared/ActionButtons";
import ActionQueue from "@/components/shared/ActionQueue";
import IslandProductMenu from "@/components/menus/IslandProductMenu";
import ShipsMenu from "@/components/menus/ShipsMenu";
import InventoryMenu from "@/components/menus/InventoryMenu";
import CraftMenu from "@/components/menus/CraftMenu";
import ClaimIslandForm from "@/components/form/ClaimIslandForm";
import ConnectWalletForm from "@/components/form/ConnectWalletForm";
import CombatForm from "@/components/form/CombatForm";
import CombatResultForm from "@/components/form/CombatResultForm";
import CombatHistoryMenu from "@/components/menus/CombatHistoryMenu";

import { suiPlayerInfo } from "@/actions/player.action";
import { getRostersByStatus, getPveEnemies } from "@/actions/ship.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { formatResource } from "@/utils/resources";
import DailyQuestMenu from "../menus/DailyQuest";

export default function GameWindow({
  islandsInfo,
}: {
  islandsInfo: {
    occupiedBy: string;
    coordinates: { x: number; y: number };
    resources: any[];
  }[];
}) {
  // Selected island's info
  const [islandOwnerName, setIslandOwnerName] = useState<string>("");
  const [islandOwnerExp, setIslandOwnerExp] = useState<number>(0);
  const [islandOwnerLevel, setIslandOwnerLevel] = useState<number>(0);
  const [islandCoordinateX, setIslandCoordinateX] = useState<number>(0);
  const [islandCoordinateY, setIslandCoordinateY] = useState<number>(0);

  // Selected island's resources
  const [oreLeft, setOreLeft] = useState<number>(0);
  const [woodLeft, setWoodLeft] = useState<number>(0);
  const [seedsLeft, setSeedsLeft] = useState<number>(0);
  const [copperLeft, setCopperLeft] = useState<number>(0);
  const [logLeft, setLogLeft] = useState<number>(0);
  const [cottonLeft, setCottonLeft] = useState<number>(0);

  // Menu flags
  const [actionQueueFlag, setActionQueueFlag] = useState<boolean>(true);
  const [rankListFlag, setRankListFlag] = useState<boolean>(true);
  const [islandFreeFlag, setIslandFreeFlag] = useState<boolean>(false);
  const [islandTopbarFlag, setIslandTopbarFlag] = useState<boolean>(false);
  const [islandMenuFlag, setIslandMenuFlag] = useState<boolean>(false);
  const [islandProductMenuFlag, setIslandProductMenuFlag] = useState<boolean>(false);
  const [inventoryMenuFlag, setInventoryMenuFlag] = useState<boolean>(false);
  const [craftMenuFlag, setCraftMenuFlag] = useState<boolean>(false);
  const [shipsMenuFlag, setShipsMenuFlag] = useState<boolean>(false);
  const [combatFormFlag, setCombatFormFlag] = useState<boolean>(false);
  const [combatResultFlag, setCombatResultFlag] = useState<boolean>(false);
  const [combatHistoryFlag, setCombatHistoryFlag] = useState<boolean>(false);
  const [dailyQuestFlag, setDailyQuestFlag] = useState<boolean>(false);

  // Other things that needs to be synchronized
  const [productType, setProductType] = useState<string>("ore");

  // Contexts
  const { currentPlayerId, currentPlayerInfo, skillProcesses } = useGlobalContext();
  const { setSailDestinationCoordinate, setCollidedRosters } = useGameContext();

  // Get rosters of all different type of status
  useEffect(() => {
    async function initAllRosters() {
      const staticRosters = await getRostersByStatus({ status: 0 });
      const sailingRosters = await getRostersByStatus({ status: 1 });
      const pveRosters = await getPveEnemies();
    }

    initAllRosters();
  }, []);

  // Rerender menus related to the current player's info
  useEffect(() => {
    setCurrentPlayerResources();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillProcesses]);

  // Action queue and leader board toggle
  useEffect(() => {
    if (!islandMenuFlag && !shipsMenuFlag) {
      setActionQueueFlag(true);
      setRankListFlag(true);
    } else {
      setActionQueueFlag(false);
      setRankListFlag(false);
    }
  }, [islandMenuFlag, shipsMenuFlag]);

  // Register all the event here in order to capture all game event otherwise it may miss the event
  useEffect(() => {
    EventBus.on(GameEventType.CallToConfirmSailing, (destination: { x: number; y: number }, distance: any) => {
      const { x, y } = getWorldCoordinate(destination.x, destination.y);
      setSailDestinationCoordinate({ x: Math.round(x), y: Math.round(y), distance: Math.round(distance) });
    });

    EventBus.on(GameEventType.CallToCombat, (initiatorRosterId: string, responderRosterId: string) => {
      setCombatFormFlag(true);
      setCollidedRosters({ initiatorRosterId, responderRosterId });
    });

    return () => {
      EventBus.removeListener(GameEventType.CallToConfirmSailing);
    };
  });

  // Click island on the game canvas only display the topbar
  async function handleIslandClicked(x: number, y: number) {
    setIslandTopbarFlag(true);
    setIslandMenuFlag(false);

    const islands = islandsInfo.filter((info) => info.coordinates.x === x && info.coordinates.y === y);

    setIslandCoordinateX(islands[0].coordinates.x);
    setIslandCoordinateY(islands[0].coordinates.y);

    // Get island resources
    if (islands[0].resources.length > 0) {
      const { ore, wood, seed } = formatResource(islands[0].resources);
      setOreLeft(ore);
      setWoodLeft(wood);
      setSeedsLeft(seed);
    } else if (islands[0].occupiedBy) {
      const player = await suiPlayerInfo({ playerId: islands[0].occupiedBy });

      const { ore, wood, seed } = formatResource(player.inventory);
      setOreLeft(ore);
      setWoodLeft(wood);
      setSeedsLeft(seed);

      setIslandOwnerName(player.name);
      setIslandOwnerExp(player.experience);
      setIslandOwnerLevel(player.level);

      setIslandFreeFlag(false);
    }

    if (!islands[0].occupiedBy) {
      setIslandOwnerName("");
      setIslandOwnerExp(0);
      setIslandOwnerLevel(0);

      if (!currentPlayerInfo) setIslandFreeFlag(false);
      else if (!currentPlayerInfo.claimed_island) setIslandFreeFlag(true);
    }
  }

  // Click island card can display not only topbar but also other menus of the current player
  function handleIslandCardClicked() {
    if (!currentPlayerId) return toast.error("Please login first!");
    if (!currentPlayerInfo.claimed_island) return toast.error("Please select an island and claim it first!");

    setIslandMenuFlag((prev) => !prev);
    setIslandTopbarFlag(false);
    setShipsMenuFlag(false);

    setIslandOwnerName(currentPlayerInfo.name);
    setIslandOwnerExp(currentPlayerInfo.experience);
    setIslandOwnerLevel(currentPlayerInfo.level);

    setCurrentPlayerResources();
  }

  // Click ships card
  function handleShipsClicked() {
    if (!currentPlayerId) return toast.error("Please login first!");

    setShipsMenuFlag((prev) => !prev);
    setIslandMenuFlag(false);
    setIslandTopbarFlag(false);
  }

  // Click action buttons
  function handleActionClick(flag: string) {
    // Product buttons
    if (["ore", "wood", "seed"].includes(flag)) {
      setProductType(flag);

      if (flag === productType) setIslandProductMenuFlag((prev) => !prev);
      else setIslandProductMenuFlag(true);

      setInventoryMenuFlag(false);
      setCraftMenuFlag(false);
    }

    // Inventory button
    else if (flag === "inventory") {
      setInventoryMenuFlag((prev) => !prev);
      setIslandProductMenuFlag(false);
      setCraftMenuFlag(false);
    }

    // Craft button
    else if (flag === "craft") {
      setCraftMenuFlag((prev) => !prev);
      setIslandProductMenuFlag(false);
      setInventoryMenuFlag(false);
    }
  }

  function setCurrentPlayerResources() {
    if (!currentPlayerInfo) return;

    currentPlayerInfo.inventory.forEach((inv: any) => {
      if (inv.fields.item_id === 2000000003) setOreLeft(inv.fields.quantity);
      else if (inv.fields.item_id === 2000000001) setWoodLeft(inv.fields.quantity);
      else if (inv.fields.item_id === 2) setSeedsLeft(inv.fields.quantity);
      else if (inv.fields.item_id === 301) setCopperLeft(inv.fields.quantity);
      else if (inv.fields.item_id === 200) setLogLeft(inv.fields.quantity);
      else if (inv.fields.item_id === 102) setCottonLeft(inv.fields.quantity);
    });
  }

  return (
    <>
      {!currentPlayerId ? (
        <div className="fixed top-6 left-6 flex flex-col gap-3 z-40">
          <ConnectWalletForm />
        </div>
      ) : (
        <>
          <NavItems
            getIslandClicked={handleIslandCardClicked}
            getShipsClicked={handleShipsClicked}
            getCombatHistoryClicked={() => setCombatHistoryFlag(true)}
            getDailyQuestClicked={() => setDailyQuestFlag(true)}
          />

          {islandFreeFlag && (
            <ClaimIslandForm
              coordinateX={islandCoordinateX}
              coordinateY={islandCoordinateY}
              handleCloseModal={() => setIslandFreeFlag(false)}
            />
          )}

          {/* Single topbar for checking other island */}
          {(islandMenuFlag || islandTopbarFlag) && (
            <IslandTopbar
              islandOwnerName={islandOwnerName}
              islandOwnerExp={islandOwnerExp}
              islandOwnerLevel={islandOwnerLevel}
              oreLeft={oreLeft}
              woodLeft={woodLeft}
              seedsLeft={seedsLeft}
            />
          )}

          {/* Island Menu */}
          {islandMenuFlag && (
            <>
              {islandProductMenuFlag && (
                <IslandProductMenu
                  productType={productType}
                  oreLeft={oreLeft}
                  woodLeft={woodLeft}
                  seedsLeft={seedsLeft}
                />
              )}

              {inventoryMenuFlag && <InventoryMenu copperLeft={copperLeft} logLeft={logLeft} cottonLeft={cottonLeft} />}

              {craftMenuFlag && <CraftMenu copperLeft={copperLeft} logLeft={logLeft} cottonLeft={cottonLeft} />}

              <ActionButtons handleActionClick={handleActionClick} />
            </>
          )}

          {actionQueueFlag && <ActionQueue />}

          {shipsMenuFlag && (
            <ShipsMenu
              closeShipsMenu={() => setShipsMenuFlag(false)}
              ownedIsland={islandsInfo.filter(({ occupiedBy }) => occupiedBy === currentPlayerId)}
            />
          )}

          {combatFormFlag && <CombatForm handleCloseModal={() => setCombatFormFlag(false)} />}
          {combatResultFlag && (
            <CombatResultForm
              combatId={""}
              initiatorPlayerId={""}
              responderPlayerId={""}
              pointsReward={100}
              combatResultFlag={false}
              handleCloseModal={() => setCombatResultFlag(false)}
            />
          )}
          {combatHistoryFlag && (
            <CombatHistoryMenu handleCloseMenu={() => setCombatHistoryFlag(false)} getCombatTx={() => console.log()} />
          )}

          {dailyQuestFlag && <DailyQuestMenu handleCloseMenu={() => setDailyQuestFlag(false)} />}
        </>
      )}

      <Game
        isPlayerConnected={Boolean(currentPlayerId)}
        islandsInfo={islandsInfo}
        islandClickedFlag={islandMenuFlag}
        currentPlayerIsland={
          currentPlayerInfo && currentPlayerInfo.claimed_island
            ? currentPlayerInfo.claimed_island.fields
            : { x: 0, y: 0 }
        }
        getIslandClicked={handleIslandClicked}
      />
    </>
  );
}
