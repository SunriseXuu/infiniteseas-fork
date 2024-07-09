import { MainGame } from "../scenes/MainGame";

export const createInputs = (worldScene: MainGame) => {
  worldScene.cursors = worldScene.input.keyboard!.createCursorKeys();
  worldScene.keys = worldScene.input.keyboard!.addKeys({
    up: Phaser.Input.Keyboard.KeyCodes.W,
    down: Phaser.Input.Keyboard.KeyCodes.S,
    left: Phaser.Input.Keyboard.KeyCodes.A,
    right: Phaser.Input.Keyboard.KeyCodes.D,
    sail: Phaser.Input.Keyboard.KeyCodes.Z,
    sailCancel: Phaser.Input.Keyboard.KeyCodes.X,
    sailConfirm: Phaser.Input.Keyboard.KeyCodes.Y,
    sailDiscard: Phaser.Input.Keyboard.KeyCodes.N,
  });
};
