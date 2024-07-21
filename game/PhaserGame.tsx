import { useEffect, useLayoutEffect, useRef } from "react";
import StartGame from "./main";
import { EventBus } from "./EventBus";
import { GameEventType } from "./constant";
import { useGameContext } from "@/context/GameContext";

export interface IRefPhaserGame {
  game: Phaser.Game | null;
  scene: Phaser.Scene | null;
}

interface IProps {
  onSceneActive?: (scene_instance: Phaser.Scene) => void;
}

export function PhaserGame({ onSceneActive }: IProps) {
    const game = useRef<Phaser.Game | null>(null);
    const { setGameRef } = useGameContext()
    
    useLayoutEffect(() => {
      if (game.current === null) {
        game.current = StartGame("game-container");

        setGameRef({ game: game.current, scene: null });
      }

      return () => {
        if (game.current) {
          game.current.destroy(true);
          if (game.current !== null) {
            game.current = null;
            setGameRef(null)
          }
        }
      };
    }, [setGameRef]);

    useEffect(() => {
      EventBus.on(GameEventType.SceneReady, (scene_instance: Phaser.Scene) => {
        if (onSceneActive && typeof onSceneActive === "function") {
          onSceneActive(scene_instance);
        }
        setGameRef({ game: game.current, scene: scene_instance });

      });
      return () => {
        EventBus.removeListener(GameEventType.SceneReady);
      };
    }, [onSceneActive, setGameRef]);

    return (
      <div
        id="game-container"
        className="w-screen h-screen"
      ></div>
    );
  }

