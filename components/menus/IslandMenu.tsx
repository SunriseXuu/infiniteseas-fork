"use client";

import { useEffect, useState } from "react";

import InventoryMenu from "@/components/menus/InventoryMenu";
import CraftMenu from "@/components/menus/CraftMenu";
import IslandProductMenu from "@/components/menus/IslandProductMenu";
import ActionButtons from "@/components/shared/ActionButtons";
import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";

export default function IslandMenu({
  oreLeft,
  woodLeft,
  seedsLeft,
  copperLeft,
  logLeft,
  cottonLeft,
}: {
  oreLeft: number;
  woodLeft: number;
  seedsLeft: number;
  copperLeft: number;
  logLeft: number;
  cottonLeft: number;
}) {
  // Other things that needs to be synchronized
  const [productType, setProductType] = useState<string>("ore");

  const [islandProductMenuFlag, setIslandProductMenuFlag] = useState<boolean>(false);
  const [inventoryMenuFlag, setInventoryMenuFlag] = useState<boolean>(false);
  const [craftMenuFlag, setCraftMenuFlag] = useState<boolean>(false);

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

  useEffect(() => {
    EventBus.emit(GameEventType.ToggleInteraction, false)
    return () => { EventBus.emit(GameEventType.ToggleInteraction, true)}
  }, [])
  
  return (
    <>
      {islandProductMenuFlag && (
        <IslandProductMenu
          productType={productType}
          oreLeft={oreLeft}
          woodLeft={woodLeft}
          seedsLeft={seedsLeft}
        />
      )}

      {inventoryMenuFlag && (
        <InventoryMenu
          copperLeft={copperLeft}
          logLeft={logLeft}
          cottonLeft={cottonLeft}
        />
      )}

      {craftMenuFlag && (
        <CraftMenu
          copperLeft={copperLeft}
          logLeft={logLeft}
          cottonLeft={cottonLeft}
        />
      )}

      <ActionButtons handleActionClick={handleActionClick} />
    </>
  );
}
