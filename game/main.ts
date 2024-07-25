import { MainGame } from "./scenes/MainGame";
import { AUTO, Game } from "phaser";
import { Preloader } from "./scenes/Preloader";

const config: Phaser.Types.Core.GameConfig = {
  type: AUTO,
  backgroundColor: "#028af8",
  dom: {
    createContainer: true
  },
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
  },
  physics: {
    default: "arcade",
    arcade: {
      debug: false,
    },
  },
  scene: [Preloader, MainGame],
  fps: {
    forceSetTimeOut: false,
    panicMax: 0,
    smoothStep: true,
    target: 120,
  },
  antialias: false,
};

const StartGame = (parent: string) => {
  return new Game({ ...config, parent });
};

export default StartGame;
