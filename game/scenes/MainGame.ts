import Phaser from "phaser";

import "../components/Ship";
import "../components/Island";
import Ship from "../components/Ship";
import Island from "../components/Island";
import { EventBus } from "../EventBus";

export class MainGame extends Phaser.Scene {
  map!: Phaser.GameObjects.TileSprite;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  ship!: Ship;
  island!: Island;
  maxZoom: number;
  minZoom: number;
  // position!: "ISLAND" | "BOAT";

  constructor() {
    super("MainGame");
    this.maxZoom = 0.5; // maximum zoom level
    this.minZoom = 2; // minimum zoom level
  }

  // init(data: { position: "ISLAND" | "BOAT" }) {
  //   this.position = data.position;
  // }

  preload() {
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.load.image("ship", "assets/images/ship-small.png");
    this.load.image("island", "assets/images/island.png");
    
  }

  create() {
    this.createSceneElements();

    // //Creating the Ship
    this.ship = this.add
      .ship(0, 0, "ship")
      // .setSize(10, 10)
      // .setDisplaySize(10, 10)
      .setName("ship")

    // //Character colliding with the world
    this.ship.setCollideWorldBounds(true);

    // //Setting Up the camera
    this.cameras.main.setBounds(0, 0, this.map.width, this.map.height);
    this.cameras.main.startFollow(this.ship, true);
    this.cameras.main.setZoom();

    // Add mouse scroll wheel event for zooming
    this.input.on("wheel", (_pointer: any, _gameObjects: any, _deltaX: any, deltaY: number, _deltaZ: any)=> {
      const zoomAmount = 0.05; // Tune this value for the zoom speed
      if (deltaY > 0) {
        if (this.cameras.main.zoom > this.maxZoom) {
          this.cameras.main.zoom -= zoomAmount;
        }
      } else if (deltaY < 0) {
        if (this.cameras.main.zoom < this.minZoom) {
          this.cameras.main.zoom += zoomAmount;
        }
      }
    });

    EventBus.emit("current-scene-ready", this);
  }

  createSceneElements() {
    this.input.setDefaultCursor("crosshair");

    this.physics.world.setBounds(0, 0, 5000, 5000);

    // Creating a tile sprite for the background that covers the entire world
    this.map = this.add
      .tileSprite(0, 0, 5000, 5000, "ocean")
      .setOrigin(0)
      .setDepth(-3);

    // Force game resize event to fix clicking on Safari mobile devices
    this.scale.resize(this.scale.gameSize.width, this.scale.gameSize.height);
  }

  handleIslandCollision(ship: Ship, island: Island) {
    console.log("Island Owner", island.owner, "Ship Owner :", ship.owner);
  }

  addIsLandSprite(x: number, y: number, onClick: () => void) {
    this.island = this.add
      .island(x, y, "island")
      .setSize(50, 50)
      .setDisplaySize(50, 50)
      .setName("island")
      .setInteractive().on('pointerdown', onClick);

    //Collisions between the ship and the island
    this.physics.add.collider(
      this.ship,
      this.island,
      //@ts-ignore
      this.handleIslandCollision
    );
  }


  update(_t: number, _dt: number) {
    if (this.ship) {
      this.ship.setScale(1);
      this.ship.update(this.cursors);
    }
  }
}

