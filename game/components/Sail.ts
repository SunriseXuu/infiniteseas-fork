import * as Phaser from "phaser";

import { MainGame } from "../scenes/MainGame";
import { Curves } from "./Curve";
import { EventBus } from "../EventBus";
import { GameEventType } from "../constant";
import Ship from "./Ship";
import { ICollidedRoaster } from "@/context/GameContext";

export default class Sail {
  overlay!: Phaser.GameObjects.Graphics;
  sprites: Phaser.GameObjects.Sprite[] = [];
  canSail = false;
  sailDestination!: Phaser.Math.Vector2 | null;
  curve: Curves;
  ship!: Ship;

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

  setVisibility(visibility: boolean) {
    this.overlay.setVisible(visibility);
  }

  addListeners() {
    // let startX: number
    // let startY: number
    // let endX: number
    // let endY: number
    // let distance: number
    // let ship: Ship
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

        // this.curve.createBezierCurve(
        //   new Phaser.Math.Vector2(
        //     startX,
        //     startY
        //   ),
        //   this.sailDestination,
        //   distance
        // );
        
        this.ship.createPathToSail(this.sailDestination)
        EventBus.emit(GameEventType.CallToConfirmSailing, this.sailDestination);
      }
    });

    //Events
    EventBus.on(GameEventType.StartSailing, (roasterId: string) => {
      
      const ship = this.world.shipsGroup.children.get('id', roasterId as any) as Ship
      console.log(ship);
      
      if(!ship){
        console.error('Ship not found on the game');
        return
      }

      this.canSail = true;
      this.ship = ship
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

    EventBus.on(GameEventType.ConfirmedSailing, (duration: any) => {
      if (!this.sailDestination) return;
      this.canSail = false;
      this.overlay.setVisible(false);
      this.sprites.map((obj: Phaser.GameObjects.Sprite) => {
        obj.setDepth(2).postFX.clear();
      });
      this.sprites = [];
      this.ship.startSailing(duration)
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

    //Realtime Sailing of Ship
    EventBus.on(GameEventType.SailShip, (roasterId: string, origin: { x: number; y: number; }, destination: { x: number; y: number; }, totalDuration: number, durationLeft: number,) => {
     let ship = this.world.shipsGroup.children.get('id', roasterId as any) as Ship

     if(!ship) ship = this.world.createShip(roasterId, origin.x, origin.y, 520, 200);
     ship.createPathToSail(destination)
     ship.startSailing(totalDuration, durationLeft)
    })

    EventBus.on(GameEventType.ResumeShipSailing, (collidedRosters: ICollidedRoaster) =>{
      let firstShip = this.world.shipsGroup.children.get('id', collidedRosters.initiatorRosterId as any) as Ship
      let secondShip = this.world.shipsGroup.children.get('id', collidedRosters.responderRosterId as any) as Ship

      firstShip.resumeSailing()
      secondShip.resumeSailing()
      this.world.isColliding = false
    })

  }

  destroy() {
    EventBus.removeListener(GameEventType.StartSailing);
    EventBus.removeListener(GameEventType.CancelSailing);
    EventBus.removeListener(GameEventType.CallToConfirmSailing);
    EventBus.removeListener(GameEventType.CallToDiscardSailing);
    EventBus.removeListener(GameEventType.ConfirmedSailing);
    EventBus.removeListener(GameEventType.SailShip);
  }

  update(){
    this.curve.update()
  }
}
