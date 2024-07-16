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
        owner: string,
        id: string,
        frame?: string | number
      ): Ship;
    }
  }
}

export default class Ship extends Phaser.Physics.Arcade.Sprite {
  owner: string;
  shipColor = "red-ship";
  prevX;
  prevY;
  id: string;
  curve: Curves;
  shouldStartSailing = false;
  totalDuration = 0;
  durationLeft = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    owner: string,
    id: string,
    frame?: string | number
  ) {
    super(scene, x, y, texture, frame);
    this.prevX = x;
    this.prevY = y;
    this.owner = owner;
    this.id = id;
    this.curve = new Curves(this.scene as MainGame);
  }

  createPathToSail(destination: { x: number; y: number }, showCurve = true) {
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
      showCurve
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
        this.durationLeft
        // true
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
        this.play(this.shipColor + "-AnimRight", true);
      } else if (newX < this.prevX) {
        this.play(this.shipColor + "-AnimLeft", true);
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
    owner: string,
    id: string,
    frame?: string | number
  ) {
    const sprite = new Ship(
      this.scene,
      x,
      y,
      texture,
      owner,
      id,
      frame
    ).setDepth(510);

    this.displayList.add(sprite);
    this.updateList.add(sprite);

    this.scene.physics.world.enableBody(
      sprite,
      Phaser.Physics.Arcade.DYNAMIC_BODY
    );

    sprite.body?.setSize(sprite.width * 0.5, sprite.height * 0.5);

    //Ship colliding with the world
    sprite.setCollideWorldBounds(true);

    (this.scene as MainGame).shipsGroup.add(sprite);

    return sprite;
  }
);
