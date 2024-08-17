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
import { AudioManager } from "../components/Audio";
import { FullScreenManager } from "../components/FullScreen";
import { createCamera } from "../components/Camera";
import { createInputs } from "../components/Inputs";
import Sail from "../components/Sail";
import { PathFinding } from "../components/Path";
import { GameEventType, SCALING_FACTOR, SHIP_HEIGHT, SHIP_WIDTH, WORLD_SIZE } from "../constant";
import { getLocalCoordinate, getUniqueId, getWorldCoordinate } from "../utils/math";
import { SHIPS } from "@/components/game/Game";

export class MainGame extends Phaser.Scene {
  size = WORLD_SIZE / (SCALING_FACTOR || 1);
  map!: Phaser.GameObjects.TileSprite;

  birds!: Birds;
  clouds!: Clouds;
  waves!: Waves;
  cameraDolly!: Phaser.Geom.Point;
  sail!: Sail;
  pathfinding!: PathFinding;
  shipsGroup!: Phaser.GameObjects.Group;
  islandsGroup!: Phaser.GameObjects.Group;
  explosionMapping: Map<string, Phaser.GameObjects.Particles.ParticleEmitter> = new Map();

  isColliding: Map<string, boolean> = new Map();
  audioManager!: AudioManager;
  fullScreenManager!: FullScreenManager;
  updateLoopStartTimestamp!: number;
  ghostShip!: Ship;

  constructor() {
    super("MainGame");
  }

  init() {
    const canvasWidth = this.sys.game.canvas.width;
    const canvasHeight = this.sys.game.canvas.height;
    //  A simple progress bar. This is the outline of the bar.
    const progress = this.add
      .rectangle(512, 384, 468, 32)
      .setPosition(canvasWidth / 2, canvasHeight / 2)
      .setStrokeStyle(1, 0xffffff);

    //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
    const bar = this.add.rectangle(512, 384, 4, 28, 0xffffff).setPosition(canvasWidth / 2 - 230, canvasHeight / 2);

    //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
    this.load.on("progress", (progress: number) => {
      //  Update the progress bar (our bar is 464px wide, so 100% = 464px)
      bar.width = 4 + 460 * progress;
    });

    this.load.on("complete", () => {
      progress.destroy();
      bar.destroy();

      this.cameras.main.fadeIn(100);
      this.createPixelateTransitionEffect(40, -1, 700);
    });
  }

  preload() {
    this.load.image("ocean", "assets/images/ocean.png");
    this.load.image("island", "assets/images/island.png");
    this.load.spritesheet("fullscreen-button", "assets/images/fullscreen-button.png", {
      frameWidth: 34,
      frameHeight: 34,
    });
    this.load.spritesheet("audio-button", "assets/images/audio-button.png", {
      frameWidth: 34,
      frameHeight: 34,
    });
    this.load.audio("background-music-0", "assets/audio/Pirate-1.mp3");
    this.load.audio("background-music-1", "assets/audio/Pirate-2.mp3");
    this.load.audio("background-music-2", "assets/audio/Pirate-3.mp3");
    this.load.audio("background-music-3", "assets/audio/Pirate-4.mp3");
    this.load.audio("background-music-4", "assets/audio/Pirate-5.mp3");
    this.load.audio("background-music-5", "assets/audio/Pirate-6.mp3");
    this.load.audio("background-music-6", "assets/audio/Pirate-7.mp3");
    this.load.audio("background-music-7", "assets/audio/Pirate-8.mp3");

    this.load.atlas("big-boat-ship", "assets/images/ships/big-boat-ship.png", "assets/images/ships/big-boat-ship.json");
    this.load.atlas(
      "medium-boat-ship",
      "assets/images/ships/medium-boat-ship.png",
      "assets/images/ships/medium-boat-ship.json"
    );
    this.load.atlas(
      "small-boat-ship",
      "assets/images/ships/small-boat-ship.png",
      "assets/images/ships/small-boat-ship.json"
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

    //Explosion
    this.load.image("explosion", "assets/images/explosions/explosion.png");
  }

  create() {
    this.shipsGroup = this.add.group();
    this.islandsGroup = this.add.group();

    this.ghostShip = this.createShip("0x0", 0, 0, SHIP_WIDTH, SHIP_HEIGHT, SHIPS.SMALL_SHIP, false)
      .setVisible(false)
      .setDepth(6)
      .setAlpha(0.5);

    this.createSceneElements();

    EventBus.on(GameEventType.ToggleInteraction, (value: boolean) => this.toggleInteraction(value));
    EventBus.on(GameEventType.ConfirmCombat, () => {
      this.createPixelateTransitionEffect(80, -1, 1000);
    });
    EventBus.on(GameEventType.SetCameraPosition, (worldX: number, worldY: number) =>
      this.setCamerPosition(worldX, worldY)
    );
    EventBus.emit(GameEventType.SceneReady, this);
  }

  createSceneElements() {
    this.physics.world.setBounds(0, 0, this.size, this.size);

    // Creating a tile sprite for the background that covers the entire world
    this.map = this.add
      .tileSprite(0, 0, this.size, this.size, "ocean")
      .setOrigin(0)
      .setDepth(0)
      .setName("map")
      .setInteractive()
      .on("pointerdown", (pointer: any) => {
        if (pointer.leftButtonDown()) EventBus.emit(GameEventType.ClickMapTexture);
      });

    this.waves = new Waves(this);
    this.clouds = new Clouds(this);
    this.birds = new Birds(this);
    this.sail = new Sail(this);
    this.pathfinding = new PathFinding(this);

    //Creating the Ship
    createShipAnims(this.anims);

    createCamera(this);
    createInputs(this);
    this.fullScreenManager = new FullScreenManager(this);
    this.audioManager = new AudioManager(this);
    this.sound.pauseOnBlur = false;

    //add collision
    this.physics.add.collider(this.shipsGroup, this.islandsGroup, (Object1, Object2) =>
      this.handleShipToIslandCollision(Object1 as Ship, Object2 as Island)
    );
    this.physics.add.collider(this.shipsGroup, this.shipsGroup, (Object1, Object2) =>
      this.handleShipToShipCollision(Object1 as Ship, Object2 as Ship)
    );

    // Force game resize event to fix clicking on Safari mobile devicesrosterUpdatedData
    this.scale.resize(this.scale.gameSize.width, this.scale.gameSize.height);
  }

  handleShipToIslandCollision(ship: Ship, island: Island) {
    /**
     * move the ship local coordinate by a unit so that it get out of the island position
     */
    const dirX = island.x - ship.x;
    const dirY = island.y - ship.y;
    const maxPenetration = 1;
    const len = Math.sqrt(dirX * dirX + dirY * dirY);

    if (dirX === 0 || dirY === 0) {
      ship.x += maxPenetration;
      ship.y += maxPenetration;
      return;
    }
    const nx = dirX / len;
    const ny = dirY / len;
    ship.x -= maxPenetration * nx;
    ship.y -= maxPenetration * ny;
  }

  handleShipToShipCollision(ship1: Ship, ship2: Ship) {
    //For displacement of Environment ship out of the other Environment ship collision
    //Also if they are at same position move them apart
    if (
      (ship1.isEnvironmentShip && ship2.isEnvironmentShip) ||
      (this.isColliding.get(getUniqueId(ship1?.id, ship2?.id)) &&
        (ship1.curve?.tween?.isPaused() === undefined ||
          ship1.curve?.tween?.isPaused() ||
          ship1.curve?.tween?.isFinished()) &&
        (ship2.curve?.tween?.isPaused() === undefined ||
          ship2.curve?.tween?.isPaused() ||
          ship2.curve?.tween?.isFinished()))
    ) {
      const dirX = ship2.x - ship1.x;
      const dirY = ship2.y - ship1.y;
      const maxPenetration = 1;
      const len = Math.sqrt(dirX * dirX + dirY * dirY);

      if (dirX === 0 || dirY === 0) {
        ship1.x += maxPenetration;
        ship1.y += maxPenetration;
        return;
      }
      const nx = dirX / len;
      const ny = dirY / len;

      (ship1 as Ship).x -= maxPenetration * nx;
      (ship1 as Ship).y -= maxPenetration * ny;
      (ship2 as Ship).x += maxPenetration * nx;
      (ship2 as Ship).y += maxPenetration * ny;
      return;
    }

    //For battle trigger in Frontend with some delay
    if (this.time.now - this.updateLoopStartTimestamp > 5000) {
      if (ship1.id === ship2.id) return;
      this.makeBattleRequest(ship1, ship2);
    }
  }

  makeBattleRequest(ship1: Ship, ship2: Ship, externallyCalled = false) {
    const id = getUniqueId(ship1?.id, ship2?.id);
    if (!this.isColliding.get(id) || externallyCalled) {
      this.isColliding.set(id, true);
      //Play collision effect
      // this.createExplosionEffect((ship1.x + ship2.x) * 0.5, (ship1.y + ship2.y) * 0.5, id);
      (ship1 as Ship)?.pauseSailing();
      (ship2 as Ship)?.pauseSailing();
      EventBus.emit(GameEventType.CallToCombat, ship1?.id, ship2?.id);
    }
  }

  getShip(id: string) {
    return this.shipsGroup.children?.get("id", id as any) as Ship;
  }

  createShip(
    id: string,
    x: number,
    y: number,
    width: number,
    height: number,
    type: string,
    isEnvironmentShip: boolean,
    addToCollisionGroup = false
  ) {
    let ship = this.shipsGroup.children?.get("id", id as any) as Ship;

    if (!ship) {
      ship = this.add
        .ship(x, y, type, id, isEnvironmentShip)
        .setSize(width * 3, height * 3)
        .setDisplaySize(width / SCALING_FACTOR, height / SCALING_FACTOR)
        .setOffset(-15, -30)
        .setName("ship")
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", (pointer: any, gameObjects: any) => {
          if (pointer.leftButtonDown()) {
            EventBus.emit(GameEventType.InvokeBattleIfPossible, id);
            console.log("Clicked Roseter Id:", id, getWorldCoordinate(ship.x, ship.y));
          }
        });
      if (addToCollisionGroup) {
        ship.setCollideWorldBounds(true);
        this.shipsGroup.add(ship);
      }
    }
    return ship;
  }

  createIsland(x: number, y: number, width: number, height: number, occupied: boolean, onClick: () => void) {
    let island = this.islandsGroup
      .getChildren()
      .find((island) => (island as Island).x === x && (island as Island).y === y) as Island;
    if (island) island.destroy();
    island = this.add
      .island(x, y, "island")
      .setSize(width / SCALING_FACTOR, height / SCALING_FACTOR)
      .setDisplaySize(width / SCALING_FACTOR, height / SCALING_FACTOR)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", (pointer: any) => {
        if (pointer.leftButtonDown()) {
          onClick();
          console.log("island", getWorldCoordinate(island.x, island.y));
        }
      });
    this.pathfinding.addRect(x, y, width / SCALING_FACTOR, height / SCALING_FACTOR);
    if (occupied) island.toggleIslandGlow(true);
    return island;
  }

  turnOffIslandGlow(x: number, y: number) {
    const localcoordinate = getLocalCoordinate(x, y);
    this.islandsGroup.getChildren().forEach((island: any) => {
      if (island.x === localcoordinate.x && island.y === localcoordinate.y) island.toggleIslandGlow(false);
    });
  }

  getSpriteWorldPosition(object: "ship" | "island", id: string) {
    if (object === "ship") {
      const ship = this.shipsGroup.children?.get("id", id as any) as Ship;
      if (ship) return getWorldCoordinate(ship.x, ship.y);
    } else if (object === "island") {
      const island = this.islandsGroup.children.get("id", id as any) as Island;
      if (island) return getWorldCoordinate(island.x, island.y);
    }
    return null;
  }

  createPixelateTransitionEffect(initial: number, final: number, duration: number) {
    // FX
    const pixelated = this.cameras.main.postFX.addPixelate(initial);
    this.add.tween({
      targets: pixelated,
      duration: duration,
      amount: final,
    });
  }

  createExplosionEffect(x: number, y: number, id: string) {
    if (this.explosionMapping.get(id)) return;
    const explosion = this.add.particles(x, y, "explosion", {
      alpha: { start: 1, end: 0, ease: "Cubic.easeIn" },
      blendMode: Phaser.BlendModes.SCREEN,
      frequency: 1000,
      lifespan: 1000,
      radial: false,
      duration: 0,
      scale: { start: 1, end: 5, ease: "Cubic.easeOut" },
    });
    if (explosion) this.explosionMapping.set(id, explosion);
    explosion.emitParticleAt();
  }

  toggleInteraction(value: boolean) {
    if (value) {
      this.islandsGroup.children?.iterate((obj: any) => obj.setInteractive());
      this.shipsGroup.children?.iterate((obj: any) => obj.setInteractive());
      // this.map.setInteractive()
    } else {
      this.islandsGroup.children?.iterate((obj: any) => obj.disableInteractive());
      this.shipsGroup.children?.iterate((obj: any) => obj.disableInteractive());
      // this.map.disableInteractive()
    }
  }

  setCamerPosition(worldX: number, worldY: number) {
    const { x, y } = getLocalCoordinate(worldX, worldY);
    this.cameras.main.startFollow(this.cameraDolly);
    this.tweens.add({
      targets: this.cameraDolly,
      x: x,
      y: y,
      duration: 1000,
      ease: "Sine.easeInOut",
    });
    this.cameras.main.setZoom(3);
  }

  update(_t: number, _dt: number) {
    // console.log("fps", this.game.loop.actualFps);
    // console.log("time", this.time.now);
    if (!this.updateLoopStartTimestamp) this.updateLoopStartTimestamp = this.time.now;

    this.shipsGroup.children?.each((ship: any) => ship.update());
    this.ghostShip.update();

    //CLOUDS FLY
    this.clouds.update();

    //BIRDS FlY
    this.birds.update();

    //Lazy Rendering of path
    this.pathfinding.lazyInitialization();

    //move camera dolly in round pixels
    // this.cameraDolly.x = Math.floor(this.ships[0].x);
    // this.cameraDolly.y = Math.floor(this.ships[0].y);

    //to improve performance, toggel the visibility of ships and island.
    this.shipsGroup.children?.iterate((ship: any) =>
      this.cameras.main.worldView.contains(ship.x, ship.y) ? ship.setVisible(true) : ship.setVisible(false)
    );
    this.islandsGroup.children.iterate((island: any) =>
      this.cameras.main.worldView.contains(island.x, island.y) ? island.setVisible(true) : island.setVisible(false)
    );
  }
}
