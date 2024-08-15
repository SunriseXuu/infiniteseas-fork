"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentWallet } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import { MainGame } from "@/game/scenes/MainGame";
import { EventBus } from "@/game/EventBus";
import { getLocalCoordinate, getWorldCoordinate, getWorldDistance } from "@/game/utils/math";
import { GameEventType } from "@/game/constant";

import Game from "@/components/game/Game";
import NavItems from "@/components/shared/NavItems";
import IslandTopbar from "@/components/shared/IslandTopbar";
import ActionQueue from "@/components/shared/ActionQueue";
import IslandMenu from "@/components/menus/IslandMenu";
import ShipsMenu from "@/components/menus/ShipsMenu";
import CombatHistoryMenu from "@/components/menus/CombatHistoryMenu";
import DailyQuestsMenu from "@/components/menus/DailyQuestsMenu";
import NewbieQuestsMenu from "@/components/menus/NewbieQuestsMenu";
import ClaimIslandForm from "@/components/form/ClaimIslandForm";
import CombatForm from "@/components/form/CombatForm";
import CombatResultForm from "@/components/form/CombatResultForm";

import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";

import { suiPlayerInfo, getPlayerRosters } from "@/actions/player.action";
import { suixAllIslandsInfo } from "@/actions/map.action";
import { getAllKeysAndValues } from "@/actions/redis.action";

import { calculateTimeLeftInSec, formatResource } from "@/utils/tools";
import { IIsland, IRoster } from "@/interface";
import { ROSTER_STATUS } from "@/constant";
import { PLAY_BUTTON_CLICK_SOUND } from "../shared/audio";

export default function GameWindow() {
  const router = useRouter();

  // Contexts
  const { currentPlayerId, currentPlayerInfo, playerRosters, refetchPlayer, refetchEnergy } = useGlobalContext();
  const { setSailDestinationCoordinate, setCollidedRosters, gameRef } = useGameContext();
  const currentRosterIds = playerRosters.filter(({ shipsCount }) => shipsCount > 0).map((roster) => roster.id_);

  // Connection hook
  const { connectionStatus } = useCurrentWallet();

  // Use useRef to keep islandsInfo, rostersInfo, and currentPlayerInfo in sync
  const [islandsInfo, setIslandInfo] = useState<IIsland[]>([]);
  const [rostersInfo, setRosterInfo] = useState<IRoster[]>([]);
  const currentPlayerInfoRef = useRef<any>(currentPlayerInfo);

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
  const [dailyQuestsMenuFlag, setDailyQuestsMenuFlag] = useState<boolean>(false);
  const [newbieQuestsMenuFlag, setNewbieQuestsMenuFlag] = useState<boolean>(false);


  // Function to take care of initial connect to the SSE API
  // Also, it reconnects to the SSE API as soon as it shuts down
  // This keeps the connection alive - forever with micro second delays
  function connectToStream() {
    // Connect to /api/stream as the SSE API source
    const eventSource = new EventSource("/api/stream");
    eventSource.onmessage = async (event) => {
      // Parse the data received from the stream into JSON
      // Add it the list of messages seen on the page
      console.log("new data", event.data);

      const rosterUpdatedData = JSON.parse(event.data);
      const rosterIndex = rostersInfo.findIndex((item) => item.id_ === rosterUpdatedData.id);
      if (rosterIndex !== -1) {
        const updatedRoster = rostersInfo.slice();
        updatedRoster[rosterIndex] = rosterUpdatedData
        setRosterInfo(updatedRoster)
      }
      else setRosterInfo([...rostersInfo, rosterUpdatedData]);

      //additionally fetch player again if he is  connected from more than one device then need to sync offgame data too
      await refetchPlayer();
      await refetchEnergy();
    };

    // In case of any error, close the event source
    // So that it attempts to connect again
    eventSource.onerror = () => {
      eventSource.close();
      setTimeout(connectToStream, 1);
    };

    // As soon as SSE API source is closed, attempt to reconnect
    eventSource.addEventListener("close", () => setTimeout(connectToStream, 1));
    return eventSource;
  }

  // Check if any of the rosters ship is damaged or not
  const isDamaged = useCallback((rostersArr: string[]) => {
    return rostersInfo
      .filter(({ id_ }) => rostersArr.includes(id_))
      .some(({ status }) => {
        if (status === ROSTER_STATUS.BATTLING) toast.error("Ship is already in battle.");
        else if (status === ROSTER_STATUS.DESTROYED) toast.error("Ship is destroyed by enemy.");
        return status === ROSTER_STATUS.BATTLING || status === ROSTER_STATUS.DESTROYED;
      });
  }, [rostersInfo])

  // Click island on the game canvas, and only display the topbar
  const handleIslandClicked = useCallback(async(x: number, y: number) => {
    setIslandTopbarFlag(true);
    setIslandMenuFlag(false);
    PLAY_BUTTON_CLICK_SOUND();

    const islands = islandsInfo.filter((info) => info.coordinates.x === x && info.coordinates.y === y);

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
      const rosters = await getPlayerRosters({ playerId: islands[0].occupiedBy });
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
      else if (!currentPlayerInfoRef.current.claimedIsland) setIslandFreeFlag(true);
    }
  }, [islandsInfo])

  // Click island card can display not only topbar but also other menus of the current player
  async function handleIslandCardClicked() {
    if (!currentPlayerId) return toast.error("Please login first!");
    if (!currentPlayerInfoRef.current.claimedIsland) return toast.error("Please select an island and claim it first!");

    if (!islandMenuFlag) {
      EventBus.emit(
        GameEventType.SetCameraPosition,
        currentPlayerInfoRef.current.claimedIsland.fields.x,
        currentPlayerInfoRef.current.claimedIsland.fields.y
      );
    }

    setIslandOwnerId(currentPlayerId);
    setIslandOwnerName(currentPlayerInfoRef.current.name);
    setIslandOwnerExp(currentPlayerInfoRef.current.experience);
    setIslandOwnerLevel(currentPlayerInfoRef.current.level);

    setIslandMenuFlag((prev) => !prev);
    setIslandTopbarFlag(false);
    setShipsMenuFlag(false);

    const { ore, wood, seed } = formatResource(currentPlayerInfoRef.current.inventory);
    setOreLeft(ore);
    setWoodLeft(wood);
    setSeedsLeft(seed);

    let count = 0;
    const rosters = await getPlayerRosters({ playerId: currentPlayerId });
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

  // A temporary way to rerender owner after an island is claimed
  const handleClaimSucceeded = useCallback(
    (coordinateX: number, coordinateY: number) => {
      setIslandInfo(islandsInfo.map((island) =>
        island.coordinates.x === coordinateX && island.coordinates.y === coordinateY
          ? { ...island, occupiedBy: currentPlayerId }
          : island
      ));

      (gameRef?.scene as MainGame).turnOffIslandGlow(coordinateX, coordinateY);
      handleIslandClicked(coordinateX, coordinateY);
    },
    [islandsInfo, gameRef?.scene, handleIslandClicked, currentPlayerId]
  );

  // Game utility functions
  const getRosterPosition = useCallback(
    (rosterId: string) => {
      const rosterPosition = (gameRef?.scene as MainGame).getSpriteWorldPosition("ship", rosterId);
      if (rosterPosition) return rosterPosition;
      return rostersInfo.find(({ id_ }) => id_ === rosterId)!.updatedCoordinates;
    },
    [gameRef?.scene, rostersInfo]
  );

  // Game utility functions
  const updateSailing = useCallback(() => {
    if (!gameRef?.scene) return;
    rostersInfo.forEach((roster) => {
      if (!roster.targetCoordinates) return null;
      const timeLeftToSail = calculateTimeLeftInSec(roster.setSailAt, roster.durationLeft);
      if (!timeLeftToSail) {
        const gameRoster = (gameRef?.scene as MainGame).getShip(roster!.id_);
        if (!gameRoster) return;
        const shipDestinationPosition = getLocalCoordinate(
          roster.targetCoordinates.fields.x,
          roster.targetCoordinates.fields.y
        );
        gameRoster.setPosition(shipDestinationPosition.x, shipDestinationPosition.y);
      } else {
        const gameRoster = (gameRef?.scene as MainGame).getShip(roster!.id_);
        if (gameRoster)
          gameRoster.curve.updateSailingObject(gameRoster, Number(roster!.durationLeft), timeLeftToSail, true);
      }
    });
  }, [gameRef?.scene, rostersInfo]);

  // Initial setup
  useEffect(() => {
    // Initiate the first call to connect to SSE API
    const eventSource = connectToStream();

    // Init islands info and rosters info
    (async () => {
      setIslandInfo(await suixAllIslandsInfo());
      setRosterInfo((await getAllKeysAndValues()) as IRoster[]);
    })();

    // As the component unmounts, close listener to SSE API
    return () => {
      eventSource.close();
    };
  }, []);

  // Watcher to update currentPlayerInfo reference when it changes
  useEffect(() => {
    if (!currentPlayerInfo) return;
    currentPlayerInfoRef.current = currentPlayerInfo;

    const { ore, wood, seed } = formatResource(currentPlayerInfoRef.current.inventory);
    setOreLeft(ore);
    setWoodLeft(wood);
    setSeedsLeft(seed);
  }, [currentPlayerInfo]);

  // Polling of data to avoid any loss in sync, sometime blockchin gives old data dont know why
  // But this create issue
  // useEffect(() => {
  //   setInterval(async() => {
  //     const rosters: IRoster[] = await getAllRosterInfos();
  //     rostersInfoRef.current = rosters;
  //   }, 30000)
  //   setInterval(async() => {
  //     const islandsInfo: IIsland[] = await suixAllIslandsInfo();
  //     islandsInfoRef.current = islandsInfo
  //   }, 60000)
  // }, [])

  // Menus toggler
  useEffect(() => {
    if (!islandMenuFlag && !shipsMenuFlag) setActionQueueFlag(true);
    else setActionQueueFlag(false);
  }, [islandMenuFlag, shipsMenuFlag]);

  useEffect(() => {
    EventBus.removeListener(GameEventType.CallToConfirmSailing);
    EventBus.on(GameEventType.CallToConfirmSailing, (destination: { x: number; y: number }, distance: number) => {
      const { x, y } = getWorldCoordinate(destination.x, destination.y);
      setSailDestinationCoordinate({
        x: Math.round(x),
        y: Math.round(y),
        distance: Math.round(getWorldDistance(distance)),
      });
    });

    return () => {
      EventBus.removeListener(GameEventType.CallToConfirmSailing);
    };
  }, [setSailDestinationCoordinate]);

  useEffect(() => {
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

  // Click map texture to close island / island topbar / ships menus
  // useEffect(() => {
  //   EventBus.removeListener(GameEventType.ClickMapTexture);
  //   EventBus.on(GameEventType.ClickMapTexture, () => {
  //     setIslandMenuFlag(false);
  //     setIslandTopbarFlag(false);
  //     setShipsMenuFlag(false);
  //   });

  //   return () => {
  //     EventBus.removeListener(GameEventType.ClickMapTexture);
  //   };
  // }, []);

  useEffect(() => {
    EventBus.removeListener(GameEventType.InvokeBattleIfPossible);
    EventBus.on(GameEventType.InvokeBattleIfPossible, (enemyRosterId: string) => {
      if (currentRosterIds.includes(enemyRosterId)) return toast.error("Clicked your own roster!");
      const enemyRosterPosition = (gameRef?.scene as MainGame).getSpriteWorldPosition("ship", enemyRosterId);


      currentRosterIds.forEach((ownedRosterId: string) => {
        const ownedRosterPosition = (gameRef?.scene as MainGame).getSpriteWorldPosition("ship", ownedRosterId);
        if(ownedRosterPosition && enemyRosterPosition){
        const distance = Math.sqrt(
          Math.pow(Phaser.Math.Difference(enemyRosterPosition.x, ownedRosterPosition.x), 2) +
            Math.pow(Phaser.Math.Difference(enemyRosterPosition.y, ownedRosterPosition.y), 2)
        );
        if (distance < 1000) {
          const ship1 = (gameRef?.scene as MainGame).getShip(ownedRosterId);
          const ship2 = (gameRef?.scene as MainGame).getShip(enemyRosterId);
          (gameRef?.scene as MainGame).makeBattleRequest(ship1, ship2, true);
        }
      }
      });
    });

    return () => {
      EventBus.removeListener(GameEventType.InvokeBattleIfPossible);
    };
  }, [currentRosterIds, gameRef?.scene, getRosterPosition]);

  useEffect(() => {
    playerRosters.forEach((playerRoster) => {
      const playerRosterIndex = rostersInfo.findIndex((item) => item.id_ === playerRoster.id_);
      if (playerRosterIndex !== -1) {
        const updatedRoster = rostersInfo.slice();
        updatedRoster[playerRosterIndex] = playerRoster
        setRosterInfo(updatedRoster)
      }
      else setRosterInfo([...rostersInfo, playerRoster]);

    });
    //Don;t include rosterInfo as dependency else it will cause circular dependency issue
  }, [playerRosters])
  
  // Check if the player is connected and has a player objectId
  if (connectionStatus !== "connected" || !currentPlayerId) {
    router.replace("/");
    return null;
  }

  return (
    <>
      <NavItems
        getCombatHistoryClicked={() => {
          if (dailyQuestsMenuFlag || newbieQuestsMenuFlag) return;
          setCombatHistoryFlag(true);
        }}
        getDailyQuestsClicked={() => {
          if (combatHistoryFlag || newbieQuestsMenuFlag) return;
          setDailyQuestsMenuFlag(true);
        }}
        getNewbieQuestsClicked={() => {
          if (combatHistoryFlag || dailyQuestsMenuFlag) return;
          setNewbieQuestsMenuFlag(true);
        }}
        getIslandCardClicked={handleIslandCardClicked}
        getShipsCardClicked={handleShipsClicked}
      />

      {islandFreeFlag && (
        <ClaimIslandForm
          coordinateX={islandCoordinateX}
          coordinateY={islandCoordinateY}
          handleClaimSucceeded={handleClaimSucceeded}
          handleCloseModal={() => setIslandFreeFlag(false)}
        />
      )}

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
          handleCloseTopbar={() => {
            setIslandMenuFlag(false);
            setIslandTopbarFlag(false);
          }}
        />
      )}

      {islandMenuFlag && <IslandMenu />}

      {actionQueueFlag && <ActionQueue />}

      {shipsMenuFlag && (
        <ShipsMenu getRosterPosition={getRosterPosition} closeShipsMenu={() => setShipsMenuFlag(false)} />
      )}

      {combatFormFlag && (
        <CombatForm
          getRosterPosition={getRosterPosition}
          handleAfterCombat={(combatId) => {
            setCurrentCombatId(combatId);
            setCombatResultFlag(true);
          }}
          handleCloseModal={() => {
            updateSailing();
            setCombatFormFlag(false);
          }}
        />
      )}
      {combatResultFlag && (
        <CombatResultForm combatId={currentCombatId} handleCloseModal={() => setCombatResultFlag(false)} />
      )}
      {combatHistoryFlag && (
        <CombatHistoryMenu
          showCombatResults={(combatId) => {
            setCurrentCombatId(combatId);
            setCombatResultFlag(true);
          }}
          handleCloseMenu={() => setCombatHistoryFlag(false)}
        />
      )}

      {dailyQuestsMenuFlag && <DailyQuestsMenu handleCloseMenu={() => setDailyQuestsMenuFlag(false)} />}
      {newbieQuestsMenuFlag && <NewbieQuestsMenu handleCloseMenu={() => setNewbieQuestsMenuFlag(false)} />}

      <Game
        rosters={rostersInfo}
        islandsInfo={islandsInfo}
        getIslandClicked={handleIslandClicked}
        updateSailing={updateSailing}
      />
    </>
  );
}
