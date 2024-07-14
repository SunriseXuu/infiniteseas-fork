import { MainGame } from "../scenes/MainGame";

export const createCamera = (worldScene: MainGame) => {
  worldScene.cameraDolly = new Phaser.Geom.Point(
    worldScene.ship?.x || worldScene.size/2,
    worldScene.ship?.y || worldScene.size/2
  );
  worldScene.cameras.main.setBounds(
    0,
    0,
    worldScene.map.width,
    worldScene.map.height
  );
  worldScene.cameras.main.fadeIn(300);

  worldScene.cameras.main.startFollow(worldScene.cameraDolly);
  worldScene.cameras.main.setZoom();
};
