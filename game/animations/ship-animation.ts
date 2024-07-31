import * as Phaser from "phaser";

const createShipAnims = (anims: Phaser.Animations.AnimationManager) => {
  
  anims.create({
    key: "big-boat-ship-sailing",
    frames: anims.generateFrameNames("big-boat-ship", {
      start: 0,
      end: 10,
      prefix: "big-boat-sailing-anim-f",
      suffix: ".png",
    }),
    delay: 0,
    frameRate: 5,
    repeat: 0,
    yoyo: true,
  })
  anims.create({
    key: "medium-boat-ship-sailing",
    frames: anims.generateFrameNames("medium-boat-ship", {
      start: 0,
      end: 10,
      prefix: "medium-boat-sailing-anim-f",
      suffix: ".png",
    }),
    delay: 0,
    frameRate: 5,
    repeat: 0,
    yoyo: true,
  })
  anims.create({
    key: "small-boat-ship-sailing",
    frames: anims.generateFrameNames("small-boat-ship", {
      start: 0,
      end: 10,
      prefix: "small-boat-sailing-anim-f",
      suffix: ".png",
    }),
    delay: 0,
    frameRate: 5,
    repeat: 0,
    yoyo: true,
  })
}

export { createShipAnims };
