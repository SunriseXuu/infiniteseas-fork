import Phaser from "phaser";
import { MainGame } from "../scenes/MainGame";

export const createCloud = (worldScene: MainGame) => {
  for (let i = 0; i < 7; i++) {
    worldScene.cloud1Array.push(
      worldScene.add
        .image(
          Phaser.Math.Between(0, 5000),
          Phaser.Math.Between(0, 5000),
          "cloud-1"
        )
        .setDepth(12)
    );
    worldScene.cloud2Array.push(
      worldScene.add
        .image(
          Phaser.Math.Between(0, 5000),
          Phaser.Math.Between(0, 5000),
          "cloud-2"
        )
        .setDepth(11)
    );
    worldScene.cloud3Array.push(
      worldScene.add
        .image(
          Phaser.Math.Between(0, 5000),
          Phaser.Math.Between(0, 5000),
          "cloud-3"
        )
        .setDepth(10)
    );
  }
};

export const moveCloud = (cloud: Phaser.GameObjects.Image) => {
  if (cloud.y > 5000 || cloud.x > 5000) {
    // resetCloud
    cloud.y = -1234;
    var randomX = Phaser.Math.Between(0, 5000);
    cloud.x = randomX;
  } else {
    cloud.y += 0.1;
    cloud.x += 0.18;
  }
};
