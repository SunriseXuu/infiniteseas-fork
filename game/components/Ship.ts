import * as Phaser from "phaser";
import { MainGame } from "../scenes/MainGame";
import { Curves } from "./Curve";
declare global {
  namespace Phaser.GameObjects {
    interface GameObjectFactory {
      ship(
        x: number,
        y: number,
        texture: string,
        id: string,
        isEnvironmentShip: boolean,
        frame?: string | number
      ): Ship;
    }
  }
}

export default class Ship extends Phaser.Physics.Arcade.Sprite {
  shipType;
  prevX;
  prevY;
  id: string;
  curve: Curves;
  shouldStartSailing = false;
  totalDuration = 0;
  durationLeft = 0;
  isEnvironmentShip;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    id: string,
    isEnvironmentShip: boolean,
    frame?: string | number
  ) {
    super(scene, x, y, texture, frame);
    this.prevX = x;
    this.prevY = y;
    this.id = id;
    this.shipType = texture;
    this.curve = new Curves(this.scene as MainGame);
    this.isEnvironmentShip = isEnvironmentShip
  }

  createPathToSail(destination: { x: number; y: number }, nearbyShipId = '', showCurve = false) {
    this.curve.destroy();
    const displacement = Math.sqrt(
      Math.pow(Phaser.Math.Difference(this.x, destination.x), 2) +
        Math.pow(Phaser.Math.Difference(this.y, destination.y), 2)
    );
    (this.scene as MainGame).pathfinding.findDistance(
      this.x,
      this.y,
      destination.x,
      destination.y,
      displacement,
      this.curve,
      nearbyShipId,
      showCurve,
    );
  }

  startSailing(totalDuration: number, durationLeft?: number) {
    this.shouldStartSailing = true;
    this.totalDuration = totalDuration;
    this.durationLeft = durationLeft || totalDuration;
  }

  pauseSailing() {
    this.curve?.tween?.pause();
  }

  resumeSailing() {
    this.curve?.tween?.resume();
  }

  update() {
    if (this.shouldStartSailing && this.curve) {
      this.curve.updateSailingObject(
        this,
        this.totalDuration,
        this.durationLeft,
        true
      );
      this.shouldStartSailing = false;
    }
    this.curve.update();

    //Ship animation
    const newX = this.x;
    const newY = this.y;
    if (newX !== this.prevX || newY !== this.prevY) {
      // Check direction based on position change
      if (newX > this.prevX) {
        this.setFlipX(true).play(this.shipType + "-sailing", true);
      } else if (newX < this.prevX) {
        this.setFlipX(false).play(this.shipType + "-sailing", true);
      } else if (newY > this.prevY) {
        // play down animation
      } else if (newY < this.prevY) {
        // play up animation
      }

      // Update previous position
      this.prevX = newX;
      this.prevY = newY;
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
    id: string,
    isEnvironmentShip: boolean,
    frame?: string | number
  ) {
    const sprite = new Ship(
      this.scene,
      x,
      y,
      texture,
      id,
      isEnvironmentShip,
      frame
    ).setDepth(3).setName("ship");
    
    sprite.postFX?.addShadow(0,0, 0.05, 1, 0x000, 3, 1);

    this.displayList.add(sprite);
    this.updateList.add(sprite);

    this.scene.physics.world.enableBody(
      sprite,
      Phaser.Physics.Arcade.DYNAMIC_BODY
    );

    // sprite.body?.setSize(sprite.width * 1.5, sprite.height * 1.5);

    //Ship colliding with the world
    sprite.setCollideWorldBounds(true);

    (this.scene as MainGame).shipsGroup.add(sprite);

    return sprite;
  }
);
