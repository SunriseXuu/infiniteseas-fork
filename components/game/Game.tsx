"use client";

import { useEffect, useRef, useState } from "react";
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

  const shipPosition = getLocalCoordinate(2147483647 - 5000, 2147483647 - 5000);
  //  References to the PhaserGame component (game and scene are exposed)
  const phaserRef = useRef<IRefPhaserGame | null>(null);

  const onSceneActive = (scene: Phaser.Scene) => {
    if (scene.scene.key === "MainGame") {
     
      //Render the ship first if any
      const ship1= (scene as MainGame).createShip('0x1',shipPosition.x, shipPosition.y, 520, 200);
      
      islandsInfo.map(({ coordinates }) => {
        const { x, y } = getLocalCoordinate(coordinates.x, coordinates.y);
        (scene as MainGame).createIsland(x, y, 2000, 2000, () =>
          getIslandClicked(coordinates.x, coordinates.y)
        );
      });

    }
  };

  //Load game when player is logged in
  useEffect(() => {
    EventBus.emit(GameEventType.LoadMainGame);

    // setTimeout(() => EventBus.emit(GameEventType.SailShip, '0x1', {x: shipPosition.x, y: shipPosition.y}, {x: shipPosition.x + 1000, y: shipPosition.y + 1000}, 10000, 5000), 5000)
    setTimeout(() => EventBus.emit(GameEventType.SailShip, '0x2', {x: shipPosition.x - 500, y: shipPosition.y - 500}, {x: shipPosition.x - 4000, y: shipPosition.y + 1000}, 10000, 5000), 5000)
  }, [isPlayerConnected]);

  return <PhaserGame ref={phaserRef} onSceneActive={onSceneActive} />;
}
