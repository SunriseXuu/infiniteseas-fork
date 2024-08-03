"use client";

import { useEffect, useState } from "react";

import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";

import InventoryMenu from "@/components/menus/InventoryMenu";
import CraftMenu from "@/components/menus/CraftMenu";
import IslandProductMenu from "@/components/menus/IslandProductMenu";
import ActionButtons from "@/components/shared/ActionButtons";

import { useGlobalContext } from "@/context/GlobalContext";
import { formatInventory, formatResource } from "@/utils/tools";

export default function IslandMenu() {
  const [oreLeft, setOreLeft] = useState<number>(0);
  const [woodLeft, setWoodLeft] = useState<number>(0);
  const [seedsLeft, setSeedsLeft] = useState<number>(0);
  const [copperLeft, setCopperLeft] = useState<number>(0);
  const [logLeft, setLogLeft] = useState<number>(0);
  const [cottonLeft, setCottonLeft] = useState<number>(0);

  const [islandProductMenuFlag, setIslandProductMenuFlag] = useState<boolean>(false);
  const [inventoryMenuFlag, setInventoryMenuFlag] = useState<boolean>(false);
  const [craftMenuFlag, setCraftMenuFlag] = useState<boolean>(false);

  const [productType, setProductType] = useState<string>("ore");

  const { currentPlayerInfo } = useGlobalContext();

  // Register events
  useEffect(() => {
    EventBus.emit(GameEventType.ToggleInteraction, false);

    return () => {
      EventBus.emit(GameEventType.ToggleInteraction, true);
    };
  }, []);

  // Current player info watcher
  useEffect(() => {
    if (!currentPlayerInfo) return;

    const { ore, wood, seed } = formatResource(currentPlayerInfo.inventory);
    setOreLeft(ore);
    setWoodLeft(wood);
    setSeedsLeft(seed);

    const { copper, tree, cotton } = formatInventory(currentPlayerInfo.inventory);
    setCopperLeft(copper);
    setLogLeft(tree);
    setCottonLeft(cotton);
  }, [currentPlayerInfo]);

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

  return (
    <>
      {islandProductMenuFlag && (
        <IslandProductMenu productType={productType} oreLeft={oreLeft} woodLeft={woodLeft} seedsLeft={seedsLeft} />
      )}

      {inventoryMenuFlag && <InventoryMenu copperLeft={copperLeft} logLeft={logLeft} cottonLeft={cottonLeft} />}

      {craftMenuFlag && <CraftMenu copperLeft={copperLeft} logLeft={logLeft} cottonLeft={cottonLeft} />}

      <ActionButtons handleActionClick={handleActionClick} />
    </>
  );
}
