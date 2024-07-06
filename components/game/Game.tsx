import { useCallback, useEffect, useRef, useState } from "react";
import { IRefPhaserGame, PhaserGame } from "@/game/PhaserGame";
import { MainGame } from "@/game/scenes/MainGame";
import { EventBus } from "@/game/EventBus";
import { generateislandPoints } from "@/game/utils/math";

export default function Game({
  islandsInfo,
  islandClickedFlag,
  currentPlayerIsland,
  getIslandClicked,
}: {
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
      // islandsInfo
      // const islands = generateislandPoints(20000, 10)
      // console.log({islands});
      [islandsInfo[11], islandsInfo[14]].map(({ coordinates }) => {
        (scene as MainGame).createIsland(coordinates.x, coordinates.y, () =>
          getIslandClicked(coordinates.x, coordinates.y)
        );
      });
    }
  };

  useEffect(() => {
    EventBus.on("island-click-event", (x: number, y: number) => {
      getIslandClicked(x, y);
    });
    return () => {
      EventBus.removeListener("island-click-event");
    };
  }, [getIslandClicked]);

  return <PhaserGame ref={phaserRef} onSceneActive={onSceneActive} />;
}
