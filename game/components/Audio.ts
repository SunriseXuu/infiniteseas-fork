import { MainGame } from "../scenes/MainGame";

export const createAudio = (worldScene: MainGame) => {
  worldScene.currentTrack = worldScene.sound.add("background-music", {
    loop: true,
  });
  worldScene.currentTrack.play();
  let audioButton = worldScene.add
    .image(30, window.innerHeight - 100, "audio-button")
    .setScrollFactor(0)
    .setOrigin(0, 0)
    .setInteractive({ useHandCursor: true })
    .setAlpha(0.7)
    .setScale(1)
    .setDepth(1000);

  let lastToggleTime = 0;
  const toggleDelay = 500;

  audioButton.on("pointerup", () => {
    const currentTime = Date.now();
    if (currentTime - lastToggleTime < toggleDelay) {
      // If the button is pressed again too quickly, don't do anything
      return;
    }
    lastToggleTime = currentTime;

    // Toggle the music state
    if (worldScene.currentTrack) {
      if (worldScene.currentTrack.isPlaying) {
        console.log("Pausing music");
        worldScene.currentTrack.pause();
      } else {
        console.log("Resuming music");
        worldScene.currentTrack.resume();
      }
    }
    worldScene.currentTrack.isPlaying
      ? audioButton.setFrame(0)
      : audioButton.setFrame(1);
  });
  audioButton.on("pointerover", () => {
    audioButton.setAlpha(1);
  });
  audioButton.on("pointerout", () => {
    audioButton.setAlpha(0.7);
  });

  worldScene.events.on("shutdown", () => {
    worldScene.currentTrack.stop();
  });

  // This block creates a key input listener for 'M' key
  worldScene.input.keyboard!.on("keydown-M", () => {
    worldScene.currentTrack.mute = !worldScene.currentTrack.mute;
    worldScene.currentTrack.mute
      ? audioButton.setFrame(0)
      : audioButton.setFrame(1);
  });

  return;
};
