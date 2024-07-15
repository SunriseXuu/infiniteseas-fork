import * as Phaser from "phaser";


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
import Sail from "../components/Sail";
import { PathFinding } from "../components/Path";
import { GameEventType, SCALING_FACTOR, WORLD_SIZE } from "../constant";

export class MainGame extends Phaser.Scene {
  size = WORLD_SIZE / (SCALING_FACTOR || 1);
  map!: Phaser.GameObjects.TileSprite;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

  ships: Ship[] = [];
  island!: Island;
  birds!: Birds;
  clouds!: Clouds;
  waves!: Waves;
  cameraDolly!: Phaser.Geom.Point;
  keys!: object;
  currentTrack!:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  sail!: Sail;
  pathfinding!: PathFinding;

  constructor() {
    super("MainGame");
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
    EventBus.emit(GameEventType.SceneReady, this);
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
    this.sail = new Sail(this);
    this.pathfinding = new PathFinding(this);

    //Creating the Ship
    createShipAnims(this.anims);
   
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

  createShip(id: string, x: number, y: number, width: number, height: number) {
    const ship =this.add
    .ship(x,y, "red-ship", '0x0', id)
    // .setOrigin(-0.5)
    .setSize(width/ SCALING_FACTOR, height/SCALING_FACTOR)
    .setOffset(7, 38)
    // .setDrag(100)
    .setName("ship")
    .setInteractive({ useHandCursor: true })
    this.ships.push(ship);
    return ship
  }

  createIsland(x: number, y: number, width: number, height: number, onClick: () => void) {
    this.island = this.add
      .island(x, y, "island")
      // .setOrigin(-0.5)
      .setSize(width/SCALING_FACTOR, height/SCALING_FACTOR)
      .setDisplaySize(width/SCALING_FACTOR, height/SCALING_FACTOR)
      .setOffset(7, 38)
      .setName("island")
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", (pointer: any) => {
        if (pointer.leftButtonDown()) onClick();
      });

    this.pathfinding.addRect(x, y, 300, 300);

    //Collisions between the ship and the island
    if(this.ships.length > 0)
      this.ships.forEach(ship => 
    this.physics.add.collider(
      ship,
      this.island,
      //@ts-ignore
      this.handleIslandCollision
    ));
  }

  update(_t: number, _dt: number) {
    
    this.ships.forEach(ship => ship.update())
    //CLOUDS FLY
    this.clouds.update();

    //BIRDS FlY
    this.birds.update();

    this.sail.update()

    //Lazy Rendering of path
    this.pathfinding.lazyInitialization();

    //move camera dolly in round pixels
    this.cameraDolly.x = Math.floor(this.ships[0].x);
    this.cameraDolly.y = Math.floor(this.ships[0].y);
  }
}
