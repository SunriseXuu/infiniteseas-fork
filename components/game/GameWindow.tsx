"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";

import NavItems from "@/components/shared/NavItems";
import IslandTopbar from "@/components/shared/IslandTopbar";
import ActionButtons from "@/components/shared/ActionButtons";
import RankList from "@/components/shared/RankList";
import ActionQueue from "@/components/shared/ActionQueue";
import IslandProductMenu from "@/components/menus/IslandProductMenu";
import ShipsMenu from "@/components/menus/ShipsMenu";
import BagMenu from "@/components/menus/BagMenu";
import CraftMenu from "@/components/menus/CraftMenu";
import ClaimIslandForm from "@/components/form/ClaimIslandForm";
import ConnectWalletForm from "@/components/form/ConnectWalletForm";
import CombatForm from "@/components/form/CombatForm";

import { suiPlayerInfo } from "@/actions/player.action";
import { useGlobalContext } from "@/context/GlobalContext";
import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";
import { useGameContext } from "@/context/GameContext";
import { formatResource } from "@/utils/resources";
import { getWorldCoordinate } from "@/game/utils/math";

const DynamicGameComponentWithNoSSR = dynamic(() => import("@/components/game/Game"), { ssr: false });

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
  const [bagMenuFlag, setBagMenuFlag] = useState<boolean>(false);
  const [craftMenuFlag, setCraftMenuFlag] = useState<boolean>(false);
  const [shipsMenuFlag, setShipsMenuFlag] = useState<boolean>(false);
  const [CombatMenuFlag, setCombatMenuFlag] = useState<boolean>(false);

  // Other things that needs to be synchronized
  const [productType, setProductType] = useState<string>("ore");

  // Contexts
  const { currentPlayerId, currentPlayerInfo, skillProcesses } = useGlobalContext();
  const { setSailDestinationCoordinate } = useGameContext();

  // Rerender menus related to the current player's info
  useEffect(() => {
    setCurrentPlayerResources();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillProcesses]);

  // Menus toggle
  useEffect(() => {
    if (!islandMenuFlag && !shipsMenuFlag) {
      setActionQueueFlag(true);
      setRankListFlag(true);
    } else {
      setActionQueueFlag(false);
      setRankListFlag(false);
    }
  }, [islandMenuFlag, shipsMenuFlag]);

  // Register and capture all game events here
  // Otherwise it may miss the event
  useEffect(() => {
    EventBus.on(GameEventType.CallToConfirmSailing, (data: any) => {
      setSailDestinationCoordinate({ x: Math.round(data.x), y: Math.round(data.y) });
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

      setBagMenuFlag(false);
      setCraftMenuFlag(false);
    }

    // Inventory button
    else if (flag === "bag") {
      setBagMenuFlag((prev) => !prev);
      setIslandProductMenuFlag(false);
      setCraftMenuFlag(false);
    }

    // Craft button
    else if (flag === "craft") {
      setCraftMenuFlag((prev) => !prev);
      setIslandProductMenuFlag(false);
      setBagMenuFlag(false);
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

  // Register all the event here inorder to capture all game event otherwise it may miss the event
  useEffect(() => {
    EventBus.on(GameEventType.CallToConfirmSailing, (data: any) => {
      const {x,y} = getWorldCoordinate(data.x, data.y)
      setSailDestinationCoordinate({
        x: Math.round(x),
        y: Math.round(y),
      });
    });

    EventBus.on(GameEventType.CallToCombat, (data: any) => {
      //Todo: need to set the oponent and user roaster
      console.log(data);
      setCombatMenuFlag(true)
      
      // setSailDestinationCoordinate({
      //   x: Math.round(data.x),
      //   y: Math.round(data.y),
      // });
    });

    return () => {
      EventBus.removeListener(GameEventType.CallToConfirmSailing);
    };
  });

  return (
    <>
      {!currentPlayerId ? (
        <div className="fixed top-6 left-6 flex flex-col gap-3 z-40">
          <ConnectWalletForm />
        </div>
      ) : (
        <>
          <NavItems getIslandClicked={handleIslandCardClicked} getShipsClicked={handleShipsClicked} />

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

              {bagMenuFlag && <BagMenu copperLeft={copperLeft} logLeft={logLeft} cottonLeft={cottonLeft} />}

              {craftMenuFlag && <CraftMenu copperLeft={copperLeft} logLeft={logLeft} cottonLeft={cottonLeft} />}

              <ActionButtons handleActionClick={handleActionClick} />
            </>
          )}

          {actionQueueFlag && <ActionQueue />}

          {/* {rankListFlag && <RankList />} */}

          {shipsMenuFlag && (
            <ShipsMenu
              closeShipsMenu={() => setShipsMenuFlag(false)}
              ownedIsland={islandsInfo.filter(({ occupiedBy }) => occupiedBy === currentPlayerId)}
            />
          )}

          {CombatMenuFlag && (
            <CombatForm
              // My hardcoding roster 3
              initiatorRosterId={"0xa9f0641158cade3f0f5f38e8845bd467b35f86603d56be9afb95b678eedc93f7"}
              // Currently this is PVE
              responderRosterId={"0x2697083d4b3221a536610fc3054bd05ef2d614b5461b026d4ab2e8cd5e272409"}
              handleCloseModal={() => setCombatMenuFlag(false)}
            />
          )}
        </>
      )}

      <DynamicGameComponentWithNoSSR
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
