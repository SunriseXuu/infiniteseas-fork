import * as Phaser from "phaser";
import { MainGame } from "../scenes/MainGame";

declare global {
  namespace Phaser.GameObjects {
    interface GameObjectFactory {
      island(
        x: number,
        y: number,
        texture: string,
        frame?: string | number
      ): Island;
    }
  }
}

export default class Island extends Phaser.Physics.Arcade.Sprite {
  owner: string;
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    frame?: string | number,
    owner = "0x00"
  ) {
    super(scene, x, y, texture, frame);
    this.owner = owner;
  }

  toggleIslandGlow(glow = false) {
    if (glow) {
      const fx = this.postFX.addGlow(0xffd700);
      this.scene.tweens.add({
        targets: fx,
        outerStrength: 1,
        yoyo: true,
        loop: -1,
        ease: "sine.inout",
      });
    } else {
      this.setDepth(2).postFX.clear();
    }
  }
}

Phaser.GameObjects.GameObjectFactory.register(
  "island",
  function (
    this: Phaser.GameObjects.GameObjectFactory,
    x: number,
    y: number,
    texture: string,
    frame?: string | number
  ) {
    const sprite = new Island(this.scene, x, y, texture, frame)
      .setDepth(2)
      .setName("island");

    sprite.postFX?.addShadow(0, 0, 0.05, 1, 0x000, 3, 1);

    sprite.postFX?.addShadow(0, 0, 0.05, 1, 0x000, 3, 1);

    this.displayList.add(sprite);
    this.updateList.add(sprite);
    (this.scene as MainGame).islandsGroup.add(sprite);

    this.scene.physics.world.enableBody(
      sprite,
      Phaser.Physics.Arcade.STATIC_BODY //Making the island static in world
    );

    return sprite;
  }
);
