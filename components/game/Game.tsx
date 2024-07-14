"use client";

import { useEffect, useRef } from "react";
import { IRefPhaserGame, PhaserGame } from "@/game/PhaserGame";
import { MainGame } from "@/game/scenes/MainGame";
import { EventBus } from "@/game/EventBus";
import { generateislandPoints, getLocalCoordinate } from "@/game/utils/math";
import { GameEventType } from "@/game/constant";

export default function Game({
  isPlayerConnected,
  islandsInfo,
  islandClickedFlag,
  currentPlayerIsland,
  getIslandClicked,
}: {
  isPlayerConnected: boolean;
  islandsInfo: {
    occupiedBy: string;
    coordinates: { x: number; y: number };
  }[];
  islandClickedFlag: boolean;
  currentPlayerIsland: { x: number; y: number };
  getIslandClicked: (x: number, y: number) => void;
}) {
  //  References to the PhaserGame component (game and scene are exposed)
  const phaserRef = useRef<IRefPhaserGame | null>(null);

  const onSceneActive = (scene: Phaser.Scene) => {
    if (scene.scene.key === "MainGame") {
     
      //Render the ship first if any
      const shipPosition = getLocalCoordinate(2147483847 - 50000, 2147483847 - 50000);
      (scene as MainGame).createShip(shipPosition.x, shipPosition.y, 520, 200);
console.log(islandsInfo);

      islandsInfo.map(({ coordinates }) => {
        const { x, y } = getLocalCoordinate(coordinates.x, coordinates.y);
        (scene as MainGame).createIsland(x, y, 3000, 3000, () =>
          getIslandClicked(coordinates.x, coordinates.y)
        );
      });

    }
  };

  //Load game when player is logged in
  useEffect(() => {
    EventBus.emit(GameEventType.LoadMainGame);
  }, [isPlayerConnected]);

  return <PhaserGame ref={phaserRef} onSceneActive={onSceneActive} />;
}
