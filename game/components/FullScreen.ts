import { MainGame } from "../scenes/MainGame";

export const createFullScreenMode = (worldScene: MainGame) => {
  const fullScreenButton = worldScene.add
    .image(30, window.innerHeight - 50, "fullscreen-button")
    .setInteractive({ useHandCursor: true })
    .setOrigin(0, 0)
    .setAlpha(0.7);
  fullScreenButton.on("pointerup", () => {
    if (worldScene.scale.isFullscreen) {
      fullScreenButton.setFrame(0);
      worldScene.scale.stopFullscreen();
    } else {
      fullScreenButton.setFrame(1);
      worldScene.scale.startFullscreen();
    }
  });
  fullScreenButton.on("pointerover", () => {
    fullScreenButton.setAlpha(1);
  });
  fullScreenButton.on("pointerout", () => {
    fullScreenButton.setAlpha(0.7);
  });
};
