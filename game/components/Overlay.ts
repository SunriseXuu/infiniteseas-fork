import Phaser from "phaser";
import { MainGame } from "../scenes/MainGame";
import { createBezierCurve } from "../components/BezierCurve";

export default class OverlayPass {
  world: MainGame;
  overlay!: Phaser.GameObjects.Graphics;
  sprites: Phaser.GameObjects.Sprite[] = [];
  canSail = false;
  curve!: Phaser.GameObjects.Graphics;

  constructor(worldScene: MainGame) {
    this.world = worldScene;
    this.createOverlay();
    this.addListeners();
  }

  createOverlay() {
    this.overlay = this.world.add
      .graphics()
      .setDepth(500)
      .fillStyle(0x000000, 0.6)
      .fillRect(0, 0, this.world.size, this.world.size)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setVisible(false);
  }

  createMask(x: number, y: number, radius = 50) {
    // Create a Graphics object for the circular cutout
    const maskShape = this.world.make
      .graphics({ x: 0, y: 0 })
      .setDepth(500)
      .fillStyle(0xffffff, 0.6)
      .beginPath()
      .arc(x, y, radius, 0, Math.PI * 2, false)
      .fillPath();

    // Apply the mask to the overlay (inverse the mask)
    this.overlay.setMask(maskShape.createGeometryMask().setInvertAlpha());
  }

  setVisible(visibility: boolean) {
    this.overlay.setVisible(visibility);
  }

  addListeners() {
    // Capture right click
    this.curve = this.world.add.graphics();
    this.world.input.on("pointerdown", (pointer: any, gameObjects: any) => {
      if (pointer.rightButtonDown() && this.canSail) {
        const x = pointer.worldX;
        const y = pointer.worldY;
        console.log(`Pointer clicked at: (${x}, ${y})`);
        this.sprites.map((obj: Phaser.GameObjects.Sprite) => obj.setDepth(3));
        console.log(gameObjects);

        gameObjects.forEach((obj: Phaser.GameObjects.Sprite) => {
          if (obj.name === "map") {
            this.createMask(x, y);
            this.sprites = [];
          } else {
            this.overlay.clearMask()
            this.sprites.push(obj);
            obj.setDepth(510);
          }
        });
        createBezierCurve(
          this.curve,
          new Phaser.Math.Vector2(this.world.ship.x + (this.world.ship.width/2), this.world.ship.y + (this.world.ship.height/2)),
          new Phaser.Math.Vector2(x, y)
        );
      }
    });
    // Disable the right-click context menu
    this.world.input.mouse!.disableContextMenu();
  }

  update() {
    if ((this.world.keys as any).sail.isDown && !this.canSail) {
      console.log(this.canSail);
      this.canSail = true;
      this.overlay.setVisible(true);
    }
    if ((this.world.keys as any).sailCancel.isDown && this.canSail) {
      this.canSail = false;
      this.overlay.setVisible(false);
      this.sprites.map((obj: Phaser.GameObjects.Sprite) => obj.setDepth(2));
      this.sprites = [];
    }
  }
}
