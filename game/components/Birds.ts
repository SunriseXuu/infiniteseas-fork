import { createBirdAnims } from "../animations/bird-animation";
import { MainGame } from "../scenes/MainGame";

export interface IBirds {
  formationX: number[];
  formationY: number[];
  sprites: Phaser.GameObjects.Sprite[];
}

export const createBirds = (worldScene: MainGame) => {
  createBirdAnims(worldScene.anims);

  worldScene.birdArray1.sprites.push(
    worldScene.add
      .sprite(
        100 + worldScene.birdArray1.formationX[0],
        100 + worldScene.birdArray1.formationY[0],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray1.sprites.push(
    worldScene.add
      .sprite(
        100 + worldScene.birdArray1.formationX[1],
        100 + worldScene.birdArray1.formationY[1],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray1.sprites.push(
    worldScene.add
      .sprite(
        100 + worldScene.birdArray1.formationX[2],
        100 + worldScene.birdArray1.formationY[2],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray1.sprites.push(
    worldScene.add
      .sprite(
        100 + worldScene.birdArray1.formationX[3],
        100 + worldScene.birdArray1.formationY[3],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.anims.play("birdLoop1", worldScene.birdArray1.sprites[0]);
  worldScene.anims.play("birdLoop2", worldScene.birdArray1.sprites[1]);
  worldScene.anims.play("birdLoop3", worldScene.birdArray1.sprites[2]);
  worldScene.anims.play("birdLoop3", worldScene.birdArray1.sprites[3]);

  worldScene.birdArray2.sprites.push(
    worldScene.add
      .sprite(
        200 + worldScene.birdArray2.formationX[0],
        200 + worldScene.birdArray2.formationY[0],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray2.sprites.push(
    worldScene.add
      .sprite(
        200 + worldScene.birdArray2.formationX[1],
        200 + worldScene.birdArray2.formationY[1],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray2.sprites.push(
    worldScene.add
      .sprite(
        200 + worldScene.birdArray2.formationX[2],
        200 + worldScene.birdArray2.formationY[2],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray2.sprites.push(
    worldScene.add
      .sprite(
        200 + worldScene.birdArray2.formationX[3],
        200 + worldScene.birdArray2.formationY[3],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.anims.play("birdLoop1", worldScene.birdArray2.sprites[0]);
  worldScene.anims.play("birdLoop2", worldScene.birdArray2.sprites[1]);
  worldScene.anims.play("birdLoop3", worldScene.birdArray2.sprites[2]);
  worldScene.anims.play("birdLoop3", worldScene.birdArray2.sprites[3]);

  worldScene.birdArray3.sprites.push(
    worldScene.add
      .sprite(
        500 + worldScene.birdArray3.formationX[0],
        500 + worldScene.birdArray3.formationY[0],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray3.sprites.push(
    worldScene.add
      .sprite(
        500 + worldScene.birdArray3.formationX[1],
        500 + worldScene.birdArray3.formationY[1],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray3.sprites.push(
    worldScene.add
      .sprite(
        500 + worldScene.birdArray3.formationX[2],
        500 + worldScene.birdArray3.formationY[2],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.birdArray3.sprites.push(
    worldScene.add
      .sprite(
        500 + worldScene.birdArray3.formationX[3],
        500 + worldScene.birdArray3.formationY[3],
        "bird"
      )
      .setDepth(8)
  );
  worldScene.anims.play("birdLoop1", worldScene.birdArray3.sprites[0]);
  worldScene.anims.play("birdLoop2", worldScene.birdArray3.sprites[1]);
  worldScene.anims.play("birdLoop3", worldScene.birdArray3.sprites[2]);
  worldScene.anims.play("birdLoop3", worldScene.birdArray3.sprites[3]);
};

//Bird functions
const moveBird = (bird: Phaser.GameObjects.Sprite) => {
  bird.x += 0.9;
  bird.y -= 0.9;
}

const resetBirdFlock = (birdArray: IBirds) => {
  const originX = Phaser.Math.Between(-500, 5500);
  const originY = Phaser.Math.Between(-500, 5500); // to change to random between -2400 to 2400
  for (let i = 0; i < birdArray.sprites.length; i++) {
    birdArray.sprites[i].x = originX + birdArray.formationX[i];
    birdArray.sprites[i].y = originY + birdArray.formationY[i];
  }
}

export const moveBirdFlock = (birdArray: IBirds) => {
  if (birdArray.sprites[0].x > 5000 || birdArray.sprites[0].y < -200) {
    resetBirdFlock(birdArray);
  } else {
    birdArray.sprites.forEach(moveBird);
  }
}
