"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useCurrentWallet } from '@mysten/dapp-kit';

import { EventBus } from "@/game/EventBus";
import { getWorldCoordinate, getWorldDistance } from "@/game/utils/math";
import { GameEventType } from "@/game/constant";

import Game from "@/components/game/Game";
import NavItems from "@/components/shared/NavItems";
import IslandTopbar from "@/components/shared/IslandTopbar";
import ActionQueue from "@/components/shared/ActionQueue";
import IslandMenu from "@/components/menus/IslandMenu";
import ShipsMenu from "@/components/menus/ShipsMenu";
import CombatHistoryMenu from "@/components/menus/CombatHistoryMenu";
import DailyQuestMenu from "@/components/menus/DailyQuestMenu";
import ClaimIslandForm from "@/components/form/ClaimIslandForm";
import CombatForm from "@/components/form/CombatForm";
import CombatResultForm from "@/components/form/CombatResultForm";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { suiPlayerInfo, suiPlayerRosters } from "@/actions/player.action";
import { formatResource } from "@/utils/tools";
import { ROSTER_STATUS } from "@/constant";
import { IIsland, IRoster } from "@/interface";

export default function GameWindow({ islandsInfo, rosters }: { islandsInfo: IIsland[]; rosters: IRoster[] }) {
  // Selected island's info
  const [islandOwnerId, setIslandOwnerId] = useState<string>("");
  const [islandOwnerName, setIslandOwnerName] = useState<string>("");
  const [islandOwnerExp, setIslandOwnerExp] = useState<number>(0);
  const [islandOwnerLevel, setIslandOwnerLevel] = useState<number>(0);
  const [islandShipsCount, setIslandShipsCount] = useState<number>(0);
  const [islandCoordinateX, setIslandCoordinateX] = useState<number>(0);
  const [islandCoordinateY, setIslandCoordinateY] = useState<number>(0);

  // Selected island's resources
  const [oreLeft, setOreLeft] = useState<number>(0);
  const [woodLeft, setWoodLeft] = useState<number>(0);
  const [seedsLeft, setSeedsLeft] = useState<number>(0);
  const [copperLeft, setCopperLeft] = useState<number>(0);
  const [logLeft, setLogLeft] = useState<number>(0);
  const [cottonLeft, setCottonLeft] = useState<number>(0);

  // Combat data
  const [currentCombatId, setCurrentCombatId] = useState<string>("");

  // Menu flags
  const [actionQueueFlag, setActionQueueFlag] = useState<boolean>(true);
  const [islandFreeFlag, setIslandFreeFlag] = useState<boolean>(false);
  const [islandTopbarFlag, setIslandTopbarFlag] = useState<boolean>(false);
  const [islandMenuFlag, setIslandMenuFlag] = useState<boolean>(false);
  const [shipsMenuFlag, setShipsMenuFlag] = useState<boolean>(false);
  const [combatFormFlag, setCombatFormFlag] = useState<boolean>(false);
  const [combatResultFlag, setCombatResultFlag] = useState<boolean>(false);
  const [combatHistoryFlag, setCombatHistoryFlag] = useState<boolean>(false);
  const [dailyQuestFlag, setDailyQuestFlag] = useState<boolean>(false);

  const router = useRouter();

  // Contexts
  const { currentPlayerId, currentPlayerInfo, skillProcesses, playerRosters } = useGlobalContext();
  const { setSailDestinationCoordinate, setCollidedRosters } = useGameContext();

  //connection hook
  const { connectionStatus } = useCurrentWallet();

  // Use useRef to store the latest data that we need
  const islandsInfoRef = useRef<IIsland[]>([]);
  const rosterInfoRef = useRef<IRoster[]>([]);
  const currentPlayerInfoRef = useRef<any>(currentPlayerInfo);

  if (connectionStatus !== 'connected'|| !currentPlayerId) {
    router.replace("/");
    return;
  }
  const currentRosterIds = playerRosters.filter(({ shipsCount }) => shipsCount > 0).map((roster) => roster.id_);

  // Watcher to keep some latest data
  useEffect(() => {
    islandsInfoRef.current = islandsInfo;
    rosterInfoRef.current = rosters;
    currentPlayerInfoRef.current = currentPlayerInfo;
  }, [islandsInfo, currentPlayerInfo]);

    // Check if any of the rosters ship is damaged or not
    const isDamaged = useCallback(
      (rostersArr: string[]) => {
        return rosterInfoRef.current
          .filter(({ id_ }) => rostersArr.includes(id_))
          .some(({ status }) => status === ROSTER_STATUS.BATTLING || status === ROSTER_STATUS.DESTROYED);
      },
      [rosterInfoRef.current]
    );

  // Skill processes watcher
  useEffect(() => {
    setCurrentPlayerResources();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillProcesses]);

  // Menus toggler
  useEffect(() => {
    if (!islandMenuFlag && !shipsMenuFlag) setActionQueueFlag(true);
    else setActionQueueFlag(false);
  }, [islandMenuFlag, shipsMenuFlag]);

  // Register all the event here in order to capture all game event otherwise it may miss the event
  useEffect(() => {
    // Add sailing listeners
    EventBus.on(GameEventType.CallToConfirmSailing, (destination: { x: number; y: number }, distance: number, nearbyShipId: string) => {
      const { x, y } = getWorldCoordinate(destination.x, destination.y);
      setSailDestinationCoordinate({
        x: Math.round(x),
        y: Math.round(y),
        distance: Math.round(getWorldDistance(distance)),
        nearbyShipId
      });
    });

    return () => {
      EventBus.removeListener(GameEventType.CallToConfirmSailing);
    };
  }, []);

  useEffect(() => {
    // Remove listener if any
    EventBus.removeListener(GameEventType.CallToCombat);

    EventBus.on(GameEventType.CallToCombat, (initiatorRosterId: string, responderRosterId: string) => {
      if (currentRosterIds.includes(initiatorRosterId) || currentRosterIds.includes(responderRosterId)) {
        //if both the ship is mine do not invoke battle screen
        if (currentRosterIds.includes(initiatorRosterId) && currentRosterIds.includes(responderRosterId)) {
          EventBus.emit(GameEventType.ResumeShipSailing, { initiatorRosterId, responderRosterId });
          return;
        }
        //if any of the ship is damaged, do not invoke battle screen
        if (isDamaged([initiatorRosterId, responderRosterId])) {
          EventBus.emit(GameEventType.ResumeShipSailing, { initiatorRosterId, responderRosterId });
          return;
        }

        const initiatorId = currentRosterIds.includes(initiatorRosterId) ? initiatorRosterId : responderRosterId;
        const responderId = !currentRosterIds.includes(initiatorRosterId) ? initiatorRosterId : responderRosterId;

        setCombatFormFlag(true);
        setCollidedRosters({ initiatorRosterId: initiatorId, responderRosterId: responderId });
      }
    });

    return () => {
      EventBus.removeListener(GameEventType.CallToCombat);
    };
  }, [currentRosterIds, isDamaged, setCollidedRosters]);

  // Click island on the game canvas only display the topbar
  async function handleIslandClicked(x: number, y: number) {
    setIslandTopbarFlag(true);
    setIslandMenuFlag(false);

    const islands = islandsInfoRef.current.filter((info) => info.coordinates.x === x && info.coordinates.y === y);

    setIslandCoordinateX(islands[0].coordinates.x);
    setIslandCoordinateY(islands[0].coordinates.y);

    // Render based on it was occupied or not
    if (islands[0].occupiedBy) {
      const player = await suiPlayerInfo({ playerId: islands[0].occupiedBy });

      const { ore, wood, seed } = formatResource(player.inventory);
      setOreLeft(ore);
      setWoodLeft(wood);
      setSeedsLeft(seed);

      setIslandOwnerId(islands[0].occupiedBy);
      setIslandOwnerName(player.name);
      setIslandOwnerExp(player.experience);
      setIslandOwnerLevel(player.level);

      setIslandFreeFlag(false);

      let count = 0;
      const rosters = await suiPlayerRosters({ playerId: islands[0].occupiedBy });
      rosters.forEach((roster) => (count += roster.shipsCount));
      setIslandShipsCount(count);
    } else {
      const { ore, wood, seed } = formatResource(islands[0].resources);
      setOreLeft(ore);
      setWoodLeft(wood);
      setSeedsLeft(seed);

      setIslandShipsCount(0);

      setIslandOwnerId("");
      setIslandOwnerName("");
      setIslandOwnerExp(0);
      setIslandOwnerLevel(0);

      if (!currentPlayerInfoRef.current) setIslandFreeFlag(false);
      else if (!currentPlayerInfoRef.current.claimed_island) setIslandFreeFlag(true);
    }
  }

  // Click island card can display not only topbar but also other menus of the current player
  async function handleIslandCardClicked() {
    if (!currentPlayerId) return toast.error("Please login first!");
    if (!currentPlayerInfoRef.current.claimed_island) return toast.error("Please select an island and claim it first!");

    if (!islandMenuFlag) {
      EventBus.emit(
        GameEventType.SetCameraPosition,
        currentPlayerInfoRef.current.claimed_island.fields.x,
        currentPlayerInfoRef.current.claimed_island.fields.y
      );
    }

    setIslandOwnerId(currentPlayerId);
    setIslandOwnerName(currentPlayerInfoRef.current.name);
    setIslandOwnerExp(currentPlayerInfoRef.current.experience);
    setIslandOwnerLevel(currentPlayerInfoRef.current.level);

    setIslandMenuFlag((prev) => !prev);
    setIslandTopbarFlag(false);
    setShipsMenuFlag(false);

    setCurrentPlayerResources();

    let count = 0;
    const rosters = await suiPlayerRosters({ playerId: currentPlayerId });
    rosters.forEach((roster) => (count += roster.shipsCount));
    setIslandShipsCount(count);
  }

  // Click ships card
  function handleShipsClicked() {
    if (!currentPlayerId) return toast.error("Please login first!");

    setShipsMenuFlag((prev) => !prev);
    setIslandMenuFlag(false);
    setIslandTopbarFlag(false);
  }

  // Click combat history button
  function handleCombatHistoryClicked() {
    if (dailyQuestFlag) return;
    setCombatHistoryFlag(true);
  }

  // Click daily quest button
  function HandleDailyQuestClicked() {
    if (combatHistoryFlag) return;
    setDailyQuestFlag(true);
  }

  // A temporary way to rerender owner after an island is claimed
  function handleClaimSucceeded(coordinateX: number, coordinateY: number) {
    islandsInfoRef.current = islandsInfoRef.current.map((island) =>
      island.coordinates.x === coordinateX && island.coordinates.y === coordinateY
        ? { ...island, occupiedBy: currentPlayerId }
        : island
    );

    handleIslandClicked(coordinateX, coordinateY);
  }

  function setCurrentPlayerResources() {
    if (!currentPlayerInfoRef.current) return;

    currentPlayerInfoRef.current.inventory.forEach((inv: any) => {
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
      <NavItems
        getCombatHistoryClicked={handleCombatHistoryClicked}
        getDailyQuestClicked={HandleDailyQuestClicked}
        getIslandClicked={handleIslandCardClicked}
        getShipsClicked={handleShipsClicked}
      />

      {islandFreeFlag && (
        <ClaimIslandForm
          coordinateX={islandCoordinateX}
          coordinateY={islandCoordinateY}
          handleClaimSucceeded={handleClaimSucceeded}
          handleCloseModal={() => setIslandFreeFlag(false)}
        />
      )}

      {/* Single topbar for checking other island */}
      {(islandMenuFlag || islandTopbarFlag) && (
        <IslandTopbar
          islandOwnerId={islandOwnerId}
          islandOwnerName={islandOwnerName}
          islandOwnerExp={islandOwnerExp}
          islandOwnerLevel={islandOwnerLevel}
          oreLeft={oreLeft}
          woodLeft={woodLeft}
          seedsLeft={seedsLeft}
          shipsCount={islandShipsCount}
        />
      )}

      {/* Island Menu */}
      {islandMenuFlag && (
        <IslandMenu
          oreLeft={oreLeft}
          woodLeft={woodLeft}
          seedsLeft={seedsLeft}
          copperLeft={copperLeft}
          logLeft={logLeft}
          cottonLeft={cottonLeft}
        />
      )}

      {actionQueueFlag && <ActionQueue />}

      {shipsMenuFlag && <ShipsMenu closeShipsMenu={() => setShipsMenuFlag(false)} />}

      {combatFormFlag && (
        <CombatForm
          handleAfterCombat={(combatId) => {
            setCurrentCombatId(combatId);
            setCombatResultFlag(true);
          }}
          rosterInfoRef={rosterInfoRef}
          handleCloseModal={() => setCombatFormFlag(false)}
        />
      )}
      {combatResultFlag && (
        <CombatResultForm combatId={currentCombatId} handleCloseModal={() => setCombatResultFlag(false)} />
      )}
      {combatHistoryFlag && (
        <CombatHistoryMenu
          handleCloseMenu={() => setCombatHistoryFlag(false)}
          showCombatResults={(combatId) => {
            setCurrentCombatId(combatId);
            setCombatResultFlag(true);
            setCombatHistoryFlag(false);
          }}
        />
      )}

      {dailyQuestFlag && <DailyQuestMenu handleCloseMenu={() => setDailyQuestFlag(false)} />}
      <Game
        rosters={rosterInfoRef.current}
        currentRosterIds={currentRosterIds}
        islandsInfo={islandsInfoRef.current}
        getIslandClicked={handleIslandClicked}
      />
    </>
  );
}
