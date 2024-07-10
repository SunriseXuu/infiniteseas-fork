import * as Phaser from "phaser";
import { MainGame } from "../scenes/MainGame";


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
  sailDestination: Phaser.Math.Vector2 | null = null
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

  setDestination(destination: Phaser.Math.Vector2){
    this.sailDestination = destination
  }

  moveShip() {
    if(!this.sailDestination) return
    // Calculate the direction vector from the ship to the destination
    let direction = new Phaser.Math.Vector2(
      this.sailDestination.x - this.x,
      this.sailDestination.y - this.y
    );

    // Normalize the direction vector to get the direction only (length 1)
    direction.normalize();

    // Apply acceleration in the direction of the destination
    this.setAcceleration(
      direction.x * this.shipAcceleration,
      direction.y * this.shipAcceleration
    );
    this.setMaxVelocity(this.shipVelocity);

    //play animation
    if(direction.x > 0){
      this.play(this.shipColor + "-AnimRight", true);
    } else{
      this.play(this.shipColor + "-AnimLeft", true);
    }

    // Stop the ship when it reaches the destination
    const distance = Phaser.Math.Distance.Between(
      this.x,
      this.y,
      this.sailDestination.x,
      this.sailDestination.y
    );
    if (distance < 200) {
      this.setAcceleration(0);
      this.setVelocity(0);
      this.sailDestination = null
    }
  }
  update() {
    //Ship movement
    if(this.sailDestination){
      this.scene.cameras.main.startFollow((this.scene as MainGame).cameraDolly);
      this.moveShip()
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
    const sprite = new Ship(this.scene, x, y, texture, frame, owner).setDepth(
      510
    );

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
