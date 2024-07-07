import Phaser from "phaser";

declare global {
  namespace Phaser.GameObjects {
    interface GameObjectFactory {
      ship(
        x: number,
        y: number,
        texture: string,
        frame?: string | number,
        owner?: string
      ): Ship;
    }
  }
}

export default class Ship extends Phaser.Physics.Arcade.Sprite {
  stepsTaken = 0;
  owner: string;
  shipColor = "red-ship";

  shipAcceleration = 120;
  shipVelocity = 80;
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
  update(cursors: Phaser.Types.Input.Keyboard.CursorKeys, wasd: any) {
    //Ship movement
    if (wasd.right.isDown || cursors.right.isDown) {
      this.setAccelerationX(this.shipAcceleration);
      this.setMaxVelocity(this.shipVelocity);
      this.play(this.shipColor + "-AnimRight", true);
    } else if (wasd.left.isDown || cursors.left.isDown) {
      this.setAccelerationX(-this.shipAcceleration);
      this.setMaxVelocity(this.shipVelocity);
      this.play(this.shipColor + "-AnimLeft", true);
    }
    if (wasd.up.isDown || cursors.up.isDown) {
      this.setAccelerationY(-this.shipAcceleration);
      this.setMaxVelocity(this.shipVelocity);
    } else if (wasd.down.isDown || cursors.down.isDown) {
      this.setAccelerationY(this.shipAcceleration);
      this.setMaxVelocity(this.shipVelocity);
    }

    if (
      !(
        wasd.right.isDown ||
        cursors.right.isDown ||
        wasd.left.isDown ||
        cursors.left.isDown
      )
    ) {
      //not moving on X axis

      this.setAccelerationX(0);
    }

    if (
      !(
        wasd.up.isDown ||
        cursors.up.isDown ||
        wasd.down.isDown ||
        cursors.down.isDown
      )
    ) {
      //not moving on X axis
      this.setAccelerationY(0);
    }
  }
}

Phaser.GameObjects.GameObjectFactory.register(
  "ship",
  function (
    this: Phaser.GameObjects.GameObjectFactory,
    x: number,
    y: number,
    texture: string,
    frame?: string | number,
    owner?: string
  ) {
    const sprite = new Ship(this.scene, x, y, texture, frame, owner).setDepth(510);

    this.displayList.add(sprite);
    this.updateList.add(sprite);

    this.scene.physics.world.enableBody(
      sprite,
      Phaser.Physics.Arcade.DYNAMIC_BODY
    );

    sprite.body?.setSize(sprite.width * 0.5, sprite.height * 0.5);

    //Ship colliding with the world
    sprite.setCollideWorldBounds(true);
    return sprite;
  }
);
