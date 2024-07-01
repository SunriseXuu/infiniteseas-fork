import Phaser from "phaser";

declare global {
  namespace Phaser.GameObjects {
    interface GameObjectFactory {
      ship(
        x: number,
        y: number,
        texture: string,
        frame?: string | number
      ): Ship;
    }
  }
}

export default class Ship extends Phaser.Physics.Arcade.Sprite {
  stepsTaken = 0;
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
  update(cursors: Phaser.Types.Input.Keyboard.CursorKeys) {
    const speed = 500;

    const leftDown = cursors.left?.isDown;
    const rightDown = cursors.right?.isDown;
    const upDown = cursors.up?.isDown;
    const downDown = cursors.down?.isDown;

    if (leftDown) {
      this.x -= 2.5;
      this.stepsTaken++;
    } else if (rightDown) {
      this.x += 2.5;
      this.stepsTaken++;
    } else if (upDown) {
      this.y -= 2.5;
      this.stepsTaken++;
    } else if (downDown) {
      this.y += 2.5;
      this.stepsTaken++;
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
    frame?: string | number
  ) {
    const sprite = new Ship(this.scene, x, y, texture, frame);

    this.displayList.add(sprite);
    this.updateList.add(sprite);

    this.scene.physics.world.enableBody(
      sprite,
      Phaser.Physics.Arcade.DYNAMIC_BODY
    );

    sprite.body?.setSize(sprite.width * 0.5, sprite.height * 0.8);

    return sprite;
  }
);
