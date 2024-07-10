import * as Phaser from "phaser";


const createShipAnims = (anims: Phaser.Animations.AnimationManager) => {
  anims.create({
    key: "red-ship-AnimLeft",
    frames: anims.generateFrameNumbers("red-ship", { start: 0, end: 7 }),
    defaultTextureKey: "0",
    delay: 0,
    frameRate: 10,
    repeat: 0,
    yoyo: true,
  });
  anims.create({
    key: "red-ship-AnimRight",
    frames: anims.generateFrameNumbers("red-ship", { start: 8, end: 15 }),
    defaultTextureKey: "8",

    delay: 0,
    frameRate: 10,
    repeat: 0,
    yoyo: true,
  });

  //test junk anim black
  anims.create({
    key: "black-ship-AnimLeft",
    frames: anims.generateFrameNumbers("black-ship", { start: 0, end: 7 }),
    defaultTextureKey: "0",
    delay: 0,
    frameRate: 10,
    repeat: 0,
    yoyo: true,
  });
  anims.create({
    key: "black-ship-AnimRight",
    frames: anims.generateFrameNumbers("black-ship", { start: 8, end: 15 }),
    defaultTextureKey: "8",

    delay: 0,
    frameRate: 10,
    repeat: 0,
    yoyo: true,
  });

  anims.create({
    key: "yellow-ship-AnimLeft",
    frames: anims.generateFrameNumbers("yellow-ship", { start: 0, end: 7 }),
    defaultTextureKey: "0",
    delay: 0,
    frameRate: 10,
    repeat: 0,
    yoyo: true,
  });
  anims.create({
    key: "yellow-ship-AnimRight",
    frames: anims.generateFrameNumbers("yellow-ship", { start: 8, end: 15 }),
    defaultTextureKey: "8",

    delay: 0,
    frameRate: 10,
    repeat: 0,
    yoyo: true,
  });
};

export { createShipAnims };
