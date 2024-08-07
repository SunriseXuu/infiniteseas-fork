import * as Phaser from "phaser";

import { MainGame } from "../scenes/MainGame";
import { EventBus } from "../EventBus";
import { GameEventType, SHIP_HEIGHT, SHIP_WIDTH } from "../constant";
import Ship from "./Ship";
import { ICollidedRoaster } from "@/context/GameContext";
import { getUniqueId } from "../utils/math";

export default class Sail {
  overlay!: Phaser.GameObjects.Graphics;
  sprites: Phaser.GameObjects.Sprite[] = [];
  canSail = false;
  sailDestination!: Phaser.Math.Vector2 | null;
  ship!: Ship;

  constructor(private world: MainGame) {
    this.createOverlay();
    this.addListeners();
  }

  createOverlay() {
    this.overlay = this.world.add
      .graphics()
      .setDepth(4)
      .fillStyle(0x000000, 0.6)
      .fillRect(0, 0, this.world.size, this.world.size)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setVisible(false);
  }

  createMask(radius = 50) {
    // Create a Graphics object for the circular cutout
    const maskShape = this.world.make
      .graphics({ x: 0, y: 0 })
      .setDepth(4)
      .fillStyle(0xffffff, 0.6)
      .beginPath()
      .arc(this.sailDestination!.x, this.sailDestination!.y, radius, 0, Math.PI * 2, false)
      .fillPath();

    // Apply the mask to the overlay (inverse the mask)
    this.overlay.setMask(maskShape.createGeometryMask().setInvertAlpha());
  }

  setVisibility(visibility: boolean) {
    this.overlay.setVisible(visibility);
  }

  addListeners() {
    // Disable the right-click context menu
    this.world.input.mouse!.disableContextMenu();

    // Capture Events
    let lastTime = 0;
    this.world.input.on("pointerdown", (pointer: any, gameObjects: any) => {
      let clickDelay = this.world.time.now - lastTime;
      lastTime = this.world.time.now;
      if (clickDelay < 350 && this.canSail) {
        this.sailDestination = new Phaser.Math.Vector2(pointer.worldX, pointer.worldY);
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
            obj.setDepth(5);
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

        // this.curve.createBezierCurve(
        //   new Phaser.Math.Vector2(
        //     startX,
        //     startY
        //   ),
        //   this.sailDestination,
        //   distance
        // );
        // while (!this.ship?.curve) {}
        this.world.ghostShip.setPosition(this.ship.x, this.ship.y).setVisible(true);
        this.world.ghostShip.createPathToSail(this.sailDestination, true);
        // this.world.ghostShip.curve.setVisibility(true);
        this.world.ghostShip.startSailing(5);
      }
    });

    //Events
    EventBus.on(GameEventType.StartSailing, (roasterId: string) => {
      const ship = this.world.shipsGroup.children.get("id", roasterId as any) as Ship;
      if (!ship) {
        console.error("Ship not found on the game");
        return;
      }

      this.canSail = true;
      this.ship = ship;
      this.overlay.setVisible(true);
    });

    EventBus.on(GameEventType.CancelSailing, () => {
      this.world.ghostShip.setVisible(false);
      this.world.ghostShip.curve.setVisibility(false);
      this.canSail = false;
      this.overlay.clearMask();
      this.overlay.setVisible(false);
      this.sprites.map((obj: Phaser.GameObjects.Sprite) => {
        obj.setDepth(3).postFX.clear();
      });
      this.sprites = [];
      // this.ship?.curve?.destroy();
      this.sailDestination = null;
    });

    // EventBus.on(GameEventType.ConfirmedSailing, (duration: any) => {
    //   if (!this.sailDestination) return;
    //   this.canSail = false;
    //   this.overlay.setVisible(false);
    //   this.sprites.map((obj: Phaser.GameObjects.Sprite) => {
    //     obj.setDepth(3).postFX.clear();
    //   });
    //   this.sprites = [];
    //   this.ship.startSailing(duration)
    //   this.sailDestination = null;
    // });

    EventBus.on(GameEventType.CallToDiscardSailing, () => {
      this.world.ghostShip.setVisible(false);
      this.world.ghostShip.curve.setVisibility(false);
      this.overlay.clearMask();
      this.sprites.map((obj: Phaser.GameObjects.Sprite) => {
        obj.setDepth(3).postFX.clear();
      });
      this.sprites = [];
      // this.ship?.curve?.destroy();
      this.sailDestination = null;
    });

    //Realtime Sailing of Ship
    EventBus.on(
      GameEventType.SailShip,
      (
        roasterId: string,
        type: string,
        isEnvironmentShip: boolean,
        origin: { x: number; y: number },
        destination?: { x: number; y: number; totalDuration: number; durationLeft: number }
      ) => {
        const ship = this.world.createShip(
          roasterId,
          origin.x,
          origin.y,
          SHIP_WIDTH,
          SHIP_HEIGHT,
          type,
          isEnvironmentShip
        )
       .setCollideWorldBounds(true);
       this.world.shipsGroup.add(ship);
        if (!destination) return;
        console.log('position', origin, destination);
        
        ship.createPathToSail({ x: destination.x, y: destination.y });
        ship.startSailing(destination.totalDuration, destination.durationLeft);
      }
    );

    EventBus.on(GameEventType.ResumeShipSailing, (collidedRosters: ICollidedRoaster) => {
      let firstShip = this.world.shipsGroup.children.get("id", collidedRosters.initiatorRosterId as any) as Ship;
      let secondShip = this.world.shipsGroup.children.get("id", collidedRosters.responderRosterId as any) as Ship;

      firstShip.resumeSailing();
      secondShip.resumeSailing();
      // this.world.isColliding.set(getUniqueId(firstShip.id, secondShip.id), false);
      this.world.explosionMapping.get(getUniqueId(firstShip.id, secondShip.id))?.destroy();
      this.world.explosionMapping.delete(getUniqueId(firstShip.id, secondShip.id));
    });
  }

  destroy() {
    EventBus.removeListener(GameEventType.StartSailing);
    EventBus.removeListener(GameEventType.CancelSailing);
    EventBus.removeListener(GameEventType.CallToConfirmSailing);
    EventBus.removeListener(GameEventType.CallToDiscardSailing);
    // EventBus.removeListener(GameEventType.ConfirmedSailing);
    EventBus.removeListener(GameEventType.SailShip);
  }
}
