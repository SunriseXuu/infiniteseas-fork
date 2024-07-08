import { createBirdAnims } from "../animations/bird-animation";
import { MainGame } from "../scenes/MainGame";

export interface IBirds {
  formationX: number[];
  formationY: number[];
  sprites: Phaser.GameObjects.Sprite[];
}

export default class Birds {
  birdArray1: IBirds = {
    formationX: [0, 15, 40, -50],
    formationY: [0, 35, 80, -12],
    sprites: [],
  };
  birdArray2: IBirds = {
    formationX: [0, 25, 15, -45],
    formationY: [0, 35, 85, -60],
    sprites: [],
  };
  birdArray3: IBirds = {
    formationX: [0, 85, 60, -70],
    formationY: [0, 65, 15, 10],
    sprites: [],
  };
  world: MainGame;

  constructor(worldScene: MainGame) {
    this.world = worldScene;
    createBirdAnims(this.world.anims);
    this.addSprite(this.birdArray1)
    this.playAnimation(this.birdArray1)
    this.addSprite(this.birdArray2)
    this.playAnimation(this.birdArray2)
    this.addSprite(this.birdArray3)
    this.playAnimation(this.birdArray3)
  }

  addSprite(birds: IBirds) {
    const randomXPosition = Phaser.Math.Between(-500, this.world.size/2)
    const randomYPosition = Phaser.Math.Between(-500, this.world.size/2)
    birds.sprites.push(
      this.world.add
        .sprite(
          randomXPosition + birds.formationX[0],
          randomYPosition + birds.formationY[0],
          "bird"
        )
        .setDepth(1000)
    );
    birds.sprites.push(
      this.world.add
        .sprite(
          randomXPosition + birds.formationX[1],
          randomYPosition + birds.formationY[1],
          "bird"
        )
        .setDepth(1000)
    );
    birds.sprites.push(
      this.world.add
        .sprite(
          randomXPosition + birds.formationX[2],
          randomYPosition + birds.formationY[2],
          "bird"
        )
        .setDepth(1000)
    );
    birds.sprites.push(
      this.world.add
        .sprite(
          randomXPosition + birds.formationX[3],
          randomYPosition + birds.formationY[3],
          "bird"
        )
        .setDepth(1000)
    );
  }

  playAnimation(birds: IBirds) {
    this.world.anims.play("bird-loop-1", birds.sprites[0]);
    this.world.anims.play("bird-loop-2", birds.sprites[1]);
    this.world.anims.play("bird-loop-3", birds.sprites[2]);
    this.world.anims.play("bird-loop-3", birds.sprites[3]);
  }

  moveBird = (bird: Phaser.GameObjects.Sprite) => {
    bird.x += 0.9;
    bird.y -= 0.9;
  };

  resetBirdFlock = (birdArray: IBirds) => {
    const originX = Phaser.Math.Between(-500, this.world.size/2);
    const originY = Phaser.Math.Between(-500, this.world.size/2); // to change to random between -2400 to 2400
    for (let i = 0; i < birdArray.sprites.length; i++) {
      birdArray.sprites[i].x = originX + birdArray.formationX[i];
      birdArray.sprites[i].y = originY + birdArray.formationY[i];
    }
  };

  moveBirdFlock = (birdArray: IBirds) => {
    if (
      birdArray.sprites[0].x > this.world.size ||
      birdArray.sprites[0].y < -200
    ) {
      this.resetBirdFlock(birdArray);
    } else {
      birdArray.sprites.forEach(this.moveBird);
    }
  };

  update() {
    this.moveBirdFlock(this.birdArray1);
    this.moveBirdFlock(this.birdArray2);
    this.moveBirdFlock(this.birdArray3);
  }
}
