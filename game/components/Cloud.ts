import * as Phaser from "phaser";

import { MainGame } from "../scenes/MainGame";

export default class Clouds {
  cloud1Array: Phaser.GameObjects.Image[] = [];
  cloud2Array: Phaser.GameObjects.Image[] = [];
  cloud3Array: Phaser.GameObjects.Image[] = [];
  world: MainGame;

  constructor(worldScene: MainGame) {
    this.world = worldScene;
    for (let i = 0; i < 7; i++) {
      this.createClouds();
    }
  }
  createClouds() {
    this.cloud1Array.push(
      this.world.add
        .image(
          Phaser.Math.Between(0, this.world.size),
          Phaser.Math.Between(0, this.world.size),
          "cloud-1"
        )
        .setDepth(1012)
    );
    this.cloud2Array.push(
      this.world.add
        .image(
          Phaser.Math.Between(0, this.world.size),
          Phaser.Math.Between(0, this.world.size),
          "cloud-2"
        )
        .setDepth(1011)
    );
    this.cloud3Array.push(
      this.world.add
        .image(
          Phaser.Math.Between(0, this.world.size),
          Phaser.Math.Between(0, this.world.size),
          "cloud-3"
        )
        .setDepth(1010)
    );
  }
  moveCloud(cloud: Phaser.GameObjects.Image) {
    // console.log(this.world, cloud);
    
    if (cloud.y > this.world.size || cloud.x > this.world.size) {
      // resetCloud
      cloud.y = -1234;
      var randomX = Phaser.Math.Between(0, this.world.size);
      cloud.x = randomX;
    } else {
      cloud.y += 0.2;
      cloud.x += 0.28;
    }
  }

  update() {
    this.cloud1Array.forEach((cloud) => this.moveCloud(cloud));
    this.cloud2Array.forEach((cloud) => this.moveCloud(cloud));
    this.cloud3Array.forEach((cloud) => this.moveCloud(cloud));
  }
}
