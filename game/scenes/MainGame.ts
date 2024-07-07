import Phaser from "phaser";

import "../components/Ship";
import "../components/Island";
import Ship from "../components/Ship";
import Island from "../components/Island";
import { EventBus } from "../EventBus";
import { createShipAnims } from "../animations/ship-animation";
import Waves from "../components/Wave";
import Clouds from "../components/Cloud";
import Birds from "../components/Birds";
import { createAudio } from "../components/Audio";
import { createFullScreenMode } from "../components/FullScreen";
import { createCamera } from "../components/Camera";
import { createInputs } from "../components/Inputs";
import OverlayPass from "../components/Overlay";
import { PathFinding } from "../components/Path";

export class MainGame extends Phaser.Scene {
  size = 5000;
  map!: Phaser.GameObjects.TileSprite;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

  ship!: Ship;
  island!: Island;
  birds!: Birds;
  clouds!: Clouds;
  waves!: Waves;

  maxZoom: number;
  minZoom: number;
  cameraDolly!: Phaser.Geom.Point;
  keys!: object;
  currentTrack!:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  overlay!: OverlayPass;
  // pathfinding!: PathFinding;

  constructor() {
    super("MainGame");
    this.maxZoom = 0.2; // maximum zoom level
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
    EventBus.emit("current-scene-ready", this);
  }

  createSceneElements() {
    this.physics.world.setBounds(0, 0, this.size, this.size);

    // Creating a tile sprite for the background that covers the entire world
    this.map = this.add
      .tileSprite(0, 0, this.size, this.size, "ocean")
      .setOrigin(0)
      .setDepth(-3)
      .setName("map")
      .setInteractive();

    this.waves = new Waves(this);
    this.clouds = new Clouds(this);
    this.birds = new Birds(this);
    this.overlay = new OverlayPass(this);
    // this.pathfinding = new PathFinding(this.size);

    //Creating the Ship
    createShipAnims(this.anims);
    this.ship = this.add
      .ship(400, 300, "red-ship", 8)
      .setOrigin(0, 0)
      .setSize(52, 20)
      .setOffset(7, 38)
      .setDrag(100)
      .setName("ship")
      .setInteractive({ useHandCursor: true });
    // this.pathfinding.addRect(400, 300, 52, 20);

    createCamera(this);
    createInputs(this);
    createFullScreenMode(this);
    createAudio(this);

    // Force game resize event to fix clicking on Safari mobile devices
    this.scale.resize(this.scale.gameSize.width, this.scale.gameSize.height);
  }

  handleIslandCollision(ship: Ship, island: Island) {
    console.log("Island Owner", island.owner, "Ship Owner :", ship.owner);
  }

  createIsland(x: number, y: number, onClick: () => void) {
    this.island = this.add
      .island(x, y, "island")
      .setSize(300, 300)
      .setDisplaySize(300, 300)
      .setName("island")
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", (pointer: any) => {
        if (pointer.leftButtonDown()) onClick();
      });

    // this.pathfinding.addRect(x, y, 300, 300);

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
      this.ship.update(this.cursors, this.keys);
    }

    //CLOUDS FLY
    this.clouds.update();

    //BIRDS FlY
    this.birds.update();

    //Sail using overlay
    this.overlay.update();

    //Lazy Rendering of debug overlay
    // this.pathfinding.lazyRendering(this);

    //move camera dolly in round pixels
    this.cameraDolly.x = Math.floor(this.ship.x);
    this.cameraDolly.y = Math.floor(this.ship.y);
  }
}
