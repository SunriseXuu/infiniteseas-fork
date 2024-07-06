import { MainGame } from "../scenes/MainGame";

export const createCamera = (worldScene: MainGame) => {
  worldScene.cameraDolly = new Phaser.Geom.Point(
    worldScene.ship.x,
    worldScene.ship.y
  );
  worldScene.cameras.main.setBounds(
    0,
    0,
    worldScene.map.width,
    worldScene.map.height
  );
  worldScene.cameras.main.fadeIn(300);

  worldScene.cameras.main.startFollow(worldScene.cameraDolly, true, 1, 1);
  worldScene.cameras.main.setZoom();

  // Add mouse scroll wheel event for zooming
  worldScene.input.on(
    "wheel",
    (
      _pointer: any,
      _gameObjects: any,
      _deltaX: any,
      deltaY: number,
      _deltaZ: any
    ) => {
      const zoomAmount = 0.05; // Tune this value for the zoom speed
      if (deltaY > 0) {
        if (worldScene.cameras.main.zoom > worldScene.maxZoom) {
          worldScene.cameras.main.zoom -= zoomAmount;
        }
      } else if (deltaY < 0) {
        if (worldScene.cameras.main.zoom < worldScene.minZoom) {
          worldScene.cameras.main.zoom += zoomAmount;
        }
      }
    }
  );
};
