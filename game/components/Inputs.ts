import { MainGame } from "../scenes/MainGame";

export const createInputs = (worldScene: MainGame) => {
  worldScene.cursors = worldScene.input.keyboard!.createCursorKeys();
  worldScene.wasd = worldScene.input.keyboard!.addKeys({
    up: Phaser.Input.Keyboard.KeyCodes.W,
    down: Phaser.Input.Keyboard.KeyCodes.S,
    left: Phaser.Input.Keyboard.KeyCodes.A,
    right: Phaser.Input.Keyboard.KeyCodes.D,
  });
};
