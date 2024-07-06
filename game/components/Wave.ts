import { createWaveAnims } from "../animations/wave-animation";
import { MainGame } from "../scenes/MainGame";

export default class Waves {
  wave1Array: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody[] = [];
  wave2Array: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody[] = [];
  wave3Array: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody[] = [];
  world: MainGame;

  constructor(worldScene: MainGame) {
    this.world = worldScene;
    //create Animation
    createWaveAnims(worldScene.anims);
    for (let i = 0; i < 30; i++) {
      this.createWave();
      this.playAnimation();
    }
  }

  createWave() {
    this.wave1Array.push(
      this.world.physics.add
        .sprite(
          Phaser.Math.Between(0, this.world.size),
          Phaser.Math.Between(0, this.world.size),
          "wave-1"
        )
        .setDepth(2)
    );
    this.wave2Array.push(
      this.world.physics.add
        .sprite(
          Phaser.Math.Between(0, this.world.size),
          Phaser.Math.Between(0, this.world.size),
          "wave-2"
        )
        .setDepth(2)
    );
    this.wave3Array.push(
      this.world.physics.add
        .sprite(
          Phaser.Math.Between(0, this.world.size),
          Phaser.Math.Between(0, this.world.size),
          "wave-3"
        )
        .setDepth(2)
    );
  }

  playAnimation() {
    this.world.anims.play("wave-1", this.wave1Array);
    this.world.anims.play("wave-2", this.wave2Array);
    this.world.anims.play("wave-3", this.wave3Array);
  }
}
