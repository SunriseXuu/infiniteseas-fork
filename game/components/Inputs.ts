import { MainGame } from "../scenes/MainGame";

export const createInputs = (worldScene: MainGame) => {
  worldScene.cursors = worldScene.input.keyboard!.createCursorKeys();
  worldScene.keys = worldScene.input.keyboard!.addKeys({});
  const dragSensitivity = 0.05;
  const zoomSpeed = 0.001;

  // Enable input for dragging the map
  worldScene.input.setDraggable(worldScene.map);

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
      const zoomAmount = deltaY * zoomSpeed;
      const newZoom = worldScene.cameras.main.zoom + zoomAmount;
      worldScene.cameras.main.startFollow(worldScene.cameraDolly);

      // Clamp zoom within reasonable limits
      worldScene.cameras.main.setZoom(Phaser.Math.Clamp(newZoom, 0.25, 1)); // Adjust min and max zoom levels

      // Update cameraDolly position based on ship and zoom level
      worldScene.cameraDolly.x =
        worldScene.ship.x * worldScene.cameras.main.zoom;
      worldScene.cameraDolly.y =
        worldScene.ship.y * worldScene.cameras.main.zoom;
    }
  );

  worldScene.map.on(
    "drag",
    function (_pointer: any, dragX: number, dragY: number) {
      const camera = worldScene.cameras.main;
      camera.stopFollow();

      // Calculate normalized drag vector
      const dragVec = new Phaser.Math.Vector2(dragX, dragY).normalize();

      // Update camera scroll based on drag vector magnitude, applying appropriate clamping
      camera.scrollX = Phaser.Math.Clamp(
        camera.scrollX + dragVec.x * Math.abs(dragX) * dragSensitivity,
        0,
        worldScene.map.displayWidth - camera.width
      );
      camera.scrollY = Phaser.Math.Clamp(
        camera.scrollY + dragVec.y * Math.abs(dragY) * dragSensitivity,
        0,
        worldScene.map.displayHeight - camera.height
      );
    }
  );
};
