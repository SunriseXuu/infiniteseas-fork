import { createWaveAnims } from "../animations/wave-animation";
import { MainGame } from "../scenes/MainGame";

export const createWave = (worldScene: MainGame) => {
  const wave1Array: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody[] = [];
  const wave2Array: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody[] = [];
  const wave3Array: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody[] = [];
  
  //create Animation
  createWaveAnims(worldScene.anims);
  
  for (let i = 0; i < 30; i++) {
    wave1Array.push(
      worldScene.physics.add
        .sprite(
          Phaser.Math.Between(0, 5000),
          Phaser.Math.Between(0, 5000),
          "wave-1"
        )
        .setDepth(2)
    );
    wave2Array.push(
      worldScene.physics.add
        .sprite(
          Phaser.Math.Between(0, 5000),
          Phaser.Math.Between(0, 5000),
          "wave-2"
        )
        .setDepth(2)
    );
    wave3Array.push(
      worldScene.physics.add
        .sprite(
          Phaser.Math.Between(0, 5000),
          Phaser.Math.Between(0, 5000),
          "wave-3"
        )
        .setDepth(2)
    );
  }
  worldScene.anims.play("wave-1", wave1Array);
  worldScene.anims.play("wave-2", wave2Array);
  worldScene.anims.play("wave-3", wave3Array);
};
