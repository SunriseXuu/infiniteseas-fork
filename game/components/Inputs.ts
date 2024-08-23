import { DRAG_SENSITIVITY, MAX_ZOOM, MIN_ZOOM, ZOOM_SPEED } from "../constant";
import { MainGame } from "../scenes/MainGame";

export const createInputs = (worldScene: MainGame) => {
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
      const zoomAmount = deltaY * ZOOM_SPEED;
      const newZoom = worldScene.cameras.main.zoom - zoomAmount;
      // worldScene.cameras.main.startFollow(worldScene.cameraDolly);

      // Clamp zoom within reasonable limits
      worldScene.cameras.main.setZoom(
        Phaser.Math.Clamp(newZoom, MIN_ZOOM, MAX_ZOOM)
      ); // Adjust min and max zoom levels

      // Update cameraDolly position based on ship and zoom level
      // worldScene.cameraDolly.x =
      // worldScene.ships[0].x * worldScene.cameras.main.zoom;
      // worldScene.cameraDolly.y =
      // worldScene.ships[0].y * worldScene.cameras.main.zoom;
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
        camera.scrollX - dragVec.x * Math.abs(dragX) * DRAG_SENSITIVITY,
        0,
        worldScene.map.displayWidth - camera.width
      );
      camera.scrollY = Phaser.Math.Clamp(
        camera.scrollY - dragVec.y * Math.abs(dragY) * DRAG_SENSITIVITY,
        0,
        worldScene.map.displayHeight - camera.height
      );

      worldScene.cameraDolly.setTo(
        worldScene.cameras.main.x,
        worldScene.cameras.main.y
      );
    }
  );

  worldScene.input.keyboard!.on("keydown", (event: KeyboardEvent) => {
    const camera = worldScene.cameras.main;
    camera.stopFollow();
    const speed = 10; // Adjust the camera movement speed as needed
    if (event.code === "KeyW") {
      camera.scrollY -= speed;
    } else if (event.code === "KeyS") {
      camera.scrollY += speed;
    } else if (event.code === "KeyA") {
      camera.scrollX -= speed;
    } else if (event.code === "KeyD") {
      camera.scrollX += speed;
    }
    worldScene.cameraDolly.setTo(
      worldScene.cameras.main.x,
      worldScene.cameras.main.y
    );
  });
};
