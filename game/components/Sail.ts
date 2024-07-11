import * as Phaser from "phaser";

import { MainGame } from "../scenes/MainGame";
import { Curves } from "./Curve";
import { EventBus } from "../EventBus";
import { GameEventType } from "../constant";

export default class Sail {
  overlay!: Phaser.GameObjects.Graphics;
  sprites: Phaser.GameObjects.Sprite[] = [];
  canSail = false;
  sailDestination!: Phaser.Math.Vector2 | null;
  curve: Curves;

  constructor(private world: MainGame) {
    this.curve = new Curves(this.world)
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

  createMask(radius = 50) {
    // Create a Graphics object for the circular cutout
    const maskShape = this.world.make
      .graphics({ x: 0, y: 0 })
      .setDepth(500)
      .fillStyle(0xffffff, 0.6)
      .beginPath()
      .arc(
        this.sailDestination!.x,
        this.sailDestination!.y,
        radius,
        0,
        Math.PI * 2,
        false
      )
      .fillPath();

    // Apply the mask to the overlay (inverse the mask)
    this.overlay.setMask(maskShape.createGeometryMask().setInvertAlpha());
  }

  setVisible(visibility: boolean) {
    this.overlay.setVisible(visibility);
  }

  addListeners() {
    // Disable the right-click context menu
    this.world.input.mouse!.disableContextMenu();

    // Capture Events
    this.world.input.on("pointerdown", (pointer: any, gameObjects: any) => {
      if (pointer.rightButtonDown() && this.canSail) {
        this.sailDestination = new Phaser.Math.Vector2(
          pointer.worldX,
          pointer.worldY
        );
        this.sprites.map((obj: Phaser.GameObjects.Sprite) => {
          obj.setDepth(3).postFX.clear();
        });
        

        gameObjects.forEach((obj: Phaser.GameObjects.Sprite) => {
          if (obj.name === "map") {
            this.createMask();
            this.sprites = [];
          } else {
            this.overlay.clearMask();
            this.sprites.push(obj);
            obj.setDepth(510);
            this.sailDestination = new Phaser.Math.Vector2(obj.x, obj.y);

            const fx = obj.postFX.addGlow();
            this.world.tweens.add({
              targets: fx,
              outerStrength: 1,
              yoyo: true,
              loop: -1,
              ease: "sine.inout",
            });
          }
        });
        const startX = this.world.ship.x + this.world.ship.width / 2
        const startY =  this.world.ship.y + this.world.ship.height / 2
        const endX =  this.sailDestination.x
        const endY = this.sailDestination.y
        const distance = Math.sqrt(Math.pow(Phaser.Math.Difference(startX, endX), 2) + Math.pow(Phaser.Math.Difference(startY, endY), 2))

        this.curve.createBezierCurve(
          new Phaser.Math.Vector2(
            startX,
            startY
          ),
          this.sailDestination,
          distance
        );
        this.world.pathfinding.findDistance(
          startX,
          startY,
         endX,
          endY,
          distance,
          // this.curve
        );
        EventBus.emit(GameEventType.CallToConfirmSailing, this.sailDestination);
      }
    });

    //Events
    EventBus.on(GameEventType.StartSailing, () => {
      this.canSail = true;
      this.overlay.setVisible(true);
    });

    EventBus.on(GameEventType.CancelSailing, () => {
      this.canSail = false;
      this.overlay.clearMask();
      this.overlay.setVisible(false);
      this.sprites.map((obj: Phaser.GameObjects.Sprite) => {
        obj.setDepth(2).postFX.clear();
      });
      this.sprites = [];
      this.curve.destroy();
      this.sailDestination = null;
    });

    EventBus.on(GameEventType.ConfirmedSailing, () => {
      if (!this.sailDestination) return;
      this.canSail = false;
      this.overlay.setVisible(false);
      this.sprites.map((obj: Phaser.GameObjects.Sprite) => {
        obj.setDepth(2).postFX.clear();
      });
      this.sprites = [];
      this.curve.destroy();
      this.world.ship.setDestination(this.sailDestination);
      this.sailDestination = null;
    });

    EventBus.on(GameEventType.CallToDiscardSailing, () => {
      this.overlay.clearMask();
      this.sprites.map((obj: Phaser.GameObjects.Sprite) => {
        obj.setDepth(2).postFX.clear();
      });
      this.sprites = [];
      this.curve.destroy();
      this.sailDestination = null;
    });
  }

  destroy() {
    EventBus.removeListener(GameEventType.StartSailing);
    EventBus.removeListener(GameEventType.CancelSailing);
    EventBus.removeListener(GameEventType.CallToConfirmSailing);
    EventBus.removeListener(GameEventType.CallToDiscardSailing);
    EventBus.removeListener(GameEventType.ConfirmedSailing);
  }
}
