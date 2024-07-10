import * as Phaser from "phaser";


const createWaveAnims = (anims: Phaser.Animations.AnimationManager) => {
  anims.create({
    key: "wave-1",
    frames: anims.generateFrameNumbers("wave-1", { start: 0, end: 5 }),
    // time
    delay: 0,
    frameRate: 2,

    // repeat
    repeat: -1, // set to (-1) to repeat forever
    yoyo: true,
  });
  anims.create({
    key: "wave-2",
    frames: anims.generateFrameNumbers("wave-2", { start: 0, end: 5 }),
    // time
    delay: 0,
    frameRate: 3,

    // repeat
    repeat: -1, // set to (-1) to repeat forever
    yoyo: true,
  });

  anims.create({
    key: "wave-3",
    frames: anims.generateFrameNumbers("wave-3", { start: 0, end: 5 }),
    // time
    delay: 0,
    frameRate: 4,

    // repeat
    repeat: -1, // set to (-1) to repeat forever
    yoyo: true,
  });
};

export { createWaveAnims };
