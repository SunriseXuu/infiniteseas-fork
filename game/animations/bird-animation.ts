import * as Phaser from "phaser";

const createBirdAnims = (anims: Phaser.Animations.AnimationManager) => {
  anims.create({
    key: "bird-loop-1",
    frames: anims.generateFrameNumbers("bird", { start: 0, end: 3 }),
    // time
    delay: 0,
    frameRate: 8,

    // repeat
    repeat: -1, // set to (-1) to repeat forever
    yoyo: true,
  });
  anims.create({
    key: "bird-loop-2",
    frames: anims.generateFrameNumbers("bird", { start: 0, end: 3 }),
    // time
    delay: 75,
    frameRate: 8,

    // repeat
    repeat: -1, // set to (-1) to repeat forever
    yoyo: true,
  });
  anims.create({
    key: "bird-loop-3",
    frames: anims.generateFrameNumbers("bird", { start: 0, end: 3 }),
    // time
    delay: 240,
    frameRate: 8,

    // repeat
    repeat: -1, // set to (-1) to repeat forever
    yoyo: true,
  });
};

export { createBirdAnims };
