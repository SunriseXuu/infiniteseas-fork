import Phaser from "phaser";

import "../components/Ship";
import "../components/Island";
import Ship from "../components/Ship";
import Island from "../components/Island";
import { EventBus } from "../EventBus";
import { createBirdAnims } from "../animations/bird-animation";
import { createShipAnims } from "../animations/ship-animation";
import { createWave } from "../components/Wave";
import { createCloud, moveCloud } from "../components/Cloud";
import { IBirds, createBirds, moveBirdFlock } from "../components/Birds";
import { createAudio } from "../components/Audio";
import { createFullScreenMode } from "../components/FullScreen";
import { createCamera } from "../components/Camera";
import { createInputs } from "../components/Inputs";


export class MainGame extends Phaser.Scene {
  map!: Phaser.GameObjects.TileSprite;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  ship!: Ship;
  island!: Island;
  maxZoom: number;
  minZoom: number;
  cloud1Array: Phaser.GameObjects.Image[] = [];
  cloud2Array: Phaser.GameObjects.Image[] = [];
  cloud3Array: Phaser.GameObjects.Image[] = [];
  birdArray1: IBirds = {
    formationX: [0, 15, 40, -50],
    formationY: [0, 35, 80, -12],
    sprites: [],
  };
  birdArray2: IBirds = {
    formationX: [0, 25, 15, -45],
    formationY: [0, 35, 85, -60],
    sprites: [],
  };
  birdArray3: IBirds = {
    formationX: [0, 85, 60, -70],
    formationY: [0, 65, 15, 10],
    sprites: [],
  };
  cameraDolly!: Phaser.Geom.Point;
  wasd!: object;
  currentTrack!:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;

  constructor() {
    super("MainGame");
    this.maxZoom = 0.5; // maximum zoom level
    this.minZoom = 2; // minimum zoom level
  }

  preload() {
    this.load.image("island", "assets/images/island.png");
    this.load.spritesheet(
      "fullscreen-button",
      "assets/images/fullscreen-button.png",
      {
        frameWidth: 34,
        frameHeight: 34,
      }
    );
    this.load.spritesheet("audio-button", "assets/images/audio-button.png", {
      frameWidth: 34,
      frameHeight: 34,
    });
    this.load.audio("background-music", `assets/music/background.m4a`);

    this.load.spritesheet("red-ship", "assets/images/ships/red-ship.png", {
      frameWidth: 66,
      frameHeight: 65,
    });

    this.load.spritesheet("black-ship", "assets/images/ships/black-ship.png", {
      frameWidth: 66,
      frameHeight: 65,
    });

    this.load.spritesheet(
      "yellow-ship",
      "assets/images/ships/yellow-ship.png",
      {
        frameWidth: 66,
        frameHeight: 65,
      }
    );
    //waves animation
    this.load.spritesheet("wave-1", "assets/images/waves/wave-1.png", {
      frameWidth: 48,
      frameHeight: 12,
    });
    this.load.spritesheet("wave-2", "assets/images/waves/wave-2.png", {
      frameWidth: 48,
      frameHeight: 12,
    });

    this.load.spritesheet("wave-3", "assets/images/waves/wave-3.png", {
      frameWidth: 48,
      frameHeight: 12,
    });

    //Clouds
    this.load.image("cloud-1", "assets/images/clouds/cloud-1.png");
    this.load.image("cloud-2", "assets/images/clouds/cloud-2.png");
    this.load.image("cloud-3", "assets/images/clouds/cloud-3.png");

    //Birds
    this.load.spritesheet("bird", "assets/images/bird.png", {
      frameWidth: 18,
      frameHeight: 70,
    });
  }

  create() {
    this.createSceneElements();

    //Creating the Ship
    createShipAnims(this.anims);
    this.ship = this.add
      .ship(400, 300, "red-ship", 8)
      .setSize(52, 20)
      .setOffset(7, 38)
      .setDrag(100)
      .setName("ship");

    createCamera(this)
    createInputs(this)
   
    EventBus.emit("current-scene-ready", this);
  }

  createSceneElements() {
    this.physics.world.setBounds(0, 0, 5000, 5000);

    // Creating a tile sprite for the background that covers the entire world
    this.map = this.add
      .tileSprite(0, 0, 5000, 5000, "ocean")
      .setOrigin(0)
      .setDepth(-3);

    createWave(this);
    createCloud(this);
    createBirds(this);
    createFullScreenMode(this);
    createAudio(this)

    // Force game resize event to fix clicking on Safari mobile devices
    this.scale.resize(this.scale.gameSize.width, this.scale.gameSize.height);
  }

  handleIslandCollision(ship: Ship, island: Island) {
    console.log("Island Owner", island.owner, "Ship Owner :", ship.owner);
  }

  createIsland(x: number, y: number, onClick: () => void) {
    this.island = this.add
      .island(x, y, "island")
      .setSize(100, 100)
      .setDisplaySize(100, 100)
      .setName("island")
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", onClick);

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
      this.ship.update(this.cursors, this.wasd);
    }

    //CLOUDS
    this.cloud1Array.forEach(moveCloud);
    this.cloud2Array.forEach(moveCloud);
    this.cloud3Array.forEach(moveCloud);

    //BIRDS
    moveBirdFlock(this.birdArray1);
    moveBirdFlock(this.birdArray2);
    moveBirdFlock(this.birdArray3);

    //move camera dolly in round pixels
    this.cameraDolly.x = Math.floor(this.ship.x);
    this.cameraDolly.y = Math.floor(this.ship.y);
  }
}