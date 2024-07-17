import { MainGame } from "../scenes/MainGame";

export const createFullScreenMode = (worldScene: MainGame) => {
  const fullScreenButton = worldScene.add
    .image(30, window.innerHeight - 50, "fullscreen-button")
    .setScrollFactor(0)
    .setOrigin(0, 0)
    .setInteractive({ useHandCursor: true })
    .setAlpha(0.7)
    .setDepth(10)
    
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
  
  addEventListener("fullscreenchange", () => {
    if(document.fullscreenElement) 
      fullScreenButton.setFrame(1);
    else 
    fullScreenButton.setFrame(0);
  })
};
