import { MainGame } from "../scenes/MainGame";

export const createInputs = (worldScene: MainGame) => {
  worldScene.cursors = worldScene.input.keyboard!.createCursorKeys();
  worldScene.keys = worldScene.input.keyboard!.addKeys({});
};
